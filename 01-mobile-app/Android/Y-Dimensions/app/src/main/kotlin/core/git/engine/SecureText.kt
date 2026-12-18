// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/**
 * Abstraction over secret storage so the Git engine stays testable on the JVM.
 *
 * Production code uses [AndroidSecureText], which keeps every secret encrypted
 * with a non-exportable Android Keystore key. Plain SharedPreferences are never
 * used for tokens.
 */
interface SecureText {
    fun read(key: String): String?
    fun write(key: String, value: String)
    fun remove(key: String)
    fun contains(key: String): Boolean
}

/** In-memory store used by unit tests and by "remember for this session" flows. */
class MemorySecureText : SecureText {
    private val values = LinkedHashMap<String, String>()

    override fun read(key: String): String? = values[key]
    override fun write(key: String, value: String) {
        values[key] = value
    }

    override fun remove(key: String) {
        values.remove(key)
    }

    override fun contains(key: String): Boolean = values.containsKey(key)
}
