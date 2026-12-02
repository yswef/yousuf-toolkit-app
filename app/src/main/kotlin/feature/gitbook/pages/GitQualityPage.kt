// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.git.book.GitGuidance
import core.git.book.RepositoryScanner
import core.git.book.ScanResult
import core.git.book.SecretFinding
import feature.gitbook.BookCard
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookProgress
import feature.gitbook.BookSectionTitle
import feature.gitbook.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import feature.gitbook.formatBytes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/**
 * Quality & Security page.
 *
 * Everything runs locally: secret scanner (masked findings), sensitive file list,
 * large file detector, repository health/analytics and the honest status of LFS,
 * submodules, worktrees, SSH keys, hooks and aliases.
 */
@Composable
fun GitQualityScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var scan by remember { mutableStateOf<ScanResult?>(null) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<Throwable?>(null) }

    BookPage(state, stringResource(R.string.gitbook_quality_title), stringResource(R.string.gitbook_quality_sub), onBack) {
        item {
            OutlinedButton(
                onClick = {
                    val root = state.selected?.path?.let { File(it) }
                    if (root == null || !root.isDirectory) {
                        error = IllegalArgumentException(context.getString(R.string.gitbook_need_local_folder))
                        return@OutlinedButton
                    }
                    scope.launch {
                        busy = true
                        error = null
                        withContext(Dispatchers.IO) { runCatching { RepositoryScanner.scan(root) } }
                            .onSuccess { scan = it }
                            .onFailure { error = it }
                        busy = false
                    }
                },
                enabled = !busy,
                modifier = Modifier.padding(horizontal = 16.dp).fillMaxWidth()
            ) { Text(stringResource(R.string.gitbook_scan_now)) }
        }
        if (busy) item { BookProgress(stringResource(R.string.gitbook_scanning)) }
        // The scan is local only: nothing is uploaded, and secret values are
        // masked before they reach the screen.
        item { BookNote(stringResource(R.string.gitbook_scan_hint), Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        scan?.let { result ->
            item {
                BookCard {
                    Text(stringResource(R.string.gitbook_health), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(
                        stringResource(
                            when (result.health) {
                                ScanResult.Health.HEALTHY -> R.string.gitbook_health_ok
                                ScanResult.Health.NEEDS_ATTENTION -> R.string.gitbook_health_attention
                                ScanResult.Health.AT_RISK -> R.string.gitbook_health_risk
                            }
                        ),
                        style = MaterialTheme.typography.bodyMedium
                    )
                    MetaLine(stringResource(R.string.gitbook_scanned_files), result.scanned.toString())
                    MetaLine(stringResource(R.string.gitbook_total_size), formatBytes(result.totalBytes))
                    MetaLine(stringResource(R.string.gitbook_large_files), result.largeFiles.size.toString())
                    MetaLine(stringResource(R.string.gitbook_sensitive_files), result.sensitiveFiles.size.toString())
                    MetaLine(stringResource(R.string.gitbook_placeholders), result.placeholderFiles.size.toString())
                }
            }
            if (result.secrets.isEmpty() && result.sensitiveFiles.isEmpty() && result.largeFiles.isEmpty()) {
                item { BookNote(stringResource(R.string.gitbook_scan_clean), Tone.INFO) }
            }
            if (result.secrets.isNotEmpty()) {
                item { BookSectionTitle(stringResource(R.string.gitbook_secrets)) }
                items(result.secrets.take(100), key = { "s-${it.path}-${it.line}" }) { finding: SecretFinding ->
                    BookCard {
                        Text(finding.path + ":" + finding.line, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                        MetaLine(stringResource(R.string.gitbook_secret_kind), finding.kind)
                        Text(finding.preview, style = MaterialTheme.typography.labelSmall)
                    }
                }
            }
            if (result.sensitiveFiles.isNotEmpty()) {
                item { BookSectionTitle(stringResource(R.string.gitbook_sensitive_files)) }
                items(result.sensitiveFiles.take(50), key = { "f-$it" }) { path ->
                    BookCard { Text(path, style = MaterialTheme.typography.bodySmall) }
                }
            }
            if (result.largeFiles.isNotEmpty()) {
                item { BookSectionTitle(stringResource(R.string.gitbook_large_files)) }
                items(result.largeFiles.take(50), key = { "l-${it.path}" }) { file ->
                    BookCard {
                        Text(file.path, style = MaterialTheme.typography.bodySmall)
                        MetaLine(stringResource(R.string.gitbook_size), formatBytes(file.bytes))
                    }
                }
            }
        }

        item { BookSectionTitle(stringResource(R.string.gitbook_advanced_git)) }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                BookNote(stringResource(R.string.gitbook_lfs_note) + "\n" + GitGuidance.lfsNote, Tone.INFO)
                BookNote(stringResource(R.string.gitbook_submodules_note) + "\n" + GitGuidance.submoduleNote, Tone.INFO)
                BookNote(stringResource(R.string.gitbook_ssh_note) + "\n" + GitGuidance.sshSteps.joinToString("\n"), Tone.WARN)
                BookNote(GitGuidance.hooksSteps.joinToString("\n"), Tone.INFO)
                BookNote(GitGuidance.aliasNote, Tone.INFO)
            }
        }
    }
}
