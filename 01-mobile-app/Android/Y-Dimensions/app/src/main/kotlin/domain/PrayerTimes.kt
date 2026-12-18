// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain

import java.time.LocalDate
import java.time.ZoneId
import kotlin.math.abs
import kotlin.math.acos
import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin
import kotlin.math.tan

/** حساب مواقيت الصلاة فلكياً (طريقة رابطة العالم الإسلامي: الفجر 18° والعشاء 17°). */
object PrayerTimes {
    data class DayTimes(
        val fajr: Long,
        val sunrise: Long,
        val dhuhr: Long,
        val asr: Long,
        val maghrib: Long,
        val isha: Long
    )

    private fun dsin(d: Double) = sin(Math.toRadians(d))
    private fun dcos(d: Double) = cos(Math.toRadians(d))
    private fun dtan(d: Double) = tan(Math.toRadians(d))
    private fun darcsin(x: Double) = Math.toDegrees(asin(x))
    private fun darccos(x: Double) = Math.toDegrees(acos(x))
    private fun darctan2(y: Double, x: Double) = Math.toDegrees(atan2(y, x))
    private fun darccot(x: Double) = Math.toDegrees(atan2(1.0, x))
    private fun fixAngle(a: Double): Double = a - floor(a / 360.0) * 360.0
    private fun fixHour(a: Double): Double = a - floor(a / 24.0) * 24.0

    private class SunPos(val decl: Double, val eqt: Double)

    private fun sunPosition(jd: Double): SunPos {
        val d = jd - 2451545.0
        val g = fixAngle(357.529 + 0.98560028 * d)
        val q = fixAngle(280.459 + 0.98564736 * d)
        val l = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g))
        val e = 23.439 - 0.00000036 * d
        val ra = fixHour(darctan2(dcos(e) * dsin(l), dcos(l)) / 15.0)
        val decl = darcsin(dsin(e) * dsin(l))
        val eqt = q / 15.0 - ra
        return SunPos(decl, eqt)
    }

    /** مواقيت يوم معيّن (Unix millis) لإحداثيات معيّنة ضمن منطقة زمنية (افتراضياً منطقة الجهاز). */
    fun compute(date: LocalDate, lat: Double, lng: Double, zone: ZoneId = ZoneId.systemDefault()): DayTimes {
        val zoneOffsetHours = zone.rules.getOffset(date.atTime(12, 0).atZone(zone).toInstant()).totalSeconds / 3600.0
        val jDate = date.toEpochDay() + 2440587.5 - lng / (15.0 * 24.0)

        fun midDay(t: Double): Double {
            val eqt = sunPosition(jDate + t).eqt
            return fixHour(12.0 - eqt)
        }

        fun sunAngleTime(angle: Double, t: Double, morning: Boolean): Double {
            val decl = sunPosition(jDate + t).decl
            val noon = midDay(t)
            val inner = (-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat))
            val x = darccos(inner.coerceIn(-1.0, 1.0)) / 15.0
            return noon + (if (morning) -x else x)
        }

        fun asrTime(factor: Double, t: Double): Double {
            val decl = sunPosition(jDate + t).decl
            val angle = -darccot(factor + dtan(abs(lat - decl)))
            return sunAngleTime(angle, t, morning = false)
        }

        val adjust = zoneOffsetHours - lng / 15.0
        val base = date.atStartOfDay(zone).toInstant().toEpochMilli()
        fun toMillis(hours: Double): Long = base + (hours * 3_600_000.0).toLong()

        return DayTimes(
            fajr = toMillis(sunAngleTime(18.0, 5.0 / 24.0, morning = true) + adjust),
            sunrise = toMillis(sunAngleTime(0.833, 6.0 / 24.0, morning = true) + adjust),
            dhuhr = toMillis(midDay(12.0 / 24.0) + adjust),
            asr = toMillis(asrTime(1.0, 13.0 / 24.0) + adjust),
            maghrib = toMillis(sunAngleTime(0.833, 18.0 / 24.0, morning = false) + adjust),
            isha = toMillis(sunAngleTime(17.0, 18.0 / 24.0, morning = false) + adjust)
        )
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
