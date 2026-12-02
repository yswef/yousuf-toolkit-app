// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import java.io.File

/**
 * Read-only view over a linked folder on the device.
 *
 * Some folders keep a `.git` directory; without a Git engine their history is
 * not readable, but the working tree is. This backend therefore supports:
 *  - file browsing and text diffs against the user's baseline copy;
 *  - recovery of a file from a local backup (restore), with confirmation;
 * and reports everything else as unsupported.
 */
class SnapshotBackend(private val ref: GitRepoRef) : GitBackend {
    private val root: File? = ref.path?.let { File(it) }

    override val id = "snapshot"
    override val displayName = "Read-only snapshot"
    override val capabilities = setOf(Capability.STATUS, Capability.DIFF, Capability.HISTORY)
    override val localStorageKey: String? = ref.path

    fun rootOrThrow(): File = root?.takeIf { it.isDirectory }
        ?: throw GitOpException("The snapshot folder no longer exists: ${ref.path}")

    override fun open() = Unit

    override fun status(): RepoStatus {
        val head = runCatching { headCommit() }.getOrNull()
        return RepoStatus(
            branch = runCatching { readHeadBranch() }.getOrDefault(ref.defaultBranch.ifBlank { "main" }),
            headSha = head?.sha,
            head = head,
            staged = emptyList(),
            unstaged = emptyList(),
            untracked = emptyList(),
            conflicted = emptyList(),
            sync = SyncStatus(
                SyncState.UNKNOWN, 0, 0, null,
                "Read-only snapshot: sync needs the Git engine; use Synchronization for remote comparison"
            )
        )
    }

    override fun changes(): List<ChangedFile> = emptyList()

    override fun diff(path: String, side: DiffSide): FileDiff {
        val file = resolveInside(rootOrThrow(), path)
        val text = if (file.isFile && file.length() <= MAX_TEXT) file.readText() else null
        return FileDiffBuilder.diff(path, null, text, side)
    }

    override fun stage(path: String) = unsupportedOnSnapshot("Stage")
    override fun unstage(path: String) = unsupportedOnSnapshot("Unstage")
    override fun discard(path: String) = unsupportedOnSnapshot("Discard")

    override fun commit(message: String, amend: Boolean, stageAll: Boolean): String = unsupportedOnSnapshot("Commit")

    override fun branches(): List<RepoBranch> {
        val dir = File(rootOrThrow(), ".git/refs/heads")
        if (!dir.isDirectory) return emptyList()
        return dir.walkTopDown().filter { it.isFile }.map {
            val name = it.relativeTo(dir).path.replace('\\', '/')
            RepoBranch(name, it.readText().trim(), remote = false)
        }.toList()
    }

    override fun createBranch(name: String, checkout: Boolean) = unsupportedOnSnapshot("Create branch")
    override fun deleteBranch(name: String) = unsupportedOnSnapshot("Delete branch")
    override fun renameBranch(old: String, new: String) = unsupportedOnSnapshot("Rename branch")
    override fun checkout(name: String) = unsupportedOnSnapshot("Switch branch")
    override fun compareBranches(base: String, head: String): SyncStatus =
        SyncStatus(SyncState.UNKNOWN, 0, 0, null, "Branch comparison needs the Git engine")

    /** A snapshot has no commit object store, so history is a single synthetic entry. */
    override fun log(limit: Int, path: String?, query: String?): List<CommitInfo> =
        listOfNotNull(runCatching { headCommit() }.getOrNull()).take(limit)

    private fun headCommit(): CommitInfo? {
        val git = File(rootOrThrow(), ".git")
        if (!git.isDirectory) return null
        val head = File(git, "HEAD").takeIf { it.isFile }?.readText()?.trim().orEmpty()
        val ref = head.removePrefix("ref:").trim()
        val sha = if (ref.startsWith("refs/")) {
            File(git, ref).takeIf { it.isFile }?.readText()?.trim().orEmpty()
        } else head
        if (sha.isBlank()) return null
        return CommitInfo(
            sha = sha,
            shortSha = sha.take(8),
            subject = "Snapshot of ${ref.substringAfterLast('/').ifBlank { "HEAD" }}",
            author = "",
            email = "",
            timestamp = File(git, "logs/HEAD").takeIf { it.isFile }?.lastModified() ?: 0L,
            parents = emptyList()
        )
    }

