// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.device

import android.Manifest
import android.app.TimePickerDialog
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import androidx.core.graphics.drawable.toBitmap
import core.design.FormDialog
import core.design.InfoCard
import core.design.InfoTone
import data.local.LocalStore
import core.design.MagicTabs
import core.design.RowItem
import core.design.SectionTitle
import core.design.ScreenScaffold
import core.design.ToggleRow
import core.device.Access
import core.device.AppUsage
import core.device.NotificationCollectorService
import core.device.UsageStatusNotifier
import domain.model.expandCurrencyAbbreviations
import core.net.Api
import core.net.authError
import data.local.Store
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.text.DateFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun DeviceScreen(onBack: () -> Unit, initialTab: Int = 0, titleOverride: String? = null, onMore: () -> Unit = {}, showTabs: Boolean = true) {
    val store = LocalStore.current
    var tab by remember { mutableStateOf(initialTab.coerceIn(0, 4)) }
    val labels = listOf(
        stringResource(R.string.device_tab_usage),
        stringResource(R.string.device_tab_blocker),
        stringResource(R.string.device_tab_domains),
        stringResource(R.string.device_tab_notifications),
        stringResource(R.string.device_tab_vault)
    )
    ScreenScaffold(
        title = titleOverride ?: stringResource(R.string.feature_device),
        onBack = onBack,
        actions = { if (showTabs) TextButton(onClick = onMore) { Text(stringResource(R.string.device_more)) } }
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            if (showTabs) MagicTabs(labels = labels, selected = tab, onSelect = { tab = it })
            when (tab) {
                0 -> UsageTab()
                1 -> BlockerTab(store)
                2 -> DomainsTab(store)
                3 -> NotificationsTab(store)
                else -> VaultTab(store)
            }
        }
    }
}

