// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.rewards

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.design.V3Group
import core.design.V3Hero
import core.design.V3Ring
import data.local.Store
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

private data class BadgeSpec(
    val key: String,
    val progress: Float,
    val tier: Int
)

@Composable
private fun badgeTitle(key: String): String = when (key) {
    "streak" -> stringResource(R.string.achievements_streak)
    "water" -> stringResource(R.string.achievements_water)
    "faith" -> stringResource(R.string.achievements_faith)
    "tasks" -> stringResource(R.string.achievements_tasks)
    "journal" -> stringResource(R.string.achievements_journal)
    "workouts" -> stringResource(R.string.achievements_workouts)
    "money" -> stringResource(R.string.achievements_money)
    else -> key
}

@Composable
private fun badgeHint(key: String): String = when (key) {
    "streak" -> stringResource(R.string.achievements_streak_hint)
    "water" -> stringResource(R.string.achievements_water_hint)
    "faith" -> stringResource(R.string.achievements_faith_hint)
    "tasks" -> stringResource(R.string.achievements_tasks_hint)
    "journal" -> stringResource(R.string.achievements_journal_hint)
    "workouts" -> stringResource(R.string.achievements_workouts_hint)
    "money" -> stringResource(R.string.achievements_money_hint)
    else -> ""
}

@Composable
fun AchievementsScreen(store: Store, onBack: () -> Unit) {
    val badges = buildBadges(store)
    val unlocked = badges.count { it.tier > 0 }
    ScreenScaffold(title = stringResource(R.string.achievements_title), onBack = onBack) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                V3Hero {
                    Text(
                        stringResource(R.string.achievements_summary, unlocked, badges.size),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    Text(
                        stringResource(R.string.achievements_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    LinearProgressIndicator(
                        progress = { if (badges.isEmpty()) 0f else unlocked.toFloat() / badges.size },
                        modifier = Modifier.fillMaxWidth(),
                        color = MaterialTheme.colorScheme.primary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                }
            }
            items(badges, key = { it.key }) { badge ->
                V3Group {
                    Row(
                        Modifier.fillMaxWidth().padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        BadgeMedal(badge.tier)
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(badgeTitle(badge.key), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text(
                                badgeHint(badge.key),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            LinearProgressIndicator(
                                progress = { badge.progress.coerceIn(0f, 1f) },
                                modifier = Modifier.fillMaxWidth(),
                                color = when (badge.tier) {
                                    3 -> Color(0xFFFFB300)
                                    2 -> Color(0xFF9AA5B1)
                                    1 -> Color(0xFFB46A3C)
                                    else -> MaterialTheme.colorScheme.surfaceVariant
                                },
                                trackColor = MaterialTheme.colorScheme.surfaceVariant
                            )
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                when (badge.tier) {
                                    3 -> stringResource(R.string.achievements_gold)
                                    2 -> stringResource(R.string.achievements_silver)
                                    1 -> stringResource(R.string.achievements_bronze)
                                    else -> stringResource(R.string.achievements_locked)
                                },
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                            val context = androidx.compose.ui.platform.LocalContext.current
                            val shareTitle = badgeTitle(badge.key)
                            val shareHint = badgeHint(badge.key)
                            TextButton(onClick = {
                                val tierLabel = when (badge.tier) {
                                    3 -> context.getString(R.string.achievements_gold)
                                    2 -> context.getString(R.string.achievements_silver)
                                    1 -> context.getString(R.string.achievements_bronze)
                                    else -> context.getString(R.string.achievements_locked)
                                }
                                val text = "\uD83C\uDFC6 " + context.getString(R.string.achievements_share_text, shareTitle, tierLabel) +
                                    "\n" + shareHint +
                                    "\n" + context.getString(R.string.app_name)
                                val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(android.content.Intent.EXTRA_TEXT, text)
                                }
                                context.startActivity(android.content.Intent.createChooser(send, context.getString(R.string.debt_share)))
                            }) {
                                Text(stringResource(R.string.achievements_share), style = MaterialTheme.typography.labelSmall)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BadgeMedal(tier: Int) {
    val colors = when (tier) {
        3 -> listOf(Color(0xFFFFD54F), Color(0xFFFFA000))
        2 -> listOf(Color(0xFFE0E6ED), Color(0xFF9AA5B1))
        1 -> listOf(Color(0xFFD8A06A), Color(0xFFB46A3C))
        else -> listOf(Color(0xFFDDD8E6), Color(0xFFBDB8C9))
    }
    Box(Modifier.size(56.dp), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(56.dp)) {
            drawCircle(Brush.linearGradient(colors))
            drawCircle(
                color = Color.White.copy(alpha = 0.35f),
                radius = size.minDimension * 0.32f,
                style = Stroke(width = size.minDimension * 0.05f, cap = StrokeCap.Round)
            )
            if (tier == 0) {
                drawLine(
                    color = Color(0xFF5E5A6E).copy(alpha = 0.6f),
                    start = Offset(size.width * 0.3f, size.height * 0.3f),
                    end = Offset(size.width * 0.7f, size.height * 0.7f),
                    strokeWidth = size.minDimension * 0.07f,
                    cap = StrokeCap.Round
                )
            }
        }
    }
}

private fun buildBadges(store: Store): List<BadgeSpec> {
    val streak = activityStreak(store)
    val waterDays = store.water.count { it.value >= store.config.waterGoal.coerceAtLeast(1) }
    val tasksDone = store.tasks.count { it.done } + store.taskArchive.count { it.done }
    val faithDays = store.faithFullDays()
    val journalCount = store.journal.size
    val workouts = store.workouts.size
    val ledgerCount = store.ledger.size
    return listOf(
        tier("streak", streak, intArrayOf(3, 7, 30)),
        tier("water", waterDays, intArrayOf(3, 10, 30)),
        tier("faith", faithDays, intArrayOf(3, 10, 30)),
        tier("tasks", tasksDone, intArrayOf(10, 50, 200)),
        tier("journal", journalCount, intArrayOf(5, 20, 60)),
        tier("workouts", workouts, intArrayOf(5, 20, 60)),
        tier("money", ledgerCount, intArrayOf(10, 50, 200))
    )
}

private fun tier(key: String, value: Int, steps: IntArray): BadgeSpec {
    val level = when {
        value >= steps[2] -> 3
        value >= steps[1] -> 2
        value >= steps[0] -> 1
        else -> 0
    }
    val progress = if (steps[2] <= 0) 0f else (value.toFloat() / steps[2]).coerceIn(0f, 1f)
    return BadgeSpec(key, progress, level)
}

private fun activityStreak(store: Store): Int {
    var count = 0
    var day = LocalDate.now()
    repeat(365) {
        val key = day.toString()
        val active = (store.water[key] ?: 0) > 0 ||
            store.prayers[key]?.isNotEmpty() == true ||
            store.workouts.any { Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate().toString() == key } ||
            store.journal.any { Instant.ofEpochMilli(it.at).atZone(ZoneId.systemDefault()).toLocalDate().toString() == key }
        if (!active) return count
        count++
        day = day.minusDays(1)
    }
    return count
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
