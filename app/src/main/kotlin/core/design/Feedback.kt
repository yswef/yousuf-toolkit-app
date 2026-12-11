// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.design

import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View

/**
 * تأكيد بصري وسمعي ولمسي فوري لكل حفظ ناجح: مؤثر صوتي + اهتزاز قصير.
 * يُستدعى من أي زر حفظ/إضافة/إنجاز عبر [onSaved] أو [onAction] أو [onDeleted].
 */
object Feedback {
    fun onSaved(view: View?, coin: Boolean = false) {
        SoundFx.play(if (coin) SoundFx.Fx.COIN else SoundFx.Fx.SUCCESS)
        haptic(view, HapticFeedbackConstants.LONG_PRESS)
    }

    fun onAction(view: View?) {
        SoundFx.play(SoundFx.Fx.TAP)
        haptic(view, HapticFeedbackConstants.CLOCK_TICK)
    }

    fun onDeleted(view: View?) {
        SoundFx.play(SoundFx.Fx.DELETE)
        haptic(view, HapticFeedbackConstants.LONG_PRESS)
    }

    private fun haptic(view: View?, fallback: Int) {
        val constant = if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else fallback
        view?.performHapticFeedback(constant)
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