@Composable
private fun BlockerTab(store: Store) {
    val context = LocalContext.current
    var apps by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var accessibility by remember { mutableStateOf(Access.accessibility(context)) }
    var showApps by remember { mutableStateOf(false) }
    var showLimitEditor by remember { mutableStateOf(false) }
    var showFeatureEditor by remember { mutableStateOf(false) }
    var chosenFeatureApp by remember { mutableStateOf<String?>(null) }
    var featurePhrase by remember { mutableStateOf("") }
    var clock by remember { mutableIntStateOf(0) }

    LaunchedEffect(Unit) {
        apps = withContext(Dispatchers.IO) { Access.installedApps(context) }
    }
    LaunchedEffect(Unit) {
        while (true) {
            delay(30_000)
            clock++
        }
    }
    val blocking = remember(
        clock,
        store.blockerOn,
        store.blockedApps,
        store.blockedDomains,
        store.usageLimits,
        store.blockStart,
        store.blockEnd
    ) { store.isBlockingNow() }

    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        ToggleRow(
            title = stringResource(R.string.blocker_title),
            subtitle = stringResource(R.string.blocker_desc),
            checked = store.blockerOn,
            onChange = { store.setBlocker(it) }
        )
        InfoCard(
            text = if (blocking) {
                stringResource(R.string.blocker_now_active)
            } else {
                stringResource(R.string.blocker_now_idle)
            },
            tone = if (blocking) InfoTone.INFO else InfoTone.WARN
        )
        SectionTitle(stringResource(R.string.blocker_window), Modifier.padding(horizontal = 16.dp))
        Text(
            stringResource(R.string.blocker_window_desc),
            modifier = Modifier.padding(horizontal = 16.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedButton(
                onClick = {
                    TimePickerDialog(
                        context,
                        { _, hour, minute -> store.setBlockWindow(hour * 60 + minute, store.blockEnd) },
                        store.blockStart / 60,
                        store.blockStart % 60,
                        true
                    ).show()
                },
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    stringResource(R.string.blocker_start) + " " +
                        String.format(Locale.getDefault(), "%02d:%02d", store.blockStart / 60, store.blockStart % 60)
                )
            }
            OutlinedButton(
                onClick = {
                    TimePickerDialog(
                        context,
                        { _, hour, minute -> store.setBlockWindow(store.blockStart, hour * 60 + minute) },
                        store.blockEnd / 60,
                        store.blockEnd % 60,
                        true
                    ).show()
                },
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    stringResource(R.string.blocker_end) + " " +
                        String.format(Locale.getDefault(), "%02d:%02d", store.blockEnd / 60, store.blockEnd % 60)
                )
            }
        }
        ToggleRow(
            title = stringResource(R.string.blocker_accessibility),
            subtitle = stringResource(R.string.blocker_accessibility_desc),
            checked = accessibility,
            onChange = { on ->
                if (on) {
                    context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                } else {
                    context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                }
            }
        )
        TextButton(
            onClick = { accessibility = Access.accessibility(context) },
            modifier = Modifier.padding(horizontal = 8.dp)
        ) { Text(stringResource(R.string.usage_refresh)) }
        SectionTitle(stringResource(R.string.blocker_apps), Modifier.padding(horizontal = 16.dp))
        TextButton(onClick = { showApps = !showApps }, modifier = Modifier.padding(horizontal = 8.dp)) {
            Text(
                if (showApps) {
                    stringResource(R.string.blocker_hide_apps)
                } else {
                    stringResource(R.string.blocker_show_apps)
                }
            )
        }
        if (apps.isEmpty()) {
            Text(
                stringResource(R.string.blocker_loading),
                modifier = Modifier.padding(16.dp),
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        if (showApps) {
            apps.forEach { (pkg, label) ->
                ToggleRow(
                    title = label,
                    subtitle = pkg,
                    checked = pkg in store.blockedApps,
                    onChange = { store.toggleBlockedApp(pkg) }
                )
            }
        }
        SectionTitle("حدود الاستخدام", Modifier.padding(horizontal = 16.dp))
        if (store.usageLimits.any { it.mode == "daily" } && !AppUsage.hasAccess(context)) {
            InfoCard(text = "حد الوقت اليومي يحتاج إذن إحصاءات الاستخدام. فعّله كي يعمل الحد بدقة.", tone = InfoTone.WARN)
            OutlinedButton(onClick = { context.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)) }, modifier = Modifier.padding(horizontal = 16.dp)) { Text("فتح إذن إحصاءات الاستخدام") }
        }
        TextButton(onClick = { showLimitEditor = true }, modifier = Modifier.padding(horizontal = 8.dp)) { Text("＋ إضافة حد للتطبيقات أو المواقع") }
        store.usageLimits.forEach { rule ->
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(rule.name, style = MaterialTheme.typography.titleSmall)
                    Text("${rule.packages.size} تطبيق · ${rule.domains.size} موقع · ${when(rule.mode) { "always" -> "دائماً"; "daily" -> "حد يومي"; else -> "حسب الجدول" }}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                androidx.compose.material3.Switch(checked = rule.active, onCheckedChange = { store.toggleUsageLimit(rule.id, it) })
                IconButton(onClick = { store.deleteUsageLimit(rule.id) }) { Icon(Icons.Filled.Delete, contentDescription = "حذف الحد") }
            }
        }
        SectionTitle("حجب ميزة داخل تطبيق", Modifier.padding(horizontal = 16.dp))
        TextButton(onClick = { showFeatureEditor = true }, modifier = Modifier.padding(horizontal = 8.dp)) { Text("＋ تحديد تطبيق وعبارة الميزة") }
        store.blockedInternalFeatures.forEach { key ->
            val split = key.indexOf('|')
            val pkg = if (split > 0) key.substring(0, split) else key
            val phrase = if (split > 0) key.substring(split + 1) else ""
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("${AppUsage.label(context.packageManager, pkg)} · $phrase", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                IconButton(onClick = { store.removeBlockedInternalFeature(key) }) { Icon(Icons.Filled.Delete, contentDescription = "إزالة الحجب") }
            }
        }
        Text(
            stringResource(R.string.blocker_hint),
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
    if (showLimitEditor) UsageLimitEditorDialog(apps, store, onDismiss = { showLimitEditor = false })
    if (showFeatureEditor) InternalFeatureEditorDialog(
        apps = apps,
        store = store,
        chosenPackage = chosenFeatureApp,
        onChoosePackage = { chosenFeatureApp = it },
        phrase = featurePhrase,
        onPhraseChange = { featurePhrase = it },
        onDismiss = { showFeatureEditor = false; chosenFeatureApp = null; featurePhrase = "" }
    )
}

