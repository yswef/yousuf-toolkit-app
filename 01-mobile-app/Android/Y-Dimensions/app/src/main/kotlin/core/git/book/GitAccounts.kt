// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import core.git.engine.SecureText
import org.json.JSONArray
import org.json.JSONObject
import java.security.MessageDigest

/**
 * A GitHub account known to the Git book.
 *
 * Only the token *reference* is stored in the JSON catalogue; the token itself
 * lives in [SecureText] (Android Keystore encrypted). The token is never exposed
 * by [toString], never logged and never written to backups.
 */
data class GitAccount(
    val id: Long,
    val login: String,
    val name: String,
    val avatarUrl: String,
    val host: String = "github.com",
    val addedAt: Long = 0L,
    /** Scopes reported by GitHub for the stored token; empty when unknown. */
    val scopes: List<String> = emptyList()
) {
    val secretRef: String get() = "gh_token_$id"
    override fun toString(): String = "GitAccount($login@$host)"
}

data class GitSession(
    val account: GitAccount,
    val token: String
) {
    override fun toString(): String = "GitSession(${account.login})"
}

/**
 * Multi-account support for GitHub. Old single-token installation data is
 * migrated once: the existing token moves from `state.json` into Keystore
 * storage, then the plaintext field is removed on the next app save.
 */
class GitAccounts(
    private val store: RepoPersistence,
    private val secrets: SecureText
) {
    private val accounts = ArrayList<GitAccount>()
    private var loaded = false

    fun all(): List<GitAccount> {
        ensureLoaded()
        return accounts.sortedBy { it.addedAt }
    }

    fun current(): GitSession? {
        ensureLoaded()
        val id = activeId() ?: accounts.firstOrNull()?.id ?: return null
        val account = accounts.firstOrNull { it.id == id } ?: return null
        val token = secrets.read(account.secretRef).orEmpty()
        if (token.isBlank()) return null
        return GitSession(account, token)
    }

    fun activeId(): Long? {
        ensureLoaded()
        val text = store.read(FILE) ?: return null
        return runCatching { JSONObject(text).optLong("active", 0L) }.getOrNull()?.takeIf { it > 0 }
    }

    fun setActive(id: Long) {
        ensureLoaded()
        save(active = id)
    }

    /** Adds or updates an account and stores its token in the secure store. */
    fun upsert(account: GitAccount, token: String): GitAccount {
        ensureLoaded()
        val existing = accounts.indexOfFirst { it.id == account.id || (it.login == account.login && it.host == account.host) }
        val resolved = if (existing >= 0) {
            accounts[existing] = account.copy(addedAt = accounts[existing].addedAt.ifBlankZero())
            accounts[existing]
        } else {
            accounts.add(account.copy(addedAt = account.addedAt.ifBlankZero()))
            accounts.last()
        }
        if (token.isNotBlank()) secrets.write(resolved.secretRef, token)
        save(active = resolved.id)
        return resolved
    }

    fun remove(id: Long) {
        ensureLoaded()
        accounts.removeAll { it.id == id }
        secrets.remove("gh_token_$id")
        val next = accounts.firstOrNull()?.id ?: 0L
        save(active = next)
    }

    fun token(accountId: Long?): String? {
        ensureLoaded()
        val id = accountId ?: activeId() ?: return null
        return secrets.read("gh_token_$id")?.takeIf { it.isNotBlank() }
    }

    fun signOutAll() {
        ensureLoaded()
        accounts.forEach { secrets.remove(it.secretRef) }
        accounts.clear()
        save(active = 0L)
    }

    /**
     * One-time migration from the legacy `gitToken` field of the account
     * snapshot. Returns the migrated token so the caller can remove it from the
     * snapshot and save the account state again.
     */
    fun migrateLegacy(token: String?, login: String?): Boolean {
        if (token.isNullOrBlank()) return false
        ensureLoaded()
        if (accounts.isNotEmpty()) return false
        val user = login?.takeIf { it.isNotBlank() } ?: "github"
        val account = GitAccount(
            id = stableId(user),
            login = user,
            name = user,
            avatarUrl = "",
            addedAt = System.currentTimeMillis()
        )
        upsert(account, token)
        return true
    }

    /** Numeric id derived from the login so repeated migrations stay idempotent. */
    private fun stableId(login: String): Long {
        val digest = MessageDigest.getInstance("SHA-256").digest(login.lowercase().toByteArray())
        return ((digest[0].toLong() and 0x7f) shl 24 or (digest[1].toLong() and 0xff) shl 16 or
            (digest[2].toLong() and 0xff) shl 8 or (digest[3].toLong() and 0xff)).coerceAtLeast(1)
    }

    private fun Long?.ifBlankZero(): Long = this?.takeIf { it > 0 } ?: System.currentTimeMillis()

    private fun ensureLoaded() {
        if (loaded) return
        loaded = true
        val text = store.read(FILE) ?: return
        runCatching {
            val arr = JSONObject(text).optJSONArray("accounts") ?: return
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                accounts.add(
                    GitAccount(
                        id = o.optLong("id", i + 1L),
                        login = o.optString("login"),
                        name = o.optString("name"),
                        avatarUrl = o.optString("avatarUrl"),
                        host = o.optString("host", "github.com"),
                        addedAt = o.optLong("addedAt"),
                        scopes = (0 until (o.optJSONArray("scopes")?.length() ?: 0))
                            .mapNotNull { o.optJSONArray("scopes")?.optString(it) }
                    )
                )
            }
        }
    }

    private fun save(active: Long) {
        val arr = JSONArray()
        accounts.forEach { a ->
            arr.put(
                JSONObject()
                    .put("id", a.id)
                    .put("login", a.login)
                    .put("name", a.name)
                    .put("avatarUrl", a.avatarUrl)
                    .put("host", a.host)
                    .put("addedAt", a.addedAt)
                    .put("scopes", JSONArray(a.scopes))
            )
        }
        store.write(FILE, JSONObject().put("accounts", arr).put("active", active).toString())
    }

    companion object {
        const val FILE = "git_accounts.json"
    }
}
