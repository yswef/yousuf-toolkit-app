// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.agecalc

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.design.V3Group
import core.design.V3Hero
import core.design.V3SectionHeader
import data.local.LocalStore
import java.time.LocalDate
import java.time.Period
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

private fun zodiac(day: Int, month: Int): Int = when (month) {
    1 -> if (day <= 19) R.string.zodiac_capricorn else R.string.zodiac_aquarius
    2 -> if (day <= 18) R.string.zodiac_aquarius else R.string.zodiac_pisces
    3 -> if (day <= 20) R.string.zodiac_pisces else R.string.zodiac_aries
    4 -> if (day <= 19) R.string.zodiac_aries else R.string.zodiac_taurus
    5 -> if (day <= 20) R.string.zodiac_taurus else R.string.zodiac_gemini
    6 -> if (day <= 20) R.string.zodiac_gemini else R.string.zodiac_cancer
    7 -> if (day <= 22) R.string.zodiac_cancer else R.string.zodiac_leo
    8 -> if (day <= 22) R.string.zodiac_leo else R.string.zodiac_virgo
    9 -> if (day <= 22) R.string.zodiac_virgo else R.string.zodiac_libra
    10 -> if (day <= 22) R.string.zodiac_libra else R.string.zodiac_scorpio
    11 -> if (day <= 21) R.string.zodiac_scorpio else R.string.zodiac_sagittarius
    else -> if (day <= 21) R.string.zodiac_sagittarius else R.string.zodiac_capricorn
}

