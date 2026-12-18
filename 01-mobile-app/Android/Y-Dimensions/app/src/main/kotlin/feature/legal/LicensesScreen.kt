// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.legal

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.ScreenScaffold

private data class OssNotice(val name: String, val license: String, val copyright: String)

/**
 * شاشة التراخيص: ترخيص التطبيق + إشعارات المصادر المفتوحة (Third-party licenses)
 * وحقوق المستخدم — مرجع قانوني مبسّط بلا نصوص مطولة.
 */
@Composable
fun LicensesScreen(onBack: () -> Unit) {
    val notices = listOf(
        OssNotice("Kotlin & Kotlin Standard Library", "Apache License 2.0", "© JetBrains s.r.o. and Kotlin Programming Language contributors"),
        OssNotice("Android Jetpack (Compose, Activity, Core, Lifecycle)", "Apache License 2.0", "© The Android Open Source Project"),
        OssNotice("Material Components for Android / Material Icons", "Apache License 2.0", "© The Android Open Source Project"),
        OssNotice("AndroidX Test / JUnit", "Eclipse Public License 1.0 / MIT", "© JUnit contributors")
    )
    ScreenScaffold(title = stringResource(R.string.licenses_title), onBack = onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                stringResource(R.string.licenses_app_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
            InfoCard(text = stringResource(R.string.licenses_app_terms))
            Text(
                stringResource(R.string.licenses_oss_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
            notices.forEach { n ->
                androidx.compose.material3.Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(n.name, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                        Text(n.license, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                        Text(n.copyright, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            Text(
                stringResource(R.string.licenses_rights_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
            Text(stringResource(R.string.licenses_rights_body), style = MaterialTheme.typography.bodySmall)
            Text(
                stringResource(R.string.v3_developer_info, "يوسف الحمزي", "yswefalhmzy@gmail.com"),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
