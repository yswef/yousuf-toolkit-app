// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import core.git.book.FolderSnapshot
import core.git.book.RepoImportService
import core.git.engine.GitRepoRef
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookProgress
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookRoutes
import feature.gitbook.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/**
 * Local Repositories page.
 *
 * Supported today, without any file permission:
 *  - **Open folder**: the user picks one folder through the system picker; it is
 *    copied into private storage as a read-only snapshot (no broad storage
 *    permission, no persistent tree grant kept);
 *  - **Clone snapshot**: downloads the GitHub archive of a linked repository into
 *    private storage;
 *  - **Link remote**: tracks a GitHub repository without a local copy;
 *  - **Remove from list**: removes the entry only, files stay on disk;
 *  - **Delete files**: separate action with a typed confirmation that deletes a
 *    cloned snapshot folder.
 *
 * Full clone/fetch/push of a real working tree needs the Git engine module and is
 * shown as unsupported (see docs/GIT_BOOK.md).
 */
@Composable
fun GitLocalReposScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var pendingRemove by remember { mutableStateOf<GitRepoRef?>(null) }
    var pendingDelete by remember { mutableStateOf<GitRepoRef?>(null) }
    var deleteConfirm by remember { mutableStateOf("") }
    var cloneUrl by remember { mutableStateOf("") }
    var showClone by remember { mutableStateOf(false) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            busy = true
            error = null
            message = ""
            runCatching {
                withContext(Dispatchers.IO) {
                    val target = File(
                        state.book.snapshotsDir,
                        "folder_" + System.currentTimeMillis()
                    )
                    val result = FolderSnapshot.copy(context, uri, target)
                    val ref = GitRepoRef(
                        id = "local:" + result.root.absolutePath,
                        name = uri.lastPathSegment?.substringAfterLast('/') ?: "Folder",
                        path = result.root.absolutePath,
                        remoteUrl = "",
                        defaultBranch = "main",
                        accountId = null,
                        addedAt = System.currentTimeMillis(),
                        lastOpenedAt = System.currentTimeMillis()
                    )
                    state.book.repos.add(ref)
                    result to ref
                }
            }.onSuccess { (result, ref) ->
                state.select(ref)
                message = context.getString(
                    R.string.gitbook_snapshot_done,
                    result.files,
                    if (result.hadGitDir) context.getString(R.string.gitbook_snapshot_had_git)
                    else context.getString(R.string.gitbook_snapshot_no_git)
                )
            }.onFailure { error = it }
            busy = false
        }
    }

    BookPage(state, stringResource(R.string.gitbook_local_title), stringResource(R.string.gitbook_local_sub), onBack) {
        item {
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedButton(onClick = { picker.launch(null) }, enabled = !busy, modifier = Modifier.weight(1f)) {
                    Text(stringResource(R.string.gitbook_open_folder))
                }
                OutlinedButton(onClick = { showClone = true }, enabled = !busy, modifier = Modifier.weight(1f)) {
                    Text(stringResource(R.string.gitbook_clone_snapshot))
                }
            }
        }
        item { BookNote(stringResource(R.string.gitbook_clone_note), Tone.WARN) }
        if (busy) item { BookProgress(stringResource(R.string.gitbook_working)) }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { err -> item { BookError(errorText(err)) } }

        // Subscribe to the catalogue revision so add/remove refreshes the list
        // immediately, then re-read the links.
        val revision = state.reposRevision
        val repos = remember(revision) { state.book.repos.all() }
        if (repos.isEmpty()) {
            item { BookEmpty(stringResource(R.string.gitbook_local_empty)) }
        }
        items(repos, key = { it.id }) { repo ->
            BookCard(onClick = {
                state.select(repo)
                onDetail(feature.gitbook.GitPanes.REPO)
            }) {
                Text(repo.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                MetaLine(stringResource(R.string.gitbook_repo_mode), if (repo.isLocal) stringResource(R.string.gitbook_repo_local) else stringResource(R.string.gitbook_repo_no_local))
                MetaLine(stringResource(R.string.gitbook_repo_remote), repo.remoteUrl.ifBlank { "—" })
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = {
                        state.select(repo)
                        onPage(GitBookRoutes.CHANGES)
                    }, enabled = repo.isLocal) { Text(stringResource(R.string.gitbook_changes_title)) }
                    OutlinedButton(onClick = { pendingRemove = repo }) { Text(stringResource(R.string.gitbook_remove_list)) }
                    if (repo.isLocal) {
                        OutlinedButton(onClick = {
                            pendingDelete = repo
                            deleteConfirm = ""
                        }) { Text(stringResource(R.string.gitbook_delete_files)) }
                    }
                }
            }
        }
    }

    if (showClone) {
        var url by remember { mutableStateOf(cloneUrl) }
        AlertDialog(
            onDismissRequest = { showClone = false },
            title = { Text(stringResource(R.string.gitbook_clone_snapshot)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.gitbook_clone_hint), style = MaterialTheme.typography.bodySmall)
                    OutlinedTextField(
                        value = url,
                        onValueChange = { url = it },
                        label = { Text(stringResource(R.string.gitbook_repo_url)) },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    showClone = false
                    cloneUrl = url
                    val pair = GitRepoRef.parseOwnerAndName(url)
                    if (pair == null) {
                        error = IllegalArgumentException(context.getString(R.string.gitbook_invalid_github))
                        return@TextButton
                    }
                    scope.launch {
                        busy = true
                        error = null
                        runCatching {
                            withContext(Dispatchers.IO) {
                                val remote = "https://github.com/${pair.first}/${pair.second}.git"
                                // Read-only snapshot target lives under the app's own
                                // snapshot folder, so no storage permission is needed.
                                val folder = state.book.snapshotsDir
                                val ref = GitRepoRef(
                                    id = state.book.repos.idForRemote(remote),
                                    name = pair.second,
                                    path = null,
                                    remoteUrl = remote,
                                    defaultBranch = "main",
                                    accountId = state.session?.account?.id,
                                    addedAt = System.currentTimeMillis(),
                                    lastOpenedAt = System.currentTimeMillis()
                                )
                                val snapshot = RepoImportService(folder).snapshot(
                                    ref, "HEAD", state.token()
                                ).let { extracted ->
                                    // The archive extracts into a single top folder; link
                                    // that folder (the repository root), not its parent.
                                    extracted.listFiles()?.firstOrNull { it.isDirectory } ?: extracted
                                }
                                ref.copy(path = snapshot.absolutePath)
                            }
                        }.onSuccess { ref ->
                            // Link the clone and select it on the main thread so the
                            // book list and the page state update together.
                            state.book.repos.add(ref)
                            state.select(state.book.repos.byId(ref.id))
                            message = context.getString(R.string.gitbook_snapshot_created)
                        }.onFailure { error = it }
                        busy = false
                    }
                }) { Text(stringResource(R.string.gitbook_clone_snapshot)) }
            },
            dismissButton = { TextButton(onClick = { showClone = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    pendingRemove?.let { repo ->
        ConfirmDialog(
            title = stringResource(R.string.gitbook_remove_list),
            body = stringResource(R.string.gitbook_remove_list_body),
            confirmLabel = stringResource(R.string.gitbook_remove_list),
            onDismiss = { pendingRemove = null },
            onConfirm = {
                state.book.repos.removeFromList(repo.id)
                if (state.selected?.id == repo.id) state.select(null)
                pendingRemove = null
                message = context.getString(R.string.gitbook_removed_list_only)
            }
        )
    }

    pendingDelete?.let { repo ->
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            title = { Text(stringResource(R.string.gitbook_delete_files)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.gitbook_delete_files_body))
                    OutlinedTextField(
                        value = deleteConfirm,
                        onValueChange = { deleteConfirm = it },
                        label = { Text(stringResource(R.string.gitbook_type_delete)) },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                TextButton(
                    enabled = deleteConfirm.trim() == "DELETE",
                    onClick = {
                        val target = repo.path?.let { File(it) }
                        val removed = target != null && target.isDirectory && target.deleteRecursively()
                        if (removed) {
                            state.book.repos.removeFromList(repo.id)
                            if (state.selected?.id == repo.id) state.select(null)
                            message = context.getString(R.string.gitbook_files_deleted)
                        } else {
                            error = IllegalStateException(context.getString(R.string.gitbook_delete_failed))
                        }
                        pendingDelete = null
                    }
                ) { Text(stringResource(R.string.gitbook_delete_files)) }
            },
            dismissButton = { TextButton(onClick = { pendingDelete = null }) { Text(stringResource(R.string.cancel)) } }
        )
    }
}
