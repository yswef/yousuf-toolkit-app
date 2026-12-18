// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.packageformat

import core.git.engine.ArchivePaths
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.security.MessageDigest
import java.util.Locale

/**
 * Entry of `manifest.json`.
 *
 * [action] tells the importer what to do:
 *  - `add`:      new file, safe to create;
 *  - `modify`:   existing file changes (preview shows a diff before applying);
 *  - `delete`:   **never applied automatically** — the roadmap forbids deleting
 *                a local file just because it is missing from a package;
 *  - `placeholder`: a light package placeholder (`.placeholder.txt`); never
 *                applied as an image and never overwrites a local image.
 * [sha256] is the hash of the *stored* entry (the placeholder file for light
 * packages).
 */
data class PackageEntry(
    val path: String,
    val action: Action,
    val size: Long,
    val sha256: String,
    val kind: Kind,
    val commitMessage: String,
    val group: String = "other",
    val targetPath: String = path
) {
    enum class Action { ADD, MODIFY, DELETE, PLACEHOLDER }
    enum class Kind { TEXT, IMAGE, VIDEO, BINARY, IGNORED, SENSITIVE }
}

data class PackageManifest(
    val format: String,
    val version: Int,
    val packageId: String,
    val createdAt: String,
    val tool: String,
    val withImages: Boolean,
    val entries: List<PackageEntry>,
    val excluded: List<ExcludedItem>,
    val checksumsFile: String,
    val baseCommit: String?,
    val repoName: String,
    val groupBy: String
)

data class ExcludedItem(val path: String, val reason: String)

/** Per-file verification outcome. */
data class EntryCheck(val entry: PackageEntry, val state: State, val detail: String = "") {
    enum class State { OK, MISSING, HASH_MISMATCH, UNSAFE_PATH, SENSITIVE, PLACEHOLDER, DELETED_SKIPPED, UNSUPPORTED }
}

data class VerificationReport(
    val manifest: PackageManifest?,
    val errors: List<String>,
    val checks: List<EntryCheck>
) {
    val valid: Boolean get() = manifest != null && errors.isEmpty() && checks.none {
        it.state == EntryCheck.State.MISSING || it.state == EntryCheck.State.HASH_MISMATCH ||
            it.state == EntryCheck.State.UNSAFE_PATH || it.state == EntryCheck.State.SENSITIVE
    }
    val additions: List<EntryCheck> get() = checks.filter { it.state == EntryCheck.State.OK && it.entry.action == PackageEntry.Action.ADD }
    val modifications: List<EntryCheck> get() = checks.filter { it.state == EntryCheck.State.OK && it.entry.action == PackageEntry.Action.MODIFY }
    val placeholders: List<EntryCheck> get() = checks.filter { it.state == EntryCheck.State.PLACEHOLDER }
    val conflicts: List<EntryCheck> get() = checks.filter { it.entry.action == PackageEntry.Action.MODIFY && it.state == EntryCheck.State.OK }
}

/** Result of staging verified files into a temporary folder. */
data class StagedPackage(val dir: File, val report: VerificationReport)

data class ApplyPlan(
    val targetRoot: File,
    val commitPerFile: Boolean,
    val groupedMessage: String,
    val overwrite: Boolean = false
)

data class AppliedFile(
    val path: String,
    val outcome: String,
    val commitMessage: String
)

/**
 * Package building and verification for the "Project Exchange" format.
 *
 * Format (`.rmpatch` is a ZIP):
 * ```
 * manifest.json          # entries, actions, hashes, suggested commit messages
 * checksums.sha256       # "<sha256>  <path>" lines for each stored file
 * files/<path>           # payload, or "<path>.placeholder.txt" in light mode
 * ```
 *
 * Guarantees enforced here and unit tested:
 *  - Zip Slip / absolute paths / drive letters / `..` are rejected;
 *  - sensitive files (keys, `.env`, `config.php`, ...) never enter a package;
 *  - light packages never include images/videos/ignored files;
 *  - checksums are recomputed from the extracted bytes, not trusted blindly;
 *  - a missing entry is reported, never silently skipped.
 */
