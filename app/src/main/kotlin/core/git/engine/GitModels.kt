// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.File

/** Stable identifier for a linked local repository; survives renames of the display name. */
data class RepoId(val key: String)

/**
 * A repository the user explicitly linked to the Git book.
 *
 * [path] is either a real directory (cloned repository or a folder previously
 * granted through the Storage Access Framework) or `null` when only a remote is
 * tracked. Remote-only entries can still browse GitHub data and download a
 * backup snapshot, but the UI must offer **Clone** instead of local operations.
 */
data class GitRepoRef(
    val id: String,
    val name: String,
    val path: String?,
    val remoteUrl: String,
    val defaultBranch: String,
    val accountId: Long?,
    val addedAt: Long,
    val lastOpenedAt: Long
) {
    val isLocal: Boolean get() = !path.isNullOrBlank() && File(path).isDirectory
    val ownerAndName: Pair<String, String>? get() = parseOwnerAndName(remoteUrl)

    companion object {
        /** Accepts https, ssh and scp-like GitHub remotes and returns owner/name. */
        fun parseOwnerAndName(url: String): Pair<String, String>? {
            val clean = url.trim().removeSuffix(".git")
            val host = "github.com"
            return when {
                clean.startsWith("https://") || clean.startsWith("http://") -> {
                    val after = clean.substringAfter("://").substringAfter("$host/", missingDelimiterValue = "")
                    val parts = after.trim('/').split('/')
                    if (parts.size >= 2 && parts[0].isNotBlank() && parts[1].isNotBlank()) parts[0] to parts[1] else null
                }
                clean.startsWith("git@") -> {
                    val after = clean.substringAfter(':', "").trim('/')
                    val parts = after.split('/')
                    if (parts.size >= 2) parts[0] to parts[1] else null
                }
                clean.startsWith("ssh://") -> {
                    val after = clean.substringAfter("@$host/", missingDelimiterValue = "").trim('/')
                    val parts = after.split('/')
                    if (parts.size >= 2) parts[0] to parts[1] else null
                }
                else -> null
            }
        }
    }
}

enum class FileStage { STAGED, UNSTAGED, UNTRACKED, CONFLICTED, DELETED }

data class ChangedFile(
    val path: String,
    val stage: FileStage,
    val additions: Int = 0,
    val deletions: Int = 0
) {
    val displayPath: String get() = path.replace('\\', '/')
}

data class CommitInfo(
    val sha: String,
    val shortSha: String,
    val subject: String,
    val author: String,
    val email: String,
    val timestamp: Long,
    val parents: List<String>
)

data class RepoBranch(
    val name: String,
    val sha: String,
    val remote: Boolean,
    val ahead: Int = 0,
    val behind: Int = 0
)

/**
 * Result of comparing the checked-out branch with its upstream after a fetch.
 *
 * `CONFLICTED` is separate from `DIVERGED`: diverged only means both sides have
 * commits, while conflicted means the two sides touch the same files and a merge
 * cannot be completed without a human. The sync page must never offer an
 * automatic merge in that case.
 */
enum class SyncState { CLEAN, AHEAD, BEHIND, DIVERGED, CONFLICTED, UNKNOWN }

data class SyncStatus(
    val state: SyncState,
    val ahead: Int,
    val behind: Int,
    val upstream: String?,
    val message: String? = null
)

data class RepoStatus(
    val branch: String,
    val headSha: String?,
    val head: CommitInfo?,
    val staged: List<ChangedFile>,
    val unstaged: List<ChangedFile>,
    val untracked: List<ChangedFile>,
    val conflicted: List<ChangedFile>,
    val sync: SyncStatus,
    val operation: String? = null
) {
    val dirty: Boolean
        get() = staged.isNotEmpty() || unstaged.isNotEmpty() || untracked.isNotEmpty() || conflicted.isNotEmpty()
}

/** Which version of the file the diff shows. */
enum class DiffSide { WORKTREE, STAGED, HEAD }

data class DiffHunk(
    val oldStart: Int,
    val oldCount: Int,
    val newStart: Int,
    val newCount: Int,
    val lines: List<DiffLine>
)

data class DiffLine(val kind: Kind, val text: String) {
    enum class Kind { CONTEXT, ADDED, REMOVED, NO_NEWLINE }
}

data class FileDiff(
    val path: String,
    val side: DiffSide,
    val hunks: List<DiffHunk>,
    val truncated: Boolean = false,
    val binary: Boolean = false,
    val oldPath: String? = null
) {
    val additions: Int get() = hunks.sumOf { h -> h.lines.count { it.kind == DiffLine.Kind.ADDED } }
    val deletions: Int get() = hunks.sumOf { h -> h.lines.count { it.kind == DiffLine.Kind.REMOVED } }
    val empty: Boolean get() = hunks.isEmpty()
}

data class TreeEntry(val path: String, val size: Long, val directory: Boolean)

data class CreateRepoResult(val projectName: String, val sha: String?)

data class StashEntry(val index: Int, val message: String, val createdAt: Long)

data class ResetResult(val previousHead: String, val newHead: String, val hard: Boolean, val filesChanged: Int)

data class RepoLimits(
    val maxCommitBytes: Long = 4L * 1024 * 1024,
    val maxDiffBytes: Int = 512 * 1024,
    val maxTreeEntries: Int = 4_000
)

/** Thrown for expected, user-facing failures; the message is safe to display. */
class GitOpException(message: String, cause: Throwable? = null) : Exception(message, cause)

/** A capability that the chosen backend cannot perform, with the user-facing reason. */
data class Unsupported(val operation: String, val reason: String)
