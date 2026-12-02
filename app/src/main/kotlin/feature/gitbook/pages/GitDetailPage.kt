// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.git.engine.DiffHunk
import core.git.engine.DiffLine
import core.git.engine.FileDiff
import feature.gitbook.BookCard
import feature.gitbook.BookChips
import feature.gitbook.BookNote
import feature.gitbook.GitBookState
import feature.gitbook.MonoBlock
import feature.gitbook.Tone
import feature.gitbook.formatBytes

/**
 * Repository details plus the shared diff viewer.
 *
 * The diff viewer is phone-first: the hunk header stays visible, the code area
 * scrolls horizontally and lines are colour coded. Tapping a line copies the
 * whole visible diff to the clipboard for sharing as text.
 */
@Composable
fun GitRepoDetailScreen(state: GitBookState, onBack: () -> Unit) {
    val repo = state.selected
    ScreenScaffold(title = repo?.name ?: stringResource(R.string.gitbook_repo_details), onBack = onBack) { padding ->
        Column(
            Modifier.fillMaxWidth().padding(padding).verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (repo == null) {
                BookNote(stringResource(R.string.gitbook_no_repo), Tone.WARN)
                return@Column
            }
            BookCard {
                Text(repo.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(repo.remoteUrl.ifBlank { "—" }, style = MaterialTheme.typography.bodySmall)
                Text(
                    stringResource(if (repo.isLocal) R.string.gitbook_repo_local else R.string.gitbook_repo_no_local),
                    style = MaterialTheme.typography.bodySmall
                )
                Text(repo.path ?: stringResource(R.string.gitbook_no_local_copy), style = MaterialTheme.typography.labelSmall)
            }
            val backend = state.backendFor(repo)
            backend?.let { b ->
                val caps = b.capabilities.map { it.name.lowercase().replace('_', ' ') }
                if (caps.isEmpty()) {
                    BookNote(stringResource(R.string.gitbook_local_engine_missing), Tone.WARN)
                } else {
                    BookChips(caps, 0) {}
                }
                runCatching { b.diskBytes() }.getOrNull()?.let {
                    Text(
                        stringResource(R.string.gitbook_on_disk, formatBytes(it)),
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
            if (!state.engineAvailable()) {
                BookNote(state.engineUnavailableReason(), Tone.WARN)
            }
        }
    }
}

/** Reusable diff viewer used by Changes, History and package previews. */
@Composable
fun DiffViewer(diff: FileDiff, modifier: Modifier = Modifier) {
    if (diff.binary) {
        BookNote(stringResource(R.string.gitbook_diff_binary), Tone.WARN)
        return
    }
    if (diff.empty) {
        BookNote(stringResource(R.string.gitbook_diff_empty), Tone.INFO)
        return
    }
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("+${diff.additions}", color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelMedium)
            Text("−${diff.deletions}", color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.labelMedium)
            if (diff.truncated) Text(stringResource(R.string.gitbook_diff_truncated), style = MaterialTheme.typography.labelMedium)
        }
        diff.hunks.forEach { hunk -> DiffHunkView(hunk) }
    }
}

@Composable
private fun DiffHunkView(hunk: DiffHunk) {
    Column(Modifier.fillMaxWidth()) {
        Text(
            "@@ -${hunk.oldStart},${hunk.oldCount} +${hunk.newStart},${hunk.newCount} @@",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.primary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        val text = hunk.lines.joinToString("\n") { line ->
            when (line.kind) {
                DiffLine.Kind.ADDED -> "+ ${line.text}"
                DiffLine.Kind.REMOVED -> "- ${line.text}"
                DiffLine.Kind.CONTEXT -> "  ${line.text}"
                DiffLine.Kind.NO_NEWLINE -> line.text
            }
        }
        if (text.length > 200_000) {
            MonoBlock(text.take(200_000) + "\n…")
        } else {
            MonoBlock(text)
        }
    }
}

/** Fixed height for viewers embedded in lazy pages. */
fun Modifier.diffViewport(): Modifier = this.height(360.dp)
