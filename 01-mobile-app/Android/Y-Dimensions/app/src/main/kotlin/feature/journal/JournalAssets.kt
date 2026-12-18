// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.journal

import com.yousuf.toolkit.R

data class JournalBackground(val id: String, val color: Long, val cost: Int, val imageRes: Int = 0)
data class JournalPack(val id: String, val cost: Int, val emojis: List<String>)

object JournalAssets {
    // خلفيات بيئات أنمي (صور مولّدة) — شخصية داخل البيئة ومساحة وسطية للكتابة
    val backgrounds = listOf(
        JournalBackground("night_sky", 0xFF24243AL, 0, R.drawable.journal_bg_night_sky),
        JournalBackground("meadow", 0xFFE8FAF1L, 0, R.drawable.journal_bg_meadow),
        JournalBackground("rooftop", 0xFFFFF0D9L, 35, R.drawable.journal_bg_rooftop),
        JournalBackground("room", 0xFFFFF7E6L, 45, R.drawable.journal_bg_room),
        JournalBackground("ocean_shore", 0xFFE5F6FFL, 50, R.drawable.journal_bg_ocean),
        JournalBackground("anime_study", 0xFFFFF7E6L, 55, R.drawable.journal_bg_anime_study),
        JournalBackground("anime_night_rooftop", 0xFF24243AL, 55, R.drawable.journal_bg_anime_night_rooftop),
        JournalBackground("cream", 0xFFFFF7E6L, 0),
        JournalBackground("sky", 0xFFE9F4FFL, 0),
        JournalBackground("rose", 0xFFFFECF1L, 35),
        JournalBackground("mint", 0xFFE8FAF1L, 35),
        JournalBackground("lavender", 0xFFF0EAFFL, 40),
        JournalBackground("sand", 0xFFFFF0D9L, 40),
        JournalBackground("night", 0xFF24243AL, 45),
        JournalBackground("grid", 0xFFF4F7FBL, 45),
        JournalBackground("dots", 0xFFFFF9EEL, 50),
        JournalBackground("ocean", 0xFFE5F6FFL, 50)
    )
    val emojiPacks = listOf(
        JournalPack("free-1", 0, listOf("😊", "😢", "😡", "😴", "🤩", "😌", "🥺", "🤔")),
        JournalPack("free-2", 0, listOf("🌞", "🌧️", "🌱", "🔥", "⭐", "🌙", "🍀", "💧")),
        JournalPack("paid-1", 25, listOf("🦊", "🐼", "🐸", "🦋", "🐢", "🦉", "🐝", "🐳")),
        JournalPack("paid-2", 30, listOf("🎈", "🎨", "🎵", "📚", "🧩", "🪁", "🎯", "🏆")),
        JournalPack("paid-3", 35, listOf("💪", "🧠", "❤️", "✨", "🌈", "☕", "🕊️", "🛠️"))
    )
    val stickerPacks = listOf(
        JournalPack("free-1", 0, listOf("⭐", "❤️", "✅", "💡", "🌸", "☀️")),
        JournalPack("free-2", 0, listOf("📝", "📌", "🎀", "🍎", "🚀", "🏅")),
        JournalPack("paid-1", 30, listOf("🐱", "🐶", "🦄", "🐙", "🦕", "🐝")),
        JournalPack("paid-2", 35, listOf("🎂", "🎁", "🎪", "🎮", "🎧", "🎬")),
        JournalPack("paid-3", 40, listOf("🕌", "🕋", "🌙", "🪔", "📿", "🌴")),
        JournalPack("paid-4", 45, listOf("🧪", "🔬", "🧭", "🛰️", "⚙️", "🧬"))
    )
    val fonts = listOf("Cairo", "serif", "monospace", "sans-serif")
    val colors = listOf("#222222", "#6C4CF1", "#E5484D", "#16855B", "#B45309", "#0B6BCB")
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
