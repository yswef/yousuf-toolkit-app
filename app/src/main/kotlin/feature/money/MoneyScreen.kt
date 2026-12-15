// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.money

import androidx.compose.ui.text.font.FontWeight
import androidx.compose.material3.CardDefaults
import core.design.V3SwitchRow
import core.design.rememberUndoHost
import core.design.SwipeActionRow
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.Text
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.design.BookSymbol
import core.design.Feedback
import core.design.FormDialog
import core.design.V3Hero
import core.design.V3QuickAction
import core.design.V3SectionHeader
import core.design.InfoCard
import core.design.ScreenScaffold
import data.local.LocalStore
import domain.model.Ledger
import domain.model.Debt
import domain.model.categoryKeys
import domain.model.currencyAmount
import domain.model.currencyName
import domain.model.positiveMoneyAmount
import core.device.Access
import core.device.SmsReader
import core.device.WalletRules
import core.device.WalletTxParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import android.Manifest
import android.os.Build
import android.app.DatePickerDialog
import android.content.Intent
import android.provider.Settings
import java.time.LocalDate
import java.time.LocalTime

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MoneyScreen(onBack: () -> Unit = {}, onWallets: () -> Unit, embedded: Boolean = false, editLedgerId: Long? = null, onEditConsumed: () -> Unit = {}) {
    core.design.CoachMarkOnce(
        key = "money",
        title = stringResource(R.string.coach_money_title),
        text = stringResource(R.string.coach_money_text)
    )

    val store = LocalStore.current
    val context = LocalContext.current
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    var adding by remember { mutableStateOf(false) }
    var addIncome by remember { mutableStateOf(false) }
    var addingDebt by remember { mutableStateOf(false) }
    var deletingDebt by remember { mutableStateOf<Debt?>(null) }
    var editingLedger by remember { mutableStateOf<Ledger?>(null) }
    var status by remember { mutableStateOf("") }
    var summaryCurrency by rememberSaveable { mutableStateOf("YER") }
    var ledgerCurrency by rememberSaveable { mutableStateOf("all") }
    var query by rememberSaveable { mutableStateOf("") }
    var moneyTab by rememberSaveable { mutableStateOf(0) }
    var toolsOpen by remember { mutableStateOf(false) }
    var moneyTool by remember { mutableStateOf<String?>(null) }
    var moneySettings by remember { mutableStateOf(false) }

    LaunchedEffect(editLedgerId) {
        val id = editLedgerId ?: return@LaunchedEffect
        editingLedger = store.ledger.firstOrNull { it.id == id }
        onEditConsumed()
    }

    fun importMessages() {
        scope.launch {
            val messages = withContext(Dispatchers.IO) { SmsReader.read(context) }
            val added = store.importSms(messages)
            status = if (added > 0) {
                context.getString(R.string.money_sms_added, added)
            } else {
                context.getString(R.string.money_sms_none)
            }
        }
    }

    fun importNotifications() {
        if (!Access.notificationListener(context)) {
            status = context.getString(R.string.money_notif_permission)
            context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
            return
        }
        scope.launch {
            val rules = withContext(Dispatchers.IO) { WalletRules.load(context) }
            val items = store.notifications.flatMap { entry ->
                WalletTxParser.parseAll(rules, "notification", entry.pkg, entry.title, entry.text, entry.at)
            }
            val added = store.importSms(items)
            status = if (added > 0) {
                context.getString(R.string.money_notif_added, added)
            } else {
                context.getString(R.string.money_notif_none)
            }
        }
    }

    val smsPermission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) importMessages() else status = context.getString(R.string.money_sms_denied)
    }
    val notificationPermission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        status = context.getString(if (granted) R.string.money_notification_permission_granted else R.string.money_notification_permission_denied)
    }

    val allEntries = store.ledger.sortedByDescending { it.at }
    val entries = allEntries.filter { entry ->
        (ledgerCurrency == "all" || entry.currency == ledgerCurrency) &&
            (query.isBlank() || entry.title.contains(query.trim(), ignoreCase = true) ||
                entry.note.contains(query.trim(), ignoreCase = true) || entry.category.contains(query.trim(), ignoreCase = true))
    }
    val income = store.ledger.filter { it.income && it.currency == summaryCurrency }.sumOf { it.amount }
    val expense = store.ledger.filter { !it.income && it.currency == summaryCurrency }.sumOf { it.amount }
    val uncategorized = allEntries.filter { it.category == "uncategorized" }
    val masked = store.privacyMode
    fun money(value: Double): String = if (masked) "••••" else currencyAmount(value, summaryCurrency)
    val monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
    val budgetRecords = store.extras.filter { it.kind == "budget" && it.currency == summaryCurrency && it.amount > 0 }
    val budgetCategories = budgetRecords.map { it.detail }.filter { it.isNotBlank() }.toSet()
    val monthSpent = store.ledger
        .filter { !it.income && it.at >= monthStart && it.currency == summaryCurrency && it.category in budgetCategories }
        .sumOf { it.amount }
    val monthRemaining = if (budgetRecords.isEmpty()) null else budgetRecords.sumOf { it.amount } - monthSpent

    val content: @Composable (PaddingValues) -> Unit = { padding ->
        val undo = rememberUndoHost()
        if (moneyTab == 0) {
            LazyColumn(
                Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = if (embedded) 96.dp else 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                item { MoneyTabRow(moneyTab) { moneyTab = it } }
                item {
                    val walletBal = if (store.moneyScopeAll) {
                        store.wallets.sumOf { it.balance }
                    } else {
                        store.wallets.firstOrNull { store.isDefaultWallet(it) }?.balance ?: 0.0
                    }
                    Card(Modifier.fillMaxWidth()) {
                        Row(
                            Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                stringResource(R.string.money_wallet_balance) + " · " + stringResource(if (store.moneyScopeAll) R.string.money_scope_all else R.string.money_scope_default),
                                style = MaterialTheme.typography.labelLarge
                            )
                            Text(money(walletBal), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                item {
                    MoneyStatsTab(
                        entries = store.ledger,
                        masked = masked,
                        currencyLabel = currencyName(summaryCurrency)
                    )
                }
            }
        } else
        LazyColumn(
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = if (embedded) 96.dp else 16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item { MoneyTabRow(moneyTab) { moneyTab = it } }
            item {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.money_summary_currency), style = MaterialTheme.typography.labelLarge)
                    listOf("YER", "SAR").forEach { code ->
                        FilterChip(selected = summaryCurrency == code, onClick = { summaryCurrency = code }, label = { Text(currencyName(code)) })
                    }
                    IconButton(onClick = { store.updatePrivacyMode(!store.privacyMode) }) {
                        Icon(
                            Icons.Filled.Lock,
                            contentDescription = stringResource(R.string.settings_privacy_mode),
                            tint = if (store.privacyMode) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
            if (embedded) {
                item {
                    V3Hero(onClick = onWallets) {
                        val scheme = MaterialTheme.colorScheme
                        Text(
                            stringResource(R.string.money_ledger_net),
                            style = MaterialTheme.typography.labelLarge,
                            color = scheme.onPrimaryContainer
                        )
                        Text(
                            money(income - expense),
                            style = MaterialTheme.typography.displaySmall,
                            fontWeight = FontWeight.Bold,
                            color = scheme.onPrimaryContainer
                        )
                        monthRemaining?.let { remaining ->
                            Text(
                                stringResource(R.string.money_month_remaining) + ": " + money(remaining),
                                style = MaterialTheme.typography.labelLarge,
                                color = scheme.onPrimaryContainer
                            )
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            MoneyPill(stringResource(R.string.money_income_value, money(income)), Modifier.weight(1f))
                            MoneyPill(stringResource(R.string.money_expense_value, money(expense)), Modifier.weight(1f))
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            V3QuickAction(
                                stringResource(R.string.money_income), BookSymbol.DIAMOND,
                                { addIncome = true; adding = true }, Modifier.weight(1f),
                                container = MaterialTheme.colorScheme.surface
                            )
                            V3QuickAction(
                                stringResource(R.string.money_expense), BookSymbol.DIAMOND,
                                { addIncome = false; adding = true }, Modifier.weight(1f),
                                container = MaterialTheme.colorScheme.surface
                            )
                            V3QuickAction(
                                stringResource(R.string.feature_wallets), BookSymbol.ORB,
                                onWallets, Modifier.weight(1f),
                                container = MaterialTheme.colorScheme.surface
                            )
                            V3QuickAction(
                                stringResource(R.string.v3_more), BookSymbol.STAR,
                                { toolsOpen = true }, Modifier.weight(1f),
                                container = MaterialTheme.colorScheme.surface
                            )
                        }
                    }
                }
                item {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(
                            onClick = { importNotifications() },
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(stringResource(R.string.money_notif_import))
                        }
                        TextButton(
                            onClick = {
                                if (SmsReader.hasPermission(context)) importMessages() else smsPermission.launch(Manifest.permission.READ_SMS)
                            },
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(stringResource(R.string.money_sms_import))
                        }
                    }
                }
            }
            if (Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                item(key = "money-notification-permission") {
                    OutlinedButton(onClick = { notificationPermission.launch(Manifest.permission.POST_NOTIFICATIONS) }, modifier = Modifier.fillMaxWidth()) {
                        Text(stringResource(R.string.money_notification_permission_request))
                    }
                }
            }
            if (status.isNotBlank()) {
                item { InfoCard(text = status) }
            }
            item {
                val account = store.wallets.firstOrNull { store.isDefaultWallet(it) }
                if (account != null) {
                    Card(
                        onClick = onWallets,
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)
                    ) {
                        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(account.name, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onPrimaryContainer)
                                Text(
                                    if (masked) "••••" else currencyAmount(account.balance, account.currency),
                                    style = MaterialTheme.typography.headlineSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onPrimaryContainer
                                )
                            }
                            Text(stringResource(R.string.default_account_hint), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        }
                    }
                }
            }
            if (!embedded) {
                item {
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                stringResource(R.string.money_ledger_net),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                money(income - expense),
                                style = MaterialTheme.typography.headlineMedium
                            )
                            monthRemaining?.let { remaining ->
                                Text(
                                    stringResource(R.string.money_month_remaining) + ": " + money(remaining),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                                Text(
                                    stringResource(R.string.money_income_value, currencyAmount(income, summaryCurrency)),
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Text(
                                    stringResource(R.string.money_expense_value, currencyAmount(expense, summaryCurrency)),
                                    color = MaterialTheme.colorScheme.error
                                )
                            }
                        }
                    }
                }
            }
            item {
                OutlinedButton(onClick = onWallets, modifier = Modifier.fillMaxWidth()) {
                    Text(stringResource(R.string.feature_wallets))
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(stringResource(R.string.debt_title), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                    TextButton(onClick = { addingDebt = true }) { Text(stringResource(R.string.debt_add)) }
                }
            }
            if (store.debts.isEmpty()) {
                item { Text(stringResource(R.string.debt_empty), color = MaterialTheme.colorScheme.onSurfaceVariant) }
            }
            items(store.debts.sortedWith(compareBy<Debt> { it.settled }.thenByDescending { it.at }), key = { "debt-${it.id}" }) { debt ->
                DebtRow(debt, onSettled = { store.setDebtSettled(debt.id, it) }, onDelete = { deletingDebt = debt })
            }
            item { V3SectionHeader(title = stringResource(R.string.v3_ledger_header)) }
            if (uncategorized.isNotEmpty()) {
                item(key = "ledger-review") {
                    Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
                        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(stringResource(R.string.money_review_category, uncategorized.size), style = MaterialTheme.typography.titleSmall)
                                Text(stringResource(R.string.money_review_hint), style = MaterialTheme.typography.bodySmall)
                            }
                            TextButton(onClick = { editingLedger = uncategorized.first() }) { Text(stringResource(R.string.money_review_action)) }
                        }
                    }
                }
            }
            if (allEntries.isNotEmpty()) {
                item {
                    OutlinedTextField(
                        value = query, onValueChange = { query = it },
                        label = { Text(stringResource(R.string.money_search)) },
                        singleLine = true, modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(listOf("all", "YER", "SAR")) { code ->
                            FilterChip(
                                selected = ledgerCurrency == code, onClick = { ledgerCurrency = code },
                                label = { Text(if (code == "all") stringResource(R.string.accounts_all) else currencyName(code)) }
                            )
                        }
                    }
                }
            }
            if (entries.isEmpty() && allEntries.isNotEmpty()) item { InfoCard(text = stringResource(R.string.money_no_matches)) }
            if (allEntries.isEmpty()) {
                item {
                    Image(
                        painter = painterResource(R.drawable.empty_money),
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxWidth().height(180.dp).clip(RoundedCornerShape(24.dp))
                    )
                    Text(
                        stringResource(R.string.money_none),
                        style = MaterialTheme.typography.bodyLarge,
                        modifier = Modifier.padding(vertical = 12.dp)
                    )
                }
            }
            items(entries, key = { it.id }) { entry ->
                val remove = { store.deleteLedger(entry.id); undo.deleted { store.restoreLedger(entry) } }
                SwipeActionRow(Modifier.animateItem(), onSwipeEnd = remove) {
                    LedgerRow(entry = entry, masked = masked, onEdit = { editingLedger = entry }, onDelete = remove)
                }
            }
        }
    }
    if (embedded) {
        content(PaddingValues(0.dp))
    } else {
        ScreenScaffold(
            title = stringResource(R.string.feature_money),
            onBack = onBack,
            actions = {
                IconButton(onClick = { toolsOpen = true }) {
                    Icon(Icons.Filled.MoreVert, contentDescription = stringResource(R.string.money_tools_title))
                }
                TextButton(onClick = { importNotifications() }) {
                    Text(stringResource(R.string.money_notif_import))
                }
                TextButton(onClick = {
                    if (SmsReader.hasPermission(context)) {
                        importMessages()
                    } else {
                        smsPermission.launch(Manifest.permission.READ_SMS)
                    }
                }) {
                    Text(stringResource(R.string.money_sms_import))
                }
                IconButton(onClick = { adding = true }) {
                    Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.add))
                }
            },
            content = content
        )
    }

    if (addingDebt) {
        DebtDialog(onDismiss = { addingDebt = false }, onAdd = { person, amount, owedByMe, note ->
            store.addDebt(person, amount, owedByMe, note)
        })
    }
    deletingDebt?.let { debt ->
        AlertDialog(
            onDismissRequest = { deletingDebt = null },
            title = { Text(stringResource(R.string.debt_delete_title)) },
            text = { Text(stringResource(R.string.debt_delete_message, debt.person)) },
            confirmButton = { TextButton(onClick = { store.deleteDebt(debt.id); deletingDebt = null }) { Text(stringResource(R.string.delete)) } },
            dismissButton = { TextButton(onClick = { deletingDebt = null }) { Text(stringResource(R.string.cancel)) } }
        )
    }

    editingLedger?.let { entry ->
        LedgerEditDialog(
            entry = entry,
            onDismiss = { editingLedger = null },
            onSave = { title, amount, isIncome, category, note, currency ->
                store.updateLedger(entry.id, title, amount, isIncome, category, note, currency)
                Feedback.onSaved(view)
                editingLedger = null
            }
        )
    }

    if (adding) {
        LedgerDialog(
            initialIncome = addIncome,
            onDismiss = { adding = false },
            onAdd = { title, amount, isIncome, category, at, currency ->
                store.addLedger(title, amount, isIncome, category, at, currency = currency)
                core.widget.WidgetUpdater.refreshAll(context)
            }
        )
    }

    if (toolsOpen) {
        AlertDialog(
            onDismissRequest = { toolsOpen = false },
            title = { Text(stringResource(R.string.money_tools_title)) },
            text = {
                Column {
                    listOf(
                        "wish" to stringResource(R.string.moneypro_wishlist),
                        "recurring" to stringResource(R.string.moneypro_recurring),
                        "saving" to stringResource(R.string.moneypro_savings),
                        "currency" to stringResource(R.string.moneypro_currency),
                        "transfer" to stringResource(R.string.moneypro_transfer),
                        "budget" to stringResource(R.string.moneypro_budget),
                        "product" to stringResource(R.string.moneypro_products),
                        "meal" to stringResource(R.string.moneypro_meals),
                        "units" to stringResource(R.string.moneypro_units)
                    ).forEach { (key, label) ->
                        TextButton(onClick = { toolsOpen = false; moneyTool = key }, modifier = Modifier.fillMaxWidth()) {
                            Text(label, modifier = Modifier.weight(1f))
                        }
                    }
                    TextButton(onClick = { toolsOpen = false; moneySettings = true }, modifier = Modifier.fillMaxWidth()) {
                        Text(stringResource(R.string.money_settings_title), modifier = Modifier.weight(1f))
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { toolsOpen = false }) { Text(stringResource(R.string.cancel)) }
            }
        )
    }

    moneyTool?.let { tool -> MoneyToolsHost(tool) { moneyTool = null } }

    if (moneySettings) {
        AlertDialog(
            onDismissRequest = { moneySettings = false },
            title = { Text(stringResource(R.string.money_settings_title)) },
            text = {
                Column {
                    V3SwitchRow(
                        title = stringResource(R.string.money_scope_label),
                        subtitle = stringResource(if (store.moneyScopeAll) R.string.money_scope_all else R.string.money_scope_default),
                        checked = store.moneyScopeAll,
                        onChange = { store.updateMoneyScopeAll(it) }
                    )
                }
            },
            confirmButton = {
                TextButton(onClick = { moneySettings = false }) { Text(stringResource(R.string.cancel)) }
            }
        )
    }
}

