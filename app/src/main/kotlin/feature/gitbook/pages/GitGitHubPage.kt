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
import core.git.book.GhRepo
import core.git.engine.GitRepoRef
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookLoading
import feature.gitbook.BookNote
import feature.gitbook.BookChips
import feature.gitbook.GitBookRoutes
import core.git.book.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * GitHub repositories page.
 *
 * Browse/search/filter/rename/fork/transfer per API permissions. Every write
 * action needs an explicit confirmation and a token with the right scope; the
 * page shows the API error verbatim when the token is insufficient.
 */
@Composable
fun GitGitHubScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val session = state.session
    var repos by remember { mutableStateOf<List<GhRepo>>(emptyList()) }
    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf(0) }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var renaming by remember { mutableStateOf<GhRepo?>(null) }
    var renameValue by remember { mutableStateOf("") }
    var transferring by remember { mutableStateOf<GhRepo?>(null) }
    var creating by remember { mutableStateOf(false) }
    var createName by remember { mutableStateOf("") }
    var createDesc by remember { mutableStateOf("") }
    var createPrivate by remember { mutableStateOf(true) }

    fun load() {
        val token = session?.token ?: return
        scope.launch {
            loading = true
            error = null
            withContext(Dispatchers.IO) { runCatching { state.github.repos(token) } }
                .onSuccess { repos = it }
                .onFailure { error = it }
            loading = false
        }
    }

    androidx.compose.runtime.LaunchedEffect(session?.account?.id) {
        if (session != null) load()
    }

    BookPage(state, stringResource(R.string.gitbook_github_title), stringResource(R.string.gitbook_github_sub), onBack) {
        if (session == null) {
            item { BookNote(stringResource(R.string.gitbook_signin_required), Tone.WARN) }
            item {
                OutlinedButton(onClick = { onPage(GitBookRoutes.SETTINGS) }, modifier = Modifier.padding(horizontal = 16.dp)) {
                    Text(stringResource(R.string.gitbook_open_accounts))
                }
            }
            return@BookPage
        }
        // Bind the signed-in session to plain non-null values: the page body and
        // its button handlers are separate lambdas, so relying on a smart cast of
        // the nullable `session` there is fragile.
        val account = session.account
        val githubToken = session.token
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MetaLine(stringResource(R.string.gitbook_account_active), "@${account.login}" + if (account.scopes.isNotEmpty()) " · ${account.scopes.joinToString(",")}" else "")
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    label = { Text(stringResource(R.string.gitbook_search_repos)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                BookChips(
                    listOf(
                        stringResource(R.string.gitbook_filter_all),
                        stringResource(R.string.gitbook_filter_private),
                        stringResource(R.string.gitbook_filter_public)
                    ),
                    filter
                ) { filter = it }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { load() }, enabled = !loading, modifier = Modifier.weight(1f)) {
                        Text(stringResource(R.string.gitbook_refresh))
                    }
                    OutlinedButton(onClick = { creating = true }, modifier = Modifier.weight(1f)) {
                        Text(stringResource(R.string.gitbook_create_repo))
                    }
                }
            }
        }
        if (loading) item { BookLoading() }
        error?.let { item { BookError(errorText(it)) { load() } } }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }

        val visible = repos.filter { repo ->
            (query.isBlank() || repo.fullName.contains(query, true) || repo.description.contains(query, true)) &&
                when (filter) {
                    1 -> repo.private
                    2 -> !repo.private
                    else -> true
                }
        }
        if (!loading && visible.isEmpty() && error == null) {
            item { BookEmpty(stringResource(R.string.gitbook_github_empty)) }
        }
        items(visible, key = { it.id }) { repo ->
            val linked = state.book.repos.all().firstOrNull {
                it.ownerAndName?.let { (o, n) -> o == repo.owner && n == repo.name } == true
            }
            BookCard(onClick = {
                state.selectedGhRepo = repo
                onDetail(feature.gitbook.GitPanes.GH_REPO)
            }) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(repo.fullName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(if (repo.private) "🔒" else "🌐", style = MaterialTheme.typography.labelMedium)
                }
                if (repo.description.isNotBlank()) Text(repo.description, style = MaterialTheme.typography.bodySmall)
                MetaLine(stringResource(R.string.gitbook_default_branch), repo.defaultBranch)
                MetaLine(stringResource(R.string.gitbook_updated), repo.updatedAt.take(10))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = {
                        val remote = "https://github.com/${repo.owner}/${repo.name}.git"
                        val existing = state.book.repos.byId(state.book.repos.idForRemote(remote))
                        if (existing != null) {
                            state.select(existing)
                            message = context.getString(R.string.gitbook_already_linked)
                        } else {
                            val ref = GitRepoRef(
                                id = state.book.repos.idForRemote(remote),
                                name = repo.name,
                                path = null,
                                remoteUrl = remote,
                                defaultBranch = repo.defaultBranch,
                                accountId = account.id,
                                addedAt = System.currentTimeMillis(),
                                lastOpenedAt = System.currentTimeMillis()
                            )
                            state.book.repos.add(ref)
                            state.select(ref)
                            message = context.getString(R.string.gitbook_linked)
                        }
                    }) { Text(if (linked == null) stringResource(R.string.gitbook_link) else stringResource(R.string.gitbook_selected)) }
                    OutlinedButton(onClick = {
                        renaming = repo
                        renameValue = repo.name
                    }) { Text(stringResource(R.string.gitbook_rename)) }
                    OutlinedButton(onClick = { transferring = repo }) { Text(stringResource(R.string.gitbook_transfer)) }
                }
            }
        }
        item {
            BookNote(stringResource(R.string.gitbook_github_scope_note), Tone.INFO)
        }
    }

    creating.takeIf { it }?.let {
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { creating = false },
            title = { Text(stringResource(R.string.gitbook_create_repo)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(createName, { createName = it }, label = { Text(stringResource(R.string.gitbook_repo_name)) }, singleLine = true)
                    OutlinedTextField(createDesc, { createDesc = it }, label = { Text(stringResource(R.string.gitbook_repo_description)) }, singleLine = true)
                    Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                        androidx.compose.material3.Switch(checked = createPrivate, onCheckedChange = { createPrivate = it })
                        Text(stringResource(R.string.gitbook_private_repo))
                    }
                    Text(stringResource(R.string.gitbook_create_repo_note), style = MaterialTheme.typography.labelSmall)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    val name = createName.trim()
                    creating = false
                    if (name.isBlank()) return@TextButton
                    scope.launch {
                        withContext(Dispatchers.IO) {
                            runCatching { state.github.createRepo(githubToken, name, createDesc.trim(), createPrivate, autoInit = false) }
                        }.onSuccess {
                            message = context.getString(R.string.gitbook_repo_created, it.fullName)
                            load()
                        }.onFailure { error = it }
                    }
                }) { Text(stringResource(R.string.gitbook_create)) }
            },
            dismissButton = { TextButton(onClick = { creating = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    renaming?.let { repo ->
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { renaming = null },
            title = { Text(stringResource(R.string.gitbook_rename)) },
            text = { OutlinedTextField(renameValue, { renameValue = it }, label = { Text(stringResource(R.string.gitbook_repo_name)) }, singleLine = true) },
            confirmButton = {
                TextButton(onClick = {
                    val name = renameValue.trim()
                    renaming = null
                    if (name.isBlank() || name == repo.name) return@TextButton
                    scope.launch {
                        withContext(Dispatchers.IO) {
                            runCatching { state.github.renameRepo(githubToken, repo.owner, repo.name, name) }
                        }.onSuccess {
                            message = context.getString(R.string.gitbook_renamed, it.fullName)
                            load()
                        }.onFailure { error = it }
                    }
                }) { Text(stringResource(R.string.gitbook_rename)) }
            },
            dismissButton = { TextButton(onClick = { renaming = null }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    transferring?.let { repo ->
        val token = session?.token
        var owner by remember { mutableStateOf("") }
        var confirmTransfer by remember { mutableStateOf(false) }
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { transferring = null },
            title = { Text(stringResource(R.string.gitbook_transfer)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.gitbook_transfer_warning, repo.fullName), style = MaterialTheme.typography.bodySmall)
                    OutlinedTextField(owner, { owner = it }, label = { Text(stringResource(R.string.gitbook_new_owner)) }, singleLine = true)
                    if (confirmTransfer) {
                        Text(
                            stringResource(R.string.gitbook_transfer_confirm, repo.fullName, owner.trim()),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            },
            confirmButton = {
                TextButton(
                    enabled = owner.trim().isNotBlank(),
                    onClick = {
                        // Transfer changes ownership: preview it and require a
                        // second explicit confirmation before calling the API.
                        if (!confirmTransfer) {
                            confirmTransfer = true
                            return@TextButton
                        }
                        val target = owner.trim()
                        transferring = null
                        scope.launch {
                            withContext(Dispatchers.IO) {
                                runCatching {
                                    token?.let { state.github.transferRepo(it, repo.owner, repo.name, target) }
                                        ?: throw IllegalStateException("Sign in to transfer a repository")
                                }
                            }.onSuccess {
                                message = context.getString(R.string.gitbook_transferred, it.fullName)
                                load()
                            }.onFailure { error = it }
                        }
                    }
                ) { Text(stringResource(R.string.gitbook_transfer)) }
            },
            dismissButton = { TextButton(onClick = { transferring = null }) { Text(stringResource(R.string.cancel)) } }
        )
    }
}
