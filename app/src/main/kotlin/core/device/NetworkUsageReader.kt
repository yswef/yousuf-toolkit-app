// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.app.usage.NetworkStatsManager
import android.content.Context
import android.net.ConnectivityManager
import java.time.Instant
import java.time.ZoneId

/** Call off the main thread; Android may take time to collect its network statistics. */
internal object NetworkUsageReader {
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
            val bucket = runCatching { manager?.querySummaryForDevice(networkType, null, start, end) }.getOrNull()
            if (bucket == null || bucket.rxBytes < 0L || bucket.txBytes < 0L) null
            else NetworkBytes(bucket.rxBytes, bucket.txBytes)
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