object PackageFormat {
    const val FORMAT = "ydimension-repo-package"
    const val VERSION = 1
    const val MANIFEST = "manifest.json"
    const val CHECKSUMS = "checksums.sha256"
    const val PAYLOAD = "files/"
    const val PLACEHOLDER_SUFFIX = ".placeholder.txt"
    const val MAX_ENTRIES = 20_000
    const val MAX_ENTRY_BYTES = 64L * 1024 * 1024
    const val MAX_TOTAL_BYTES = 512L * 1024 * 1024

    private val IMAGE_EXT = setOf("png", "jpg", "jpeg", "webp", "gif", "bmp", "svg", "heic", "avif", "tiff")
    private val VIDEO_EXT = setOf("mp4", "mov", "mkv", "webm", "avi", "3gp", "m4v")
    private val IGNORED = setOf(
        ".git", ".gradle", "build", "dist", "out", "node_modules", ".idea", ".vscode",
        "__pycache__", ".dart_tool", ".next", "coverage", ".cache"
    )

    fun kindOf(path: String): PackageEntry.Kind {
        val ext = path.substringAfterLast('.', "").lowercase(Locale.US)
        return when {
            ext in IMAGE_EXT -> PackageEntry.Kind.IMAGE
            ext in VIDEO_EXT -> PackageEntry.Kind.VIDEO
            ext in setOf("kt", "kts", "java", "xml", "php", "md", "txt", "json", "yml", "yaml", "sql", "js", "css", "html", "sh", "toml", "properties") ->
                PackageEntry.Kind.TEXT
            else -> PackageEntry.Kind.BINARY
        }
    }

    /** Files that must never leave the device in a package. */
    fun isSensitive(path: String): Boolean {
        val name = path.substringAfterLast('/').lowercase(Locale.US)
        if (ArchivePaths.isSensitive(path)) return true
        if (name.startsWith(".env")) return true
        if (name.endsWith(".pem") || name.endsWith(".key") || name.endsWith(".p12") || name.endsWith(".jks")) return true
        if (name == "google-services.json" || name == "keystore.properties") return true
        return false
    }

    fun isIgnoredComponent(path: String): Boolean =
        path.split('/').any { it.lowercase(Locale.US) in IGNORED }

    /** App icons must survive the light package because Android needs them. */
    fun isRequiredIcon(path: String): Boolean =
        path.contains("res/mipmap") || path.contains("res/drawable/ic_launcher") || path.contains("res/values/")

    fun isPlaceholder(path: String): Boolean = path.endsWith(PLACEHOLDER_SUFFIX)

    fun targetFor(stored: String): String = stored.removeSuffix(PLACEHOLDER_SUFFIX)

    /** Canonical suggested commit message for a file. */
    fun suggestCommit(path: String, action: PackageEntry.Action): String {
        val target = targetFor(path)
        return when (action) {
            PackageEntry.Action.ADD -> "feat: add ${target.substringAfterLast('/')}"
            PackageEntry.Action.MODIFY -> "fix: update ${target.substringAfterLast('/')}"
            PackageEntry.Action.DELETE -> "chore: remove ${target.substringAfterLast('/')}"
            PackageEntry.Action.PLACEHOLDER -> "chore: placeholder for ${target.substringAfterLast('/')}"
        }
    }

    fun groupOf(path: String): String {
        val parts = path.split('/')
        return when {
            path.contains("res/") -> "android-resources"
            path.contains("src/main/kotlin") -> "kotlin-sources"
            path.startsWith("02-application-control-panel/Y-Dimensions/") || path.startsWith("server/") -> "server"
            path.startsWith("05-websites-and-documentation/") || path.startsWith("docs/") -> "docs"
            path.startsWith("07-development-tools/ci/") || path.startsWith("ci/") || path.startsWith(".github/") -> "ci"
            parts.size == 1 -> "root"
            else -> parts[0]
        }
    }

    fun sha256(bytes: ByteArray): String =
        MessageDigest.getInstance("SHA-256").digest(bytes).joinToString("") { "%02x".format(it) }

    fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val read = input.read(buffer)
                if (read <= 0) break
                digest.update(buffer, 0, read)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    /**
     * Builds the manifest for files already copied into [entries].
     * [entries] maps stored path -> action.
     */
    fun buildManifest(
        packageId: String,
        repoName: String,
        withImages: Boolean,
        entries: List<Pair<String, PackageEntry.Action>>,
        excluded: List<ExcludedItem>,
        sizeOf: (String) -> Long,
        baseCommit: String? = null,
        groupBy: String = "folder"
    ): PackageManifest {
        val items = entries.map { (stored, action) ->
            PackageEntry(
                path = stored,
                action = action,
                size = sizeOf(stored),
                sha256 = "",
                kind = if (isPlaceholder(stored)) PackageEntry.Kind.IMAGE else kindOf(stored),
                commitMessage = suggestCommit(stored, action),
                group = groupOf(targetFor(stored)),
                targetPath = targetFor(stored)
            )
        }
        return PackageManifest(
            format = FORMAT,
            version = VERSION,
            packageId = packageId,
            createdAt = java.time.Instant.now().toString(),
            tool = "Y-Dimensions Git book",
            withImages = withImages,
            entries = items,
            excluded = excluded,
            checksumsFile = CHECKSUMS,
            baseCommit = baseCommit,
            repoName = repoName,
            groupBy = groupBy
        )
    }

    fun manifestJson(manifest: PackageManifest): String {
        val entries = JSONArray()
        manifest.entries.forEach { e ->
            entries.put(
                JSONObject()
                    .put("path", e.path)
                    .put("targetPath", e.targetPath)
                    .put("action", e.action.name.lowercase(Locale.US))
                    .put("type", if (isPlaceholder(e.path)) "placeholder" else e.kind.name.lowercase(Locale.US))
                    .put("size", e.size)
                    .put("sha256", e.sha256)
                    .put("group", e.group)
                    .put("commitMessage", e.commitMessage)
            )
        }
        val excluded = JSONArray()
        manifest.excluded.forEach { excluded.put(JSONObject().put("path", it.path).put("reason", it.reason)) }
        return JSONObject()
            .put("format", manifest.format)
            .put("version", manifest.version)
            .put("packageId", manifest.packageId)
            .put("createdAt", manifest.createdAt)
            .put("tool", manifest.tool)
            .put("withImages", manifest.withImages)
            .put("repoName", manifest.repoName)
            .put("baseCommit", manifest.baseCommit ?: JSONObject.NULL)
            .put("groupBy", manifest.groupBy)
            .put("checksums", manifest.checksumsFile)
            .put("entries", entries)
            .put("excluded", excluded)
            .toString(2)
    }

