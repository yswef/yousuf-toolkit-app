// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import core.git.engine.ArchivePaths
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

data class BackupInfo(
    val id: String,
    val label: String,
    val createdAt: Long,
    val bytes: Long,
    val entries: Int,
    val source: String
)

/**
 * Repository backups kept inside the app sandbox.
 *
 * A backup is a ZIP of the working tree plus a `backup.json` header. Restores
 * always go to a **new folder** by default; replacing an existing folder needs an
 * explicit confirmation and a comparison first, so a restore can never silently
 * destroy uncommitted work.
 */
class BackupManager(private val dir: File) {

    fun list(): List<BackupInfo> {
        dir.mkdirs()
        return (dir.listFiles() ?: emptyArray()).filter { it.name.endsWith(".ydbackup") }.mapNotNull { file ->
            runCatching {
                val header = headerOf(file) ?: return@mapNotNull null
                BackupInfo(
                    id = file.name.removeSuffix(".ydbackup"),
                    label = header.optString("label"),
                    createdAt = header.optLong("createdAt"),
                    bytes = file.length(),
                    entries = header.optInt("entries"),
                    source = header.optString("source")
                )
            }.getOrNull()
        }.sortedByDescending { it.createdAt }
    }

    fun backup(root: File, label: String, onProgress: (Int) -> Unit = {}): BackupInfo {
        if (!root.isDirectory) throw IOException("Repository folder is missing")
        dir.mkdirs()
        val id = "backup-" + System.currentTimeMillis()
        val target = File(dir, "$id.ydbackup")
        var count = 0
        var bytes = 0L
        ZipOutputStream(target.outputStream().buffered()).use { zip ->
            zip.putNextEntry(ZipEntry("backup.json"))
            zip.write(
                JSONObject()
                    .put("label", label)
                    .put("createdAt", System.currentTimeMillis())
                    .put("source", root.absolutePath)
                    .toString().toByteArray()
            )
            zip.closeEntry()
            root.walkTopDown().forEach { file ->
                if (!file.isFile) return@forEach
                val rel = file.relativeTo(root).path.replace('\\', '/')
                if (rel == "backup.json") return@forEach
                if (file.length() > 256L * 1024 * 1024) return@forEach
                zip.putNextEntry(ZipEntry("files/$rel"))
                file.inputStream().use { it.copyTo(zip) }
                zip.closeEntry()
                bytes += file.length()
                count++
                if (count % 50 == 0) onProgress(count)
            }
        }
        val info = BackupInfo(id, label, System.currentTimeMillis(), target.length(), count, root.absolutePath)
        indexFile().let { index ->
            val arr = runCatching { JSONArray(index.readText()) }.getOrDefault(JSONArray())
            arr.put(
                JSONObject().put("id", info.id).put("label", info.label)
                    .put("createdAt", info.createdAt).put("entries", info.entries)
                    .put("source", info.source)
            )
            index.writeText(arr.toString())
        }
        return info
    }

    /** Extracts a backup into a fresh folder; never overwrites the source. */
    fun restore(id: String, destination: File): Int {
        val file = File(dir, "$id.ydbackup")
        if (!file.isFile) throw IOException("Backup not found")
        if (destination.exists()) throw IOException("Restore destination already exists")
        destination.mkdirs()
        var count = 0
        var total = 0L
        ZipInputStream(file.inputStream().buffered()).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                val name = entry.name
                if (!entry.isDirectory && name.startsWith("files/")) {
                    val rel = name.removePrefix("files/")
                    val safe = ArchivePaths.safeRelativePath(rel)
                        ?: throw IOException("Unsafe path in backup: $name")
                    val out = core.git.engine.resolveInside(destination, safe)
                    out.parentFile?.mkdirs()
                    out.outputStream().use { output ->
                        val buffer = ByteArray(64 * 1024)
                        while (true) {
                            val read = zip.read(buffer)
                            if (read <= 0) break
                            total += read
                            if (total > 1L * 1024 * 1024 * 1024) throw IOException("Backup too large")
                            output.write(buffer, 0, read)
                        }
                    }
                    count++
                }
                zip.closeEntry()
                entry = zip.nextEntry
            }
        }
        return count
    }

    /** Lists paths in a backup without extracting, for the comparison preview. */
    fun paths(id: String): List<String> {
        val file = File(dir, "$id.ydbackup")
        if (!file.isFile) throw IOException("Backup not found")
        val out = ArrayList<String>()
        ZipInputStream(file.inputStream().buffered()).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                if (!entry.isDirectory && entry.name.startsWith("files/")) out.add(entry.name.removePrefix("files/"))
                zip.closeEntry()
                entry = zip.nextEntry
            }
        }
        return out
    }

    fun delete(id: String): Boolean = File(dir, "$id.ydbackup").delete()

    /** Compares a backup with a folder; used before replacing anything. */
    fun compare(id: String, target: File): Triple<List<String>, List<String>, List<String>> {
        val backupPaths = paths(id).toSet()
        val localPaths = ArrayList<String>()
        if (target.isDirectory) {
            target.walkTopDown().filter { it.isFile }.forEach {
                localPaths.add(it.relativeTo(target).path.replace('\\', '/'))
            }
        }
        val added = backupPaths.filter { it !in localPaths }
        val removed = localPaths.filter { it !in backupPaths }
        val common = backupPaths.filter { it in localPaths }
        return Triple(added, removed, common)
    }

    private fun headerOf(file: File): JSONObject? = runCatching {
        ZipInputStream(file.inputStream().buffered()).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                if (entry.name == "backup.json") {
                    val text = zip.bufferedReader().readText()
                    return@use JSONObject(text)
                }
                zip.closeEntry()
                entry = zip.nextEntry
            }
            null
        }
    }.getOrNull()

    private fun indexFile(): File = File(dir, "index.json")
}
