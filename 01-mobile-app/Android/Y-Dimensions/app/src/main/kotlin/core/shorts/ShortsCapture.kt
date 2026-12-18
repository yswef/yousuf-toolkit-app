// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.shorts

import android.accessibilityservice.AccessibilityService
import android.content.ClipData
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.os.Environment
import android.provider.MediaStore
import android.view.Display
import android.widget.Toast
import com.yousuf.toolkit.R

/**
 * التقاط الشاشة كما تظهر للمستخدم، ثم حفظها في الصور، ثم مشاركتها.
 * لا يحمّل هذا الكود ملف الفيديو الأصلي؛ يحفظ ما يظهر على الشاشة الآن.
 */
object ShortsCapture {
    private const val FOLDER = "Y-Dimensions"

    fun capture(service: AccessibilityService, onBitmap: (Bitmap?) -> Unit) {
        service.takeScreenshot(
            Display.DEFAULT_DISPLAY,
            service.mainExecutor,
            object : AccessibilityService.TakeScreenshotCallback {
                override fun onSuccess(result: AccessibilityService.ScreenshotResult) {
                    val buffer = result.hardwareBuffer
                    val bitmap = runCatching {
                        Bitmap.wrapHardwareBuffer(buffer, result.colorSpace)?.copy(Bitmap.Config.ARGB_8888, false)
                    }.getOrNull()
                    buffer.close()
                    onBitmap(bitmap)
                }

                override fun onFailure(errorCode: Int) {
                    onBitmap(null)
                }
            }
        )
    }

    /** يحفظ PNG في Pictures/Y-Dimensions عبر MediaStore، فلا يحتاج صلاحية تخزين عامة. */
    fun save(context: Context, bitmap: Bitmap): android.net.Uri? {
        val resolver = context.contentResolver
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, "yd_" + System.currentTimeMillis() + ".png")
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/" + FOLDER)
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return null
        val written = runCatching {
            resolver.openOutputStream(uri)?.use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) } ?: false
        }.getOrDefault(false)
        if (!written) {
            resolver.delete(uri, null, null)
            return null
        }
        resolver.update(
            uri,
            ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) },
            null,
            null
        )
        return uri
    }

    /** مشاركة الصورة. إن طُلب تطبيق معيّن (واتساب) ولم يكن مثبتاً، تُفتح قائمة المشاركة العامة مع تنبيه. */
    fun share(context: Context, uri: android.net.Uri, targetPackage: String?) {
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "image/png"
            putExtra(Intent.EXTRA_STREAM, uri)
            clipData = ClipData.newRawUri("", uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        if (targetPackage != null) {
            val installed = listOf(targetPackage, ShortsCues.WHATSAPP_BUSINESS)
                .firstOrNull { isInstalled(context, it) }
            if (installed != null) {
                send.setPackage(installed)
                context.startActivity(send.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                return
            }
            Toast.makeText(context, R.string.shorts_target_missing, Toast.LENGTH_LONG).show()
        }
        val chooser = Intent.createChooser(send, context.getString(R.string.shorts_chooser_title))
        context.startActivity(chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    private fun isInstalled(context: Context, pkg: String): Boolean =
        runCatching { context.packageManager.getPackageInfo(pkg, 0) }.isSuccess
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
