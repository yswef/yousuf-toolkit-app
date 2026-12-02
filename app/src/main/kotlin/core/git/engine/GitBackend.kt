// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.File

/**
 * Everything the Git book needs from a repository backend.
 *
 * Two implementations exist:
 *  - [JGitBackend]: full local Git on device (requires the JGit runtime module).
 *  - [RemoteOnlyBackend]: declaration-only fallback that reports every local
 *    operation as unsupported instead of showing a fake button.
 */
interface GitBackend {
    val id: String
    val displayName: String
    val capabilities: Set<Capability>
    val localStorageKey: String?
    fun unsupported(operation: Capability): Unsupported? =
        if (operation in capabilities) null
        else Unsupported(operation.name, "Not supported by the ${displayName} backend")

    // Opened lazily: the default local engine has nothing to load and must not
    // block rendering; a JGit backend would open the repository here.
    fun open()

    fun status(): RepoStatus
    fun changes(): List<ChangedFile>
    fun diff(path: String, side: DiffSide): FileDiff
    fun stage(path: String)
    fun unstage(path: String)
    fun discard(path: String)
    fun commit(message: String, amend: Boolean, stageAll: Boolean): String
    fun branches(): List<RepoBranch>
    fun createBranch(name: String, checkout: Boolean)
    fun deleteBranch(name: String)
    fun renameBranch(old: String, new: String)
    fun checkout(name: String)
    fun compareBranches(base: String, head: String): SyncStatus
    fun log(limit: Int, path: String? = null, query: String? = null): List<CommitInfo>
    fun filesInCommit(sha: String, limit: Int = RepoLimits().maxTreeEntries): List<TreeEntry>
    fun diffCommits(base: String, head: String, path: String? = null): FileDiff
    fun showFile(sha: String, path: String): String?
    fun restoreFile(sha: String, path: String)
    fun stash(message: String?): String?
    fun stashes(): List<StashEntry>
    fun applyStash(index: Int)
    fun dropStash(index: Int)
    fun fetch(credentials: GitCredentials?): SyncStatus
    fun pull(credentials: GitCredentials?): String
    fun push(credentials: GitCredentials?, force: Boolean = false): SyncStatus
    fun cherryPick(sha: String): String
    fun mergeRef(ref: String): String
    fun rebaseOnto(ref: String): String
    fun abortOperation()
    fun conflictedFiles(): List<ChangedFile>
    fun resolveConflict(path: String, useOurs: Boolean)
    fun tags(): List<String>
    fun createTag(name: String, annotated: Boolean, message: String)
    fun deleteTag(name: String)
    fun remotes(): Map<String, String>
    fun addRemote(name: String, url: String)
    fun setRemoteUrl(name: String, url: String)
    fun setIdentity(name: String, email: String)
    fun diskBytes(limit: Long = 512L * 1024 * 1024): Long
    fun close()
}

enum class Capability {
    STATUS, DIFF, STAGE, COMMIT, HISTORY, BRANCHES, STASH, NETWORK,
    MERGE, REBASE, CHERRY_PICK, TAGS, RESTORE, REMOTES, IDENTITY
}

data class GitCredentials(val username: String, val token: String) {
    override fun toString(): String = "GitCredentials(username=$username, token=***)"
}

/**
 * Opens a backend for a linked repository. The capability check happens here so
 * screens can disable or explain actions before the user presses them.
 */
interface GitBackendFactory {
    fun open(ref: GitRepoRef): GitBackend
    fun available(): Boolean
    fun unavailableReason(): String
}

/** Minimal factory used on JVM tests and as the default when no runtime is bundled. */
class RemoteOnlyGitFactory : GitBackendFactory {
    override fun open(ref: GitRepoRef): GitBackend = RemoteOnlyBackend(ref)
    override fun available(): Boolean = true
    override fun unavailableReason(): String = ""
}

/**
 * Fallback backend for linked folders the runtime cannot open (for example a
 * folder that is not a Git repository). Every mutating operation throws a
 * [GitOpException] explaining that the folder is not a repository; nothing is
 * silently pretended to succeed.
 */
class RemoteOnlyBackend(private val ref: GitRepoRef) : GitBackend {
    override val id = "remote"
    override val displayName = "Folder without Git data"
    override val capabilities = emptySet<Capability>()
    override val localStorageKey: String? = null

