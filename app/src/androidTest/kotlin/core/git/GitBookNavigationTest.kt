// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git

import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import core.git.book.FileRepoPersistence
import core.git.book.GitAccounts
import core.git.book.GitRepos
import core.git.engine.AndroidSecureText
import core.git.engine.DefaultGitFactory
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File

/**
 * Device-level checks for the Git book foundations:
 *  - the Keystore-backed secret store keeps tokens out of plain preferences;
 *  - the link catalogue persists across instances without storing tokens;
 *  - the backend factory reports what it supports instead of pretending.
 */
@RunWith(AndroidJUnit4::class)
class GitBookNavigationTest {

    private val context = InstrumentationRegistry.getInstrumentation().targetContext

    @Test
    fun tokensAreEncryptedInPreferencesAndNeverPlain() {
        val secure = AndroidSecureText(context)
        secure.write("gh_token_test", "ghp_device_secret_123")
        val prefs = context.getSharedPreferences("git_secrets", android.content.Context.MODE_PRIVATE)
        val stored = prefs.getString("gh_token_test", null)
        assertNotNull(stored)
        assertFalse(stored!!.contains("ghp_device_secret_123"))
        assertEquals("ghp_device_secret_123", secure.read("gh_token_test"))
        secure.remove("gh_token_test")
        assertNull(secure.read("gh_token_test"))
    }

    @Test
    fun accountCatalogueNeverStoresTheToken() {
        val dir = File(context.filesDir, "gitbook-test").apply { mkdirs() }
        try {
            val store = FileRepoPersistence(dir)
            val secrets = AndroidSecureText(context)
            val accounts = GitAccounts(store, secrets)
            accounts.upsert(
                core.git.book.GitAccount(42L, "octocat", "Octo", ""),
                "ghp_catalogue_secret_456"
            )
            val raw = store.read(GitAccounts.FILE).orEmpty()
            assertTrue(raw.contains("octocat"))
            assertFalse(raw.contains("ghp_catalogue_secret_456"))
            // Secure store is Keystore-encrypted, so plaintext must not appear there either.
            val prefs = context.getSharedPreferences("git_secrets", android.content.Context.MODE_PRIVATE)
            assertFalse((prefs.getString("gh_token_42", "").orEmpty()).contains("ghp_catalogue_secret_456"))
            accounts.remove(42L)
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun defaultFactoryReportsMissingGitEngineAndStaysReadOnly() {
        val factory = DefaultGitFactory()
        assertFalse(factory.available())
        val ref = core.git.engine.GitRepoRef(
            id = "local:/does/not/exist",
            name = "demo",
            path = "/does/not/exist",
            remoteUrl = "https://github.com/yswef/demo.git",
            defaultBranch = "main",
            accountId = null,
            addedAt = 0L,
            lastOpenedAt = 0L
        )
        val backend = factory.open(ref)
        assertTrue(backend.capabilities.isEmpty())
        val stage = runCatching { backend.stage("a.kt") }
        assertTrue(stage.isFailure)
        assertTrue(stage.exceptionOrNull()?.message?.contains("Git engine", true) == true)
    }

    @Test
    fun repositoryLinksSurviveAndRemovalKeepsFiles() {
        val dir = File(context.filesDir, "gitbook-test-links").apply { mkdirs() }
        try {
            val folder = File(dir, "repo").apply { mkdirs() }
            File(folder, "README.md").writeText("# demo")
            val repos = GitRepos(FileRepoPersistence(dir))
            val id = "local:" + folder.absolutePath
            repos.add(
                core.git.engine.GitRepoRef(
                    id = id, name = "repo", path = folder.absolutePath,
                    remoteUrl = "https://github.com/yswef/demo.git", defaultBranch = "main",
                    accountId = null, addedAt = 1L, lastOpenedAt = 1L
                )
            )
            repos.removeFromList(id)
            assertTrue(File(folder, "README.md").isFile)
            assertTrue(GitRepos(FileRepoPersistence(dir)).all().isEmpty())
        } finally {
            dir.deleteRecursively()
        }
    }
}
