// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.money

import android.app.DatePickerDialog
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import domain.model.Ledger
import java.time.LocalDate
import java.time.ZoneId

/** تبديل التبويبين: الإحصاءات / الإدارة. */
@Composable
fun MoneyTabRow(selected: Int, onSelect: (Int) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        FilterChip(
            selected = selected == 0,
            onClick = { onSelect(0) },
            label = { Text(stringResource(R.string.money_tab_stats)) },
            modifier = Modifier.weight(1f)
        )
        FilterChip(
            selected = selected == 1,
            onClick = { onSelect(1) },
            label = { Text(stringResource(R.string.money_tab_manage)) },
            modifier = Modifier.weight(1f)
        )
    }
}

/** تبويب الإحصاءات: بطاقتان دائريتان قابلتان للقلب (مصروفات/إيرادات) + فلترة بالفترة. */
@Composable
fun MoneyStatsTab(
    entries: List<Ledger>,
    masked: Boolean,
    currencyLabel: String
) {
    var period by remember { mutableStateOf("month") }
    var customStart by remember { mutableStateOf(LocalDate.now().withDayOfMonth(1)) }
    var customEnd by remember { mutableStateOf(LocalDate.now()) }
    val today = LocalDate.now()
    val start = when (period) {
        "day" -> today.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        "week" -> today.minusDays(6).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        "year" -> today.withDayOfYear(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        else -> today.withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
    }
    val customFrom = customStart.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
    val customTo = customEnd.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli() - 1
    val filtered = if (period == "custom") entries.filter { it.at in customFrom..customTo } else entries.filter { it.at >= start }
    val expenses = filtered.filter { !it.income }
    val incomes = filtered.filter { it.income }

    Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.verticalScroll(rememberScrollState())) {
        Text(stringResource(R.string.money_tab_stats), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            items(listOf("day", "week", "month", "year", "custom")) { p ->
                val label = when (p) {
                    "day" -> stringResource(R.string.money_period_day)
                    "week" -> stringResource(R.string.money_period_week)
                    "year" -> stringResource(R.string.money_period_year)
                    "custom" -> stringResource(R.string.money_period_custom)
                    else -> stringResource(R.string.money_period_month)
                }
                FilterChip(selected = period == p, onClick = { period = p }, label = { Text(label) })
            }
        }
        if (period == "custom") {
            val ctx = LocalContext.current
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = {
                    DatePickerDialog(
                        ctx,
                        { _, y, m, d -> customStart = LocalDate.of(y, m + 1, d) },
                        customStart.year, customStart.monthValue - 1, customStart.dayOfMonth
                    ).show()
                }) { Text(customStart.toString()) }
                TextButton(onClick = {
                    DatePickerDialog(
                        ctx,
                        { _, y, m, d -> customEnd = LocalDate.of(y, m + 1, d) },
                        customEnd.year, customEnd.monthValue - 1, customEnd.dayOfMonth
                    ).show()
                }) { Text(customEnd.toString()) }
            }
        }
        FlipChartCard(
            title = stringResource(R.string.money_stats_expenses),
            entries = expenses,
            masked = masked,
            currencyLabel = currencyLabel
        )
        FlipChartCard(
            title = stringResource(R.string.money_stats_income),
            entries = incomes,
            masked = masked,
            currencyLabel = currencyLabel
        )
        Text(
            stringResource(R.string.money_flip_hint),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}

@Composable
private fun FlipChartCard(title: String, entries: List<Ledger>, masked: Boolean, currencyLabel: String) {
    var flipped by remember { mutableStateOf(false) }
    val total = entries.sumOf { it.amount }
    val byCategory = entries.groupBy { it.category.ifBlank { "other" } }
        .map { (cat, list) -> cat to list.sumOf { it.amount } }
        .sortedByDescending { it.second }
    Card(
        onClick = { flipped = !flipped },
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp)
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            if (entries.isEmpty()) {
                Text(stringResource(R.string.money_stats_none), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            } else if (!flipped) {
                DonutChart(segments = byCategory.map { (cat, amount) ->
                    Triple(amount.toFloat().coerceAtLeast(0f), statCategoryColor(cat), cat)
                })
                Text(
                    if (masked) "••••" else "$total $currencyLabel",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold
                )
                Text(stringResource(R.string.money_stats_count, entries.size), style = MaterialTheme.typography.labelMedium)
            } else {
                byCategory.forEach { (cat, amount) ->
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Canvas(Modifier.size(12.dp).clip(CircleShape)) { drawCircle(statCategoryColor(cat)) }
                        Text(statCategoryLabel(cat), modifier = Modifier.weight(1f))
                        Text(
                            if (masked) "••••" else amount.toString(),
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun DonutChart(segments: List<Triple<Float, Color, String>>) {
    val total = segments.sumOf { it.first.toDouble() }.toFloat()
    Canvas(Modifier.size(160.dp)) {
        val stroke = 30.dp.toPx()
        val radius = (size.minDimension - stroke) / 2f
        val arcSize = Size(radius * 2, radius * 2)
        val topLeft = Offset((size.width - radius * 2) / 2f, (size.height - radius * 2) / 2f)
        var startAngle = -90f
        if (total <= 0f) {
            drawCircle(Color(0xFFE0E0E0), radius = radius, style = Stroke(stroke))
        } else {
            segments.forEach { (amount, color, _) ->
                val sweep = amount / total * 360f
                drawArc(
                    color = color,
                    startAngle = startAngle,
                    sweepAngle = sweep,
                    useCenter = false,
                    topLeft = topLeft,
                    size = arcSize,
                    style = Stroke(stroke)
                )
                startAngle += sweep
            }
        }
    }
}

@Composable
private fun statCategoryLabel(key: String): String = when (key) {
    "uncategorized" -> stringResource(R.string.money_uncategorized)
    "salary" -> stringResource(R.string.cat_salary)
    "food" -> stringResource(R.string.cat_food)
    "transport" -> stringResource(R.string.cat_transport)
    "bills" -> stringResource(R.string.cat_bills)
    "shopping" -> stringResource(R.string.cat_shopping)
    else -> stringResource(R.string.cat_other)
}

private fun statCategoryColor(key: String): Color = when (key) {
    "salary" -> Color(0xFF5CC59A)
    "food" -> Color(0xFFFFA94D)
    "transport" -> Color(0xFF4DABF7)
    "bills" -> Color(0xFFFF6B8A)
    "shopping" -> Color(0xFFB197FC)
    else -> Color(0xFFC09843)
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
