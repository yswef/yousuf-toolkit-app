// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * A tiny, atomic JSON document store for Git book data.
 *
 * The Git book keeps its own files (`git_repos.json`, ...) instead of extending
 * the account snapshot format, so repository links survive account switches,
 * logout and backup imports. Secrets never live here; they go through
 * [core.git.engine.SecureText].
 */
interface RepoPersistence {
    fun read(name: String): String?
    fun write(name: String, text: String)
}

class FileRepoPersistence(private val dir: File) : RepoPersistence {
    override fun read(name: String): String? {
        val file = File(dir, name)
        return runCatching { if (file.isFile) file.readText() else null }.getOrNull()
    }

    override fun write(name: String, text: String) {
        dir.mkdirs()
        val target = File(dir, name)
        val temp = File(dir, name + ".tmp")
        temp.writeText(text)
        if (!temp.renameTo(target)) {
            target.writeText(text)
            temp.delete()
        }
    }
}

class MemoryRepoPersistence : RepoPersistence {
    private val values = LinkedHashMap<String, String>()
    override fun read(name: String): String? = values[name]
    override fun write(name: String, text: String) {
        values[name] = text
    }
}

internal fun JSONObject.optStringOrNull(key: String): String? =
    if (has(key) && !isNull(key)) optString(key) else null

internal fun JSONArray.strings(): List<String> = (0 until length()).mapNotNull { optString(it, null) }
