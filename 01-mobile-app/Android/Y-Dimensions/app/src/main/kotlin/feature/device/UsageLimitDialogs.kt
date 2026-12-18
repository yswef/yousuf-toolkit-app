package feature.device

import android.app.TimePickerDialog
import android.content.pm.ApplicationInfo
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import data.local.Store
import domain.model.UsageLimitRule
import java.util.Locale

@Composable
internal fun UsageLimitEditorDialog(apps: List<Pair<String, String>>, store: Store, onDismiss: () -> Unit) {
    val context = LocalContext.current
    var name by remember { mutableStateOf("") }
    var domainText by remember { mutableStateOf("") }
    var selectedPackages by remember { mutableStateOf(emptySet<String>()) }
    var selectedCategories by remember { mutableStateOf(emptySet<Int>()) }
    var mode by remember { mutableStateOf("schedule") }
    var daily by remember { mutableStateOf("60") }
    var startMinutes by remember { mutableIntStateOf(store.blockStart) }
    var endMinutes by remember { mutableIntStateOf(store.blockEnd) }
    val categories = remember(apps) {
        apps.mapNotNull { (pkg, _) ->
            val category = runCatching { context.packageManager.getApplicationInfo(pkg, 0).category }.getOrDefault(ApplicationInfo.CATEGORY_UNDEFINED)
            category.takeIf { it != ApplicationInfo.CATEGORY_UNDEFINED }?.let { it to categoryName(it) }
        }.distinctBy { it.first }.sortedBy { it.second }
    }
    val categoryPackages = remember(apps, selectedCategories) {
        apps.mapNotNull { (pkg, _) ->
            val category = runCatching { context.packageManager.getApplicationInfo(pkg, 0).category }.getOrDefault(ApplicationInfo.CATEGORY_UNDEFINED)
            pkg.takeIf { category in selectedCategories }
        }.toSet()
    }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("إضافة حد استخدام") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(name, { name = it }, label = { Text("اسم الحد") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Text("نوع الحد", style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("schedule" to "جدول", "daily" to "وقت يومي", "always" to "دائماً").forEach { (key, title) ->
                        FilterChip(selected = mode == key, onClick = { mode = key }, label = { Text(title) })
                    }
                }
                if (mode == "daily") OutlinedTextField(daily, { daily = it.filter(Char::isDigit).take(4) }, label = { Text("الحد بالدقائق في اليوم") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                if (mode == "schedule") Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TextButton(onClick = { TimePickerDialog(context, { _, hour, minute -> startMinutes = hour * 60 + minute }, startMinutes / 60, startMinutes % 60, true).show() }, modifier = Modifier.weight(1f)) { Text("من ${startMinutes / 60}:${(startMinutes % 60).toString().padStart(2, '0')}") }
                    TextButton(onClick = { TimePickerDialog(context, { _, hour, minute -> endMinutes = hour * 60 + minute }, endMinutes / 60, endMinutes % 60, true).show() }, modifier = Modifier.weight(1f)) { Text("إلى ${endMinutes / 60}:${(endMinutes % 60).toString().padStart(2, '0')}") }
                }
                Text("التطبيقات والفئات المثبتة", style = MaterialTheme.typography.titleSmall)
                LazyColumn(Modifier.fillMaxWidth().heightIn(max = 180.dp)) {
                    items(categories, key = { "cat-${it.first}" }) { (category, title) ->
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked = category in selectedCategories, onCheckedChange = { checked -> selectedCategories = if (checked) selectedCategories + category else selectedCategories - category })
                            Text("فئة: $title")
                        }
                    }
                    items(apps, key = { "app-${it.first}" }) { (pkg, label) ->
                        val checked = pkg in selectedPackages
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked = checked, onCheckedChange = { value -> selectedPackages = if (value) selectedPackages + pkg else selectedPackages - pkg })
                            Text(label, maxLines = 1)
                        }
                    }
                }
                OutlinedTextField(domainText, { domainText = it }, label = { Text("مواقع أو روابط (افصل بينها بفاصلة أو سطر)") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                Text("تُختار التطبيقات من القائمة المثبتة. الجدول يتيح تحديد وقت البداية والنهاية. حد الوقت اليومي يقيس وقت التطبيقات فقط؛ للمواقع استخدم الجدول أو الحجب الدائم. عناوين المواقع تُحجب عندما يتيحها المتصفح لخدمة إمكانية الوصول.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        },
        confirmButton = {
            TextButton(onClick = {
                val domains = domainText.split(',', '\n', ' ', '\t').map(String::trim).filter(String::isNotBlank).toSet()
                val chosen = selectedPackages + categoryPackages
                store.addUsageLimit(UsageLimitRule(
                    id = 0L,
                    name = name.trim().ifBlank { "حد استخدام" },
                    packages = chosen,
                    domains = domains,
                    mode = mode,
                    dailyMinutes = daily.toIntOrNull()?.coerceAtLeast(1) ?: 60,
                    startMinutes = startMinutes,
                    endMinutes = endMinutes
                ))
                onDismiss()
            }, enabled = (selectedPackages.isNotEmpty() || selectedCategories.isNotEmpty() || domainText.isNotBlank()) && !(mode == "daily" && selectedPackages.isEmpty() && selectedCategories.isEmpty())) { Text("حفظ") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("إلغاء") } }
    )
}

@Composable
internal fun InternalFeatureEditorDialog(
    apps: List<Pair<String, String>>,
    store: Store,
    chosenPackage: String?,
    onChoosePackage: (String) -> Unit,
    phrase: String,
    onPhraseChange: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("حجب ميزة داخل تطبيق") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("اختر تطبيقاً مثبتاً ثم أدخل كلمة أو عبارة تظهر عند فتح الميزة. لا يمكن تفعيل الحجب قبل اختيار تطبيق.", style = MaterialTheme.typography.bodySmall)
                LazyColumn(Modifier.fillMaxWidth().heightIn(max = 200.dp)) {
                    items(apps, key = { it.first }) { (pkg, label) ->
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked = chosenPackage == pkg, onCheckedChange = { if (it) onChoosePackage(pkg) else if (chosenPackage == pkg) onChoosePackage("") })
                            Column {
                                Text(label, maxLines = 1)
                                Text(pkg, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
                OutlinedTextField(phrase, onPhraseChange, label = { Text("اسم الميزة أو عبارة تظهر فيها") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            }
        },
        confirmButton = {
            TextButton(onClick = {
                val pkg = chosenPackage
                val installed = pkg != null && apps.any { it.first == pkg } && runCatching { LocalAppCheck.isInstalled(context, pkg) }.getOrDefault(false)
                if (installed && phrase.isNotBlank()) store.addBlockedInternalFeature("$pkg|${phrase.trim()}")
                onDismiss()
            }, enabled = !chosenPackage.isNullOrBlank() && phrase.isNotBlank()) { Text("تفعيل الحجب") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("إلغاء") } }
    )
}

private object LocalAppCheck {
    fun isInstalled(context: android.content.Context, pkg: String): Boolean =
        runCatching { context.packageManager.getApplicationInfo(pkg, 0); true }.getOrDefault(false)
}

private fun categoryName(category: Int): String = when (category) {
    ApplicationInfo.CATEGORY_GAME -> "ألعاب"
    ApplicationInfo.CATEGORY_AUDIO -> "صوت وموسيقى"
    ApplicationInfo.CATEGORY_VIDEO -> "فيديو"
    ApplicationInfo.CATEGORY_IMAGE -> "صور"
    ApplicationInfo.CATEGORY_SOCIAL -> "اجتماعي"
    ApplicationInfo.CATEGORY_NEWS -> "أخبار"
    ApplicationInfo.CATEGORY_MAPS -> "خرائط"
    ApplicationInfo.CATEGORY_PRODUCTIVITY -> "إنتاجية"
    else -> "أخرى"
}
