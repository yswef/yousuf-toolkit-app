// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.reader

import android.Manifest
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.Environment
import android.os.Build
import android.webkit.MimeTypeMap
import android.os.ParcelFileDescriptor
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import com.yousuf.toolkit.R
import core.design.InfoCard
import core.design.InfoTone
import core.design.ScreenScaffold
import core.design.V3Chip
import core.device.LanShareManager
import core.device.NearbySharePeer
import core.files.FileItem
import core.files.FileManager
import core.files.SortMode
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

@Composable
fun FileManagerScreen(onBack: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val lanShare = remember(context) { LanShareManager(context) }
    var nearbyFile by remember { mutableStateOf<File?>(null) }
    var nearbyFileTemporary by remember { mutableStateOf(false) }
    var selectedPeer by remember { mutableStateOf<NearbySharePeer?>(null) }
    var nearbyCode by remember { mutableStateOf("") }
    var tab by remember { mutableStateOf(0) }
    DisposableEffect(lanShare) { onDispose { lanShare.close() } }
    var granted by remember { mutableStateOf(canReadFiles()) }
    var root by remember { mutableStateOf(runCatching { Environment.getExternalStorageDirectory() }.getOrNull() ?: context.filesDir) }
    var current by remember { mutableStateOf(root) }
    var query by remember { mutableStateOf("") }
    var sort by remember { mutableStateOf(SortMode.NAME) }
    var ascending by remember { mutableStateOf(true) }
    var grid by remember { mutableStateOf(false) }
    var clipboard by remember { mutableStateOf<Pair<File, Boolean>?>(null) }
    var docs by remember { mutableStateOf<List<FileItem>>(emptyList()) }
    var opened by remember { mutableStateOf<File?>(null) }
    var markdown by remember { mutableStateOf("") }
    var raw by remember { mutableStateOf(false) }
    var pdfPages by remember { mutableStateOf(0) }
    var pdfPage by remember { mutableStateOf(0) }
    var pdfBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var status by remember { mutableStateOf("") }
    var installedApps by remember { mutableStateOf<List<Pair<String, String>>>(emptyList()) }
    var showAppPicker by remember { mutableStateOf(false) }
    var shareBusy by remember { mutableStateOf(false) }

    val permLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        granted = canReadFiles()
        docs = FileManager.scanDocuments(root)
    }

    fun openFile(file: File) {
        opened = file
        status = ""
        when (file.extension.lowercase()) {
            "pdf" -> {
                scope.launch {
                    val count = withContext(Dispatchers.IO) { pdfPageCount(file) }
                    if (count == null || count <= 0) status = context.getString(R.string.files_open_fail)
                    else {
                        pdfPages = count
                        pdfPage = 0
                        pdfBitmap = withContext(Dispatchers.IO) { renderPdfPage(file, 0, 1080)?.first }
                    }
                }
            }
            "md", "markdown", "txt" -> {
                markdown = runCatching { file.readText() }.getOrDefault("")
                raw = false
            }
            else -> status = context.getString(R.string.files_open_fail)
        }
    }

    fun sendShare(files: List<File>, mime: String, chooserTitle: String) {
        val uris = files.map { FileProvider.getUriForFile(context, "${context.packageName}.files", it) }
        val intent = if (uris.size == 1) {
            Intent(Intent.ACTION_SEND).apply { type = mime; putExtra(Intent.EXTRA_STREAM, uris.first()) }
        } else {
            Intent(Intent.ACTION_SEND_MULTIPLE).apply { type = mime; putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(uris)) }
        }.apply {
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            if (uris.isNotEmpty()) {
                clipData = ClipData.newUri(context.contentResolver, chooserTitle, uris.first()).apply {
                    uris.drop(1).forEach { addItem(ClipData.Item(it)) }
                }
            }
        }
        context.startActivity(Intent.createChooser(intent, chooserTitle))
    }

    fun shareFileOrFolder(file: File) {
        scope.launch {
            shareBusy = true
            status = "جارٍ تجهيز المشاركة…"
            runCatching {
                val prepared = withContext(Dispatchers.IO) {
                    if (file.isDirectory) {
                        val shareDir = File(context.cacheDir, "shared").apply { mkdirs() }
                        val zip = File(shareDir, "${file.name.replace(Regex("[^A-Za-z0-9._-]"), "_")}-${System.currentTimeMillis()}.zip")
                        zipFolder(file, zip)
                        zip
                    } else file
                }
                val mime = if (file.isDirectory) "application/zip" else MimeTypeMap.getSingleton().getMimeTypeFromExtension(file.extension.lowercase()) ?: "*/*"
                sendShare(listOf(prepared), mime, if (file.isDirectory) "مشاركة مجلد مضغوط" else "مشاركة ملف")
                status = "اختر تطبيق الإرسال من قائمة المشاركة."
            }.onFailure { status = "تعذرت مشاركة العنصر: ${it.message.orEmpty()}" }
            shareBusy = false
        }
    }

    fun shareApplication(pkg: String, label: String) {
        showAppPicker = false
        scope.launch {
            shareBusy = true
            status = "جارٍ تجهيز حزمة التطبيق…"
            runCatching {
                val info = context.packageManager.getApplicationInfo(pkg, 0)
                val sourceFiles = listOf(info.sourceDir) + info.splitSourceDirs.orEmpty()
                val copied: List<File> = withContext(Dispatchers.IO) {
                    val dir = File(context.cacheDir, "shared/apps").apply { mkdirs() }
                    dir.listFiles()?.forEach { it.delete() }
                    sourceFiles.mapIndexed { index, path ->
                        val suffix = if (index == 0) "base" else "split$index"
                        File(dir, "${label.replace(Regex("[^A-Za-z0-9._-]"), "_")}-$suffix.apk").also { target -> File(path).copyTo(target, overwrite = true) }
                    }
                }
                sendShare(copied, "application/vnd.android.package-archive", "مشاركة تطبيق $label")
                status = "تم تجهيز ملفات APK؛ اختر وسيلة الإرسال. قد تتطلب التطبيقات المقسمة إرسال كل ملفات APK معاً."
            }.onFailure { status = "تعذرت مشاركة التطبيق: ${it.message.orEmpty()}" }
            shareBusy = false
        }
    }

    fun openNearbyShare(file: File, temporary: Boolean = false) {
        nearbyFileTemporary = temporary
        nearbyFile = file
        selectedPeer = null
        nearbyCode = ""
        if (lanShare.peers.isEmpty()) {
            status = "جارٍ اكتشاف جهاز الاستقبال على الشبكة المحلية…"
            lanShare.discover(scope)
        }
    }

    fun shareApplicationNearby(pkg: String, label: String) {
        showAppPicker = false
        scope.launch {
            shareBusy = true
            status = "جارٍ تجهيز APK للإرسال القريب…"
            runCatching {
                val archive = withContext(Dispatchers.IO) {
                    val info = context.packageManager.getApplicationInfo(pkg, 0)
                    val folder = File(context.cacheDir, "shared/apps").apply { mkdirs() }
                    folder.listFiles()?.forEach { it.delete() }
                    val sources = listOf(info.sourceDir) + info.splitSourceDirs.orEmpty()
                    sources.forEachIndexed { index, path ->
                        val suffix = if (index == 0) "base" else "split$index"
                        File(folder, "${label.replace(Regex("[^A-Za-z0-9._-]"), "_")}-$suffix.apk").also { File(path).copyTo(it, overwrite = true) }
                    }
                    val zip = File(context.cacheDir, "shared/${label.replace(Regex("[^A-Za-z0-9._-]"), "_")}-${System.currentTimeMillis()}.zip")
                    zipFolder(folder, zip)
                    zip
                }
                openNearbyShare(archive, temporary = true)
            }.onFailure { status = "تعذّر تجهيز APK: ${it.message.orEmpty()}" }
            shareBusy = false
        }
    }

    if (!granted) {
        ScreenScaffold(title = stringResource(R.string.files_title), onBack = onBack) { padding ->
            Column(Modifier.fillMaxSize().padding(padding).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                InfoCard(text = stringResource(R.string.files_permission), tone = InfoTone.WARN)
                Button(onClick = {
                    runCatching {
                        permLauncher.launch(
                            Intent(
                                Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                                Uri.parse("package:" + context.packageName)
                            )
                        )
                    }
                }) { Text(stringResource(R.string.common_save)) }
            }
        }
        return
    }

    ScreenScaffold(title = stringResource(R.string.files_title), onBack = onBack) { padding ->
        Column(Modifier.fillMaxSize().padding(padding).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                V3Chip(stringResource(R.string.files_browse), tab == 0, { tab = 0 }, Modifier.weight(1f))
                V3Chip(stringResource(R.string.files_library), tab == 1, { tab = 1; docs = FileManager.scanDocuments(root) }, Modifier.weight(1f))
                V3Chip(stringResource(R.string.files_reader), tab == 2, { tab = 2 }, Modifier.weight(1f))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = {
                    scope.launch {
                        installedApps = withContext(Dispatchers.IO) { core.device.Access.installedApps(context) }
                        showAppPicker = true
                    }
                }, enabled = !shareBusy) { Text("مشاركة تطبيق APK") }
                OutlinedButton(onClick = {
                    if (lanShare.receiving) lanShare.stopReceiving() else lanShare.startReceiving(scope, Build.MODEL.ifBlank { "Android device" })
                }) { Text(if (lanShare.receiving) "إيقاف الاستقبال" else "استقبال عبر Wi-Fi") }
                if (shareBusy) CircularProgressIndicator(modifier = Modifier.height(32.dp))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                OutlinedButton(onClick = { lanShare.discover(scope) }) { Text("اكتشاف أجهزة قريبة") }
                if (lanShare.receiving) Text("رمز الجلسة: ${lanShare.receiveCode}", style = MaterialTheme.typography.titleSmall)
            }
            lanShare.peers.forEach { peer ->
                TextButton(onClick = { selectedPeer = peer; status = "الجهاز المحدد: ${peer.name}" }) { Text("${peer.name} · ${peer.host}") }
            }
            if (lanShare.status.isNotBlank()) Text(lanShare.status, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
            if (lanShare.progress > 0f && lanShare.progress < 1f) LinearProgressIndicator(progress = { lanShare.progress }, modifier = Modifier.fillMaxWidth())
            Text("الإرسال القريب مشفّر ويتطلب موافقة المستقبِل ورمز جلسة مؤقتاً. يمكن كذلك استخدام قائمة مشاركة Android.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            OutlinedTextField(value = query, onValueChange = { query = it }, singleLine = true, modifier = Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                SortMode.entries.forEach { mode ->
                    V3Chip(
                        stringResource(
                            when (mode) {
                                SortMode.NAME -> R.string.files_sort_name
                                SortMode.DATE -> R.string.files_sort_date
                                SortMode.SIZE -> R.string.files_sort_size
                                SortMode.TYPE -> R.string.files_sort_type
                            }
                        ),
                        sort == mode,
                        { sort = mode; ascending = !ascending }
                    )
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                V3Chip(stringResource(R.string.files_list), !grid, { grid = false })
                V3Chip(stringResource(R.string.files_grid), grid, { grid = true })
                clipboard?.let { (file, move) ->
                    OutlinedButton(onClick = {
                        if (FileManager.copy(file, current, move)) {
                            status = context.getString(R.string.files_pasted)
                            clipboard = null
                        }
                    }) { Text(stringResource(R.string.files_paste)) }
                }
            }
            if (tab == 0) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = { current = current.parentFile ?: root }) { Text(stringResource(R.string.files_up)) }
                    Text(current.absolutePath, style = MaterialTheme.typography.labelSmall, modifier = Modifier.weight(1f))
                }
                val items = FileManager.list(current, sort, ascending, query)
                if (items.isEmpty()) InfoCard(text = stringResource(R.string.files_empty), tone = InfoTone.INFO)
                LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(items, key = { it.file.absolutePath }) { item ->
                        FileRow(
                            item = item,
                            grid = grid,
                            onClick = { if (item.isDir) current = item.file else openFile(item.file) },
                            onShare = { shareFileOrFolder(item.file) },
                            onNearbyShare = { openNearbyShare(item.file) }
                        )
                        if (item.isDir) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedButton(onClick = { clipboard = item.file to false }) { Text(stringResource(R.string.files_copy)) }
                                OutlinedButton(onClick = { clipboard = item.file to true }) { Text(stringResource(R.string.files_move)) }
                            }
                        }
                    }
                }
            } else if (tab == 1) {
                if (docs.isEmpty()) docs = FileManager.scanDocuments(root)
                if (docs.isEmpty()) InfoCard(text = stringResource(R.string.files_empty), tone = InfoTone.INFO)
                LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(docs.filter { it.name.contains(query, ignoreCase = true) }, key = { it.file.absolutePath }) { item ->
                        FileRow(item, false, onClick = {
                            openFile(item.file)
                            tab = 2
                        }, onShare = { shareFileOrFolder(item.file) }, onNearbyShare = { openNearbyShare(item.file) })
                    }
                }
            } else {
                val file = opened
                if (file == null) {
                    InfoCard(text = stringResource(R.string.files_empty), tone = InfoTone.INFO)
                } else if (file.extension.lowercase() == "pdf") {
                    Text(stringResource(R.string.files_pdf_page, pdfPage + 1, pdfPages))
                    pdfBitmap?.let {
                        Image(
                            bitmap = it.asImageBitmap(), contentDescription = file.name,
                            modifier = Modifier.fillMaxWidth(), filterQuality = FilterQuality.Medium
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(enabled = pdfPage > 0, onClick = {
                            scope.launch {
                                pdfPage--
                                pdfBitmap = withContext(Dispatchers.IO) { renderPdfPage(file, pdfPage, 1080)?.first }
                            }
                        }) { Text(stringResource(R.string.files_prev)) }
                        OutlinedButton(enabled = pdfPage + 1 < pdfPages, onClick = {
                            scope.launch {
                                pdfPage++
                                pdfBitmap = withContext(Dispatchers.IO) { renderPdfPage(file, pdfPage, 1080)?.first }
                            }
                        }) { Text(stringResource(R.string.files_next)) }
                    }
                } else {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        V3Chip(stringResource(R.string.files_visual), !raw, { raw = false })
                        V3Chip(stringResource(R.string.files_raw), raw, { raw = true })
                    }
                    Text(
                        if (raw) markdown else "",
                        style = MaterialTheme.typography.bodySmall
                    )
                    if (!raw) {
                        Text(
                            text = FileManager.markdown(markdown),
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.verticalScroll(rememberScrollState())
                        )
                    }
                }
            }
            if (status.isNotBlank()) InfoCard(text = status, tone = InfoTone.INFO)
        }
    }
    if (nearbyFile != null) {
        AlertDialog(
            onDismissRequest = { nearbyFile = null; selectedPeer = null },
            title = { Text("إرسال قريب عبر Wi‑Fi") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val peer = selectedPeer
                    if (peer == null) {
                        Text("اختر جهازاً مستعداً للاستقبال.")
                        if (lanShare.peers.isEmpty()) TextButton(onClick = { lanShare.discover(scope) }) { Text("بحث مجدداً") }
                        LazyColumn(Modifier.height(280.dp)) {
                            items(lanShare.peers, key = { "${it.host}:${it.port}" }) { found ->
                                TextButton(onClick = { selectedPeer = found }, modifier = Modifier.fillMaxWidth()) { Text("${found.name} · ${found.host}") }
                            }
                        }
                    } else {
                        Text("إرسال إلى ${peer.name} · أدخل رمز الجلسة الظاهر على جهاز الاستقبال.")
                        OutlinedTextField(value = nearbyCode, onValueChange = { nearbyCode = it.mapNotNull { char -> char.digitToIntOrNull()?.digitToChar() }.joinToString("").take(12) }, label = { Text("رمز الاستقبال") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number))
                        TextButton(onClick = { selectedPeer = null }) { Text("اختيار جهاز آخر") }
                    }
                }
            },
            confirmButton = {
                TextButton(enabled = selectedPeer != null && nearbyCode.length == 12, onClick = {
                    val source = nearbyFile ?: return@TextButton
                    val destinationPeer = selectedPeer ?: return@TextButton
                    scope.launch {
                        shareBusy = true
                        val prepared = withContext(Dispatchers.IO) {
                            if (source.isDirectory) {
                                val output = File(context.cacheDir, "shared/${source.name.replace(Regex("[^A-Za-z0-9._-]"), "_")}-${System.currentTimeMillis()}.zip")
                                output.parentFile?.mkdirs()
                                zipFolder(source, output)
                                output
                            } else source
                        }
                        val sent = lanShare.sendFile(destinationPeer, prepared, nearbyCode)
                        status = lanShare.status
                        if (source.isDirectory || (nearbyFileTemporary && sent)) prepared.delete()
                        nearbyFileTemporary = false
                        nearbyFile = null
                        selectedPeer = null
                        shareBusy = false
                    }
                }) { Text("إرسال مشفّر") }
            },
            dismissButton = { TextButton(onClick = { nearbyFile = null; selectedPeer = null }) { Text("إلغاء") } }
        )
    }
    lanShare.incomingOffer?.let { offer ->
        AlertDialog(
            onDismissRequest = { lanShare.acceptOffer(false) },
            title = { Text("طلب استقبال ملف") },
            text = { Text("${offer.sender} يريد إرسال ${offer.fileName} (${android.text.format.Formatter.formatFileSize(context, offer.size)}). وافق فقط إذا كنت تنتظر هذا النقل.") },
            confirmButton = { TextButton(onClick = { lanShare.acceptOffer(true) }) { Text("قبول") } },
            dismissButton = { TextButton(onClick = { lanShare.acceptOffer(false) }) { Text("رفض") } }
        )
    }
    if (showAppPicker) {
        AlertDialog(
            onDismissRequest = { showAppPicker = false },
            title = { Text("اختر تطبيقاً لمشاركة APK") },
            text = {
                LazyColumn(Modifier.height(420.dp)) {
                    items(installedApps, key = { it.first }) { (pkg, label) ->
                        Row(Modifier.fillMaxWidth(), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                            TextButton(onClick = { shareApplication(pkg, label) }, modifier = Modifier.weight(1f)) { Text("$label · مشاركة APK", maxLines = 2) }
                            TextButton(onClick = { shareApplicationNearby(pkg, label) }) { Text("قريب") }
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { showAppPicker = false }) { Text("إغلاق") } }
        )
    }
}

@Composable
private fun FileRow(item: FileItem, grid: Boolean, onClick: () -> Unit, onShare: () -> Unit, onNearbyShare: () -> Unit) {
    Card(Modifier.fillMaxWidth().then(if (grid) Modifier.height(90.dp) else Modifier)) {
        Row(Modifier.padding(12.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Column(Modifier.weight(1f).clickable(onClick = onClick)) {
                Text(item.name, style = MaterialTheme.typography.bodyLarge, maxLines = 2)
                Text(
                    if (item.isDir) "مجلد" else "${item.extension.uppercase()} · ${FileManager.sizeText(item.size)}",
                    style = MaterialTheme.typography.labelSmall
                )
            }
            Column {
                TextButton(onClick = onShare) { Text("مشاركة") }
                TextButton(onClick = onNearbyShare) { Text("إرسال قريب") }
            }
        }
    }
}

private fun zipFolder(source: File, destination: File) {
    require(source.isDirectory) { "Not a folder" }
    ZipOutputStream(destination.outputStream().buffered()).use { zip ->
        source.walkTopDown().filter { it.isFile }.forEach { file ->
            val entryName = file.relativeTo(source.parentFile ?: source).invariantSeparatorsPath
            zip.putNextEntry(ZipEntry(entryName))
            file.inputStream().buffered().use { it.copyTo(zip) }
            zip.closeEntry()
        }
    }
}

private fun canReadFiles(): Boolean = runCatching { Environment.isExternalStorageManager() }.getOrDefault(false)

private fun pdfPageCount(target: File): Int? = runCatching {
    ParcelFileDescriptor.open(target, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
        PdfRenderer(descriptor).use { it.pageCount }
    }
}.getOrNull()

private fun renderPdfPage(target: File, index: Int, width: Int): Pair<Bitmap, Int>? = runCatching {
    ParcelFileDescriptor.open(target, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
        PdfRenderer(descriptor).use { renderer ->
            val safe = index.coerceIn(0, renderer.pageCount - 1)
            renderer.openPage(safe).use { page ->
                val height = (width.toFloat() * page.height / page.width).toInt().coerceAtLeast(1)
                val image = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
                image.eraseColor(Color.WHITE)
                page.render(image, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                image to safe
            }
        }
    }
}.getOrNull()
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
