// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.learn

import android.webkit.WebView
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import java.net.InetAddress
import java.net.ServerSocket
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicReference
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class LearningWebViewTest {
    @Test
    fun interactiveContentUsesTemporaryStorageWithoutNetworkOrFileAccess() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val context = instrumentation.targetContext
        val requests = AtomicInteger(0)
        val server = ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))
        server.soTimeout = 5000
        val listener = Thread {
            try { server.accept().use { requests.incrementAndGet() } } catch (_: Exception) { }
        }.apply { start() }
        val loaded = CountDownLatch(1)
        val evaluated = CountDownLatch(1)
        val result = AtomicReference<String>()
        var webView: WebView? = null
        try {
            instrumentation.runOnMainSync {
                val view = createLearningWebView(context)
                webView = view
                assertTrue(view.settings.javaScriptEnabled)
                assertFalse(view.settings.domStorageEnabled)
                assertFalse(view.settings.allowFileAccess)
                assertFalse(view.settings.allowContentAccess)
                assertTrue(view.settings.blockNetworkLoads)
                view.webViewClient = object : LearningWebViewClient(context) {
                    override fun onPageFinished(view: WebView, url: String) { loaded.countDown() }
                }
                val html = """<!doctype html><html><head></head><body>
                    <button id="lesson" onclick="localStorage.setItem('done','yes');this.textContent='done'">start</button>
                    <script>fetch('http://127.0.0.1:${server.localPort}/leak').catch(function(){});</script>
                    </body></html>"""
                view.loadDataWithBaseURL(null, prepareLearningHtml(html), "text/html", "UTF-8", null)
            }
            assertTrue("WebView did not finish loading", loaded.await(20, TimeUnit.SECONDS))
            instrumentation.runOnMainSync {
                webView!!.evaluateJavascript("document.getElementById('lesson').click(); localStorage.getItem('done')") {
                    result.set(it)
                    evaluated.countDown()
                }
            }
            assertTrue("JavaScript did not finish", evaluated.await(10, TimeUnit.SECONDS))
            assertEquals("\"yes\"", result.get())
            listener.join(6000)
            assertEquals(0, requests.get())
        } finally {
            server.close()
            webView?.let { view -> instrumentation.runOnMainSync { view.destroy() } }
            listener.join(1000)
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
