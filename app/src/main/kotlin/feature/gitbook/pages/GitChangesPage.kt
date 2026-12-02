// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.AppCard
import core.git.engine.ChangedFile
import core.git.engine.DiffSide
import core.git.engine.FileDiff
import core.git.engine.FileStage
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookProgress
import feature.gitbook.BookChips
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookState
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Changes page: staged / unstaged / untracked / deleted and conflicts.
 *
 * Every row opens a diff before an operation. Destructive actions (discard,
 * stashing with a clear, checkout) require confirmation. When the backend cannot
 * stage or commit, the buttons are disabled and the reason is shown instead of a
 * dead control.
 */
@Composable
fun GitChangesScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var filter by remember { mutableStateOf(0) }
    var selected by remember { mutableStateOf<Pair<ChangedFile, FileDiff>?>(null) }
    var pendingDiscard by remember { mutableStateOf<ChangedFile?>(null) }
    var message by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var busy by remember { mutableStateOf(false) }
    var files by remember { mutableStateOf<List<ChangedFile>>(emptyList()) }

    val backend = remember(state.selected?.id) { state.backendFor(state.selected) }
    val canStage = backend?.capabilities?.contains(core.git.engine.Capability.STAGE) == true
    val canCommit = backend?.capabilities?.contains(core.git.engine.Capability.COMMIT) == true

    androidx.compose.runtime.LaunchedEffect(state.selected?.id) {
        if (backend == null) return@LaunchedEffect
        withContext(Dispatchers.IO) {
            runCatching { backend.open(); backend.changes() }
                .onSuccess { files = it }
                .onFailure { error = it }
        }
    }

    fun reload() {
        if (backend == null) return
        scope.launch {
            withContext(Dispatchers.IO) { runCatching { backend.changes() } }
                .onSuccess { files = it; error = null }
                .onFailure { error = it }
        }
    }

    BookPage(state, stringResource(R.string.gitbook_changes_title), stringResource(R.string.gitbook_changes_sub), onBack) {
        item {
            BookChips(
                listOf(
                    "${stringResource(R.string.gitbook_changes_staged)} (${files.count { it.stage == FileStage.STAGED }})",
                    "${stringResource(R.string.gitbook_changes_unstaged)} (${files.count { it.stage == FileStage.UNSTAGED || it.stage == FileStage.DELETED }})",
                    "${stringResource(R.string.gitbook_changes_untracked)} (${files.count { it.stage == FileStage.UNTRACKED }})",
                    "${stringResource(R.string.gitbook_changes_conflicted)} (${files.count { it.stage == FileStage.CONFLICTED }})"
                ),
                filter
            ) { filter = it }
        }
        if (!canStage) item { BookNote(stringResource(R.string.gitbook_local_engine_missing), Tone.WARN) }
        if (busy) item { BookProgress(stringResource(R.string.gitbook_working)) }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        val visible = files.filter {
            when (filter) {
                0 -> it.stage == FileStage.STAGED
                1 -> it.stage == FileStage.UNSTAGED || it.stage == FileStage.DELETED
                2 -> it.stage == FileStage.UNTRACKED
                else -> it.stage == FileStage.CONFLICTED
            }
        }
        if (visible.isEmpty()) {
            item { BookEmpty(stringResource(R.string.gitbook_changes_empty)) }
        }
        items(visible, key = { it.stage.name + it.path }) { file ->
            AppCard(onClick = {
                scope.launch {
                    val diff = withContext(Dispatchers.IO) {
                        runCatching {
                            backend?.diff(file.path, if (file.stage == FileStage.STAGED) DiffSide.STAGED else DiffSide.WORKTREE)
                        }.getOrNull()
                    }
                    if (diff != null) selected = file to diff
                }
            }) {
                Text(file.displayPath, style = MaterialTheme.typography.bodyLarge, maxLines = 2)
                Text(
                    stageLabel(file.stage),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (canStage && file.stage != FileStage.CONFLICTED) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = {
                            scope.launch {
                                withContext(Dispatchers.IO) {
                                    runCatching {
                                        if (file.stage == FileStage.STAGED) backend.unstage(file.path) else backend.stage(file.path)
                                    }
                                }.onSuccess {
                                    message = if (file.stage == FileStage.STAGED) context.getString(R.string.gitbook_unstaged_ok)
                                    else context.getString(R.string.gitbook_staged_ok)
                                    reload()
                                }.onFailure { error = it }
                            }
                        }) {
                            Text(stringResource(if (file.stage == FileStage.STAGED) R.string.gitbook_unstage else R.string.gitbook_stage))
                        }
                        if (file.stage != FileStage.STAGED) {
                            OutlinedButton(onClick = { pendingDiscard = file }) { Text(stringResource(R.string.gitbook_discard)) }
                        }
                    }
                }
            }
        }
        if (files.any { it.stage == FileStage.CONFLICTED }) {
            item { BookNote(stringResource(R.string.gitbook_conflict_help), Tone.WARN) }
            items(files.filter { it.stage == FileStage.CONFLICTED }, key = { "c-" + it.path }) { file ->
                Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
                    OutlinedButton(onClick = {
                        scope.launch {
                            withContext(Dispatchers.IO) { runCatching { backend?.resolveConflict(file.path, true) } }
                                .onSuccess { message = context.getString(R.string.gitbook_kept_ours); reload() }
                                .onFailure { error = it }
                        }
                    }) { Text(stringResource(R.string.gitbook_keep_ours)) }
                    OutlinedButton(onClick = {
                        scope.launch {
                            withContext(Dispatchers.IO) { runCatching { backend?.resolveConflict(file.path, false) } }
                                .onSuccess { message = context.getString(R.string.gitbook_kept_theirs); reload() }
                                .onFailure { error = it }
                        }
                    }) { Text(stringResource(R.string.gitbook_keep_theirs)) }
                }
            }
        }
    }

    selected?.let { (file, diff) ->
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { selected = null },
            title = { Text(file.displayPath, maxLines = 2) },
            text = {
                Column(
                    Modifier.fillMaxWidth().heightIn(max = 420.dp).verticalScroll(rememberScrollState()).padding(top = 8.dp)
                ) {
                    DiffViewer(diff)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(onClick = {
                            copyToClipboard(context, diffText(file, diff))
                            message = context.getString(R.string.gitbook_copied)
                        }) { Text(stringResource(R.string.gitbook_copy_diff)) }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { selected = null }) { Text(stringResource(R.string.common_close)) } }
        )
    }

    pendingDiscard?.let { file ->
        ConfirmDialog(
            title = stringResource(R.string.gitbook_discard),
            body = stringResource(R.string.gitbook_discard_body, file.displayPath),
            confirmLabel = stringResource(R.string.gitbook_discard),
            destructive = true,
            onDismiss = { pendingDiscard = null },
            onConfirm = {
                val target = file
                pendingDiscard = null
                scope.launch {
                    withContext(Dispatchers.IO) { runCatching { backend?.discard(target.path) } }
                        .onSuccess { message = context.getString(R.string.gitbook_discarded); reload() }
                        .onFailure { error = it }
                }
            }
        )
    }
}

