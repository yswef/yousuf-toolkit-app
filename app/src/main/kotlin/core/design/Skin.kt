package core.design

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

/**
 * glowLight/glowDark: لون التدرّج الثاني لكل ثيم (مستخدم في [gradient]) — أُضيفا
 * ليطابقا تدرّجات واجهة الويب الجديدة (أورورا/محيط/ذهبي/حلوى) فتبقى الهوية البصرية
 * موحّدة بين التطبيق الأصلي وأي واجهة ويب تُبنى عليه لاحقاً.
 */
enum class Accent(val key: String, val light: Color, val dark: Color, val glowLight: Color, val glowDark: Color) {
    VIOLET("violet", Color(0xFF6C4CF1), Color(0xFFB8A6FF), Color(0xFFB347E0), Color(0xFFE59BF0)),
    GOLD("gold", Color(0xFF9A741F), Color(0xFFE8C06A), Color(0xFFD1872C), Color(0xFFF0A24D)),
    TEAL("teal", Color(0xFF0E8278), Color(0xFF6FE3D5), Color(0xFF0EA5E9), Color(0xFF67C3F2)),
    ROSE("rose", Color(0xFFAA3E68), Color(0xFFFFA8C5), Color(0xFFC2185B), Color(0xFFE59BF0))
}

fun accentOf(key: String): Accent = Accent.entries.firstOrNull { it.key == key } ?: Accent.VIOLET

/** تدرّج لوني (ثيم) ثنائي النقاط لهذا التمييز، بدل اللون الواحد المسطّح. */
fun Accent.gradient(dark: Boolean): Brush = Brush.linearGradient(
    colors = listOf(if (dark) this.dark else this.light, if (dark) glowDark else glowLight)
)
