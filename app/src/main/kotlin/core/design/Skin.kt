// Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
package core.design

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

/**
 * 15 ثيم التطبيق: 5 مجانية عادية + 10 مميزة (تُفعَّل بالترخيص) بأساليب أنمي شهيرة.
 * glowLight/glowDark: لون التدرّج الثاني لكل ثيم (مستخدم في [gradient]) — أُضيفا
 * ليطابقا تدرّجات واجهة الويب الجديدة (أورورا/محيط/ذهبي/حلوى) فتبقى الهوية البصرية
 * موحّدة بين التطبيق الأصلي وأي واجهة ويب تُبنى عليه لاحقاً.
 */
enum class Accent(val key: String, val light: Color, val dark: Color, val glowLight: Color, val glowDark: Color) {
    // ===== مجانية (عادية) =====
    VIOLET("violet", Color(0xFF6C4CF1), Color(0xFFB8A6FF), Color(0xFFB347E0), Color(0xFFE59BF0)),
    GOLD("gold", Color(0xFF9A741F), Color(0xFFE8C06A), Color(0xFFD1872C), Color(0xFFF0A24D)),
    TEAL("teal", Color(0xFF0E8278), Color(0xFF6FE3D5), Color(0xFF0EA5E9), Color(0xFF67C3F2)),
    ROSE("rose", Color(0xFFAA3E68), Color(0xFFFFA8C5), Color(0xFFC2185B), Color(0xFFE59BF0)),
    MIDNIGHT("midnight", Color(0xFF2B3A67), Color(0xFF8FA8FF), Color(0xFF4C6FFF), Color(0xFF6B8CFF)),

    // ===== مميزة (عند التفعيل) — كل ثيم بأسلوب مختلف =====
    TITAN("titan", Color(0xFF7E3B2F), Color(0xFFFFB199), Color(0xFFB2452F), Color(0xFFFF7A5C)),
    NINJA("ninja", Color(0xFFE3742B), Color(0xFFFFC48A), Color(0xFF4C8C3F), Color(0xFF7ED06A)),
    PIRATE("pirate", Color(0xFF2C5AA8), Color(0xFF9FC1FF), Color(0xFFB23A48), Color(0xFFFF8A9B)),
    SOUL("soul", Color(0xFF1F2D3D), Color(0xFF9BD1E8), Color(0xFF2FA8D4), Color(0xFF7FE3F2)),
    HUNTER("hunter", Color(0xFF1D7A54), Color(0xFF8CE6B4), Color(0xFF2FBF8E), Color(0xFF6FE0B0)),
    DRAGON("dragon", Color(0xFFD97F14), Color(0xFFFFC66B), Color(0xFFF2A31D), Color(0xFFFFE08A)),
    DEMON("demon", Color(0xFF8E2247), Color(0xFFFF9BC2), Color(0xFF5B2A86), Color(0xFFB48AFF)),
    ALCHEMY("alchemy", Color(0xFF8A5A1E), Color(0xFFFFD08A), Color(0xFFC2410C), Color(0xFFFFA25C)),
    TOKYO("tokyo", Color(0xFF3D2B8F), Color(0xFF7FE8FF), Color(0xFFE040A0), Color(0xFFFF8AD0)),
    COSMOS("cosmos", Color(0xFF4B2B7E), Color(0xFFC4A7FF), Color(0xFF1E88A8), Color(0xFF63D8E8))
}

fun accentOf(key: String): Accent = Accent.entries.firstOrNull { it.key == key } ?: Accent.VIOLET

/** تدرّج لوني (ثيم) ثنائي النقاط لهذا التمييز، بدل اللون الواحد المسطّح. */
fun Accent.gradient(dark: Boolean): Brush = Brush.linearGradient(
    colors = listOf(if (dark) this.dark else this.light, if (dark) glowDark else glowLight)
)
