// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import java.time.Instant
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class DailyNetworkUsageTest {
    @Test
    fun sumsBothDirectionsForAllWifiAndMobileSinceLocalMidnight() {
        val now = Instant.parse("2026-12-02T12:30:00Z")
        val start = Instant.parse("2026-12-01T21:00:00Z").toEpochMilli() // midnight in Sana'a
        val calls = mutableListOf<Triple<NetworkTransport, Long, Long>>()
        val result = collectDailyNetworkUsage(now, ZoneId.of("Asia/Aden")) { type, from, until ->
            calls.add(Triple(type, from, until))
            when (type) {
                NetworkTransport.WIFI -> NetworkBytes(5_000_000_000L, 300_000_000L)
                NetworkTransport.MOBILE -> NetworkBytes(1_200_000_000L, 400_000_000L)
            }
        }
        assertEquals(start, result.startMillis)
        assertEquals(now.toEpochMilli(), result.endMillis)
        assertEquals(listOf(NetworkTransport.WIFI, NetworkTransport.MOBILE), calls.map { it.first })
        calls.forEach { assertEquals(start, it.second); assertEquals(now.toEpochMilli(), it.third) }
        assertEquals(NetworkBytes(6_200_000_000L, 700_000_000L), result.total)
        assertEquals(6_900_000_000L, result.total!!.total)
    }

    @Test
    fun missingStatsAreNotMistakenForACompleteTotalButZeroIsValid() {
        val now = Instant.parse("2026-12-02T08:00:00Z")
        val partial = collectDailyNetworkUsage(now, ZoneId.of("UTC")) { type, _, _ ->
            if (type == NetworkTransport.WIFI) NetworkBytes(40, 10) else null
        }
        assertNull(partial.total)
        val empty = collectDailyNetworkUsage(now, ZoneId.of("UTC")) { _, _, _ -> NetworkBytes(0, 0) }
        assertEquals(0L, empty.total!!.total)
    }

    @Test
    fun windowResetsAtMidnightAndUsesTheOffsetAtStartOfDay() {
        val zone = ZoneId.of("America/New_York")
        val dayWithClockChange = Instant.parse("2026-11-01T07:30:00Z")
        val result = collectDailyNetworkUsage(dayWithClockChange, zone) { _, _, _ -> NetworkBytes(0, 0) }
        assertEquals(Instant.parse("2026-11-01T04:00:00Z").toEpochMilli(), result.startMillis)

        val midnight = Instant.parse("2026-12-03T00:00:00Z")
        val nextDay = collectDailyNetworkUsage(midnight, ZoneId.of("UTC")) { _, _, _ -> NetworkBytes(0, 0) }
        assertEquals(midnight.toEpochMilli(), nextDay.startMillis)
        assertEquals(midnight.toEpochMilli(), nextDay.endMillis)
    }

    @Test
    fun sumsDoNotOverflowToNegativeNumbers() {
        val sum = NetworkBytes(Long.MAX_VALUE - 1, 0) + NetworkBytes(10, 3)
        assertEquals(Long.MAX_VALUE, sum.received)
        assertEquals(Long.MAX_VALUE, sum.total)
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
