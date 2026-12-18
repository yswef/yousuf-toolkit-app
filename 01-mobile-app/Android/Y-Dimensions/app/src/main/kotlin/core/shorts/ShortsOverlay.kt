// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.shorts

import android.content.Context
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.annotation.StringRes
import com.yousuf.toolkit.R

enum class ShortsAction(@StringRes val label: Int) {
    DOWNLOAD(R.string.shorts_action_download),
    SEND_PERSON(R.string.shorts_action_send_person),
    SEND_STATUS(R.string.shorts_action_send_status)
}

/**
 * الزر العائم وقائمته. يُضاف عبر TYPE_ACCESSIBILITY_OVERLAY، فلا يحتاج صلاحية "الظهور فوق التطبيقات".
 * يُخفى مؤقتاً أثناء الالتقاط حتى لا يظهر في الصورة.
 */
class ShortsOverlay(
    private val context: Context,
    private val onPick: (ShortsAction) -> Unit
) {
    private val windowManager = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val density = context.resources.displayMetrics.density
    private val root = FrameLayout(context)
    private val menu = LinearLayout(context)
    private val fab = TextView(context)
    private var attached = false
    private var menuOpen = false

    init {
        fab.apply {
            text = "⬇"
            gravity = Gravity.CENTER
            textSize = 22f
            setTextColor(Color.WHITE)
            contentDescription = context.getString(R.string.shorts_fab_desc)
            background = shape(GradientDrawable.OVAL, 0xFF7B2FF7.toInt(), 0)
            setOnClickListener { toggleMenu() }
        }

        menu.apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            background = shape(GradientDrawable.RECTANGLE, 0xF21D1B29.toInt(), 16)
            setPadding(dp(8), dp(8), dp(8), dp(8))
        }
        ShortsAction.values().forEach { action -> menu.addView(menuItem(action)) }

        val column = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.END
        }
        column.addView(menu, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
            bottomMargin = dp(10)
        })
        column.addView(fab, LinearLayout.LayoutParams(dp(56), dp(56)))
        root.addView(column, FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT))
    }

    fun show() {
        if (attached) return
        runCatching {
            windowManager.addView(root, params())
            attached = true
        }
    }

    fun hide() {
        if (!attached) return
        runCatching { windowManager.removeViewImmediate(root) }
        attached = false
        closeMenu()
    }

    /** إخفاء مؤقت أثناء الالتقاط حتى لا يظهر الزر في الصورة. */
    fun setHiddenForCapture(hidden: Boolean) {
        root.visibility = if (hidden) View.GONE else View.VISIBLE
    }

    private fun toggleMenu() {
        menuOpen = !menuOpen
        menu.visibility = if (menuOpen) View.VISIBLE else View.GONE
    }

    private fun closeMenu() {
        menuOpen = false
        menu.visibility = View.GONE
    }

    private fun menuItem(action: ShortsAction): TextView = TextView(context).apply {
        text = context.getString(action.label)
        setTextColor(Color.WHITE)
        textSize = 15f
        gravity = Gravity.END or Gravity.CENTER_VERTICAL
        setPadding(dp(14), dp(12), dp(14), dp(12))
        minWidth = dp(220)
        background = shape(GradientDrawable.RECTANGLE, 0x33FFFFFF, 12)
        setOnClickListener {
            closeMenu()
            onPick(action)
        }
        val margin = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT)
        margin.bottomMargin = dp(6)
        layoutParams = margin
    }

    private fun params(): WindowManager.LayoutParams = WindowManager.LayoutParams(
        ViewGroup.LayoutParams.WRAP_CONTENT,
        ViewGroup.LayoutParams.WRAP_CONTENT,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
        PixelFormat.TRANSLUCENT
    ).apply {
        gravity = Gravity.BOTTOM or Gravity.END
        x = dp(16)
        y = dp(120)
    }

    private fun shape(kind: Int, color: Int, radiusDp: Int): GradientDrawable =
        GradientDrawable().apply {
            shape = kind
            setColor(color)
            if (kind == GradientDrawable.RECTANGLE) cornerRadius = dp(radiusDp).toFloat()
        }

    private fun dp(value: Int): Int = (value * density).toInt()
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
