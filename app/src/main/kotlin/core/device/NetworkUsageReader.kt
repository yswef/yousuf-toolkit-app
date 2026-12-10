// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.device

import android.app.usage.NetworkStats
import android.app.usage.NetworkStatsManager
import android.content.Context
import android.net.ConnectivityManager
import android.util.Log
import java.time.Instant
import java.time.ZoneId

/**
 * قراءة استهلاك الشبكة اليومي.
 *
 * المسار الأساسي: مسح buckets التفاصيل (queryDetailsForDevice) وجمعها — هذه القراءة
 * الدقيقة التي تعتمدها تطبيقات المراقبة (مثل GlassWire)، لأن querySummaryForDevice
 * يُرجع على بعض الأجهزة ملخصاً جزئياً أو قديماً (فارق كبير عن العداد الحقيقي).
 * المسار الاحتياطي: querySummaryForDevice إن تعذّر المسح.
 *
 * ملاحظة: حركة VPN لا تُجمع منعاً لازدواج العدّ (نفس البايتات تُحسب تحت الواي فاي
 * أصلاً على معظم إصدارات أندرويد)، وهذا يمنع «الزيادة» المضبوطة سابقاً في الإجماليات.
 */
internal object NetworkUsageReader {
    private const val TAG = "NetworkUsage"

    /** Call off the main thread; Android may take time to collect its network statistics. */
    @Suppress("DEPRECATION")
    fun today(context: Context, now: Instant = Instant.now(), zone: ZoneId = ZoneId.systemDefault()): DailyNetworkUsage {
        val manager = context.getSystemService(NetworkStatsManager::class.java)
        return collectDailyNetworkUsage(now, zone) { transport, start, end ->
            val networkType = when (transport) {
                NetworkTransport.WIFI -> ConnectivityManager.TYPE_WIFI
                NetworkTransport.MOBILE -> ConnectivityManager.TYPE_MOBILE
            }
            // On Android 10+, null includes all mobile subscriptions and all Wi-Fi networks.
            // Null/error is deliberately kept distinct from a valid zero-byte bucket.
            detailsWalk(manager, networkType, start, end) ?: summaryBucket(manager, networkType, start, end)
        }
    }

    private fun detailsWalk(manager: NetworkStatsManager?, networkType: Int, start: Long, end: Long): NetworkBytes? {
        if (manager == null) return null
        // queryDetails يعيد صفوف per-UID قابلة للمسح — القراءة الدقيقة التي تعتمدها
        // تطبيقات المراقبة (بدون واجهة UsageCallback غير المتوفرة في SDK الحديث).
        val stats = runCatching { manager.queryDetails(networkType, null, start, end) }.getOrNull() ?: return null
        var received = 0L
        var sent = 0L
        var buckets = 0
        val bucket = NetworkStats.Bucket()
        runCatching {
            while (stats.hasNextBucket()) {
                stats.getNextBucket(bucket)
                // تخطَّ صفوف التجميع (UID_ALL/UID_REMOVED/UID_TETHERING) لتفادي ازدواج العدّ؛
                // صفوف التطبيقات الحقيقية فقط هي التي تُجمع.
                when (bucket.uid) {
                    NetworkStats.Bucket.UID_ALL,
                    NetworkStats.Bucket.UID_REMOVED,
                    NetworkStats.Bucket.UID_TETHERING -> continue
                }
                if (bucket.rxBytes > 0) received += bucket.rxBytes
                if (bucket.txBytes > 0) sent += bucket.txBytes
                buckets++
            }
        }.onFailure { Log.w(TAG, "details walk failed for type $networkType", it) }
        runCatching { stats.close() }
        if (buckets == 0) return null
        return NetworkBytes(received, sent)
    }

    private fun summaryBucket(manager: NetworkStatsManager?, networkType: Int, start: Long, end: Long): NetworkBytes? {
        val bucket = runCatching { manager?.querySummaryForDevice(networkType, null, start, end) }.getOrNull()
            ?: return null
        return if (bucket.rxBytes < 0L || bucket.txBytes < 0L) null
        else NetworkBytes(bucket.rxBytes, bucket.txBytes)
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
