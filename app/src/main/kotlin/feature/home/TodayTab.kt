// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.home

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.width
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.BookSymbol
import core.design.Feedback
import core.design.StatTile
import core.design.SwipeActionRow
import core.design.V3CheckCircle
import core.design.V3Group
import core.design.V3HabitTile
import core.design.V3Hero
import core.design.V3Ring
import core.design.V3Row
import core.design.V3SectionHeader
import data.local.Store
import domain.model.Priority
import domain.model.Task
import domain.model.prayerKeys
import java.time.LocalDate

@Composable
fun TodayTab(
    store: Store,
    onTasks: () -> Unit,
    onRank: () -> Unit,
    onStats: () -> Unit,
    onWater: () -> Unit,
    onFaith: () -> Unit,
    onSleep: () -> Unit,
    onAdhkar: (String) -> Unit = {},
    onAchievements: () -> Unit = {},
    onSetup: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var denied by remember { mutableStateOf(false) }
    val view = LocalView.current
    val scheme = MaterialTheme.colorScheme
    val open = store.tasks.filterNot { it.done }
    var query by rememberSaveable { mutableStateOf("") }
    val todayTasks = open
        .filter { query.isBlank() || it.title.contains(query.trim(), ignoreCase = true) }
        .sortedWith(
            compareBy<Task> { if (it.dueAt > 0L) 0 else 1 }.thenBy { it.dueAt }.thenByDescending { it.priority.ordinal }
        ).take(5)
    val done = store.tasks.count { it.done }
    val total = store.tasks.size
    val faith = store.prayersToday().size
    val water = store.waterToday()
    val sleep = store.sleepToday()
    val waterGoal = store.config.waterGoal.coerceAtLeast(1)
    val sleepGoal = store.config.sleepGoal.coerceAtLeast(1)
    val prayerGoal = prayerKeys.size.coerceAtLeast(1)
    val undo = core.design.rememberUndoHost()
    val dayKey = LocalDate.now().toString()
    var suggestDay by rememberSaveable { mutableStateOf("") }
    val showSuggestion = suggestDay != dayKey
    var celebrateDay by rememberSaveable { mutableStateOf("") }
    val goalReached = total > 0 && done >= total
    var celebrating by remember { mutableStateOf(false) }
    LaunchedEffect(goalReached) {
        if (goalReached && celebrateDay != dayKey) {
            celebrating = true
            celebrateDay = dayKey
        }
    }

    Box(Modifier.fillMaxSize()) {
        LazyColumn(
            modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            if (!store.setupDismissed) {
                item {
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    stringResource(R.string.setup_title),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.weight(1f)
                                )
                                TextButton(onClick = { store.dismissSetup() }) {
                                    Text(stringResource(R.string.setup_dismiss))
                                }
                            }
                            SetupCheckRow(
                                label = stringResource(R.string.setup_permissions),
                                done = store.notificationCaptureEnabled || store.usageStatusEnabled,
                                onClick = { onSetup("permissions") }
                            )
                            SetupCheckRow(
                                label = stringResource(R.string.setup_water_goal),
                                done = store.profileGoal.isNotBlank(),
                                onClick = { onSetup("goal") }
                            )
                            SetupCheckRow(
                                label = stringResource(R.string.setup_first_task),
                                done = store.tasks.isNotEmpty(),
                                onClick = { onSetup("task") }
                            )
                            SetupCheckRow(
                                label = stringResource(R.string.setup_first_wallet),
                                done = store.wallets.isNotEmpty(),
                                onClick = { onSetup("wallet") }
                            )
                        }
                    }
                }
            }
            item {
                V3Hero(onClick = onRank) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                        V3Ring(
                            progress = if (total == 0) 0f else done.toFloat() / total,
                            size = 84.dp,
                            stroke = 9.dp,
                            color = scheme.primary
                        ) {
                            Text(
                                "$done/$total",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = scheme.onPrimaryContainer
                            )
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                stringResource(R.string.v3_today_progress, done, total),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = scheme.onPrimaryContainer
                            )
                            Text(
                                stringResource(R.string.v3_today_level, store.level, rankLabel(store.rankKey)),
                                style = MaterialTheme.typography.bodySmall,
                                color = scheme.onPrimaryContainer
                            )
                            LinearProgressIndicator(
                                progress = { store.rankProgress },
                                modifier = Modifier.fillMaxWidth(),
                                color = scheme.primary,
                                trackColor = scheme.surfaceVariant
                            )
                            Text(
                                store.nextRank?.let { stringResource(R.string.rank_next, rankLabel(it.first), it.second) }
                                    ?: stringResource(R.string.rank_max),
                                style = MaterialTheme.typography.labelSmall,
                                color = scheme.onPrimaryContainer
                            )
                        }
                    }
                }
            }

            if (showSuggestion) {
                item {
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    stringResource(R.string.today_what_today),
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.weight(1f)
                                )
                                TextButton(onClick = { suggestDay = dayKey }) {
                                    Text(stringResource(R.string.setup_dismiss))
                                }
                            }
                            Text(
                                stringResource(R.string.today_what_sub),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            todayTasks.firstOrNull()?.let { top ->
                                FilledTonalButton(
                                    onClick = {
                                        if (store.toggleTask(top.id)) Feedback.onSaved(view) else denied = true
                                        suggestDay = dayKey
                                    },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(stringResource(R.string.today_execute) + ": " + top.title)
                                }
                            }
                        }
                    }
                }
            }

            if (goalReached && celebrating) {
                item { CelebrationBanner(onDone = { celebrating = false }) }
            }

            item {
                V3Group {
                    V3Row(
                        title = stringResource(R.string.energy_title),
                        subtitle = stringResource(R.string.energy_current, store.energy, store.config.energyMax),
                        icon = Icons.Filled.List,
                        onClick = { if (store.energy < store.config.energyMax) store.rest() }
                    )
                }
            }
            item {
                V3SectionHeader(
                    title = stringResource(R.string.today_tasks),
                    action = stringResource(R.string.today_view_all),
                    onAction = onTasks
                )
            }
            item {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    placeholder = { Text(stringResource(R.string.today_search_hint)) }
                )
            }
            item {
                if (todayTasks.isEmpty()) {
                    V3Group {
                        V3Row(title = stringResource(R.string.today_no_tasks), icon = Icons.Filled.List)
                    }
                } else {
                    V3Group {
                        todayTasks.forEach { task ->
                            SwipeActionRow(
                                onSwipeStart = {
                                    store.postponeTask(task.id)
                                    SoundFxSwipe(view)
                                },
                                onSwipeEnd = {
                                    store.deleteTask(task.id)
                                    undo.deleted { store.restoreTask(task) }
                                },
                                startIcon = Icons.Filled.DateRange,
                                endIcon = Icons.Filled.Delete
                            ) {
                                TaskActionRow(
                                    task = task,
                                    onExecute = {
                                        if (store.toggleTask(task.id)) Feedback.onSaved(view) else denied = true
                                    }
                                )
                            }
                        }
                    }
                }
            }

            item { V3SectionHeader(title = stringResource(R.string.today_habits)) }
            item {
                BoxWithConstraints(Modifier.fillMaxWidth()) {
                  val compact = maxWidth < 400.dp || LocalDensity.current.fontScale > 1.15f
                  val scroll = rememberScrollState()
                  Row(Modifier.fillMaxWidth().then(if (compact) Modifier.horizontalScroll(scroll) else Modifier), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    val tileModifier = if (compact) Modifier.width(142.dp) else Modifier.weight(1f)
                    V3HabitTile(
                        name = stringResource(R.string.feature_water),
                        value = "$water / $waterGoal",
                        addText = stringResource(R.string.v3_add_one),
                        progress = water.toFloat() / waterGoal,
                        symbol = BookSymbol.DROP,
                        color = scheme.secondary,
                        onAdd = if (water < 100) { { store.addWater(1); Feedback.onAction(view) } } else null,
                        onOpen = onWater,
                        modifier = tileModifier
                    )
                    V3HabitTile(
                        name = stringResource(R.string.feature_faith),
                        value = stringResource(R.string.faith_progress, faith, prayerGoal),
                        addText = stringResource(R.string.v3_add_one),
                        progress = faith.toFloat() / prayerGoal,
                        symbol = BookSymbol.STAR,
                        color = scheme.tertiary,
                        onAdd = if (faith < prayerGoal) {
                            {
                                val key = prayerKeys.firstOrNull { it !in store.prayersToday() } ?: prayerKeys.last()
                                store.togglePrayer(key)
                                Feedback.onAction(view)
                            }
                        } else null,
                        onOpen = onFaith,
                        modifier = tileModifier
                    )
                    V3HabitTile(
                        name = stringResource(R.string.feature_sleep),
                        value = stringResource(R.string.sleep_hours_value, formatHours(sleep)),
                        addText = stringResource(R.string.v3_add_one),
                        progress = (sleep / sleepGoal).toFloat().coerceIn(0f, 1f),
                        symbol = BookSymbol.MOON,
                        color = scheme.primary,
                        onAdd = null,
                        onOpen = onSleep,
                        modifier = tileModifier
                    )
                  }
                }
            }

            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            stringResource(R.string.today_adhkar_title),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            stringResource(R.string.today_adhkar_sub),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            FilledTonalButton(
                                onClick = { onAdhkar(feature.adhkar.AdhkarLaunch.FOCUS_MORNING) },
                                modifier = Modifier.weight(1f)
                            ) { Text("🌅 " + stringResource(R.string.adhkar_morning)) }
                            FilledTonalButton(
                                onClick = { onAdhkar(feature.adhkar.AdhkarLaunch.FOCUS_EVENING) },
                                modifier = Modifier.weight(1f)
                            ) { Text("🌙 " + stringResource(R.string.adhkar_evening)) }
                        }
                    }
                }
            }

            item {
                V3Group {
                    V3Row(
                        title = stringResource(R.string.today_achievements),
                        subtitle = stringResource(R.string.achievements_hint),
                        icon = Icons.Filled.Check,
                        onClick = onAchievements
                    )
                    V3Row(
                        title = stringResource(R.string.tab_stats),
                        subtitle = stringResource(R.string.today_ratio),
                        icon = Icons.Filled.List,
                        divider = true,
                        onClick = onStats
                    )
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatTile(open.size.toString(), stringResource(R.string.today_open), Modifier.weight(1f), onStats)
                    StatTile(done.toString(), stringResource(R.string.today_done), Modifier.weight(1f), onStats)
                    StatTile(
                        "${if (total == 0) 0 else done * 100 / total}%",
                        stringResource(R.string.today_ratio),
                        Modifier.weight(1f),
                        onStats
                    )
                }
            }
        }

        if (celebrating) {
            CelebrationOverlay()
        }
    }

    if (denied) {
        AlertDialog(
            onDismissRequest = { denied = false },
            title = { Text(stringResource(R.string.energy_title)) },
            text = { Text(stringResource(R.string.not_enough_energy)) },
            confirmButton = { TextButton(onClick = { store.rest(); denied = false }) { Text(stringResource(R.string.home_rest, store.config.restGain)) } },
            dismissButton = { TextButton(onClick = { denied = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }
}

@Composable
private fun SetupCheckRow(label: String, done: Boolean, onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(MaterialTheme.shapes.medium)
            .clickable(onClick = onClick)
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        V3CheckCircle(checked = done)
        Text(
            label,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.weight(1f)
        )
        if (done) {
            Text(
                stringResource(R.string.setup_done),
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}

@Composable
private fun TaskActionRow(task: Task, onExecute: () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        IconButton(
            onClick = onExecute,
            modifier = Modifier
                .size(46.dp)
                .clip(CircleShape)
        ) {
            V3CheckCircle(checked = task.done, size = 34.dp)
        }
        Column(Modifier.weight(1f)) {
            Text(
                task.title,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Medium
            )
            Text(
                priorityLabel(task.priority) + if (task.repeat.isNotBlank()) " · " + task.repeat else "",
                style = MaterialTheme.typography.bodySmall,
                color = priorityColor(task.priority)
            )
        }
    }
}

@Composable
private fun CelebrationBanner(onDone: () -> Unit) {
    LaunchedEffect(Unit) {
        kotlinx.coroutines.delay(2600)
        onDone()
    }
    Card(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                stringResource(R.string.today_goal_done),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun CelebrationOverlay() {
    val alpha by animateFloatAsState(targetValue = 1f, animationSpec = tween(400), label = "celebrate")
    val palette = listOf(Color(0xFFFFC107), Color(0xFF6C4CF1), Color(0xFF4FC3F7), Color(0xFFFF6B8A), Color(0xFF5CC59A))
    Canvas(Modifier.fillMaxSize()) {
        val cx = size.width / 2f
        val cy = size.height / 3f
        palette.forEachIndexed { index, color ->
            val angle = (index * 72) * Math.PI.toFloat() / 180f
            drawCircle(
                color = color.copy(alpha = 0.35f * alpha),
                radius = (28 + index * 10) * density / 2.2f,
                center = androidx.compose.ui.geometry.Offset(
                    cx + kotlin.math.cos(angle) * size.width * 0.32f,
                    cy + kotlin.math.sin(angle) * size.height * 0.16f
                )
            )
        }
    }
}

private fun SoundFxSwipe(view: android.view.View?) {
    core.design.SoundFx.play(core.design.SoundFx.Fx.SWIPE)
    view?.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK)
}

@Composable
private fun priorityLabel(priority: Priority): String = when (priority) {
    Priority.LOW -> stringResource(R.string.priority_low)
    Priority.NORMAL -> stringResource(R.string.priority_normal)
    Priority.HIGH -> stringResource(R.string.priority_high)
}

@Composable
private fun priorityColor(priority: Priority): Color = when (priority) {
    Priority.LOW -> MaterialTheme.colorScheme.onSurfaceVariant
    Priority.NORMAL -> MaterialTheme.colorScheme.primary
    Priority.HIGH -> MaterialTheme.colorScheme.error
}

@Composable
private fun rankLabel(key: String): String = when (key) {
    "apprentice" -> stringResource(R.string.rank_apprentice)
    "knight" -> stringResource(R.string.rank_knight)
    "lieutenant" -> stringResource(R.string.rank_lieutenant)
    "captain" -> stringResource(R.string.rank_captain)
    "mage" -> stringResource(R.string.rank_mage)
    "sage" -> stringResource(R.string.rank_sage)
    "emperor" -> stringResource(R.string.rank_emperor)
    else -> stringResource(R.string.rank_novice)
}

private fun formatHours(hours: Double): String =
    if (hours % 1.0 == 0.0) hours.toInt().toString() else String.format(java.util.Locale.US, "%.1f", hours)
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
