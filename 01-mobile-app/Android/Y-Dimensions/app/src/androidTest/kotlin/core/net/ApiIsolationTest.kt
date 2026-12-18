// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.net

import androidx.test.ext.junit.runners.AndroidJUnit4
import java.net.InetAddress
import java.net.ServerSocket
import java.util.concurrent.CopyOnWriteArrayList
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class ApiIsolationTest {
    @Test
    fun healthChecksUseTheirOwnCredentialWithoutChangingTheActiveAccount() {
        val requests = CopyOnWriteArrayList<List<String>>()
        val server = ServerSocket(0, 2, InetAddress.getByName("127.0.0.1"))
        server.soTimeout = 15000
        val listener = Thread {
            try {
                repeat(2) {
                    server.accept().use { socket ->
                        val reader = socket.getInputStream().bufferedReader()
                        val lines = mutableListOf<String>()
                        while (true) {
                            val line = reader.readLine() ?: break
                            if (line.isEmpty()) break
                            lines.add(line)
                        }
                        requests.add(lines)
                        val body = "{\"ok\":true}"
                        val response = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n$body"
                        socket.getOutputStream().write(response.toByteArray(Charsets.UTF_8))
                    }
                }
            } catch (_: Exception) { }
        }.apply { start() }
        val previous = Api.appToken
        try {
            Api.appToken = "active-account-token"
            val base = "http://127.0.0.1:${server.localPort}"
            runBlocking {
                assertEquals("ok", Api.health(base, "other-account-token"))
                assertEquals("ok", Api.health(base, ""))
            }
            listener.join(5000)
            assertEquals(2, requests.size)
            assertTrue(requests[0][0].contains("/api/v1/status"))
            assertTrue(requests[0].any { it.equals("X-App-Token: other-account-token", ignoreCase = true) })
            assertFalse(requests[1].any { it.startsWith("X-App-Token:", ignoreCase = true) })
            assertEquals("active-account-token", Api.appToken)
        } finally {
            Api.appToken = previous
            server.close()
            listener.join(1000)
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