    private fun fail(operation: String): Nothing =
        throw GitOpException("$operation is not available: ${ref.path ?: ref.name} is not a Git repository yet")

    override fun open() = Unit

    override fun status(): RepoStatus = RepoStatus(
        branch = ref.defaultBranch.ifBlank { "main" },
        headSha = null,
        head = null,
        staged = emptyList(),
        unstaged = emptyList(),
        untracked = emptyList(),
        conflicted = emptyList(),
        sync = SyncStatus(SyncState.UNKNOWN, 0, 0, null, "Open or clone the repository to read local Git data")
    )

    override fun changes(): List<ChangedFile> = emptyList()
    override fun diff(path: String, side: DiffSide): FileDiff = fail("Diff")
    override fun stage(path: String) = fail("Stage")
    override fun unstage(path: String) = fail("Unstage")
    override fun discard(path: String) = fail("Discard")
    override fun commit(message: String, amend: Boolean, stageAll: Boolean): String = fail("Commit")
    override fun branches(): List<RepoBranch> = emptyList()
    override fun createBranch(name: String, checkout: Boolean) = fail("Create branch")
    override fun deleteBranch(name: String) = fail("Delete branch")
    override fun renameBranch(old: String, new: String) = fail("Rename branch")
    override fun checkout(name: String) = fail("Switch branch")
    override fun compareBranches(base: String, head: String): SyncStatus =
        SyncStatus(SyncState.UNKNOWN, 0, 0, null, "Local comparison needs a linked repository")
    override fun log(limit: Int, path: String?, query: String?): List<CommitInfo> = emptyList()
    override fun filesInCommit(sha: String, limit: Int): List<TreeEntry> = fail("Browse commit")
    override fun diffCommits(base: String, head: String, path: String?): FileDiff = fail("Compare commits")
    override fun showFile(sha: String, path: String): String? = fail("Read file")
    override fun restoreFile(sha: String, path: String) = fail("Restore file")
    override fun stash(message: String?): String? = fail("Stash")
    override fun stashes(): List<StashEntry> = emptyList()
    override fun applyStash(index: Int) = fail("Apply stash")
    override fun dropStash(index: Int) = fail("Drop stash")
    override fun fetch(credentials: GitCredentials?): SyncStatus = fail("Fetch")
    override fun pull(credentials: GitCredentials?): String = fail("Pull")
    override fun push(credentials: GitCredentials?, force: Boolean): SyncStatus = fail("Push")
    override fun cherryPick(sha: String): String = fail("Cherry-pick")
    override fun mergeRef(ref: String): String = fail("Merge")
    override fun rebaseOnto(ref: String): String = fail("Rebase")
    override fun abortOperation() = fail("Abort")
    override fun conflictedFiles(): List<ChangedFile> = emptyList()
    override fun resolveConflict(path: String, useOurs: Boolean) = fail("Resolve conflict")
    override fun tags(): List<String> = emptyList()
    override fun createTag(name: String, annotated: Boolean, message: String) = fail("Create tag")
    override fun deleteTag(name: String) = fail("Delete tag")
    override fun remotes(): Map<String, String> = emptyMap()
    override fun addRemote(name: String, url: String) = fail("Add remote")
    override fun setRemoteUrl(name: String, url: String) = fail("Set remote")
    override fun setIdentity(name: String, email: String) = fail("Set identity")
    override fun diskBytes(limit: Long): Long = 0L
    override fun close() = Unit
}

/**
 * Refuses path traversal for file restoration and diff-by-path calls.
 * Backends call this before touching the working tree.
 */
fun requireRepoRelative(path: String): String {
    val normalized = path.replace('\\', '/').trim()
    return ArchivePaths.safeRelativePath(normalized)
        ?: throw GitOpException("Unsafe path rejected: $path")
}

/** Resolves [path] under [root] and refuses anything that escapes it (symlinks included). */
fun resolveInside(root: File, path: String): File {
    val safe = requireRepoRelative(path)
    val target = File(root, safe)
    val base = root.canonicalFile
    val resolved = target.canonicalFile
    if (resolved != base && !resolved.path.startsWith(base.path + File.separator)) {
        throw GitOpException("Path escapes the repository: $path")
    }
    return resolved
}