@Composable
private fun DebtRow(debt: Debt, onSettled: (Boolean) -> Unit, onDelete: () -> Unit) {
    val context = LocalContext.current
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(debt.person, style = MaterialTheme.typography.titleSmall)
                Text(stringResource(if (debt.owedByMe) R.string.debt_i_owe else R.string.debt_owed_to_me, amountText(debt.amount)))
                if (debt.note.isNotBlank()) Text(debt.note, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(stringResource(if (debt.settled) R.string.debt_settled else R.string.debt_unsettled), style = MaterialTheme.typography.bodySmall)
            }
            IconButton(onClick = {
                val text = buildString {
                    append(debt.person).append('\n')
                    append(context.getString(if (debt.owedByMe) R.string.debt_i_owe else R.string.debt_owed_to_me, amountText(debt.amount)))
                    if (debt.note.isNotBlank()) append('\n').append(debt.note)
                    append('\n').append(context.getString(R.string.app_name))
                }
                val send = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, text)
                }
                context.startActivity(Intent.createChooser(send, context.getString(R.string.debt_share)))
            }) { Icon(Icons.Filled.Share, contentDescription = stringResource(R.string.debt_share)) }
            Checkbox(checked = debt.settled, onCheckedChange = onSettled)
            IconButton(onClick = onDelete) { Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete)) }
        }
    }
}

