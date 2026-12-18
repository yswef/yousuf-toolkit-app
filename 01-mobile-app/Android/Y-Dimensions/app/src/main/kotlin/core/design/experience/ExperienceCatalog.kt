// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.design.experience

import androidx.compose.ui.graphics.Color
import com.yousuf.toolkit.R
import core.design.ThemeStyle

/**
 * كتالوج ثيمات التجربة — كل ثيم متكامل (تنقّل + ألوان + شخصيات + حركة).
 * التوزيع: شريط سفلي × 3، قائمة جانبية × 2، منسدلة × 1، لوحة كلية × 2.
 */
object ExperienceCatalog {

    // ===== شريط سفلي حركي =====
    val NEON = ExperienceTheme(
        key = "neon",
        nameRes = R.string.exp_neon_name,
        descRes = R.string.exp_neon_desc,
        nav = NavMode.BOTTOM_BAR,
        navLabelRes = R.string.exp_nav_bottom,
        tints = ThemeTints(Color(0xFF6C4CF1), Color(0xFFB8A6FF), Color(0xFF00D4FF), Color(0xFF7FE8FF)),
        style = ThemeStyle.NEON,
        characters = listOf(
            ThemeCharacter("\uD83E\uDD16", R.string.exp_char_robot),
            ThemeCharacter("⚡", R.string.exp_char_orb)
        ),
        premium = false,
        pricePoints = 0
    )

    val FAYROUZ = ExperienceTheme(
        key = "fayrouz",
        nameRes = R.string.exp_fayrouz_name,
        descRes = R.string.exp_fayrouz_desc,
        nav = NavMode.BOTTOM_BAR,
        navLabelRes = R.string.exp_nav_bottom,
        tints = ThemeTints(Color(0xFF0E8278), Color(0xFF6FE3D5), Color(0xFFB3E5FC), Color(0xFFE0F7FA)),
        style = ThemeStyle.OCEAN,
        characters = listOf(
            ThemeCharacter("\uD83D\uDC31", R.string.exp_char_cat),
            ThemeCharacter("☁️", R.string.exp_char_cloud)
        ),
        premium = false,
        pricePoints = 0
    )

    val SUNSET = ExperienceTheme(
        key = "sunset",
        nameRes = R.string.exp_sunset_name,
        descRes = R.string.exp_sunset_desc,
        nav = NavMode.BOTTOM_BAR,
        navLabelRes = R.string.exp_nav_bottom,
        tints = ThemeTints(Color(0xFFF0653A), Color(0xFFFFB199), Color(0xFFFFB347), Color(0xFFFFE0B2)),
        style = ThemeStyle.EMBER,
        characters = listOf(
            ThemeCharacter("\uD83E\uDD8A", R.string.exp_char_fox),
            ThemeCharacter("☀️", R.string.exp_char_sun)
        ),
        premium = true,
        pricePoints = 500
    )

    // ===== قائمة جانبية يمنى =====
    val ORCHANA = ExperienceTheme(
        key = "orchana",
        nameRes = R.string.exp_orchana_name,
        descRes = R.string.exp_orchana_desc,
        nav = NavMode.SIDE_RAIL,
        navLabelRes = R.string.exp_nav_side,
        tints = ThemeTints(Color(0xFF1B3B6F), Color(0xFF8FA8FF), Color(0xFFD4AF37), Color(0xFFFFE08A)),
        style = ThemeStyle.STEEL,
        characters = listOf(
            ThemeCharacter("\uD83E\uDD85", R.string.exp_char_eagle),
            ThemeCharacter("\uD83D\uDC8E", R.string.exp_char_diamond)
        ),
        premium = true,
        pricePoints = 500
    )

    val SPRING = ExperienceTheme(
        key = "spring",
        nameRes = R.string.exp_spring_name,
        descRes = R.string.exp_spring_desc,
        nav = NavMode.SIDE_RAIL,
        navLabelRes = R.string.exp_nav_side,
        tints = ThemeTints(Color(0xFF2E7D32), Color(0xFF8CE6B4), Color(0xFFB9F6CA), Color(0xFFE8F5E9)),
        style = ThemeStyle.FOREST,
        characters = listOf(
            ThemeCharacter("\uD83D\uDC30", R.string.exp_char_rabbit),
            ThemeCharacter("\uD83C\uDF39", R.string.exp_char_rose)
        ),
        premium = false,
        pricePoints = 0
    )

    // ===== قائمة منسدلة ذكية =====
    val CLOUD = ExperienceTheme(
        key = "cloud",
        nameRes = R.string.exp_cloud_name,
        descRes = R.string.exp_cloud_desc,
        nav = NavMode.DROPDOWN,
        navLabelRes = R.string.exp_nav_dropdown,
        tints = ThemeTints(Color(0xFF7C6CB0), Color(0xFFC4B5FD), Color(0xFFCBD5E1), Color(0xFFF1F5F9)),
        style = ThemeStyle.GLOW,
        characters = listOf(
            ThemeCharacter("\uD83D\uDC7E", R.string.exp_char_alien),
            ThemeCharacter("\uD83C\uDF19", R.string.exp_char_moon)
        ),
        premium = true,
        pricePoints = 500
    )

    // ===== لوحة كلية =====
    val CONTROL = ExperienceTheme(
        key = "control",
        nameRes = R.string.exp_control_name,
        descRes = R.string.exp_control_desc,
        nav = NavMode.DASHBOARD,
        navLabelRes = R.string.exp_nav_dashboard,
        tints = ThemeTints(Color(0xFF241A52), Color(0xFF8B7FFF), Color(0xFF00E5FF), Color(0xFF69F0AE)),
        style = ThemeStyle.COSMIC,
        characters = listOf(
            ThemeCharacter("\uD83E\uDDD1‍\uD83D\uDE80", R.string.exp_char_astronaut),
            ThemeCharacter("\uD83D\uDE80", R.string.exp_char_rocket)
        ),
        premium = true,
        pricePoints = 500
    )

    val CARNIVAL = ExperienceTheme(
        key = "carnival",
        nameRes = R.string.exp_carnival_name,
        descRes = R.string.exp_carnival_desc,
        nav = NavMode.DASHBOARD,
        navLabelRes = R.string.exp_nav_dashboard,
        tints = ThemeTints(Color(0xFFE91E63), Color(0xFFFF8A9B), Color(0xFFFFC66B), Color(0xFFFFE08A)),
        style = ThemeStyle.FLAME,
        characters = listOf(
            ThemeCharacter("\uD83D\uDC3C", R.string.exp_char_panda),
            ThemeCharacter("\uD83C\uDF88", R.string.exp_char_balloon)
        ),
        premium = true,
        pricePoints = 500
    )

    val all: List<ExperienceTheme> = listOf(NEON, FAYROUZ, SUNSET, ORCHANA, SPRING, CLOUD, CONTROL, CARNIVAL)

    val default: ExperienceTheme = NEON

    fun of(key: String): ExperienceTheme = all.firstOrNull { it.key == key } ?: default

    /** الترحيل: أي مفتاح قديم (violet/gold/tokyo…) → الافتراضي الجديد. */
    fun migrateKey(key: String): String = if (all.any { it.key == key }) key else default.key
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
