// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook.pages

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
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
import core.git.book.BackupManager
import core.git.packageformat.AppliedFile
import core.git.packageformat.EntryCheck
import core.git.packageformat.PackageBuilder
import core.git.packageformat.PackageFormat
import core.git.packageformat.PackageReader
import core.git.packageformat.StagedPackage
import core.git.packageformat.VerificationReport
import feature.gitbook.BookCard
import feature.gitbook.BookError
import feature.gitbook.BookNote
import feature.gitbook.BookProgress
import feature.gitbook.ConfirmDialog
import core.git.book.GitBookState
import feature.gitbook.MetaLine
import feature.gitbook.MonoBlock
import feature.gitbook.Tone
import feature.gitbook.errorText
import feature.gitbook.formatBytes
import java.io.File
import java.io.FileOutputStream
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Migration page: Project Exchange packages (`.rmpatch`).
 *
 * Export: choose a linked folder, light package (default) or "with images",
 * build in the background with progress, then share the file.
 * Import: pick a file, verify manifest/checksums/paths, preview additions,
 * modifications and conflicts, create a backup, then apply into a **new folder**
 * by default. Deletions are never applied and placeholders never replace images.
 */
@Composable
fun GitMigrationScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var withImages by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var progressText by remember { mutableStateOf("") }
    var progressBytes by remember { mutableStateOf(0L) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var report by remember { mutableStateOf<VerificationReport?>(null) }
    var staged by remember { mutableStateOf<StagedPackage?>(null) }
    var preview by remember { mutableStateOf<Pair<EntryCheck, String>?>(null) }
    var applied by remember { mutableStateOf<List<AppliedFile>>(emptyList()) }
    var confirmApply by remember { mutableStateOf(false) }
    var applyTarget by remember { mutableStateOf<File?>(null) }

    fun importFile(uri: Uri) {
        scope.launch {
            busy = true
            error = null
            report = null
            staged = null
            withContext(Dispatchers.IO) {
                runCatching {
                    val temp = File(context.cacheDir, "import-${System.currentTimeMillis()}.rmpatch")
                    context.contentResolver.openInputStream(uri)?.use { input ->
                        FileOutputStream(temp).use { output -> input.copyTo(output) }
                    } ?: throw IllegalArgumentException("Cannot read the file")
                    val localRoot = state.selected?.path?.let { File(it) }
                    val stagedPackage = PackageReader.stage(temp, localRoot)
                    temp.delete()
                    stagedPackage
                }
            }.onSuccess { staged = it; report = it.report }
                .onFailure { error = it }
            busy = false
        }
    }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) importFile(uri)
    }

    // Resource reads happen here, in the composable scope: the page body is a
    // LazyListScope lambda and item onClick handlers are not composable.
    val exportTitle = stringResource(R.string.gitbook_package_export)
    val importTitle = stringResource(R.string.gitbook_package_import)
    val appliedTitle = stringResource(R.string.gitbook_applied_files)
    val diffEmpty = stringResource(R.string.gitbook_diff_empty)

    BookPage(state, stringResource(R.string.gitbook_migration_title), stringResource(R.string.gitbook_migration_sub), onBack) {
        section(exportTitle)
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(stringResource(R.string.gitbook_package_with_images), style = MaterialTheme.typography.bodyLarge)
                    Switch(withImages, { withImages = it })
                }
                BookNote(
                    if (withImages) stringResource(R.string.gitbook_package_images_note)
                    else stringResource(R.string.gitbook_package_light_note),
                    if (withImages) Tone.WARN else Tone.INFO
                )
                OutlinedButton(
                    onClick = {
                        val root = state.selected?.path?.let { File(it) }
                        if (root == null || !root.isDirectory) {
                            error = IllegalArgumentException(context.getString(R.string.gitbook_backup_needs_folder))
                            return@OutlinedButton
                        }
                        scope.launch {
                            busy = true
                            error = null
                            withContext(Dispatchers.IO) {
                                runCatching {
                                    val out = File(core.git.book.AppPackageStore.packagesDir(context), "package-${System.currentTimeMillis()}.rmpatch")
                                    PackageBuilder().build(
                                        root = root,
                                        output = out,
                                        repoName = state.selected?.name.orEmpty(),
                                        withImages = withImages
                                    ) { p ->
                                        progressText = p.path
                                        progressBytes = p.bytes
                                    }
                                }
                            }.onSuccess { result ->
                                message = context.getString(
                                    R.string.gitbook_package_done,
                                    result.included,
                                    result.placeholders,
                                    formatBytes(result.bytes)
                                )
                                val share = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                    type = "application/zip"
                                    putExtra(android.content.Intent.EXTRA_STREAM, androidx.core.content.FileProvider.getUriForFile(
                                        context, "${context.packageName}.files", result.file
                                    ))
                                    addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                }
                                runCatching { context.startActivity(android.content.Intent.createChooser(share, context.getString(R.string.gitbook_share_package))) }
                            }.onFailure { error = it }
                            busy = false
                        }
                    },
                    enabled = !busy && state.selected?.isLocal == true,
                    modifier = Modifier.fillMaxWidth()
                ) { Text(stringResource(R.string.gitbook_build_package)) }
            }
        }
        if (busy) item { BookProgress(progressText.ifBlank { stringResource(R.string.gitbook_working) }, progressBytes) }

        section(importTitle)
        item {
            OutlinedButton(
                onClick = { picker.launch(arrayOf("application/zip", "application/octet-stream", "*/*")) },
                enabled = !busy,
                modifier = Modifier.padding(horizontal = 16.dp).fillMaxWidth()
            ) { Text(stringResource(R.string.gitbook_pick_package)) }
        }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        report?.let { r ->
            if (r.manifest == null) {
                item { BookError(r.errors.joinToString("\n").ifBlank { stringResource(R.string.gitbook_invalid_package) }) }
            } else {
                item {
                    BookCard {
                        Text(stringResource(R.string.gitbook_package_report), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        MetaLine(stringResource(R.string.gitbook_package_repo), r.manifest.repoName)
                        MetaLine(stringResource(R.string.gitbook_package_format_version), "${r.manifest.version}")
                        MetaLine(stringResource(R.string.gitbook_package_created), r.manifest.createdAt.take(19))
                        MetaLine(stringResource(R.string.gitbook_package_with_images), if (r.manifest.withImages) "✓" else "—")
                        MetaLine(stringResource(R.string.gitbook_package_new), r.additions.size.toString())
                        MetaLine(stringResource(R.string.gitbook_package_modified), r.modifications.size.toString())
                        MetaLine(stringResource(R.string.gitbook_package_conflicts), r.conflicts.size.toString())
                        MetaLine(stringResource(R.string.gitbook_package_placeholders), r.placeholders.size.toString())
                        MetaLine(stringResource(R.string.gitbook_package_excluded), r.manifest.excluded.size.toString())
                        if (!r.valid) Text(stringResource(R.string.gitbook_package_invalid), color = MaterialTheme.colorScheme.error)
                    }
                }
                if (r.errors.isNotEmpty()) item { BookNote(r.errors.joinToString("\n"), Tone.ERROR) }
                if (r.valid && staged == null) {
                    item { BookNote(stringResource(R.string.gitbook_package_staged_gone), Tone.ERROR) }
                } else if (r.valid) {
                    item {
                        OutlinedButton(
                            onClick = { confirmApply = true },
                            modifier = Modifier.padding(horizontal = 16.dp).fillMaxWidth()
                        ) { Text(stringResource(R.string.gitbook_apply_package)) }
                    }
                }
            }
        }

        if (report?.valid == true) {
            val entries = (report?.additions.orEmpty() + report?.modifications.orEmpty()).take(300)
            items(entries, key = { it.entry.path }) { check ->
                BookCard(onClick = {
                    val diff = staged?.let { s ->
                        runCatching {
                            PackageFormat.previewDiff(s.dir, check.entry, File(state.selected?.path.orEmpty()))
                        }.getOrNull() ?: check.entry.commitMessage
                    }
                    preview = check to (diff ?: diffEmpty)
                }) {
                    Text(
                        check.entry.targetPath,
                        style = MaterialTheme.typography.bodyLarge,
                        fontWeight = FontWeight.Medium
                    )
                    MetaLine(stringResource(R.string.gitbook_package_action), check.entry.action.name.lowercase())
                    MetaLine(stringResource(R.string.gitbook_package_commit_message), check.entry.commitMessage)
                    MetaLine(stringResource(R.string.gitbook_package_sha), check.entry.sha256.take(16))
                }
            }
        }

        if (applied.isNotEmpty()) {
            section(appliedTitle)
            items(applied.size, key = { "applied-$it" }) { index ->
                val file = applied[index]
                BookCard {
                    Text(file.path, style = MaterialTheme.typography.bodySmall)
                    Text(file.outcome + " · " + file.commitMessage, style = MaterialTheme.typography.labelSmall)
                }
            }
        }
    }

    if (confirmApply) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_apply_package),
            body = stringResource(R.string.gitbook_apply_body),
            confirmLabel = stringResource(R.string.gitbook_apply_package),
            onDismiss = { confirmApply = false },
            onConfirm = {
                confirmApply = false
                val stage = staged ?: return@ConfirmDialog
                scope.launch {
                    busy = true
                    val result = withContext(Dispatchers.IO) {
                        runCatching {
                            val target = File(core.git.book.AppPackageStore.importsDir(context), "imported-" + System.currentTimeMillis())
                            target.mkdirs()
                            // Back up the local folder before touching anything.
                            state.selected?.path?.let { existing ->
                                runCatching {
                                    BackupManager(core.git.book.AppPackageStore.backupsDir(context))
                                        .backup(File(existing), "pre-import-" + System.currentTimeMillis())
                                }
                            }
                            val files = PackageFormat.apply(stage.dir, stage.report, target)
                            applyTarget = target
                            files
                        }
                    }
                    result.onSuccess {
                        applied = it
                        message = context.getString(R.string.gitbook_applied, it.size)
                    }.onFailure { error = it }
                    busy = false
                }
            }
        )
    }

    preview?.let { (check, text) ->
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { preview = null },
            title = { Text(check.entry.targetPath, maxLines = 2) },
            text = {
                Column(
                    Modifier.fillMaxWidth().heightIn(max = 420.dp).verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    MonoBlock(text)
                    Text(
                        stringResource(R.string.gitbook_package_commit_message) + ": " + check.entry.commitMessage,
                        style = MaterialTheme.typography.labelSmall
                    )
                }
            },
            confirmButton = { TextButton(onClick = { preview = null }) { Text(stringResource(R.string.common_close)) } }
        )
    }
}
