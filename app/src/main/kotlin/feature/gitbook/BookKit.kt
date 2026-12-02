// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook

import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.EmptyState

/** Shared building blocks for the Git book. Mobile-first, RTL aware. */

@Composable
fun BookHeader(title: String, subtitle: String = "", trailing: @Composable (() -> Unit)? = null) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(
                title,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.semantics { heading() }
            )
            if (subtitle.isNotBlank()) {
                Text(
                    subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
        trailing?.invoke()
    }
}

@Composable
fun BookCard(onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(20.dp)
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 5.dp)
            .clip(shape)
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier),
        shape = shape,
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) { content() }
    }
}

@Composable
fun BookRow(
    title: String,
    subtitle: String = "",
    leading: @Composable (() -> Unit)? = null,
    trailing: @Composable (() -> Unit)? = null,
    onClick: (() -> Unit)? = null,
    enabled: Boolean = true
) {
    Row(
        Modifier
            .fillMaxWidth()
            .then(if (onClick != null && enabled) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier)
            .heightIn(min = 56.dp)
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (leading != null) leading()
        Column(Modifier.weight(1f)) {
            Text(
                title,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Medium,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            if (subtitle.isNotBlank()) {
                Text(
                    subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
        trailing?.invoke()
    }
}

@Composable
fun BookSectionTitle(title: String, action: String? = null, onAction: (() -> Unit)? = null) {
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            title,
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.weight(1f)
        )
        if (action != null && onAction != null) {
            TextButton(onClick = onAction) { Text(action) }
        }
    }
}

@Composable
fun BookNote(text: String, tone: Tone = Tone.INFO, action: (@Composable () -> Unit)? = null) {
    val scheme = MaterialTheme.colorScheme
    val (bg, fg, icon) = when (tone) {
        Tone.INFO -> Triple(scheme.secondaryContainer, scheme.onSecondaryContainer, Icons.Filled.Info)
        Tone.WARN -> Triple(scheme.tertiaryContainer, scheme.onTertiaryContainer, Icons.Filled.Warning)
        Tone.ERROR -> Triple(scheme.errorContainer, scheme.onErrorContainer, Icons.Filled.Warning)
    }
    Surface(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 5.dp),
        shape = RoundedCornerShape(18.dp),
        color = bg,
        contentColor = fg
    ) {
        Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(text, style = MaterialTheme.typography.bodySmall)
                action?.invoke()
            }
        }
    }
}

enum class Tone { INFO, WARN, ERROR }

@Composable
fun BookLoading(text: String = stringResource(R.string.gitbook_loading)) {
    Row(
        Modifier.fillMaxWidth().padding(24.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically
    ) {
        CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp)
        Text(text, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
fun BookProgress(text: String, bytes: Long = 0) {
    Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(text, style = MaterialTheme.typography.bodySmall)
        if (bytes > 0) {
            Text(
                stringResource(R.string.gitbook_bytes, formatBytes(bytes)),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        LinearProgressIndicator(Modifier.fillMaxWidth())
    }
}

@Composable
fun BookEmpty(text: String, actionLabel: String? = null, onAction: (() -> Unit)? = null) {
    Column(
        Modifier.fillMaxSize().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        EmptyState(text, Modifier.fillMaxWidth())
        if (actionLabel != null && onAction != null) {
            OutlinedButton(onClick = onAction, modifier = Modifier.padding(top = 12.dp)) { Text(actionLabel) }
        }
    }
}

@Composable
fun BookError(message: String, retry: (() -> Unit)? = null) {
    if (retry != null) {
        BookNote(message, Tone.ERROR) { TextButton(onClick = retry) { Text(stringResource(R.string.gitbook_retry)) } }
    } else {
        BookNote(message, Tone.ERROR)
    }
}

@Composable
fun BookChips(labels: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    Row(
        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        labels.forEachIndexed { index, label ->
            val active = index == selected
            Surface(
                modifier = Modifier
                    .heightIn(min = 40.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .selectable(selected = active, role = Role.Tab) { onSelect(index) },
                shape = RoundedCornerShape(12.dp),
                color = if (active) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceContainerLow,
                border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
            ) {
                Row(Modifier.padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        label,
                        style = MaterialTheme.typography.labelLarge,
                        color = if (active) MaterialTheme.colorScheme.onSecondaryContainer else MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1
                    )
                }
            }
        }
    }
}

/** Simple key/value line used in metadata cards. */
@Composable
fun MetaLine(label: String, value: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            label,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.weight(1f)
        )
        Text(
            value,
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1.4f),
            textAlign = TextAlign.End
        )
    }
}

@Composable
fun BookDivider() {
    HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = MaterialTheme.colorScheme.outlineVariant)
}

/** Confirmation dialog for operations that can lose data. */
@Composable
fun ConfirmDialog(
    title: String,
    body: String,
    confirmLabel: String,
    destructive: Boolean = false,
    onDismiss: () -> Unit,
    onConfirm: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = { Text(body) },
        confirmButton = {
            TextButton(onClick = { onConfirm() }) {
                Text(
                    confirmLabel,
                    color = if (destructive) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold
                )
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) } }
    )
}

