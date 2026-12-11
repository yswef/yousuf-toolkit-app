// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.reports

import android.graphics.pdf.PdfDocument
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import data.local.Store
import java.io.ByteArrayOutputStream
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

/**
 * التقرير الشهري الشامل (المال + العادات + النوم + المهام + المذكرات) كملف PDF.
 * كل الأرقام من بيانات المتجر الحقيقية — لا بيانات وهمية.
 */
object MonthlyReport {

    fun buildLines(store: Store): List<String> {
        val zone = ZoneId.systemDefault()
        val now = LocalDate.now()
        val monthStart = now.withDayOfMonth(1).atStartOfDay(zone).toInstant().toEpochMilli()
        val lines = mutableListOf<String>()
        lines += "Y- Dimensions"
        lines += "التقرير الشهري — " + now.format(DateTimeFormatter.ofPattern("yyyy-MM"))
        lines += "تاريخ التوليد: " + LocalDate.now().toString()
        lines += ""

        // المال
        lines += "■ المال"
        val currencies = store.ledger.filter { it.at >= monthStart }.map { it.currency }.toSet().ifEmpty { setOf("YER") }
        for (currency in currencies.sorted()) {
            val income = store.ledger.filter { it.income && it.currency == currency && it.at >= monthStart }.sumOf { it.amount }
            val expense = store.ledger.filter { !it.income && it.currency == currency && it.at >= monthStart }.sumOf { it.amount }
            lines += "  ($currency) الدخل: " + String.format("%,.0f", income)
            lines += "  ($currency) المصروف: " + String.format("%,.0f", expense)
        }
        val byCategory = store.ledger.filter { !it.income && it.at >= monthStart }
            .groupBy { it.category }
            .mapValues { e -> e.value.sumOf { it.amount } }
            .entries.sortedByDescending { it.value }.take(3)
        if (byCategory.isNotEmpty()) {
            lines += "  أعلى فئات الإنفاق:"
            byCategory.forEach { lines += "    - " + it.key + ": " + String.format("%,.0f", it.value) }
        }
        val budgets = store.extras.filter { it.kind == "budget" }
        if (budgets.isNotEmpty()) {
            lines += "  الظروف الشهرية:"
            for (budget in budgets) {
                val spent = store.ledger.filter {
                    !it.income && it.category == budget.detail && it.currency == budget.currency && it.at >= monthStart
                }.sumOf { it.amount }
                lines += "    - " + budget.title + ": " + String.format("%,.0f", spent) + " / " + String.format("%,.0f", budget.amount)
            }
        }
        lines += ""

        // العادات
        lines += "■ العادات"
        val monthWater = store.water.filterKeys { it.startsWith(now.toString().take(7)) }
        val waterAvg = if (monthWater.isEmpty()) 0.0 else monthWater.values.average()
        lines += "  الماء: متوسط " + String.format("%.1f", waterAvg) + " كوب/يوم (الهدف " + store.config.waterGoal + ")"
        lines += "  الأيام الإيمانية الكاملة: " + store.faithFullDays()
        val monthSleep = store.sleep.filter { it.at >= monthStart }
        if (monthSleep.isNotEmpty()) {
            lines += "  النوم: متوسط " + String.format("%.1f", monthSleep.map { it.hours }.average()) + " ساعة (" + monthSleep.size + " تسجيل)"
        } else {
            lines += "  النوم: لا تسجيلات هذا الشهر"
        }
        lines += ""

        // المهام
        lines += "■ المهام"
        val monthTasks = store.tasks.filter { it.createdAt >= monthStart }
        val doneTasks = monthTasks.filter { it.done }
        lines += "  المهام المضافة هذا الشهر: " + monthTasks.size
        lines += "  المنجزة: " + doneTasks.size + " (" + (if (monthTasks.isEmpty()) 0 else doneTasks.size * 100 / monthTasks.size) + "%)"
        lines += ""

        // المذكرات
        lines += "■ المذكرات"
        val monthJournal = store.journal.filter { it.at >= monthStart }
        lines += "  مذكرات الشهر: " + monthJournal.size
        lines += ""
        lines += "— صادر عن Y- Dimensions —"
        return lines
    }

    fun writePdf(lines: List<String>, out: java.io.OutputStream) {
        val doc = PdfDocument()
        val paint = android.graphics.Paint().apply {
            textSize = 11f
            color = android.graphics.Color.BLACK
        }
        var pageNumber = 1
        var page = doc.startPage(PdfDocument.PageInfo.Builder(595, 842, pageNumber).create())
        var y = 40f
        lines.forEach { line ->
            if (y > 800f) {
                doc.finishPage(page)
                pageNumber++
                page = doc.startPage(PdfDocument.PageInfo.Builder(595, 842, pageNumber).create())
                y = 40f
            }
            page.canvas.drawText(line, 28f, y, paint)
            y += 18f
        }
        doc.finishPage(page)
        doc.writeTo(out)
        doc.close()
    }
}

@Composable
fun MonthlyReportButton(store: Store) {
    val context = LocalContext.current
    var status by remember { mutableStateOf<String?>(null) }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/pdf")) { uri ->
        if (uri != null) {
            val ok = runCatching {
                val lines = MonthlyReport.buildLines(store)
                context.contentResolver.openOutputStream(uri)?.use { MonthlyReport.writePdf(lines, it) } != null
            }.getOrDefault(false)
            status = context.getString(if (ok) R.string.monthly_report_done else R.string.monthly_report_failed)
        }
    }
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(
            onClick = {
                launcher.launch("y-dimensions-report-" + LocalDate.now().toString().take(7) + ".pdf")
            },
            modifier = Modifier.weight(1f)
        ) {
            Text(stringResource(R.string.monthly_report))
        }
    }
    status?.let { Text(it) }
}
