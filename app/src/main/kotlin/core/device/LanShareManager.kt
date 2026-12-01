package core.device

import android.content.Context
import android.os.Environment
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.File
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.Mac
import java.security.spec.KeySpec
import java.util.Base64
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.CipherInputStream
import javax.crypto.CipherOutputStream
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

data class NearbySharePeer(val name: String, val host: String, val port: Int)
data class NearbyShareOffer(val id: String, val sender: String, val fileName: String, val size: Long)

/** Local-network transfer with a one-time code, receiver approval, AES-GCM payload encryption, and hash verification. */
class LanShareManager(context: Context) {
    private val appContext = context.applicationContext
    var peers by mutableStateOf<List<NearbySharePeer>>(emptyList())
        private set
    var receiving by mutableStateOf(false)
        private set
    var receiveCode by mutableStateOf("")
        private set
    var incomingOffer by mutableStateOf<NearbyShareOffer?>(null)
        private set
    var status by mutableStateOf("")
        private set
    var progress by mutableFloatStateOf(0f)
        private set

    private var receiverJob: Job? = null
    private var server: ServerSocket? = null
    private var pendingDecision: CompletableDeferred<Boolean>? = null
    @Volatile private var closed = false

    fun startReceiving(scope: CoroutineScope, deviceName: String) {
        if (receiving) return
        closed = false
        receiveCode = java.math.BigInteger(1, ByteArray(8).also(SecureRandom()::nextBytes)).mod(java.math.BigInteger("900000000000")).add(java.math.BigInteger("100000000000")).toString()
        status = "بدء استقبال آمن عبر الشبكة المحلية…"
        receiverJob = scope.launch(Dispatchers.IO) {
            try {
                ServerSocket(0).use { tcp ->
                    tcp.soTimeout = 900
                    server = tcp
                    receiving = true
                    status = "الجهاز جاهز للاستقبال. أعطِ رمز الجلسة للمرسل بعد اكتشاف الجهاز."
                    val discovery = launch(Dispatchers.IO) {
                        DatagramSocket(null).use { udp ->
                            udp.reuseAddress = true
                            udp.bind(InetSocketAddress(DISCOVERY_PORT))
                            udp.soTimeout = 900
                            val buffer = ByteArray(512)
                            while (isActive && !closed) {
                                try {
                                    val packet = DatagramPacket(buffer, buffer.size)
                                    udp.receive(packet)
                                    val request = String(packet.data, packet.offset, packet.length, Charsets.UTF_8)
                                    if (request != DISCOVER_REQUEST) continue
                                    val response = JSONObject()
                                        .put("app", "y-dimension-share")
                                        .put("name", deviceName.take(48))
                                        .put("port", tcp.localPort)
                                        .toString().toByteArray(Charsets.UTF_8)
                                    udp.send(DatagramPacket(response, response.size, packet.address, packet.port))
                                } catch (_: java.net.SocketTimeoutException) { }
                            }
                        }
                    }
                    try {
                        while (isActive && !closed) {
                            try {
                                val client = tcp.accept()
                                launch(Dispatchers.IO) { receiveOne(client) }
                            } catch (_: java.net.SocketTimeoutException) { }
                        }
                    } finally {
                        discovery.cancelAndJoin()
                    }
                }
            } catch (t: Throwable) {
                if (!closed) status = "تعذر بدء الاستقبال: ${t.message.orEmpty()}"
            } finally {
                receiving = false
                receiveCode = ""
                server = null
            }
        }
    }

    fun stopReceiving() {
        closed = true
        pendingDecision?.complete(false)
        pendingDecision = null
        receiverJob?.cancel()
        runCatching { server?.close() }
        server = null
        receiving = false
        receiveCode = ""
        incomingOffer = null
        status = "أُوقف استقبال الشبكة المحلية."
    }

    fun discover(scope: CoroutineScope) {
        status = "جارٍ البحث عن أجهزة على شبكة Wi-Fi نفسها…"
        scope.launch(Dispatchers.IO) {
            val found = LinkedHashMap<String, NearbySharePeer>()
            runCatching {
                DatagramSocket().use { socket ->
                    socket.broadcast = true
                    socket.soTimeout = 350
                    val bytes = DISCOVER_REQUEST.toByteArray(Charsets.UTF_8)
                    val targets = linkedSetOf(InetAddress.getByName("255.255.255.255"))
                    runCatching {
                        val interfaces = NetworkInterface.getNetworkInterfaces()
                        while (interfaces.hasMoreElements()) {
                            val network = interfaces.nextElement()
                            if (!network.isUp || network.isLoopback) continue
                            network.interfaceAddresses.mapNotNullTo(targets) { it.broadcast }
                        }
                    }
                    targets.forEach { target -> runCatching { socket.send(DatagramPacket(bytes, bytes.size, target, DISCOVERY_PORT)) } }
                    val deadline = System.currentTimeMillis() + DISCOVERY_WINDOW_MS
                    val buffer = ByteArray(1024)
                    while (System.currentTimeMillis() < deadline) {
                        try {
                            val response = DatagramPacket(buffer, buffer.size)
                            socket.receive(response)
                            val json = JSONObject(String(response.data, response.offset, response.length, Charsets.UTF_8))
                            if (json.optString("app") != "y-dimension-share") continue
                            val host = response.address.hostAddress ?: continue
                            val port = json.optInt("port").takeIf { it in 1..65535 } ?: continue
                            found["$host:$port"] = NearbySharePeer(json.optString("name", "Y-Dimension"), host, port)
                        } catch (_: java.net.SocketTimeoutException) { }
                    }
                }
            }.onFailure { status = "فشل اكتشاف الأجهزة: ${it.message.orEmpty()}" }
            peers = found.values.toList()
            if (found.isEmpty()) status = "لم يظهر جهاز مستعد للاستقبال على شبكة Wi-Fi نفسها."
            else status = "تم العثور على ${found.size} جهاز قريب."
        }
    }

