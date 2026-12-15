package core.device

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import com.yousuf.toolkit.MainActivity

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val title = intent.getStringExtra("title").orEmpty().ifBlank { "Y-Dimension" }
        val text = intent.getStringExtra("text").orEmpty()
        val kind = intent.getStringExtra("kind").orEmpty().ifBlank { "reminders" }
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        // كل نوع له قناته وصوته: القناة تُعاد ترقيعها كل مرة لأن النظام يختم صوت القناة عند أول إنشاء
        val store = data.local.Store.of(context)
        val toneValue = when (kind) {
            "adhan" -> store.notifTonePrayer
            "alarm" -> store.notifToneAlarm
            "ring" -> store.notifToneRing
            else -> store.notifToneRing
        }
        val soundUri = ToneResolver.resolve(context, toneValue)
        val channelId = if (kind == "adhan") "y-dimension-adhan" else "y-dimension-reminders"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager.deleteNotificationChannel(channelId)
            val channel = NotificationChannel(channelId, context.getString(com.yousuf.toolkit.R.string.notif_channel), NotificationManager.IMPORTANCE_HIGH).apply {
                description = context.getString(com.yousuf.toolkit.R.string.notif_channel_desc)
                enableVibration(true)
                setSound(
                    soundUri,
                    AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
                )
            }
            manager.createNotificationChannel(channel)
        }
        val open = PendingIntent.getActivity(
            context,
            0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = Notification.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(text)
            .setCategory(Notification.CATEGORY_ALARM)
            .setAutoCancel(true)
            .setContentIntent(open)
            .build()
        manager.notify((System.currentTimeMillis() % Int.MAX_VALUE).toInt(), notification)
    }
}
