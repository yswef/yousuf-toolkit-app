// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.sleep

import core.design.rememberUndoHost
import core.design.SwipeActionRow
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Switch
import androidx.compose.material3.TextButton
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.FormDialog
import core.design.ScreenScaffold
import core.sleep.SleepSenseService
import data.local.LocalStore
import domain.model.SleepLog
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SleepScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }

    val today = store.sleepToday()
    val goal = store.config.sleepGoal.toFloat()
    val ratio = if (goal > 0f) (today.toFloat() / goal).coerceIn(0f, 1f) else 0f
    val recentStart = LocalDate.now().minusDays(6)
    val dailyTotals = store.sleep.filter {
        val date = Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate()
        !date.isBefore(recentStart) && !date.isAfter(LocalDate.now())
    }.groupBy { dateText(it.at) }.values.map { day -> day.sumOf { it.hours } }
    val average = dailyTotals.average().takeIf { !it.isNaN() }
    val logs = store.sleep.sortedByDescending { it.at }

    ScreenScaffold(
        title = stringResource(R.string.feature_sleep),
        onBack = onBack,
        actions = {
            IconButton(onClick = { adding = true }) {
                Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.add))
            }
        }
    ) { padding ->
        val undo = rememberUndoHost()
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item {
                SleepSenseCard()
            }
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(stringResource(R.string.sleep_placement_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text(stringResource(R.string.sleep_placement_p1), style = MaterialTheme.typography.bodySmall)
                        Text(stringResource(R.string.sleep_placement_p2), style = MaterialTheme.typography.bodySmall)
                        Text(stringResource(R.string.sleep_placement_p3), style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.sleep_bedtime_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(stringResource(R.string.sleep_bedtime_lock), style = MaterialTheme.typography.bodyMedium)
                            Switch(checked = store.sleepBedtimeLock, onCheckedChange = { store.updateSleepBedtimeLock(it) })
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(21, 22, 23, 0).forEach { h ->
                                FilterChip(
                                    selected = store.sleepBedtimeHour == h,
                                    onClick = { store.updateSleepBedtimeHour(h) },
                                    label = { Text(if (h == 0) "00" else h.toString()) }
                                )
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Button(onClick = { store.pressWake() }) { Text(stringResource(R.string.sleep_wake_btn)) }
                            if (store.sleepWakePresses > 0) {
                                Text(
                                    stringResource(R.string.sleep_wake_presses, store.sleepWakePresses),
                                    style = MaterialTheme.typography.bodySmall
                                )
                            }
                        }
                        Text(
                            if (store.sleepUnlockUntil > System.currentTimeMillis()) {
                                stringResource(R.string.sleep_unlock_active)
                            } else {
                                stringResource(R.string.sleep_wake_hint)
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(stringResource(R.string.sleep_today), style = MaterialTheme.typography.labelLarge)
                        Text(
                            stringResource(R.string.sleep_hours_value, hoursText(today)),
                            style = MaterialTheme.typography.headlineMedium
                        )
                        LinearProgressIndicator(
                            progress = { ratio },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(
                                stringResource(R.string.sleep_goal, store.config.sleepGoal),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                stringResource(R.string.sleep_average_week, average?.let(::hoursText) ?: "—"),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
            if (logs.isEmpty()) {
                item {
                    Text(
                        stringResource(R.string.sleep_none),
                        style = MaterialTheme.typography.bodyLarge,
                        modifier = Modifier.padding(vertical = 24.dp)
                    )
                }
            }
            items(logs, key = { it.id }) { log ->
                val remove = { store.deleteSleep(log.id); undo.deleted { store.restoreSleep(log) } }
                SwipeActionRow(Modifier.animateItem(), onSwipeEnd = remove) { SleepRow(log = log, onDelete = remove) }
            }
        }
    }

    if (adding) {
        SleepDialog(
            onDismiss = { adding = false },
            onAdd = { hours -> store.addSleep(hours) }
        )
    }
}

/** بطاقة وضع النوم: بدء/إنهاء الاستشعار، عرض التقرير الأخير وسجل الجلسات. */
@Composable
private fun SleepSenseCard() {
    val store = LocalStore.current
    val context = LocalContext.current
    val active = store.sleepSenseActive
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(stringResource(R.string.sleep_sense_card_title), style = MaterialTheme.typography.titleMedium)
            if (active) {
                Text(
                    stringResource(
                        R.string.sleep_sense_active,
                        store.sleepSenseMovements,
                        store.sleepSenseInterruptions
                    ),
                    style = MaterialTheme.typography.bodyMedium
                )
            } else {
                Text(
                    stringResource(R.string.sleep_sense_card_desc),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Button(
                onClick = {
                    if (active) SleepSenseService.stop(context) else SleepSenseService.start(context)
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(stringResource(if (active) R.string.sleep_sense_end else R.string.sleep_sense_start))
            }
        }
    }

    val last = store.sleepSenseHistory.firstOrNull()
    if (last != null) {
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(stringResource(R.string.sleep_sense_report_title), style = MaterialTheme.typography.titleMedium)
                Text(
                    stringResource(R.string.sleep_sense_score, last.score) + " — " + stringResource(qualityLabel(last.score)),
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    stringResource(
                        R.string.sleep_sense_detail,
                        hoursText(last.hours),
                        last.movements,
                        last.interruptions,
                        last.noisePercent
                    ),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }

    val history = store.sleepSenseHistory.drop(1).take(6)
    if (history.isNotEmpty()) {
        Text(
            stringResource(R.string.sleep_sense_history),
            style = MaterialTheme.typography.titleSmall,
            modifier = Modifier.padding(top = 4.dp)
        )
        history.forEach { record ->
            Card(Modifier.fillMaxWidth()) {
                Row(
                    Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            stringResource(R.string.sleep_sense_score, record.score) + " — " + stringResource(qualityLabel(record.score)),
                            style = MaterialTheme.typography.bodyMedium
                        )
                        Text(
                            dateText(record.startedAt),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Text(hoursText(record.hours), style = MaterialTheme.typography.bodyLarge)
                }
            }
        }
    }
}

@Composable
private fun qualityLabel(score: Int): Int = when {
    score >= 80 -> R.string.sleep_sense_quality_excellent
    score >= 60 -> R.string.sleep_sense_quality_good
    score >= 40 -> R.string.sleep_sense_quality_fair
    else -> R.string.sleep_sense_quality_poor
}

@Composable
private fun SleepRow(log: SleepLog, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp, bottom = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(Modifier.weight(1f)) {
                Text(
                    stringResource(R.string.sleep_hours_value, hoursText(log.hours)),
                    style = MaterialTheme.typography.bodyLarge
                )
                Text(
                    dateText(log.at),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
            }
        }
    }
}

@Composable
private fun SleepDialog(onDismiss: () -> Unit, onAdd: (Double) -> Unit) {
    var hours by remember { mutableStateOf("") }
    val parsed = hours.toDoubleOrNull()

    FormDialog(
        title = stringResource(R.string.sleep_new),
        confirm = stringResource(R.string.save),
        onDismiss = onDismiss,
        onConfirm = {
            parsed?.let { onAdd(it) }
            onDismiss()
        },
        valid = parsed != null && parsed > 0.0 && parsed <= 24.0
    ) {
        OutlinedTextField(
            value = hours,
            onValueChange = { hours = it },
            label = { Text(stringResource(R.string.sleep_hours)) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
            modifier = Modifier.fillMaxWidth()
        )
    }
}

private fun hoursText(hours: Double): String = String.format(Locale.US, "%.1f", hours)

private fun dateText(at: Long): String =
    Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate().toString()

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
