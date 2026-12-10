// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.Manifest
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.BatteryManager
import android.util.Log
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R
import core.navigation.Routes
import core.widget.WidgetRouter
import data.local.Store
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import java.util.concurrent.atomic.AtomicLong
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

object UsageStatusNotifier {
    private const val JOB_ID = 0x5944
    internal const val CHANNEL = "device-usage-status"
    internal const val NOTIFICATION_ID = 0x5945
    internal const val ACTION_RESTORE = "com.yousuf.toolkit.action.RESTORE_USAGE_STATUS"
    internal const val ACTION_NEW_DAY = "com.yousuf.toolkit.action.USAGE_NEW_DAY"
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val postLock = Any()
    private val sequence = AtomicLong()

    /** The opt-in is stored by the caller before enabling the scheduled updates. */
    fun enable(context: Context) {
        val app = context.applicationContext
        runCatching { schedule(app) }.onFailure { Log.w("UsageStatus", "Could not schedule usage updates", it) }
        scope.launch { safeUpdate(app) }
    }

    /** Restore the opted-in notification after an app launch or a system event. */
    fun ensure(context: Context) {
        if (Store.of(context).usageStatusEnabled) enable(context)
    }

    fun disable(context: Context) {
        val app = context.applicationContext
        synchronized(postLock) {
            sequence.incrementAndGet()
            (app.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler).cancel(JOB_ID)
            (app.getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(dayChangeIntent(app))
            (app.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(NOTIFICATION_ID)
        }
    }

    fun notificationsAllowed(context: Context): Boolean {
        if (context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        return manager.areNotificationsEnabled() && manager.getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE
    }

    private fun schedule(context: Context) {
        synchronized(postLock) {
            if (!Store.of(context).usageStatusEnabled) return
            val scheduler = context.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler
            if (scheduler.getPendingJob(JOB_ID) == null) {
                scheduler.schedule(JobInfo.Builder(JOB_ID, ComponentName(context, UsageStatusJobService::class.java))
                    .setPersisted(true)
                    .setPeriodic(15 * 60_000L)
                    .build())
            }
            val zone = ZoneId.systemDefault()
            val nextDay = Instant.now().atZone(zone).toLocalDate().plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli()
            // Inexact and non-wakeup: refresh around midnight, or when the device next wakes.
            (context.getSystemService(Context.ALARM_SERVICE) as AlarmManager)
                .setAndAllowWhileIdle(AlarmManager.RTC, nextDay, dayChangeIntent(context))
        }
    }

    private fun dayChangeIntent(context: Context): PendingIntent = PendingIntent.getBroadcast(
        context, JOB_ID,
        Intent(context, UsageStatusDayReceiver::class.java).setAction(ACTION_NEW_DAY),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    /** Must run on a worker thread: network and app-usage queries may block. */
    internal fun update(context: Context) {
        val app = context.applicationContext
        if (!Store.of(app).usageStatusEnabled || !notificationsAllowed(app)) return
        val updateId = sequence.incrementAndGet()
        val manager = app.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (manager.getNotificationChannel(CHANNEL) == null) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, app.getString(R.string.usage_status_title), NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false) })
        }

        val now = Instant.now()
        val zone = ZoneId.systemDefault()
        val access = runCatching { AppUsage.hasAccess(app) }.getOrDefault(false)
        val minutes = if (access) runCatching { AppUsage.day(app, now.atZone(zone).toLocalDate()).totalMillis / 60_000L }.getOrNull() else null
        val network = if (access) NetworkUsageReader.today(app, now, zone) else null
        val battery = runCatching {
            (app.getSystemService(Context.BATTERY_SERVICE) as BatteryManager)
                .getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY).takeIf { it in 0..100 }
        }.getOrNull()
        val notification = buildNotification(app, access, minutes, network, battery, now)

