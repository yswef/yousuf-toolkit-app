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
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.yousuf.toolkit.R
import data.local.Store
import java.time.LocalDate

/** جدولة أذان كل صلاة + فحص صامت للفائت يفتح «الإدخال المتأخر» مباشرة. */
object PrayerNotifier {
    private const val ADHAN_BASE = 59400L
    private const val MISSED_BASE = 59500L

    fun ensure(context: Context) {
        scheduleAll(context)
    }

    fun scheduleAll(context: Context) {
        val store = Store.of(context)
        val now = System.currentTimeMillis()
        for (offset in 0..1) {
            val date = LocalDate.now().plusDays(offset.toLong())
            prayerSlots().forEachIndexed { index, (key, _) ->
                val at = store.prayerWindowStart(key, date)
                if (at > now) {
                    Alarms.schedule(
                        context,
                        ADHAN_BASE + offset * 10 + index,
                        at,
                        context.getString(R.string.prayer_notif_title),
                        context.getString(prayerNameRes(key)),
                        kind = "adhan"
                    )
                }
                val endAt = store.prayerWindowEnd(key, date)
                if (endAt > now) {
                    scheduleMissed(context, MISSED_BASE + offset * 10 + index, endAt, key)
                }
            }
        }
    }

    private fun prayerSlots(): List<Pair<String, Int>> = listOf(
        "fajr" to R.string.faith_fajr,
        "dhuhr" to R.string.faith_dhuhr,
        "asr" to R.string.faith_asr,
        "maghrib" to R.string.faith_maghrib,
        "isha" to R.string.faith_isha
    )

    fun prayerNameRes(key: String): Int = when (key) {
        "fajr" -> R.string.faith_fajr
        "dhuhr" -> R.string.faith_dhuhr
        "asr" -> R.string.faith_asr
        "maghrib" -> R.string.faith_maghrib
        else -> R.string.faith_isha
    }

    private fun scheduleMissed(context: Context, id: Long, at: Long, prayerKey: String) {
        val alarm = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarm.canScheduleExactAlarms()) return
        val intent = Intent(context, PrayerMissedReceiver::class.java).apply {
            putExtra("prayer", prayerKey)
        }
        val pending = PendingIntent.getBroadcast(
            context,
            id.toInt(),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            alarm.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending)
        } else {
            alarm.setExact(AlarmManager.RTC_WAKEUP, at, pending)
        }
    }
}

/** فحص فوات الصلاة: إشعار صامت يفتح تبويب «الإدخال المتأخر». */
class PrayerMissedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val store = Store.of(context)
        val key = intent.getStringExtra("prayer").orEmpty()
        if (key.isBlank()) return
        val late = store.prayerLateEntry(LocalDate.now().toString(), key)
        val recorded = store.prayersToday().contains(key)
        if (!recorded && late == null && System.currentTimeMillis() >= store.prayerWindowEnd(key)) {
            post(context, key)
        }
        // إعادة الجدولة للغد
        PrayerNotifier.scheduleAll(context)
    }

    private fun post(context: Context, key: String) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val channelId = "y-dimension-prayer-missed"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, context.getString(R.string.prayer_missed_channel), NotificationManager.IMPORTANCE_LOW).apply {
                description = context.getString(R.string.prayer_missed_channel_desc)
                setSound(null, null)
                enableVibration(false)
            }
            manager.createNotificationChannel(channel)
        }
        val open = PendingIntent.getActivity(
            context,
            0,
            Intent(context, com.yousuf.toolkit.MainActivity::class.java).apply {
                putExtra(core.widget.WidgetRouter.EXTRA_HAS, true)
                putExtra(core.widget.WidgetRouter.EXTRA_ROUTE, "faith_late")
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val name = context.getString(PrayerNotifier.prayerNameRes(key))
        val notification = Notification.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(context.getString(R.string.prayer_missed_title))
            .setContentText(context.getString(R.string.prayer_missed_text, name))
            .setAutoCancel(true)
            .setContentIntent(open)
            .build()
        manager.notify(0x5960 + key.hashCode() % 100, notification)
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
