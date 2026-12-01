@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.rewards

import android.Manifest
import android.app.AlarmManager
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Environment
import android.os.Process
import android.net.Uri
import android.provider.Settings
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import core.design.InfoCard
import core.design.ScreenScaffold
import core.net.Api
import core.net.RewardBoard
import core.net.RewardTask
import data.local.LocalStore
import kotlinx.coroutines.launch

@Composable
fun RewardsScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var board by remember { mutableStateOf<RewardBoard?>(null) }
    var loading by remember { mutableStateOf(true) }
    var working by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }
    var tab by remember { mutableStateOf(0) }
    var selected by remember { mutableStateOf<RewardTask?>(null) }
    var note by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var emailSent by remember { mutableStateOf(false) }
    var emailVerified by remember { mutableStateOf(false) }

    fun refresh() {
        scope.launch {
            loading = true
            runCatching { Api.rewardBoard(Api.normalizeBase(store.serverUrl), store.authToken) }
                .onSuccess { board = it; status = "" }
                .onFailure { status = it.message ?: "تعذر تحميل المهام. تحقق من اتصال الخادم." }
            loading = false
        }
    }
    LaunchedEffect(store.authToken, store.serverUrl) { refresh() }

    fun claim(task: RewardTask) {
        scope.launch {
            working = true
            runCatching { Api.claimRewardTask(Api.normalizeBase(store.serverUrl), store.authToken, task.id, note) }
                .onSuccess { result ->
                    store.applyRewardTask(task.id, result.xp, result.coins, result.totalXp, result.balance)
                    status = "أحسنت! +${result.xp} XP و +${result.coins} عملة"
                    selected = null
                    note = ""
                    refresh()
                }
                .onFailure { status = it.message ?: "تعذر استلام المكافأة" }
            working = false
        }
    }

    ScreenScaffold(title = "المهام والمكافآت", onBack = onBack) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            Surface(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), shape = RoundedCornerShape(24.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("اكسب الخبرة والعملات", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    Text("أكمل المهام، ارفع مستواك، واجمع عملات المتجر.", color = MaterialTheme.colorScheme.onPrimaryContainer)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        ScorePill("${store.xp} XP", Modifier.weight(1f))
                        ScorePill("${store.points} عملة", Modifier.weight(1f))
                    }
                }
            }
            TabRow(selectedTabIndex = tab) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("المهام") })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("الترتيب") })
            }
            if (status.isNotBlank()) Text(status, Modifier.padding(horizontal = 18.dp, vertical = 6.dp), color = MaterialTheme.colorScheme.primary)
            if (loading) {
                Column(Modifier.fillMaxWidth().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally) { CircularProgressIndicator() }
            } else if (board == null) {
                InfoCard(text = status.ifBlank { "تعذر الاتصال بخادم المهام. تأكد من إعداد رابط الخادم وتسجيل الدخول." })
                OutlinedButton(onClick = ::refresh, modifier = Modifier.align(Alignment.CenterHorizontally)) { Text("إعادة المحاولة") }
            } else if (tab == 0) {
                val sorted = board!!.tasks.sortedWith(compareByDescending<RewardTask> { it.xp }.thenByDescending { it.coins }.thenBy { it.title })
                LazyColumn(Modifier.weight(1f), contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                    items(sorted, key = { it.id }) { task ->
                        Card(Modifier.fillMaxWidth().clickable { selected = task; note = ""; code = ""; emailSent = false; emailVerified = board?.emailVerified == true }) {
                            Row(Modifier.padding(15.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Icon(if (task.kind == "email") Icons.Filled.Email else Icons.Filled.Star, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(task.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                                    Text(task.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
                                    Text(if (task.kind == "purchase") "مكافأة مضاعفة لأول حزمة" else "+${task.xp} XP   ·   +${task.coins} عملة", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelLarge)
                                }
                                Text(if (task.claimed) "✓" else "›", color = if (task.claimed) MaterialTheme.colorScheme.tertiary else MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.titleLarge)
                            }
                        }
                    }
                    if (sorted.isEmpty()) item { InfoCard(text = "لا توجد مهام حالياً.") }
                }
            } else {
                val leaders = board!!.leaders.sortedWith(compareByDescending<core.net.RewardRank> { it.xp }.thenByDescending { it.coins })
                LazyColumn(Modifier.weight(1f), contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    item { InfoCard(text = "الترتيب حسب الخبرة من الأعلى إلى الأقل، وعند التعادل تُقدّم العملات الأكثر.") }
                    items(leaders.size) { index ->
                        val person = leaders[index]
                        Card(Modifier.fillMaxWidth()) {
                            Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Icon(Icons.Filled.EmojiEvents, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                Text("${index + 1}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                                Column(Modifier.weight(1f)) {
                                    Text(person.name, style = MaterialTheme.typography.titleMedium)
                                    Text("${person.xp} XP · ${person.coins} عملة", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                    }
                    if (leaders.isEmpty()) item { InfoCard(text = "لا يوجد ترتيب حتى الآن.") }
                }
            }
        }
    }

    selected?.let { task ->
        var visible by remember(task.id) { mutableStateOf(false) }
        LaunchedEffect(task.id) { visible = true }
        Dialog(onDismissRequest = { selected = null }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
            AnimatedVisibility(visible, enter = fadeIn() + scaleIn()) {
                Surface(Modifier.fillMaxWidth(0.92f), shape = RoundedCornerShape(26.dp), color = MaterialTheme.colorScheme.surface, shadowElevation = 12.dp) {
                    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(task.title, Modifier.weight(1f), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                            IconButton(onClick = { selected = null }) { Icon(Icons.Filled.Close, contentDescription = "إغلاق") }
                        }
                        Text(task.description, style = MaterialTheme.typography.bodyMedium)
                        Surface(shape = RoundedCornerShape(14.dp), color = MaterialTheme.colorScheme.secondaryContainer) {
                            Text(if (task.kind == "purchase") "المكافأة: مضاعفة العملات في أول حزمة" else "المكافأة: ${task.xp} XP و ${task.coins} عملة", Modifier.padding(12.dp), color = MaterialTheme.colorScheme.onSecondaryContainer)
                        }
                        when (task.kind) {
                            "note" -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(value = note, onValueChange = { note = it.take(600) }, label = { Text("اكتب ملاحظتك") }, minLines = 3, modifier = Modifier.fillMaxWidth())
                                OutlinedButton(onClick = {
                                    val uri = Uri.parse("market://details?id=${context.packageName}")
                                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, uri)) }
                                        .onFailure { runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=${context.packageName}"))) } }
                                }, modifier = Modifier.fillMaxWidth()) { Text("فتح صفحة تقييم التطبيق") }
                            }
                            "email" -> {
                                if (emailVerified) InfoCard(text = "تم توثيق بريدك الإلكتروني. يمكنك استلام المكافأة.")
                                else {
                                    OutlinedButton(onClick = {
                                        scope.launch {
                                            working = true
                                            runCatching { Api.sendRewardEmailCode(Api.normalizeBase(store.serverUrl), store.authToken) }
                                                .onSuccess { emailSent = true; status = "أرسلنا رمز التحقق إلى بريد حسابك." }
                                                .onFailure { status = it.message ?: "تعذر إرسال الرمز. تحقق من إعداد البريد في الخادم." }
                                            working = false
                                        }
                                    }, enabled = !working, modifier = Modifier.fillMaxWidth()) { Text(if (emailSent) "إعادة إرسال الرمز" else "إرسال رمز إلى البريد") }
                                    if (emailSent) {
                                        OutlinedTextField(value = code, onValueChange = { code = it.filter(Char::isDigit).take(6) }, label = { Text("رمز التحقق المكوّن من 6 أرقام") }, modifier = Modifier.fillMaxWidth())
                                        OutlinedButton(onClick = {
                                            scope.launch {
                                                working = true
                                                runCatching { Api.verifyRewardEmail(Api.normalizeBase(store.serverUrl), store.authToken, code) }
                                                    .onSuccess { emailVerified = true; status = "تم توثيق البريد بنجاح."; refresh() }
                                                    .onFailure { status = it.message ?: "الرمز غير صحيح أو انتهت صلاحيته." }
                                                working = false
                                            }
                                        }, enabled = !working && code.length == 6, modifier = Modifier.fillMaxWidth()) { Text("تحقق من الرمز") }
                                    }
                                }
                            }
                            "purchase" -> InfoCard(text = "لا يمكن منح هذه المكافأة قبل ربط تحقق شراء موثوق. لن تُمنح بمجرد الضغط.")
                            "license" -> InfoCard(text = "يجب تفعيل ترخيص التطبيق على حسابك أولاً؛ يتحقق الخادم من الترخيص قبل منح العملات.")
                            else -> if (task.id.startsWith("permission_")) OutlinedButton(onClick = {
                                runCatching {
                                    val intent = when (task.id) {
                                        "permission_usage" -> Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
                                        "permission_storage" -> Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:${context.packageName}"))
                                        "permission_alarm" -> Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${context.packageName}"))
                                        else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}"))
                                    }
                                    context.startActivity(intent)
                                }.onFailure { status = "تعذر فتح إعدادات التطبيق." }
                            }, modifier = Modifier.fillMaxWidth()) { Text("فتح إعدادات التطبيق") }
                        }
                        if (task.claimed) InfoCard(text = "تم استلام هذه المكافأة مسبقاً.")
                        else if (task.kind != "purchase" && (task.kind != "email" || emailVerified)) {
                            Button(onClick = {
                                if (task.id.startsWith("permission_") && !permissionGranted(context, task.id)) status = "فعّل الصلاحية من الإعدادات ثم ارجع واضغط إكمال المهمة."
                                else claim(task)
                            }, enabled = !working && (task.kind != "note" || note.trim().length >= 8), modifier = Modifier.fillMaxWidth()) {
                                Text(if (working) "جارٍ التحقق…" else "إكمال المهمة واستلام المكافأة")
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun permissionGranted(context: Context, taskId: String): Boolean = when (taskId) {
    "permission_notifications" -> context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
    "permission_contacts" -> context.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED
    "permission_sms" -> context.checkSelfPermission(Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED
    "permission_microphone" -> context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
    "permission_location" -> context.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
    "permission_media" -> context.checkSelfPermission(Manifest.permission.READ_MEDIA_IMAGES) == PackageManager.PERMISSION_GRANTED
    "permission_phone" -> context.checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED
    "permission_storage" -> Environment.isExternalStorageManager()
    "permission_alarm" -> (context.getSystemService(Context.ALARM_SERVICE) as AlarmManager).canScheduleExactAlarms()
    "permission_usage" -> {
        val ops = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName) == AppOpsManager.MODE_ALLOWED
    }
    else -> true
}

@Composable
private fun ScorePill(text: String, modifier: Modifier = Modifier) {
    Surface(modifier, shape = RoundedCornerShape(16.dp), color = MaterialTheme.colorScheme.surface.copy(alpha = 0.6f)) {
        Text(text, Modifier.padding(horizontal = 12.dp, vertical = 10.dp), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
    }
}
