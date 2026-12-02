// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import feature.gitbook.BookCard
import feature.gitbook.BookChips
import core.git.book.GitBookState
import feature.gitbook.MetaLine
import core.git.engine.GitBackend

/**
 * Repository overview: current branch, last commit, sync state and changes, plus
 * quick navigation into the rest of the workbook.
 */
@Composable
fun OverviewContent(
    state: GitBookState,
    status: core.git.engine.RepoStatus?,
    backend: GitBackend?,
    onChanges: () -> Unit,
    onSync: () -> Unit,
    onHistory: () -> Unit,
    onBranches: () -> Unit
) {
    Column(Modifier.fillMaxWidth()) {
        status?.let { s ->
            BookCard {
                Text(
                    s.branch,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                MetaLine(stringResource(R.string.gitbook_head), s.head?.shortSha ?: "—")
                MetaLine(stringResource(R.string.gitbook_last_commit), s.head?.subject ?: "—")
                MetaLine(stringResource(R.string.gitbook_last_author), s.head?.author ?: "—")
                MetaLine(
                    stringResource(R.string.gitbook_sync_state),
                    stringResource(
                        when (s.sync.state) {
                            core.git.engine.SyncState.CLEAN -> R.string.gitbook_sync_clean
                            core.git.engine.SyncState.AHEAD -> R.string.gitbook_sync_ahead
                            core.git.engine.SyncState.BEHIND -> R.string.gitbook_sync_behind
                            core.git.engine.SyncState.DIVERGED -> R.string.gitbook_sync_diverged
                            core.git.engine.SyncState.CONFLICTED -> R.string.gitbook_sync_conflicted
                            core.git.engine.SyncState.UNKNOWN -> R.string.gitbook_sync_unknown
                        }
                    ) + if (s.sync.upstream != null) " · ${s.sync.upstream}" else ""
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    MetaLine(stringResource(R.string.gitbook_changes_staged), s.staged.size.toString())
                    MetaLine(stringResource(R.string.gitbook_changes_unstaged), s.unstaged.size.toString())
                }
                MetaLine(stringResource(R.string.gitbook_changes_untracked), s.untracked.size.toString())
                if (s.conflicted.isNotEmpty()) {
                    MetaLine(stringResource(R.string.gitbook_changes_conflicted), s.conflicted.size.toString())
                }
            }
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedButton(onClick = onChanges, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.gitbook_changes_title)) }
                OutlinedButton(onClick = onSync, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.gitbook_sync_title)) }
            }
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedButton(onClick = onHistory, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.gitbook_history_title)) }
                OutlinedButton(onClick = onBranches, modifier = Modifier.weight(1f)) { Text(stringResource(R.string.gitbook_branches_title)) }
            }
        }
        backend?.let { b ->
            val supported = b.capabilities.toList()
            if (supported.isNotEmpty()) {
                BookCard {
                    Text(stringResource(R.string.gitbook_capabilities), style = MaterialTheme.typography.titleSmall)
                    BookChips(supported.map { it.name.lowercase().replace('_', ' ') }, 0) {}
                }
            }
        }
    }
}