@Composable
fun SuccessBadge(text: String) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Icon(Icons.Filled.Check, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
        Text(text, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
    }
}

/** Monospaced block for hashes, diffs and file contents. */
/**
 * Scrollable monospace block for diffs, commit messages and file contents.
 *
 * The content is source code (English identifiers, `+`/`-` diff markers), so it
 * is forced to LTR even when the app runs in Arabic. Without this the bidi
 * algorithm reorders the diff and makes added/removed lines unreadable.
 */
@Composable
fun MonoBlock(text: String, maxLines: Int = Int.MAX_VALUE) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceContainerHigh
    ) {
        Text(
            text,
            modifier = Modifier
                .padding(10.dp)
                .horizontalScroll(rememberScrollState()),
            style = MaterialTheme.typography.bodySmall.copy(
                fontFamily = FontFamily.Monospace,
                fontSize = 12.sp,
                lineHeight = 17.sp,
                // Diffs and file paths are source text: keep them LTR even in the
                // Arabic UI, otherwise bidi reorders the +/- markers.
                textDirection = TextDirection.Content,
                textAlign = TextAlign.Start
            ),
            maxLines = maxLines,
            softWrap = false
        )
    }
}

@Composable
fun BookBannerProgress(visible: Boolean, text: String) {
    if (!visible) return
    Box(Modifier.fillMaxWidth()) {
        LinearProgressIndicator(Modifier.fillMaxWidth())
        Text(
            text,
            Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
            style = MaterialTheme.typography.labelSmall
        )
    }
}

enum class BookErrorKind { AUTH, RATE_LIMIT, FORBIDDEN, NOT_FOUND, NETWORK, UNSUPPORTED, OTHER }

/** Error classification: network failures, expired tokens and API limits. */
object BookErrors {
    fun kind(error: Throwable): BookErrorKind {
        // Prefer the structured flags GitHubException now carries: matching on
        // message text alone misreads 403 (quota vs permission) and 401s that
        // GitHub words differently across endpoints.
        (error as? core.git.book.GitHubException)?.let { gh ->
            when {
                gh.rateLimited -> return BookErrorKind.RATE_LIMIT
                gh.unauthorized -> return BookErrorKind.AUTH
                gh.status == 404 -> return BookErrorKind.NOT_FOUND
                gh.status == 403 -> return BookErrorKind.FORBIDDEN
                gh.status == 0 -> return BookErrorKind.NETWORK
            }
        }
        val raw = (error.message ?: "") + " " + (error.cause?.message ?: "")
        return when {
            raw.contains("401") || raw.contains("Bad credentials", true) ||
                raw.contains("expired", true) || raw.contains("invalid or expired", true) -> BookErrorKind.AUTH
            raw.contains("403") && (raw.contains("rate limit", true) || raw.contains("API rate", true)) -> BookErrorKind.RATE_LIMIT
            raw.contains("403") -> BookErrorKind.FORBIDDEN
            raw.contains("404") -> BookErrorKind.NOT_FOUND
            raw.contains("Unable to resolve host", true) || raw.contains("UnknownHost", true) ||
                raw.contains("timeout", true) || raw.contains("timed out", true) ||
                raw.contains("Connection", true) || raw.contains("SSL", true) -> BookErrorKind.NETWORK
            error is core.git.engine.GitOpException && raw.contains("not available", true) -> BookErrorKind.UNSUPPORTED
            else -> BookErrorKind.OTHER
        }
    }
}

@Composable
fun errorText(error: Throwable): String = errorText(androidx.compose.ui.platform.LocalContext.current, error)

/**
 * Non-composable variant so background lambdas (`withContext(Dispatchers.IO)`)
 * can turn a failure into the same user-facing sentence.
 */
fun errorText(context: android.content.Context, error: Throwable): String {
    val message = error.message ?: ""
    return when (BookErrors.kind(error)) {
        BookErrorKind.AUTH -> context.getString(R.string.gitbook_err_auth)
        BookErrorKind.RATE_LIMIT -> context.getString(R.string.gitbook_err_rate)
        BookErrorKind.FORBIDDEN -> context.getString(R.string.gitbook_err_forbidden)
        BookErrorKind.NOT_FOUND -> context.getString(R.string.gitbook_err_notfound)
        BookErrorKind.NETWORK -> context.getString(R.string.gitbook_err_network)
        BookErrorKind.UNSUPPORTED -> message.ifBlank { context.getString(R.string.gitbook_err_unsupported) }
        BookErrorKind.OTHER -> message.ifBlank { context.getString(R.string.gitbook_err_other) }
    }
}

fun formatBytes(bytes: Long): String {
    if (bytes < 1024) return "$bytes B"
    val units = listOf("KB", "MB", "GB")
    var value = bytes.toDouble()
    var unit = -1
    while (value >= 1024 && unit < units.lastIndex) {
        value /= 1024
        unit++
    }
    return String.format(java.util.Locale.US, "%.1f %s", value, units[unit])
}
