// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R
import data.local.Store
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/**
 * الإشعارات الذكية اليومية: ملخص صباحي واحد (مهام متبقية + ماء + أولوية)
 * وتذكير الماء عند التأخر عن الهدف المتوقع لوقت اليوم.
 */
object MorningSummary {
    private const val MORNING_ID = 0x594D
    private const val WATER_ID = 0x594E
    internal const val CHANNEL = "y-dimension-daily"
    private const val MORNING_HOUR = 8
    private const val WATER_START_HOUR = 9
    private const val WATER_END_HOUR = 23
    private const val WATER_STEP_HOURS = 3

    fun ensure(context: Context) {
        val app = context.applicationContext
        runCatching {
            if (Store.of(app).morningSummaryEnabled) scheduleMorning(app) else cancel(app, MORNING_ID)
            if (Store.of(app).waterReminderEnabled) scheduleWater(app, System.currentTimeMillis() + 60_000L) else cancel(app, WATER_ID)
        }
    }

    fun scheduleMorning(context: Context) {
        val zone = ZoneId.systemDefault()
        var at = LocalDate.now().atTime(MORNING_HOUR, 0).atZone(zone).toInstant().toEpochMilli()
        if (at <= System.currentTimeMillis()) {
            at = LocalDate.now().plusDays(1).atTime(MORNING_HOUR, 0).atZone(zone).toInstant().toEpochMilli()
        }
        schedule(context, MORNING_ID, at, MorningSummaryReceiver::class.java)
    }

    /** يجدول التذكير التالي بعد [from] داخل نافذة اليقظة (9 صباحاً حتى 11 مساءً بفارق 3 ساعات). */
    fun scheduleWater(context: Context, from: Long) {
        val zone = ZoneId.systemDefault()
        val zoneNow = Instant.ofEpochMilli(from).atZone(zone)
        var candidate = zoneNow.toLocalDate().atTime(WATER_START_HOUR, 15).atZone(zone).toInstant().toEpochMilli()
        while (candidate < from) {
            candidate += WATER_STEP_HOURS * 3_600_000L
        }
        val hour = Instant.ofEpochMilli(candidate).atZone(zone).hour
        if (hour > WATER_END_HOUR) {
            candidate = zoneNow.toLocalDate().plusDays(1).atTime(WATER_START_HOUR, 15).atZone(zone).toInstant().toEpochMilli()
        }
        schedule(context, WATER_ID, candidate, WaterGapReceiver::class.java)
    }

    private fun schedule(context: Context, id: Int, at: Long, receiver: Class<out BroadcastReceiver>) {
        val alarm = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pending = PendingIntent.getBroadcast(
            context,
            id,
            Intent(context, receiver),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        runCatching { alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending) }
    }

    private fun cancel(context: Context, id: Int) {
        val alarm = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        for (receiver in listOf(MorningSummaryReceiver::class.java, WaterGapReceiver::class.java)) {
            val pending = PendingIntent.getBroadcast(
                context,
                id,
                Intent(context, receiver),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarm.cancel(pending)
        }
    }

    internal fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channel = NotificationChannel(
                CHANNEL,
                context.getString(R.string.daily_notif_channel),
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply { description = context.getString(R.string.daily_notif_channel_desc) }
            manager.createNotificationChannel(channel)
        }
    }

    internal fun post(context: Context, id: Int, title: String, text: String) {
        ensureChannel(context)
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val open = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = Notification.Builder(context, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(Notification.BigTextStyle().bigText(text))
            .setAutoCancel(true)
            .setContentIntent(open)
            .build()
        manager.notify(id, notification)
    }
}

private fun fmtL(ml: Int): String = String.format(java.util.Locale.US, "%.1f", ml / 1000.0)

class MorningSummaryReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val store = Store.of(context)
        val remaining = store.tasks.filterNot { it.done }
        val water = store.waterToday()
        val goal = store.waterGoalMl()
        val parts = mutableListOf<String>()
        parts += context.resources.getQuantityString(R.plurals.morning_summary_tasks, remaining.size, remaining.size)
        if (goal > 0) parts += context.getString(R.string.morning_summary_water, fmtL(water), fmtL(goal))
        remaining.maxByOrNull { it.priority }?.let { parts += context.getString(R.string.morning_summary_priority, it.title) }
        MorningSummary.post(context, 0x594D, context.getString(R.string.morning_summary_title), parts.joinToString(" · "))
        MorningSummary.scheduleMorning(context)
    }
}

class WaterGapReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val store = Store.of(context)
        val goal = store.waterGoalMl()
        val hour = java.time.LocalTime.now().hour
        if (store.waterReminderEnabled && goal > 0 && hour in 9..23) {
            // التقدّم المتوقع: نصف الهدف عند منتصف النافذة (9→23).
            val expected = goal * (hour - 8) / 15.0
            if (store.waterToday() < expected) {
                MorningSummary.post(
                    context,
                    0x594E,
                    context.getString(R.string.water_reminder_title),
                    context.getString(R.string.water_reminder_text, fmtL(store.waterToday()), fmtL(goal))
                )
            }
        }
        MorningSummary.scheduleWater(context, System.currentTimeMillis() + store.waterReminderEvery * 60_000L)
    }
}
