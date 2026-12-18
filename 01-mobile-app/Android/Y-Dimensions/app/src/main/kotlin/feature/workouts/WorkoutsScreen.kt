package feature.workouts

import core.design.EmptyIllustration
import core.design.rememberUndoHost
import core.design.SwipeActionRow
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.FormDialog
import core.design.ScreenScaffold
import data.local.LocalStore
import domain.model.Workout
import domain.model.workoutKeys
import java.time.Instant
import java.time.ZoneId

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WorkoutsScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    var openPlan by remember { mutableStateOf<WorkoutPlan?>(null) }
    var library by remember { mutableStateOf(false) }
    var tab by remember { mutableStateOf(0) }
    var showIntake by remember { mutableStateOf(store.workoutGoal.isBlank()) }
    val ctx = LocalContext.current

    if (library) {
        BackHandler { library = false }
        ExerciseLibraryScreen(onBack = { library = false })
        return
    }

    val logs = store.workouts.sortedByDescending { it.at }
    val total = store.workouts.sumOf { it.minutes }

    ScreenScaffold(
        title = stringResource(R.string.feature_workouts),
        onBack = onBack,
        actions = {
            IconButton(onClick = { adding = true }) {
                Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.add))
            }
        }
    ) { padding ->
        val undo = rememberUndoHost()
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(selected = tab == 0, onClick = { tab = 0 }, label = { Text(stringResource(R.string.workout_tab_today)) })
                    FilterChip(selected = tab == 1, onClick = { tab = 1 }, label = { Text(stringResource(R.string.workout_tab_plan)) })
                }
            }
            if (tab == 0) item {
                val resting = store.workoutRestUntil > System.currentTimeMillis()
                val dayPlan = planForDay(java.time.LocalDate.now().dayOfYear, store.workoutGoal, store.workoutGender)
                val meta = workoutPlanMeta[dayPlan.id]
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.workout_today_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        if (resting) {
                            Text(stringResource(R.string.workout_rest_phase), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.error)
                        } else {
                            Text(dayPlan.title, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                            Text(dayPlan.summary, style = MaterialTheme.typography.bodySmall)
                            if (meta != null) {
                                Text(stringResource(R.string.workout_benefits) + ": " + meta.benefits.joinToString("، "), style = MaterialTheme.typography.bodySmall)
                                Text(stringResource(R.string.workout_muscles) + ": " + meta.muscles.joinToString("، "), style = MaterialTheme.typography.bodySmall)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                TextButton(onClick = { openPlan = dayPlan }) { Text(stringResource(R.string.workout_open_plan)) }
                                TextButton(onClick = {
                                    store.markWorkoutDone()
                                    store.addWorkout(dayPlan.kind, dayPlan.minutes)
                                }) { Text(stringResource(R.string.workout_done_btn)) }
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(15, 30, 45, 60).forEach { m ->
                                FilterChip(
                                    selected = store.workoutFreeMin == m,
                                    onClick = { store.saveWorkoutIntake(store.workoutGoal, store.workoutGender, m, store.workoutReminderHour) },
                                    label = { Text("$m " + stringResource(R.string.workout_min)) }
                                )
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(stringResource(R.string.workout_reminder_at, store.workoutReminderHour), style = MaterialTheme.typography.bodySmall)
                            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                TextButton(onClick = { store.updateWorkoutReminderHour(((store.workoutReminderHour + 23) % 24)) }) { Text("−") }
                                TextButton(onClick = { store.updateWorkoutReminderHour(((store.workoutReminderHour + 1) % 24)) }) { Text("+") }
                            }
                        }
                    }
                }
            }
            if (tab == 1) item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.workout_plan30_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            TextButton(onClick = {
                                val md = workoutPlanMarkdown(planForDay(java.time.LocalDate.now().dayOfYear, store.workoutGoal, store.workoutGender))
                                val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(android.content.Intent.EXTRA_TEXT, md)
                                }
                                ctx.startActivity(android.content.Intent.createChooser(send, "Y-Dimension"))
                            }) { Text(stringResource(R.string.workout_export_md)) }
                            TextButton(onClick = {
                                val prompt = aiReviewPrompt(planForDay(java.time.LocalDate.now().dayOfYear, store.workoutGoal, store.workoutGender))
                                val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(android.content.Intent.EXTRA_TEXT, prompt)
                                }
                                ctx.startActivity(android.content.Intent.createChooser(send, "Y-Dimension"))
                            }) { Text(stringResource(R.string.workout_ai_review)) }
                        }
                        (1..30).forEach { d ->
                            val p = planForDay(java.time.LocalDate.now().dayOfYear + d, store.workoutGoal, store.workoutGender)
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(stringResource(R.string.workout_day_n, d), style = MaterialTheme.typography.bodySmall)
                                Text(p.title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
            if (tab == 0) item {
                Card(Modifier.fillMaxWidth()) {
                    Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(32.dp)) {
                        Column {
                            Text(
                                stringResource(R.string.workout_total),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(stringResource(R.string.workout_minutes_value, total), style = MaterialTheme.typography.headlineSmall)
                        }
                        Column {
                            Text(
                                stringResource(R.string.workout_count),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(store.workouts.size.toString(), style = MaterialTheme.typography.headlineSmall)
                        }
                    }
                }
            }
            item(key = "library-entry") {
                Card(onClick = { library = true }, modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("مكتبة التمارين", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "أكثر من 870 تمريناً بالصور والشرح، مع بحث وفلترة بالعضلة والأداة والمستوى.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
            workoutPlansSection { openPlan = it }
            if (logs.isEmpty()) {
                item {
                    EmptyIllustration(R.drawable.empty_workouts, stringResource(R.string.workout_none))
                }
            }
            items(logs, key = { it.id }) { log ->
                val remove = { store.deleteWorkout(log.id); undo.deleted { store.restoreWorkout(log) } }
                SwipeActionRow(Modifier.animateItem(), onSwipeEnd = remove) { WorkoutRow(log = log, onDelete = remove) }
            }
        }
    }

    openPlan?.let { WorkoutPlanSheet(it, store) { openPlan = null } }

    if (showIntake) {
        var goal by remember { mutableStateOf("muscle") }
        var gender by remember { mutableStateOf("male") }
        var freeMin by remember { mutableStateOf(30) }
        var hour by remember { mutableStateOf(17) }
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { showIntake = false },
            title = { Text(stringResource(R.string.workout_intake_title)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.workout_intake_goal))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(selected = goal == "muscle", onClick = { goal = "muscle" }, label = { Text(stringResource(R.string.workout_goal_muscle)) })
                        FilterChip(selected = goal == "slim", onClick = { goal = "slim" }, label = { Text(stringResource(R.string.workout_goal_slim)) })
                        FilterChip(selected = goal == "pain", onClick = { goal = "pain" }, label = { Text(stringResource(R.string.workout_goal_pain)) })
                    }
                    Text(stringResource(R.string.workout_intake_gender))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(selected = gender == "male", onClick = { gender = "male" }, label = { Text(stringResource(R.string.workout_gender_male)) })
                        FilterChip(selected = gender == "female", onClick = { gender = "female" }, label = { Text(stringResource(R.string.workout_gender_female)) })
                    }
                    Text(stringResource(R.string.workout_intake_free))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(15, 30, 45, 60).forEach { m ->
                            FilterChip(selected = freeMin == m, onClick = { freeMin = m }, label = { Text("$m") })
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    store.saveWorkoutIntake(goal, gender, freeMin, hour)
                    showIntake = false
                }) { Text(stringResource(R.string.save)) }
            }
        )
    }

    if (adding) {
        WorkoutDialog(
            onDismiss = { adding = false },
            onAdd = { kind, minutes -> store.addWorkout(kind, minutes) }
        )
    }
}

