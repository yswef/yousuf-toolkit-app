// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.journal

import android.content.ContentValues
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Paint
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.InfoCard
import data.local.Store
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.TextStyle
import java.util.Locale

private val journalPrompts = listOf(
    "ما الشيء الصغير الذي أسعدني اليوم؟",
    "ما التحدي الذي واجهته، وكيف تعاملت معه؟",
    "إذا كان ليومي لون، فما هو؟ ولماذا؟",
    "لمن أشعر بالامتنان اليوم؟",
    "ما الدرس الذي تعلمته اليوم؟",
    "ماذا أريد أن يتذكرني من هذا اليوم؟",
    "ما الشيء الذي أستطيع التحكم فيه غداً؟",
    "صف لحظة هادئة مررت بها اليوم.",
    "ما العادة التي أريد تعزيزها هذا الأسبوع؟",
    "إذا نصحت نفسي بعد سنة، فماذا أقول لها الآن؟"
)

private val questionTemplates = listOf(
    "ماذا شعرت؟ ولماذا؟",
    "ما الذي تغيّر في نظرتي اليوم؟",
    "ما الخطوة التالية الصغيرة؟"
)

/** تبويب إحصاءات المذكرات: العدّاد + المشاركة + التذكيرات + المزاج + الاستقرار + الأسابيع + الإنجازات. */
@Composable
fun JournalStatsTab(store: Store) {
    val context = LocalContext.current
    var period by remember { mutableStateOf("30") } // 7 | 30 | 90 | all
    val entries = store.journal
    val daysCount = entries.map { Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate() }.distinct().size
    val cutoff = when (period) {
        "7" -> LocalDate.now().minusDays(7).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        "30" -> LocalDate.now().minusDays(30).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        "90" -> LocalDate.now().minusDays(90).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
        else -> 0L
    }
    val ranged = entries.filter { it.at >= cutoff }
    val moodCounts = ranged.filter { it.mood.isNotBlank() }.groupingBy { it.mood }.eachCount().toList().sortedByDescending { it.second }
    val totalMoods = moodCounts.sumOf { it.second }
    val dominant = moodCounts.firstOrNull()
    val stability = if (totalMoods == 0) 0f else (dominant?.second ?: 0).toFloat() / totalMoods

    Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // عدّاد الأيام + مشاركة صورة
        Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(22.dp)) {
            Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(stringResource(R.string.journal_stats_days), style = MaterialTheme.typography.labelLarge)
                    Text("$daysCount", style = MaterialTheme.typography.displaySmall, fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.primary)
                    Text(stringResource(R.string.journal_stats_entries, entries.size), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                IconButton(onClick = {
                    runCatching { shareDaysImage(context, daysCount, entries.size) }
                }) { Icon(Icons.Filled.Share, contentDescription = stringResource(R.string.journal_stats_share)) }
            }
        }

        // ذكريات اليوم
        if (store.journalMemories) {
            val today = LocalDate.now()
            val memories = entries.filter {
                val d = Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate()
                d.month == today.month && d.dayOfMonth == today.dayOfMonth && d.year < today.year
            }
            if (memories.isNotEmpty()) {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(stringResource(R.string.journal_memories_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        memories.forEach { m ->
                            Text(
                                "• " + Instant.ofEpochMilli(m.at).atZone(ZoneId.systemDefault()).toLocalDate().toString() + " — " + m.title,
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }
            }
        }

        // بطاقة التحفيز (تنوير) + قوالب الأسئلة
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(stringResource(R.string.journal_prompt_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                val prompt = journalPrompts[LocalDate.now().dayOfYear % journalPrompts.size]
                Text(prompt, style = MaterialTheme.typography.bodyLarge)
                Text(stringResource(R.string.journal_templates_title), style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                questionTemplates.forEach { Text("— $it", style = MaterialTheme.typography.bodySmall) }
            }
        }

        // المزاج + الاستقرار
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(stringResource(R.string.journal_mood_bars), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    StabilityRing(stability)
                }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("7", "30", "90", "all")) { p ->
                        val label = when (p) {
                            "7" -> stringResource(R.string.money_period_week) + " 7"
                            "30" -> stringResource(R.string.money_period_month)
                            "90" -> "90"
                            else -> stringResource(R.string.accounts_all)
                        }
                        FilterChip(selected = period == p, onClick = { period = p }, label = { Text(label) })
                    }
                }
                if (moodCounts.isEmpty()) {
                    InfoCard(text = stringResource(R.string.journal_mood_empty))
                } else {
                    val maxCount = moodCounts.first().second.coerceAtLeast(1)
                    moodCounts.take(6).forEach { (emoji, count) ->
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(emoji, modifier = Modifier.padding(end = 8.dp))
                            Box(
                                Modifier
                                    .weight(1f)
                                    .height(12.dp)
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant)
                            ) {
                                Box(
                                    Modifier
                                        .fillMaxWidth(count.toFloat() / maxCount)
                                        .height(12.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(MaterialTheme.colorScheme.primary)
                                )
                            }
                            Text("$count", style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(start = 8.dp))
                        }
                    }
                }
            }
        }

        // أفضل يوم + أسبوع النار/الثلج
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val byDay = entries.groupingBy {
                    Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).dayOfWeek
                }.eachCount()
                val bestDay = byDay.maxByOrNull { it.value }
                if (bestDay != null) {
                    Text(
                        stringResource(R.string.journal_best_day, bestDay.key.getDisplayName(TextStyle.FULL, Locale.forLanguageTag("ar")), bestDay.value),
                        style = MaterialTheme.typography.bodyLarge
                    )
                }
                val weeks = (0L..7L).map { offset ->
                    val start = LocalDate.now().minusWeeks(offset)
                    val end = start.plusDays(6)
                    val count = entries.count {
                        val d = Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate()
                        !d.isBefore(start) && !d.isAfter(end)
                    }
                    start to count
                }
                val fire = weeks.maxByOrNull { it.second }
                val snow = weeks.filter { it.first != fire?.first }.minByOrNull { it.second }
                if (fire != null && fire.second > 0) {
                    Text(stringResource(R.string.journal_fire_week, fire.first.toString(), fire.second), color = Color(0xFFE4572E), fontWeight = FontWeight.Bold)
                }
                if (snow != null) {
                    Text(stringResource(R.string.journal_snow_week, snow.first.toString(), snow.second), color = Color(0xFF3B7DD8), fontWeight = FontWeight.Bold)
                }
            }
        }

        // الإنجازات
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.journal_achievements), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                val achievements = listOf(
                    Triple(R.string.journal_ach_first, 1, entries.size),
                    Triple(R.string.journal_ach_10, 10, entries.size),
                    Triple(R.string.journal_ach_50, 50, entries.size),
                    Triple(R.string.journal_ach_100, 100, entries.size),
                    Triple(R.string.journal_ach_365, 365, entries.size),
                    Triple(R.string.journal_ach_days7, 7, daysCount),
                    Triple(R.string.journal_ach_days30, 30, daysCount)
                )
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(achievements) { (labelRes, need, have) ->
                        FilterChip(
                            selected = have >= need,
                            onClick = {},
                            label = { Text(stringResource(labelRes) + if (have >= need) " ✓" else " ($have/$need)") }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StabilityRing(stability: Float) {
    Box(contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(64.dp)) {
            val stroke = 8.dp.toPx()
            val r = (size.minDimension - stroke) / 2f
            val arcSize = Size(r * 2, r * 2)
            val topLeft = Offset((size.width - r * 2) / 2f, (size.height - r * 2) / 2f)
            drawCircle(Color(0xFFE0E0E0), radius = r, style = Stroke(stroke))
            drawArc(
                color = Color(0xFF2E9E5B),
                startAngle = -90f,
                sweepAngle = 360f * stability.coerceIn(0f, 1f),
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(stroke)
            )
        }
        Text("${(stability * 100).toInt()}%", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
    }
}

private fun shareDaysImage(context: android.content.Context, days: Int, entries: Int) {
    val bitmap = Bitmap.createBitmap(800, 800, Bitmap.Config.ARGB_8888)
    val canvas = android.graphics.Canvas(bitmap)
    canvas.drawColor(android.graphics.Color.rgb(15, 40, 80))
    val paint = Paint().apply { color = android.graphics.Color.WHITE; textAlign = Paint.Align.CENTER; isAntiAlias = true }
    paint.textSize = 220f
    canvas.drawText("$days", 400f, 380f, paint)
    paint.textSize = 48f
    canvas.drawText("يوم في المذكرات · Y-Dimension", 400f, 500f, paint)
    paint.textSize = 36f
    canvas.drawText("$entries مدخل", 400f, 580f, paint)
    val uri: Uri? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, "journal-days-$days.png")
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
        }
        context.contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)?.also { out ->
            context.contentResolver.openOutputStream(out)?.use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    } else {
        null
    }
    if (uri != null) {
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "image/png"
            putExtra(Intent.EXTRA_STREAM, uri)
        }
        context.startActivity(Intent.createChooser(send, null))
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
