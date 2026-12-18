// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.ScreenScaffold
import core.git.engine.GitBackend
import core.git.engine.GitRepoRef
import feature.gitbook.BookNote
import feature.gitbook.BookSectionTitle
import core.git.book.GitBookState
import feature.gitbook.Tone
import kotlinx.coroutines.launch

/**
 * Standard page shell: back to the book hub, title, optional subtitle and a lazy
 * column. Pages never nest their own scaffold, so RTL and back behave the same
 * everywhere and long lists stay scrollable with the system font scale.
 */
@Composable
fun BookPage(
    state: GitBookState,
    title: String,
    subtitle: String = "",
    onBack: () -> Unit,
    body: LazyListScope.() -> Unit
) {
    ScreenScaffold(title = title, onBack = onBack) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(bottom = 40.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            if (subtitle.isNotBlank()) {
                item {
                    Text(
                        subtitle,
                        Modifier.padding(horizontal = 20.dp, vertical = 8.dp),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            body()
            item { BookNote(stringResource(R.string.gitbook_limits_note), Tone.INFO) }
        }
    }
}

fun LazyListScope.section(title: String, action: String? = null, onAction: (() -> Unit)? = null) {
    item(key = "section-$title") { BookSectionTitle(title, action, onAction) }
}

/**
 * Page-level loading and error host.
 *
 * [load] runs a background action once per key, keeps the previous result visible
 * while refreshing and turns failures into readable messages instead of crashing
 * a screen.
 */
@Composable
fun <T> LoadPage(
    key: Any?,
    load: suspend () -> T,
    body: @Composable (T?, Boolean, Throwable?, () -> Unit) -> Unit
): Pair<T?, () -> Unit> {
    var value by remember(key) { mutableStateOf<T?>(null) }
    var loading by remember(key) { mutableStateOf(false) }
    var error by remember(key) { mutableStateOf<Throwable?>(null) }
    var reload by remember(key) { mutableStateOf(0) }
    val scope = rememberCoroutineScope()
    androidx.compose.runtime.LaunchedEffect(key, reload) {
        loading = true
        error = null
        runCatching { load() }
            .onSuccess { value = it }
            .onFailure { error = it }
        loading = false
    }
    body(value, loading, error, { reload++ })
    return value to { scope.launch { reload++ } }
}

/** Backend-backed repository handle, opened lazily on a page. */
fun GitBookState.backendFor(repo: GitRepoRef?): GitBackend? =
    repo?.let { book.backends.open(it) }