@Composable
private fun DomainsTab(store: Store) {
    var value by remember { mutableStateOf("") }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        InfoCard(text = stringResource(R.string.domains_desc), tone = InfoTone.INFO)
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = value,
                onValueChange = { value = it },
                label = { Text(stringResource(R.string.domain_hint)) },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    store.addDomain(value)
                    value = ""
                },
                enabled = value.isNotBlank()
            ) { Text(stringResource(R.string.common_add)) }
        }
        if (store.blockedDomains.isEmpty()) {
            Text(
                stringResource(R.string.domain_empty),
                modifier = Modifier.padding(16.dp),
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        store.blockedDomains.forEach { domain ->
            RowItem(
                title = domain,
                subtitle = "",
                trailing = {
                    IconButton(onClick = { store.deleteDomain(domain) }) {
                        Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.common_delete))
                    }
                }
            )
        }
        Text(
            stringResource(R.string.domains_limited),
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun NotificationsTab(store: Store) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var granted by remember { mutableStateOf(Access.notificationListener(context)) }
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) granted = Access.notificationListener(context)
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }
    var apps by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var query by remember { mutableStateOf("") }
    var filterPackage by remember { mutableStateOf<String?>(null) }
    var capturePicker by remember { mutableStateOf(false) }
    var cleanupPicker by remember { mutableStateOf(false) }
    var keepPicker by remember { mutableStateOf(false) }
    var filterPicker by remember { mutableStateOf(false) }
    var confirmClearShade by remember { mutableStateOf(false) }
    var showRuleManager by remember { mutableStateOf(false) }
    var showRulePackagePicker by remember { mutableStateOf(false) }
    var ruleKeyword by remember { mutableStateOf("") }
    var rulePackage by remember { mutableStateOf("") }
    var ruleAction by remember { mutableStateOf("favorite") }
    var ruleSoundUri by remember { mutableStateOf("") }
    var ruleBypassDnd by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }
    val soundPicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            runCatching { context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) }
            ruleSoundUri = uri.toString()
        }
    }
    LaunchedEffect(Unit) { apps = withContext(Dispatchers.IO) { Access.installedApps(context) } }

    if (!granted) {
        Column(Modifier.fillMaxSize()) {
            UsageStatusToggle(store) { status = it }
            if (status.isNotBlank()) Text(status, Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.primary)
            InfoCard(
                text = stringResource(R.string.notif_permission_desc),
                tone = InfoTone.WARN,
                action = { Button(onClick = { context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }) { Text(stringResource(R.string.notif_permission_open)) } }
            )
            TextButton(onClick = { granted = Access.notificationListener(context) }) { Text(stringResource(R.string.usage_refresh)) }
        }
        return
    }

    Column(Modifier.fillMaxSize()) {
        UsageStatusToggle(store) { status = it }
        ToggleRow(
            title = "تسجيل إشعارات التطبيقات المحددة",
            subtitle = "لا يُحفظ إشعار جيب أو إشعار التطبيق نفسه أو غيرهما إلا بعد اختيار التطبيق هنا.",
            checked = store.notificationCaptureEnabled,
            onChange = { enabled -> store.updateNotificationCaptureEnabled(enabled) }
        )
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { capturePicker = true }, modifier = Modifier.weight(1f)) {
                Text("تطبيقات التسجيل (${store.notificationCapturePackages.size})")
            }
            OutlinedButton(onClick = { granted = Access.notificationListener(context); context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }) {
                Text("صلاحية النظام")
            }
        }
        ToggleRow(
            title = "تنظيف درج الإشعارات تلقائياً",
            subtitle = "سيُسحب إشعار التطبيقات المختارة عند وصوله. لا تعمل الميزة إلا بعد تفعيلها صراحةً.",
            checked = store.notificationCleanupEnabled,
            onChange = { enabled -> store.updateNotificationCleanupEnabled(enabled) }
        )
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { cleanupPicker = true }, modifier = Modifier.weight(1f)) {
                Text("تطبيقات التنظيف (${store.notificationCleanupPackages.size})")
            }
            OutlinedButton(onClick = { keepPicker = true }, modifier = Modifier.weight(1f)) {
                Text("استثناءات (${store.notificationCleanupKeepPackages.size})")
            }
        }
        TextButton(onClick = { showRuleManager = true }, modifier = Modifier.padding(horizontal = 12.dp)) { Text("قواعد القنوات والأشخاص (${store.notificationRules.size})") }
        Text("الإشعارات المحفوظة",  Modifier.padding(start = 16.dp, top = 8.dp), style = MaterialTheme.typography.titleMedium)
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            TextButton(onClick = { status = "تم حذف ${store.clearOldNotifications(30)} إشعاراً أقدم من 30 يوماً." }) { Text("تنظيف الأقدم من 30 يوماً") }
            TextButton(onClick = { store.clearNotifications(keepFavorites = true); status = "حُذفت الإشعارات غير المفضلة." }, enabled = store.notifications.any { it.id !in store.favoriteNotificationIds }) { Text("حذف غير المفضلة") }
            TextButton(onClick = { store.clearNotifications(); status = "تم حذف كل سجل الإشعارات." }, enabled = store.notifications.isNotEmpty()) { Text("حذف الكل") }
        }
        OutlinedButton(onClick = { confirmClearShade = true }, modifier = Modifier.padding(horizontal = 12.dp)) { Text("مسح درج إشعارات النظام الآن") }
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            label = { Text("ابحث باسم التطبيق أو الشخص أو نص الإشعار") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp)
        )
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { filterPicker = true }) { Text(filterPackage?.let { apps.firstOrNull { a -> a.first == it }?.second ?: it } ?: "كل التطبيقات") }
            Text("${store.notifications.size} محفوظ", style = MaterialTheme.typography.bodySmall)
        }
        if (status.isNotBlank()) Text(status, Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.primary)
        val filtered = store.notifications.filter { entry ->
            (filterPackage == null || entry.pkg == filterPackage) &&
                (query.isBlank() || listOf(entry.title, entry.text, entry.pkg, apps.firstOrNull { it.first == entry.pkg }?.second.orEmpty()).any { it.contains(query, true) })
        }
        if (filtered.isEmpty()) {
            InfoCard(text = if (store.notificationCapturePackages.isEmpty()) "اختر تطبيقاً واحداً على الأقل ليبدأ حفظ إشعاراته." else "لا توجد إشعارات تطابق البحث أو الفلتر.", modifier = Modifier.padding(12.dp))
        } else {
            LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp), contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 12.dp, vertical = 6.dp)) {
                items(filtered, key = { it.id }) { entry ->
                    Card(Modifier.fillMaxWidth()) {
                        Row(Modifier.fillMaxWidth().padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            AppNotificationIcon(entry.pkg)
                            Column(Modifier.weight(1f)) {
                                Text(entry.title.ifBlank { apps.firstOrNull { it.first == entry.pkg }?.second ?: entry.pkg }, style = MaterialTheme.typography.titleSmall, maxLines = 2)
                                Text(entry.text.ifBlank { entry.pkg }, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 4)
                                Text("${apps.firstOrNull { it.first == entry.pkg }?.second ?: entry.pkg} · ${DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT).format(Date(entry.at))}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.outline)
                            }
                            TextButton(onClick = { store.toggleFavoriteNotification(entry.id) }) {
                                Text(if (entry.id in store.favoriteNotificationIds) "★" else "☆", style = MaterialTheme.typography.titleLarge)
                            }
                            IconButton(onClick = { store.deleteNotification(entry.id) }) { Icon(Icons.Filled.Delete, contentDescription = "حذف الإشعار") }
                        }
                    }
                }
            }
        }
    }

    if (capturePicker) NotificationAppPicker("اختر التطبيقات التي تحفظ إشعاراتها", apps, store.notificationCapturePackages, store::toggleNotificationCapturePackage) { capturePicker = false }
    if (cleanupPicker) NotificationAppPicker("اختر التطبيقات التي تُحذف إشعاراتها من الدرج", apps, store.notificationCleanupPackages, store::toggleNotificationCleanupPackage) { cleanupPicker = false }
    if (keepPicker) NotificationAppPicker("تطبيقات مستثناة من التنظيف", apps, store.notificationCleanupKeepPackages, store::toggleNotificationCleanupKeepPackage) { keepPicker = false }
    if (filterPicker) NotificationFilterPicker(apps, filterPackage, { filterPackage = it; filterPicker = false }, { filterPicker = false })
    if (confirmClearShade) AlertDialog(
        onDismissRequest = { confirmClearShade = false },
        title = { Text("مسح درج الإشعارات؟") },
        text = { Text("سيحذف هذا الإجراء الإشعارات الحالية من درج النظام، وليس سجل المفضلة داخل التطبيق. لا يمكن التراجع عنه.") },
        confirmButton = { TextButton(onClick = {
            status = if (NotificationCollectorService.clearSystemNotificationDrawer()) "تم طلب مسح إشعارات درج النظام." else "خدمة الإشعارات غير متصلة؛ افتح إعدادات صلاحية الإشعارات ثم حاول مجدداً."
            confirmClearShade = false
        }) { Text("مسح الآن") } },
        dismissButton = { TextButton(onClick = { confirmClearShade = false }) { Text("إلغاء") } }
    )
    if (showRuleManager) AlertDialog(
        onDismissRequest = { showRuleManager = false },
        title = { Text("قواعد القنوات والأشخاص") },
        text = {
            Column(Modifier.heightIn(max = 540.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (store.notificationRules.isNotEmpty()) LazyColumn(Modifier.heightIn(max = 150.dp)) {
                    items(store.notificationRules, key = { it.id }) { rule ->
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("${rule.keyword} · ${when (rule.action) { "favorite" -> "مميز"; "learn" -> "تعلم"; "discard" -> "حذف"; else -> "احتفاظ" }}${if (rule.bypassDnd) " · تخطي DND" else ""}")
                                Text(rule.packageName.ifBlank { "كل التطبيقات المختارة" }, style = MaterialTheme.typography.labelSmall)
                            }
                            TextButton(onClick = { store.deleteNotificationRule(rule.id) }) { Text("حذف") }
                        }
                    }
                }
                OutlinedTextField(value = ruleKeyword, onValueChange = { ruleKeyword = it.take(100) }, label = { Text("اسم شخص أو قناة أو كلمة مميزة") }, singleLine = true)
                TextButton(onClick = { showRulePackagePicker = true }) { Text(if (rulePackage.isBlank()) "تنطبق على كل التطبيقات المختارة" else apps.firstOrNull { it.first == rulePackage }?.second ?: rulePackage) }
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        FilterChip(selected = ruleAction == "favorite", onClick = { ruleAction = "favorite" }, label = { Text("مميز") })
                        FilterChip(selected = ruleAction == "learn", onClick = { ruleAction = "learn" }, label = { Text("حفظ للتعلم") })
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        FilterChip(selected = ruleAction == "discard", onClick = { ruleAction = "discard" }, label = { Text("حذف") })
                        FilterChip(selected = ruleAction == "keep", onClick = { ruleAction = "keep" }, label = { Text("احتفاظ") })
                    }
                }
                if (ruleAction == "favorite") {
                    TextButton(onClick = { soundPicker.launch(arrayOf("audio/*")) }) { Text(if (ruleSoundUri.isBlank()) "اختيار نغمة مميزة" else "تم اختيار نغمة؛ اختيار أخرى") }
                    TextButton(onClick = {
                        ruleBypassDnd = !ruleBypassDnd
                        if (ruleBypassDnd) context.startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                    }) { Text(if (ruleBypassDnd) "✓ طلب تجاوز عدم الإزعاج لهذه القاعدة" else "السماح بطلب تجاوز عدم الإزعاج") }
                }
                Text("تجاوز عدم الإزعاج اختياري ويتطلب موافقة Android الخاصة؛ يظل وضع الصامت وأحكام الجهاز تحت تحكم النظام.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        },
        confirmButton = { TextButton(enabled = ruleKeyword.isNotBlank(), onClick = {
            store.addNotificationRule(rulePackage, ruleKeyword, ruleAction, ruleSoundUri, ruleBypassDnd)
            ruleKeyword = ""; rulePackage = ""; ruleSoundUri = ""; ruleAction = "favorite"; ruleBypassDnd = false
        }) { Text("حفظ القاعدة") } },
        dismissButton = { TextButton(onClick = { showRuleManager = false }) { Text("إغلاق") } }
    )
    if (showRulePackagePicker) NotificationFilterPicker(apps, rulePackage.ifBlank { null }, { rulePackage = it.orEmpty(); showRulePackagePicker = false }, { showRulePackagePicker = false })
}

