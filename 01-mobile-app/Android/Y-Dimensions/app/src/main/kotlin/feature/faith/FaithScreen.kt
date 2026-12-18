// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.faith

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.ScreenScaffold
import core.design.V3Chip
import data.local.LocalStore
import domain.model.prayerKeys
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

private val cities = listOf(
    Triple("صنعاء", 15.3694, 44.1910),
    Triple("عدن", 12.7855, 45.0187),
    Triple("تعز", 13.5789, 44.0219),
    Triple("الحديدة", 14.7978, 42.9545),
    Triple("مأرب", 15.4694, 45.3247),
    Triple("المكلا", 14.5427, 49.1244),
    Triple("مكة المكرمة", 21.3891, 39.8579),
    Triple("جدة", 21.4858, 39.1925),
    Triple("الرياض", 24.7136, 46.6753),
    Triple("القاهرة", 30.0444, 31.2357),
    Triple("دبي", 25.2048, 55.2708)
)

@Composable
fun FaithScreen(onBack: () -> Unit = {}, initialTab: Int = 0) {
    val store = LocalStore.current
    var tab by remember { mutableStateOf(initialTab) }
    var lateFor by remember { mutableStateOf<String?>(null) } // prayer key
    var cityOpen by remember { mutableStateOf(false) }
    val missedToday = store.missedPrayers().size

    ScreenScaffold(title = stringResource(R.string.feature_faith), onBack = onBack) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    V3Chip(label = stringResource(R.string.taskspro_today), selected = tab == 0, onClick = { tab = 0 })
                    V3Chip(
                        label = stringResource(R.string.faith_tab_late) + if (missedToday > 0) " ($missedToday)" else "",
                        selected = tab == 1,
                        onClick = { tab = 1 }
                    )
                }
            }
            if (tab == 0) {
                item {
                    Card(Modifier.fillMaxWidth()) {
                        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(stringResource(R.string.faith_city), style = MaterialTheme.typography.labelLarge)
                                Text(store.prayerCity, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            }
                            OutlinedButton(onClick = { cityOpen = true }) { Text(stringResource(R.string.faith_change)) }
                        }
                    }
                }
                item {
                    Text(
                        stringResource(R.string.faith_window_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                items(prayerKeys) { key ->
                    PrayerRow(
                        key = key,
                        recorded = key in store.prayersToday(),
                        recordable = store.isPrayerRecordable(key),
                        missed = store.missedPrayers().contains(key),
                        at = store.prayerWindowStart(key),
                        pattern = store.clockPattern(),
                        onRecord = { store.recordPrayerInTime(key) },
                        onLate = { lateFor = key }
                    )
                }
            } else {
                val days = (0..7).map { LocalDate.now().minusDays(it.toLong()) }
                days.forEach { day ->
                    val recorded = store.prayers[day.toString()] ?: emptySet()
                    val keys = prayerKeys.filter { key ->
                        key !in recorded && System.currentTimeMillis() >= store.prayerWindowEnd(key, day)
                    }
                    if (keys.isNotEmpty()) {
                        item(key = "day-$day") {
                            Card(Modifier.fillMaxWidth()) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(day.toString(), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                    keys.forEach { key ->
                                        val entry = store.prayerLateEntry(day.toString(), key)
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Text(prayerLabel(key), modifier = Modifier.weight(1f))
                                            if (entry != null) {
                                                Text(
                                                    stringResource(R.string.faith_late_saved, lateKindLabel(entry[0])),
                                                    style = MaterialTheme.typography.labelMedium,
                                                    color = MaterialTheme.colorScheme.primary
                                                )
                                            } else {
                                                TextButton(onClick = { lateFor = key }) {
                                                    Text(stringResource(R.string.faith_late_reason))
                                                }
                                            }
                                        }
                                        if (entry != null && entry.size > 1 && entry[1].isNotBlank()) {
                                            Text(entry[1], style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                item {
                    InfoCard(text = stringResource(R.string.faith_window_hint))
                }
            }
        }
    }

    lateFor?.let { key ->
        LateEntryDialog(
            prayerName = prayerLabel(key),
            onDismiss = { lateFor = null },
            onSave = { kind, note ->
                store.savePrayerLate(LocalDate.now().toString(), key, kind, note)
                lateFor = null
            }
        )
    }

    if (cityOpen) {
        CityDialog(
            current = store.prayerCity,
            onPick = { name, lat, lng ->
                store.updatePrayerLocation(name, lat, lng)
                cityOpen = false
            },
            onDismiss = { cityOpen = false }
        )
    }
}

@Composable
private fun PrayerRow(
    key: String,
    recorded: Boolean,
    recordable: Boolean,
    missed: Boolean,
    at: Long,
    pattern: String,
    onRecord: () -> Unit,
    onLate: () -> Unit
) {
    val timeText = Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalTime()
        .format(DateTimeFormatter.ofPattern(pattern))
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(prayerLabel(key), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(timeText, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            when {
                recorded -> Text(
                    stringResource(R.string.faith_recorded),
                    color = Color(0xFF2E9E5B),
                    fontWeight = FontWeight.Bold
                )
                recordable -> OutlinedButton(onClick = onRecord) { Text(stringResource(R.string.faith_record)) }
                missed -> TextButton(onClick = onLate) { Text(stringResource(R.string.faith_missed)) }
                else -> Text(stringResource(R.string.faith_upcoming), color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun LateEntryDialog(prayerName: String, onDismiss: () -> Unit, onSave: (String, String) -> Unit) {
    var kind by remember { mutableStateOf("late") }
    var note by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.faith_late_reason) + " — " + prayerName) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf(
                    "late" to stringResource(R.string.faith_late_kind_late),
                    "delayed" to stringResource(R.string.faith_late_kind_delayed),
                    "missed" to stringResource(R.string.faith_late_kind_missed)
                ).forEach { (k, label) ->
                    Row(Modifier.fillMaxWidth().clickable { kind = k }, verticalAlignment = Alignment.CenterVertically) {
                        RadioButton(selected = kind == k, onClick = { kind = k })
                        Text(label)
                    }
                }
                OutlinedTextField(
                    value = note, onValueChange = { note = it },
                    label = { Text(stringResource(R.string.faith_late_note)) },
                    maxLines = 3, modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            TextButton(onClick = { onSave(kind, note) }) { Text(stringResource(R.string.save)) }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        }
    )
}

@Composable
private fun CityDialog(current: String, onPick: (String, Double, Double) -> Unit, onDismiss: () -> Unit) {
    var lat by remember { mutableStateOf("") }
    var lng by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.faith_city)) },
        text = {
            Column(Modifier.heightIn(max = 420.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(cities) { (name, la, ln) ->
                        FilterChip(
                            selected = current == name,
                            onClick = { onPick(name, la, ln) },
                            label = { Text(name) }
                        )
                    }
                }
                Text(stringResource(R.string.faith_custom_city), style = MaterialTheme.typography.labelLarge)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedTextField(
                        value = lat, onValueChange = { lat = it },
                        label = { Text(stringResource(R.string.faith_lat)) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true, modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = lng, onValueChange = { lng = it },
                        label = { Text(stringResource(R.string.faith_lng)) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true, modifier = Modifier.weight(1f)
                    )
                }
                OutlinedButton(
                    enabled = (lat.toDoubleOrNull() ?: 999.0) in -89.0..89.0 && (lng.toDoubleOrNull() ?: 999.0) in -180.0..180.0,
                    onClick = { onPick("${lat},${lng}", lat.toDouble(), lng.toDouble()) },
                    modifier = Modifier.fillMaxWidth()
                ) { Text(stringResource(R.string.save)) }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        }
    )
}

@Composable
private fun lateKindLabel(kind: String): String = when (kind) {
    "late" -> stringResource(R.string.faith_late_kind_late)
    "delayed" -> stringResource(R.string.faith_late_kind_delayed)
    else -> stringResource(R.string.faith_late_kind_missed)
}

@Composable
private fun prayerLabel(key: String): String = when (key) {
    "fajr" -> stringResource(R.string.faith_fajr)
    "dhuhr" -> stringResource(R.string.faith_dhuhr)
    "asr" -> stringResource(R.string.faith_asr)
    "maghrib" -> stringResource(R.string.faith_maghrib)
    else -> stringResource(R.string.faith_isha)
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
