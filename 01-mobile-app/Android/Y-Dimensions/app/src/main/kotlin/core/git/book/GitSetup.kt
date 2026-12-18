// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import android.content.Context
import core.git.engine.AndroidSecureText
import core.git.engine.GitBackendFactory
import core.git.engine.DefaultGitFactory
import java.io.File

/**
 * Wires the Git book to its storage.
 *
 * Repository links and the GitHub account catalogue live in the app's private
 * `gitbook/` folder so they are independent of the active app account. Secrets
 * live in [AndroidSecureText] (Android Keystore).
 */
object GitSetup {

    @Volatile
    private var repo: GitBookRepository? = null

    fun repository(context: Context): GitBookRepository {
        repo?.let { return it }
        return synchronized(this) {
            repo ?: build(context.applicationContext).also { repo = it }
        }
    }

    private fun build(context: Context): GitBookRepository {
        val persistence = FileRepoPersistence(File(context.filesDir, "gitbook"))
        val secrets = AndroidSecureText(context)
        // The JGit runtime module is not bundled in this build (see 05-websites-and-documentation/docs/GIT_BOOK.md).
        // Local Git operations are reported as unsupported instead of faked.
        val factory: GitBackendFactory = DefaultGitFactory()
        return GitBookRepository(
            repos = GitRepos(persistence),
            accounts = GitAccounts(persistence, secrets),
            backends = factory,
            snapshotsDir = File(context.filesDir, "gitbook/snapshots"),
            workDir = File(context.filesDir, "gitbook/repos")
        )
    }

    /** Test hook: replaces the singleton (fresh instances for instrumentation tests). */
    fun installForTests(repository: GitBookRepository) {
        repo = repository
    }
}

/**
 * Where a linked repository can be opened locally.
 * Clones requested from the book always land in [workDir], which needs no
 * storage permission because it is inside the app sandbox.
 */
class GitBookRepository(
    val repos: GitRepos,
    val accounts: GitAccounts,
    val backends: GitBackendFactory,
    val snapshotsDir: File,
    val workDir: File
) {
    fun engineAvailable(): Boolean = backends.available()
    fun engineUnavailableReason(): String = backends.unavailableReason()
    fun cloneTarget(name: String): File {
        val safe = name.replace(Regex("[^A-Za-z0-9._-]"), "-").take(60).ifBlank { "repo" }
        return File(workDir, safe)
    }
}
