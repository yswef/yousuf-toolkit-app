// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.water

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.ScreenScaffold
import core.design.V3SwitchRow
import data.local.LocalStore
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale

private val WaterDeep = Color(0xFF2563EB)
private val WaterLight = Color(0xFF38BDF8)

private fun ltr(ml: Int): String = String.format(Locale.US, "%.1f", ml / 1000.0)

private data class WaterContainer(val nameRes: Int, val ml: Int)

private val baseContainers = listOf(
    WaterContainer(R.string.water_container_cup, 250),
    WaterContainer(R.string.water_container_bottle, 500),
    WaterContainer(R.string.water_container_gallon, 1900)
)

/** شاشة الماء بالتر: حلقة عدّاد + حاويات (أساسية ومخصصة) + أسبوع + إعدادات (هدف آمن/تذكير متفاوت). */
@Composable
fun WaterScreen(onBack: () -> Unit) {
    core.design.CoachMarkOnce(
        key = "water",
        title = stringResource(R.string.coach_water_title),
        text = stringResource(R.string.coach_water_text)
    )

    val store = LocalStore.current
    val context = androidx.compose.ui.platform.LocalContext.current
    val todayMl = store.waterToday()
    val goalMl = store.waterGoalMl()
    val ratio = if (goalMl > 0) (todayMl.toFloat() / goalMl).coerceIn(0f, 1f) else 0f
    var settingsOpen by remember { mutableStateOf(false) }
    val customs = store.extras.filter { it.kind == "water_container" }

    ScreenScaffold(
        title = stringResource(R.string.feature_water),
        onBack = onBack,
        actions = {
            IconButton(onClick = { settingsOpen = true }) {
                Icon(Icons.Filled.Settings, contentDescription = stringResource(R.string.water_settings_title))
            }
        }
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(320.dp)
                        .clip(RoundedCornerShape(28.dp))
                        .background(Brush.linearGradient(listOf(WaterLight, WaterDeep)))
                ) {
                    Column(
                        Modifier.fillMaxSize().padding(20.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(
                            stringResource(R.string.water_today),
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 17.sp
                        )
                        Spacer(Modifier.height(12.dp))
                        Box(contentAlignment = Alignment.Center) {
                            Canvas(Modifier.size(170.dp)) {
                                val stroke = Stroke(width = 18.dp.toPx(), cap = StrokeCap.Round)
                                drawArc(
                                    color = Color.White.copy(alpha = 0.28f),
                                    startAngle = -90f, sweepAngle = 360f, useCenter = false,
                                    topLeft = Offset(stroke.width / 2, stroke.width / 2),
                                    size = Size(size.width - stroke.width, size.height - stroke.width),
                                    style = stroke
                                )
                                drawArc(
                                    color = Color.White,
                                    startAngle = -90f, sweepAngle = 360f * ratio, useCenter = false,
                                    topLeft = Offset(stroke.width / 2, stroke.width / 2),
                                    size = Size(size.width - stroke.width, size.height - stroke.width),
                                    style = stroke
                                )
                            }
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    "${ltr(todayMl)} / ${ltr(goalMl)}",
                                    color = Color.White, fontWeight = FontWeight.Black, fontSize = 30.sp
                                )
                                Text(stringResource(R.string.water_liters), color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp)
                            }
                        }
                        Spacer(Modifier.height(10.dp))
                        if (goalMl > 0 && todayMl >= goalMl) {
                            Text(
                                stringResource(R.string.water_goal_reached),
                                color = Color.White, fontWeight = FontWeight.Bold
                            )
                            Spacer(Modifier.height(6.dp))
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            OutlinedButton(
                                onClick = { store.addWater(-250); core.widget.WidgetUpdater.refreshAll(context) },
                                enabled = todayMl > 0,
                                shape = RoundedCornerShape(50),
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                            ) { Text(stringResource(R.string.water_remove)) }
                            Button(
                                onClick = { store.addWater(250); core.widget.WidgetUpdater.refreshAll(context) },
                                enabled = todayMl < 10000,
                                shape = RoundedCornerShape(50),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.White,
                                    contentColor = WaterDeep
                                )
                            ) { Text(stringResource(R.string.water_add), fontWeight = FontWeight.Black) }
                        }
                    }
                }
            }
            item {
                Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(22.dp)) {
                    Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            stringResource(R.string.water_containers),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Black
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(baseContainers) { c ->
                                Button(onClick = { store.addWater(c.ml); core.widget.WidgetUpdater.refreshAll(context) }, shape = RoundedCornerShape(50)) {
                                    Text("${stringResource(c.nameRes)} · ${c.ml}")
                                }
                            }
                            items(customs, key = { it.id }) { c ->
                                OutlinedButton(onClick = { store.addWater(c.amount.toInt()); core.widget.WidgetUpdater.refreshAll(context) }, shape = RoundedCornerShape(50)) {
                                    Text("${c.title} · ${c.amount.toInt()}")
                                }
                            }
                        }
                    }
                }
            }
            item {
                val cardShape = RoundedCornerShape(22.dp)
                Column(
                    Modifier
                        .fillMaxWidth()
                        .clip(cardShape)
                        .background(MaterialTheme.colorScheme.surfaceContainerHigh)
                        .padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        stringResource(R.string.water_week),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Black
                    )
                    Text(
                        stringResource(R.string.water_goal, ltr(goalMl)),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.Bottom
                    ) {
                        repeat(7) { index ->
                            val date = LocalDate.now().minusDays((6 - index).toLong())
                            val value = store.water[date.toString()] ?: 0
                            val fill = if (goalMl > 0) (value.toFloat() / goalMl).coerceIn(0f, 1f) else 0f
                            Column(
                                Modifier.weight(1f),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    ltr(value),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Box(Modifier.height(72.dp).width(20.dp), contentAlignment = Alignment.BottomCenter) {
                                    Box(
                                        Modifier
                                            .fillMaxWidth()
                                            .height((66f * fill).dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Brush.verticalGradient(listOf(WaterLight, WaterDeep)))
                                    )
                                }
                                Text(
                                    date.dayOfWeek.getDisplayName(TextStyle.NARROW, Locale.forLanguageTag("ar")),
                                    style = MaterialTheme.typography.labelSmall
                                )
                            }
                        }
                    }
                }
            }
            item { Spacer(Modifier.height(8.dp)) }
        }
    }

    if (settingsOpen) {
        WaterSettingsDialog(
            goalMl = goalMl,
            autoGoalMl = { store.updateWaterGoalMl(0); },
            onGoal = { store.updateWaterGoalMl(it) },
            reminderOn = store.waterReminderEnabled,
            onReminder = { store.updateWaterReminderEnabled(it) },
            reminderEvery = store.waterReminderEvery,
            onEvery = { store.updateWaterReminderEvery(it) },
            customs = customs,
            onAddCustom = { name, ml -> store.addExtra("water_container", name, "", ml.toDouble(), 0L) },
            onDeleteCustom = { store.deleteExtra(it) },
            onDismiss = { settingsOpen = false }
        )
    }
}

