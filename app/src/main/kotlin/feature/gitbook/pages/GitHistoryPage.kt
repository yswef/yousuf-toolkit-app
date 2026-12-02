// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.git.engine.CommitInfo
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookSectionTitle
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookState
import feature.gitbook.MonoBlock
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * History page: commit graph, search, compare two commits and restore a single
 * file from an older commit (with confirmation and a backup copy first).
 */
@Composable
fun GitHistoryScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val backend = remember(state.selected?.id) { state.backendFor(state.selected) }
    var query by remember { mutableStateOf("") }
    var commits by remember { mutableStateOf<List<CommitInfo>>(emptyList()) }
    var selected by remember { mutableStateOf<CommitInfo?>(null) }
    var diffResult by remember { mutableStateOf("") }
    var baseSha by remember { mutableStateOf("") }
    var headSha by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var restoreTarget by remember { mutableStateOf<Pair<String, String>?>(null) }
    var restorePath by remember { mutableStateOf("") }

    androidx.compose.runtime.LaunchedEffect(state.selected?.id) {
        if (backend == null) return@LaunchedEffect
        withContext(Dispatchers.IO) { runCatching { backend.open(); backend.log(limit = 100) } }
            .onSuccess { commits = it }
            .onFailure { error = it }
    }

    BookPage(state, stringResource(R.string.gitbook_history_title), stringResource(R.string.gitbook_history_sub), onBack) {
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(
                    query,
                    { query = it },
                    label = { Text(stringResource(R.string.gitbook_search_history)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = {
                        scope.launch {
                            withContext(Dispatchers.IO) {
                                runCatching { backend?.log(limit = 100, query = query.trim().ifBlank { null }) }
                            }.onSuccess { commits = it.orEmpty() }.onFailure { error = it }
                        }
                    }) { Text(stringResource(R.string.gitbook_search)) }
                }
            }
        }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        val filtered = commits.filter {
            query.isBlank() || it.subject.contains(query, true) || it.sha.startsWith(query) || it.author.contains(query, true)
        }
        if (filtered.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_history_empty)) }

        items(filtered, key = { it.sha }) { commit ->
            BookCard(onClick = {
                selected = commit
                if (baseSha.isBlank()) baseSha = commit.sha
                headSha = commit.sha
            }) {
                GraphRow(commit, filtered.indexOf(commit))
                Text(commit.subject, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium)
                Text(
                    "${commit.shortSha} · ${commit.author}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            Column(Modifier.padding(horizontal = 16.dp, vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                BookSectionTitle(stringResource(R.string.gitbook_compare_commits))
                OutlinedTextField(baseSha, { baseSha = it }, label = { Text(stringResource(R.string.gitbook_base_commit)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(headSha, { headSha = it }, label = { Text(stringResource(R.string.gitbook_head_commit)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedButton(onClick = {
                    scope.launch {
                        diffResult = withContext(Dispatchers.IO) {
                            runCatching {
                                val diff = backend?.diffCommits(baseSha.trim(), headSha.trim())
                                diff?.let { d ->
                                    val additions = d.additions
                                    val deletions = d.deletions
                                    context.getString(R.string.gitbook_compare_summary, additions, deletions, d.hunks.size)
                                } ?: "—"
                            }.getOrElse { errorText(context, it) }
                        }
                    }
                }, enabled = baseSha.isNotBlank() && headSha.isNotBlank()) {
                    Text(stringResource(R.string.gitbook_compare))
                }
                if (diffResult.isNotBlank()) MonoBlock(diffResult)
            }
        }
    }

    selected?.let { commit ->
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { selected = null },
            title = { Text(commit.shortSha) },
            text = {
                Column(
                    Modifier.fillMaxWidth().heightIn(max = 400.dp).verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(commit.subject, style = MaterialTheme.typography.titleSmall)
                    Text(commit.author + (if (commit.email.isNotBlank()) " <${commit.email}>" else ""), style = MaterialTheme.typography.bodySmall)
                    Text(commit.sha, style = MaterialTheme.typography.labelSmall)
                    if (commit.parents.isNotEmpty()) {
                        Text(stringResource(R.string.gitbook_parents, commit.parents.joinToString(", ") { it.take(8) }), style = MaterialTheme.typography.labelSmall)
                    }
                    OutlinedTextField(
                        restorePath,
                        { restorePath = it },
                        label = { Text(stringResource(R.string.gitbook_restore_path)) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    val path = restorePath.trim()
                    if (backend?.capabilities?.contains(core.git.engine.Capability.RESTORE) != true) {
                        message = context.getString(R.string.gitbook_restore_unsupported)
                    } else if (path.isBlank()) {
                        message = context.getString(R.string.gitbook_restore_path_required)
                    } else {
                        restoreTarget = commit.sha to path
                    }
                    selected = null
                }) { Text(stringResource(R.string.gitbook_restore_file)) }
            },
            dismissButton = {
                TextButton(onClick = {
                    copyToClipboard(context, commit.sha)
                    message = context.getString(R.string.gitbook_copied)
                    selected = null
                }) { Text(stringResource(R.string.gitbook_copy_sha)) }
            }
        )
    }

    restoreTarget?.let { (sha, path) ->
        ConfirmDialog(
            title = stringResource(R.string.gitbook_restore_file),
            body = stringResource(R.string.gitbook_restore_confirm, path, sha.take(8)),
            confirmLabel = stringResource(R.string.gitbook_restore),
            onDismiss = { restoreTarget = null },
            onConfirm = {
                val targetPath = path
                restoreTarget = null
                scope.launch {
                    withContext(Dispatchers.IO) { runCatching { backend?.restoreFile(sha, targetPath) } }
                        .onSuccess { message = context.getString(R.string.gitbook_restored) }
                        .onFailure { error = it }
                }
            }
        )
    }
}

@Composable
private fun GraphRow(commit: CommitInfo, index: Int) {
    Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("●", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelLarge)
        if (commit.parents.size > 1) {
            Text("⑂", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.tertiary)
        }
        Text(
            stringResource(R.string.gitbook_commit_index, index + 1),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