@Composable
private fun UsageStatusToggle(store: Store, onStatus: (String) -> Unit) {
    val context = LocalContext.current
    fun enableIfAllowed() {
        if (!UsageStatusNotifier.notificationsAllowed(context)) {
            onStatus(context.getString(R.string.usage_status_notifications_blocked))
            context.startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName))
            return
        }
        store.updateUsageStatusEnabled(true)
        UsageStatusNotifier.enable(context)
        onStatus("")
    }
    val permission = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted && AppUsage.hasAccess(context)) enableIfAllowed()
        else onStatus(context.getString(R.string.usage_status_permission_needed))
    }
    ToggleRow(
        title = stringResource(R.string.usage_status_setting_title),
        subtitle = stringResource(R.string.usage_status_setting_subtitle),
        checked = store.usageStatusEnabled,
        onChange = { enabled ->
            if (!enabled) {
                store.updateUsageStatusEnabled(false)
                UsageStatusNotifier.disable(context)
                onStatus("")
            } else if (!AppUsage.hasAccess(context)) {
                onStatus(context.getString(R.string.usage_status_enable_access))
                context.startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
            } else if (Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                permission.launch(Manifest.permission.POST_NOTIFICATIONS)
            } else enableIfAllowed()
        }
    )
}

@Composable
private fun NotificationAppPicker(title: String, apps: List<Pair<String, String>>, selected: Set<String>, onToggle: (String) -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = {
            LazyColumn(Modifier.heightIn(max = 440.dp)) {
                items(apps, key = { it.first }) { (pkg, label) ->
                    Row(Modifier.fillMaxWidth().clickable { onToggle(pkg) }.padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = pkg in selected, onCheckedChange = { onToggle(pkg) })
                        Column {
                            Text(label)
                            Text(pkg, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("تم") } }
    )
}

@Composable
private fun NotificationFilterPicker(apps: List<Pair<String, String>>, selected: String?, onSelect: (String?) -> Unit, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("فلترة حسب التطبيق") },
        text = {
            LazyColumn(Modifier.heightIn(max = 440.dp)) {
                item { TextButton(onClick = { onSelect(null) }) { Text("كل التطبيقات") } }
                items(apps, key = { it.first }) { (pkg, label) -> TextButton(onClick = { onSelect(pkg) }) { Text(if (pkg == selected) "✓ $label" else label) } }
            }
        },
        confirmButton = { TextButton(onClick = onDismiss) { Text("إغلاق") } }
    )
}

