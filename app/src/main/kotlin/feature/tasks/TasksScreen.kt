// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.tasks

import android.os.SystemClock
import android.app.DatePickerDialog
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.yousuf.toolkit.R
import core.design.FormDialog
import core.design.InfoCard
import core.design.ScreenScaffold
import core.design.SoundFx
import core.design.SwipeActionRow
import core.design.V3CheckCircle
import core.design.V3Chip
import core.design.V3Group
import core.design.V3SectionHeader
import core.design.V3SwitchRow
import data.local.LocalStore
import domain.model.Habit
import domain.model.Priority
import domain.model.Task
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

private enum class TaskFilter { ALL, TODAY, UPCOMING, OVERDUE, DONE }
private enum class TaskOverlay { CALENDAR, HABITS, POMODORO, MATRIX, SETTINGS, ALL_TASKS }

private val dateModes = listOf("all", "today", "yesterday", "week", "custom")

@Composable
fun TasksScreen(onBack: () -> Unit = {}, embedded: Boolean = false) {
    core.design.CoachMarkOnce(
        key = "tasks",
        title = stringResource(R.string.coach_tasks_title),
        text = stringResource(R.string.coach_tasks_text)
    )

    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    var denied by remember { mutableStateOf(false) }
    var filter by remember { mutableStateOf(TaskFilter.ALL) }
    var query by remember { mutableStateOf("") }
    var overlay by remember { mutableStateOf<TaskOverlay?>(null) }
    var menuOpen by remember { mutableStateOf(false) }
    var filterOpen by remember { mutableStateOf(false) }
    var selectMode by remember { mutableStateOf(false) }
    var selected by remember { mutableStateOf(setOf<Long>()) }
    var catFilter by remember { mutableStateOf<String?>(null) }
    var dateMode by remember { mutableStateOf("all") }
    var customFrom by remember { mutableStateOf<LocalDate?>(null) }
    var customTo by remember { mutableStateOf<LocalDate?>(null) }
    val snack = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val undoLabel = stringResource(R.string.undo)
    val deletedLabel = stringResource(R.string.task_deleted)
    val clearedLabel = stringResource(R.string.tasks_cleared)

    // Pomodoro state hoisted so the timer keeps running while dialogs are closed.
    var workMinutes by rememberSaveable { mutableStateOf(25) }
    var breakMinutes by rememberSaveable { mutableStateOf(5) }
    var pomoSeconds by rememberSaveable { mutableStateOf(25 * 60) }
    var pomoRunning by rememberSaveable { mutableStateOf(false) }
    var pomoWorking by rememberSaveable { mutableStateOf(true) }
    var pomoRounds by rememberSaveable { mutableStateOf(0) }
    var pomoDeadline by rememberSaveable { mutableStateOf(0L) }
    LaunchedEffect(pomoRunning) {
        while (pomoRunning) {
            val now = SystemClock.elapsedRealtime()
            if (pomoDeadline <= 0L) pomoDeadline = now + pomoSeconds * 1000L
            while (pomoDeadline <= now) {
                if (pomoWorking) pomoRounds++
                pomoWorking = !pomoWorking
                pomoDeadline += (if (pomoWorking) workMinutes else breakMinutes) * 60_000L
            }
            pomoSeconds = ((pomoDeadline - now + 999L) / 1000L).toInt().coerceAtLeast(0)
            delay(250)
        }
    }

    val today = LocalDate.now()
    fun dayMatches(t: Task): Boolean = when (dateMode) {
        "today" -> dayOf(t.dueAt) == today || (t.done && dayOf(t.completedAt) == today)
        "yesterday" -> dayOf(t.dueAt) == today.minusDays(1) || (t.done && dayOf(t.completedAt) == today.minusDays(1))
        "week" -> {
            val d = dayOf(t.dueAt) ?: if (t.done) dayOf(t.completedAt) else null
            d != null && !d.isBefore(today.minusDays(3)) && !d.isAfter(today.plusDays(3))
        }
        "custom" -> {
            val d = dayOf(t.dueAt) ?: if (t.done) dayOf(t.completedAt) else null
            d != null && (customFrom == null || !d.isBefore(customFrom)) && (customTo == null || !d.isAfter(customTo))
        }
        else -> true
    }
    fun catMatches(t: Task): Boolean = catFilter == null || t.list.equals(catFilter, ignoreCase = true)
    val matches: (Task) -> Boolean = { t ->
        (query.isBlank() || t.title.contains(query, ignoreCase = true) ||
            t.note.contains(query, ignoreCase = true) || t.list.contains(query, ignoreCase = true)) &&
            dayMatches(t) && catMatches(t)
    }
    fun sorted(list: List<Task>): List<Task> = when (store.taskSort) {
        "priority" -> list.sortedBy { it.priority.ordinal }.reversed()
        "created" -> list.sortedByDescending { it.createdAt }
        else -> list.sortedBy { if (it.dueAt <= 0L) Long.MAX_VALUE else it.dueAt }
    }
    val open = sorted(store.tasks.filterNot { it.done }.filter(matches))
    val done = sorted(store.tasks.filter { it.done }.filter(matches))

    fun toggle(task: Task) {
        val was = task.done
        if (!store.toggleTask(task.id)) {
            denied = true
            SoundFx.play(SoundFx.Fx.ERROR)
        } else if (!was) {
            SoundFx.play(SoundFx.Fx.SUCCESS)
        } else {
            SoundFx.play(SoundFx.Fx.TAP)
        }
    }

    fun remove(task: Task) {
        store.deleteTask(task.id)
        SoundFx.play(SoundFx.Fx.DELETE)
        scope.launch {
            snack.currentSnackbarData?.dismiss()
            val result = snack.showSnackbar(deletedLabel, actionLabel = undoLabel, duration = SnackbarDuration.Short)
            if (result == SnackbarResult.ActionPerformed) store.restoreTask(task)
        }
    }

    val content: @Composable (PaddingValues) -> Unit = { padding ->
      Box(Modifier.fillMaxSize()) {
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = if (embedded) 96.dp else 24.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(
                                    stringResource(R.string.task_summary, open.size, done.size),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    stringResource(R.string.task_energy_cost, store.config.energyCost),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(
                                "${if (store.tasks.isEmpty()) 0 else (done.size * 100 / (open.size + done.size).coerceAtLeast(1))}%",
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        LinearProgressIndicator(
                            progress = { if (store.tasks.isEmpty()) 0f else done.size.toFloat() / (open.size + done.size).coerceAtLeast(1) },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
            if (selectMode) {
                item {
                    Card(Modifier.fillMaxWidth()) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                stringResource(R.string.tasks_select_count, selected.size),
                                style = MaterialTheme.typography.titleSmall,
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(onClick = { selected = store.tasks.map { it.id }.toSet() }) {
                                Text(stringResource(R.string.tasks_select_all))
                            }
                            TextButton(enabled = selected.isNotEmpty(), onClick = {
                                var failed = false
                                selected.forEach { id ->
                                    val t = store.tasks.firstOrNull { it.id == id } ?: return@forEach
                                    if (!t.done && !store.toggleTask(id)) failed = true
                                }
                                if (failed) denied = true
                                selected = emptySet()
                                selectMode = false
                                SoundFx.play(SoundFx.Fx.SUCCESS)
                            }) { Text(stringResource(R.string.tasks_bulk_done)) }
                            IconButton(enabled = selected.isNotEmpty(), onClick = {
                                store.deleteTasks(selected)
                                selected = emptySet()
                                selectMode = false
                                SoundFx.play(SoundFx.Fx.DELETE)
                            }) { Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.tasks_bulk_delete)) }
                            IconButton(onClick = { selectMode = false; selected = emptySet() }) {
                                Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.cancel))
                            }
                        }
                    }
                }
            } else {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        OutlinedTextField(
                            value = query,
                            onValueChange = { query = it },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(28.dp),
                            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                            trailingIcon = {
                                if (query.isNotEmpty()) {
                                    IconButton(onClick = { query = "" }) { Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.cancel)) }
                                }
                            },
                            placeholder = { Text(stringResource(R.string.search_hint)) }
                        )
                        IconButton(onClick = { filterOpen = true }) {
                            Icon(Icons.Filled.DateRange, contentDescription = stringResource(R.string.tasks_filter_title))
                        }
                        IconButton(onClick = { menuOpen = true }) {
                            Icon(Icons.Filled.MoreVert, contentDescription = stringResource(R.string.tasks_pro))
                        }
                        Box {
                            DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_all)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.ALL_TASKS })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_calendar)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.CALENDAR })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_habits)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.HABITS })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_pomodoro)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.POMODORO })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_matrix)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.MATRIX })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_select)) },
                                    onClick = { menuOpen = false; selectMode = true; selected = emptySet() })
                                DropdownMenuItem(
                                    text = { Text(stringResource(R.string.tasks_menu_settings)) },
                                    onClick = { menuOpen = false; overlay = TaskOverlay.SETTINGS })
                            }
                        }
                    }
                }
            }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(
                        listOfNotNull(
                            TaskFilter.ALL to R.string.task_filter_all,
                            TaskFilter.TODAY to R.string.task_filter_today,
                            TaskFilter.UPCOMING to R.string.task_filter_upcoming,
                            TaskFilter.OVERDUE to R.string.task_filter_overdue,
                            if (store.taskShowDone) TaskFilter.DONE to R.string.task_filter_done else null
                        ), key = { it.first.name }
                    ) { pair ->
                        V3Chip(
                            label = stringResource(pair.second),
                            selected = filter == pair.first,
                            onClick = {
                                filter = pair.first
                                if (selectMode && pair.first != TaskFilter.ALL) { /* keep selection */ }
                            }
                        )
                    }
                }
            }
            if (catFilter != null || dateMode != "all") {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (catFilter != null) {
                            V3Chip(label = catFilter!!, selected = true, onClick = { catFilter = null })
                        }
                        if (dateMode != "all") {
                            val dateLabel = when (dateMode) {
                                "today" -> stringResource(R.string.taskspro_today)
                                "yesterday" -> stringResource(R.string.tasks_date_yesterday)
                                "week" -> stringResource(R.string.tasks_date_week)
                                else -> stringResource(R.string.tasks_date_custom)
                            }
                            V3Chip(label = dateLabel, selected = true, onClick = { dateMode = "all"; customFrom = null; customTo = null })
                        }
                    }
                }
            }
            if (store.tasks.isEmpty()) {
                item {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Image(
                            painter = painterResource(R.drawable.empty_tasks),
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxWidth().height(190.dp).clip(RoundedCornerShape(24.dp))
                        )
                        Text(
                            stringResource(R.string.task_none),
                            style = MaterialTheme.typography.bodyLarge,
                            modifier = Modifier.padding(vertical = 8.dp)
                        )
                    }
                }
            }
            val showDone = filter == TaskFilter.DONE && store.taskShowDone
            if (showDone) {
                if (done.isEmpty()) {
                    item { InfoCard(text = stringResource(R.string.task_none)) }
                } else {
                    item(key = "done-group") {
                        V3Group {
                            done.sortedByDescending { it.createdAt }.forEachIndexed { index, task ->
                                if (index > 0) {
                                    HorizontalDivider(
                                        modifier = Modifier.padding(horizontal = 16.dp),
                                        color = MaterialTheme.colorScheme.outlineVariant
                                    )
                                }
                                TaskRow(
                                    task, Modifier,
                                    selectMode = selectMode,
                                    selected = task.id in selected,
                                    onSelectToggle = { selected = if (task.id in selected) selected - task.id else selected + task.id },
                                    onToggle = { toggle(task) },
                                    onDelete = { remove(task) }
                                )
                            }
                        }
                    }
                }
            } else {
                val visible = when (filter) {
                    TaskFilter.TODAY -> open.filter { dayOf(it.dueAt) == today }
                    TaskFilter.UPCOMING -> open.filter { dayOf(it.dueAt)?.isAfter(today) == true }
                    TaskFilter.OVERDUE -> open.filter { dayOf(it.dueAt)?.isBefore(today) == true }
                    else -> open
                }
                val buckets = listOf(
                    R.string.taskspro_overdue to visible.filter { dayOf(it.dueAt)?.isBefore(today) == true },
                    R.string.taskspro_today to visible.filter { dayOf(it.dueAt) == today },
                    R.string.taskspro_tomorrow to visible.filter { dayOf(it.dueAt) == today.plusDays(1) },
                    R.string.task_upcoming to visible.filter { dayOf(it.dueAt)?.isAfter(today.plusDays(1)) == true },
                    R.string.taskspro_no_due to visible.filter { it.dueAt <= 0L }
                )
                if (visible.isEmpty() && store.tasks.isNotEmpty()) {
                    item { InfoCard(text = stringResource(R.string.task_no_matches)) }
                }
                buckets.forEach { bucket ->
                    if (bucket.second.isNotEmpty()) {
                        item(key = "head-${bucket.first}-${filter.name}") {
                            V3SectionHeader(title = stringResource(bucket.first))
                        }
                        item(key = "group-${bucket.first}-${filter.name}") {
                            V3Group {
                                bucket.second.forEachIndexed { index, task ->
                                    if (index > 0) {
                                        HorizontalDivider(
                                            modifier = Modifier.padding(horizontal = 16.dp),
                                            color = MaterialTheme.colorScheme.outlineVariant
                                        )
                                    }
                                    TaskRow(
                                        task, Modifier,
                                        selectMode = selectMode,
                                        selected = task.id in selected,
                                        onSelectToggle = { selected = if (task.id in selected) selected - task.id else selected + task.id },
                                        onToggle = { toggle(task) },
                                        onDelete = { remove(task) }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        if (embedded) {
            SnackbarHost(snack, Modifier.align(Alignment.BottomCenter).padding(bottom = 88.dp))
        }
      }
    }
    if (embedded) {
        content(PaddingValues(0.dp))
    } else {
        ScreenScaffold(
            title = stringResource(R.string.feature_tasks),
            onBack = onBack,
            snackbarHost = snack,
            actions = {
                IconButton(onClick = { adding = true }) {
                    Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.add))
                }
            },
            content = content
        )
    }

    if (adding) {
        TaskDialog(
            onDismiss = { adding = false },
            onAdd = { title, note, priority, dueAt, repeat, list ->
                store.addTask(title, note, priority, dueAt, repeat, list)
            }
        )
    }

    if (denied) {
        AlertDialog(
            onDismissRequest = { denied = false },
            title = { Text(stringResource(R.string.energy_title)) },
            text = { Text(stringResource(R.string.not_enough_energy)) },
            confirmButton = {
                TextButton(onClick = { store.rest(); denied = false }) { Text(stringResource(R.string.home_rest, store.config.restGain)) }
            },
            dismissButton = { TextButton(onClick = { denied = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    if (filterOpen) {
        FilterDialog(
            catFilter = catFilter,
            dateMode = dateMode,
            customFrom = customFrom,
            customTo = customTo,
            categories = store.tasks.map { it.list }.filter { it.isNotBlank() }.distinct().sorted(),
            onCat = { catFilter = it },
            onDateMode = { dateMode = it },
            onFrom = { customFrom = it },
            onTo = { customTo = it },
            onDismiss = { filterOpen = false }
        )
    }

    when (overlay) {
        TaskOverlay.ALL_TASKS -> AllTasksDialog(
            onToggle = { toggle(it) },
            onDelete = { remove(it) },
            onDismiss = { overlay = null }
        )
        TaskOverlay.CALENDAR -> CalendarDialog(onToggle = { toggle(it) }, onDismiss = { overlay = null })
        TaskOverlay.HABITS -> HabitsDialog(onDismiss = { overlay = null })
        TaskOverlay.POMODORO -> PomodoroDialog(
            workMinutes = workMinutes, breakMinutes = breakMinutes, seconds = pomoSeconds,
            running = pomoRunning, working = pomoWorking, rounds = pomoRounds, deadline = pomoDeadline,
            onWork = { workMinutes = it }, onBreak = { breakMinutes = it },
            onSeconds = { pomoSeconds = it }, onRunning = { pomoRunning = it },
            onWorking = { pomoWorking = it }, onDeadline = { pomoDeadline = it },
            onDismiss = { overlay = null }
        )
        TaskOverlay.MATRIX -> MatrixDialog(onToggle = { toggle(it) }, onDismiss = { overlay = null })
        TaskOverlay.SETTINGS -> SettingsDialog(
            showDone = store.taskShowDone,
            sort = store.taskSort,
            onShowDone = { store.updateTaskShowDone(it) },
            onSort = { store.updateTaskSort(it) },
            onClearDone = {
                store.clearDoneTasks()
                SoundFx.play(SoundFx.Fx.DELETE)
                scope.launch { snack.showSnackbar(clearedLabel, duration = SnackbarDuration.Short) }
            },
            onDismiss = { overlay = null }
        )
        null -> Unit
    }
}

@Composable
private fun TaskRow(
    task: Task,
    modifier: Modifier = Modifier,
    selectMode: Boolean,
    selected: Boolean,
    onSelectToggle: () -> Unit,
    onToggle: () -> Unit,
    onDelete: () -> Unit
) {
    if (selectMode) {
        Row(
            modifier
                .fillMaxWidth()
                .heightIn(min = 64.dp)
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
                .clickable(role = Role.Checkbox, onClick = onSelectToggle)
                .padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Checkbox(checked = selected, onCheckedChange = { onSelectToggle() })
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(
                    task.title,
                    style = MaterialTheme.typography.bodyLarge,
                    fontWeight = FontWeight.Medium,
                    textDecoration = if (task.done) TextDecoration.LineThrough else null
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(priorityLabel(task.priority), style = MaterialTheme.typography.labelSmall, color = priorityColor(task.priority))
                    if (task.dueAt > 0L) Text(dueLabel(task.dueAt), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (task.list.isNotBlank()) Text("#" + task.list, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    } else {
        SwipeActionRow(modifier = modifier, onSwipeStart = onToggle, onSwipeEnd = onDelete) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .heightIn(min = 64.dp)
                    .background(MaterialTheme.colorScheme.surfaceContainerLow)
                    .clickable(role = Role.Button, onClick = onToggle)
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                V3CheckCircle(task.done)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(
                        task.title,
                        style = MaterialTheme.typography.bodyLarge,
                        fontWeight = FontWeight.Medium,
                        textDecoration = if (task.done) TextDecoration.LineThrough else null
                    )
                    if (task.note.isNotBlank()) {
                        Text(task.note, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(priorityLabel(task.priority), style = MaterialTheme.typography.labelSmall, color = priorityColor(task.priority))
                        if (task.dueAt > 0L) Text(dueLabel(task.dueAt), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        if (task.repeat.isNotBlank()) Text(task.repeat, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary)
                        if (task.list.isNotBlank()) Text("#" + task.list, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                IconButton(onClick = onDelete) {
                    Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
                }
            }
        }
    }
}

@Composable
private fun TaskDialog(
    onDismiss: () -> Unit,
    onAdd: (String, String, Priority, Long, String, String) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }
    var list by remember { mutableStateOf("") }
    var priority by remember { mutableStateOf(Priority.NORMAL) }
    var due by remember { mutableStateOf<LocalDate?>(null) }

    FormDialog(
        title = stringResource(R.string.task_new),
        confirm = stringResource(R.string.add),
        onDismiss = onDismiss,
        onConfirm = {
            val dueAt = due?.atStartOfDay(ZoneId.systemDefault())?.toInstant()?.toEpochMilli() ?: 0L
            onAdd(title, note, priority, dueAt, "", list)
            onDismiss()
        },
        valid = title.isNotBlank()
    ) {
        OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(stringResource(R.string.task_title)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text(stringResource(R.string.task_note)) }, maxLines = 3, modifier = Modifier.fillMaxWidth())
        Text(stringResource(R.string.tasks_cat), style = MaterialTheme.typography.labelLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(
                stringResource(R.string.tasks_cat_personal),
                stringResource(R.string.tasks_cat_work),
                stringResource(R.string.tasks_cat_education)
            ).forEach { cat ->
                FilterChip(selected = list == cat, onClick = { list = if (list == cat) "" else cat }, label = { Text(cat) })
            }
        }
        OutlinedTextField(value = list, onValueChange = { list = it }, label = { Text(stringResource(R.string.taskspro_list)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
        Text(stringResource(R.string.taskspro_due), style = MaterialTheme.typography.labelLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = due == LocalDate.now(), onClick = { due = LocalDate.now() }, label = { Text(stringResource(R.string.taskspro_today)) })
            FilterChip(selected = due == LocalDate.now().plusDays(1), onClick = { due = LocalDate.now().plusDays(1) }, label = { Text(stringResource(R.string.taskspro_tomorrow)) })
            FilterChip(selected = due == null, onClick = { due = null }, label = { Text(stringResource(R.string.taskspro_no_due)) })
        }
        Text(stringResource(R.string.task_priority), style = MaterialTheme.typography.labelLarge)
        Priority.entries.forEach { option ->
            Row(Modifier.fillMaxWidth().clickable { priority = option }, verticalAlignment = Alignment.CenterVertically) {
                RadioButton(selected = priority == option, onClick = { priority = option })
                Text(priorityLabel(option))
            }
        }
    }
}

@Composable
private fun FilterDialog(
    catFilter: String?,
    dateMode: String,
    customFrom: LocalDate?,
    customTo: LocalDate?,
    categories: List<String>,
    onCat: (String?) -> Unit,
    onDateMode: (String) -> Unit,
    onFrom: (LocalDate?) -> Unit,
    onTo: (LocalDate?) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.tasks_filter_title)) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.tasks_cat), style = MaterialTheme.typography.labelLarge)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf(null) + categories) { cat ->
                        FilterChip(
                            selected = catFilter == cat,
                            onClick = { onCat(cat) },
                            label = { Text(cat ?: stringResource(R.string.tasks_cat_all)) }
                        )
                    }
                }
                Text(stringResource(R.string.tasks_date), style = MaterialTheme.typography.labelLarge)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(dateModes) { mode ->
                        val label = when (mode) {
                            "all" -> stringResource(R.string.accounts_all)
                            "today" -> stringResource(R.string.taskspro_today)
                            "yesterday" -> stringResource(R.string.tasks_date_yesterday)
                            "week" -> stringResource(R.string.tasks_date_week)
                            else -> stringResource(R.string.tasks_date_custom)
                        }
                        FilterChip(selected = dateMode == mode, onClick = { onDateMode(mode) }, label = { Text(label) })
                    }
                }
                if (dateMode == "custom") {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = {
                            val base = customFrom ?: LocalDate.now()
                            DatePickerDialog(context, { _, y, m, d -> onFrom(LocalDate.of(y, m + 1, d)) }, base.year, base.monthValue - 1, base.dayOfMonth).show()
                        }, modifier = Modifier.weight(1f)) {
                            Text(customFrom?.toString() ?: stringResource(R.string.tasks_custom_from))
                        }
                        OutlinedButton(onClick = {
                            val base = customTo ?: LocalDate.now()
                            DatePickerDialog(context, { _, y, m, d -> onTo(LocalDate.of(y, m + 1, d)) }, base.year, base.monthValue - 1, base.dayOfMonth).show()
                        }, modifier = Modifier.weight(1f)) {
                            Text(customTo?.toString() ?: stringResource(R.string.tasks_custom_to))
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.tasks_apply)) }
        },
        dismissButton = {
            TextButton(onClick = {
                onCat(null); onDateMode("all"); onFrom(null); onTo(null)
            }) { Text(stringResource(R.string.setup_dismiss)) }
        }
    )
}

@Composable
private fun SettingsDialog(
    showDone: Boolean,
    sort: String,
    onShowDone: (Boolean) -> Unit,
    onSort: (String) -> Unit,
    onClearDone: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.tasks_settings)) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                V3SwitchRow(
                    title = stringResource(R.string.tasks_setting_show_done),
                    subtitle = "",
                    checked = showDone,
                    onChange = onShowDone
                )
                Text(stringResource(R.string.tasks_setting_sort), style = MaterialTheme.typography.labelLarge)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(
                        "due" to stringResource(R.string.tasks_sort_due),
                        "priority" to stringResource(R.string.tasks_sort_priority),
                        "created" to stringResource(R.string.tasks_sort_created)
                    ).forEach { (key, label) ->
                        FilterChip(selected = sort == key, onClick = { onSort(key) }, label = { Text(label) })
                    }
                }
                HorizontalDivider()
                TextButton(onClick = {
                    onClearDone()
                    onDismiss()
                }) { Text(stringResource(R.string.tasks_clear_done)) }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        }
    )
}

