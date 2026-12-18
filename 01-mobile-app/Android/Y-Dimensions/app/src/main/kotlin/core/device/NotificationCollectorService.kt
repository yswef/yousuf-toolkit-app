// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R
import core.navigation.Routes
import core.widget.WidgetRouter
import data.local.Store
import domain.model.Ledger
import domain.model.NotificationRule
import domain.model.currencyAmount

class NotificationCollectorService : NotificationListenerService() {
    companion object {
        @Volatile private var activeService: NotificationCollectorService? = null
        fun clearSystemNotificationDrawer(): Boolean = runCatching {
            val service = activeService ?: return false
            service.cancelAllNotifications()
            true
        }.getOrDefault(false)
    }

    override fun onListenerConnected() {
        super.onListenerConnected()
        activeService = this
    }

    override fun onListenerDisconnected() {
        if (activeService === this) activeService = null
        super.onListenerDisconnected()
    }

    override fun onDestroy() {
        if (activeService === this) activeService = null
        super.onDestroy()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        val notification: Notification = sbn.notification
        if (notification.flags and Notification.FLAG_ONGOING_EVENT != 0) return
        if (notification.flags and Notification.FLAG_GROUP_SUMMARY != 0) return
        val store = Store.of(this)
        val packageName = sbn.packageName
        val captureSelected = store.notificationCaptureEnabled && packageName in store.notificationCapturePackages
        val extras = notification.extras
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
        val bigText = extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString().orEmpty()
        val lines = extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)?.map { it?.toString().orEmpty() }.orEmpty()
        val bodies = listOf(text, bigText).plus(lines).filter { it.isNotBlank() }.distinct()
        val combined = bodies.joinToString("\n")
        val rule = if (captureSelected && (title.isNotBlank() || combined.isNotBlank())) store.matchingNotificationRule(packageName, title, combined) else null

        val cleanerMatches = store.notificationCleanupEnabled &&
            packageName in store.notificationCleanupPackages &&
            packageName !in store.notificationCleanupKeepPackages &&
            rule?.action != "keep"
        if (cleanerMatches) runCatching { cancelNotification(sbn.key) }

        // حركات المحفظة (جيب/جب...) تُسجَّل تلقائياً من أي إشعار لمصدر محفظة معروف، حتى لو
        // لم تكن حزمة الإشعار ضمن قائمة الالتقاط المحدَّدة — هذه ميزة «الإشعارات إلى المال».
        if (title.isNotBlank() || combined.isNotBlank()) {
            val parsed = WalletTxParser.parseAll(
                context = this,
                source = "notification",
                sender = sbn.packageName,
                title = title,
                text = combined,
                at = sbn.postTime
            )
            store.importSmsDetailed(parsed).forEach(::postRecordedTransaction)
        }

        if (!captureSelected || (title.isBlank() && combined.isBlank())) return

        if (rule?.action == "discard") {
            runCatching { cancelNotification(sbn.key) }
            return
        }
        if (rule?.action == "learn") {
            val learningTitle = listOf(title, combined).filter { it.isNotBlank() }.joinToString(" — ").take(180)
            store.addLearn(learningTitle, 10)
            runCatching { cancelNotification(sbn.key) }
        }

        val entry = store.addNotification(sbn.packageName, title, combined, sbn.postTime, favorite = rule?.action == "favorite")
        if (rule?.action == "favorite" && entry != null) postFavoriteNotification(rule, title, combined)
    }

    private fun postFavoriteNotification(rule: NotificationRule, title: String, text: String) {
        runCatching {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val mayBypassDnd = Build.VERSION.SDK_INT >= 23 && manager.isNotificationPolicyAccessGranted && rule.bypassDnd
            val channelId = "notification-rule-${rule.id}-${rule.soundUri.hashCode()}-${if (mayBypassDnd) "dnd" else "normal"}"
            if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(channelId) == null) {
                val attributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
                val channel = NotificationChannel(channelId, "تنبيه مميز · ${rule.keyword}", NotificationManager.IMPORTANCE_HIGH).apply {
                    enableVibration(true)
                    if (rule.soundUri.isNotBlank()) setSound(Uri.parse(rule.soundUri), attributes)
                    if (mayBypassDnd) setBypassDnd(true)
                }
                manager.createNotificationChannel(channel)
            }
            val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channelId) else Notification.Builder(this)
            manager.notify((rule.id % Int.MAX_VALUE).toInt().coerceAtLeast(1), builder
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title.ifBlank { "إشعار مميز" })
                .setContentText(text.take(180))
                .setAutoCancel(true)
                .build())
        }
    }

    private fun postRecordedTransaction(entry: Ledger) {
        runCatching {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val channelId = "wallet-recorded-transactions"
            if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(channelId) == null) {
                manager.createNotificationChannel(NotificationChannel(channelId, "حركات الحساب", NotificationManager.IMPORTANCE_DEFAULT))
            }
            val tap = Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(WidgetRouter.EXTRA_HAS, true)
                putExtra(WidgetRouter.EXTRA_ROUTE, Routes.MONEY)
                putExtra(WidgetRouter.EXTRA_LEDGER_ID, entry.id)
            }
            val pending = PendingIntent.getActivity(
                this,
                (entry.id % Int.MAX_VALUE).toInt(),
                tap,
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            val amount = currencyAmount(entry.amount, entry.currency)
            val title = if (entry.source.endsWith("_transfer")) "تم تسجيل تحويل بمبلغ $amount" else "تم تسجيل عملية بمبلغ $amount"
            val content = "$title. انقر للتعديل."
            val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channelId) else Notification.Builder(this)
            val notification = builder
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText("انقر للتعديل")
                .setStyle(Notification.BigTextStyle().bigText(content))
                .setContentIntent(pending)
                .setAutoCancel(true)
                .build()
            manager.notify((entry.id % Int.MAX_VALUE).toInt().coerceAtLeast(1), notification)
        }
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification) {
        if (sbn.packageName == packageName && sbn.id == UsageStatusNotifier.NOTIFICATION_ID) {
            // The summary is explicitly opted in; restore it if a listener removes it.
            UsageStatusNotifier.ensure(this)
        }
    }
}
