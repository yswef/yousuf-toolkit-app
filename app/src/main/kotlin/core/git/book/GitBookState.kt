// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import core.git.engine.GitRepoRef
import java.io.File

/**
 * In-memory state of one Git book visit.
 *
 * It keeps the selected repository while the user moves between Overview,
 * Changes, Branches, History, Sync, Backups, Migration, Quality, Tags and
 * Settings. Nothing here is persisted; durable data lives in [GitRepos],
 * [GitAccounts] and the Keystore.
 */
class GitBookState(
    val book: GitBookRepository,
    val github: GitHubClient = GitHubClient()
) {
    var selected: GitRepoRef? by mutableStateOf(null)
        private set
    var selectedGhRepo by mutableStateOf<GhRepo?>(null)
    var lastError by mutableStateOf<Throwable?>(null)
    var lastMessage by mutableStateOf("")
    var busy by mutableStateOf(false)
    var progressText by mutableStateOf("")
    var progressBytes by mutableStateOf(0L)

    /** Non-null when the last operation reported an unsupported capability. */
    var unsupported by mutableStateOf<String?>(null)

    /** Catalogue revision so screens can observe link add/remove. */
    val reposRevision: Int get() = book.repos.revision

    fun select(repo: GitRepoRef?) {
        selected = repo
        repo?.let { book.repos.touch(it.id) }
    }

    val session: GitSession? get() = book.accounts.current()

    fun token(): String = session?.token.orEmpty()

    fun accountFor(repo: GitRepoRef?): GitSession? {
        val id = repo?.accountId ?: return session
        val token = book.accounts.token(id) ?: return session
        val account = book.accounts.all().firstOrNull { it.id == id } ?: return session
        return GitSession(account, token)
    }

    fun ownedRepos(): List<GitRepoRef> = book.repos.all()

    fun localRepos(): List<GitRepoRef> = book.repos.all().filter { it.isLocal }

    fun remoteRepos(): List<GitRepoRef> = book.repos.all().filter { !it.isLocal }

    fun snapshotDir(repo: GitRepoRef): File = File(book.snapshotsDir, repo.id.replace(Regex("[^A-Za-z0-9._-]"), "_"))

    /** True when a real local Git engine is bundled (not the snapshot fallback). */
    fun engineAvailable(): Boolean = book.engineAvailable()

    /** User-facing explanation shown next to disabled local actions. */
    fun engineUnavailableReason(): String = book.engineUnavailableReason()

    fun setMessage(text: String) {
        lastMessage = text
        lastError = null
    }

    fun setError(error: Throwable?) {
        lastError = error
    }
}
