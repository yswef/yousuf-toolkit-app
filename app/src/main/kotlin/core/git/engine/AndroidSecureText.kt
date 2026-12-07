// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import android.content.Context
import android.util.Log
import core.security.VaultCrypto

/**
 * Secrets for the Git book: GitHub tokens, SSH passphrases and future keys.
 *
 * Each value is encrypted with an AES-GCM key that lives in the Android
 * Keystore and cannot be exported. Only ciphertext is persisted in a private
 * preferences file inside the app sandbox. Tokens are never written to
 * `state.json`, account snapshots, backups, logs or exported packages.
 */
class AndroidSecureText(context: Context) : SecureText {
    private val prefs = context.applicationContext
        .getSharedPreferences("git_secrets", Context.MODE_PRIVATE)

    override fun read(key: String): String? {
        val stored = prefs.getString(key, null) ?: return null
        val plain = VaultCrypto.decrypt(stored)
        if (plain == null) {
            // A Keystore key can disappear after a device restore; drop the
            // unreadable ciphertext instead of keeping a broken credential.
            Log.w(TAG, "Secret $key could not be decrypted; removing it")
            prefs.edit().remove(key).apply()
        }
        return plain
    }

    override fun write(key: String, value: String) {
        val encrypted = VaultCrypto.encrypt(value) ?: throw IllegalStateException("Keystore unavailable")
        prefs.edit().putString(key, encrypted).apply()
    }

    override fun remove(key: String) {
        prefs.edit().remove(key).apply()
    }

    override fun contains(key: String): Boolean = prefs.contains(key)

    /** Full wipe used by "sign out of all GitHub accounts" and lockdown. */
    fun clearAll() {
        prefs.edit().clear().apply()
    }

    private companion object {
        const val TAG = "GitSecrets"
    }
}
