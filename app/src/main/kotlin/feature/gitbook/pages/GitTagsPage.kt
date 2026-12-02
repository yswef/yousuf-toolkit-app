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
import core.git.book.GhRelease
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
 * Tags & Releases page.
 *
 * Tags and releases are three explicit stages: create a tag object, create a
 * **draft** release, then publish. Each stage has its own preview and
 * confirmation, and nothing is published automatically after creating a tag.
 */
@Composable
fun GitTagsScreen(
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
    var tags by remember { mutableStateOf<List<String>>(emptyList()) }
    var releases by remember { mutableStateOf<List<GhRelease>>(emptyList()) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var tagName by remember { mutableStateOf("") }
    var tagSha by remember { mutableStateOf("") }
    var releaseTag by remember { mutableStateOf("") }
    var releaseTitle by remember { mutableStateOf("") }
    var releaseBody by remember { mutableStateOf("") }
    var prerelease by remember { mutableStateOf(false) }
    var confirmTag by remember { mutableStateOf(false) }
    var confirmRelease by remember { mutableStateOf(false) }

    fun load() {
        val s = session ?: return
        if (pair == null) return
        scope.launch {
            loading = true
            error = null
            withContext(Dispatchers.IO) {
                runCatching {
                    state.github.tags(s.token, pair.first, pair.second) to
                        state.github.releases(s.token, pair.first, pair.second)
                }
            }.onSuccess { (t, r) -> tags = t; releases = r }.onFailure { error = it }
            loading = false
        }
    }

    androidx.compose.runtime.LaunchedEffect(session?.account?.id, repo?.id) { if (session != null) load() }

    BookPage(state, stringResource(R.string.gitbook_tags_title), stringResource(R.string.gitbook_tags_sub), onBack) {
        if (session == null) item { BookNote(stringResource(R.string.gitbook_signin_required), Tone.WARN) }
        if (pair == null) item { BookNote(stringResource(R.string.gitbook_link_github_first), Tone.WARN) }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(tagName, { tagName = it }, label = { Text(stringResource(R.string.gitbook_tag_name)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(tagSha, { tagSha = it }, label = { Text(stringResource(R.string.gitbook_tag_sha)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedButton(
                    onClick = { confirmTag = true },
                    enabled = session != null && pair != null && tagName.isNotBlank() && tagSha.isNotBlank()
                ) { Text(stringResource(R.string.gitbook_create_tag)) }
            }
        }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) { load() } } }

        item { BookSectionTitle(stringResource(R.string.gitbook_tags)) }
        if (tags.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_tags_empty)) }
        items(tags, key = { "tag-$it" }) { tag ->
            BookCard {
                Text(tag, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                OutlinedButton(onClick = {
                    releaseTag = tag
                    releaseTitle = tag
                }) { Text(stringResource(R.string.gitbook_use_for_release)) }
            }
        }

        item { BookSectionTitle(stringResource(R.string.gitbook_releases)) }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(releaseTag, { releaseTag = it }, label = { Text(stringResource(R.string.gitbook_tag_name)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(releaseTitle, { releaseTitle = it }, label = { Text(stringResource(R.string.gitbook_release_title)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(releaseBody, { releaseBody = it }, label = { Text(stringResource(R.string.gitbook_release_notes)) }, minLines = 3, modifier = Modifier.fillMaxWidth())
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                    Text(stringResource(R.string.gitbook_prerelease), style = MaterialTheme.typography.bodyLarge)
                    Switch(prerelease, { prerelease = it })
                }
                Text(stringResource(R.string.gitbook_release_draft_note), style = MaterialTheme.typography.labelSmall)
                OutlinedButton(
                    onClick = { confirmRelease = true },
                    enabled = session != null && pair != null && releaseTag.isNotBlank()
                ) { Text(stringResource(R.string.gitbook_create_draft_release)) }
            }
        }
        items(releases, key = { "rel-${it.id}" }) { release ->
            BookCard {
                Text(release.tag + " · " + release.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                MetaLine(stringResource(R.string.gitbook_release_status), if (release.draft) stringResource(R.string.gitbook_release_draft) else stringResource(R.string.gitbook_release_published))
                MetaLine(stringResource(R.string.gitbook_release_date), release.publishedAt.take(10))
                if (release.body.isNotBlank()) Text(release.body.take(300), style = MaterialTheme.typography.bodySmall)
                if (release.htmlUrl.isNotBlank()) {
                    Text(release.htmlUrl, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
    }

    if (confirmTag) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_create_tag),
            body = stringResource(R.string.gitbook_tag_body, tagName, tagSha),
            confirmLabel = stringResource(R.string.gitbook_create_tag),
            onDismiss = { confirmTag = false },
            onConfirm = {
                confirmTag = false
                val s = session ?: return@ConfirmDialog
                if (pair == null) return@ConfirmDialog
                scope.launch {
                    withContext(Dispatchers.IO) {
                        runCatching { state.github.createTagRef(s.token, pair.first, pair.second, tagName.trim(), tagSha.trim()) }
                    }.onSuccess {
                        message = context.getString(R.string.gitbook_tag_created, tagName)
                        load()
                    }.onFailure { error = it }
                }
            }
        )
    }

    if (confirmRelease) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_create_draft_release),
            body = stringResource(R.string.gitbook_release_body, releaseTag, releaseTitle),
            confirmLabel = stringResource(R.string.gitbook_create_draft_release),
            onDismiss = { confirmRelease = false },
            onConfirm = {
                confirmRelease = false
                val s = session ?: return@ConfirmDialog
                if (pair == null) return@ConfirmDialog
                scope.launch {
                    withContext(Dispatchers.IO) {
                        runCatching {
                            state.github.createRelease(
                                s.token, pair.first, pair.second, releaseTag.trim(),
                                releaseTitle.ifBlank { releaseTag }, releaseBody, draft = true, prerelease = prerelease
                            )
                        }
                    }.onSuccess {
                        message = context.getString(R.string.gitbook_release_created)
                        load()
                    }.onFailure { error = it }
                }
            }
        )
    }
}