@Composable
private fun DebtDialog(onDismiss: () -> Unit, onAdd: (String, Double, Boolean, String) -> Unit) {
    var person by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }
    var owedByMe by remember { mutableStateOf(true) }
    val value = positiveMoneyAmount(amount)
    FormDialog(
        title = stringResource(R.string.debt_add),
        confirm = stringResource(R.string.add),
        onDismiss = onDismiss,
        valid = person.isNotBlank() && value != null && value.isFinite() && value > 0,
        onConfirm = { value?.let { onAdd(person, it, owedByMe, note) }; onDismiss() }
    ) {
        OutlinedTextField(value = person, onValueChange = { person = it }, label = { Text(stringResource(R.string.debt_person)) }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text(stringResource(R.string.money_amount)) }, modifier = Modifier.fillMaxWidth(), keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true)
        Row(verticalAlignment = Alignment.CenterVertically) {
            RadioButton(selected = owedByMe, onClick = { owedByMe = true })
            Text(stringResource(R.string.debt_direction_mine))
            RadioButton(selected = !owedByMe, onClick = { owedByMe = false })
            Text(stringResource(R.string.debt_direction_theirs))
        }
        OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text(stringResource(R.string.task_note)) }, modifier = Modifier.fillMaxWidth())
        Text(stringResource(R.string.debt_separate_hint), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun MoneyPill(text: String, modifier: Modifier = Modifier) {
    Box(
        modifier
            .clip(RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surface)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(text, style = MaterialTheme.typography.labelLarge)
    }
}

@Composable
private fun LedgerRow(entry: Ledger, masked: Boolean, onEdit: () -> Unit, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp, bottom = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                Modifier.size(38.dp).clip(CircleShape).background(categoryColor(entry.category).copy(alpha = 0.18f)),
                contentAlignment = Alignment.Center
            ) {
                Box(Modifier.size(12.dp).clip(CircleShape).background(categoryColor(entry.category)))
            }
            Column(Modifier.weight(1f).padding(start = 12.dp)) {
                Text(entry.title, style = MaterialTheme.typography.bodyLarge)
                Text(
                    stringResource(R.string.money_row_meta, dateText(entry.at), categoryLabel(entry.category)),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (entry.note.isNotBlank()) {
                    Text(
                        entry.note,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2
                    )
                }
            }
            Text(
                if (masked) "••••" else (if (entry.income) "+" else "-") + currencyAmount(entry.amount, entry.currency),
                color = if (entry.income) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.titleMedium
            )
            IconButton(onClick = onEdit) { Icon(Icons.Filled.Edit, contentDescription = stringResource(R.string.money_review_action)) }
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = stringResource(R.string.delete))
            }
        }
    }
}

