// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.design

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import com.yousuf.toolkit.R

/**
 * أسلوب العرض البصري لكل ثيم — كل ثيم يعرض بطريقته (زاوية/نوع التدرّج والتوهّج)
 * كما يطلب التصميم: «كل ثيم بعرض مختلف عن الآخر».
 */
enum class ThemeStyle { GLOW, EMBER, OCEAN, SAKURA, COSMIC, STEEL, FLAME, FOREST, NEON }

/**
 * بطاقة تعريف الثيم: الاسم/الوصف من strings، الأسلوب البصري، والبوابة (مجاني/مميز).
 * الاسم والإلهام لكل ثيم أنمي مذكوران في resources (theme_* و theme_desc_*).
 */
data class ThemeSpec(
    val accent: Accent,
    val nameRes: Int,
    val descRes: Int,
    val style: ThemeStyle,
    val premium: Boolean
) {
    val key: String get() = accent.key

    /** تدرّج المعاينة — مختلف لكل أسلوب (زاوية/نوع) ليُميَّز الثيم بصرياً في المتجر والشاشة. */
    fun preview(dark: Boolean): Brush {
        val a = if (dark) accent.dark else accent.light
        val b = if (dark) accent.glowDark else accent.glowLight
        val c = if (dark) Color(0xFF14121C) else Color.White
        return when (style) {
            ThemeStyle.GLOW -> Brush.linearGradient(listOf(a, b), start = Offset.Zero, end = Offset.Infinite)
            ThemeStyle.EMBER -> Brush.radialGradient(listOf(b, a, c.copy(alpha = 0.9f)))
            ThemeStyle.OCEAN -> Brush.verticalGradient(listOf(b, a))
            ThemeStyle.SAKURA -> Brush.linearGradient(listOf(b, a), start = Offset(0f, Float.POSITIVE_INFINITY), end = Offset(Float.POSITIVE_INFINITY, 0f))
            ThemeStyle.COSMIC -> Brush.radialGradient(listOf(a, b, c))
            ThemeStyle.STEEL -> Brush.verticalGradient(listOf(a, b, a))
            ThemeStyle.FLAME -> Brush.linearGradient(listOf(a, b), start = Offset.Zero, end = Offset(Float.POSITIVE_INFINITY, Float.POSITIVE_INFINITY))
            ThemeStyle.FOREST -> Brush.linearGradient(listOf(b, a), start = Offset(0f, Float.POSITIVE_INFINITY), end = Offset.Zero)
            ThemeStyle.NEON -> Brush.linearGradient(listOf(b, a, b))
        }
    }
}

/** كتالوج الثيمات الخمسة عشر: 5 مجانية + 10 مميزة تُفعَّل بالترخيص. */
object ThemeCatalog {
    val free: List<ThemeSpec> = listOf(
        ThemeSpec(Accent.VIOLET, R.string.theme_violet, R.string.theme_desc_violet, ThemeStyle.GLOW, premium = false),
        ThemeSpec(Accent.GOLD, R.string.theme_gold, R.string.theme_desc_gold, ThemeStyle.EMBER, premium = false),
        ThemeSpec(Accent.TEAL, R.string.theme_teal, R.string.theme_desc_teal, ThemeStyle.OCEAN, premium = false),
        ThemeSpec(Accent.ROSE, R.string.theme_rose, R.string.theme_desc_rose, ThemeStyle.SAKURA, premium = false),
        ThemeSpec(Accent.MIDNIGHT, R.string.theme_midnight, R.string.theme_desc_midnight, ThemeStyle.COSMIC, premium = false)
    )

    val premium: List<ThemeSpec> = listOf(
        ThemeSpec(Accent.TITAN, R.string.theme_titan, R.string.theme_desc_titan, ThemeStyle.STEEL, premium = true),
        ThemeSpec(Accent.NINJA, R.string.theme_ninja, R.string.theme_desc_ninja, ThemeStyle.FLAME, premium = true),
        ThemeSpec(Accent.PIRATE, R.string.theme_pirate, R.string.theme_desc_pirate, ThemeStyle.OCEAN, premium = true),
        ThemeSpec(Accent.SOUL, R.string.theme_soul, R.string.theme_desc_soul, ThemeStyle.STEEL, premium = true),
        ThemeSpec(Accent.HUNTER, R.string.theme_hunter, R.string.theme_desc_hunter, ThemeStyle.FOREST, premium = true),
        ThemeSpec(Accent.DRAGON, R.string.theme_dragon, R.string.theme_desc_dragon, ThemeStyle.EMBER, premium = true),
        ThemeSpec(Accent.DEMON, R.string.theme_demon, R.string.theme_desc_demon, ThemeStyle.FLAME, premium = true),
        ThemeSpec(Accent.ALCHEMY, R.string.theme_alchemy, R.string.theme_desc_alchemy, ThemeStyle.EMBER, premium = true),
        ThemeSpec(Accent.TOKYO, R.string.theme_tokyo, R.string.theme_desc_tokyo, ThemeStyle.NEON, premium = true),
        ThemeSpec(Accent.COSMOS, R.string.theme_cosmos, R.string.theme_desc_cosmos, ThemeStyle.COSMIC, premium = true)
    )

    val all: List<ThemeSpec> = free + premium

    fun of(key: String): ThemeSpec = all.firstOrNull { it.key == key } ?: free.first()
}
// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
