package feature.device

import android.app.DatePickerDialog
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.graphics.drawable.toBitmap
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import core.device.AppUsage
import core.device.AppUsageDetail
import core.device.DailyUsage
import core.device.UsageDay
import core.device.UsageEntry
import core.design.InfoCard
import core.design.InfoTone
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.max

@Composable
fun UsageTab() {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var hasAccess by remember { mutableStateOf(AppUsage.hasAccess(context)) }
    var selectedDate by remember { mutableStateOf(LocalDate.now()) }
    var data by remember { mutableStateOf<UsageDay?>(null) }
    var detail by remember { mutableStateOf<AppUsageDetail?>(null) }
    var selectedApp by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    var refreshTick by remember { mutableIntStateOf(0) }

    fun reloadAccess() {
        hasAccess = AppUsage.hasAccess(context)
        refreshTick++
    }
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_RESUME) reloadAccess() }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }
    LaunchedEffect(hasAccess, selectedDate, refreshTick) {
        if (!hasAccess) { data = null; return@LaunchedEffect }
        loading = true
        data = withContext(Dispatchers.IO) { AppUsage.day(context, selectedDate) }
        loading = false
    }
    LaunchedEffect(selectedApp, selectedDate) {
        val pkg = selectedApp ?: return@LaunchedEffect
        detail = null
        detail = withContext(Dispatchers.IO) { AppUsage.detail(context, pkg, selectedDate) }
    }

    if (!hasAccess) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            InfoCard(text = "اسمح بإذن إحصاءات الاستخدام لعرض مدة كل تطبيق ورسومه البيانية محلياً.", tone = InfoTone.WARN)
            Button(onClick = { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_USAGE_ACCESS_SETTINGS)) }) { Text("فتح إعدادات الاستخدام") }
            TextButton(onClick = ::reloadAccess) { Text("تحقق من الإذن") }
        }
        return
    }

    Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(if (selectedDate == LocalDate.now()) "استخدام اليوم" else "استخدام ${selectedDate.format(DateTimeFormatter.ofPattern("d MMM", Locale.getDefault()))}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(selectedDate.format(DateTimeFormatter.ofPattern("EEEE، d MMMM yyyy", Locale("ar"))), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            IconButton(onClick = {
                DatePickerDialog(context, { _, year, month, day -> selectedDate = LocalDate.of(year, month + 1, day) }, selectedDate.year, selectedDate.monthValue - 1, selectedDate.dayOfMonth).apply {
                    datePicker.maxDate = System.currentTimeMillis()
                }.show()
            }) { Icon(Icons.Filled.CalendarMonth, contentDescription = "اختيار اليوم") }
            IconButton(onClick = { refreshTick++ }) { Icon(Icons.Filled.Refresh, contentDescription = "تحديث") }
        }
        LazyRow(contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            items((0..6).map { LocalDate.now().minusDays(it.toLong()) }.reversed()) { day ->
                FilterChip(selected = selectedDate == day, onClick = { selectedDate = day }, label = { Text(if (day == LocalDate.now()) "اليوم" else day.format(DateTimeFormatter.ofPattern("EEE d", Locale("ar")))) })
            }
            item { FilterChip(selected = selectedDate !in (0..6).map { LocalDate.now().minusDays(it.toLong()) }, onClick = {
                DatePickerDialog(context, { _, year, month, day -> selectedDate = LocalDate.of(year, month + 1, day) }, selectedDate.year, selectedDate.monthValue - 1, selectedDate.dayOfMonth).apply { datePicker.maxDate = System.currentTimeMillis() }.show()
            }, label = { Text("تاريخ آخر…") }) }
        }
        if (loading) {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
        } else if (data == null || data!!.entries.isEmpty()) {
            InfoCard(text = "لا توجد بيانات استخدام لهذا اليوم.", modifier = Modifier.padding(16.dp))
        } else {
            val current = data!!
            LazyColumn(Modifier.weight(1f), contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                item { UsageSummaryCard(current) }
                item {
                    Text("التطبيقات المستخدمة · ${current.entries.size}", Modifier.padding(top = 4.dp), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
                items(current.entries, key = { it.pkg }) { entry ->
                    UsageAppRow(entry, current.totalMillis) { selectedApp = entry.pkg }
                }
                item { Text("تُقرأ إحصاءات الاستخدام من جهازك، ولا تُرسل إلى الخادم.", Modifier.padding(vertical = 12.dp), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            }
        }
    }

    if (selectedApp != null) {
        UsageDetailDialog(detail = detail, date = selectedDate, loading = detail == null, onDismiss = { selectedApp = null })
    }
}

@Composable
private fun UsageSummaryCard(day: UsageDay) {
    val total = day.totalMillis
    val top = day.entries.take(4)
    val colors = listOf(MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.tertiary, MaterialTheme.colorScheme.secondary, MaterialTheme.colorScheme.error, MaterialTheme.colorScheme.primaryContainer)
    val remainderColor = MaterialTheme.colorScheme.outlineVariant
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("إجمالي استخدام الجهاز", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(156.dp), contentAlignment = Alignment.Center) {
                    Canvas(Modifier.fillMaxSize()) {
                        var angle = -90f
                        val totalSafe = total.coerceAtLeast(1L).toFloat()
                        top.forEachIndexed { index, row ->
                            val sweep = 360f * row.foregroundMillis / totalSafe
                            drawArc(colors[index % colors.size], angle, sweep, false, style = Stroke(width = 19.dp.toPx(), cap = StrokeCap.Butt))
                            angle += sweep
                        }
                val rest = (total - top.sumOf { it.foregroundMillis }).coerceAtLeast(0L)
                if (rest > 0L) drawArc(remainderColor, angle, 360f * rest / totalSafe, false, style = Stroke(width = 19.dp.toPx()))
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(formatDuration(total), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(day.date.format(DateTimeFormatter.ofPattern("d MMM", Locale("ar"))), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    top.take(4).forEachIndexed { index, row ->
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            AppIcon(row.pkg, Modifier.size(24.dp))
                            Column(Modifier.weight(1f)) {
                                Text(row.label, style = MaterialTheme.typography.labelMedium, maxLines = 1)
                                Text(formatDuration(row.foregroundMillis), style = MaterialTheme.typography.labelSmall, color = colors[index % colors.size])
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun UsageAppRow(entry: UsageEntry, total: Long, onClick: () -> Unit) {
    Card(Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Row(Modifier.padding(horizontal = 12.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            AppIcon(entry.pkg, Modifier.size(44.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(entry.label, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, maxLines = 1)
                    Text(formatDuration(entry.foregroundMillis), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                }
                LinearProgressIndicator(progress = { (entry.foregroundMillis.toFloat() / total.coerceAtLeast(1L)).coerceIn(0f, 1f) }, modifier = Modifier.fillMaxWidth())
                Text("${entry.launches} جلسة/فتح · ${entry.pkg}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
            }
        }
    }
}

@Composable
private fun UsageDetailDialog(detail: AppUsageDetail?, date: LocalDate, loading: Boolean, onDismiss: () -> Unit) {
    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxWidth(0.94f).height(590.dp), shape = RoundedCornerShape(24.dp), color = MaterialTheme.colorScheme.surface) {
            if (loading || detail == null) Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator() }
            else Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    AppIcon(detail.app.pkg, Modifier.size(52.dp))
                    Column(Modifier.weight(1f)) {
                        Text(detail.app.label, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(detail.app.pkg, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = onDismiss) { Text("×", style = MaterialTheme.typography.titleLarge) }
                }
                Text("استخدام التطبيق خلال 7 أيام حتى ${date.format(DateTimeFormatter.ofPattern("d MMM", Locale("ar")))}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                UsageWeekChart(detail.days)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Metric(if (date == LocalDate.now()) "اليوم" else date.format(DateTimeFormatter.ofPattern("d MMM", Locale("ar"))), formatDuration(detail.app.foregroundMillis), Modifier.weight(1f))
                    Metric("المرات", "${detail.app.launches}", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Metric("أول استخدام", formatClock(detail.app.firstUseAt), Modifier.weight(1f))
                    Metric("آخر استخدام", formatClock(detail.app.lastUseAt), Modifier.weight(1f))
                }
                Text("الوقت في المقدمة هو تقدير يوفّره Android، وقد يتأخر تحديثه قليلاً.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                OutlinedButton(onClick = onDismiss, modifier = Modifier.fillMaxWidth()) { Text("رجوع") }
            }
        }
    }
}

@Composable
private fun UsageWeekChart(days: List<DailyUsage>) {
    val primary = MaterialTheme.colorScheme.primary
    val grid = MaterialTheme.colorScheme.outlineVariant
    Canvas(Modifier.fillMaxWidth().height(160.dp).padding(8.dp)) {
        val maxValue = max(1L, days.maxOfOrNull { it.millis } ?: 0L).toFloat()
        val left = 8.dp.toPx(); val right = size.width - 8.dp.toPx()
        val top = 8.dp.toPx(); val bottom = size.height - 10.dp.toPx()
        for (line in 0..3) {
            val y = top + (bottom - top) * line / 3f
            drawLine(grid, androidx.compose.ui.geometry.Offset(left, y), androidx.compose.ui.geometry.Offset(right, y), 1.dp.toPx())
        }
        if (days.size > 1) {
            val path = Path()
            days.forEachIndexed { index, value ->
                val x = left + (right - left) * index / (days.size - 1).toFloat()
                val y = bottom - (bottom - top) * value.millis / maxValue
                if (index == 0) path.moveTo(x, y) else path.lineTo(x, y)
            }
            drawPath(path, primary, style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round))
            days.forEachIndexed { index, value ->
                val x = left + (right - left) * index / (days.size - 1).toFloat()
                val y = bottom - (bottom - top) * value.millis / maxValue
                drawCircle(primary, radius = 4.dp.toPx(), center = androidx.compose.ui.geometry.Offset(x, y))
            }
        }
    }
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        days.forEach { Text(it.date.format(DateTimeFormatter.ofPattern("EEE", Locale("ar"))), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
    }
}

@Composable
private fun Metric(label: String, value: String, modifier: Modifier = Modifier) {
    Surface(modifier, shape = RoundedCornerShape(14.dp), color = MaterialTheme.colorScheme.surfaceVariant) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun AppIcon(pkg: String, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val icon = remember(pkg) {
        runCatching { context.packageManager.getApplicationIcon(pkg).toBitmap(96, 96).asImageBitmap() }.getOrNull()
    }
    if (icon != null) Image(icon, contentDescription = null, modifier = modifier.clip(CircleShape))
    else Surface(modifier, shape = CircleShape, color = MaterialTheme.colorScheme.secondaryContainer) { }
}

private fun formatDuration(milliseconds: Long): String {
    val minutes = (milliseconds / 60_000L).toInt().coerceAtLeast(0)
    val hours = minutes / 60
    val remainder = minutes % 60
    return if (hours > 0) "${hours}س ${remainder}د" else "${remainder}د"
}

private fun formatClock(time: Long): String = if (time <= 0L) "—" else java.text.SimpleDateFormat("HH:mm", Locale.getDefault()).format(java.util.Date(time))
