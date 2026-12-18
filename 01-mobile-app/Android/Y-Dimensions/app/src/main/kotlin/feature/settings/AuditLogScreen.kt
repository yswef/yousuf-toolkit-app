// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.design.V3Group
import core.design.V3Row
import data.local.LocalStore
import java.text.DateFormat
import java.util.Date

@Composable
fun AuditLogScreen(onBack: () -> Unit) {
    val store = LocalStore.current
    ScreenScaffold(title = stringResource(R.string.audit_title), onBack = onBack) { padding ->
        if (store.auditLog.isEmpty()) {
            Column(Modifier.fillMaxSize().padding(padding).padding(24.dp)) {
                Text(
                    stringResource(R.string.audit_empty),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            return@ScreenScaffold
        }
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Text(
                    stringResource(R.string.audit_title),
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold
                )
            }
            item {
                V3Group {
                    store.auditLog.forEachIndexed { index, entry ->
                        V3Row(
                            title = "${auditKind(entry.kind)} · ${auditAction(entry.action)}",
                            subtitle = entry.detail + " — " + DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT).format(Date(entry.at)),
                            divider = index > 0
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun auditKind(kind: String): String = when (kind) {
    "money" -> stringResource(R.string.audit_money)
    "journal" -> stringResource(R.string.audit_journal)
    else -> kind
}

@Composable
private fun auditAction(action: String): String = when (action) {
    "add" -> stringResource(R.string.audit_add)
    "edit" -> stringResource(R.string.audit_edit)
    "delete" -> stringResource(R.string.audit_delete)
    else -> action
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
