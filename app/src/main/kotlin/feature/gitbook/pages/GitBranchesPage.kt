// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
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
import core.git.engine.Capability
import core.git.engine.RepoBranch
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookSectionTitle
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Branch manager: list local and remote branches, switch, create, rename and
 * delete. The current branch and the repository default branch are protected
 * from deletion in the UI *and* the policy is unit-tested.
 */
@Composable
fun GitBranchesScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val backend = remember(state.selected?.id) { state.backendFor(state.selected) }
    val canBranch = backend?.capabilities?.contains(Capability.BRANCHES) == true
    // The repository default branch is protected from rename/delete, like the
    // branch that is currently checked out.
    val protectedBranch = state.selected?.defaultBranch.orEmpty()
    var branches by remember { mutableStateOf<List<RepoBranch>>(emptyList()) }
    var current by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var creating by remember { mutableStateOf(false) }
    var newName by remember { mutableStateOf("") }
    var renaming by remember { mutableStateOf<RepoBranch?>(null) }
    var renameTo by remember { mutableStateOf("") }
    var deleting by remember { mutableStateOf<RepoBranch?>(null) }
    var compareBase by remember { mutableStateOf("") }
    var compareHead by remember { mutableStateOf("") }
    var compareResult by remember { mutableStateOf("") }

    fun reload() {
        if (backend == null) return
        scope.launch {
            withContext(Dispatchers.IO) {
                runCatching {
                    backend.open()
                    val status = backend.status()
                    Triple(backend.branches(), status.branch, status.head?.sha)
                }
            }.onSuccess { (list, branch, head) ->
                branches = list
                current = branch
                if (compareBase.isBlank()) compareBase = branch
                if (head != null && compareHead.isBlank()) compareHead = head
                error = null
            }.onFailure { error = it }
        }
    }

    androidx.compose.runtime.LaunchedEffect(state.selected?.id) { reload() }

    BookPage(state, stringResource(R.string.gitbook_branches_title), stringResource(R.string.gitbook_branches_sub), onBack) {
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { creating = true }, enabled = canBranch, modifier = Modifier.weight(1f)) {
                    Text(stringResource(R.string.gitbook_branch_new))
                }
                OutlinedButton(onClick = { reload() }, modifier = Modifier.weight(1f)) {
                    Text(stringResource(R.string.gitbook_refresh))
                }
            }
        }
        if (!canBranch) item { BookNote(stringResource(R.string.gitbook_local_engine_missing), Tone.WARN) }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }
        if (branches.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_branches_empty)) }

        items(branches, key = { it.name }) { branch ->
            val isCurrent = branch.name == current
            BookCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        branch.name,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold
                    )
                    if (isCurrent) Text(stringResource(R.string.gitbook_branch_current), color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall)
                }
                MetaLine(stringResource(R.string.gitbook_head), branch.sha.take(10))
                if (branch.remote) Text(stringResource(R.string.gitbook_branch_remote), style = MaterialTheme.typography.labelSmall)
                branchStatus(branch)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                withContext(Dispatchers.IO) { runCatching { backend?.checkout(branch.name) } }
                                    .onSuccess { message = context.getString(R.string.gitbook_switched, branch.name); reload() }
                                    .onFailure { error = it }
                            }
                        },
                        enabled = canBranch && !isCurrent
                    ) { Text(stringResource(R.string.gitbook_switch)) }
                    OutlinedButton(
                        onClick = {
                            renaming = branch
                            renameTo = branch.name
                        },
                        enabled = canBranch && !isCurrent && !branch.remote && branch.name != protectedBranch
                    ) { Text(stringResource(R.string.gitbook_rename)) }
                    OutlinedButton(
                        onClick = { deleting = branch },
                        enabled = canBranch && !isCurrent && !branch.remote && branch.name != protectedBranch
                    ) { Text(stringResource(R.string.gitbook_delete_branch)) }
                }
            }
        }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                BookSectionTitle(stringResource(R.string.gitbook_compare_branches))
                OutlinedTextField(compareBase, { compareBase = it }, label = { Text(stringResource(R.string.gitbook_base)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(compareHead, { compareHead = it }, label = { Text(stringResource(R.string.gitbook_compare_with)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedButton(onClick = {
                    scope.launch {
                        val text = withContext(Dispatchers.IO) {
                            runCatching {
                                val status = backend?.compareBranches(compareBase, compareHead)
                                    ?: throw IllegalStateException("No repository")
                                core.git.engine.SyncAnalyzer.describeComparison(compareBase, compareHead, status)
                            }.getOrElse { errorText(context, it) }
                        }
                        compareResult = text
                    }
                }, enabled = compareBase.isNotBlank() && compareHead.isNotBlank()) {
                    Text(stringResource(R.string.gitbook_compare))
                }
                if (compareResult.isNotBlank()) Text(compareResult, style = MaterialTheme.typography.bodySmall)
                Text(stringResource(R.string.gitbook_merge_rebase_note), style = MaterialTheme.typography.labelSmall)
            }
        }
    }

    if (creating) {
        AlertDialog(
            onDismissRequest = { creating = false },
            title = { Text(stringResource(R.string.gitbook_branch_new)) },
            text = { OutlinedTextField(newName, { newName = it }, label = { Text(stringResource(R.string.gitbook_branch_name)) }, singleLine = true) },
            confirmButton = {
                TextButton(onClick = {
                    val name = newName.trim()
                    creating = false
                    if (name.isBlank()) return@TextButton
                    scope.launch {
                        withContext(Dispatchers.IO) { runCatching { backend?.createBranch(name, checkout = true) } }
                            .onSuccess { message = context.getString(R.string.gitbook_branch_created, name); reload() }
                            .onFailure { error = it }
                    }
                }) { Text(stringResource(R.string.gitbook_create)) }
            },
            dismissButton = { TextButton(onClick = { creating = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    renaming?.let { branch ->
        AlertDialog(
            onDismissRequest = { renaming = null },
            title = { Text(stringResource(R.string.gitbook_rename)) },
            text = { OutlinedTextField(renameTo, { renameTo = it }, label = { Text(stringResource(R.string.gitbook_branch_name)) }, singleLine = true) },
            confirmButton = {
                TextButton(onClick = {
                    val target = renameTo.trim()
                    renaming = null
                    if (target.isBlank() || target == branch.name) return@TextButton
                    scope.launch {
                        withContext(Dispatchers.IO) { runCatching { backend?.renameBranch(branch.name, target) } }
                            .onSuccess { message = context.getString(R.string.gitbook_branch_renamed); reload() }
                            .onFailure { error = it }
                    }
                }) { Text(stringResource(R.string.gitbook_rename)) }
            },
            dismissButton = { TextButton(onClick = { renaming = null }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    deleting?.let { branch ->
        ConfirmDialog(
            title = stringResource(R.string.gitbook_delete_branch),
            body = stringResource(R.string.gitbook_delete_branch_body, branch.name),
            confirmLabel = stringResource(R.string.gitbook_delete_branch),
            destructive = true,
            onDismiss = { deleting = null },
            onConfirm = {
                deleting = null
                scope.launch {
                    withContext(Dispatchers.IO) { runCatching { backend?.deleteBranch(branch.name) } }
                        .onSuccess { message = context.getString(R.string.gitbook_branch_deleted); reload() }
                        .onFailure { error = it }
                }
            }
        )
    }
}

@Composable
private fun branchStatus(branch: RepoBranch) {
    if (branch.ahead > 0 || branch.behind > 0) {
        Text(
            stringResource(R.string.gitbook_branch_ahead_behind, branch.ahead, branch.behind),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
