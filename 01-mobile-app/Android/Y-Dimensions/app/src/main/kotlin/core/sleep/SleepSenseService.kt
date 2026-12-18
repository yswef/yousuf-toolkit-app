// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.sleep

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R
import data.local.Store
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.sqrt

/**
 * خدمة وضع النوم: تُشعِر جودة نوم المستخدم وهو نائم والهاتف بجانبه.
 *
 * المصادر (كلها اختيارية وآمنة عند غياب الصلاحية/الحساس):
 * - مستشعر الحركة (التسارع): عدّ حركات الجسم أثناء النوم.
 * - شاشة الجهاز: كل إضاءة تُعدّ مقاطعة للنوم.
 * - المايكروفون (عند منح RECORD_AUDIO): عيّنة قصيرة كل 5 دقائق لتقدير الضجيج
 *   (لا يُسجَّل أي صوت — تُقرأ السعة القصوى فقط ثم تُرمى العيّنة).
 *
 * النتيجة: تقرير جودة 0-100 يُضاف لسجل النوم مع ساعات النوم تلقائياً.
 */
class SleepSenseService : Service(), SensorEventListener {

    companion object {
        private const val TAG = "SleepSense"
        const val ACTION_START = "core.sleep.action.START"
        const val ACTION_STOP = "core.sleep.action.STOP"
        const val CHANNEL_ID = "sleep_sense"
        const val NOTIFICATION_ID = 7311

        fun start(context: Context) {
            val intent = Intent(context, SleepSenseService::class.java).setAction(ACTION_START)
            ContextCompat.startForegroundService(context, intent)
        }

        fun stop(context: Context) {
            val intent = Intent(context, SleepSenseService::class.java).setAction(ACTION_STOP)
            context.startService(intent)
        }
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private lateinit var store: Store
    private var sensorManager: SensorManager? = null
    private var screenReceiver: BroadcastReceiver? = null
    private var notifyJob: Job? = null
    private var noiseJob: Job? = null

    private var startedAt = 0L
    private var movements = 0
    private var interruptions = 0
    private var noiseBursts = 0
    private var noiseSamples = 0

    // كشف الحركة: متوسط متحرك لتسعة المستشعر مع عتبة فارق + منع ازدواج العدّ
    private var lastMagnitude = 0f
    private var magnitudeEma = 0f
    private var lastMovementAt = 0L

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        store = Store.of(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                finishSession()
                return START_NOT_STICKY
            }
            else -> beginSession()
        }
        return START_STICKY
    }

    private fun beginSession() {
        if (store.sleepSenseActive && startedAt == 0L) {
            // استئناف بعد قتل العملية: نكمل من وقت البداية المحفوظ
            startedAt = store.sleepSenseStartedAt
            movements = store.sleepSenseMovements
            interruptions = store.sleepSenseInterruptions
        } else {
            startedAt = System.currentTimeMillis()
            movements = 0
            interruptions = 0
            store.startSleepSense(startedAt)
        }
        noiseBursts = 0
        noiseSamples = 0

        startAsForeground()
        registerSensors()
        registerScreenReceiver()
        notifyJob = scope.launch {
            while (isActive) {
                store.updateSleepSenseLive(movements, interruptions, noisePercent())
                runCatching { notificationManager().notify(NOTIFICATION_ID, buildNotification()) }
                delay(60_000L)
            }
        }
        noiseJob = scope.launch {
            while (isActive) {
                delay(300_000L)
                sampleNoise()
            }
        }
    }

    private fun finishSession() {
        val endedAt = System.currentTimeMillis()
        unregisterSensors()
        screenReceiver?.let { runCatching { unregisterReceiver(it) } }
        screenReceiver = null
        notifyJob?.cancel()
        noiseJob?.cancel()
        val record = store.finishSleepSense(
            endedAt = endedAt,
            movements = movements,
            interruptions = interruptions,
            noisePercent = noisePercent()
        )
        if (record != null) {
            Log.i(TAG, "session finished score=${record.score} hours=${"%.1f".format(record.hours)}")
        }
        runCatching {
            stopForeground(STOP_FOREGROUND_REMOVE)
        }
        stopSelf()
    }

    private fun startAsForeground() {
        val channel = NotificationChannel(CHANNEL_ID, getString(R.string.sleep_sense_channel), NotificationManager.IMPORTANCE_LOW)
        runCatching { notificationManager().createNotificationChannel(channel) }
        val notification = buildNotification()
        runCatching {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH)
        }.onFailure {
            // أجهزة قديمة دون دعم نوع health — نبدأ بلا نوع
            runCatching { startForeground(NOTIFICATION_ID, notification) }
        }
    }

    private fun buildNotification(): Notification {
        val open = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val stop = PendingIntent.getService(
            this, 1, Intent(this, SleepSenseService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val minutes = ((System.currentTimeMillis() - startedAt) / 60_000L).coerceAtLeast(0)
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(getString(R.string.sleep_sense_title))
            .setContentText(getString(R.string.sleep_sense_live, minutes / 60, minutes % 60, movements))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(open)
            .addAction(0, getString(R.string.sleep_sense_stop), stop)
            .build()
    }

    private fun notificationManager(): NotificationManager =
        getSystemService(NotificationManager::class.java)

    // ===== الحركة =====
    private fun registerSensors() {
        sensorManager = getSystemService(SensorManager::class.java)
        val accelerometer = sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        if (accelerometer != null) {
            runCatching { sensorManager?.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_NORMAL) }
        }
    }

    private fun unregisterSensors() {
        runCatching { sensorManager?.unregisterListener(this) }
    }

    override fun onSensorChanged(event: SensorEvent?) {
        event ?: return
        val x = event.values.getOrElse(0) { 0f }
        val y = event.values.getOrElse(1) { 0f }
        val z = event.values.getOrElse(2) { 0f }
        val magnitude = sqrt(x * x + y * y + z * z)
        if (magnitudeEma == 0f) {
            magnitudeEma = magnitude
            lastMagnitude = magnitude
            return
        }
        magnitudeEma = magnitudeEma * 0.9f + magnitude * 0.1f
        val delta = abs(magnitude - magnitudeEma)
        val now = System.currentTimeMillis()
        // عتبة حركة معقولة + منع ازدواج العدّ خلال ثانيتين
        if (delta > 1.1f && now - lastMovementAt > 2_000L) {
            lastMovementAt = now
            movements++
        }
        lastMagnitude = magnitude
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit

    // ===== الشاشة (المقاطعات) =====
    private fun registerScreenReceiver() {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                if (intent?.action == Intent.ACTION_SCREEN_ON) {
                    interruptions++
                }
            }
        }
        screenReceiver = receiver
        runCatching {
            registerReceiver(receiver, IntentFilter().apply {
                addAction(Intent.ACTION_SCREEN_ON)
                addAction(Intent.ACTION_SCREEN_OFF)
            })
        }
    }

    // ===== الضجيج (عيّنة قصيرة جداً بلا تسجيل) =====
    private suspend fun sampleNoise() {
        if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return
        val result = runCatching {
            val sampleRate = 8000
            val minBuffer = AudioRecord.getMinBufferSize(
                sampleRate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT
            )
            if (minBuffer <= 0) return
            val record = AudioRecord(
                MediaRecorder.AudioSource.MIC, sampleRate,
                AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, minBuffer * 2
            )
            val buffer = ShortArray(sampleRate / 2) // نصف ثانية فقط
            try {
                record.startRecording()
                var read = 0
                while (read < buffer.size) {
                    val n = record.read(buffer, read, buffer.size - read)
                    if (n <= 0) break
                    read += n
                }
                record.stop()
                var peak = 0
                for (i in 0 until read) peak = maxOf(peak, abs(buffer[i].toInt()))
                peak
            } finally {
                runCatching { record.release() }
            }
        }.getOrDefault(0)
        noiseSamples++
        if (result > 6000) noiseBursts++
    }

    private fun noisePercent(): Int =
        if (noiseSamples == 0) 0 else ((noiseBursts * 100) / noiseSamples).coerceIn(0, 100)

    override fun onDestroy() {
        unregisterSensors()
        screenReceiver?.let { runCatching { unregisterReceiver(it) } }
        scope.cancel()
        super.onDestroy()
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