@Composable
fun stageLabel(stage: FileStage): String = when (stage) {
    FileStage.STAGED -> stringResource(R.string.gitbook_changes_staged)
    FileStage.UNSTAGED -> stringResource(R.string.gitbook_changes_unstaged)
    FileStage.UNTRACKED -> stringResource(R.string.gitbook_changes_untracked)
    FileStage.DELETED -> stringResource(R.string.gitbook_changes_deleted)
    FileStage.CONFLICTED -> stringResource(R.string.gitbook_changes_conflicted)
}

fun diffText(file: ChangedFile, diff: FileDiff): String {
    val header = "diff -- ${file.displayPath} (${file.stage.name.lowercase()})\n"
    return header + diff.hunks.joinToString("\n") { hunk ->
        "@@ -${hunk.oldStart},${hunk.oldCount} +${hunk.newStart},${hunk.newCount} @@\n" +
            hunk.lines.joinToString("\n") { line ->
                when (line.kind) {
                    core.git.engine.DiffLine.Kind.ADDED -> "+ " + line.text
                    core.git.engine.DiffLine.Kind.REMOVED -> "- " + line.text
                    else -> "  " + line.text
                }
            }
    }
}

fun copyToClipboard(context: Context, text: String) {
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return
    clipboard.setPrimaryClip(ClipData.newPlainText("Y-Dimensions diff", text.take(500_000)))
}
