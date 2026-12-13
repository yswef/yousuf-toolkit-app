// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.home

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringArrayResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.V3Hero
import core.design.V3Ring
import data.local.Store
import domain.model.prayerKeys
import java.time.LocalDate

/**
 * بطاقة المؤشرات: دوائر لكل جوانب الحياة (مالي/تنظيمي/صحي/إيماني/تطويري)
 * مع كلمة كبيرة عن جودة الحياة وعبارة تحفيزية تتغير كل يوم — من بيانات حقيقية.
 */
@Composable
fun LifeIndicatorsCard(store: Store, onClick: () -> Unit) {
    val today = LocalDate.now()
    val zone = java.time.ZoneId.systemDefault()
    val monthStart = today.withDayOfMonth(1).atStartOfDay(zone).toInstant().toEpochMilli()

    val monthIncome = store.ledger.filter { it.income && it.at >= monthStart }.sumOf { it.amount }
    val monthExpense = store.ledger.filter { !it.income && it.at >= monthStart }.sumOf { it.amount }
    val budgets = store.extras.filter { it.kind == "budget" && it.amount > 0 }
    val financeScore = when {
        budgets.isNotEmpty() -> budgets.map { b ->
            val spent = store.ledger.filter {
                !it.income && it.category == b.detail && it.currency == b.currency && it.at >= monthStart
            }.sumOf { it.amount }
            (1.0 - spent / b.amount).coerceIn(0.0, 1.0)
        }.average().toFloat()
        monthIncome > 0 -> (1.0 - monthExpense / monthIncome).coerceIn(0.0, 1.0).toFloat()
        else -> null
    }

    val totalToday = store.tasks.size
    val doneToday = store.tasks.count { it.done }
    val organizeScore = if (totalToday == 0) null else doneToday.toFloat() / totalToday

    val waterScore = if (store.config.waterGoal > 0) (store.waterToday().toFloat() / store.config.waterGoal).coerceIn(0f, 1f) else null
    val lastSleep = store.sleep.filter { it.at >= System.currentTimeMillis() - 7 * 86_400_000L }
    val sleepScore = if (lastSleep.isEmpty()) null
    else (lastSleep.map { it.hours }.average() / 8.0).coerceIn(0.0, 1.0).toFloat()
    val healthScore = listOfNotNull(waterScore, sleepScore).takeIf { it.isNotEmpty() }?.average()?.toFloat()

    val faithScore = store.prayersToday().size.toFloat() / prayerKeys.size.coerceAtLeast(1)
    val growthScore = store.xpInLevel / 100f

    val aspects = listOf(
        stringResource(R.string.aspect_finance) to financeScore,
        stringResource(R.string.aspect_organize) to organizeScore,
        stringResource(R.string.aspect_health) to healthScore,
        stringResource(R.string.aspect_faith) to faithScore,
        stringResource(R.string.aspect_growth) to growthScore,
    )
    val rated = aspects.mapNotNull { it.second }
    val avg = if (rated.isEmpty()) 0f else rated.average().toFloat()
    val bigWord = when {
        avg >= 0.8f -> stringResource(R.string.quality_great)
        avg >= 0.6f -> stringResource(R.string.quality_good)
        avg >= 0.4f -> stringResource(R.string.quality_steady)
        else -> stringResource(R.string.quality_focus)
    }
    val motivation = stringArrayResource(R.array.daily_motivation)[today.dayOfYear % 7]

    V3Hero(onClick = onClick) {
        Text(
            bigWord,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Black,
            color = MaterialTheme.colorScheme.onPrimaryContainer,
            modifier = Modifier.fillMaxWidth(),
            textAlign = TextAlign.Center
        )
        Text(
            motivation,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onPrimaryContainer,
            modifier = Modifier.fillMaxWidth(),
            textAlign = TextAlign.Center
        )
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            aspects.forEach { (label, score) ->
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    V3Ring(
                        progress = score ?: 0f,
                        size = 58.dp,
                        stroke = 6.dp,
                        color = MaterialTheme.colorScheme.primary
                    ) {
                        Text(
                            if (score == null) "—" else "${(score * 100).toInt()}%",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }
                    Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                }
            }
        }
    }
}
