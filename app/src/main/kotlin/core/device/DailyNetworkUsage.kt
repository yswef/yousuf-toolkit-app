// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import java.time.Instant
import java.time.ZoneId

internal enum class NetworkTransport { WIFI, MOBILE }

/** Bytes reported by Android for a whole transport, not just this app's UID. */
internal data class NetworkBytes(val received: Long, val sent: Long) {
    init { require(received >= 0L && sent >= 0L) }

    val total: Long get() = addSafely(received, sent)

    operator fun plus(other: NetworkBytes): NetworkBytes = NetworkBytes(
        addSafely(received, other.received),
        addSafely(sent, other.sent)
    )

    private fun addSafely(a: Long, b: Long): Long =
        if (Long.MAX_VALUE - a < b) Long.MAX_VALUE else a + b
}

internal data class DailyNetworkUsage(
    val startMillis: Long,
    val endMillis: Long,
    val wifi: NetworkBytes?,
    val mobile: NetworkBytes?
) {
    // A missing transport is not zero: never label a partial result as the total.
    val total: NetworkBytes? get() = if (wifi != null && mobile != null) wifi + mobile else null
}

internal fun collectDailyNetworkUsage(
    now: Instant,
    zone: ZoneId,
    query: (NetworkTransport, Long, Long) -> NetworkBytes?
): DailyNetworkUsage {
    val start = now.atZone(zone).toLocalDate().atStartOfDay(zone).toInstant().toEpochMilli()
    val end = now.toEpochMilli()
    return DailyNetworkUsage(
        startMillis = start,
        endMillis = end,
        wifi = query(NetworkTransport.WIFI, start, end),
        mobile = query(NetworkTransport.MOBILE, start, end)
    )
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
