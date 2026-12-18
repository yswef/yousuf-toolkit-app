package feature.adhkar

import android.content.Context
import org.json.JSONArray

data class Dhikr(
    val id: Int,
    val text: String,
    val count: Int
)

data class DhikrCategory(
    val id: Int,
    val title: String,
    val items: List<Dhikr>
)

object AdhkarRepo {
    fun load(context: Context): List<DhikrCategory> = runCatching {
        val text = context.assets.open("adhkar/ar.json").bufferedReader().use { it.readText() }
        val root = JSONArray(text)
        val out = ArrayList<DhikrCategory>(root.length())
        for (i in 0 until root.length()) {
            val category = root.optJSONObject(i) ?: continue
            val items = ArrayList<Dhikr>()
            val array = category.optJSONArray("array") ?: JSONArray()
            for (j in 0 until array.length()) {
                val item = array.optJSONObject(j) ?: continue
                val body = item.optString("text")
                if (body.isNotBlank()) {
                    items.add(Dhikr(item.optInt("id", j + 1), body, item.optInt("count", 1).coerceAtLeast(1)))
                }
            }
            if (items.isNotEmpty()) {
                out.add(DhikrCategory(category.optInt("id", i + 1), category.optString("category"), items))
            }
        }
        out
    }.getOrDefault(emptyList())

    /** فئتان مستقلتان: أذكار الصباح وحدها وأذكار المساء وحدها (من الفئة المدمجة). */
    fun morningAndEvening(context: Context): Pair<DhikrCategory, DhikrCategory> {
        val combined = load(context).firstOrNull { it.title.contains("الصباح") }
        val items = combined?.items ?: emptyList()
        return DhikrCategory(MORNING_ID, "أذكار الصباح", items) to
            DhikrCategory(EVENING_ID, "أذكار المساء", items)
    }

    const val MORNING_ID = -1
    const val EVENING_ID = -2
}

/** توجيه سريع من الصفحة الرئيسية: أي فئة تُفتح مباشرة. */
object AdhkarLaunch {
    const val FOCUS_MORNING = "morning"
    const val FOCUS_EVENING = "evening"

    @Volatile
    var pendingFocus: String? = null
}

/** نجوم المفضلة — تُحفظ محلياً بمفاتيح ثابتة (معرف الفئة/الذكر). */
object AdhkarFavs {
    private const val PREFS = "adhkar_favs"
    private const val KEYS = "keys"

    fun all(context: Context): Set<String> =
        context.getSharedPreferences(PREFS, 0).getStringSet(KEYS, emptySet())?.toSet() ?: emptySet()

    /** يبدّل النجمة ويعيد true إذا صارت مفضّلة. */
    fun toggle(context: Context, key: String): Boolean {
        val prefs = context.getSharedPreferences(PREFS, 0)
        val cur = (prefs.getStringSet(KEYS, emptySet()) ?: emptySet()).toMutableSet()
        val added = if (cur.contains(key)) {
            cur.remove(key); false
        } else {
            cur.add(key); true
        }
        prefs.edit().putStringSet(KEYS, cur).apply()
        return added
    }
}
