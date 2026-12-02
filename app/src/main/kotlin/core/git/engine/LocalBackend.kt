// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.File

/**
 * The default local Git engine.
 *
 * A pure-Kotlin backend that operated directly on the Git object format was
 * prototyped during the Git book work and deliberately **not** shipped: it could
 * read refs and the index but could not produce valid packfiles for network
 * fetch/push, so it could not satisfy the acceptance criteria for clone/fetch/
 * pull/push, merges or merges replayed on a device.
 *
 * Everything the book can promise today therefore comes from:
 *  - the GitHub REST client (remote browsing, compare, releases, PRs, Actions);
 *  - read-only repository snapshots (archive import with Zip Slip protection);
 *  - the Project Exchange package format for moving code between devices.
 *
 * [unsupported] lists exactly what is missing, so screens show an explanation
 * instead of a button that does nothing.
 */
class LocalBackend(private val ref: GitRepoRef) : GitBackend {
    override val id = "local-unavailable"
    override val displayName = "Git engine (not bundled)"
    override val capabilities = emptySet<Capability>()
    override val localStorageKey: String? = ref.path

    /**
     * Contract documented for the future JGit module: `git status`, `diff`,
     * `add`, `reset`, `commit`, `log`, `branch`, `checkout`, `stash`, `fetch`,
     * `pull`, `push`, `merge`, `rebase`, `cherry-pick`, `tag`, `conflict
     * resolution`. Until those tests exist, the capability set is empty.
     */
    val plannedOperations: List<String> = listOf(
        "status", "diff", "stage/unstage", "commit/amend", "log", "branches", "checkout",
        "stash/apply", "fetch", "pull", "push", "merge", "rebase", "cherry-pick", "tags",
        "restore file", "conflict resolution"
    )

    private fun off(operation: String): Nothing = throw GitOpException(
        "Local $operation needs the Git engine module, which is not part of this build. " +
            "Use GitHub repositories, read-only snapshots and packages instead."
    )

    override fun open() = Unit

    override fun status(): RepoStatus = RepoStatus(
        branch = ref.defaultBranch.ifBlank { "main" },
        headSha = null,
        head = null,
        staged = emptyList(),
        unstaged = emptyList(),
        untracked = emptyList(),
        conflicted = emptyList(),
        sync = SyncStatus(SyncState.UNKNOWN, 0, 0, null, "Local Git engine unavailable; link a GitHub repository for remote data")
    )

    override fun changes(): List<ChangedFile> = emptyList()
    override fun diff(path: String, side: DiffSide): FileDiff = off("diff")
    override fun stage(path: String) = off("stage")
    override fun unstage(path: String) = off("unstage")
    override fun discard(path: String) = off("discard")
    override fun commit(message: String, amend: Boolean, stageAll: Boolean): String = off("commit")
    override fun branches(): List<RepoBranch> = emptyList()
    override fun createBranch(name: String, checkout: Boolean) = off("branch creation")
    override fun deleteBranch(name: String) = off("branch deletion")
    override fun renameBranch(old: String, new: String) = off("branch rename")
    override fun checkout(name: String) = off("checkout")
    override fun compareBranches(base: String, head: String): SyncStatus = off("branch comparison")
    override fun log(limit: Int, path: String?, query: String?): List<CommitInfo> = emptyList()
    override fun filesInCommit(sha: String, limit: Int): List<TreeEntry> = off("commit browsing")
    override fun diffCommits(base: String, head: String, path: String?): FileDiff = off("commit diff")
    override fun showFile(sha: String, path: String): String? = off("file history")
    override fun restoreFile(sha: String, path: String) = off("file restore")
    override fun stash(message: String?): String? = off("stash")
    override fun stashes(): List<StashEntry> = emptyList()
    override fun applyStash(index: Int) = off("stash apply")
    override fun dropStash(index: Int) = off("stash drop")
    override fun fetch(credentials: GitCredentials?): SyncStatus = off("fetch")
    override fun pull(credentials: GitCredentials?): String = off("pull")
    override fun push(credentials: GitCredentials?, force: Boolean): SyncStatus = off("push")
    override fun cherryPick(sha: String): String = off("cherry-pick")
    override fun mergeRef(ref: String): String = off("merge")
    override fun rebaseOnto(ref: String): String = off("rebase")
    override fun abortOperation() = off("abort")
    override fun conflictedFiles(): List<ChangedFile> = emptyList()
    override fun resolveConflict(path: String, useOurs: Boolean) = off("conflict resolution")
    override fun tags(): List<String> = emptyList()
    override fun createTag(name: String, annotated: Boolean, message: String) = off("tagging")
    override fun deleteTag(name: String) = off("tag deletion")
    override fun remotes(): Map<String, String> = mapOf("origin" to ref.remoteUrl).filterValues { it.isNotBlank() }
    override fun addRemote(name: String, url: String) = off("remote changes")
    override fun setRemoteUrl(name: String, url: String) = off("remote changes")
    override fun setIdentity(name: String, email: String) = off("identity changes")
    override fun diskBytes(limit: Long): Long = ref.path?.let { p ->
        val dir = File(p)
        if (!dir.isDirectory) 0L else countBytes(dir, limit)
    } ?: 0L
    override fun close() = Unit

    private fun countBytes(dir: File, limit: Long): Long {
        var total = 0L
        val stack = ArrayDeque<File>()
        stack.add(dir)
        while (stack.isNotEmpty() && total < limit) {
            val current = stack.removeLast()
            val children = current.listFiles() ?: continue
            children.forEach {
                if (it.isDirectory) stack.add(it) else total += it.length()
            }
        }
        return total
    }
}

/** Factory that exposes the documented limitation to every screen. */
class LocalGitFactory : GitBackendFactory {
    override fun open(ref: GitRepoRef): GitBackend = LocalBackend(ref)
    override fun available(): Boolean = false
    override fun unavailableReason(): String =
        "Local Git engine module is not bundled in this build; local stage/commit/push are shown as unsupported."
}
