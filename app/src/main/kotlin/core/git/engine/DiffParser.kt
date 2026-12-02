// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.IOException

/**
 * Parses unified diffs (`git diff` format) produced by the backend.
 *
 * Kept pure and dependency free so it can be unit tested on the JVM. The parser
 * tolerates CRLF input, "\ No newline" markers, renames, binary markers and
 * diffs truncated by the backend.
 */
object UnifiedDiffParser {

    fun parse(
        text: String,
        path: String,
        side: DiffSide,
        truncated: Boolean = false
    ): FileDiff {
        var binary = text.contains("Binary files") || text.contains("GIT binary patch")
        val hunks = ArrayList<DiffHunk>()
        var oldPath: String? = null
        var currentHeader: Triple<Int, Int, Int>? = null // oldStart, newStart, newCount
        var lines = ArrayList<DiffLine>()
        var oldCount = 0
        var newCount = 0

        fun flush() {
            val header = currentHeader ?: return
            hunks.add(
                DiffHunk(
                    oldStart = header.first,
                    oldCount = oldCount,
                    newStart = header.second,
                    newCount = header.third,
                    lines = lines.toList()
                )
            )
            lines = ArrayList()
        }

        text.lineSequence().forEach { raw ->
            val line = raw.removeSuffix("\r")
            when {
                line.startsWith("diff --git ") -> {
                    flush(); currentHeader = null
                }
                line.startsWith("--- ") -> {
                    val p = line.removePrefix("--- ").trim()
                    if (p != "/dev/null") oldPath = p.removePrefix("a/")
                }
                line.startsWith("+++ ") -> Unit
                line.startsWith("@@") -> {
                    flush()
                    val match = HUNK.find(line)
                    if (match != null) {
                        val oldStart = match.groupValues[1].toIntOrNull() ?: 0
                        oldCount = match.groupValues[2].toIntOrNull() ?: 1
                        val newStart = match.groupValues[3].toIntOrNull() ?: 0
                        newCount = match.groupValues[4].toIntOrNull() ?: 1
                        currentHeader = Triple(oldStart, newStart, newCount)
                        lines = ArrayList()
                    }
                }
                line.startsWith("\\") -> lines.add(DiffLine(DiffLine.Kind.NO_NEWLINE, line))
                line.startsWith("+") -> lines.add(DiffLine(DiffLine.Kind.ADDED, line.drop(1)))
                line.startsWith("-") -> lines.add(DiffLine(DiffLine.Kind.REMOVED, line.drop(1)))
                line.startsWith(" ") -> lines.add(DiffLine(DiffLine.Kind.CONTEXT, line.drop(1)))
                else -> {
                    if (line.startsWith("new file mode") || line.startsWith("deleted file mode") ||
                        line.startsWith("index ") || line.startsWith("similarity index") ||
                        line.startsWith("rename from") || line.startsWith("rename to") ||
                        line.startsWith("old mode") || line.startsWith("new mode")
                    ) Unit
                    else if (line.isNotBlank() && currentHeader == null) Unit
                }
            }
        }
        flush()
        if (hunks.isEmpty() && text.contains("Binary files")) binary = true
        return FileDiff(
            path = path,
            side = side,
            hunks = hunks,
            truncated = truncated,
            binary = binary,
            oldPath = oldPath
        )
    }

    private val HUNK = Regex("""@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@.*""")
}

/**
 * Deterministic ZIP safety checks shared by the Project Exchange Package
 * importer and any other archive the book reads.
 */
object ArchivePaths {

    val SENSITIVE_NAMES = setOf(
        ".env", ".env.local", ".env.production", "id_rsa", "id_ed25519", "id_ecdsa",
        ".netrc", ".git-credentials", "credentials.json", "secrets.json",
        "config.php"
    )
    val SENSITIVE_SUFFIXES = listOf(".keystore", ".jks", ".p12", ".pfx", ".pem", ".key")

    /**
     * Returns a normalized relative path, or null when the entry is unsafe:
     * absolute paths, drive letters, backslashes, "..", control characters or
     * empty names are rejected outright (Zip Slip protection).
     */
    fun safeRelativePath(entryName: String): String? {
        if (entryName.isBlank()) return null
        if (entryName.length > 900) return null
        if (entryName.any { it.code < 0x20 || it == '\\' }) return null
        val trimmed = entryName.trimStart('/')
        if (entryName.startsWith("/")) return null
        if (DRIVE.containsMatchIn(entryName)) return null
        val parts = trimmed.split('/')
        if (parts.any { it == ".." || it == "." || it.isEmpty() }) return null
        return trimmed
    }

    fun isSensitive(relativePath: String): Boolean {
        val lower = relativePath.replace('\\', '/').lowercase()
        // A `.git` directory (or any path inside it) is never packaged: it holds
        // hooks, credentials and the raw object store.
        if (lower == ".git" || lower.startsWith(".git/") || lower.contains("/.git/") || lower.endsWith("/.git")) {
            return true
        }
        val name = lower.substringAfterLast('/')
        if (name in SENSITIVE_NAMES) return true
        if (name.startsWith(".env.")) return true
        return SENSITIVE_SUFFIXES.any { name.endsWith(it) }
    }

    private val DRIVE = Regex("^[A-Za-z]:")
}

/** Size and count limits for archive imports to protect memory and storage. */
object ArchiveLimits {
    const val MAX_ENTRIES = 20_000
    const val MAX_ENTRY_BYTES = 64L * 1024 * 1024
    const val MAX_TOTAL_BYTES = 512L * 1024 * 1024

    fun checkEntry(name: String, size: Long, count: Int, total: Long) {
        if (count > MAX_ENTRIES) throw IOException("too many entries")
        if (size < 0 || size > MAX_ENTRY_BYTES) throw IOException("entry too large: $name")
        if (total + size > MAX_TOTAL_BYTES) throw IOException("archive too large")
    }
}
