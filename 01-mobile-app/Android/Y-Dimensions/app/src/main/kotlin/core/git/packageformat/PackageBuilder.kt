// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.packageformat

import core.git.engine.ArchivePaths
import java.io.File
import java.io.IOException
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/**
 * Builds a `.rmpatch` package from a repository working tree.
 *
 * Two modes:
 *  - **Light** (default): text/code only. Images and videos are replaced with
 *    `<path>.placeholder.txt`, Android launcher icon resources are kept because
 *    the app needs them, ignored folders (build, node_modules, ...) and
 *    sensitive files (`.env`, keys, `config.php`) are never included.
 *  - **With images**: real image bytes are stored as well.
 *
 * The build is deliberately streaming: files are copied through a 64 KiB buffer
 * and hashed in the same pass, so memory stays flat for large repositories.
 * Call it from a background dispatcher and surface [onProgress].
 */
class PackageBuilder(
    private val maxTotalBytes: Long = PackageFormat.MAX_TOTAL_BYTES
) {

    data class Progress(val done: Int, val total: Int, val path: String, val bytes: Long)

    data class Result(
        val file: File,
        val manifest: PackageManifest,
        val included: Int,
        val placeholders: Int,
        val skipped: Int,
        val bytes: Long
    )

    fun build(
        root: File,
        output: File,
        repoName: String,
        withImages: Boolean,
        groupBy: String = "folder",
        baseCommit: String? = null,
        progress: (Progress) -> Unit = {}
    ): Result {
        if (!root.isDirectory) throw IOException("Repository folder is missing")
        val files = ArrayList<File>()
        walk(root, root, files, 0)
        files.sortBy { it.relativeTo(root).path }

        val originalSizes = HashMap<String, Long>()
        val included = ArrayList<Pair<File, String>>()
        val excluded = ArrayList<ExcludedItem>()
        val placeholders = ArrayList<Pair<File, String>>()
        files.forEach { file ->
            val rel = file.relativeTo(root).path.replace('\\', '/')
            val kind = PackageFormat.kindOf(rel)
            when {
                PackageFormat.isSensitive(rel) -> excluded.add(ExcludedItem(rel, "sensitive"))
                PackageFormat.isIgnoredComponent(rel) -> excluded.add(ExcludedItem(rel, "ignored folder"))
                kind == PackageEntry.Kind.IMAGE || kind == PackageEntry.Kind.VIDEO -> {
                    if (withImages && kind == PackageEntry.Kind.IMAGE) {
                        included.add(file to rel)
                    } else if (PackageFormat.isRequiredIcon(rel) && kind == PackageEntry.Kind.IMAGE) {
                        included.add(file to rel)
                    } else {
                        placeholders.add(file to rel)
                    }
                }
                else -> included.add(file to rel)
            }
        }

        val temp = File.createTempFile("rmpatch-", ".zip", output.parentFile ?: File("."))
        var bytes = 0L
        try {
            ZipOutputStream(temp.outputStream().buffered()).use { zip ->
                val entries = ArrayList<Pair<String, PackageEntry.Action>>()
                val hashes = HashMap<String, String>()

                // 1. Real payload (text/code, app icons and, in "with images"
                //    mode, real image bytes). Hashed while streaming.
                included.forEach { (file, rel) ->
                    val entryName = PackageFormat.PAYLOAD + rel
                    val hash = copyInto(zip, entryName, file)
                    bytes += file.length()
                    if (bytes > maxTotalBytes) throw IOException("Repository exceeds the package size limit")
                    entries.add(rel to PackageEntry.Action.ADD)
                    hashes[rel] = hash
                    originalSizes[rel] = file.length()
                    progress(Progress(entries.size, included.size + placeholders.size, rel, bytes))
                }

                // 2. One .placeholder.txt per excluded image/video. The original
                //    file is never stored, so a light package cannot overwrite a
                //    local image on import.
                placeholders.forEach { (file, rel) ->
                    val stored = rel + PackageFormat.PLACEHOLDER_SUFFIX
                    val text = placeholderBody(rel, file)
                    zip.putNextEntry(ZipEntry(PackageFormat.PAYLOAD + stored))
                    zip.write(text.toByteArray(Charsets.UTF_8))
                    zip.closeEntry()
                    entries.add(stored to PackageEntry.Action.PLACEHOLDER)
                    hashes[stored] = PackageFormat.sha256(text.toByteArray(Charsets.UTF_8))
                    // Keep the original image size in the manifest; only the small
                    // placeholder text is stored in a light package.
                    originalSizes[stored] = file.length()
                    progress(Progress(entries.size, included.size + placeholders.size, stored, bytes))
                }

                // 3. manifest.json with the real checksums.
                val manifest = PackageFormat.buildManifest(
                    packageId = java.util.UUID.randomUUID().toString(),
                    repoName = repoName,
                    withImages = withImages,
                    entries = entries,
                    excluded = excluded,
                    sizeOf = { name -> originalSizes[name] ?: 0L },
                    baseCommit = baseCommit,
                    groupBy = groupBy
                ).let { base ->
                    base.copy(entries = base.entries.map { e ->
                        e.copy(sha256 = hashes[e.path].orEmpty())
                    })
                }
                zip.putNextEntry(ZipEntry(PackageFormat.MANIFEST))
                zip.write(PackageFormat.manifestJson(manifest).toByteArray(Charsets.UTF_8))
                zip.closeEntry()

                // 4. checksums.sha256 ("<hash>  <stored path>").
                zip.putNextEntry(ZipEntry(PackageFormat.CHECKSUMS))
                zip.write(
                    manifest.entries.sortedBy { it.path }
                        .joinToString("\n") { "${it.sha256}  ${it.path}" }
                        .plus("\n").toByteArray(Charsets.UTF_8)
                )
                zip.closeEntry()
            }
            if (!temp.renameTo(output)) {
                temp.copyTo(output, overwrite = true)
                temp.delete()
            }
            return Result(output, manifestOf(output), included.size, placeholders.size, excluded.size, bytes)
        } finally {
            if (temp.exists()) temp.delete()
        }
    }

    /** Reads the manifest back so callers always see exactly what was written. */
    private fun manifestOf(file: File): PackageManifest {
        java.util.zip.ZipFile(file).use { zip ->
            val entry = zip.getEntry(PackageFormat.MANIFEST) ?: throw IOException("manifest missing")
            return PackageFormat.parseManifest(zip.getInputStream(entry).bufferedReader().use { it.readText() })
        }
    }

    private fun placeholderBody(relative: String, file: File): String = """
        # Y-Dimensions light package placeholder
        # Original file: $relative
        # Original size: ${file.length()} bytes
        # Images are intentionally excluded from light packages.
        # This placeholder is never applied as an image and never replaces a local image.
    """.trimIndent() + "\n"

    private fun copyInto(zip: ZipOutputStream, name: String, file: File): String {
        val digest = java.security.MessageDigest.getInstance("SHA-256")
        zip.putNextEntry(ZipEntry(name))
        file.inputStream().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val read = input.read(buffer)
                if (read <= 0) break
                digest.update(buffer, 0, read)
                zip.write(buffer, 0, read)
            }
        }
        zip.closeEntry()
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    private fun walk(root: File, dir: File, out: MutableList<File>, depth: Int) {
        if (depth > 24) return
        val children = dir.listFiles() ?: return
        children.forEach { child ->
            if (child.name.startsWith(".") && child.name != ".github") return@forEach
            if (child.isDirectory) {
                if (child.name in IGNORED_DIRS) return@forEach
                walk(root, child, out, depth + 1)
            } else if (child.length() <= PackageFormat.MAX_ENTRY_BYTES && out.size < PackageFormat.MAX_ENTRIES) {
                val rel = child.relativeTo(root).path.replace('\\', '/')
                if (ArchivePaths.safeRelativePath(rel) != null) out.add(child)
            }
        }
    }

    private companion object {
        val IGNORED_DIRS = setOf(
            ".git", ".gradle", "build", "dist", "out", "node_modules", ".idea", ".vscode",
            "__pycache__", ".dart_tool", ".next", "coverage", ".cache", ".arena"
        )
    }
}