@Composable
fun AgeCalculatorScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    var day by remember { mutableStateOf(if (store.profileBirthDay > 0) store.profileBirthDay.toString() else "") }
    var month by remember { mutableStateOf(if (store.profileBirthMonth > 0) store.profileBirthMonth.toString() else "") }
    var year by remember { mutableStateOf(if (store.profileBirthYear > 0) store.profileBirthYear.toString() else "") }
    var birth: LocalDate? by remember { mutableStateOf(null) }
    var error by remember { mutableStateOf(false) }
    var dDay by remember { mutableStateOf("") }
    var dMonth by remember { mutableStateOf("") }
    var dYear by remember { mutableStateOf("") }
    var diff: LocalDate? by remember { mutableStateOf(null) }
    var diffError by remember { mutableStateOf(false) }

    ScreenScaffold(title = stringResource(R.string.agecalc_title), onBack = onBack) {
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            V3Hero {
                Text(stringResource(R.string.agecalc_title), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                Text(stringResource(R.string.agecalc_hint), style = MaterialTheme.typography.bodySmall)
            }

            V3SectionHeader(title = stringResource(R.string.agecalc_birth))
            V3Group {
                Row(Modifier.fillMaxWidth().padding(12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = day, onValueChange = { day = it.filter { c -> c.isDigit() }.take(2) },
                        label = { Text(stringResource(R.string.agecalc_day)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = month, onValueChange = { month = it.filter { c -> c.isDigit() }.take(2) },
                        label = { Text(stringResource(R.string.agecalc_month)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = year, onValueChange = { year = it.filter { c -> c.isDigit() }.take(4) },
                        label = { Text(stringResource(R.string.agecalc_year)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1.2f)
                    )
                }
                if (error) Text(
                    stringResource(R.string.agecalc_error),
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(horizontal = 12.dp)
                )
                Button(
                    onClick = {
                        val b = runCatching {
                            LocalDate.of(year.toInt(), month.toInt(), day.toInt())
                        }.getOrNull()
                        error = b == null || b.isAfter(LocalDate.now())
                        birth = if (error) null else b
                    },
                    modifier = Modifier.fillMaxWidth().padding(12.dp)
                ) { Text(stringResource(R.string.agecalc_calc)) }
            }

            birth?.let { b ->
                val today = LocalDate.now()
                val period = Period.between(b, today)
                val totalDays = ChronoUnit.DAYS.between(b, today)
                val totalMonths = ChronoUnit.MONTHS.between(b, today)
                val totalWeeks = totalDays / 7
                val totalHours = totalDays * 24
                val nextBirthday = if (b.withYear(today.year).isBefore(today) || b.withYear(today.year) == today) {
                    b.withYear(today.year + 1)
                } else b.withYear(today.year)
                val daysToBirthday = ChronoUnit.DAYS.between(today, nextBirthday)
                val bornWeekday = b.format(DateTimeFormatter.ofPattern("EEEE", java.util.Locale("ar")))

                V3SectionHeader(title = stringResource(R.string.agecalc_result))
                V3Group {
                    Text(
                        stringResource(R.string.agecalc_exact, period.years, period.months, period.days),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Black,
                        modifier = Modifier.padding(12.dp)
                    )
                    Text(
                        stringResource(R.string.agecalc_born_weekday, bornWeekday) + " · " +
                            stringResource(R.string.agecalc_zodiac, stringResource(zodiac(b.dayOfMonth, b.monthValue))),
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(horizontal = 12.dp)
                    )
                }
                V3SectionHeader(title = stringResource(R.string.agecalc_totals))
                V3Group {
                    Text(
                        stringResource(R.string.agecalc_totals_line, totalMonths, totalWeeks, totalDays, totalHours),
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(12.dp)
                    )
                }
                V3SectionHeader(title = stringResource(R.string.agecalc_next_birthday))
                V3Group {
                    Text(
                        if (daysToBirthday == 0L) stringResource(R.string.agecalc_birthday_today)
                        else stringResource(R.string.agecalc_birthday_in, daysToBirthday, nextBirthday.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(12.dp)
                    )
                }
                V3SectionHeader(title = stringResource(R.string.agecalc_planets))
                V3Group {
                    val earthYears = totalDays / 365.2422
                    listOf(
                        stringResource(R.string.planet_mercury) to 0.2408467,
                        stringResource(R.string.planet_venus) to 0.61519726,
                        stringResource(R.string.planet_mars) to 1.8808158,
                        stringResource(R.string.planet_jupiter) to 11.862615,
                        stringResource(R.string.planet_saturn) to 29.447498,
                    ).forEach { (name, factor) ->
                        Text(
                            "$name: " + String.format("%.1f", earthYears / factor),
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 2.dp)
                        )
                    }
                }
            }

            V3SectionHeader(title = stringResource(R.string.agecalc_diff_title))
            V3Group {
                Text(
                    stringResource(R.string.agecalc_diff_hint),
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(horizontal = 12.dp)
                )
                Row(Modifier.fillMaxWidth().padding(12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = dDay, onValueChange = { dDay = it.filter { c -> c.isDigit() }.take(2) },
                        label = { Text(stringResource(R.string.agecalc_day)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = dMonth, onValueChange = { dMonth = it.filter { c -> c.isDigit() }.take(2) },
                        label = { Text(stringResource(R.string.agecalc_month)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = dYear, onValueChange = { dYear = it.filter { c -> c.isDigit() }.take(4) },
                        label = { Text(stringResource(R.string.agecalc_year)) }, singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.weight(1.2f)
                    )
                }
                if (diffError) Text(
                    stringResource(R.string.agecalc_error),
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(horizontal = 12.dp)
                )
                Button(
                    onClick = {
                        val d = runCatching { LocalDate.of(dYear.toInt(), dMonth.toInt(), dDay.toInt()) }.getOrNull()
                        diffError = d == null
                        diff = d
                    },
                    modifier = Modifier.fillMaxWidth().padding(12.dp)
                ) { Text(stringResource(R.string.agecalc_diff_calc)) }
                diff?.let { d ->
                    val today = LocalDate.now()
                    val from = if (d.isBefore(today)) d else today
                    val to = if (d.isBefore(today)) today else d
                    val p = Period.between(from, to)
                    Text(
                        stringResource(R.string.agecalc_diff_result, p.years, p.months, p.days),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }
        }
    }
}