@Composable
private fun AppNotificationIcon(pkg: String) {
    val context = LocalContext.current
    val icon = remember(pkg) { runCatching { context.packageManager.getApplicationIcon(pkg).toBitmap(64, 64).asImageBitmap() }.getOrNull() }
    if (icon != null) Image(bitmap = icon, contentDescription = null, modifier = Modifier.size(40.dp))
    else Text("•", Modifier.size(40.dp), style = MaterialTheme.typography.titleLarge)
}

@Composable
private fun VaultTab(store: Store) {
    val context = LocalContext.current
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var viewed by remember { mutableStateOf<Pair<String, String>?>(null) }
    var failed by remember { mutableStateOf(false) }
    val formatter = remember { DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT) }

    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        InfoCard(text = stringResource(R.string.vault_desc), tone = InfoTone.INFO)
        SectionTitle(stringResource(R.string.vault_add), Modifier.padding(horizontal = 16.dp))
        OutlinedTextField(
            value = title,
            onValueChange = { title = it },
            label = { Text(stringResource(R.string.vault_title_hint)) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp)
        )
        OutlinedTextField(
            value = body,
            onValueChange = { body = it },
            label = { Text(stringResource(R.string.vault_body_hint)) },
            minLines = 3,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp)
        )
        Button(
            onClick = {
                if (store.addVault(title, body)) {
                    title = ""
                    body = ""
                    failed = false
                    Toast.makeText(context, R.string.vault_saved, Toast.LENGTH_SHORT).show()
                } else {
                    failed = true
                }
            },
            enabled = title.isNotBlank() || body.isNotBlank(),
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
        ) { Text(stringResource(R.string.common_save)) }
        if (failed) {
            InfoCard(text = stringResource(R.string.vault_failed), tone = InfoTone.ERROR)
        }
        if (store.vault.isEmpty()) {
            Text(
                stringResource(R.string.vault_empty),
                modifier = Modifier.padding(16.dp),
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        store.vault.forEach { note ->
            val text = store.vaultText(note)
            val noteTitle = when {
                text == null -> stringResource(R.string.vault_locked)
                text.first.isBlank() -> stringResource(R.string.vault_untitled)
                else -> text.first
            }
            RowItem(
                title = noteTitle,
                subtitle = formatter.format(Date(note.at)),
                onClick = {
                    viewed = text
                    if (text == null) failed = true
                },
                trailing = {
                    IconButton(onClick = { store.deleteVault(note.id) }) {
                        Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.common_delete))
                    }
                }
            )
        }
        Text(
            stringResource(R.string.vault_hint),
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }

    viewed?.let { content ->
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { viewed = null },
            title = { Text(content.first.ifBlank { stringResource(R.string.vault_untitled) }) },
            text = { Text(content.second) },
            confirmButton = {
                TextButton(onClick = { viewed = null }) { Text(stringResource(R.string.common_close)) }
            }
        )
    }
}

