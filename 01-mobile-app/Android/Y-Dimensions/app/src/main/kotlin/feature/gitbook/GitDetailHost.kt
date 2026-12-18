// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.git.book.GitBookState
import core.design.ScreenScaffold
import feature.gitbook.pages.GitRepoDetailScreen

/**
 * Detail host for repository panes. Every pane reuses the shared [GitBookState],
 * so opening a file from Changes and going back keeps the same repository.
 */
@Composable
fun GitDetailHost(
    pane: String,
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit
) {
    when (pane) {
        GitPanes.REPO -> GitRepoDetailScreen(state = state, onBack = onBack)
        GitPanes.GH_REPO -> GhRepoDetailPane(state, onBack, onPage)
        else -> PanePlaceholder(pane, state, onBack)
    }
}

@Composable
private fun PanePlaceholder(pane: String, state: GitBookState, onBack: () -> Unit) {
    ScreenScaffold(title = stringResource(R.string.gitbook_repo_details), onBack = onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(pane, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            BookNote(stringResource(R.string.gitbook_pane_hint), Tone.INFO)
            OutlinedButton(onClick = onBack, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.back))
            }
        }
    }
}

/** Details of the GitHub repository selected on the GitHub page. */
@Composable
fun GhRepoDetailPane(state: GitBookState, onBack: () -> Unit, onPage: (String) -> Unit) {
    val repo = state.selectedGhRepo
    ScreenScaffold(title = repo?.name ?: stringResource(R.string.gitbook_github_title), onBack = onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (repo == null) {
                BookNote(stringResource(R.string.gitbook_no_repo), Tone.WARN)
                return@Column
            }
            BookCard {
                Text(repo.fullName, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                if (repo.description.isNotBlank()) Text(repo.description, style = MaterialTheme.typography.bodyMedium)
                MetaLine(stringResource(R.string.gitbook_default_branch), repo.defaultBranch)
                MetaLine(stringResource(R.string.gitbook_stars), repo.stars.toString())
                MetaLine(stringResource(R.string.gitbook_forks), repo.openIssues.toString())
                MetaLine(stringResource(R.string.gitbook_language), repo.language.ifBlank { "—" })
                MetaLine(stringResource(R.string.gitbook_updated), repo.updatedAt.take(19))
                MetaLine(stringResource(R.string.gitbook_repo_url), repo.htmlUrl)
                MetaLine(stringResource(R.string.gitbook_repo_size), repo.sizeKb.toString() + " KB")
            }
            OutlinedButton(onClick = { onPage(GitBookRoutes.GITHUB) }, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.gitbook_back_to_github))
            }
        }
    }
}
