// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import core.git.engine.ArchiveLimits
import core.git.engine.ArchivePaths
import core.git.engine.GitRepoRef
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.ZipInputStream

/**
 * Downloads a read-only archive of a GitHub repository and unzips it into a
 * private folder, with Zip Slip protection and hard size/count limits.
 *
 * Used by:
 *  - Local Repositories > Clone a snapshot (no JGit needed, no credentials
 *    written to disk; only the public archive endpoint is used);
 *  - Backups > snapshot a remote repository before migrating.
 *
 * GitHub's archive is a snapshot of one ref, not a clone: it has no `.git`
 * directory, so it supports browsing/backups, not commits. Screens state that.
 */
class RepoImportService(private val root: File) {

    data class Progress(val bytes: Long, val files: Int)

    /**
     * Downloads the GitHub archive of [ref] into `root/<owner>-<name>-<ref>` and
     * returns the extracted folder (not the parent), so the caller can link it
     * directly as a repository.
     */
    fun snapshot(
        repo: GitRepoRef,
        ref: String,
        token: String?,
        onProgress: (Progress) -> Unit = {}
    ): File {
        val pair = repo.ownerAndName ?: throw IOException("Repo URL is not a GitHub repository")
        val owner = pair.first
        val name = pair.second
        val url = "https://api.github.com/repos/$owner/$name/zipball/$ref"
        val target = File(root, sanitize(owner) + "-" + sanitize(name) + "-" + sanitize(ref))
        if (target.exists()) target.deleteRecursively()
        target.mkdirs()
        val connection = URL(url).openConnection() as HttpURLConnection
        try {
            connection.connectTimeout = 15_000
            connection.readTimeout = 120_000
            connection.instanceFollowRedirects = true
            connection.setRequestProperty("Accept", "application/vnd.github+json")
            connection.setRequestProperty("User-Agent", "Y-Dimensions")
            if (!token.isNullOrBlank()) connection.setRequestProperty("Authorization", "Bearer $token")
            val code = connection.responseCode
            if (code !in 200..299) throw IOException("GitHub returned HTTP $code")
            unzip(connection.inputStream, target, onProgress)
        } finally {
            connection.disconnect()
        }
        File(target, ".ydimension-snapshot.json").writeText(
            JSONObject()
                .put("owner", owner)
                .put("name", name)
                .put("ref", ref)
                .put("createdAt", System.currentTimeMillis())
                .put("note", "Read-only snapshot without .git history")
                .toString()
        )
        return target
    }

    private fun unzip(input: InputStream, target: File, onProgress: (Progress) -> Unit) {
        var total = 0L
        var count = 0
        ZipInputStream(input.buffered()).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                count++
                ArchiveLimits.checkEntry(entry.name, entry.compressedSize, count, total)
                val parts = entry.name.split('/', limit = 2)
                val relative = if (parts.size > 1) parts[1] else ""
                val safe = if (relative.isBlank()) null else ArchivePaths.safeRelativePath(relative)
                if (safe != null && !ArchivePaths.isSensitive(safe)) {
                    val out = core.git.engine.resolveInside(target, safe)
                    if (entry.isDirectory) {
                        out.mkdirs()
                    } else {
                        out.parentFile?.mkdirs()
                        FileOutputStream(out).use { file ->
                            val buffer = ByteArray(32 * 1024)
                            var written = 0L
                            while (true) {
                                val read = zip.read(buffer)
                                if (read <= 0) break
                                written += read
                                total += read
                                if (written > ArchiveLimits.MAX_ENTRY_BYTES || total > ArchiveLimits.MAX_TOTAL_BYTES) {
                                    throw IOException("Archive exceeds the size limit")
                                }
                                file.write(buffer, 0, read)
                            }
                        }
                        onProgress(Progress(total, count))
                    }
                }
                zip.closeEntry()
                entry = zip.nextEntry
            }
        }
    }

    private fun sanitize(value: String): String =
        value.replace(Regex("[^A-Za-z0-9._-]"), "_").take(60).ifBlank { "repo" }
}
