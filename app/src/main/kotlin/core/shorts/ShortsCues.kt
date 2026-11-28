// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.shorts

import android.view.accessibility.AccessibilityNodeInfo

/**
 * التطبيقات التي يظهر فيها زر الالتقاط العائم، والكلمات التي تدل على أننا داخل الشورت أو الريلز أو الحالة.
 * الكشف إرشادي: يعتمد على النص ووصف المحتوى واسم المعرّف، ولأن واجهات التطبيقات تتغير، يُتحقق منه على جهاز فعلي.
 */
object ShortsCues {
    const val YOUTUBE = "com.google.android.youtube"
    const val INSTAGRAM = "com.instagram.android"
    const val WHATSAPP = "com.whatsapp"
    const val WHATSAPP_BUSINESS = "com.whatsapp.w4b"

    val packages: Set<String> = setOf(YOUTUBE, INSTAGRAM, WHATSAPP)

    private const val MAX_NODES = 400

    private val cues: Map<String, List<String>> = mapOf(
        YOUTUBE to listOf("shorts", "شورتس"),
        INSTAGRAM to listOf("reels", "reel", "ريلز", "stories", "story", "القصص"),
        WHATSAPP to listOf("status", "statusviewer")
    )

    /** هل النص أو المعرّف (بحروف صغيرة) يدل على الشورت أو الريلز أو الحالة في هذا التطبيق؟ */
    fun matches(pkg: String, token: String): Boolean {
        val needles = cues[pkg] ?: return false
        val lower = token.lowercase()
        return needles.any { lower.contains(it) }
    }

    /** يمشي على شجرة النافذة بعرض أول حتى حد من العقد، ويرجع true عند أول تطابق. */
    fun onScreen(root: AccessibilityNodeInfo, pkg: String): Boolean {
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var visited = 0
        while (queue.isNotEmpty() && visited < MAX_NODES) {
            val node = queue.removeFirst()
            visited++
            val tokens = listOfNotNull(
                node.text?.toString(),
                node.contentDescription?.toString(),
                node.viewIdResourceName
            )
            if (tokens.any { matches(pkg, it) }) return true
            for (index in 0 until node.childCount) {
                node.getChild(index)?.let { queue.add(it) }
            }
        }
        return false
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