        // A slow query crossing midnight or a timezone change must not publish yesterday as today.
        val currentZone = ZoneId.systemDefault()
        if (currentZone != zone || Instant.now().atZone(currentZone).toLocalDate() != now.atZone(zone).toLocalDate()) {
            scope.launch { safeUpdate(app) }
            return
        }
        synchronized(postLock) {
            if (updateId != sequence.get() || !Store.of(app).usageStatusEnabled || !notificationsAllowed(app)) return
            runCatching { manager.notify(NOTIFICATION_ID, notification) }
        }
    }

    internal fun buildNotification(
        context: Context,
        access: Boolean,
        minutes: Long?,
        network: DailyNetworkUsage?,
        battery: Int?,
        now: Instant = Instant.now()
    ): Notification {
        val unavailable = context.getString(R.string.usage_status_unavailable)
        val networkLine = when {
            !access -> context.getString(R.string.usage_status_network_permission)
            network?.total == null -> context.getString(R.string.usage_status_network_unavailable)
            else -> context.getString(R.string.usage_status_network_total, formatSize(network.total!!.total))
        }
        val breakdown = if (network == null) null else context.getString(
            R.string.usage_status_network_breakdown,
            network.wifi?.let { formatSize(it.total) } ?: unavailable,
            network.mobile?.let { formatSize(it.total) } ?: unavailable
        )
        val screen = minutes?.let { formatDuration(context, it) } ?: unavailable
        val batteryText = battery?.let { context.getString(R.string.usage_status_battery_percent, it) } ?: unavailable
        val other = context.getString(R.string.usage_status_other, screen, batteryText)
        // صفوف مفيدة فقط عند التوسيع — بلا ملاحظات تحذيرية طويلة (قرار المستخدم).
        val details = listOfNotNull(networkLine, breakdown, other).joinToString("\n")

        val dismissed = PendingIntent.getBroadcast(
            context, NOTIFICATION_ID,
            Intent(context, UsageStatusDismissedReceiver::class.java).setAction(ACTION_RESTORE),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val open = PendingIntent.getActivity(
            context, NOTIFICATION_ID,
            Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(WidgetRouter.EXTRA_HAS, true)
                putExtra(WidgetRouter.EXTRA_ROUTE, Routes.DEVICE_NOTIFICATIONS)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return Notification.Builder(context, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(context.getString(R.string.usage_status_title))
            .setContentText(networkLine)
            .setStyle(Notification.BigTextStyle().bigText(details))
            .setContentIntent(open)
            .setDeleteIntent(dismissed)
            .setOngoing(true)
            .setAutoCancel(false)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .build()
    }

    private fun formatDuration(context: Context, minutes: Long): String = when {
        minutes >= 60 -> context.getString(R.string.usage_status_hours_minutes, minutes / 60, minutes % 60)
        else -> context.getString(R.string.usage_status_minutes, minutes)
    }

    /** تنسيق حجم بيانات ثابت ومعروف (يحلّ محل Formatter.formatFileSize الذي كان يُنتج «ب.ب» لقيم صفرية/جزئية). */
    internal fun formatSize(bytes: Long): String {
        val kb = 1024.0
        val mb = kb * 1024.0
        val gb = mb * 1024.0
        return when {
            bytes < kb -> String.format(Locale.getDefault(), "%d ب", bytes)
            bytes < mb -> String.format(Locale.getDefault(), "%.1f ك.ب", bytes / kb)
            bytes < gb -> String.format(Locale.getDefault(), "%.1f م.ب", bytes / mb)
            else -> String.format(Locale.getDefault(), "%.2f غ.ب", bytes / gb)
        }
    }

    internal fun safeUpdate(context: Context) {
        runCatching { update(context) }.onFailure { Log.w("UsageStatus", "Could not refresh usage notification", it) }
    }

    internal fun restoreAsync(context: Context, pending: BroadcastReceiver.PendingResult, reschedule: Boolean) {
        val app = context.applicationContext
        scope.launch {
            try {
                if (Store.of(app).usageStatusEnabled) {
                    if (reschedule) runCatching { schedule(app) }.onFailure { Log.w("UsageStatus", "Could not reschedule usage updates", it) }
                    safeUpdate(app)
                }
            } catch (error: Exception) {
                Log.w("UsageStatus", "Could not restore usage notification", error)
            } finally {
                pending.finish()
            }
        }
    }
}

/** Android 14+ can swipe ongoing notifications; restore this explicitly opted-in one. */
class UsageStatusDismissedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == UsageStatusNotifier.ACTION_RESTORE) {
            UsageStatusNotifier.restoreAsync(context, goAsync(), reschedule = false)
        }
    }
}

/** Refresh at the start of a local day, subject to Android's background limits. */
class UsageStatusDayReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == UsageStatusNotifier.ACTION_NEW_DAY) {
            UsageStatusNotifier.restoreAsync(context, goAsync(), reschedule = true)
        }
    }
}

/** JobScheduler is persisted, but these events also refresh the visible summary promptly. */
class UsageStatusSystemReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action in setOf(Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED)) {
            UsageStatusNotifier.restoreAsync(context, goAsync(), reschedule = true)
        }
    }
}

class UsageStatusJobService : JobService() {
    private var job: Job? = null
    override fun onStartJob(params: JobParameters): Boolean {
        job = CoroutineScope(Dispatchers.IO).launch {
            try {
                UsageStatusNotifier.safeUpdate(this@UsageStatusJobService)
            } finally {
                jobFinished(params, false)
            }
        }
        return true
    }

    override fun onStopJob(params: JobParameters): Boolean {
        job?.cancel()
        return true
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