    suspend fun sendFile(peer: NearbySharePeer, source: File, code: String): Boolean = withContext(Dispatchers.IO) {
        val pin = code.mapNotNull { char -> char.digitToIntOrNull()?.digitToChar() }.joinToString("")
        if (pin.length != 12 || !source.isFile || source.length() > MAX_FILE_BYTES) {
            status = "تحقق من رمز الاستقبال واختر ملفاً صالحاً لا يتجاوز 2 جيجابايت."
            return@withContext false
        }
        val transferId = UUID.randomUUID().toString()
        val temp = File(appContext.cacheDir, "lan-$transferId.enc")
        try {
            status = "تشفير الملف قبل الإرسال…"
            val salt = ByteArray(16).also(SecureRandom()::nextBytes)
            val iv = ByteArray(12).also(SecureRandom()::nextBytes)
            val digest = sha256(source)
            val secret = deriveKey(pin, salt)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding").apply {
                init(Cipher.ENCRYPT_MODE, secret, GCMParameterSpec(128, iv))
            }
            source.inputStream().buffered().use { input -> CipherOutputStream(temp.outputStream().buffered(), cipher).use { output -> input.copyTo(output) } }
            Socket().use { socket ->
                socket.connect(InetSocketAddress(peer.host, peer.port), 8_000)
                socket.soTimeout = 5 * 60_000
                val output = BufferedOutputStream(socket.getOutputStream())
                val headerName = source.name.take(180)
                val saltText = Base64.getEncoder().encodeToString(salt)
                val ivText = Base64.getEncoder().encodeToString(iv)
                val proofData = listOf(headerName, source.length(), temp.length(), saltText, ivText, digest).joinToString("|")
                val header = JSONObject()
                    .put("name", headerName)
                    .put("size", source.length())
                    .put("encryptedSize", temp.length())
                    .put("salt", saltText)
                    .put("iv", ivText)
                    .put("sha256", digest)
                    .put("proof", Base64.getEncoder().encodeToString(hmac(secret, proofData)))
                    .toString()
                output.write((header + "\n").toByteArray(Charsets.UTF_8))
                output.flush()
                val response = readLine(socket.getInputStream())
                if (response != "ACCEPT") {
                    status = if (response == "REJECT") "تم رفض الملف أو انتهت مهلة الموافقة." else "لم يقبل جهاز الاستقبال هذا النقل."
                    return@withContext false
                }
                status = "جارٍ إرسال الملف المشفّر…"
                progress = 0f
                temp.inputStream().buffered().use { input ->
                    val chunk = ByteArray(64 * 1024)
                    var sent = 0L
                    while (true) {
                        val read = input.read(chunk)
                        if (read < 0) break
                        output.write(chunk, 0, read)
                        sent += read
                        progress = sent.toFloat() / temp.length().coerceAtLeast(1L)
                    }
                }
                output.flush()
                socket.shutdownOutput()
            }
            status = "اكتمل الإرسال المشفّر إلى ${peer.name}."
            progress = 1f
            true
        } catch (t: Throwable) {
            status = "فشل الإرسال: ${t.message.orEmpty()}"
            false
        } finally {
            temp.delete()
        }
    }

    fun acceptOffer(accept: Boolean) {
        pendingDecision?.complete(accept)
        pendingDecision = null
        incomingOffer = null
    }

    fun close() = stopReceiving()

    private suspend fun receiveOne(socket: Socket) {
        socket.use { client ->
            client.soTimeout = 5 * 60_000
            try {
                val input = BufferedInputStream(client.getInputStream())
                val headerText = readLine(input)
                val header = JSONObject(headerText)
                val rawName = header.optString("name", "received.bin").take(180)
                val name = safeFileName(rawName)
                val size = header.optLong("size", -1L)
                val encryptedSize = header.optLong("encryptedSize", -1L)
                val pin = receiveCode
                if (!receiving || pin.length != 12 || size !in 1..MAX_FILE_BYTES || encryptedSize !in 1..(MAX_FILE_BYTES + 64)) {
                    client.getOutputStream().write("REJECT\n".toByteArray())
                    return
                }
                val salt = Base64.getDecoder().decode(header.getString("salt"))
                val iv = Base64.getDecoder().decode(header.getString("iv"))
                val expectedHash = header.getString("sha256")
                val proofData = listOf(rawName, size, encryptedSize, header.getString("salt"), header.getString("iv"), expectedHash).joinToString("|")
                val key = deriveKey(pin, salt)
                val suppliedProof = Base64.getDecoder().decode(header.getString("proof"))
                if (!MessageDigest.isEqual(hmac(key, proofData), suppliedProof)) {
                    client.getOutputStream().write("REJECT\n".toByteArray())
                    return
                }
                if (incomingOffer != null) {
                    client.getOutputStream().write("REJECT\n".toByteArray())
                    return
                }
                val offer = NearbyShareOffer(UUID.randomUUID().toString(), client.inetAddress.hostAddress ?: "Nearby device", name, size)
                incomingOffer = offer
                status = "طلب ملف وارد من ${offer.sender}: ${offer.fileName}"
                val decision = CompletableDeferred<Boolean>()
                pendingDecision = decision
                val accepted = withTimeoutOrNull(60_000) { decision.await() } ?: false
                if (!accepted) {
                    client.getOutputStream().write("REJECT\n".toByteArray())
                    status = "تم رفض النقل الوارد."
                    return
                }
                val downloadRoot = File(appContext.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: appContext.filesDir, "Y-Dimension-Received").apply { mkdirs() }
                val encrypted = File(appContext.cacheDir, "receive-${offer.id}.enc")
                val output = client.getOutputStream().buffered()
                output.write("ACCEPT\n".toByteArray())
                output.flush()
                val fileOutput = BufferedOutputStream(encrypted.outputStream())
                var received = 0L
                val chunk = ByteArray(64 * 1024)
                while (received < encryptedSize) {
                    val count = input.read(chunk, 0, minOf(chunk.size.toLong(), encryptedSize - received).toInt())
                    if (count < 0) throw java.io.EOFException("Connection ended before transfer completed")
                    fileOutput.write(chunk, 0, count)
                    received += count
                    progress = received.toFloat() / encryptedSize.coerceAtLeast(1L)
                }
                fileOutput.close()
                val destination = uniqueFile(downloadRoot, name)
                val cipher = Cipher.getInstance("AES/GCM/NoPadding").apply {
                    init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, iv))
                }
                CipherInputStream(encrypted.inputStream().buffered(), cipher).use { source -> destination.outputStream().buffered().use { target -> source.copyTo(target) } }
                encrypted.delete()
                if (destination.length() != size || sha256(destination) != expectedHash) {
                    destination.delete()
                    throw SecurityException("File integrity check failed")
                }
                status = "استُلم ${destination.name} وحُفظ داخل مجلد Y-Dimension-Received."
                progress = 1f
            } catch (t: Throwable) {
                status = "تعذر استلام الملف: ${t.message.orEmpty()}"
            } finally {
                incomingOffer = null
                pendingDecision = null
            }
        }
    }

    private fun deriveKey(pin: String, salt: ByteArray): SecretKeySpec {
        val spec: KeySpec = PBEKeySpec(pin.toCharArray(), salt, 180_000, 256)
        val bytes = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        return SecretKeySpec(bytes, "AES")
    }

    private fun hmac(key: SecretKeySpec, message: String): ByteArray = Mac.getInstance("HmacSHA256").run {
        init(SecretKeySpec(key.encoded, "HmacSHA256"))
        doFinal(message.toByteArray(Charsets.UTF_8))
    }

    private fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().buffered().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    private fun readLine(input: java.io.InputStream): String {
        val bytes = ArrayList<Byte>()
        while (bytes.size < 4096) {
            val next = input.read()
            if (next < 0 || next == '\n'.code) break
            if (next != '\r'.code) bytes.add(next.toByte())
        }
        return bytes.toByteArray().toString(Charsets.UTF_8)
    }

    private fun safeFileName(value: String): String = value.substringAfterLast('/').substringAfterLast('\\').replace(Regex("[^A-Za-z0-9._() -]"), "_").take(120).ifBlank { "received-file.bin" }

    private fun uniqueFile(folder: File, name: String): File {
        var candidate = File(folder, safeFileName(name))
        var index = 1
        while (candidate.exists()) {
            val base = candidate.nameWithoutExtension
            val extension = candidate.extension.takeIf { it.isNotBlank() }?.let { ".$it" }.orEmpty()
            candidate = File(folder, "$base ($index)$extension")
            index++
        }
        return candidate
    }

    companion object {
        private const val DISCOVERY_PORT = 43818
        private const val DISCOVER_REQUEST = "YDIMENSION_DISCOVER_V1"
        private const val DISCOVERY_WINDOW_MS = 3_000L
        private const val MAX_FILE_BYTES = 2L * 1024 * 1024 * 1024
    }
}
