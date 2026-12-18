package feature.apps

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.InfoTone
import core.design.ScreenScaffold
import core.net.Api
import core.net.SiblingApp
import data.local.LocalStore

/** كتاب «تطبيقات أخرى»: تطبيقات المطوّر المسجلة في اللوحة الأم (وما في إعدادات التطبيق كاحتياط). */
@Composable
fun SiblingAppsScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    val context = LocalContext.current
    var apps by remember { mutableStateOf<List<SiblingApp>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(store.serverUrl, store.appToken) {
        loading = true
        val configured = store.config.sisterApps.map { SiblingApp(it.name, "", "", "", it.url) }
        val remote = runCatching { Api.siblingApps(Api.normalizeBase(store.serverUrl)) }.getOrDefault(emptyList())
        apps = (remote + configured).filter { it.name.isNotBlank() }.distinctBy { it.name }
        loading = false
    }

    ScreenScaffold(title = stringResource(R.string.feature_other_apps), onBack = onBack) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (loading) {
                item { CircularProgressIndicator() }
            } else if (apps.isEmpty()) {
                item { InfoCard(text = stringResource(R.string.v3_sister_apps_empty), tone = InfoTone.INFO) }
            }
            items(apps, key = { it.name }) { app ->
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(app.name, style = MaterialTheme.typography.titleMedium)
                        if (app.summary.isNotBlank()) {
                            Text(app.summary, style = MaterialTheme.typography.bodyMedium)
                        }
                        if (app.version.isNotBlank()) {
                            Text(app.version, style = MaterialTheme.typography.labelSmall)
                        }
                        if (app.url.isNotBlank()) {
                            OutlinedButton(onClick = {
                                runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(app.url))) }
                            }) { Text(stringResource(R.string.apps_open)) }
                        }
                    }
                }
            }
        }
    }
}
