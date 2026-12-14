// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.journal

import android.content.Context
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.V3SwitchRow
import data.local.Store
import domain.model.JournalEntry
import feature.reports.MonthlyReport
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/** تبويب إعدادات المذكرات: السؤال، القفل، النسخ الاحتياطي، التصدير/الاستيراد بالفترات. */
@Composable
fun JournalSettingsTab(store: Store) {
    val context = LocalContext.current
    var period by remember { mutableStateOf("month") } // month | quarter | year | all
    var fullExport by remember { mutableStateOf(false) }
    var lockDialog by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }

    fun filtered(): List<JournalEntry> {
        val start = when (period) {
            "month" -> LocalDate.now().withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            "quarter" -> LocalDate.now().minusMonths(3).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            "year" -> LocalDate.now().withDayOfYear(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            else -> 0L
        }
        return store.journal.filter { it.at >= start }.sortedBy { it.at }
    }

    fun exportLines(items: List<JournalEntry>, watermark: Boolean): List<String> {
        val lines = mutableListOf<String>()
        items.forEach { e ->
            val date = Instant.ofEpochMilli(e.at).atZone(ZoneId.systemDefault()).toLocalDate().toString()
            lines += "$date — ${e.title.ifBlank { "(بدون عنوان)" }}"
            if (e.mood.isNotBlank()) lines += "المزاج: ${e.mood}"
            lines += (e.body.ifBlank { e.richBody }).replace(Regex("<[^>]*>"), "")
            lines += ""
        }
        if (watermark && !store.journalNoWatermark) lines += "— Y-Dimension —"
        return lines
    }

    val txtLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("text/plain")) { uri ->
        if (uri != null) {
            runCatching {
                val items = if (store.premium) store.journal.sortedBy { it.at } else filtered()
                val lines = exportLines(items, watermark = true)
                context.contentResolver.openOutputStream(uri)?.use { out ->
                    out.write(lines.joinToString("\n").toByteArray(Charsets.UTF_8))
                }
            }
            status = context.getString(R.string.journal_export_done)
        }
    }
    val pdfLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/pdf")) { uri ->
        if (uri != null) {
            val ok = runCatching {
                val items = if (fullExport || store.premium) store.journal.sortedBy { it.at } else filtered()
                val lines = exportLines(items, watermark = true)
                context.contentResolver.openOutputStream(uri)?.use { out -> MonthlyReport.writePdf(lines, out) }
            }
            status = if (ok.isSuccess) context.getString(R.string.journal_export_done) else context.getString(R.string.journal_export_failed)
        }
    }

    Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(4.dp)) {
                V3SwitchRow(
                    title = stringResource(R.string.journal_setting_ask_why),
                    subtitle = stringResource(R.string.journal_setting_ask_why_hint),
                    checked = store.journalAskWhy,
                    onChange = { store.updateJournalAskWhy(it) }
                )
                V3SwitchRow(
                    title = stringResource(R.string.journal_setting_lock),
                    subtitle = stringResource(R.string.journal_setting_lock_hint),
                    checked = store.journalLock,
                    onChange = {
                        if (it && !store.lockEnabled) {
                            lockDialog = true
                        } else {
                            store.updateJournalLock(it)
                        }
                    }
                )
                V3SwitchRow(
                    title = stringResource(R.string.journal_setting_memories),
                    subtitle = stringResource(R.string.journal_setting_memories_hint),
                    checked = store.journalMemories,
                    onChange = { store.updateJournalMemories(it) }
                )
                V3SwitchRow(
                    title = stringResource(R.string.journal_setting_no_wm),
                    subtitle = stringResource(if (store.premium) R.string.journal_setting_no_wm_hint else R.string.journal_auto_sync_paid),
                    checked = store.journalNoWatermark,
                    enabled = store.premium,
                    onChange = { store.updateJournalNoWatermark(it) }
                )
            }
        }

        // المزاج الافتراضي
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.journal_setting_default_mood), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(JournalAssets.emojiPacks.flatMap { it.emojis }) { emoji ->
                        FilterChip(
                            selected = store.journalDefaultMood == emoji,
                            onClick = { store.updateJournalDefaultMood(emoji) },
                            label = { Text(emoji) }
                        )
                    }
                }
            }
        }

        // تذكير النسخ الاحتياطي
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.journal_backup_reminder), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf(0, 1, 2, 4, 5, 6, 7)) { d ->
                        val label = when (d) {
                            0 -> stringResource(R.string.journal_backup_never)
                            1 -> stringResource(R.string.journal_backup_daily)
                            else -> stringResource(R.string.journal_backup_every, d)
                        }
                        FilterChip(
                            selected = store.journalBackupEvery == d,
                            onClick = {
                                store.updateJournalBackupEvery(d)
                                JournalBackupReminder.ensure(context)
                            },
                            label = { Text(label) }
                        )
                    }
                }
            }
        }

        // التصدير/الاستيراد بالفترات
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.journal_export_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("month", "quarter", "year", "all")) { p ->
                        val label = when (p) {
                            "month" -> stringResource(R.string.money_period_month)
                            "quarter" -> "3 " + stringResource(R.string.money_period_month)
                            "year" -> stringResource(R.string.money_period_year)
                            else -> stringResource(R.string.accounts_all)
                        }
                        FilterChip(selected = period == p, onClick = { period = p }, label = { Text(label) })
                    }
                }
                OutlinedButton(onClick = { txtLauncher.launch("y-dimension-journal.txt") }, modifier = Modifier.fillMaxWidth()) {
                    Text(stringResource(R.string.journal_export_txt))
                }
                OutlinedButton(
                    enabled = store.premium,
                    onClick = { pdfLauncher.launch("y-dimension-journal.pdf") },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(stringResource(R.string.journal_export_pdf) + if (!store.premium) " · " + stringResource(R.string.journal_auto_sync_paid) else "")
                }
                OutlinedButton(
                    enabled = store.premium,
                    onClick = {
                        fullExport = true
                        pdfLauncher.launch("y-dimension-journal-full.pdf")
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(stringResource(R.string.journal_export_full) + if (!store.premium) " · " + stringResource(R.string.journal_auto_sync_paid) else "")
                }
                if (status.isNotBlank()) Text(status, style = MaterialTheme.typography.bodySmall)
                InfoCard(text = stringResource(R.string.journal_export_hint))
            }
        }
    }

    if (lockDialog) {
        AlertDialog(
            onDismissRequest = { lockDialog = false },
            title = { Text(stringResource(R.string.journal_setting_lock)) },
            text = { Text(stringResource(R.string.journal_setting_lock_need_applock)) },
            confirmButton = {
                TextButton(onClick = { lockDialog = false }) { Text(stringResource(R.string.cancel)) }
            }
        )
    }
}

/** تذكير النسخ الاحتياطي — يُجدول إشعاراً بسيطاً ويُعاد عند كل فتح. */
object JournalBackupReminder {
    fun ensure(context: Context) {
        val store = Store.of(context)
        val at = store.nextJournalBackupAt()
        if (at <= 0L) return
        runCatching {
            core.device.Alarms.schedule(
                context,
                59620L,
                at,
                context.getString(R.string.journal_backup_reminder),
                context.getString(R.string.journal_backup_reminder_text)
            )
        }
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
