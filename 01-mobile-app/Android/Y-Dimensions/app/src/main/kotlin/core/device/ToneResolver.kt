// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import android.content.Context
import android.media.RingtoneManager
import android.net.Uri
import com.yousuf.toolkit.R

/**
 * يحوّل قيمة النغمة المحفوظة إلى Uri صوت صالح:
 * - "" أو "app" أو "device": نغمة المنبه الافتراضية للجهاز.
 * - "raw:adhan_01": تسجيل أذان مدمج داخل التطبيق (res/raw).
 * - أي قيمة أخرى: Uri من منتقي نغمات الجهاز (content://...).
 */
object ToneResolver {
    fun resolve(context: Context, value: String): Uri {
        val default = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        if (value.startsWith("raw:")) {
            val name = value.removePrefix("raw:")
            val id = context.resources.getIdentifier(name, "raw", context.packageName)
            return if (id != 0) {
                Uri.parse("android.resource://" + context.packageName + "/" + id)
            } else {
                default
            }
        }
        if (value.isBlank() || value == "app" || value == "device") return default
        return runCatching { Uri.parse(value) }.getOrDefault(default)
    }

    /** الاسم المعروض للنغمة الحالية في الإعدادات. */
    fun label(context: Context, value: String): String = when {
        value.startsWith("raw:") -> {
            val n = value.removePrefix("raw:").removePrefix("adhan_")
            context.getString(R.string.tone_adhan_n, n)
        }
        value.isBlank() || value == "app" || value == "device" -> context.getString(R.string.tone_default)
        else -> context.getString(R.string.tone_from_device)
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