@Composable
private fun AllTasksDialog(onToggle: (Task) -> Unit, onDelete: (Task) -> Unit, onDismiss: () -> Unit) {
    val store = LocalStore.current
    FullscreenDialog(title = stringResource(R.string.tasks_menu_all), onDismiss = onDismiss) {
        LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp), contentPadding = PaddingValues(bottom = 16.dp)) {
            if (store.tasks.isEmpty()) item { InfoCard(text = stringResource(R.string.taskspro_empty)) }
            items(store.tasks.sortedByDescending { it.createdAt }, key = { it.id }) { task ->
                Card(Modifier.fillMaxWidth()) {
                    Row(Modifier.padding(horizontal = 12.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = task.done, onCheckedChange = { onToggle(task) })
                        Column(Modifier.weight(1f)) {
                            Text(
                                task.title,
                                textDecoration = if (task.done) TextDecoration.LineThrough else null,
                                style = MaterialTheme.typography.bodyLarge
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                if (task.dueAt > 0L) Text(dueLabel(task.dueAt), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                if (task.list.isNotBlank()) Text("#" + task.list, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                        IconButton(onClick = { onDelete(task) }) {
                            Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CalendarDialog(onToggle: (Task) -> Unit, onDismiss: () -> Unit) {
    val store = LocalStore.current
    val today = LocalDate.now()
    var monthStart by remember { mutableStateOf(today.withDayOfMonth(1)) }
    var selectedDay by remember { mutableStateOf(today) }
    FullscreenDialog(title = stringResource(R.string.tasks_menu_calendar), onDismiss = onDismiss) {
        Column(Modifier.verticalScroll(rememberScrollState())) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = { monthStart = monthStart.minusMonths(1) }) {
                    Text(stringResource(R.string.tasks_cal_prev))
                }
                Text(
                    "${monthStart.year}-${monthStart.monthValue.toString().padStart(2, '0')}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f)
                )
                TextButton(onClick = { monthStart = monthStart.plusMonths(1) }) {
                    Text(stringResource(R.string.tasks_cal_next))
                }
            }
            val weekHeader = when (store.weekStart) {
                "sat" -> listOf("س", "ح", "ن", "ث", "ر", "خ", "ج")
                "mon" -> listOf("ن", "ث", "ر", "خ", "ج", "س", "ح")
                else -> listOf("ح", "ن", "ث", "ر", "خ", "ج", "س")
            }
            Row(Modifier.fillMaxWidth()) {
                weekHeader.forEach { d ->
                    Text(d, Modifier.weight(1f), style = MaterialTheme.typography.labelSmall, textAlign = TextAlign.Center)
                }
            }
            val daysInMonth = monthStart.lengthOfMonth()
            val offset = when (store.weekStart) {
                "sat" -> (monthStart.dayOfWeek.value + 1) % 7
                "mon" -> (monthStart.dayOfWeek.value - 1)
                else -> (monthStart.dayOfWeek.value % 7)
            }
            val cells = offset + daysInMonth
            val rows = (cells + 6) / 7
            for (r in 0 until rows) {
                Row(Modifier.fillMaxWidth()) {
                    for (c in 0 until 7) {
                        val dayNum = r * 7 + c - offset + 1
                        Box(
                            Modifier
                                .weight(1f)
                                .height(52.dp)
                                .padding(2.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(
                                    if (dayNum in 1..daysInMonth && monthStart.plusDays((dayNum - 1).toLong()) == selectedDay)
                                        MaterialTheme.colorScheme.primaryContainer
                                    else MaterialTheme.colorScheme.surfaceContainerLow
                                )
                                .clickable(enabled = dayNum in 1..daysInMonth) {
                                    selectedDay = monthStart.plusDays((dayNum - 1).toLong())
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            if (dayNum in 1..daysInMonth) {
                                val day = monthStart.plusDays((dayNum - 1).toLong())
                                val dueCount = store.tasks.count { !it.done && dayOf(it.dueAt) == day }
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        dayNum.toString(),
                                        style = MaterialTheme.typography.bodyMedium,
                                        fontWeight = if (day == today) FontWeight.Bold else FontWeight.Normal
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                        repeat(dueCount.coerceAtMost(2)) {
                                            Box(Modifier.size(5.dp).clip(RoundedCornerShape(3.dp)).background(MaterialTheme.colorScheme.primary))
                                        }
                                        if (store.tasks.any { !it.done && dayOf(it.dueAt) == day && it.dueAt < System.currentTimeMillis() }) {
                                            Box(Modifier.size(5.dp).clip(RoundedCornerShape(3.dp)).background(MaterialTheme.colorScheme.error))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            HorizontalDivider(Modifier.padding(vertical = 8.dp))
            Text(selectedDay.toString(), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            val dayTasks = store.tasks.filter { dayOf(it.dueAt) == selectedDay || (selectedDay == today && it.dueAt <= 0L && !it.done) }
            if (dayTasks.isEmpty()) {
                InfoCard(text = stringResource(R.string.taskspro_empty))
            } else {
                dayTasks.forEach { task ->
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = task.done, onCheckedChange = { onToggle(task) })
                        Column(Modifier.weight(1f)) {
                            Text(task.title, textDecoration = if (task.done) TextDecoration.LineThrough else null)
                            if (task.list.isNotBlank()) Text("#" + task.list, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun HabitsDialog(onDismiss: () -> Unit) {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    var title by remember { mutableStateOf("") }
    FullscreenDialog(title = stringResource(R.string.tasks_menu_habits), onDismiss = onDismiss) {
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.taskspro_habits), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.taskspro_habit_add)) }
            }
            if (store.habits.isEmpty()) InfoCard(text = stringResource(R.string.taskspro_empty))
            store.habits.forEach { habit ->
                HabitCard(habit = habit, onCheck = { store.checkHabit(habit.id) }, onDelete = { store.deleteHabit(habit.id) })
            }
        }
    }
    if (adding) {
        AlertDialog(
            onDismissRequest = { adding = false },
            title = { Text(stringResource(R.string.taskspro_habit_add)) },
            text = { OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(stringResource(R.string.moneypro_title)) }, singleLine = true) },
            confirmButton = {
                TextButton(enabled = title.isNotBlank(), onClick = {
                    store.addHabit(title)
                    title = ""
                    adding = false
                }) { Text(stringResource(R.string.save)) }
            },
            dismissButton = { TextButton(onClick = { adding = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }
}

@Composable
private fun HabitCard(habit: Habit, onCheck: () -> Unit, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(habit.title, fontWeight = FontWeight.Bold)
            Text(stringResource(R.string.taskspro_habit_streak, habit.streak))
            Text(stringResource(R.string.taskspro_habit_best, habit.best), style = MaterialTheme.typography.bodySmall)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                val checkedToday = habit.lastDay == LocalDate.now().toString()
                TextButton(onClick = onCheck, enabled = !checkedToday) { Text(stringResource(if (checkedToday) R.string.taskspro_habit_checked else R.string.taskspro_habit_check)) }
                TextButton(onClick = onDelete) { Text(stringResource(R.string.delete)) }
            }
        }
    }
}

@Composable
private fun PomodoroDialog(
    workMinutes: Int,
    breakMinutes: Int,
    seconds: Int,
    running: Boolean,
    working: Boolean,
    rounds: Int,
    deadline: Long,
    onWork: (Int) -> Unit,
    onBreak: (Int) -> Unit,
    onSeconds: (Int) -> Unit,
    onRunning: (Boolean) -> Unit,
    onWorking: (Boolean) -> Unit,
    onDeadline: (Long) -> Unit,
    onDismiss: () -> Unit
) {
    FullscreenDialog(title = stringResource(R.string.tasks_menu_pomodoro), onDismiss = onDismiss) {
        Column(
            Modifier.fillMaxSize(),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            CircularProgressIndicator(
                progress = { (seconds.toFloat() / ((if (working) workMinutes else breakMinutes) * 60).coerceAtLeast(1)).coerceIn(0f, 1f) },
                modifier = Modifier.padding(24.dp)
            )
            Text(formatTime(seconds), style = MaterialTheme.typography.displayMedium)
            Text(if (working) stringResource(R.string.taskspro_work_time, workMinutes) else stringResource(R.string.taskspro_break_time, breakMinutes))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = {
                    if (running) {
                        onSeconds(((deadline - SystemClock.elapsedRealtime() + 999L) / 1000L).toInt().coerceAtLeast(0))
                        onRunning(false)
                    } else {
                        if (seconds <= 0) onSeconds((if (working) workMinutes else breakMinutes) * 60)
                        onDeadline(SystemClock.elapsedRealtime() + seconds * 1000L)
                        onRunning(true)
                    }
                }) { Text(stringResource(if (running) R.string.taskspro_pause else R.string.taskspro_start)) }
                OutlinedButton(onClick = {
                    onRunning(false)
                    onWorking(true)
                    onSeconds(workMinutes * 60)
                    onDeadline(0L)
                }) { Text(stringResource(R.string.taskspro_reset)) }
            }
            Text(stringResource(R.string.taskspro_rounds, rounds))
            Text(stringResource(R.string.taskspro_work_time, workMinutes), style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(enabled = !running && workMinutes > 5, onClick = {
                    onWork((workMinutes - 5).coerceAtLeast(5))
                    if (working) onSeconds((workMinutes - 5).coerceAtLeast(5) * 60)
                }) { Text(stringResource(R.string.taskspro_less_five)) }
                OutlinedButton(enabled = !running && workMinutes < 90, onClick = {
                    onWork((workMinutes + 5).coerceAtMost(90))
                    if (working) onSeconds((workMinutes + 5).coerceAtMost(90) * 60)
                }) { Text(stringResource(R.string.taskspro_more_five)) }
            }
            Text(stringResource(R.string.taskspro_break_time, breakMinutes), style = MaterialTheme.typography.labelLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(enabled = !running && breakMinutes > 1, onClick = {
                    onBreak(breakMinutes - 1)
                    if (!working) onSeconds((breakMinutes - 1) * 60)
                }) { Text(stringResource(R.string.taskspro_less_one)) }
                OutlinedButton(enabled = !running && breakMinutes < 30, onClick = {
                    onBreak(breakMinutes + 1)
                    if (!working) onSeconds((breakMinutes + 1) * 60)
                }) { Text(stringResource(R.string.taskspro_more_one)) }
            }
            Text(stringResource(R.string.taskspro_timer_hint), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun MatrixDialog(onToggle: (Task) -> Unit, onDismiss: () -> Unit) {
    val store = LocalStore.current
    val open = store.tasks.filterNot { it.done }
    val quadrants = listOf(
        R.string.taskspro_quadrant_urgent to open.filter { isUrgent(it) && it.priority == Priority.HIGH },
        R.string.taskspro_quadrant_plan to open.filter { !isUrgent(it) && it.priority == Priority.HIGH },
        R.string.taskspro_quadrant_delegate to open.filter { isUrgent(it) && it.priority != Priority.HIGH },
        R.string.taskspro_quadrant_later to open.filter { !isUrgent(it) && it.priority != Priority.HIGH }
    )
    FullscreenDialog(title = stringResource(R.string.tasks_menu_matrix), onDismiss = onDismiss) {
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(bottom = 16.dp)) {
            items(quadrants) { item ->
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(stringResource(item.first), fontWeight = FontWeight.Bold)
                        if (item.second.isEmpty()) Text(stringResource(R.string.taskspro_empty), style = MaterialTheme.typography.bodySmall)
                        item.second.forEach { task ->
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(checked = false, onCheckedChange = { onToggle(task) })
                                Text(task.title, modifier = Modifier.weight(1f))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun FullscreenDialog(title: String, onDismiss: () -> Unit, content: @Composable () -> Unit) {
    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            Modifier
                .fillMaxSize()
                .padding(12.dp),
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surfaceContainerHigh
        ) {
            Column(Modifier.padding(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.cancel))
                    }
                }
                Box(Modifier.weight(1f)) {
                    content()
                }
            }
        }
    }
}

@Composable
private fun priorityLabel(priority: Priority): String = when (priority) {
    Priority.LOW -> stringResource(R.string.priority_low)
    Priority.NORMAL -> stringResource(R.string.priority_normal)
    Priority.HIGH -> stringResource(R.string.priority_high)
}

@Composable
private fun priorityColor(priority: Priority) = when (priority) {
    Priority.LOW -> MaterialTheme.colorScheme.onSurfaceVariant
    Priority.NORMAL -> MaterialTheme.colorScheme.primary
    Priority.HIGH -> MaterialTheme.colorScheme.error
}

@Composable
private fun dueLabel(at: Long): String {
    val day = dayOf(at) ?: return ""
    val today = LocalDate.now()
    return when (day) {
        today -> stringResource(R.string.taskspro_today)
        today.plusDays(1) -> stringResource(R.string.taskspro_tomorrow)
        else -> day.toString()
    }
}

private fun dayOf(at: Long): LocalDate? =
    if (at <= 0L) null else Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate()

private fun isUrgent(task: Task): Boolean {
    if (task.dueAt <= 0L) return false
    return task.dueAt <= System.currentTimeMillis() + 2L * 86_400_000L
}

private fun formatTime(seconds: Int): String {
    val safe = seconds.coerceAtLeast(0)
    return "%02d:%02d".format(safe / 60, safe % 60)
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
