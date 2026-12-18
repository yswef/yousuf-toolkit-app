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
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

enum class UiMode {
    PROFESSIONAL,
    SIMPLE
}

enum class MotionLevel { FULL, LIGHT, NONE }

val LocalMotionLevel = compositionLocalOf { MotionLevel.FULL }

/** أسلوب العرض البصري (الزوايا والحركة) لكل تجربة — يُشتق منه Shapes وأركان البطاقات. */
enum class ThemeStyle { GLOW, EMBER, OCEAN, SAKURA, COSMIC, STEEL, FLAME, FOREST, NEON }

fun MotionLevel.ms(full: Int): Int = when (this) {
    MotionLevel.FULL -> full
    MotionLevel.LIGHT -> (full / 2).coerceAtLeast(80)
    MotionLevel.NONE -> 0
}

/**
 * مخططات الألوان تُشتق من ثيم التجربة ([ExperienceTheme]) — كل ثيم يغيّر كامل واجهة التطبيق،
 * مع أسطح وحاويات مُشتقة (lerp) لتبقى قراءة النصوص واضحة في الفاتح والداكن.
 * القيم الأصلية للثيم البنفسجي كانت هذه بالضبط، فلا يتغير مظهره إطلاقاً.
 */
private fun lightSchemeFor(a: core.design.experience.ThemeTints): ColorScheme = lightColorScheme(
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

private fun darkSchemeFor(a: core.design.experience.ThemeTints): ColorScheme = darkColorScheme(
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

val LocalAppStyle = compositionLocalOf { ThemeStyle.GLOW }

/**
 * أشكال هندسية مختلفة لكل أسلوب ثيم — كل ثيم يغيّر زوايا وكل حجم سطح في التطبيق
 * كاملاً، ليصبح كل ثيم تجربة مختلفة فعلاً لا مجرد تغيير لون.
 */
private fun shapesFor(style: ThemeStyle): Shapes {
    val (xs, sm, md, lg, xl) = when (style) {
        ThemeStyle.GLOW -> listOf(8.dp, 12.dp, 16.dp, 22.dp, 28.dp)
        ThemeStyle.EMBER -> listOf(6.dp, 10.dp, 14.dp, 20.dp, 26.dp)
        ThemeStyle.OCEAN -> listOf(12.dp, 16.dp, 20.dp, 28.dp, 36.dp)
        ThemeStyle.SAKURA -> listOf(14.dp, 18.dp, 22.dp, 30.dp, 38.dp)
        ThemeStyle.COSMIC -> listOf(6.dp, 10.dp, 14.dp, 20.dp, 26.dp)
        ThemeStyle.STEEL -> listOf(2.dp, 4.dp, 6.dp, 10.dp, 14.dp)
        ThemeStyle.FLAME -> listOf(10.dp, 14.dp, 18.dp, 24.dp, 32.dp)
        ThemeStyle.FOREST -> listOf(9.dp, 13.dp, 17.dp, 23.dp, 29.dp)
        ThemeStyle.NEON -> listOf(12.dp, 15.dp, 19.dp, 25.dp, 31.dp)
    }
    return Shapes(
        extraSmall = RoundedCornerShape(xs),
        small = RoundedCornerShape(sm),
        medium = RoundedCornerShape(md),
        large = RoundedCornerShape(lg),
        extraLarge = RoundedCornerShape(xl)
    )
}

fun ThemeStyle.heroCorner(): Dp = when (this) {
    ThemeStyle.GLOW -> 28.dp
    ThemeStyle.EMBER -> 22.dp
    ThemeStyle.OCEAN -> 34.dp
    ThemeStyle.SAKURA -> 38.dp
    ThemeStyle.COSMIC -> 22.dp
    ThemeStyle.STEEL -> 10.dp
    ThemeStyle.FLAME -> 26.dp
    ThemeStyle.FOREST -> 24.dp
    ThemeStyle.NEON -> 30.dp
}

fun ThemeStyle.groupCorner(): Dp = when (this) {
    ThemeStyle.GLOW -> 24.dp
    ThemeStyle.EMBER -> 18.dp
    ThemeStyle.OCEAN -> 28.dp
    ThemeStyle.SAKURA -> 32.dp
    ThemeStyle.COSMIC -> 18.dp
    ThemeStyle.STEEL -> 8.dp
    ThemeStyle.FLAME -> 22.dp
    ThemeStyle.FOREST -> 20.dp
    ThemeStyle.NEON -> 25.dp
}

@Composable
fun AppTheme(
    mode: UiMode,
    dark: Boolean,
    accent: String = "neon",
    fontScale: Float = 1f,
    motion: MotionLevel = MotionLevel.FULL,
    content: @Composable () -> Unit
) {
    val exp = core.design.experience.ExperienceCatalog.of(core.design.experience.ExperienceCatalog.migrateKey(accent))
    val style = exp.style
    val base = if (dark) darkSchemeFor(exp.tints) else lightSchemeFor(exp.tints)
    val type = if (mode == UiMode.SIMPLE) simpleType() else professionalType()
    val density = LocalDensity.current
    val scaled = Density(density.density, density.fontScale * fontScale.coerceIn(1f, 1.3f))
    CompositionLocalProvider(
        LocalDensity provides scaled,
        LocalMotionLevel provides motion,
        LocalAppStyle provides style
    ) {
        MaterialTheme(colorScheme = base, typography = type, shapes = shapesFor(style), content = content)
    }
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
