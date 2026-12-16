// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.padding
import android.provider.RingtoneManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.Accent
import core.design.InfoCard
import core.design.InfoTone
import core.design.LocalUiState
import core.design.MotionLevel
import core.design.ScreenScaffold
import core.design.SoundFx
import core.design.UiMode
import core.design.UiState
import core.design.V3Chip
import feature.reports.MonthlyReportButton
import core.design.V3ColorSwatch
import core.design.gradient
import core.design.V3Group
import core.design.V3Row
import core.design.V3SectionHeader
import core.design.V3SwitchRow
import core.widget.WidgetCatalog
import data.local.LocalStore
import feature.home.DataManagement

private data class SearchEntry(
    val section: String,
    val title: String,
    val subtitle: String,
    val icon: ImageVector,
    val advanced: Boolean = false,
    val onClick: () -> Unit
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    ui: UiState,
    onBack: () -> Unit,
    onReplayIntro: () -> Unit,
    onProfile: () -> Unit,
    onSkin: () -> Unit = {},
    onLicense: () -> Unit = {},
    onTests: () -> Unit = {},
    onFeature: (String) -> Unit = {}
) {
    val store = LocalStore.current
    val context = LocalContext.current
    var sound by remember { mutableStateOf(SoundFx.enabled) }
    var query by remember { mutableStateOf("") }
    val sectionSettings = stringResource(R.string.feature_settings)
    val simple = ui.mode == UiMode.SIMPLE
    val entries = remember(sectionSettings) {
        listOf(
            SearchEntry(sectionSettings, context.getString(R.string.settings_profile), context.getString(R.string.settings_visuals), Icons.Filled.Person) { onProfile() },
            SearchEntry(sectionSettings, context.getString(R.string.settings_skin), "", Icons.Filled.Settings) { onSkin() },
            SearchEntry(sectionSettings, context.getString(R.string.settings_license), "", Icons.Filled.CheckCircle) { onLicense() },
            SearchEntry(sectionSettings, context.getString(R.string.rights_title), "", Icons.Filled.Info) { onFeature(core.navigation.Routes.RIGHTS) },
            SearchEntry(sectionSettings, context.getString(R.string.licenses_title), "", Icons.Filled.Info) { onFeature(core.navigation.Routes.LICENSES) },
            SearchEntry(sectionSettings, context.getString(R.string.applock_settings), "", Icons.Filled.Settings) { onFeature(core.navigation.Routes.APPLOCK) },
            SearchEntry(sectionSettings, context.getString(R.string.settings_audit_log), context.getString(R.string.audit_title), Icons.Filled.List) { onFeature(core.navigation.Routes.AUDIT) },
            SearchEntry(sectionSettings, context.getString(R.string.settings_tests), "", Icons.Filled.List, advanced = true) { onTests() },
            SearchEntry(sectionSettings, context.getString(R.string.settings_replay_intro), "", Icons.Filled.PlayArrow) { onReplayIntro() },
        )
    }
    val isAdmin = store.accountEmail.isNotBlank() &&
        store.accountEmail.equals(store.config.developerEmail, ignoreCase = true)
    val filtered = entries.filter {
        (isAdmin || (it.title != context.getString(R.string.settings_tests) &&
            it.title != context.getString(R.string.settings_replay_intro))) &&
        (!simple || !it.advanced) && (
            query.isBlank() ||
                it.title.contains(query.trim(), ignoreCase = true) ||
                it.subtitle.contains(query.trim(), ignoreCase = true) ||
                it.section.contains(query.trim(), ignoreCase = true)
            )
    }

    ScreenScaffold(title = stringResource(R.string.feature_settings), onBack = onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { query = "" }) {
                            Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.setup_dismiss))
                        }
                    }
                },
                placeholder = { Text(stringResource(R.string.settings_search_hint)) }
            )

            if (query.isBlank()) {
                run {
                    val checks = listOf(
                        store.tasks.isNotEmpty(),
                        store.wallets.isNotEmpty(),
                        store.profileGoal.isNotBlank(),
                        store.journal.isNotEmpty(),
                        store.emergencyField("contacts").isNotBlank() || store.emergencyField("blood").isNotBlank()
                    )
                    val done = checks.count { it }
                    val pct = done * 100 / checks.size
                    V3Group {
                        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    stringResource(R.string.settings_profile_completion, pct),
                                    style = MaterialTheme.typography.titleSmall,
                                    modifier = Modifier.weight(1f)
                                )
                                Text("$done/${checks.size}", style = MaterialTheme.typography.labelMedium)
                            }
                            LinearProgressIndicator(
                                progress = { pct / 100f },
                                modifier = Modifier.fillMaxWidth()
                            )
                            Text(
                                stringResource(R.string.settings_profile_completion_hint),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                V3SectionHeader(title = stringResource(R.string.v3_appearance))
                V3Group {
                    V3SwitchRow(
                        title = stringResource(R.string.theme_system),
                        subtitle = stringResource(R.string.v3_theme_system_hint),
                        checked = ui.followsSystem,
                        onChange = { if (it) ui.followSystem() else ui.dark = ui.dark }
                    )
                    V3SwitchRow(
                        title = stringResource(R.string.dark_theme),
                        subtitle = "",
                        checked = ui.dark,
                        enabled = !ui.followsSystem,
                        onChange = { ui.dark = it }
                    )
                    V3Row(
                        title = stringResource(R.string.settings_language),
                        subtitle = stringResource(R.string.settings_language_hint),
                        icon = Icons.Filled.Settings,
                        divider = true,
                        onClick = {
                            runCatching {
                                val intent = android.content.Intent(
                                    android.provider.Settings.ACTION_APP_LOCALE_SETTINGS,
                                    android.net.Uri.parse("package:" + context.packageName)
                                )
                                context.startActivity(intent)
                            }.onFailure {
                                runCatching {
                                    context.startActivity(
                                        android.content.Intent(
                                            android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                                            android.net.Uri.parse("package:" + context.packageName)
                                        )
                                    )
                                }
                            }
                        }
                    )
                    V3SwitchRow(
                        title = stringResource(R.string.sound_title),
                        subtitle = stringResource(R.string.sound_desc),
                        checked = sound,
                        divider = true,
                        onChange = { sound = it; SoundFx.setEnabled(context, it) }
                    )
                    V3SwitchRow(
                        title = stringResource(R.string.settings_privacy_mode),
                        subtitle = stringResource(R.string.settings_privacy_mode_hint),
                        checked = store.privacyMode,
                        divider = true,
                        onChange = { store.updatePrivacyMode(it) }
                    )
                }

                V3SectionHeader(title = stringResource(R.string.settings_smart_notifs))
                V3Group {
                    V3SwitchRow(
                        title = stringResource(R.string.settings_morning_summary),
                        subtitle = stringResource(R.string.settings_morning_summary_hint),
                        checked = store.morningSummaryEnabled,
                        onChange = {
                            store.updateMorningSummaryEnabled(it)
                            core.device.MorningSummary.ensure(context)
                        }
                    )
                    V3SwitchRow(
                        title = stringResource(R.string.settings_water_reminder),
                        subtitle = stringResource(R.string.settings_water_reminder_hint),
                        checked = store.waterReminderEnabled,
                        divider = true,
                        onChange = {
                            store.updateWaterReminderEnabled(it)
                            core.device.MorningSummary.ensure(context)
                        }
                    )
                }

                V3SectionHeader(title = stringResource(R.string.settings_notif_section))
                V3Group {
                    V3SwitchRow(
                        title = stringResource(R.string.settings_notif_persistent),
                        subtitle = stringResource(R.string.settings_notif_persistent_hint),
                        checked = store.notifPersistent,
                        divider = true,
                        onChange = { store.updateNotifPersistent(it) }
                    )
                    // منتقي النغمات: الافتراضي + تسجيلات الأذان + اختيار من الجهاز (منتقي النظام)
                    var toneDialogKey by remember { mutableStateOf<String?>(null) }
                    val devicePicker = rememberLauncherForActivityResult(
                        ActivityResultContracts.StartActivityForResult()
                    ) { r ->
                        val uri = r.data?.getParcelableExtra<android.net.Uri>(RingtoneManager.EXTRA_RINGTONE_PICKED_URI)
                        val v = uri?.toString() ?: ""
                        when (toneDialogKey) {
                            "prayer" -> store.updateNotifTonePrayer(v)
                            "alarm" -> store.updateNotifToneAlarm(v)
                            "ring" -> store.updateNotifToneRing(v)
                        }
                        toneDialogKey = null
                    }
                    fun launchDevicePicker() {
                        val intent = android.content.Intent(RingtoneManager.ACTION_RINGTONE_PICKER).apply {
                            putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, RingtoneManager.TYPE_ALL)
                            putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, true)
                            putExtra(RingtoneManager.EXTRA_RINGTONE_TITLE, "Y-Dimension")
                        }
                        devicePicker.launch(intent)
                    }
                    val toneRow: @Composable (Int, String, String, (String) -> Unit) -> Unit = { res, key, current, set ->
                        Row(
                            Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(stringResource(res), style = MaterialTheme.typography.bodyMedium)
                                Text(
                                    core.device.ToneResolver.label(LocalContext.current, current),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            V3Chip(label = stringResource(R.string.tone_change), selected = toneDialogKey == key, onClick = { toneDialogKey = key })
                        }
                    }
                    Text(
                        stringResource(R.string.settings_tone_title),
                        style = MaterialTheme.typography.labelLarge,
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
                    )
                    toneRow(R.string.settings_tone_prayer, "prayer", store.notifTonePrayer) { store.updateNotifTonePrayer(it) }
                    toneRow(R.string.settings_tone_alarm, "alarm", store.notifToneAlarm) { store.updateNotifToneAlarm(it) }
                    toneRow(R.string.settings_tone_ring, "ring", store.notifToneRing) { store.updateNotifToneRing(it) }
                    toneDialogKey?.let { key ->
                        val set: (String) -> Unit = when (key) {
                            "prayer" -> { { v: String -> store.updateNotifTonePrayer(v) } }
                            "alarm" -> { { v: String -> store.updateNotifToneAlarm(v) } }
                            else -> { { v: String -> store.updateNotifToneRing(v) } }
                        }
                        val current = when (key) {
                            "prayer" -> store.notifTonePrayer
                            "alarm" -> store.notifToneAlarm
                            else -> store.notifToneRing
                        }
                        androidx.compose.material3.AlertDialog(
                            onDismissRequest = { toneDialogKey = null },
                            title = { Text(stringResource(R.string.tone_pick_title)) },
                            text = {
                                Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    TextButton(onClick = { set(""); toneDialogKey = null }, modifier = Modifier.fillMaxWidth()) {
                                        Text(stringResource(R.string.tone_default) + if (current.isBlank() || current == "app" || current == "device") " ✓" else "")
                                    }
                                    if (key == "prayer") {
                                        (1..12).forEach { n ->
                                            val value = "raw:adhan_%02d".format(n)
                                            TextButton(onClick = { set(value); toneDialogKey = null }, modifier = Modifier.fillMaxWidth()) {
                                                Text(stringResource(R.string.tone_adhan_n, "%02d".format(n)) + if (current == value) " ✓" else "")
                                            }
                                        }
                                    }
                                    TextButton(onClick = { launchDevicePicker() }, modifier = Modifier.fillMaxWidth()) {
                                        Text(stringResource(R.string.tone_from_device))
                                    }
                                }
                            },
                            confirmButton = { TextButton(onClick = { toneDialogKey = null }) { Text(stringResource(R.string.cancel)) } }
                        )
                    }
                }

                V3SectionHeader(title = stringResource(R.string.settings_widgets_section))
                V3Group {
                    WidgetCatalog.all.forEachIndexed { index, w ->
                        Row(
                            Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(Modifier.size(14.dp).clip(CircleShape).background(Color(w.color)))
                            Column(Modifier.padding(start = 12.dp)) {
                                Text(stringResource(w.title), style = MaterialTheme.typography.bodyMedium)
                                Text(stringResource(w.subtitle), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }

                // حالة النظام — بيانات حقيقية فقط
                run {
                    val context = androidx.compose.ui.platform.LocalContext.current
                    val info = runCatching {
                        context.packageManager.getPackageInfo(context.packageName, 0).versionName
                    }.getOrNull() ?: "?"
                    val dataSize = runCatching {
                        val f = java.io.File(context.filesDir, "state.json")
                        if (f.exists()) "%.1f KB".format(f.length() / 1024.0) else "0 KB"
                    }.getOrNull() ?: "?"
                    V3SectionHeader(title = stringResource(R.string.settings_status_title))
                    V3Group {
                        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
                            Text(stringResource(R.string.settings_status_version), style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
                            Text(info, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
                            Text(stringResource(R.string.settings_status_data), style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
                            Text(dataSize, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }

                Text(stringResource(R.string.settings_mode_title), style = MaterialTheme.typography.labelLarge)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    V3Chip(
                        stringResource(R.string.settings_mode_beginner),
                        ui.mode == UiMode.SIMPLE,
                        { ui.mode = UiMode.SIMPLE },
                        Modifier.weight(1f)
                    )
                    V3Chip(
                        stringResource(R.string.settings_mode_pro),
                        ui.mode == UiMode.PROFESSIONAL,
                        { ui.mode = UiMode.PROFESSIONAL },
                        Modifier.weight(1f)
                    )
                }
                Text(
                    stringResource(R.string.settings_mode_beginner_hint),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                androidx.compose.runtime.LaunchedEffect(Unit) { ui.motion = MotionLevel.FULL }

                V3SectionHeader(title = stringResource(R.string.settings_tabs_title))
                Text(
                    stringResource(R.string.settings_tabs_hint),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                V3Group {
                    val order = (store.mainTabOrder.filter { it in data.local.MAIN_TAB_KEYS } + data.local.MAIN_TAB_KEYS.filter { it !in store.mainTabOrder }).distinct()
                    order.forEachIndexed { index, key ->
                        V3Row(
                            title = when (key) {
                                "tasks" -> stringResource(R.string.tab_tasks)
                                "money" -> stringResource(R.string.tab_money)
                                "tools" -> stringResource(R.string.tab_tools)
                                else -> stringResource(R.string.tab_today)
                            },
                            subtitle = if (index == 0) stringResource(R.string.settings_tabs_hint) else "",
                            divider = index > 0,
                            trailing = {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    IconButton(onClick = { store.moveMainTab(key, up = true) }, enabled = index > 1) {
                                        Icon(Icons.Filled.KeyboardArrowUp, contentDescription = stringResource(R.string.settings_move_up))
                                    }
                                    IconButton(onClick = { store.moveMainTab(key, up = false) }, enabled = index > 0 && index < order.size - 1) {
                                        Icon(Icons.Filled.KeyboardArrowDown, contentDescription = stringResource(R.string.settings_move_down))
                                    }
                                }
                            }
                        )
                    }
                }
            }

            if (filtered.isNotEmpty()) {
                V3SectionHeader(title = if (query.isBlank()) stringResource(R.string.feature_settings) else stringResource(R.string.settings_search_hint))
                V3Group {
                    filtered.filter { it.section == sectionSettings }.forEachIndexed { index, entry ->
                        V3Row(
                            title = entry.title,
                            subtitle = entry.subtitle,
                            icon = entry.icon,
                            divider = index > 0,
                            onClick = entry.onClick
                        )
                    }
                }
            }

            if (query.isBlank()) {
                V3SectionHeader(title = stringResource(R.string.journal_cloud_sync))
                V3Group {
                    V3SwitchRow(
                        title = stringResource(R.string.journal_auto_sync),
                        subtitle = stringResource(if (store.premium) R.string.journal_auto_sync_hint else R.string.journal_auto_sync_paid),
                        checked = store.journalAutoSync,
                        enabled = store.premium,
                        divider = true,
                        onChange = { store.setJournalAutoSyncEnabled(it) }
                    )
                }

                V3SectionHeader(title = stringResource(R.string.settings_time_section))
                V3Group {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.settings_week_start), style = MaterialTheme.typography.labelLarge)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(
                                "sat" to stringResource(R.string.settings_week_sat),
                                "sun" to stringResource(R.string.settings_week_sun),
                                "mon" to stringResource(R.string.settings_week_mon)
                            ).forEach { (key, label) ->
                                V3Chip(
                                    label = label,
                                    selected = store.weekStart == key,
                                    onClick = { store.updateWeekStart(key) }
                                )
                            }
                        }
                        V3SwitchRow(
                            title = stringResource(R.string.settings_use_24h),
                            subtitle = stringResource(R.string.settings_use_24h_hint),
                            checked = store.use24h,
                            onChange = { store.updateUse24h(it) }
                        )
                    }
                }

                V3SectionHeader(title = stringResource(R.string.settings_reports_section))
                V3Group {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.settings_reports_hint), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        MonthlyReportButton(store)
                    }
                }

                PermissionsSection()

                DataManagement()

                V3SectionHeader(title = stringResource(R.string.v3_about))
                InfoCard(
                    text = stringResource(
                        R.string.v3_developer_info,
                        store.config.developerName,
                        store.config.developerEmail
                    ),
                    tone = InfoTone.INFO
                )
                V3SectionHeader(title = stringResource(R.string.settings_account_section))
                V3Group {
                    V3Row(
                        title = store.accountName.ifBlank { stringResource(R.string.account_register) },
                        subtitle = store.accountEmail.ifBlank { store.serverUrl },
                        icon = Icons.Filled.Person,
                        divider = true,
                        onClick = {}
                    )
                    V3Row(
                        title = stringResource(R.string.settings_license),
                        subtitle = if (store.premium) stringResource(R.string.settings_sub_active) else stringResource(R.string.settings_sub_free),
                        icon = Icons.Filled.CheckCircle,
                        divider = true,
                        onClick = onLicense
                    )
                    V3Row(
                        title = stringResource(R.string.settings_switch_account),
                        subtitle = stringResource(R.string.settings_switch_account_hint),
                        icon = Icons.Filled.Person,
                        divider = true,
                        onClick = { onFeature(core.navigation.Routes.AUTH) }
                    )
                    V3Row(
                        title = stringResource(R.string.settings_logout),
                        subtitle = stringResource(R.string.settings_logout_hint),
                        icon = Icons.Filled.Close,
                        divider = false,
                        onClick = {
                            store.logout()
                            onFeature(core.navigation.Routes.AUTH)
                        }
                    )
                }

                Text(
                    stringResource(R.string.account_hint),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )
            }
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
