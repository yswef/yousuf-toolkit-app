// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.File

/**
 * Chooses the best available backend for a linked repository:
 *  - a JGit backend when the runtime module exists (not in this build);
 *  - [SnapshotBackend] for a real folder (read-only browsing);
 *  - [LocalBackend] for a remote-only link, which reports the limitation.
 */
class DefaultGitFactory : GitBackendFactory {
    override fun open(ref: GitRepoRef): GitBackend {
        val folder = ref.path?.let { File(it) }
        return if (folder != null && folder.isDirectory) SnapshotBackend(ref) else LocalBackend(ref)
    }

    override fun available(): Boolean = false

    override fun unavailableReason(): String =
        "The Git engine module is not bundled: staging, commits, push/pull/merge/rebase, stash and file restore are unavailable. " +
            "Remote browsing, snapshots, backups, packages and security scanning work."
}
