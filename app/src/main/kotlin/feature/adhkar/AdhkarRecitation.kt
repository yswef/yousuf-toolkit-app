// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.adhkar

import android.content.Context
import android.media.MediaPlayer
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * مشغّل تلاوة الأذكار الحقيقية (صوت مشاري العفاسي — ملفات res/raw).
 * يحلّ محل صوت Google TTS كصوت أساسي، مع إمكانية النطق النصي كخيار ثانوي.
 */
class AdhkarRecitation(private val context: Context) {
    var isPlaying by mutableStateOf(false)
        private set
    var positionMs by mutableIntStateOf(0)
        private set
    var durationMs by mutableIntStateOf(0)
        private set
    var playingRes by mutableIntStateOf(0)
        private set

    private var player: MediaPlayer? = null

    /** تشغيل/إيقاف مبدّل: إن كان نفس الملف يُشغَّل/يُوقَف، وإلا يبدأ ملفاً جديداً. */
    fun toggle(resId: Int) {
        if (resId == 0) return
        if (playingRes == resId && isPlaying) {
            pause()
        } else {
            play(resId)
        }
    }

    fun play(resId: Int) {
        if (resId == 0) return
        if (playingRes != resId || player == null) {
            release()
            player = MediaPlayer.create(context, resId).also { p ->
                if (p == null) return
                durationMs = p.duration
                p.setOnCompletionListener {
                    isPlaying = false
                    positionMs = 0
                    p.seekTo(0)
                }
            }
            playingRes = resId
        }
        player?.let {
            it.start()
            isPlaying = true
            durationMs = it.duration
        }
    }

    fun pause() {
        player?.let { if (it.isPlaying) it.pause() }
        isPlaying = false
    }

    fun stop() {
        player?.let {
            if (it.isPlaying) it.stop()
            runCatching { it.release() }
        }
        player = null
        isPlaying = false
        positionMs = 0
        playingRes = 0
        durationMs = 0
    }

    fun seekTo(ms: Int) {
        player?.let {
            it.seekTo(ms)
            positionMs = ms
        }
    }

    /** يُستدعى من حلقة زمنية أثناء التشغيل لتحديث المؤشر. */
    fun tick() {
        player?.let { if (it.isPlaying) positionMs = it.currentPosition }
    }

    fun release() {
        player?.let { runCatching { it.release() } }
        player = null
        isPlaying = false
    }

    fun shutdown() = stop()
}

/** ثوانٍ → "m:ss" للعرض. */
fun formatRecitationTime(ms: Int): String {
    val total = (ms / 1000).coerceAtLeast(0)
    return "%d:%02d".format(total / 60, total % 60)
}
