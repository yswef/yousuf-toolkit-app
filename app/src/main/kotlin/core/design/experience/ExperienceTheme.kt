// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.design.experience

import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import core.design.ThemeStyle

/**
 * نموذج «ثيم التجربة» الجديد — كل ثيم تجربة كاملة:
 * طريقة تنقّل مختلفة + هوية لونية + شخصيات خاصة + أسلوب حركة.
 * الثيمات القديمة (Accent) حُذفت نهائياً.
 */
enum class NavMode { BOTTOM_BAR, SIDE_RAIL, DROPDOWN, DASHBOARD }

/** ترويسة لونية رباعية لكل ثيم (أساس/ليل/توهّج). */
data class ThemeTints(
    val light: Color,
    val dark: Color,
    val glowLight: Color,
    val glowDark: Color
) {
    fun gradient(darkMode: Boolean): Brush = Brush.linearGradient(
        colors = if (darkMode) listOf(dark, glowDark) else listOf(light, glowLight)
    )
}

/** شخصية الثيم (تظهر في الإرشاد والمساعدات) — لكل ثيم شخصياته ومجسماته. */
data class ThemeCharacter(val emoji: String, val nameRes: Int)

data class ExperienceTheme(
    val key: String,
    val nameRes: Int,
    val descRes: Int,
    val nav: NavMode,
    val navLabelRes: Int,
    val tints: ThemeTints,
    val style: ThemeStyle,
    val characters: List<ThemeCharacter>,
    val premium: Boolean,
    val pricePoints: Int
) {
    fun gradient(darkMode: Boolean): Brush = tints.gradient(darkMode)
}

/** الثيم النشط عالمياً (من store.accent). */
val LocalExperience = compositionLocalOf<ExperienceTheme> { ExperienceCatalog.default }
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
