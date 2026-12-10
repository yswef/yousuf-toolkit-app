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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import data.local.LocalStore
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale

private val WaterDeep = Color(0xFF2563EB)
private val WaterLight = Color(0xFF38BDF8)
private val WaterNight = Color(0xFF0B2A4A)

/** شاشة الماء — V3: بطل متدرج بسماء مائية + حلقة عدّاد + بطاقات زجاجية + أعمدة الأسبوع */
@Composable
fun WaterScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val cups = store.waterToday()
    val goal = store.config.waterGoal
    val ratio = if (goal > 0) (cups.toFloat() / goal).coerceIn(0f, 1f) else 0f

    ScreenScaffold(title = stringResource(R.string.feature_water), onBack = onBack) { padding ->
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
                                Text("$cups / $goal", color = Color.White, fontWeight = FontWeight.Black, fontSize = 34.sp)
                                Text(stringResource(R.string.water_cups), color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp)
                            }
                        }
                        Spacer(Modifier.height(10.dp))
                        if (goal > 0 && cups >= goal) {
                            Text(
                                stringResource(R.string.water_goal_reached),
                                color = Color.White, fontWeight = FontWeight.Bold
                            )
                            Spacer(Modifier.height(6.dp))
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            OutlinedButton(
                                onClick = { store.addWater(-1) },
                                enabled = cups > 0,
                                shape = RoundedCornerShape(50),
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                            ) { Text(stringResource(R.string.water_remove)) }
                            Button(
                                onClick = { store.addWater(1) },
                                enabled = cups < 100,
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
                        stringResource(R.string.water_goal, goal),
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
                            val fill = if (goal > 0) (value.toFloat() / goal).coerceIn(0f, 1f) else 0f
                            Column(
                                Modifier.weight(1f),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    value.toString(),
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
}