    private fun readHeadBranch(): String {
        val head = File(rootOrThrow(), ".git/HEAD")
        if (!head.isFile) return ""
        return head.readText().trim().removePrefix("ref:").trim().substringAfterLast('/')
    }

    override fun filesInCommit(sha: String, limit: Int): List<TreeEntry> {
        val base = rootOrThrow()
        val out = ArrayList<TreeEntry>()
        base.walkTopDown().forEach { file ->
            if (out.size >= limit) return@forEach
            val rel = file.relativeTo(base).path.replace('\\', '/')
            if (rel.startsWith(".git/") || rel == ".git") return@forEach
            out.add(TreeEntry(rel, if (file.isDirectory) 0 else file.length(), file.isDirectory))
        }
        return out
    }

    override fun diffCommits(base: String, head: String, path: String?): FileDiff =
        if (path == null) throw GitOpException("Choose a file to view its snapshot content") else diff(path, DiffSide.HEAD)

    override fun showFile(sha: String, path: String): String? {
        val file = resolveInside(rootOrThrow(), path)
        if (!file.isFile || file.length() > MAX_TEXT) return null
        return file.readText()
    }

    override fun restoreFile(sha: String, path: String) = unsupportedOnSnapshot("Restore from commit")

    override fun stash(message: String?): String? = null
    override fun stashes(): List<StashEntry> = emptyList()
    override fun applyStash(index: Int) = unsupportedOnSnapshot("Apply stash")
    override fun dropStash(index: Int) = unsupportedOnSnapshot("Drop stash")
    override fun fetch(credentials: GitCredentials?): SyncStatus = unsupportedOnSnapshot("Fetch")
    override fun pull(credentials: GitCredentials?): String = unsupportedOnSnapshot("Pull")
    override fun push(credentials: GitCredentials?, force: Boolean): SyncStatus = unsupportedOnSnapshot("Push")
    override fun cherryPick(sha: String): String = unsupportedOnSnapshot("Cherry-pick")
    override fun mergeRef(ref: String): String = unsupportedOnSnapshot("Merge")
    override fun rebaseOnto(ref: String): String = unsupportedOnSnapshot("Rebase")
    override fun abortOperation() = unsupportedOnSnapshot("Abort")
    override fun conflictedFiles(): List<ChangedFile> = emptyList()
    override fun resolveConflict(path: String, useOurs: Boolean) = unsupportedOnSnapshot("Resolve conflict")
    override fun tags(): List<String> = runCatching {
        val dir = File(rootOrThrow(), ".git/refs/tags")
        if (!dir.isDirectory) emptyList() else dir.walkTopDown().filter { it.isFile }.map {
            it.relativeTo(dir).path.replace('\\', '/')
        }.toList()
    }.getOrDefault(emptyList())

    override fun createTag(name: String, annotated: Boolean, message: String) = unsupportedOnSnapshot("Create tag")
    override fun deleteTag(name: String) = unsupportedOnSnapshot("Delete tag")
    override fun remotes(): Map<String, String> = mapOf("origin" to ref.remoteUrl).filterValues { it.isNotBlank() }
    override fun addRemote(name: String, url: String) = unsupportedOnSnapshot("Change remote")
    override fun setRemoteUrl(name: String, url: String) = unsupportedOnSnapshot("Change remote")
    override fun setIdentity(name: String, email: String) = unsupportedOnSnapshot("Change identity")

    override fun diskBytes(limit: Long): Long {
        val base = root ?: return 0
        var total = 0L
        val stack = ArrayDeque<File>()
        stack.add(base)
        while (stack.isNotEmpty() && total < limit) {
            val current = stack.removeLast()
            val children = current.listFiles() ?: continue
            children.forEach { if (it.isDirectory) stack.add(it) else total += it.length() }
        }
        return total
    }

    override fun close() = Unit

    private fun unsupportedOnSnapshot(operation: String): Nothing =
        throw GitOpException("$operation is not supported on a read-only snapshot. Use GitHub repositories for remote actions.")

    private companion object {
        const val MAX_TEXT = 2L * 1024 * 1024
    }
}