@Composable
private fun SyncTab(store: Store) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var server by remember { mutableStateOf(store.serverUrl) }
    var email by remember { mutableStateOf(store.accountEmail) }
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }
    var showRegister by remember { mutableStateOf(false) }
    var regName by remember { mutableStateOf("") }
    var regEmail by remember { mutableStateOf("") }
    var regPassword by remember { mutableStateOf("") }

    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        InfoCard(
            text = stringResource(R.string.sync_desc),
            tone = if (store.authToken.isBlank()) InfoTone.WARN else InfoTone.INFO
        )
        OutlinedTextField(
            value = server,
            onValueChange = { server = it },
            label = { Text(stringResource(R.string.sync_server_hint)) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp)
        )
        TextButton(
            onClick = {
                val saved = store.saveServerUrl(server)
                status = context.getString(if (saved) R.string.sync_saved else R.string.accounts_server_change_blocked)
            },
            modifier = Modifier.padding(horizontal = 8.dp)
        ) { Text(stringResource(R.string.common_save)) }

        if (store.authToken.isBlank()) {
            SectionTitle(stringResource(R.string.sync_login), Modifier.padding(horizontal = 16.dp))
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text(stringResource(R.string.sync_email)) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp)
            )
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text(stringResource(R.string.sync_password)) },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp)
            )
            Button(
                onClick = {
                    if (!Api.validBase(server)) {
                        status = context.getString(R.string.sync_no_server)
                    } else {
                        busy = true
                        status = ""
                        scope.launch {
                            runCatching {
                                Api.login(Api.normalizeBase(server), email.trim(), password)
                            }.onSuccess { result ->
                                val ok = store.attachAccount(result.token, result.user.id, result.user.name, result.user.email, server)
                                password = ""
                                status = context.getString(if (ok) R.string.sync_ok else R.string.accounts_save_failed)
                            }.onFailure {
                                status = authError(context, it)
                            }
                            busy = false
                        }
                    }
                },
                enabled = !busy && email.isNotBlank() && password.isNotBlank(),
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
            ) { Text(stringResource(R.string.sync_login_btn)) }
            TextButton(
                onClick = { showRegister = true },
                modifier = Modifier.padding(horizontal = 8.dp)
            ) { Text(stringResource(R.string.account_register)) }
        } else {
            InfoCard(
                text = stringResource(R.string.sync_logged_as) + " " +
                    store.accountName.ifBlank { store.accountEmail },
                tone = InfoTone.INFO,
                action = {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                busy = true
                                status = ""
                                scope.launch {
                                    runCatching {
                                        Api.sync(Api.normalizeBase(store.serverUrl), store.authToken, payload(store))
                                    }.onSuccess {
                                        status = context.getString(R.string.sync_ok)
                                    }.onFailure {
                                        status = authError(context, it)
                                    }
                                    runCatching {
                                        store.vault.forEach { note ->
                                            Api.vaultUpsert(
                                                Api.normalizeBase(store.serverUrl),
                                                store.authToken,
                                                note.id,
                                                note.payload,
                                                note.at
                                            )
                                        }
                                    }
                                    busy = false
                                }
                            },
                            enabled = !busy
                        ) { Text(stringResource(R.string.sync_now)) }
                        OutlinedButton(
                            onClick = {
                                scope.launch {
                                    val token = store.authToken
                                    store.logout()
                                    runCatching { Api.logout(Api.normalizeBase(store.serverUrl), token) }
                                }
                            }
                        ) { Text(stringResource(R.string.sync_logout)) }
                    }
                }
            )
        }
        if (busy) {
            CircularProgressIndicator(Modifier.padding(16.dp))
        }
        if (status.isNotBlank()) {
            Text(
                status,
                modifier = Modifier.padding(16.dp),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.secondary
            )
        }
        Text(
            stringResource(R.string.sync_hint),
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }

    if (showRegister) {
        FormDialog(
            title = stringResource(R.string.account_register),
            confirm = stringResource(R.string.account_confirm),
            onDismiss = { showRegister = false },
            onConfirm = {
                if (!Api.validBase(server)) {
                    status = context.getString(R.string.sync_no_server)
                } else {
                    busy = true
                    status = ""
                    scope.launch {
                        runCatching {
                            Api.register(Api.normalizeBase(server), regName.trim(), regEmail.trim(), regPassword)
                        }.onSuccess { result ->
                            val ok = store.attachAccount(result.token, result.user.id, result.user.name, result.user.email, server)
                            regPassword = ""
                            showRegister = false
                            status = context.getString(if (ok) R.string.account_created else R.string.accounts_save_failed)
                        }.onFailure {
                            status = authError(context, it)
                        }
                        busy = false
                    }
                }
            },
            valid = regName.isNotBlank() && regEmail.isNotBlank() && regPassword.length >= 8
        ) {
            Text(stringResource(R.string.account_hint), style = MaterialTheme.typography.bodySmall)
            OutlinedTextField(
                value = regName,
                onValueChange = { regName = it },
                label = { Text(stringResource(R.string.account_name)) },
                singleLine = true
            )
            OutlinedTextField(
                value = regEmail,
                onValueChange = { regEmail = it },
                label = { Text(stringResource(R.string.account_email)) },
                singleLine = true
            )
            OutlinedTextField(
                value = regPassword,
                onValueChange = { regPassword = it },
                label = { Text(stringResource(R.string.account_password)) },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation()
            )
        }
    }
}

