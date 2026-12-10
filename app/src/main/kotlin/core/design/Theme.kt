// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.design

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.unit.dp

enum class UiMode {
    PROFESSIONAL,
    SIMPLE
}

enum class MotionLevel { FULL, LIGHT, NONE }

val LocalMotionLevel = compositionLocalOf { MotionLevel.FULL }

fun MotionLevel.ms(full: Int): Int = when (this) {
    MotionLevel.FULL -> full
    MotionLevel.LIGHT -> (full / 2).coerceAtLeast(80)
    MotionLevel.NONE -> 0
}

/**
 * مخططات الألوان تُشتق من الثيم المختار ([Accent]) — كل ثيم يغيّر كامل واجهة التطبيق،
 * مع أسطح وحاويات مُشتقة (lerp) لتبقى قراءة النصوص واضحة في الفاتح والداكن.
 * القيم الأصلية للثيم البنفسجي كانت هذه بالضبط، فلا يتغير مظهره إطلاقاً.
 */
private fun lightSchemeFor(a: Accent): ColorScheme = lightColorScheme(
    primary = a.light,
    onPrimary = Color.White,
    primaryContainer = lerp(a.light, Color.White, 0.78f),
    onPrimaryContainer = lerp(a.light, Color.Black, 0.62f),
    inversePrimary = a.dark,
    secondary = a.glowLight,
    onSecondary = Color.White,
    secondaryContainer = lerp(a.glowLight, Color.White, 0.80f),
    onSecondaryContainer = lerp(a.glowLight, Color.Black, 0.62f),
    tertiary = lerp(a.glowLight, a.light, 0.45f),
    onTertiary = Color.White,
    tertiaryContainer = lerp(a.glowLight, Color.White, 0.76f),
    onTertiaryContainer = lerp(a.glowLight, Color.Black, 0.58f),
    background = lerp(a.light, Color.White, 0.92f),
    onBackground = Color(0xFF1B1A24),
    surface = lerp(a.light, Color.White, 0.96f),
    onSurface = Color(0xFF1B1A24),
    surfaceVariant = lerp(a.light, Color.White, 0.86f),
    onSurfaceVariant = lerp(a.light, Color(0xFF5E5A6E), 0.45f),
    outline = lerp(a.light, Color(0xFF857F96), 0.5f),
    outlineVariant = lerp(a.light, Color.White, 0.72f),
    error = Color(0xFFC03943),
    onError = Color.White,
    errorContainer = Color(0xFFFBE0E2),
    onErrorContainer = Color(0xFF3F0008),
    surfaceDim = lerp(a.light, Color(0xFFDDD8E6), 0.6f),
    surfaceBright = lerp(a.light, Color.White, 0.94f),
    surfaceContainerLowest = lerp(a.light, Color.White, 0.97f),
    surfaceContainerLow = lerp(a.light, Color.White, 0.93f),
    surfaceContainer = lerp(a.light, Color.White, 0.89f),
    surfaceContainerHigh = lerp(a.light, Color.White, 0.85f),
    surfaceContainerHighest = lerp(a.light, Color.White, 0.80f)
)

private fun darkSchemeFor(a: Accent): ColorScheme = darkColorScheme(
    primary = a.dark,
    onPrimary = lerp(a.dark, Color.Black, 0.78f),
    primaryContainer = lerp(a.dark, Color.Black, 0.68f),
    onPrimaryContainer = lerp(a.dark, Color.White, 0.75f),
    inversePrimary = a.light,
    secondary = a.glowDark,
    onSecondary = lerp(a.glowDark, Color.Black, 0.8f),
    secondaryContainer = lerp(a.glowDark, Color.Black, 0.7f),
    onSecondaryContainer = lerp(a.glowDark, Color.White, 0.7f),
    tertiary = lerp(a.glowDark, a.dark, 0.45f),
    onTertiary = lerp(a.glowDark, Color.Black, 0.78f),
    tertiaryContainer = lerp(a.glowDark, Color.Black, 0.62f),
    onTertiaryContainer = lerp(a.glowDark, Color.White, 0.72f),
    background = lerp(a.dark, Color.Black, 0.86f),
    onBackground = lerp(a.dark, Color.White, 0.85f),
    surface = lerp(a.dark, Color.Black, 0.80f),
    onSurface = lerp(a.dark, Color.White, 0.85f),
    surfaceVariant = lerp(a.dark, Color.Black, 0.72f),
    onSurfaceVariant = lerp(a.dark, Color.White, 0.62f),
    outline = lerp(a.dark, Color(0xFF8C87A0), 0.45f),
    outlineVariant = lerp(a.dark, Color.Black, 0.62f),
    error = Color(0xFFFF8A92),
    onError = Color(0xFF3A0006),
    errorContainer = Color(0xFF5C1219),
    onErrorContainer = Color(0xFFFFDAD9),
    surfaceDim = lerp(a.dark, Color.Black, 0.84f),
    surfaceBright = lerp(a.dark, Color.Black, 0.58f),
    surfaceContainerLowest = lerp(a.dark, Color.Black, 0.9f),
    surfaceContainerLow = lerp(a.dark, Color.Black, 0.82f),
    surfaceContainer = lerp(a.dark, Color.Black, 0.76f),
    surfaceContainerHigh = lerp(a.dark, Color.Black, 0.7f),
    surfaceContainerHighest = lerp(a.dark, Color.Black, 0.62f)
)

private val AppShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun AppTheme(
    mode: UiMode,
    dark: Boolean,
    accent: String = Accent.VIOLET.key,
    fontScale: Float = 1f,
    motion: MotionLevel = MotionLevel.FULL,
    content: @Composable () -> Unit
) {
    val accentSpec = accentOf(accent)
    val base = if (dark) darkSchemeFor(accentSpec) else lightSchemeFor(accentSpec)
    val type = if (mode == UiMode.SIMPLE) simpleType() else professionalType()
    val density = LocalDensity.current
    val scaled = Density(density.density, density.fontScale * fontScale.coerceIn(1f, 1.3f))
    CompositionLocalProvider(LocalDensity provides scaled, LocalMotionLevel provides motion) {
        MaterialTheme(colorScheme = base, typography = type, shapes = AppShapes, content = content)
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
