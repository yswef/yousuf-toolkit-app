// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.journal

import java.time.LocalDate
import java.time.ZoneId

/**
 * يحلّل ملف التصدير النصي لتطبيق MyDiary ويحوّله إلى مذكرات جاهزة للإدخال.
 *
 * صيغة الملف: كل مذكرة تبدأ بسطر تاريخ (بالأرقام العربية أو الهندية مثل ٢٠٢٢/٠٨/٢٧)،
 * يليها عنوان اختياري ثم نص المذكرة، ويفصل بين المذكرات سطر "Powered by MyDiary"
 * متبوعاً بشريط من الشرطات.
 */
object MyDiaryImporter {

    data class Imported(
        val date: String,
        val title: String,
        val body: String,
        val mood: String,
        val at: Long
    )

    private val SEPARATOR = Regex("(?m)^Powered by MyDiary\\s*$")
    private val DASH_LINE = Regex("(?m)^-{5,}\\s*$")
    private val DATE_LINE = Regex("^([\\u0660-\\u06690-9]{4})/([\\u0660-\\u06690-9]{1,2})/([\\u0660-\\u06690-9]{1,2})$")
    private val MOOD_PROMPT = "ما هو شعورك اليوم؟"

    /** يعيد المذكرات مرتبة من الأقدم إلى الأحدث. يُرجع قائمة فارغة إذا لم يجد أي مذكرة. */
    fun parse(content: String, zone: ZoneId = ZoneId.systemDefault()): List<Imported> {
        return content.split(SEPARATOR)
            .map { it.replace(DASH_LINE, "") }
            .mapNotNull { parseBlock(it, zone) }
            .sortedBy { it.at }
    }

    private fun parseBlock(block: String, zone: ZoneId): Imported? {
        val lines = block.lines().map { it.trim() }
        val dateIndex = lines.indexOfFirst { it.isNotEmpty() && DATE_LINE.matches(it) }
        if (dateIndex < 0) return null
        val date = lines[dateIndex]
        val parsedDate = parseDate(date, zone) ?: return null

        val rest = lines.drop(dateIndex + 1).dropWhile { it.isEmpty() }
        if (rest.isEmpty()) return Imported(parsedDate.first, "", "", "", parsedDate.second)

        val first = rest.first()
        // السطر الأول عنوان إلا إذا بدا كسؤال من أسئلة قالب MyDiary
        val hasTitle = first.isNotEmpty() && first.length <= 80 && !first.endsWith("؟")
        val title = if (hasTitle) first else ""
        val bodyLines = if (hasTitle) rest.drop(1).dropWhile { it.isEmpty() } else rest
        val body = bodyLines.joinToString("\n").trim()
        val mood = extractMood(bodyLines)
        return Imported(parsedDate.first, title, body, mood, parsedDate.second)
    }

    private fun extractMood(bodyLines: List<String>): String {
        val idx = bodyLines.indexOfFirst { it.startsWith(MOOD_PROMPT) }
        if (idx < 0) return ""
        return bodyLines.drop(idx + 1).firstOrNull { it.isNotEmpty() }?.take(40) ?: ""
    }

    /** يحوّل ٢٠٢٢/٠٨/٢٧ أو 2022/08/27 إلى ("2022-08-27", epoch بداية اليوم). */
    private fun parseDate(raw: String, zone: ZoneId): Pair<String, Long>? {
        val match = DATE_LINE.matchEntire(raw) ?: return null
        val values = match.groupValues.drop(1).map { it.toLatinDigits() }
        return try {
            val date = LocalDate.of(values[0].toInt(), values[1].toInt(), values[2].toInt())
            date.toString() to date.atStartOfDay(zone).toInstant().toEpochMilli()
        } catch (e: Exception) {
            null
        }
    }

    private fun String.toLatinDigits(): String = buildString {
        for (ch in this@toLatinDigits) {
            val digit = when (ch) {
                in '\u0660'..'\u0669' -> ch.code - 0x0660
                in '\u06F0'..'\u06F9' -> ch.code - 0x06F0
                else -> -1
            }
            append(if (digit >= 0) ('0'.code + digit).toChar() else ch)
        }
    }
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
