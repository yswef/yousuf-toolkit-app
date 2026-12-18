package core.device

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.app.usage.UsageEvents
import android.content.Context
import android.content.pm.PackageManager
import android.os.Process
import java.time.LocalDate
import java.time.ZoneId

data class UsageEntry(
    val pkg: String,
    val label: String,
    val foregroundMillis: Long,
    val launches: Int,
    val firstUseAt: Long,
    val lastUseAt: Long
) {
    val minutes: Int get() = (foregroundMillis / 60_000L).toInt()
}

data class DailyUsage(val date: LocalDate, val millis: Long)
data class UsageDay(val date: LocalDate, val entries: List<UsageEntry>) {
    val totalMillis: Long get() = entries.sumOf { it.foregroundMillis }
}
data class AppUsageDetail(val app: UsageEntry, val days: List<DailyUsage>)

object AppUsage {
    fun hasAccess(context: Context): Boolean {
        val manager = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = manager.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun today(context: Context): List<UsageEntry> = day(context, LocalDate.now()).entries

    fun day(context: Context, date: LocalDate): UsageDay {
        if (!hasAccess(context)) return UsageDay(date, emptyList())
        val zone = ZoneId.systemDefault()
        val start = date.atStartOfDay(zone).toInstant().toEpochMilli()
        val end = if (date == LocalDate.now()) System.currentTimeMillis()
        else date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli()
        if (end <= start) return UsageDay(date, emptyList())
        val manager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val stats = runCatching { manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, start, end).orEmpty() }
            .getOrDefault(emptyList())
        val events = runCatching { manager.queryEvents(start, end) }.getOrNull()
        val counts = HashMap<String, Int>()
        val first = HashMap<String, Long>()
        val last = HashMap<String, Long>()
        val lastCounted = HashMap<String, Long>()
        if (events != null) {
            val event = UsageEvents.Event()
            while (runCatching { events.hasNextEvent() }.getOrDefault(false)) {
                if (!events.getNextEvent(event)) break
                val resumed = event.eventType == UsageEvents.Event.MOVE_TO_FOREGROUND ||
                    (android.os.Build.VERSION.SDK_INT >= 29 && event.eventType == UsageEvents.Event.ACTIVITY_RESUMED)
                if (!resumed) continue
                val pkg = event.packageName ?: continue
                val prior = lastCounted[pkg] ?: 0L
                if (event.timeStamp - prior > 1_000L) counts[pkg] = (counts[pkg] ?: 0) + 1
                lastCounted[pkg] = event.timeStamp
                if (pkg !in first) first[pkg] = event.timeStamp
                last[pkg] = event.timeStamp
            }
        }
        val pm = context.packageManager
        val rows = stats.asSequence()
            .groupBy { it.packageName }
            .mapNotNull { (pkg, records) ->
                val time = records.sumOf { it.totalTimeInForeground }.coerceAtLeast(0L)
                if (time < 5_000L) return@mapNotNull null
                UsageEntry(
                    pkg = pkg,
                    label = label(pm, pkg),
                    foregroundMillis = time,
                    launches = counts[pkg] ?: 0,
                    firstUseAt = first[pkg] ?: 0L,
                    lastUseAt = last[pkg] ?: 0L
                )
            }
            .sortedByDescending { it.foregroundMillis }
            .toList()
        return UsageDay(date, rows)
    }

    fun detail(context: Context, pkg: String, date: LocalDate, days: Int = 7): AppUsageDetail {
        val endDay = day(context, date)
        val app = endDay.entries.firstOrNull { it.pkg == pkg }
            ?: UsageEntry(pkg, label(context.packageManager, pkg), 0L, 0, 0L, 0L)
        val firstDate = date.minusDays((days - 1).coerceAtLeast(0).toLong())
        val daily = (0 until days.coerceAtLeast(1)).map { offset ->
            val target = firstDate.plusDays(offset.toLong())
            val entry = if (target == date) endDay.entries.firstOrNull { it.pkg == pkg }
            else day(context, target).entries.firstOrNull { it.pkg == pkg }
            DailyUsage(target, entry?.foregroundMillis ?: 0L)
        }
        return AppUsageDetail(app, daily)
    }

    fun packageMinutes(context: Context, pkg: String, date: LocalDate = LocalDate.now()): Int =
        day(context, date).entries.firstOrNull { it.pkg == pkg }?.minutes ?: 0

    fun label(packageManager: PackageManager, pkg: String): String = runCatching {
        packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString()
    }.getOrDefault(pkg)
}
