// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.shorts

import android.accessibilityservice.AccessibilityService
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.accessibility.AccessibilityEvent
import android.widget.Toast
import com.yousuf.toolkit.R

/**
 * يُظهر الزر العائم فقط داخل الشورت والريلز والحالات، ويعمل على ثلاثة تطبيقات محددة في xml.
 * الخدمة لا تقرأ الرسائل ولا ترسل شيئاً؛ تفعل شيئاً فقط بعد ضغط المستخدم على خيار من القائمة.
 */
class ShortsAccessibilityService : AccessibilityService() {
    private var overlay: ShortsOverlay? = null
    private var lastCheck = 0L
    private var busy = false
    private val handler = Handler(Looper.getMainLooper())

    override fun onServiceConnected() {
        super.onServiceConnected()
        overlay = ShortsOverlay(this) { action -> startCapture(action) }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        val pkg = event.packageName?.toString()
        if (pkg == null || pkg !in ShortsCues.packages) {
            overlay?.hide()
            return
        }
        val now = SystemClock.uptimeMillis()
        if (now - lastCheck < CHECK_EVERY_MS) return
        lastCheck = now
        val root = rootInActiveWindow
        val onShort = root != null && root.packageName?.toString() == pkg && ShortsCues.onScreen(root, pkg)
        if (onShort) overlay?.show() else overlay?.hide()
    }

    override fun onInterrupt() {
        overlay?.hide()
    }

    override fun onDestroy() {
        overlay?.hide()
        overlay = null
        super.onDestroy()
    }

    private fun startCapture(action: ShortsAction) {
        if (busy) return
        busy = true
        overlay?.setHiddenForCapture(true)
        // ننتظر لحظة حتى يختفي الزر من الشاشة قبل الالتقاط.
        handler.postDelayed({
            ShortsCapture.capture(this) { bitmap ->
                overlay?.setHiddenForCapture(false)
                busy = false
                if (bitmap == null) {
                    toast(R.string.shorts_capture_failed)
                    return@capture
                }
                val uri = ShortsCapture.save(this, bitmap)
                if (uri == null) {
                    toast(R.string.shorts_save_failed)
                    return@capture
                }
                when (action) {
                    ShortsAction.DOWNLOAD -> toast(R.string.shorts_saved)
                    ShortsAction.SEND_PERSON -> ShortsCapture.share(this, uri, null)
                    ShortsAction.SEND_STATUS -> ShortsCapture.share(this, uri, ShortsCues.WHATSAPP)
                }
            }
        }, CAPTURE_DELAY_MS)
    }

    private fun toast(message: Int) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    }

    private companion object {
        const val CHECK_EVERY_MS = 350L
        const val CAPTURE_DELAY_MS = 180L
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
