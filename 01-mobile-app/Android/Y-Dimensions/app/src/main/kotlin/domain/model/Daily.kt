package domain.model

data class SleepLog(
    val id: Long,
    val hours: Double,
    val at: Long
)

/**
 * جلسة استشعار جودة النوم: تُسجَّل من وضع النوم التلقائي (الاستشعار بمستشعر الحركة
 * والشاشة والمايكروفون) وتُعرض كتقرير جودة 0-100.
 */
data class SleepSenseRecord(
    val id: Long,
    val startedAt: Long,
    val endedAt: Long,
    val score: Int,
    val movements: Int,
    val interruptions: Int,
    val noisePercent: Int
) {
    val hours: Double get() = ((endedAt - startedAt) / 3_600_000.0).coerceAtLeast(0.0)
}

data class LearnItem(
    val id: Long,
    val title: String,
    val minutes: Int,
    val target: Int,
    val rewarded: Boolean
)

data class Book(
    val id: Long,
    val title: String,
    val page: Int,
    val pages: Int,
    val rewarded: Boolean
)

val prayerKeys = listOf("fajr", "dhuhr", "asr", "maghrib", "isha")
