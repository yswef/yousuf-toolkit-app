// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package feature.skin

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.BookSymbol
import core.design.InfoCard
import core.design.ScreenScaffold
import core.design.ThemeCatalog
import core.design.ThemeSpec
import core.design.drawBookSymbol
import data.local.LocalStore

@Composable
fun SkinScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f
    var lockedSpec by remember { mutableStateOf<ThemeSpec?>(null) }

    ScreenScaffold(title = stringResource(R.string.feature_skin), onBack = onBack) { padding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            InfoCard(text = stringResource(R.string.skin_desc))

            // ===== الثيمات: 5 مجانية + 10 مميزة (عند التفعيل) =====
            Text(
                stringResource(R.string.themes_free_title),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
            ThemeGrid(
                specs = ThemeCatalog.free,
                selectedKey = store.accent,
                isDark = isDark,
                premiumActive = store.premium,
                onPick = { spec ->
                    if (spec.premium && !store.premium) lockedSpec = spec else store.saveSkin(spec.key)
                }
            )
            Text(
                stringResource(R.string.themes_premium_title),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)
            )
            ThemeGrid(
                specs = ThemeCatalog.premium,
                selectedKey = store.accent,
                isDark = isDark,
                premiumActive = store.premium,
                onPick = { spec ->
                    if (spec.premium && !store.premium) lockedSpec = spec else store.saveSkin(spec.key)
                }
            )

            // ===== الرمز الشخصي =====
            Text(
                stringResource(R.string.skin_avatar),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)
            )
            Column(
                Modifier.padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                BookSymbol.entries.chunked(4).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        row.forEach { symbol ->
                            val absolute = BookSymbol.entries.indexOf(symbol)
                            val selected = store.avatar == absolute
                            Box(
                                Modifier
                                    .size(64.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f))
                                    .border(
                                        width = if (selected) 3.dp else 1.dp,
                                        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant,
                                        shape = CircleShape
                                    )
                                    .clickable { store.saveAvatar(absolute) },
                                contentAlignment = Alignment.Center
                            ) {
                                val accent = MaterialTheme.colorScheme.primary
                                Canvas(Modifier.size(32.dp)) {
                                    drawBookSymbol(
                                        symbol,
                                        accent,
                                        Offset(size.width / 2, size.height / 2),
                                        size.minDimension * 0.45f
                                    )
                                }
                            }
                        }
                    }
                }
            }
            Text(
                stringResource(R.string.skin_hint),
                modifier = Modifier.padding(16.dp),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }

    lockedSpec?.let { spec ->
        AlertDialog(
            onDismissRequest = { lockedSpec = null },
            title = { Text(stringResource(R.string.theme_locked_title)) },
            text = { Text(stringResource(R.string.theme_locked_desc)) },
            confirmButton = {
                TextButton(onClick = { lockedSpec = null }) {
                    Text(stringResource(R.string.theme_locked_ok))
                }
            }
        )
    }
}

/** شبكة بطاقات الثيمات — كل بطاقة تعرض تدرّج الثيم واسمه وأسلوبه وحالتها (مجاني/مميز/مقفل). */
@Composable
private fun ThemeGrid(
    specs: List<ThemeSpec>,
    selectedKey: String,
    isDark: Boolean,
    premiumActive: Boolean,
    onPick: (ThemeSpec) -> Unit
) {
    Column(
        Modifier.padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        specs.chunked(2).forEach { rowSpecs ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                rowSpecs.forEach { spec ->
                    val selected = selectedKey == spec.key
                    val locked = spec.premium && !premiumActive
                    Box(
                        Modifier
                            .weight(1f)
                            .height(108.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(spec.preview(isDark))
                            .border(
                                width = if (selected) 3.dp else 1.dp,
                                color = if (selected) MaterialTheme.colorScheme.onSurface else Color.White.copy(alpha = 0.3f),
                                shape = RoundedCornerShape(18.dp)
                            )
                            .clickable { onPick(spec) }
                    ) {
                        // حجاب سفلي خفيف لضمان وضوح النص فوق التدرّج
                        Box(
                            Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color.Transparent, Color.Black.copy(alpha = 0.38f)),
                                        startY = 40f
                                    )
                                )
                        )
                        Column(
                            Modifier
                                .align(Alignment.BottomStart)
                                .padding(10.dp)
                        ) {
                            Text(
                                stringResource(spec.nameRes),
                                color = Color.White,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                stringResource(spec.descRes),
                                color = Color.White.copy(alpha = 0.85f),
                                style = MaterialTheme.typography.labelSmall,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        Surface(
                            color = when {
                                locked -> Color.Black.copy(alpha = 0.55f)
                                spec.premium -> Color(0xFFFFB300).copy(alpha = 0.92f)
                                else -> Color.White.copy(alpha = 0.85f)
                            },
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .padding(6.dp)
                        ) {
                            Text(
                                when {
                                    locked -> stringResource(R.string.theme_badge_locked)
                                    spec.premium -> stringResource(R.string.theme_badge_premium)
                                    else -> stringResource(R.string.theme_badge_free)
                                },
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                style = MaterialTheme.typography.labelSmall,
                                color = if (spec.premium && !locked) Color(0xFF3A2600) else Color.Black.copy(alpha = 0.8f)
                            )
                        }
                    }
                }
                if (rowSpecs.size == 1) {
                    androidx.compose.foundation.layout.Spacer(Modifier.weight(1f))
                }
            }
        }
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
