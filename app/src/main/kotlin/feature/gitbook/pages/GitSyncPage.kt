// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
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
import core.git.book.GhBranch
import core.git.engine.Capability
import core.git.engine.SyncAnalyzer
import core.git.engine.SyncState
import feature.gitbook.BookCard
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookSectionTitle
import feature.gitbook.ConfirmDialog
import core.git.book.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Synchronization page.
 *
 * Order enforced by the UI: **Fetch first**, then analysis, then a previewed
 * action. With the current build the fetch is an API refresh of remote refs; the
 * local working tree cannot be fetched/pushed without the Git engine, so
 * "Push"/"Pull" are disabled with an explanation. Nothing is ever forced.
 */
@Composable
fun GitSyncScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val session = state.session
    val repo = state.selected
    val pair = repo?.ownerAndName
    var branches by remember { mutableStateOf<List<GhBranch>>(emptyList()) }
    var base by remember { mutableStateOf(repo?.defaultBranch ?: "main") }
    var head by remember { mutableStateOf("") }
    var ahead by remember { mutableStateOf(0) }
    var behind by remember { mutableStateOf(0) }
    var stateName by remember { mutableStateOf(SyncState.UNKNOWN) }
    var conflicted by remember { mutableStateOf(0) }
    var fetchedAt by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var confirmMerge by remember { mutableStateOf(false) }

    val backend = remember(state.selected?.id) { state.backendFor(state.selected) }
    val canNetwork = backend?.capabilities?.contains(Capability.NETWORK) == true

    fun fetchAndAnalyze() {
        val s = session ?: return
        if (pair == null) {
            error = IllegalArgumentException(context.getString(R.string.gitbook_invalid_github))
            return
        }
        scope.launch {
            loading = true
            error = null
            withContext(Dispatchers.IO) {
                runCatching {
                    val list = state.github.branches(s.token, pair.first, pair.second)
                    // Fetch step: reading remote refs now means later actions use
                    // the current remote state, never a stale one.
                    val comparison = state.github.compare(s.token, pair.first, pair.second, base, head.ifBlank { base })
                    // Files both sides changed since the merge base: the only
                    // reliable signal that a merge will need manual resolution.
                    val remoteRef = head.ifBlank { base }
                    val overlap = state.github.conflictingFiles(
                        s.token, pair.first, pair.second, base = base, head = remoteRef
                    ).size
                    Triple(list, comparison, overlap to System.currentTimeMillis())
                }
            }.onSuccess { (list, compare, conflictInfo) ->
                val (overlap, now) = conflictInfo
                branches = list
                if (head.isBlank()) head = list.firstOrNull { it.name == base }?.name ?: base
                ahead = compare.optInt("ahead_by")
                behind = compare.optInt("behind_by")
                conflicted = overlap
                stateName = SyncAnalyzer.classify(ahead, behind, head, conflicted).state
                fetchedAt = java.text.SimpleDateFormat("HH:mm", java.util.Locale.getDefault()).format(java.util.Date(now))
            }.onFailure { error = it }
            loading = false
        }
    }

    BookPage(state, stringResource(R.string.gitbook_sync_title), stringResource(R.string.gitbook_sync_sub), onBack) {
        if (session == null) {
            item { BookNote(stringResource(R.string.gitbook_signin_required), Tone.WARN) }
        }
        if (repo == null || pair == null) {
            item { BookNote(stringResource(R.string.gitbook_link_github_first), Tone.WARN) }
        }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(base, { base = it }, label = { Text(stringResource(R.string.gitbook_compare_local_branch)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(head, { head = it }, label = { Text(stringResource(R.string.gitbook_compare_remote_branch)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { fetchAndAnalyze() }, enabled = !loading && session != null, modifier = Modifier.weight(1f)) {
                        Text(stringResource(R.string.gitbook_fetch))
                    }
                    OutlinedButton(onClick = { fetchAndAnalyze() }, enabled = !loading && session != null, modifier = Modifier.weight(1f)) {
                        Text(stringResource(R.string.gitbook_analyze))
                    }
                }
            }
        }
        error?.let { item { BookError(errorText(it)) { fetchAndAnalyze() } } }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }

        if (branches.isNotEmpty()) {
            item {
                BookCard {
                    MetaLine(stringResource(R.string.gitbook_fetched_at), fetchedAt.ifBlank { "—" })
                    MetaLine(stringResource(R.string.gitbook_local_branch), base)
                    MetaLine(stringResource(R.string.gitbook_remote_branch), head.ifBlank { base })
                    MetaLine(stringResource(R.string.gitbook_ahead), ahead.toString())
                    MetaLine(stringResource(R.string.gitbook_behind), behind.toString())
                    Text(
                        stringResource(
                            when (stateName) {
                                SyncState.CLEAN -> R.string.gitbook_sync_clean
                                SyncState.AHEAD -> R.string.gitbook_sync_ahead
                                SyncState.BEHIND -> R.string.gitbook_sync_behind
                                SyncState.DIVERGED -> R.string.gitbook_sync_diverged
                                SyncState.CONFLICTED -> R.string.gitbook_sync_conflicted
                                SyncState.UNKNOWN -> R.string.gitbook_sync_unknown
                            }
                        ),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    if (stateName == SyncState.DIVERGED) {
                        Text(stringResource(R.string.gitbook_diverged_explain), style = MaterialTheme.typography.bodySmall)
                    }
                    if (stateName == SyncState.CONFLICTED) {
                        Text(
                            stringResource(R.string.gitbook_conflicted_explain, conflicted),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            }
        }
        item { BookSectionTitle(stringResource(R.string.gitbook_sync_actions)) }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = {
                        // A conflicted comparison must never reach the merge API:
                        // the server would either reject it or merge blindly.
                        if (stateName == SyncState.CONFLICTED) {
                            message = context.getString(R.string.gitbook_merge_blocked_conflict)
                        } else {
                            confirmMerge = true
                        }
                    },
                    enabled = session != null && pair != null && branches.isNotEmpty() && base != head
                ) { Text(stringResource(R.string.gitbook_remote_merge)) }
                OutlinedButton(
                    onClick = {
                        message = context.getString(R.string.gitbook_push_unsupported)
                    }
                ) { Text(stringResource(R.string.gitbook_push)) }
                OutlinedButton(
                    onClick = {
                        message = context.getString(R.string.gitbook_pull_unsupported)
                    }
                ) { Text(stringResource(R.string.gitbook_pull)) }
                Text(
                    if (canNetwork) stringResource(R.string.gitbook_network_supported)
                    else stringResource(R.string.gitbook_push_unsupported),
                    style = MaterialTheme.typography.labelSmall
                )
            }
        }
    }

    if (confirmMerge) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_remote_merge),
            body = stringResource(R.string.gitbook_remote_merge_body, head, base),
            confirmLabel = stringResource(R.string.gitbook_remote_merge),
            onDismiss = { confirmMerge = false },
            onConfirm = {
                confirmMerge = false
                val s = session ?: return@ConfirmDialog
                if (pair == null) return@ConfirmDialog
                scope.launch {
                    withContext(Dispatchers.IO) {
                        runCatching { state.github.mergeBranch(s.token, pair.first, pair.second, base, head) }
                    }.onSuccess {
                        message = context.getString(R.string.gitbook_merged, it.take(8))
                        fetchAndAnalyze()
                    }.onFailure { error = it }
                }
            }
        )
    }
}
