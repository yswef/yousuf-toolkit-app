// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import java.io.File
import java.io.IOException

/**
 * Copies a user-chosen folder (Storage Access Framework) into the app's private
 * storage as a read-only snapshot.
 *
 * Why a copy instead of direct access: a SAF tree Uri cannot be handed to a Git
 * engine, and keeping a tree permission for the whole device would be broader
 * than needed. The copy is bounded (entry count, total size) and skips `.git`
 * internals, hidden files, build folders and other ignored directories.
 */
object FolderSnapshot {

    private const val MAX_FILES = 5_000
    private const val MAX_TOTAL = 256L * 1024 * 1024

    data class Result(val root: File, val files: Int, val bytes: Long, val hadGitDir: Boolean, val skipped: Int)

    fun copy(context: Context, tree: Uri, target: File, onProgress: (Int, Long) -> Unit = { _, _ -> }): Result {
        val resolver = context.contentResolver
        val treeId = DocumentsContract.getTreeDocumentId(tree)
        val rootUri = DocumentsContract.buildChildDocumentsUriUsingTree(tree, treeId)
        if (target.exists()) target.deleteRecursively()
        val rootOut = File(target, "snapshot")
        rootOut.mkdirs()
        var files = 0
        var bytes = 0L
        var skipped = 0
        var hadGit = false

        fun children(uri: Uri): List<Triple<String, String, Boolean>> {
            val out = ArrayList<Triple<String, String, Boolean>>()
            resolver.query(uri, arrayOf(
                DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                DocumentsContract.Document.COLUMN_MIME_TYPE
            ), null, null, null)?.use { cursor ->
                while (cursor.moveToNext()) {
                    out.add(
                        Triple(
                            cursor.getString(0),
                            cursor.getString(1) ?: "item",
                            cursor.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR
                        )
                    )
                }
            }
            return out
        }

        fun walk(dirUri: Uri, out: File, depth: Int) {
            if (depth > 16) return
            children(dirUri).forEach { (id, name, isDir) ->
                if (name == ".git") {
                    if (isDir) hadGit = true
                    return@forEach
                }
                if (name.startsWith(".") && name != ".github") {
                    skipped++
                    return@forEach
                }
                if (isDir) {
                    if (name in SKIP) {
                        skipped++
                        return@forEach
                    }
                    val next = File(out, sanitize(name))
                    next.mkdirs()
                    walk(DocumentsContract.buildChildDocumentsUriUsingTree(tree, id), next, depth + 1)
                } else {
                    if (files >= MAX_FILES) {
                        skipped++
                        return@forEach
                    }
                    val dest = File(out, sanitize(name))
                    val uri = DocumentsContract.buildDocumentUriUsingTree(tree, id)
                    runCatching {
                        resolver.openInputStream(uri)?.use { input ->
                            dest.outputStream().use { output ->
                                val buffer = ByteArray(64 * 1024)
                                while (true) {
                                    val read = input.read(buffer)
                                    if (read <= 0) break
                                    if (bytes + read > MAX_TOTAL) throw IOException("Folder exceeds snapshot limit")
                                    output.write(buffer, 0, read)
                                    bytes += read
                                }
                            }
                        } ?: throw IOException("Cannot read $name")
                        files++
                    }.onFailure { skipped++ }
                }
            }
        }

        walk(rootUri, rootOut, 0)
        File(target, ".ydimension-snapshot.json").writeText(
            org.json.JSONObject()
                .put("source", tree.toString())
                .put("files", files)
                .put("bytes", bytes)
                .put("hadGitDir", hadGit)
                .put("createdAt", System.currentTimeMillis())
                .toString()
        )
        onProgress(files, bytes)
        return Result(rootOut, files, bytes, hadGit, skipped)
    }

    private fun sanitize(name: String): String =
        name.replace(Regex("[\\\\/\\u0000-\\u001F]"), "_").ifBlank { "item" }

    private val SKIP = setOf("build", "node_modules", "dist", "out", ".gradle", "__pycache__", "coverage")
}
