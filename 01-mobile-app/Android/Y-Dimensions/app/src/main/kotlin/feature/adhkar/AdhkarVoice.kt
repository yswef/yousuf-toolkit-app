// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.adhkar

import android.content.Context
import android.speech.tts.TextToSpeech
import java.util.Locale

/**
 * يحوّل نص الذكر إلى صوت عربي عبر TextToSpeech — زر «استمع» يعمل بلا إنترنت
 * وبلا ملفات صوتية، ويُستعمل أيضاً لتشغيل الأذكار المنسوخة من المكتبة.
 */
class AdhkarVoice(context: Context) : TextToSpeech.OnInitListener {

    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)

    @Volatile
    private var ready = false

    override fun onInit(status: Int) {
        ready = status == TextToSpeech.SUCCESS
        if (ready) {
            tts?.setLanguage(Locale("ar"))
            tts?.setSpeechRate(0.92f)
        }
    }

    fun speak(text: String) {
        if (!ready || text.isBlank()) return
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "adhkar")
    }

    fun stop() {
        tts?.stop()
    }

    fun shutdown() {
        ready = false
        tts?.stop()
        tts?.shutdown()
        tts = null
    }
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
