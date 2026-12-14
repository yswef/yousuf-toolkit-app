// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.firewall

import android.content.Intent
import android.provider.Settings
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
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import core.design.InfoCard
import core.design.ScreenScaffold
import core.device.AppUsage
import core.device.UsageEntry
import data.local.LocalStore

/**
 * جدار الحماية: عرض استخدام التطبيقات (GlassWire-like) + إسناد ساعات الذروة
 * + حظر التطبيقات والنطاقات مع نافذة الحظر.
 */
@Composable
fun FirewallScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val ctx = LocalContext.current
    var tab by remember { mutableStateOf(0) }
    var detail by remember { mutableStateOf<UsageEntry?>(null) }
    var domainInput by remember { mutableStateOf("") }
    val hasAccess = AppUsage.hasAccess(ctx)

    ScreenScaffold(title = stringResource(R.string.firewall_title), onBack = onBack) { padding ->
        Column(Modifier.fillMaxSize().padding(padding).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = tab == 0, onClick = { tab = 0 }, label = { Text(stringResource(R.string.firewall_tab_usage)) })
                FilterChip(selected = tab == 1, onClick = { tab = 1 }, label = { Text(stringResource(R.string.firewall_tab_block)) })
            }
            if (tab == 0) {
                if (!hasAccess) {
                    InfoCard(text = stringResource(R.string.firewall_usage_permission))
                    Button(onClick = {
                        runCatching { ctx.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)) }
                    }) { Text(stringResource(R.string.firewall_usage_grant)) }
                }
                val today = if (hasAccess) AppUsage.today(ctx) else emptyList()
                val totalMin = today.sumOf { it.minutes }
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(stringResource(R.string.firewall_today_total, totalMin), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        // إسناد ساعات الذروة: توزيع الدقائق على الساعات بين أول وآخر استخدام لكل تطبيق
                        val hourMinutes = IntArray(24)
                        today.forEach { e ->
                            val start = java.time.Instant.ofEpochMilli(e.firstUseAt).atZone(java.time.ZoneId.systemDefault()).hour
                            val end = java.time.Instant.ofEpochMilli(e.lastUseAt).atZone(java.time.ZoneId.systemDefault()).hour
                            val span = (end - start + 24) % 24 + 1
                            val perHour = e.minutes / span
                            for (h in start until start + span) hourMinutes[h % 24] += perHour
                        }
                        val peak = hourMinutes.withIndex().maxByOrNull { it.value }
                        if (peak != null && peak.value > 0) {
                            val topAtPeak = today.filter {
                                val h = java.time.Instant.ofEpochMilli(it.lastUseAt).atZone(java.time.ZoneId.systemDefault()).hour
                                h == peak.index
                            }.maxByOrNull { it.minutes }
                            Text(
                                stringResource(R.string.firewall_peak_hour, peak.index, peak.value),
                                style = MaterialTheme.typography.bodyMedium
                            )
                            if (topAtPeak != null) {
                                Text(
                                    stringResource(R.string.firewall_peak_app, topAtPeak.label),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
                if (today.isEmpty() && hasAccess) {
                    InfoCard(text = stringResource(R.string.firewall_no_usage))
                }
                val top = today.maxOfOrNull { it.minutes }?.coerceAtLeast(1) ?: 1
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp), contentPadding = PaddingValues(bottom = 16.dp)) {
                    items(today.sortedByDescending { it.minutes }, key = { it.pkg }) { e ->
                        Card(onClick = { detail = e }, modifier = Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(e.label, fontWeight = FontWeight.Bold)
                                    Text(stringResource(R.string.firewall_minutes, e.minutes), style = MaterialTheme.typography.bodySmall)
                                }
                                LinearProgressIndicator(progress = { e.minutes.toFloat() / top }, modifier = Modifier.fillMaxWidth())
                                Text(
                                    stringResource(R.string.firewall_launches, e.launches),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            } else {
                Card(Modifier.fillMaxWidth()) {
                    Row(Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(stringResource(R.string.firewall_master_switch), style = MaterialTheme.typography.bodyMedium)
                        Switch(checked = store.blockerOn, onCheckedChange = { store.setBlocker(it) })
                    }
                }
                InfoCard(text = stringResource(R.string.firewall_window_note, store.blockStart / 60, store.blockEnd / 60))
                Text(stringResource(R.string.firewall_blocked_apps), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                val apps = if (hasAccess) AppUsage.today(ctx).sortedByDescending { it.minutes } else emptyList()
                LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(apps, key = { it.pkg }) { e ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(e.label, modifier = Modifier.weight(1f))
                            Switch(checked = e.pkg in store.blockedApps, onCheckedChange = { store.toggleBlockedApp(e.pkg) })
                        }
                    }
                }
                Text(stringResource(R.string.firewall_blocked_domains), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = domainInput,
                        onValueChange = { domainInput = it },
                        label = { Text(stringResource(R.string.firewall_domain_hint)) },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Uri)
                    )
                    Button(onClick = {
                        if (domainInput.isNotBlank()) {
                            store.addBlockedDomain(domainInput)
                            domainInput = ""
                        }
                    }) { Text(stringResource(R.string.add)) }
                }
                store.blockedDomains.forEach { d ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(d, modifier = Modifier.weight(1f))
                        TextButton(onClick = { store.removeBlockedDomain(d) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }

    detail?.let { e ->
        val days = AppUsage.detail(ctx, e.pkg, java.time.LocalDate.now()).days
        AlertDialog(
            onDismissRequest = { detail = null },
            title = { Text(e.label) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    days.forEach { d ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(d.date.toString(), style = MaterialTheme.typography.bodySmall)
                            Text(stringResource(R.string.firewall_minutes, (d.millis / 60_000L).toInt()), style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { detail = null }) { Text(stringResource(R.string.common_close)) } }
        )
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