@Composable
private fun LedgerEditDialog(entry: Ledger, onDismiss: () -> Unit, onSave: (String, Double, Boolean, String, String, String) -> Unit) {
    var title by remember(entry.id) { mutableStateOf(entry.title) }
    var amount by remember(entry.id) { mutableStateOf(amountText(entry.amount)) }
    var income by remember(entry.id) { mutableStateOf(entry.income) }
    var category by remember(entry.id) { mutableStateOf(entry.category.takeIf { it in categoryKeys } ?: "other") }
    var note by remember(entry.id) { mutableStateOf(entry.note) }
    var currency by remember(entry.id) { mutableStateOf(entry.currency) }
    val parsed = positiveMoneyAmount(amount)
    FormDialog(
        title = stringResource(R.string.money_edit_title),
        confirm = stringResource(R.string.save),
        onDismiss = onDismiss,
        onConfirm = {
            parsed?.let { onSave(title, it, income, category, note, currency) }
            onDismiss()
        },
        valid = title.isNotBlank() && parsed != null && parsed.isFinite() && parsed > 0.0
    ) {
        OutlinedTextField(
            value = title,
            onValueChange = { title = it },
            label = { Text(stringResource(R.string.money_title)) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = amount,
            onValueChange = { amount = it },
            label = { Text(stringResource(R.string.money_amount_label)) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
            modifier = Modifier.fillMaxWidth()
        )
        Text(stringResource(R.string.money_kind), style = MaterialTheme.typography.labelLarge)
        Row(verticalAlignment = Alignment.CenterVertically) {
            RadioButton(selected = !income, onClick = { income = false })
            Text(stringResource(R.string.money_expense))
            RadioButton(selected = income, onClick = { income = true })
            Text(stringResource(R.string.money_income))
        }
        Text(stringResource(R.string.money_currency), style = MaterialTheme.typography.labelLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("YER", "SAR").forEach { code ->
                FilterChip(selected = currency == code, onClick = { currency = code }, label = { Text(currencyName(code)) })
            }
        }
        Text(stringResource(R.string.money_category), style = MaterialTheme.typography.labelLarge)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(categoryKeys, key = { it }) { key ->
                FilterChip(selected = category == key, onClick = { category = key }, label = { Text(categoryLabel(key)) })
            }
        }
        OutlinedTextField(
            value = note,
            onValueChange = { note = it },
            label = { Text(stringResource(R.string.money_note_label)) },
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LedgerDialog(
    initialIncome: Boolean = false,
    onDismiss: () -> Unit,
    onAdd: (String, Double, Boolean, String, Long, String) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    var income by remember { mutableStateOf(initialIncome) }
    var category by remember { mutableStateOf(categoryKeys.last()) }
    var currency by remember { mutableStateOf("YER") }
    val context = LocalContext.current
    var date by remember { mutableStateOf(LocalDate.now()) }
    val parsed = positiveMoneyAmount(amount)

    FormDialog(
        title = stringResource(R.string.money_new),
        confirm = stringResource(R.string.add),
        onDismiss = onDismiss,
        onConfirm = {
            parsed?.let { onAdd(title, it, income, category, date.atTime(LocalTime.now()).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), currency) }
            onDismiss()
        },
        valid = title.isNotBlank() && parsed != null && parsed.isFinite() && parsed > 0.0
    ) {
        OutlinedTextField(
            value = title,
            onValueChange = { title = it },
            label = { Text(stringResource(R.string.money_title)) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = amount,
            onValueChange = { amount = it },
            label = { Text(stringResource(R.string.money_amount)) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
            modifier = Modifier.fillMaxWidth()
        )
        Text(stringResource(R.string.money_date), style = MaterialTheme.typography.labelLarge)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(listOf(0L, 1L, 2L)) { days ->
                val day = LocalDate.now().minusDays(days)
                FilterChip(
                    selected = date == day,
                    onClick = { date = day },
                    label = { Text(stringResource(when (days) {
                        0L -> R.string.money_date_today
                        1L -> R.string.money_date_yesterday
                        else -> R.string.money_date_before_yesterday
                    })) }
                )
            }
            item {
                FilterChip(
                    selected = date !in listOf(LocalDate.now(), LocalDate.now().minusDays(1), LocalDate.now().minusDays(2)),
                    onClick = {
                        DatePickerDialog(context, { _, year, month, day ->
                            date = LocalDate.of(year, month + 1, day)
                        }, date.year, date.monthValue - 1, date.dayOfMonth).show()
                    },
                    label = { Text(stringResource(R.string.money_date_choose, date.toString())) }
                )
            }
        }
        Text(stringResource(R.string.money_kind), style = MaterialTheme.typography.labelLarge)
        Row(verticalAlignment = Alignment.CenterVertically) {
            RadioButton(selected = !income, onClick = { income = false })
            Text(stringResource(R.string.money_expense))
            RadioButton(selected = income, onClick = { income = true })
            Text(stringResource(R.string.money_income))
        }
        Text(stringResource(R.string.money_currency), style = MaterialTheme.typography.labelLarge)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("YER", "SAR").forEach { code ->
                FilterChip(selected = currency == code, onClick = { currency = code }, label = { Text(currencyName(code)) })
            }
        }
        Text(stringResource(R.string.money_category), style = MaterialTheme.typography.labelLarge)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(categoryKeys, key = { it }) { key ->
                FilterChip(
                    selected = category == key,
                    onClick = { category = key },
                    label = { Text(categoryLabel(key)) }
                )
            }
        }
    }
}

@Composable
private fun categoryColor(key: String): Color = when (key) {
    "salary" -> Color(0xFF5CC59A)
    "food" -> Color(0xFFFFA94D)
    "transport" -> Color(0xFF4DABF7)
    "bills" -> Color(0xFFFF6B8A)
    "shopping" -> Color(0xFFB197FC)
    else -> Color(0xFFC09843)
}

@Composable
private fun categoryLabel(key: String): String = when (key) {
    "uncategorized" -> stringResource(R.string.money_uncategorized)
    "salary" -> stringResource(R.string.cat_salary)
    "food" -> stringResource(R.string.cat_food)
    "transport" -> stringResource(R.string.cat_transport)
    "bills" -> stringResource(R.string.cat_bills)
    "shopping" -> stringResource(R.string.cat_shopping)
    else -> stringResource(R.string.cat_other)
}

private fun dateText(at: Long): String =
    Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate().toString()

private fun amountText(value: Double): String =
    if (value % 1.0 == 0.0) value.toLong().toString()
    else String.format(Locale.US, "%.2f", value)

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
