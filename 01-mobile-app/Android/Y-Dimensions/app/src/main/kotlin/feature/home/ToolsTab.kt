// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.home

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.AlertDialog
import androidx.compose.foundation.gestures.detectDragGesturesAfterLongPress
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.ui.Alignment
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.BookSymbol
import core.design.InfoCard
import core.design.LocalUiState
import core.design.UiMode
import core.design.V3Group
import core.design.V3QuickAction
import core.design.V3Row
import core.design.V3SectionHeader
import core.navigation.Routes
import core.apps.moodHiddenRoutes
import data.local.LocalStore

private data class ToolLink(val title: Int, val subtitle: Int, val route: String, val icon: ImageVector)

@Composable
fun ToolsTab(onFeature: (String) -> Unit, modifier: Modifier = Modifier, initialQuery: String = "") {
    val store = LocalStore.current
    val context = LocalContext.current
    var opening by remember { mutableStateOf<MagicBook?>(null) }
    var viewMode by remember { mutableStateOf(store.booksView) }
    var reorder by remember { mutableStateOf(false) }
    var addingTool by remember { mutableStateOf(false) }
    var query by rememberSaveable(initialQuery) { mutableStateOf(initialQuery) }
    val hidden = store.hiddenRoutes + moodHiddenRoutes(store.mood)
    val advancedRoutes = setOf(Routes.GIT, Routes.DEVMODE, Routes.TESTS)
    val simpleMode = LocalUiState.current.mode == UiMode.SIMPLE
    val allRoutes = bookSections.flatMap { it.books }.map { it.route }
    val order = (store.routeOrder.filter { it in allRoutes } + allRoutes.filter { it !in store.routeOrder }).distinct()
    val visibleSections = bookSections.mapNotNull { section ->
        val sectionTitle = stringResource(section.title)
        val books = section.books.filter { book ->
            book.route !in hidden && (!simpleMode || book.route !in advancedRoutes) && (
                query.isBlank() ||
                    stringResource(book.title).contains(query, ignoreCase = true) ||
                    sectionTitle.contains(query, ignoreCase = true) ||
                    book.route.contains(query, ignoreCase = true)
            )
        }.sortedBy { order.indexOf(it.route) }
        if (books.isEmpty()) null else section.copy(books = books)
    }

    val availableTools = listOf(
        ToolLink(R.string.feature_wallets, R.string.v3_tools_sub_wallets, Routes.WALLETS, Icons.Filled.ShoppingCart),
        ToolLink(R.string.feature_money, R.string.v3_tools_sub_advanced, Routes.MONEY, Icons.Filled.CheckCircle),
        ToolLink(R.string.feature_life, R.string.v3_tools_sub_life, Routes.HEALTHPRO, Icons.Filled.Person),
        ToolLink(R.string.feature_workouts, R.string.v3_tools_sub_workouts, Routes.WORKOUTS, Icons.Filled.Info),
        ToolLink(R.string.emergency_title, R.string.emergency_hint, Routes.EMERGENCY, Icons.Filled.Info),
        ToolLink(R.string.agecalc_title, R.string.agecalc_hint, Routes.AGECALC, Icons.Filled.Person),
        ToolLink(R.string.device_tools_hub, R.string.device_tools_hub_sub, Routes.DEVICE, Icons.Filled.Settings),
        ToolLink(R.string.device_tab_usage, R.string.usage_hint, Routes.DEVICE_USAGE, Icons.Filled.Info),
        ToolLink(R.string.feature_blocker, R.string.blocker_desc, Routes.BLOCKER, Icons.Filled.Settings),
        ToolLink(R.string.device_tab_domains, R.string.domains_desc, Routes.FIREWALL, Icons.Filled.Search),
        ToolLink(R.string.device_tab_notifications, R.string.device_tab_notifications, Routes.DEVICE_NOTIFICATIONS, Icons.Filled.CheckCircle),
        ToolLink(R.string.feature_vault, R.string.v3_tools_sub_vault, Routes.VAULT, Icons.Filled.List)
    )
    LazyVerticalGrid(
        columns = when (viewMode) {
            "large" -> GridCells.Fixed(2)
            "list" -> GridCells.Fixed(1)
            else -> GridCells.Fixed(3)
        },
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 132.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item(span = { GridItemSpan(maxLineSpan) }, key = "tools-head") {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(26.dp),
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    trailingIcon = {
                        if (query.isNotEmpty()) {
                            IconButton(onClick = { query = "" }) {
                                Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.v3_tools_clear))
                            }
                        }
                    },
                    placeholder = { Text(stringResource(R.string.tools_search)) }
                )
                Text(
                    stringResource(R.string.tools_subtitle),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(selected = viewMode == "large", onClick = { viewMode = "large"; store.updateBooksView("large") }, label = { Text(stringResource(R.string.tools_view_large)) })
                    FilterChip(selected = viewMode == "medium", onClick = { viewMode = "medium"; store.updateBooksView("medium") }, label = { Text(stringResource(R.string.tools_view_medium)) })
                    FilterChip(selected = viewMode == "list", onClick = { viewMode = "list"; store.updateBooksView("list") }, label = { Text(stringResource(R.string.tools_view_list)) })
                    FilterChip(selected = reorder, onClick = { reorder = !reorder }, label = { Text(stringResource(R.string.tools_reorder)) })
                }
            }
        }

        if (query.isBlank()) {
            item(span = { GridItemSpan(maxLineSpan) }, key = "tools-quick") {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    V3QuickAction(
                        stringResource(R.string.feature_water), BookSymbol.DROP,
                        { onFeature(Routes.WATER) }, Modifier.weight(1f)
                    )
                    V3QuickAction(
                        stringResource(R.string.feature_sleep), BookSymbol.MOON,
                        { onFeature(Routes.SLEEP) }, Modifier.weight(1f)
                    )
                    V3QuickAction(
                        stringResource(R.string.feature_faith), BookSymbol.STAR,
                        { onFeature(Routes.FAITH) }, Modifier.weight(1f)
                    )
                    V3QuickAction(
                        stringResource(R.string.feature_library), BookSymbol.ORB,
                        { onFeature(Routes.LIBRARY) }, Modifier.weight(1f)
                    )
                }
            }

            item(span = { GridItemSpan(maxLineSpan) }, key = "tools-groups") {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.pointerInput(Unit) { detectTapGestures(onLongPress = { reorder = true }) }
                ) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        V3SectionHeader(title = stringResource(R.string.tools_my_tools))
                        IconButton(onClick = { addingTool = true }) {
                            Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.tools_add_tool))
                        }
                    }
                    val pinned = availableTools.filter { it.route in store.toolsPinned }
                    if (pinned.isEmpty()) {
                        InfoCard(text = stringResource(R.string.tools_pinned_empty))
                    } else {
                        V3Group {
                            pinned.forEachIndexed { index, link ->
                                Row(
                                    Modifier.fillMaxWidth().padding(horizontal = 4.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                                        Icon(link.icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                        Column(Modifier.padding(start = 10.dp)) {
                                            Text(stringResource(link.title), style = MaterialTheme.typography.bodyMedium)
                                            Text(stringResource(link.subtitle), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                    if (reorder) {
                                        IconButton(onClick = { store.moveToolPin(link.route, up = true) }) { Icon(Icons.Filled.KeyboardArrowUp, contentDescription = stringResource(R.string.settings_move_up)) }
                                        IconButton(onClick = { store.moveToolPin(link.route, up = false) }) { Icon(Icons.Filled.KeyboardArrowDown, contentDescription = stringResource(R.string.settings_move_down)) }
                                    }
                                    IconButton(onClick = { store.removeToolPin(link.route) }) { Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.delete)) }
                                }
                                if (index < pinned.lastIndex) {
                                    androidx.compose.material3.HorizontalDivider(modifier = Modifier.padding(horizontal = 12.dp))
                                }
                            }
                        }
                    }
                }
            }
        }

        if (visibleSections.isEmpty() && query.isNotBlank()) {
            item(span = { GridItemSpan(maxLineSpan) }, key = "tools-none") {
                InfoCard(text = stringResource(R.string.v3_tools_none))
            }
        }

        visibleSections.forEach { section ->
            item(span = { GridItemSpan(maxLineSpan) }, key = "section-${section.title}") {
                V3SectionHeader(title = stringResource(section.title))
            }
            items(items = section.books, key = { it.route }) { book ->
                // سحب وإفلات: ضغطة طويلة ثم اسحب لفوق/أسفل لترتيب الكتاب مباشرة
                val dragAccum = remember(book.route) { floatArrayOf(0f) }
                val dragThreshold = with(LocalDensity.current) { 48.dp.toPx() }
                Column(
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                    modifier = Modifier.pointerInput(book.route) {
                        detectDragGesturesAfterLongPress(
                            onDrag = { _, amount ->
                                dragAccum[0] += amount.y
                                if (kotlin.math.abs(dragAccum[0]) > dragThreshold) {
                                    store.moveRoute(book.route, up = dragAccum[0] < 0)
                                    dragAccum[0] = 0f
                                }
                            },
                            onDragEnd = { dragAccum[0] = 0f },
                            onDragCancel = { dragAccum[0] = 0f }
                        )
                    }
                ) {
                    if (reorder) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                            IconButton(onClick = { store.moveRoute(book.route, up = true) }) { Icon(Icons.Filled.KeyboardArrowUp, contentDescription = stringResource(R.string.settings_move_up)) }
                            IconButton(onClick = { store.moveRoute(book.route, up = false) }) { Icon(Icons.Filled.KeyboardArrowDown, contentDescription = stringResource(R.string.settings_move_down)) }
                        }
                    }
                    MagicBookCard(book = book, onClick = { opening = book })
                }
            }
        }
    }

    if (addingTool) {
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { addingTool = false },
            title = { Text(stringResource(R.string.tools_add_tool)) },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    availableTools.filter { it.route !in store.toolsPinned }.forEach { link ->
                        TextButton(onClick = { store.addToolPin(link.route); addingTool = false }, modifier = Modifier.fillMaxWidth()) {
                            Text(stringResource(link.title), modifier = Modifier.weight(1f))
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { addingTool = false }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    opening?.let { book ->
        MagicBookOpen(
            book = book,
            onCancel = { opening = null },
            onOpened = {
                opening = null
                onFeature(book.route)
            }
        )
    }
}

@Composable
private fun ToolGroupCard(title: String, links: List<ToolLink>, onFeature: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(horizontal = 4.dp))
        V3Group {
            links.forEachIndexed { index, link ->
                V3Row(
                    title = stringResource(link.title),
                    subtitle = stringResource(link.subtitle),
                    icon = link.icon,
                    divider = index > 0,
                    onClick = { onFeature(link.route) }
                )
            }
        }
    }
}

