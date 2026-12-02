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
import core.git.book.BackupInfo
import core.git.book.BackupManager
import feature.gitbook.BookCard
import feature.gitbook.BookEmpty
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookProgress
import feature.gitbook.ConfirmDialog
import feature.gitbook.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.Tone
import feature.gitbook.errorText
import feature.gitbook.formatBytes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/**
 * Backups page: backup a folder (or a remote repository snapshot), restore to a
 * **new** space by default, compare before replacing, and delete old backups.
 */
@Composable
fun GitBackupsScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val manager = remember { BackupManager(core.git.book.AppPackageStore.backupsDir(context)) }
    var backups by remember { mutableStateOf<List<BackupInfo>>(emptyList()) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var progress by remember { mutableStateOf(0) }
    var label by remember { mutableStateOf("") }
    var restoring by remember { mutableStateOf<BackupInfo?>(null) }
    var compareResult by remember { mutableStateOf("") }

    fun reload() {
        backups = runCatching { manager.list() }.getOrDefault(emptyList())
    }
    androidx.compose.runtime.LaunchedEffect(Unit) { reload() }

    BookPage(state, stringResource(R.string.gitbook_backups_title), stringResource(R.string.gitbook_backups_sub), onBack) {
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    label,
                    { label = it },
                    label = { Text(stringResource(R.string.gitbook_backup_label)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedButton(
                    onClick = {
                        val target = state.selected?.path?.let { File(it) }
                        if (target == null || !target.isDirectory) {
                            error = IllegalArgumentException(context.getString(R.string.gitbook_backup_needs_folder))
                            return@OutlinedButton
                        }
                        scope.launch {
                            busy = true
                            error = null
                            withContext(Dispatchers.IO) {
                                runCatching { manager.backup(target, label.ifBlank { state.selected?.name ?: "backup" }) { progress = it } }
                            }.onSuccess {
                                message = context.getString(R.string.gitbook_backup_done, it.entries)
                                reload()
                            }.onFailure { error = it }
                            busy = false
                        }
                    },
                    enabled = !busy
                ) { Text(stringResource(R.string.gitbook_create_backup)) }
            }
        }
        if (busy) item { BookProgress(stringResource(R.string.gitbook_backup_running), progress.toLong()) }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        if (backups.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_backups_empty)) }
        items(backups, key = { it.id }) { backup ->
            BookCard {
                Text(backup.label.ifBlank { backup.id }, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                MetaLine(stringResource(R.string.gitbook_backup_date), java.text.SimpleDateFormat("yyyy-MM-dd HH:mm", java.util.Locale.getDefault()).format(java.util.Date(backup.createdAt)))
                MetaLine(stringResource(R.string.gitbook_backup_files), "${backup.entries}")
                MetaLine(stringResource(R.string.gitbook_backup_size), formatBytes(backup.bytes))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = {
                        scope.launch {
                            compareResult = withContext(Dispatchers.IO) {
                                runCatching {
                                    val target = state.selected?.path?.let { File(it) }
                                    if (target == null) "—" else {
                                        val (added, removed, common) = manager.compare(backup.id, target)
                                        context.getString(R.string.gitbook_compare_backup, added.size, removed.size, common.size)
                                    }
                                }.getOrElse { errorText(context, it) }
                            }
                        }
                    }) { Text(stringResource(R.string.gitbook_compare)) }
                    OutlinedButton(onClick = { restoring = backup }) { Text(stringResource(R.string.gitbook_restore)) }
                    OutlinedButton(onClick = {
                        if (manager.delete(backup.id)) reload() else error = IllegalStateException("Delete failed")
                    }) { Text(stringResource(R.string.delete)) }
                }
            }
        }
        if (compareResult.isNotBlank()) item { BookNote(compareResult, Tone.INFO) }
    }

    restoring?.let { backup ->
        ConfirmDialog(
            title = stringResource(R.string.gitbook_restore),
            body = stringResource(R.string.gitbook_restore_body, backup.label, backup.entries),
            confirmLabel = stringResource(R.string.gitbook_restore_new),
            onDismiss = { restoring = null },
            onConfirm = {
                restoring = null
                if (state.selected == null) return@ConfirmDialog
                scope.launch {
                    withContext(Dispatchers.IO) {
                        runCatching {
                            val dest = File(core.git.book.AppPackageStore.importsDir(context), "restore-" + System.currentTimeMillis())
                            val count = manager.restore(backup.id, dest)
                            dest to count
                        }
                    }.onSuccess { (dest, count) ->
                        message = context.getString(R.string.gitbook_restored_to, dest.name, count)
                    }.onFailure { error = it }
                }
            }
        )
    }
}
