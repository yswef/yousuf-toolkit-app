package core.device

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import core.design.AppTheme
import core.design.UiMode

class BlockedFeatureActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val title = intent.getStringExtra(EXTRA_TITLE).orEmpty().ifBlank { "تم حظر هذا المحتوى" }
        val message = intent.getStringExtra(EXTRA_MESSAGE).orEmpty().ifBlank { "هذا التطبيق أو الجزء المحدد غير متاح الآن حسب حد الاستخدام." }
        setContent {
            AppTheme(mode = UiMode.PROFESSIONAL, dark = false) {
                BackHandler { returnToPreviousApp() }
                Surface(color = MaterialTheme.colorScheme.background) {
                    Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("⏳", style = MaterialTheme.typography.displayMedium)
                        Text(title, style = MaterialTheme.typography.headlineSmall)
                        Text(message, Modifier.padding(vertical = 16.dp), style = MaterialTheme.typography.bodyLarge)
                        Button(onClick = { returnToPreviousApp() }) { Text("رجوع") }
                    }
                }
            }
        }
    }

    private fun returnToPreviousApp() {
        intent.getStringExtra(EXTRA_PACKAGE)?.let { BlockingAccessibilityService.suppressReopenBriefly(it) }
        finish()
    }

    companion object {
        const val EXTRA_TITLE = "blocked_title"
        const val EXTRA_MESSAGE = "blocked_message"
        const val EXTRA_PACKAGE = "blocked_package"
    }
}
