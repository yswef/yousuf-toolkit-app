// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.os.BatteryManager
import android.os.Build
import android.os.Process
import android.net.TrafficStats
import data.local.Store
import com.yousuf.toolkit.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import java.time.LocalDate

object UsageStatusNotifier {
    private const val JOB_ID = 0x5944
    private const val CHANNEL = "device-usage-status"
    private const val NOTIFICATION_ID = 0x5945

    fun enable(context: Context) {
        update(context)
        val scheduler = context.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler
        scheduler.schedule(JobInfo.Builder(JOB_ID, ComponentName(context, UsageStatusJobService::class.java))
            .setPersisted(true)
            .setPeriodic(15 * 60_000L)
            .build())
    }

    fun disable(context: Context) {
        (context.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler).cancel(JOB_ID)
        (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(NOTIFICATION_ID)
    }

    fun update(context: Context) {
        if (!Store.of(context).usageStatusEnabled) return
        if (Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(CHANNEL) == null) {
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "ملخص استخدام الجهاز", NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false) })
        }
        val minutes = if (AppUsage.hasAccess(context)) AppUsage.day(context, LocalDate.now()).totalMillis / 60_000L else -1L
        val usage = if (minutes < 0L) "فعّل إذن إحصاءات الاستخدام" else formatDuration(minutes)
        val rx = TrafficStats.getUidRxBytes(Process.myUid()).coerceAtLeast(0L)
        val tx = TrafficStats.getUidTxBytes(Process.myUid()).coerceAtLeast(0L)
        val battery = (context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        val text = "استخدام اليوم: $usage · بيانات التطبيق منذ التشغيل: ${android.text.format.Formatter.formatFileSize(context, rx)} وارد / ${android.text.format.Formatter.formatFileSize(context, tx)} صادر · البطارية $battery%"
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(context, CHANNEL) else Notification.Builder(context)
        manager.notify(NOTIFICATION_ID, builder
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("ملخص استخدام الجهاز")
            .setContentText(text)
            .setStyle(Notification.BigTextStyle().bigText(text))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .build())
    }

    private fun formatDuration(minutes: Long): String = when {
        minutes >= 60 -> "${minutes / 60} س ${minutes % 60} د"
        else -> "$minutes د"
    }
}

class UsageStatusJobService : JobService() {
    private var job: Job? = null
    override fun onStartJob(params: JobParameters): Boolean {
        job = CoroutineScope(Dispatchers.IO).launch {
            UsageStatusNotifier.update(this@UsageStatusJobService)
            jobFinished(params, false)
        }
        return true
    }

    override fun onStopJob(params: JobParameters): Boolean {
        job?.cancel()
        return true
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