@Composable
private fun WaterSettingsDialog(
    goalMl: Int,
    autoGoalMl: () -> Unit,
    onGoal: (Int) -> Unit,
    reminderOn: Boolean,
    onReminder: (Boolean) -> Unit,
    reminderEvery: Int,
    onEvery: (Int) -> Unit,
    customs: List<domain.model.ExtraRecord>,
    onAddCustom: (String, Int) -> Unit,
    onDeleteCustom: (Long) -> Unit,
    onDismiss: () -> Unit
) {
    var name by remember { mutableStateOf("") }
    var ml by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.water_settings_title)) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.water_goal, ltr(goalMl)), style = MaterialTheme.typography.titleSmall)
                Text(stringResource(R.string.water_goal_hint), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedButton(onClick = { if (goalMl - 100 >= 1000) onGoal(goalMl - 100) }) { Text("−100") }
                    Text(ltr(goalMl) + " " + stringResource(R.string.water_liters), fontWeight = FontWeight.Bold)
                    OutlinedButton(onClick = { onGoal((goalMl + 100).coerceAtMost(6000)) }) { Text("+100") }
                    TextButton(onClick = autoGoalMl) { Text(stringResource(R.string.water_goal_auto)) }
                }
                V3SwitchRow(
                    title = stringResource(R.string.water_reminder_title),
                    subtitle = stringResource(R.string.water_reminder_min, reminderEvery),
                    checked = reminderOn,
                    onChange = onReminder
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(30, 60, 90, 120).forEach { m ->
                        FilterChip(
                            selected = reminderEvery == m,
                            onClick = { onEvery(m) },
                            label = { Text(stringResource(R.string.water_reminder_min, m)) }
                        )
                    }
                }
                Text(stringResource(R.string.water_container_add), style = MaterialTheme.typography.titleSmall)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = name, onValueChange = { name = it },
                        label = { Text(stringResource(R.string.water_container_name)) },
                        singleLine = true, modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = ml, onValueChange = { ml = it },
                        label = { Text(stringResource(R.string.water_container_ml)) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true, modifier = Modifier.weight(1f)
                    )
                    IconButton(
                        enabled = name.isNotBlank() && (ml.toIntOrNull() ?: 0) in 50..5000,
                        onClick = {
                            onAddCustom(name.trim(), ml.toInt())
                            name = ""
                            ml = ""
                        }
                    ) { Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.add)) }
                }
                customs.forEach { c ->
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("${c.title} · ${c.amount.toInt()} ${stringResource(R.string.water_container_ml)}", modifier = Modifier.weight(1f))
                        IconButton(onClick = { onDeleteCustom(c.id) }) {
                            Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
                        }
                    }
                }
                if (customs.isEmpty()) InfoCard(text = stringResource(R.string.water_container_none))
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) }
        }
    )
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
