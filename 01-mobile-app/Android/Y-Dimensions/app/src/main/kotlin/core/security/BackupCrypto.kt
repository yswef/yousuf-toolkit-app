// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.security

import java.io.ByteArrayOutputStream
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * نسخ احتياطية مشفّرة بامتداد خاص بالتطبيق (.ydbackup).
 *
 * بنية الملف: [YDB1 (4 بايت)] [طول الملح 1 بايت] [الملح] [IV 12 بايت] [النص المشفّر + وسم GCM]
 * الاشتقاق: PBKDF2WithHmacSHA256 (120 ألف تكرار) والتشفير AES-GCM — محمولة بين الأجهزة
 * بكلمة المرور وحدها (لا تعتمد على مفتاح الجهاز).
 */
object BackupCrypto {
    private val MAGIC = byteArrayOf('Y'.code.toByte(), 'D'.code.toByte(), 'B'.code.toByte(), '1'.code.toByte())
    private const val SALT_LEN = 16
    private const val IV_LEN = 12
    private const val ITERATIONS = 120_000
    private const val KEY_BITS = 256
    private const val TAG_BITS = 128

    fun seal(password: CharArray, plain: ByteArray): ByteArray {
        val salt = ByteArray(SALT_LEN).also { SecureRandom().nextBytes(it) }
        val iv = ByteArray(IV_LEN).also { SecureRandom().nextBytes(it) }
        val key = deriveKey(password, salt)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key, GCMParameterSpec(TAG_BITS, iv))
        val sealed = cipher.doFinal(plain)
        val out = ByteArrayOutputStream(MAGIC.size + 1 + SALT_LEN + IV_LEN + sealed.size)
        out.write(MAGIC)
        out.write(SALT_LEN)
        out.write(salt)
        out.write(iv)
        out.write(sealed)
        return out.toByteArray()
    }

    /** يُعيد النص الأصلي أو null إذا كان الملف تالفاً أو كلمة المرور خاطئة. */
    fun open(password: CharArray, data: ByteArray): ByteArray? = runCatching {
        require(data.size > MAGIC.size + 1 + SALT_LEN + IV_LEN) { "ملف قصير" }
        require(data.copyOfRange(0, MAGIC.size).contentEquals(MAGIC)) { "صيغة غير معروفة" }
        var i = MAGIC.size
        val saltLen = data[i].toInt()
        i++
        require(saltLen == SALT_LEN) { "ملح غير صالح" }
        val salt = data.copyOfRange(i, i + SALT_LEN); i += SALT_LEN
        val iv = data.copyOfRange(i, i + IV_LEN); i += IV_LEN
        val sealed = data.copyOfRange(i, data.size)
        val key = deriveKey(password, salt)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(TAG_BITS, iv))
        cipher.doFinal(sealed)
    }.getOrNull()

    private fun deriveKey(password: CharArray, salt: ByteArray): SecretKeySpec {
        val factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
        val spec = PBEKeySpec(password, salt, ITERATIONS, KEY_BITS)
        val key = factory.generateSecret(spec).encoded
        spec.clearPassword()
        return SecretKeySpec(key, "AES")
    }
}
