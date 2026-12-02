// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.git.book.GitBookState
import core.design.ScreenScaffold
import core.git.engine.GitBackend
import core.git.engine.RepoStatus
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import feature.gitbook.pages.GitBackupsScreen
import feature.gitbook.pages.GitBranchesScreen
import feature.gitbook.pages.GitChangesScreen
import feature.gitbook.pages.GitCommitsScreen
import feature.gitbook.pages.GitGitHubScreen
import feature.gitbook.pages.GitHistoryScreen
import feature.gitbook.pages.GitLocalReposScreen
import feature.gitbook.pages.GitMigrationScreen
import feature.gitbook.pages.GitQualityScreen
import feature.gitbook.pages.GitSettingsScreen
import feature.gitbook.pages.GitSyncScreen
import feature.gitbook.pages.GitTagsScreen
import feature.gitbook.pages.OverviewContent
import feature.gitbook.pages.backendFor

/**
 * Entry point of the independent Git book.
 *
 * The book is a normal top-level book in the Tools grid; Settings no longer
 * hosts a one-screen Git panel. Every page receives the same [GitBookState], so
 * the chosen repository survives navigation between pages.
 */
@Composable
fun GitBookScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val repo = state.selected
    val backend: GitBackend? = remember(repo?.id) { state.backendFor(repo) }
    var status by remember(repo?.id) { mutableStateOf<RepoStatus?>(null) }
    LaunchedEffect(repo?.id) {
        status = null
        val handle = backend ?: return@LaunchedEffect
        status = withContext(Dispatchers.IO) {
            runCatching { handle.open(); handle.status() }.getOrNull()
        }
    }
    ScreenScaffold(
        title = stringResource(R.string.git_title),
        onBack = onBack,
        actions = {
            IconButton(onClick = { onDetail(GitPanes.REPO) }) {
                Icon(Icons.Filled.Info, contentDescription = stringResource(R.string.gitbook_repo_details))
            }
        }
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            item {
                BookHeader(
                    title = stringResource(R.string.gitbook_overview_title),
                    subtitle = stringResource(R.string.gitbook_overview_subtitle)
                )
            }
            item {
                state.selected?.let { selected ->
                    BookCard(onClick = { onDetail(GitPanes.REPO) }) {
                        Text(selected.name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text(
                            if (selected.isLocal) stringResource(R.string.gitbook_repo_local)
                            else stringResource(R.string.gitbook_repo_no_local),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(selected.remoteUrl, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                } ?: BookNote(stringResource(R.string.gitbook_no_repo), Tone.INFO, {
                    OutlinedButton(onClick = { onPage(GitBookRoutes.GITHUB) }) {
                        Text(stringResource(R.string.gitbook_choose_repo))
                    }
                })
            }
            item {
                // Current branch, last commit, sync state and change counts, or
                // the explanation of why local Git data is unavailable.
                OverviewContent(
                    state = state,
                    status = status,
                    backend = backend,
                    onChanges = { onPage(GitBookRoutes.CHANGES) },
                    onSync = { onPage(GitBookRoutes.SYNC) },
                    onHistory = { onPage(GitBookRoutes.HISTORY) },
                    onBranches = { onPage(GitBookRoutes.BRANCHES) }
                )
            }
            item { BookSectionTitle(stringResource(R.string.gitbook_section_repositories)) }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_local_title),
                    subtitle = stringResource(R.string.gitbook_local_sub),
                    icon = Icons.Filled.List
                ) { onPage(GitBookRoutes.LOCAL) }
            }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_github_title),
                    subtitle = stringResource(R.string.gitbook_github_sub),
                    icon = Icons.Filled.Person
                ) { onPage(GitBookRoutes.GITHUB) }
            }
            item { BookSectionTitle(stringResource(R.string.gitbook_section_workflow)) }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_changes_title),
                    subtitle = stringResource(R.string.gitbook_changes_sub),
                    icon = Icons.Filled.Info
                ) { onPage(GitBookRoutes.CHANGES) }
            }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_commits_title),
                    subtitle = stringResource(R.string.gitbook_commits_sub),
                    icon = Icons.Filled.CheckCircle
                ) { onPage(GitBookRoutes.COMMITS) }
            }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_branches_title),
                    subtitle = stringResource(R.string.gitbook_branches_sub),
                    icon = Icons.Filled.Star
                ) { onPage(GitBookRoutes.BRANCHES) }
            }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_history_title),
                    subtitle = stringResource(R.string.gitbook_history_sub),
                    icon = Icons.Filled.List
                ) { onPage(GitBookRoutes.HISTORY) }
            }
            item {
                HubRow(
                    title = stringResource(R.string.gitbook_sync_title),
                    subtitle = stringResource(R.string.gitbook_sync_sub),
                    icon = Icons.Filled.Refresh
                ) { onPage(GitBookRoutes.SYNC) }
            }
            item { BookSectionTitle(stringResource(R.string.gitbook_section_data)) }
            listOf(
                Triple(R.string.gitbook_backups_title, R.string.gitbook_backups_sub, GitBookRoutes.BACKUPS),
                Triple(R.string.gitbook_migration_title, R.string.gitbook_migration_sub, GitBookRoutes.MIGRATION),
                Triple(R.string.gitbook_quality_title, R.string.gitbook_quality_sub, GitBookRoutes.QUALITY),
                Triple(R.string.gitbook_tags_title, R.string.gitbook_tags_sub, GitBookRoutes.TAGS),
                Triple(R.string.gitbook_settings_title, R.string.gitbook_settings_sub, GitBookRoutes.SETTINGS)
            ).forEach { (title, subtitle, route) ->
                item(key = route) {
                    HubRow(stringResource(title), stringResource(subtitle), Icons.Filled.ShoppingCart) { onPage(route) }
                }
            }
            item {
                BookNote(stringResource(R.string.gitbook_limits_note), Tone.WARN)
            }
        }
    }
}

@Composable
private fun HubRow(title: String, subtitle: String, icon: ImageVector, onClick: () -> Unit) {
    BookCard(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(22.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

/**
 * Routes every Git page. Screens share [state]; unsupported operations are
 * displayed with explanations from each page.
 */
@Composable
fun GitBookPage(
    route: String?,
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    when (route) {
        GitBookRoutes.OVERVIEW, null -> GitBookScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.LOCAL -> GitLocalReposScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.GITHUB -> GitGitHubScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.CHANGES -> GitChangesScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.COMMITS -> GitCommitsScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.BRANCHES -> GitBranchesScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.HISTORY -> GitHistoryScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.SYNC -> GitSyncScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.BACKUPS -> GitBackupsScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.MIGRATION -> GitMigrationScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.QUALITY -> GitQualityScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.TAGS -> GitTagsScreen(state, onBack, onPage, onDetail)
        GitBookRoutes.SETTINGS -> GitSettingsScreen(state, onBack, onPage, onDetail)
        else -> GitBookScreen(state, onBack, onPage, onDetail)
    }
}