@Composable
fun DataManagement() {
    val store = LocalStore.current
    val context = LocalContext.current
    var status by remember { mutableStateOf<String?>(null) }

    fun read(uri: Uri): String? = runCatching {
        context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() }
    }.getOrNull()

    val backup = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        if (uri != null) {
            val ok = runCatching {
                context.contentResolver.openOutputStream(uri)?.use { it.write(store.backupText().toByteArray()) } != null
            }.getOrDefault(false)
            status = context.getString(if (ok) R.string.tools_backup_done else R.string.tools_backup_failed)
        }
    }
    val restore = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            val text = read(uri)
            val ok = text != null && store.restoreBackup(text)
            status = context.getString(if (ok) R.string.tools_restore_done else R.string.tools_restore_failed)
        }
    }
    val moneyCsv = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            val text = read(uri).orEmpty()
            val count = store.importMoneyCsv(text)
            status = context.getString(if (count > 0) R.string.tools_csv_done else R.string.tools_csv_none, count)
        }
    }
    val taskCsv = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            val text = read(uri).orEmpty()
            val count = store.importTaskCsv(text)
            status = context.getString(if (count > 0) R.string.tools_csv_done else R.string.tools_csv_none, count)
        }
    }
    var pwdDialog by remember { mutableStateOf(false) }
    var pwdMode by remember { mutableStateOf("seal") }
    var pendingBytes by remember { mutableStateOf<ByteArray?>(null) }
    var pwd1 by remember { mutableStateOf("") }
    var pwd2 by remember { mutableStateOf("") }
    var pwdError by remember { mutableStateOf<String?>(null) }
    val ydbBackup = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/octet-stream")) { uri ->
        if (uri != null) {
            val ok = runCatching {
                val sealed = core.security.BackupCrypto.seal(pwd1.toCharArray(), store.backupText().toByteArray(Charsets.UTF_8))
                context.contentResolver.openOutputStream(uri)?.use { it.write(sealed) } != null
            }.getOrDefault(false)
            status = context.getString(if (ok) R.string.tools_backup_encrypted_done else R.string.tools_backup_failed)
        }
    }
    val ydbRestore = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            val bytes = runCatching {
                context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
            }.getOrNull()
            if (bytes == null) {
                status = context.getString(R.string.tools_restore_failed)
            } else {
                pendingBytes = bytes
                pwdMode = "open"
                pwd1 = ""; pwd2 = ""; pwdError = null
                pwdDialog = true
            }
        }
    }

    GlassCard {
        Text(
            stringResource(R.string.tools_data),
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            stringResource(R.string.tools_data_hint),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { backup.launch("yousuf-backup.json") }, modifier = Modifier.weight(1f)) {
                Text(stringResource(R.string.tools_backup))
            }
            OutlinedButton(
                onClick = { restore.launch(arrayOf("application/json", "text/plain", "application/octet-stream")) },
                modifier = Modifier.weight(1f)
            ) {
                Text(stringResource(R.string.tools_restore))
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(
                onClick = { moneyCsv.launch(arrayOf("text/*", "text/csv", "application/vnd.ms-excel")) },
                modifier = Modifier.weight(1f)
            ) {
                Text(stringResource(R.string.tools_csv_money))
            }
            OutlinedButton(
                onClick = { taskCsv.launch(arrayOf("text/*", "text/csv", "application/vnd.ms-excel")) },
                modifier = Modifier.weight(1f)
            ) {
                Text(stringResource(R.string.tools_csv_tasks))
            }
        }
        Text(
            stringResource(R.string.tools_csv_hint),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
                onClick = {
                    pwdMode = "seal"; pwd1 = ""; pwd2 = ""; pwdError = null; pwdDialog = true
                },
                modifier = Modifier.weight(1f)
            ) {
                Text(stringResource(R.string.tools_backup_encrypted))
            }
            OutlinedButton(
                onClick = { ydbRestore.launch(arrayOf("*/*")) },
                modifier = Modifier.weight(1f)
            ) {
                Text(stringResource(R.string.tools_restore_encrypted))
            }
        }
        Text(
            stringResource(R.string.tools_backup_encrypted_hint),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        status?.let { InfoCard(text = it) }
    }
    if (pwdDialog) {
        AlertDialog(
            onDismissRequest = { pwdDialog = false },
            title = { Text(stringResource(R.string.backup_pwd_title)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = pwd1,
                        onValueChange = { pwd1 = it },
                        label = { Text(stringResource(R.string.backup_pwd_hint)) },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation()
                    )
                    if (pwdMode == "seal") {
                        OutlinedTextField(
                            value = pwd2,
                            onValueChange = { pwd2 = it },
                            label = { Text(stringResource(R.string.backup_pwd_confirm)) },
                            singleLine = true,
                            visualTransformation = PasswordVisualTransformation()
                        )
                    }
                    pwdError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    when {
                        pwd1.isBlank() -> pwdError = context.getString(R.string.backup_pwd_empty)
                        pwdMode == "seal" && pwd1 != pwd2 -> pwdError = context.getString(R.string.backup_pwd_mismatch)
                        else -> {
                            pwdError = null
                            pwdDialog = false
                            if (pwdMode == "seal") {
                                ydbBackup.launch("yd-backup-" + java.time.LocalDate.now().toString() + ".ydbackup")
                            } else {
                                val text = pendingBytes?.let { core.security.BackupCrypto.open(pwd1.toCharArray(), it) }
                                    ?.toString(Charsets.UTF_8)
                                val ok = text != null && store.restoreBackup(text)
                                status = context.getString(
                                    if (ok) R.string.tools_restore_done else R.string.tools_restore_badpwd
                                )
                                pendingBytes = null
                            }
                        }
                    }
                }) { Text(stringResource(R.string.backup_pwd_ok)) }
            },
            dismissButton = {
                TextButton(onClick = { pwdDialog = false; pendingBytes = null }) {
                    Text(stringResource(R.string.setup_dismiss))
                }
            }
        )
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
