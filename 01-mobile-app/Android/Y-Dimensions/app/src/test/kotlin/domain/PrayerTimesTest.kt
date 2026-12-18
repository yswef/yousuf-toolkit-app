// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain

import java.time.LocalDate
import java.time.ZoneId
import java.time.LocalTime
import org.junit.Assert.assertTrue
import org.junit.Test

class PrayerTimesTest {

    private val aden = ZoneId.of("Asia/Aden")
    private val riyadh = ZoneId.of("Asia/Riyadh")

    private fun localTimeOf(millis: Long, zone: ZoneId): LocalTime =
        LocalTime.ofInstant(java.time.Instant.ofEpochMilli(millis), zone)

    @Test
    fun timesAreOrderedWithinDay() {
        val t = PrayerTimes.compute(LocalDate.now(), 15.3694, 44.1910, aden) // صنعاء
        assertTrue(t.fajr < t.sunrise)
        assertTrue(t.sunrise < t.dhuhr)
        assertTrue(t.dhuhr < t.asr)
        assertTrue(t.asr < t.maghrib)
        assertTrue(t.maghrib < t.isha)
    }

    @Test
    fun dhuhrIsNearSolarNoon() {
        // صنعاء UTC+3، خط الطول 44.19 → الظهر المحلي ≈ 12:00 − (44.19−45)/15 س ≈ 12:03
        val t = PrayerTimes.compute(LocalDate.of(2026, 6, 15), 15.3694, 44.1910, aden)
        val dhuhr = localTimeOf(t.dhuhr, aden)
        val minutes = dhuhr.hour * 60 + dhuhr.minute
        assertTrue("dhuhr at $dhuhr", minutes in (11 * 60 + 30)..(12 * 60 + 35))
    }

    @Test
    fun fajrIsBeforeSunriseAndAfterMidnight() {
        val t = PrayerTimes.compute(LocalDate.of(2026, 1, 10), 21.3891, 39.8579, riyadh) // مكة
        val fajr = localTimeOf(t.fajr, riyadh)
        val sunrise = localTimeOf(t.sunrise, riyadh)
        assertTrue("fajr $fajr", fajr.hour in 4..6)
        assertTrue("sunrise $sunrise", sunrise.hour in 6..7)
    }

    @Test
    fun extremeLatitudeNeverCrashes() {
        val t = PrayerTimes.compute(LocalDate.now(), 60.0, 24.9, ZoneId.of("Europe/Helsinki")) // هلسنكي
        assertTrue(t.dhuhr > 0L)
        assertTrue(t.maghrib > t.dhuhr)
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
