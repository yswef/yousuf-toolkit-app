// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import core.git.packageformat.PackageFormat
import java.io.File
import java.util.Locale

data class SecretFinding(val path: String, val line: Int, val kind: String, val preview: String)
data class LargeFile(val path: String, val bytes: Long)
data class ScanResult(
    val scanned: Int,
    val secrets: List<SecretFinding>,
    val sensitiveFiles: List<String>,
    val largeFiles: List<LargeFile>,
    val placeholderFiles: List<String>,
    val totalBytes: Long,
    val truncated: Boolean
) {
    val health: Health get() = when {
        secrets.isNotEmpty() || sensitiveFiles.any { it.substringAfterLast('/').startsWith(".env") } -> Health.AT_RISK
        largeFiles.isNotEmpty() || sensitiveFiles.isNotEmpty() -> Health.NEEDS_ATTENTION
        else -> Health.HEALTHY
    }

    enum class Health { HEALTHY, NEEDS_ATTENTION, AT_RISK }
}

/**
 * Local, on-device security and health scan.
 *
 * Nothing is uploaded: scanning happens on files already on the device and only
 * aggregate findings are shown. Values are masked, so the scanner never renders
 * a full secret in the UI, logs or a share sheet.
 */
object RepositoryScanner {

    private const val MAX_FILES = 8_000
    private const val MAX_SCAN_BYTES = 2L * 1024 * 1024
    private const val LARGE_FILE_BYTES = 5L * 1024 * 1024

    private val SECRET_PATTERNS = listOf(
        "private_key" to Regex("-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----"),
        "github_token" to Regex("(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}"),
        "github_pat" to Regex("github_pat_[A-Za-z0-9_]{40,}"),
        "aws_access_key" to Regex("AKIA[0-9A-Z]{16}"),
        "google_api_key" to Regex("AIza[0-9A-Za-z_-]{35}"),
        "slack_token" to Regex("xox[abp]-[A-Za-z0-9-]{10,}"),
        "generic_secret" to Regex("(?i)(api[_-]?key|secret|token)\\s*[:=]\\s*[\"'][^\"']{16,}[\"']")
    )

    fun scan(root: File, withProgress: (Int) -> Unit = {}): ScanResult {
        val files = ArrayList<File>()
        collect(root, files)
        val secrets = ArrayList<SecretFinding>()
        val sensitive = ArrayList<String>()
        val large = ArrayList<LargeFile>()
        val placeholders = ArrayList<String>()
        var total = 0L
        var scanned = 0
        var truncated = false
        files.forEach { file ->
            val rel = file.relativeTo(root).path.replace('\\', '/')
            total += file.length()
            if (PackageFormat.isSensitive(rel)) sensitive.add(rel)
            if (file.length() >= LARGE_FILE_BYTES) large.add(LargeFile(rel, file.length()))
            if (PackageFormat.isPlaceholder(rel)) placeholders.add(rel)
            if (PackageFormat.kindOf(rel) == core.git.packageformat.PackageEntry.Kind.TEXT &&
                file.length() <= MAX_SCAN_BYTES && scanned < MAX_FILES
            ) {
                scanned++
                withProgress(scanned)
                runCatching {
                    file.useLines { lines ->
                        lines.forEachIndexed { index, line ->
                            if (secrets.size >= 200) return@forEachIndexed
                            SECRET_PATTERNS.forEach { (kind, regex) ->
                                if (regex.containsMatchIn(line)) {
                                    secrets.add(SecretFinding(rel, index + 1, kind, mask(line)))
                                }
                            }
                        }
                    }
                }
            } else if (scanned >= MAX_FILES) truncated = true
        }
        return ScanResult(scanned, secrets, sensitive, large.sortedByDescending { it.bytes }, placeholders, total, truncated)
    }

    /** Masks a line so only the marker of a secret stays readable. */
    fun mask(line: String): String {
        val trimmed = line.trim().take(160)
        return trimmed.replace(Regex("[A-Za-z0-9_\\-]{12,}"), "••••")
    }

    private fun collect(dir: File, out: MutableList<File>) {
        if (out.size >= MAX_FILES * 2) return
        val children = dir.listFiles() ?: return
        children.forEach { child ->
            if (child.name.startsWith(".") && child.name != ".github") return@forEach
            if (child.isDirectory) {
                if (child.name.lowercase(Locale.US) in SKIP_DIRS) return@forEach
                collect(child, out)
            } else out.add(child)
        }
    }

    private val SKIP_DIRS = setOf("build", "node_modules", "dist", "out", ".gradle", ".git", "coverage", "__pycache__")
}

/** `.gitattributes` help text and SSH guidance shown by Settings & Accounts. */
object GitGuidance {
    val sshSteps = listOf(
        "Generate a key on a computer: ssh-keygen -t ed25519 -C \"you@example.com\".",
        "Copy the *public* key (id_ed25519.pub) into GitHub > Settings > SSH keys.",
        "GitHub recommends the ed25519 key; never paste a private key into this app or any chat.",
        "This build has no SSH transport. HTTPS with a fine-grained token is the supported path."
    )

    val hooksSteps = listOf(
        "Git hooks are scripts inside .git/hooks; they are client-side and are not copied by Git.",
        "This build cannot execute hooks: there is no local Git engine and running arbitrary scripts from a package would be unsafe.",
        "Hooks can still be inspected in read-only snapshots and are excluded from transport by Git itself."
    )

    val aliasNote =
        "Git aliases live in .git/config. This build does not execute shell commands, so aliases are informational only."

    val lfsNote =
        "Git LFS needs the Git engine and the LFS HTTP API; both are absent in this build. Files above the large-file threshold are reported instead."

    val submoduleNote =
        "Submodules are separate repositories pinned by .gitmodules. Snapshots show the file but cannot update submodules without the Git engine."
}
