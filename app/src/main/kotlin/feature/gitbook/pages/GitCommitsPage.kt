// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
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
import core.git.engine.Capability
import core.git.engine.ChangePlanner
import core.git.engine.ChangedFile
import core.git.engine.PlannedCommit
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookSectionTitle
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookState
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Commits page.
 *
 * The page builds the exact plan before anything runs: which files, which
 * message, one commit per file or one grouped commit, amend toggle. On a backend
 * without commit support the plan is still shown (read-only) together with the
 * reason, and no fake success is reported.
 */
@Composable
fun GitCommitsScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val backend = remember(state.selected?.id) { state.backendFor(state.selected) }
    val canCommit = backend?.capabilities?.contains(Capability.COMMIT) == true
    var staged by remember { mutableStateOf<List<ChangedFile>>(emptyList()) }
    var perFile by remember { mutableStateOf(false) }
    var amend by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var info by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var plan by remember { mutableStateOf<List<PlannedCommit>>(emptyList()) }
    var confirm by remember { mutableStateOf(false) }

    androidx.compose.runtime.LaunchedEffect(state.selected?.id) {
        if (backend == null) return@LaunchedEffect
        withContext(Dispatchers.IO) { runCatching { backend.open(); backend.changes().filter { it.stage == core.git.engine.FileStage.STAGED } } }
            .onSuccess {
                staged = it
                message = if (it.size == 1) ChangePlanner.suggestMessage(it.first().displayPath, "chore") else ""
                plan = ChangePlanner.commitPerFile(it)
            }
            .onFailure { error = it }
    }

    BookPage(state, stringResource(R.string.gitbook_commits_title), stringResource(R.string.gitbook_commits_sub), onBack) {
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(stringResource(R.string.gitbook_commit_per_file), style = MaterialTheme.typography.bodyLarge)
                    Switch(checked = perFile, onCheckedChange = { perFile = it }, enabled = canCommit)
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(stringResource(R.string.gitbook_amend), style = MaterialTheme.typography.bodyLarge)
                    Switch(checked = amend, onCheckedChange = { amend = it }, enabled = canCommit)
                }
                OutlinedTextField(
                    value = message,
                    onValueChange = { message = it },
                    label = { Text(stringResource(R.string.gitbook_commit_message)) },
                    minLines = 2,
                    modifier = Modifier.fillMaxWidth(),
                    enabled = !perFile
                )
                OutlinedButton(
                    onClick = {
                        plan = if (perFile) ChangePlanner.commitPerFile(staged) else ChangePlanner.grouped(staged, message)
                        confirm = plan.isNotEmpty()
                    },
                    enabled = staged.isNotEmpty(),
                    modifier = Modifier.fillMaxWidth()
                ) { Text(stringResource(R.string.gitbook_review_commit)) }
            }
        }
        if (!canCommit) item { BookNote(stringResource(R.string.gitbook_local_engine_missing), Tone.WARN) }
        if (staged.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_commits_empty)) }
        if (staged.isNotEmpty()) item { BookNote(stringResource(R.string.gitbook_commits_staged_count, staged.size), Tone.INFO) }
        if (info.isNotBlank()) item { BookNote(info, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        if (plan.isNotEmpty()) {
            item { BookSectionTitle(stringResource(R.string.gitbook_commit_plan)) }
            items(plan.size, key = { "plan-$it" }) { index ->
                val item = plan[index]
                BookCard {
                    Text(item.message, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(item.paths.joinToString("\n"), style = MaterialTheme.typography.bodySmall)
                    Text(
                        stringResource(R.string.gitbook_commit_sha_preview, "—"),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }

    if (confirm) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_review_commit),
            body = stringResource(
                if (perFile) R.string.gitbook_confirm_per_file else R.string.gitbook_confirm_grouped,
                plan.size
            ) + "\n" + stringResource(R.string.gitbook_commit_irreversible),
            confirmLabel = stringResource(R.string.gitbook_commit_now),
            onDismiss = { confirm = false },
            onConfirm = {
                confirm = false
                if (backend == null) return@ConfirmDialog
                scope.launch {
                    val result = withContext(Dispatchers.IO) {
                        runCatching {
                            backend.open()
                            val created = ArrayList<String>()
                            plan.forEach { planned ->
                                created.add(backend.commit(planned.message, amend, stageAll = false))
                            }
                            created
                        }
                    }
                    result.onSuccess { shas ->
                        info = context.getString(R.string.gitbook_commits_done, shas.size, shas.joinToString(", ") { it.take(8) })
                        staged = emptyList()
                        plan = emptyList()
                    }.onFailure { error = it }
                }
            }
        )
    }
}
