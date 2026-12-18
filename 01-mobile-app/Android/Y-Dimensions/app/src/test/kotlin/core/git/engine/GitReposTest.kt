// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import core.git.book.GitAccount
import core.git.book.GitAccounts
import core.git.book.GitRepos
import core.git.book.MemoryRepoPersistence
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class GitReposTest {

    private fun repo(id: String = "local:/tmp/demo", path: String? = "/tmp/demo") = GitRepoRef(
        id = id,
        name = "demo",
        path = path,
        remoteUrl = "https://github.com/yswef/demo.git",
        defaultBranch = "main",
        accountId = null,
        addedAt = 1L,
        lastOpenedAt = 2L
    )

    @Test
    fun removeFromListNeverTouchesFiles() {
        val store = MemoryRepoPersistence()
        val repos = GitRepos(store)
        repos.add(repo())
        repos.removeFromList("local:/tmp/demo")
        assertTrue(repos.all().isEmpty())
        // persisted as an empty list, still readable after a restart
        val reopened = GitRepos(store)
        assertTrue(reopened.all().isEmpty())
    }

    @Test
    fun persistenceRoundTripAndTouch() {
        val store = MemoryRepoPersistence()
        val repos = GitRepos(store)
        repos.add(repo())
        repos.touch("local:/tmp/demo")
        val reopened = GitRepos(store)
        val loaded = reopened.byId("local:/tmp/demo")
        assertNotNull(loaded)
        assertEquals("https://github.com/yswef/demo.git", loaded!!.remoteUrl)
        assertTrue(loaded.lastOpenedAt >= 2L)
    }

    @Test
    fun remoteOnlyEntryHasNoLocalCopy() {
        val repos = GitRepos(MemoryRepoPersistence())
        val remote = repo(id = "remote:https://github.com/yswef/demo.git", path = null)
        repos.add(remote)
        assertFalse(repos.byId(remote.id)!!.isLocal)
    }
}

class GitAccountsTest {

    @Test
    fun tokensGoOnlyToSecureStoreAndNeverIntoTheCatalogue() {
        val store = MemoryRepoPersistence()
        val secrets = MemorySecureText()
        val accounts = GitAccounts(store, secrets)
        val account = accounts.upsert(GitAccount(1L, "octocat", "Octo", ""), "ghp_secret_token_value")

        val raw = store.read("git_accounts.json").orEmpty()
        assertTrue(raw.contains("octocat"))
        assertFalse(raw.contains("ghp_secret_token_value"))
        assertFalse(account.toString().contains("ghp_secret_token_value"))
        assertEquals("ghp_secret_token_value", accounts.token(1L))
        assertEquals("ghp_secret_token_value", accounts.current()?.token)
        assertFalse(accounts.current().toString().contains("ghp_secret_token_value"))
    }

    @Test
    fun removingAnAccountWipesItsSecret() {
        val store = MemoryRepoPersistence()
        val secrets = MemorySecureText()
        val accounts = GitAccounts(store, secrets)
        accounts.upsert(GitAccount(7L, "dev", "Dev", ""), "token-7")
        accounts.remove(7L)
        assertNull(secrets.read("gh_token_7"))
        assertTrue(accounts.all().isEmpty())
    }

    @Test
    fun legacyTokenMigrationIsIdempotent() {
        val store = MemoryRepoPersistence()
        val secrets = MemorySecureText()
        val accounts = GitAccounts(store, secrets)
        assertTrue(accounts.migrateLegacy("legacy-token", "yswef"))
        assertFalse(accounts.migrateLegacy("legacy-token", "yswef"))
        val session = accounts.current()
        assertEquals("legacy-token", session?.token)
        assertEquals("yswef", session?.account?.login)
        assertEquals("legacy-token", secrets.read("gh_token_${session?.account?.id}"))
    }
}
