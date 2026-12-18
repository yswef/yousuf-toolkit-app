// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.Manifest
import android.app.AppOpsManager
import android.app.Notification
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.Process
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.yousuf.toolkit.R
import data.local.Store
import java.time.Instant
import java.time.ZoneId
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class UsageStatusNotifierTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private val context = instrumentation.targetContext

    @Test
    fun notificationShowsCompleteDailyTotalAndMarksPartialDataUnavailable() {
        val wifi = NetworkBytes(4_000_000, 1_000_000)
        val mobile = NetworkBytes(2_000_000, 3_000_000)
        val complete = DailyNetworkUsage(0, 1, wifi, mobile)
        val notification = UsageStatusNotifier.buildNotification(context, true, 65, complete, 82)
        assertTrue(notification.flags and Notification.FLAG_ONGOING_EVENT != 0)
        assertTrue(notification.flags and Notification.FLAG_AUTO_CANCEL == 0)
        assertNotNull(notification.deleteIntent)
        assertNotNull(notification.contentIntent)
        assertEquals(
            context.getString(R.string.usage_status_network_total, UsageStatusNotifier.formatSize(10_000_000)),
            notification.extras.getCharSequence(Notification.EXTRA_TEXT).toString()
        )
        val details = notification.extras.getCharSequence(Notification.EXTRA_BIG_TEXT).toString()
        assertTrue(details.contains(UsageStatusNotifier.formatSize(wifi.total)))
        assertTrue(details.contains(UsageStatusNotifier.formatSize(mobile.total)))
        assertTrue(details.contains(context.getString(R.string.usage_status_hours_minutes, 1, 5)))
        assertTrue(details.contains(context.getString(R.string.usage_status_battery_percent, 82)))

        val partial = UsageStatusNotifier.buildNotification(context, true, null, complete.copy(mobile = null), null)
        assertEquals(context.getString(R.string.usage_status_network_unavailable), partial.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
        val denied = UsageStatusNotifier.buildNotification(context, false, null, null, null)
        assertEquals(context.getString(R.string.usage_status_network_permission), denied.extras.getCharSequence(Notification.EXTRA_TEXT).toString())
    }

    @Test
    fun dismissalRestoresOnlyWhileTheUserHasEnabledTheSummary() {
        val previousPermission = context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        if (!previousPermission) instrumentation.uiAutomation.grantRuntimePermission(context.packageName, Manifest.permission.POST_NOTIFICATIONS)
        val store = Store.of(context)
        val wasEnabled = store.usageStatusEnabled
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        try {
            store.updateUsageStatusEnabled(true)
            UsageStatusNotifier.update(context)
            val publishDeadline = android.os.SystemClock.elapsedRealtime() + 5_000L
            var active = manager.activeNotifications.firstOrNull { it.id == UsageStatusNotifier.NOTIFICATION_ID }
            while (active == null && android.os.SystemClock.elapsedRealtime() < publishDeadline) {
                Thread.sleep(50)
                active = manager.activeNotifications.firstOrNull { it.id == UsageStatusNotifier.NOTIFICATION_ID }
            }
            assertNotNull(
                "Usage status notification was not posted (enabled=${store.usageStatusEnabled}, " +
                    "permission=${context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)}, " +
                    "notificationsEnabled=${manager.areNotificationsEnabled()}, " +
                    "channelImportance=${manager.getNotificationChannel(UsageStatusNotifier.CHANNEL)?.importance})",
                active
            )
            val dismissed = requireNotNull(active!!.notification.deleteIntent)
            manager.cancel(UsageStatusNotifier.NOTIFICATION_ID)
            // NotificationManager.cancel() is asynchronous: the system removes the
            // record slightly after the call, so poll instead of asserting at once.
            val cancelDeadline = android.os.SystemClock.elapsedRealtime() + 5_000L
            while (manager.activeNotifications.any { it.id == UsageStatusNotifier.NOTIFICATION_ID } &&
                android.os.SystemClock.elapsedRealtime() < cancelDeadline
            ) {
                Thread.sleep(50)
            }
            assertNull(manager.activeNotifications.firstOrNull { it.id == UsageStatusNotifier.NOTIFICATION_ID })

            val restored = CountDownLatch(1)
            dismissed.send(context, 0, null, { _, _, _, _, _ -> restored.countDown() }, Handler(Looper.getMainLooper()))
            assertTrue("Dismiss broadcast was not delivered", restored.await(20, TimeUnit.SECONDS))
            val deadline = android.os.SystemClock.elapsedRealtime() + 20_000L
            while (manager.activeNotifications.none { it.id == UsageStatusNotifier.NOTIFICATION_ID } && android.os.SystemClock.elapsedRealtime() < deadline) {
                Thread.sleep(100)
            }
            assertNotNull("Dismissed summary was not restored", manager.activeNotifications.firstOrNull { it.id == UsageStatusNotifier.NOTIFICATION_ID })

            store.updateUsageStatusEnabled(false)
            UsageStatusNotifier.disable(context)
            val stopped = CountDownLatch(1)
            dismissed.send(context, 0, null, { _, _, _, _, _ -> stopped.countDown() }, Handler(Looper.getMainLooper()))
            assertTrue("Dismiss broadcast was not delivered", stopped.await(20, TimeUnit.SECONDS))
            // The send callback may precede completion of a receiver using goAsync();
            // again, removal is asynchronous, so wait for the record to disappear.
            val stopDeadline = android.os.SystemClock.elapsedRealtime() + 10_000L
            while (manager.activeNotifications.any { it.id == UsageStatusNotifier.NOTIFICATION_ID } &&
                android.os.SystemClock.elapsedRealtime() < stopDeadline
            ) {
                Thread.sleep(100)
            }
            assertNull(manager.activeNotifications.firstOrNull { it.id == UsageStatusNotifier.NOTIFICATION_ID })
        } finally {
            store.updateUsageStatusEnabled(wasEnabled)
            if (wasEnabled) UsageStatusNotifier.enable(context) else UsageStatusNotifier.disable(context)
            // Revoking a runtime permission kills the instrumented app process on Android.
            // The permission grant is confined to the disposable emulator/test install.
        }
    }

    @Test
    fun androidNetworkStatsCanBeReadForTheWholeDayWithUsageAccess() {
        val ops = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName)
        fun shell(command: String) {
            ParcelFileDescriptor.AutoCloseInputStream(instrumentation.uiAutomation.executeShellCommand(command))
                .bufferedReader().use { it.readText() }
        }
        try {
            shell("appops set ${context.packageName} GET_USAGE_STATS allow")
            assertTrue(AppUsage.hasAccess(context))
            val now = Instant.now()
            val zone = ZoneId.systemDefault()
            val result = NetworkUsageReader.today(context, now, zone)
            assertEquals(now.atZone(zone).toLocalDate().atStartOfDay(zone).toInstant().toEpochMilli(), result.startMillis)
            assertEquals(now.toEpochMilli(), result.endMillis)
            assertNotNull("Wi-Fi statistics should be readable with usage access", result.wifi)
            assertNotNull("Mobile statistics should be readable with usage access", result.mobile)
            assertNotNull(result.total)
        } finally {
            val original = when (mode) {
                AppOpsManager.MODE_ALLOWED -> "allow"
                AppOpsManager.MODE_IGNORED -> "ignore"
                AppOpsManager.MODE_ERRORED -> "deny"
                else -> "default"
            }
            shell("appops set ${context.packageName} GET_USAGE_STATS $original")
            assertEquals(mode == AppOpsManager.MODE_ALLOWED, AppUsage.hasAccess(context))
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