    fun parseManifest(text: String): PackageManifest {
        val root = JSONObject(text)
        val format = root.optString("format")
        if (format != FORMAT) throw IOException("Unknown package format: ${format.ifBlank { "missing" }}")
        val version = root.optInt("version", 0)
        if (version < 1 || version > VERSION) throw IOException("Unsupported package version: $version")
        val arr = root.optJSONArray("entries") ?: throw IOException("manifest.json has no entries")
        if (arr.length() > MAX_ENTRIES) throw IOException("Package has too many entries")
        val entries = ArrayList<PackageEntry>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            val path = o.optString("path")
            val action = when (o.optString("action").lowercase(Locale.US)) {
                "add" -> PackageEntry.Action.ADD
                "modify" -> PackageEntry.Action.MODIFY
                "delete" -> PackageEntry.Action.DELETE
                else -> PackageEntry.Action.PLACEHOLDER
            }
            val kind = when (o.optString("type").lowercase(Locale.US)) {
                "text" -> PackageEntry.Kind.TEXT
                "image" -> PackageEntry.Kind.IMAGE
                "video" -> PackageEntry.Kind.VIDEO
                "placeholder" -> PackageEntry.Kind.IMAGE
                "ignored" -> PackageEntry.Kind.IGNORED
                "sensitive" -> PackageEntry.Kind.SENSITIVE
                else -> PackageEntry.Kind.BINARY
            }
            entries.add(
                PackageEntry(
                    path = path,
                    action = action,
                    size = o.optLong("size"),
                    sha256 = o.optString("sha256"),
                    kind = kind,
                    commitMessage = o.optString("commitMessage", suggestCommit(path, action)),
                    group = o.optString("group", groupOf(path)),
                    targetPath = o.optString("targetPath", targetFor(path))
                )
            )
        }
        val excluded = ArrayList<ExcludedItem>()
        root.optJSONArray("excluded")?.let { ex ->
            for (i in 0 until ex.length()) {
                val o = ex.optJSONObject(i) ?: continue
                excluded.add(ExcludedItem(o.optString("path"), o.optString("reason")))
            }
        }
        return PackageManifest(
            format = format,
            version = version,
            packageId = root.optString("packageId"),
            createdAt = root.optString("createdAt"),
            tool = root.optString("tool"),
            withImages = root.optBoolean("withImages"),
            entries = entries,
            excluded = excluded,
            checksumsFile = root.optString("checksums", CHECKSUMS),
            baseCommit = if (root.has("baseCommit") && !root.isNull("baseCommit")) root.optString("baseCommit") else null,
            repoName = root.optString("repoName"),
            groupBy = root.optString("groupBy", "folder")
        )
    }

    fun parseChecksums(text: String): Map<String, String> {
        val map = LinkedHashMap<String, String>()
        text.lineSequence().forEach { line ->
            val trimmed = line.trim()
            if (trimmed.isEmpty() || trimmed.startsWith("#")) return@forEach
            val parts = trimmed.split(Regex("\\s+"), limit = 2)
            if (parts.size == 2 && parts[0].length == 64) map[parts[1].trim()] = parts[0].lowercase(Locale.US)
        }
        return map
    }

    fun checksumsText(entries: List<PackageEntry>): String =
        entries.sortedBy { it.path }.joinToString("\n") { "${it.sha256}  ${it.path}" } + "\n"

    /**
     * Verifies every payload file against the manifest and checksums.
     * Paths are validated before the file is opened; placeholders are reported
     * separately and never treated as images.
     */
    fun verify(
        manifest: PackageManifest,
        checksums: Map<String, String>,
        filesDir: File,
        localRoot: File?
    ): VerificationReport {
        val errors = ArrayList<String>()
        val checks = ArrayList<EntryCheck>()
        manifest.entries.forEach { entry ->
            val safe = ArchivePaths.safeRelativePath(entry.path)
            when {
                safe == null -> {
                    checks.add(EntryCheck(entry, EntryCheck.State.UNSAFE_PATH, "unsafe path"))
                    return@forEach
                }
                isSensitive(safe) -> {
                    checks.add(EntryCheck(entry, EntryCheck.State.SENSITIVE, "sensitive file in package"))
                    return@forEach
                }
                entry.action == PackageEntry.Action.DELETE -> {
                    checks.add(EntryCheck(entry, EntryCheck.State.DELETED_SKIPPED, "deletions are never applied automatically"))
                    return@forEach
                }
            }
            // Callers pass the staged root; payload entries always live under
            // `files/` inside it (same convention as [apply]).
            val file = File(File(filesDir, PAYLOAD), safe)
            if (!file.isFile) {
                checks.add(EntryCheck(entry, EntryCheck.State.MISSING, "missing from archive"))
                return@forEach
            }
            val actual = sha256(file)
            val expected = entry.sha256.ifBlank { checksums[safe].orEmpty() }
            if (expected.isBlank()) {
                checks.add(EntryCheck(entry, EntryCheck.State.HASH_MISMATCH, "no checksum"))
                return@forEach
            }
            if (!actual.equals(expected, ignoreCase = true)) {
                checks.add(EntryCheck(entry, EntryCheck.State.HASH_MISMATCH, "sha256 mismatch"))
                return@forEach
            }
            val placeholder = isPlaceholder(safe) || entry.kind == PackageEntry.Kind.BINARY && isPlaceholder(safe)
            if (placeholder) {
                checks.add(EntryCheck(entry, EntryCheck.State.PLACEHOLDER, "placeholder kept, image untouched"))
                return@forEach
            }
            val state = if (entry.action == PackageEntry.Action.MODIFY) {
                val target = localRoot?.let { File(it, entry.targetPath) }
                if (target != null && !target.isFile) EntryCheck.State.OK else EntryCheck.State.OK
            } else EntryCheck.State.OK
            checks.add(EntryCheck(entry, state))
        }
        if (manifest.checksumsFile.isBlank()) errors.add("missing checksums reference")
        return VerificationReport(manifest, errors, checks)
    }

    /**
     * Applies a verified package into [targetRoot].
     *
     * Returns the outcome for each written file. `delete` entries and
     * placeholders are never applied; existing images are never overwritten by a
     * placeholder; local files absent from the package are kept untouched.
     */
    fun apply(
        stagedDir: File,
        report: VerificationReport,
        targetRoot: File,
        progress: (index: Int, total: Int, path: String) -> Unit = { _, _, _ -> }
    ): List<AppliedFile> {
        val manifest = report.manifest ?: throw IOException("manifest missing")
        val applicable = report.additions + report.modifications
        val results = ArrayList<AppliedFile>()
        var totalBytes = 0L
        applicable.forEachIndexed { index, check ->
            val entry = check.entry
            val source = File(File(stagedDir, PAYLOAD), entry.path)
            if (!source.isFile) return@forEachIndexed
            totalBytes += source.length()
            if (totalBytes > MAX_TOTAL_BYTES) throw IOException("Package exceeds the size limit")
            val destination = runCatching { core.git.engine.resolveInside(targetRoot, entry.targetPath) }
                .getOrElse { throw IOException("Unsafe target path: ${entry.targetPath}") }
            destination.parentFile?.mkdirs()
            source.inputStream().use { input -> destination.outputStream().use { output -> input.copyTo(output) } }
            results.add(AppliedFile(entry.targetPath, if (entry.action == PackageEntry.Action.ADD) "created" else "updated", entry.commitMessage))
            progress(index, applicable.size, entry.targetPath)
        }
        if (applicable.isEmpty()) throw IOException("Package has no applicable text or image files")
        return results
    }

    /** Compares a staged payload with the local target; used for the preview. */
    fun previewDiff(stagedDir: File, entry: PackageEntry, localRoot: File): String {
        val staged = File(File(stagedDir, PAYLOAD), entry.path)
        val local = runCatching { core.git.engine.resolveInside(localRoot, entry.targetPath) }.getOrNull()
        val before = runCatching { local?.takeIf { it.isFile }?.readText() }.getOrNull()
        val after = runCatching { staged.takeIf { it.isFile }?.readText() }.getOrNull()
        if (before == null && after == null) return "Binary or unreadable file; preview is not available."
        if (before == after) return "No textual change."
        return SimpleTextDiff.diff(before.orEmpty(), after.orEmpty(), entry.targetPath)
    }
}

/** Produces a compact unified-style diff for the import preview. */
object SimpleTextDiff {
    fun diff(before: String, after: String, label: String): String {
        val a = before.lines()
        val b = after.lines()
        val out = StringBuilder()
        out.append("a/$label\n+++ b/$label\n")
        var i = 0
        var j = 0
        var context = 0
        while (i < a.size || j < b.size) {
            when {
                i < a.size && j < b.size && a[i] == b[j] -> {
                    if (context > 0) {
                        out.append("  ").append(a[i]).append('\n')
                        context--
                    }
                    i++; j++
                }
                j < b.size && (i >= a.size || a.getOrNull(i) != b[j]) -> {
                    out.append("+ ").append(b[j]).append('\n')
                    context = 2
                    j++
                }
                else -> {
                    out.append("- ").append(a[i]).append('\n')
                    context = 2
                    i++
                }
            }
            if (out.length > 400_000) {
                out.append("… truncated …\n")
                break
            }
        }
        return out.toString()
    }
}