private fun payload(store: Store): JSONObject {
    val root = JSONObject()
    root.put("points", store.points)
    root.put("xp", store.xp)
    root.put("level", store.level)
    root.put("profile", JSONObject().apply {
        put("name", store.profileName)
        put("age", store.profileAge)
        put("goal", store.profileGoal)
        put("team", store.profileTeam)
    })
    root.put("journal", JSONArray().apply {
        store.journal.forEach { entry ->
            put(JSONObject().apply {
                put("id", entry.id)
                put("title", entry.title)
                put("body", entry.body)
                put("at", entry.at)
            })
        }
    })
    root.put("ledger", JSONArray().apply {
        store.ledger.forEach { entry ->
            put(JSONObject().apply {
                put("id", entry.id)
                put("title", entry.title)
                put("amount", entry.amount)
                put("income", entry.income)
                put("category", entry.category)
                put("at", entry.at)
                put("note", entry.note)
                put("currency", entry.currency)
                put("source", entry.source)
            })
        }
    })
    root.put("books", JSONArray().apply {
        store.books.forEach { book ->
            put(JSONObject().apply {
                put("id", book.id)
                put("title", book.title)
                put("page", book.page)
                put("pages", book.pages)
            })
        }
    })
    root.put("wallets", JSONArray().apply {
        store.wallets.forEach { wallet ->
            put(JSONObject().apply {
                put("id", wallet.id)
                put("name", wallet.name)
                put("balance", wallet.balance)
                put("currency", wallet.currency)
            })
        }
    })
    return root
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