@Composable
private fun WorkoutRow(log: Workout, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp, bottom = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(Modifier.weight(1f)) {
                Text(kindLabel(log.kind), style = MaterialTheme.typography.bodyLarge)
                Text(
                    dateText(log.at),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Text(
                stringResource(R.string.workout_minutes_value, log.minutes),
                style = MaterialTheme.typography.titleMedium
            )
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun WorkoutDialog(onDismiss: () -> Unit, onAdd: (String, Int) -> Unit) {
    var kind by remember { mutableStateOf(workoutKeys.first()) }
    var minutes by remember { mutableStateOf("30") }
    val parsed = minutes.toIntOrNull()

    FormDialog(
        title = stringResource(R.string.workout_new),
        confirm = stringResource(R.string.add),
        onDismiss = onDismiss,
        onConfirm = {
            parsed?.let { onAdd(kind, it) }
            onDismiss()
        },
        valid = parsed != null && parsed > 0
    ) {
        Text(stringResource(R.string.workout_kind), style = MaterialTheme.typography.labelLarge)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(workoutKeys, key = { it }) { key ->
                FilterChip(
                    selected = kind == key,
                    onClick = { kind = key },
                    label = { Text(kindLabel(key)) }
                )
            }
        }
        OutlinedTextField(
            value = minutes,
            onValueChange = { minutes = it },
            label = { Text(stringResource(R.string.workout_minutes)) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun kindLabel(key: String): String = when (key) {
    "strength" -> stringResource(R.string.workout_strength)
    "cardio" -> stringResource(R.string.workout_cardio)
    "stretch" -> stringResource(R.string.workout_stretch)
    else -> stringResource(R.string.workout_walk)
}

private fun dateText(at: Long): String =
    Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate().toString()
