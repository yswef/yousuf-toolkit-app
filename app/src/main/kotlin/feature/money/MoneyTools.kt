// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
@file:OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)

package feature.money

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.yousuf.toolkit.R
import core.design.InfoCard
import data.local.LocalStore
import domain.model.categoryKeys
import domain.model.convertCurrency
import domain.model.currencyAmount
import domain.model.currencyName
import domain.model.positiveMoneyAmount
import java.time.Instant
import java.time.ZoneId
import java.util.Locale

/** يعرض أداة المال المختارة داخل نافذة كاملة — يحل محل شاشة MoneyPro المحذوفة. */
@Composable
fun MoneyToolsHost(tool: String?, onDismiss: () -> Unit) {
    when (tool) {
        "wish" -> MoneyToolDialog(stringResource(R.string.moneypro_wishlist), onDismiss) { WishlistTool() }
        "recurring" -> MoneyToolDialog(stringResource(R.string.moneypro_recurring), onDismiss) { RecurringTool() }
        "saving" -> MoneyToolDialog(stringResource(R.string.moneypro_savings), onDismiss) { SavingsTool() }
        "currency" -> MoneyToolDialog(stringResource(R.string.moneypro_currency), onDismiss) { CurrencyTool() }
        "transfer" -> MoneyToolDialog(stringResource(R.string.moneypro_transfer), onDismiss) { TransferTool() }
        "budget" -> MoneyToolDialog(stringResource(R.string.moneypro_budget), onDismiss) { BudgetTool() }
        "product" -> MoneyToolDialog(stringResource(R.string.moneypro_products), onDismiss) { ProductsTool() }
        "meal" -> MoneyToolDialog(stringResource(R.string.moneypro_meals), onDismiss) { MealsTool() }
        "units" -> MoneyToolDialog(stringResource(R.string.moneypro_units), onDismiss) { UnitsTool() }
        else -> Unit
    }
}

@Composable
private fun MoneyToolDialog(title: String, onDismiss: () -> Unit, content: @Composable () -> Unit) {
    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            Modifier
                .fillMaxSize()
                .padding(12.dp),
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surfaceContainerHigh
        ) {
            Column(Modifier.padding(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Filled.Close, contentDescription = stringResource(R.string.cancel))
                    }
                }
                Box(Modifier.weight(1f)) {
                    content()
                }
            }
        }
    }
}

@Composable
private fun WishlistTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    val items = store.extras.filter { it.kind == "wish" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_wishlist), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(item.title, fontWeight = FontWeight.Bold)
                    Text(money(item.amount, item.currency))
                    if (item.detail.isNotBlank()) Text(item.detail, style = MaterialTheme.typography.bodySmall)
                    Text(stringResource(if (item.status == "bought") R.string.moneypro_wish_bought else R.string.moneypro_wish_open))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (item.status != "bought") {
                            TextButton(onClick = {
                                store.recordExtraPayment(item.id)
                            }) { Text(stringResource(R.string.moneypro_wish_bought)) }
                        }
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "wish", onDismiss = { adding = false })
}

@Composable
private fun RecurringTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    val items = store.extras.filter { it.kind == "recurring" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_recurring), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(item.title, fontWeight = FontWeight.Bold)
                    Text(money(item.amount, item.currency))
                    Text(
                        stringResource(R.string.moneypro_every_days, item.detail.substringBefore('|').toIntOrNull() ?: 30) +
                            " · " + stringResource(if (item.detail.endsWith("|in")) R.string.moneypro_dir_in else R.string.moneypro_dir_out),
                        style = MaterialTheme.typography.bodySmall
                    )
                    if (item.dueAt > 0L) Text(stringResource(R.string.moneypro_next_due, Instant.ofEpochMilli(item.dueAt).atZone(ZoneId.systemDefault()).toLocalDate().toString()), style = MaterialTheme.typography.bodySmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (item.status != "paid") {
                            TextButton(onClick = {
                                store.recordExtraPayment(item.id)
                            }) { Text(stringResource(R.string.moneypro_pay_now)) }
                        } else {
                            Text(stringResource(R.string.moneypro_paid))
                            TextButton(onClick = { store.updateExtra(item.id, "open") }) { Text(stringResource(R.string.moneypro_prepare_next)) }
                        }
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "recurring", onDismiss = { adding = false })
}

@Composable
private fun SavingsTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf<domain.model.ExtraRecord?>(null) }
    val items = store.extras.filter { it.kind == "saving" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_savings), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            val target = item.detail.toDoubleOrNull() ?: 0.0
            val ratio = if (target <= 0.0) 0f else (item.amount / target).toFloat().coerceIn(0f, 1f)
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(item.title, fontWeight = FontWeight.Bold)
                    Text(stringResource(R.string.moneypro_saved, money(item.amount, item.currency)))
                    Text(stringResource(R.string.moneypro_target) + ": " + money(target, item.currency))
                    LinearProgressIndicator(progress = { ratio }, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        TextButton(onClick = { saving = item }) { Text(stringResource(R.string.moneypro_add_amount)) }
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "saving", onDismiss = { adding = false })
    saving?.let { target ->
        AmountDialog(
            title = stringResource(R.string.moneypro_add_amount),
            onDismiss = { saving = null },
            onSave = { amount -> store.addExtraAmount(target.id, amount); saving = null }
        )
    }
}

@Composable
private fun CurrencyTool() {
    val store = LocalStore.current
    val rates = store.extras.filter { it.kind == "currency" }
    var code by remember { mutableStateOf("") }
    var rate by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("100") }
    var from by remember { mutableStateOf("SAR") }
    var to by remember { mutableStateOf("USD") }
    fun rateOf(value: String): Double =
        if (value == "SAR") 1.0 else rates.firstOrNull { it.title == value }?.amount ?: 0.0
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(stringResource(R.string.moneypro_currency), style = MaterialTheme.typography.titleMedium)
                    Text(stringResource(R.string.moneypro_rate_hint), style = MaterialTheme.typography.bodySmall)
                    OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text(stringResource(R.string.moneypro_amount)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true)
                    Text(stringResource(R.string.moneypro_from))
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(listOf("SAR") + rates.map { it.title }) { currency ->
                            FilterChip(selected = from == currency, onClick = { from = currency }, label = { Text(currency) })
                        }
                    }
                    Text(stringResource(R.string.moneypro_to))
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(listOf("SAR") + rates.map { it.title }) { currency ->
                            FilterChip(selected = to == currency, onClick = { to = currency }, label = { Text(currency) })
                        }
                    }
                    val source = rateOf(from)
                    val target = rateOf(to)
                    val input = positiveMoneyAmount(amount)
                    val converted = input?.let { convertCurrency(it, source, target) }
                    if (converted != null) {
                        Text(stringResource(R.string.moneypro_result, String.format(Locale.US, "%.2f %s", converted, to)))
                    }
                }
            }
        }
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_add_currency), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(value = code, onValueChange = { code = it.uppercase() }, label = { Text(stringResource(R.string.moneypro_code)) }, singleLine = true, modifier = Modifier.weight(1f))
                OutlinedTextField(value = rate, onValueChange = { rate = it }, label = { Text(stringResource(R.string.moneypro_rate)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true, modifier = Modifier.weight(1f))
            }
            OutlinedButton(onClick = {
                val value = positiveMoneyAmount(rate) ?: return@OutlinedButton
                val existing = rates.firstOrNull { it.title == code }
                if (existing == null) store.addExtra("currency", code, "", value, 0L)
                else store.updateExtra(existing.id, existing.status, value)
                code = ""; rate = ""
            }, enabled = code.matches(Regex("[A-Z]{3}")) && code != "SAR" && positiveMoneyAmount(rate) != null,
                modifier = Modifier.fillMaxWidth()) { Text(stringResource(R.string.save)) }
        }
        if (rates.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(rates, key = { it.id }) { item ->
            Card(Modifier.fillMaxWidth()) {
                Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("1 SAR = " + String.format(Locale.US, "%.4f", item.amount) + " " + item.title, modifier = Modifier.weight(1f))
                    TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                }
            }
        }
    }
}

@Composable
private fun TransferTool() {
    val store = LocalStore.current
    var fromId by remember { mutableStateOf(store.wallets.firstOrNull()?.id ?: 0L) }
    var toId by remember { mutableStateOf(store.wallets.getOrNull(1)?.id ?: 0L) }
    var amount by remember { mutableStateOf("") }
    var receivedAmount by remember { mutableStateOf("") }
    var status by remember { mutableStateOf("") }
    val fromWallet = store.wallets.firstOrNull { it.id == fromId }
    val toWallet = store.wallets.firstOrNull { it.id == toId }
    val needsConversion = fromWallet != null && toWallet != null && fromWallet.currency != toWallet.currency
    val doneText = stringResource(R.string.moneypro_transfer_done)
    val failText = stringResource(R.string.moneypro_insufficient)
    val history = store.extras.filter { it.kind == "transfer" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(stringResource(R.string.moneypro_transfer), style = MaterialTheme.typography.titleMedium)
                    Text(stringResource(R.string.moneypro_from))
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(store.wallets, key = { it.id }) { wallet ->
                            FilterChip(selected = fromId == wallet.id, onClick = { fromId = wallet.id }, label = { Text(wallet.name + " · " + currencyName(wallet.currency)) })
                        }
                    }
                    Text(stringResource(R.string.moneypro_to))
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(store.wallets, key = { it.id }) { wallet ->
                            FilterChip(selected = toId == wallet.id, onClick = { toId = wallet.id }, label = { Text(wallet.name + " · " + currencyName(wallet.currency)) })
                        }
                    }
                    OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text(stringResource(R.string.moneypro_amount) + (fromWallet?.let { " · ${currencyName(it.currency)}" } ?: "")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true)
                    if (needsConversion) OutlinedTextField(value = receivedAmount, onValueChange = { receivedAmount = it }, label = { Text(stringResource(R.string.moneypro_received_amount) + (toWallet?.let { " · ${currencyName(it.currency)}" } ?: "")) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true)
                    OutlinedButton(onClick = {
                        val sent = positiveMoneyAmount(amount) ?: 0.0
                        val received = if (needsConversion) positiveMoneyAmount(receivedAmount) ?: 0.0 else sent
                        val ok = store.transferBetweenWallets(fromId, toId, sent, received)
                        status = if (ok) doneText else failText
                        if (ok) { amount = ""; receivedAmount = "" }
                    }, enabled = positiveMoneyAmount(amount) != null && (!needsConversion || positiveMoneyAmount(receivedAmount) != null) && fromWallet != null && toWallet != null && fromId != toId, modifier = Modifier.fillMaxWidth()) { Text(stringResource(R.string.moneypro_convert)) }
                    if (status.isNotBlank()) Text(status)
                }
            }
        }
        if (history.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(history, key = { it.id }) { item ->
            Card(Modifier.fillMaxWidth()) {
                Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(item.title + " · " + item.detail.ifBlank { money(item.amount) }, modifier = Modifier.weight(1f))
                    TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                }
            }
        }
    }
}

@Composable
private fun AddItemDialog(kind: String, onDismiss: () -> Unit) {
    val store = LocalStore.current
    var title by remember { mutableStateOf("") }
    var detail by remember { mutableStateOf(if (kind == "recurring") "30" else "") }
    var amount by remember { mutableStateOf("") }
    var currency by remember { mutableStateOf("YER") }
    var dir by remember { mutableStateOf("out") }
    var kcal by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(R.string.add)) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text(stringResource(R.string.moneypro_title)) }, singleLine = true)
                OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text(stringResource(when (kind) { "saving" -> R.string.moneypro_target; "product" -> R.string.moneypro_price; "meal" -> R.string.moneypro_meal_cost; "budget" -> R.string.moneypro_budget; else -> R.string.moneypro_amount })) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true)
                if (kind == "budget") OutlinedTextField(value = detail, onValueChange = { detail = it }, label = { Text(stringResource(R.string.moneypro_category)) }, singleLine = true)
                else if (kind == "product") OutlinedTextField(value = detail, onValueChange = { detail = it }, label = { Text(stringResource(R.string.moneypro_calories)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true)
                else if (kind == "meal") {
                    OutlinedTextField(value = kcal, onValueChange = { kcal = it }, label = { Text(stringResource(R.string.moneypro_calories)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true)
                    OutlinedTextField(value = detail, onValueChange = { detail = it }, label = { Text(stringResource(R.string.moneypro_meal_items)) }, singleLine = true)
                } else if (kind != "saving") OutlinedTextField(value = detail, onValueChange = { detail = it }, label = { Text(stringResource(if (kind == "recurring") R.string.moneypro_period else R.string.moneypro_detail)) }, keyboardOptions = KeyboardOptions(keyboardType = if (kind == "recurring") KeyboardType.Number else KeyboardType.Text), singleLine = true)
                if (kind == "recurring") {
                    Text(stringResource(R.string.moneypro_direction))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        FilterChip(selected = dir == "in", onClick = { dir = "in" }, label = { Text(stringResource(R.string.moneypro_dir_in)) })
                        FilterChip(selected = dir == "out", onClick = { dir = "out" }, label = { Text(stringResource(R.string.moneypro_dir_out)) })
                    }
                }
                Text(stringResource(R.string.moneypro_choose_currency))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("YER", "SAR")) { code ->
                        FilterChip(selected = currency == code, onClick = { currency = code }, label = { Text(currencyName(code)) })
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                enabled = title.isNotBlank() && positiveMoneyAmount(amount) != null &&
                    (kind != "recurring" || (detail.substringBefore('|').toIntOrNull() ?: 0) in 1..3650) && (kind != "budget" || detail.isNotBlank()),
                onClick = {
                    val value = positiveMoneyAmount(amount) ?: return@TextButton
                    val periodDays = detail.substringBefore('|').toIntOrNull() ?: 30
                    when (kind) {
                        "wish" -> store.addExtra("wish", title, detail, value, 0L, currency)
                        "recurring" -> store.addExtra("recurring", title, "$periodDays|$dir", value, System.currentTimeMillis() + periodDays * 86_400_000L, currency)
                        "saving" -> store.addExtra("saving", title, value.toString(), 0.0, 0L, currency)
                        "product" -> store.addExtra("product", title, detail, value, 0L, currency)
                        "budget" -> store.addExtra("budget", detail.ifBlank { title }, detail.ifBlank { title }, value, 0L, currency)
                        "meal" -> store.addExtra("mealplan", title, "${kcal.ifBlank { "0" }}|$detail", value, 0L, currency)
                    }
                    onDismiss()
                }
            ) { Text(stringResource(R.string.save)) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) } }
    )
}

@Composable
private fun AmountDialog(title: String, onDismiss: () -> Unit, onSave: (Double) -> Unit) {
    var value by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title) },
        text = { OutlinedTextField(value = value, onValueChange = { value = it }, label = { Text(stringResource(R.string.moneypro_amount)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal), singleLine = true) },
        confirmButton = {
            TextButton(enabled = positiveMoneyAmount(value) != null, onClick = { positiveMoneyAmount(value)?.let(onSave) }) {
                Text(stringResource(R.string.save))
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(stringResource(R.string.cancel)) } }
    )
}

private fun money(value: Double, currency: String = "YER"): String = currencyAmount(value, currency)

@Composable
private fun BudgetTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    val items = store.extras.filter { it.kind == "budget" && it.amount > 0 }
    val monthStart = java.time.LocalDate.now().withDayOfMonth(1).atStartOfDay(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli()
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_budget), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            val spent = store.ledger
                .filter { !it.income && it.at >= monthStart && it.category == item.detail && it.currency == item.currency }
                .sumOf { it.amount }
            val ratio = if (item.amount <= 0.0) 0f else (spent / item.amount).toFloat().coerceIn(0f, 1f)
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(item.title, fontWeight = FontWeight.Bold)
                    Text(stringResource(R.string.moneypro_budget_spent, money(spent, item.currency), money(item.amount, item.currency)))
                    LinearProgressIndicator(progress = { ratio }, modifier = Modifier.fillMaxWidth())
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "budget", onDismiss = { adding = false })
}

@Composable
private fun ProductsTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    val items = store.extras.filter { it.kind == "product" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_products), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            Card(Modifier.fillMaxWidth()) {
                Row(Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(item.title, fontWeight = FontWeight.Bold)
                        Text(stringResource(R.string.moneypro_calories) + ": " + item.detail, style = MaterialTheme.typography.bodySmall)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(money(item.amount, item.currency), fontWeight = FontWeight.Bold)
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "product", onDismiss = { adding = false })
}

@Composable
private fun MealsTool() {
    val store = LocalStore.current
    var adding by remember { mutableStateOf(false) }
    val items = store.extras.filter { it.kind == "mealplan" }
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(stringResource(R.string.moneypro_meals), style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                TextButton(onClick = { adding = true }) { Text(stringResource(R.string.add)) }
            }
        }
        if (items.isEmpty()) item { InfoCard(text = stringResource(R.string.moneypro_no_data)) }
        items(items, key = { it.id }) { item ->
            val kcal = item.detail.substringBefore('|')
            val itemsText = item.detail.substringAfter('|', "")
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(item.title, fontWeight = FontWeight.Bold)
                    Text(stringResource(R.string.moneypro_calories) + ": " + kcal)
                    if (itemsText.isNotBlank()) Text(itemsText, style = MaterialTheme.typography.bodySmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(money(item.amount, item.currency), fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                        TextButton(onClick = { store.deleteExtra(item.id) }) { Text(stringResource(R.string.delete)) }
                    }
                }
            }
        }
    }
    if (adding) AddItemDialog(kind = "meal", onDismiss = { adding = false })
}

@Composable
private fun UnitsTool() {
    var value by remember { mutableStateOf("1") }
    var lengthUnit by remember { mutableStateOf("m") }
    var weightUnit by remember { mutableStateOf("kg") }
    val num = value.toDoubleOrNull() ?: 0.0
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        OutlinedTextField(value = value, onValueChange = { value = it }, label = { Text(stringResource(R.string.moneypro_units_hint)) }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal))
        Text(stringResource(R.string.moneypro_units_length), style = MaterialTheme.typography.titleMedium)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = lengthUnit == "m", onClick = { lengthUnit = "m" }, label = { Text("m") })
            FilterChip(selected = lengthUnit == "ft", onClick = { lengthUnit = "ft" }, label = { Text("ft") })
            FilterChip(selected = lengthUnit == "km", onClick = { lengthUnit = "km" }, label = { Text("km") })
            FilterChip(selected = lengthUnit == "mi", onClick = { lengthUnit = "mi" }, label = { Text("mi") })
        }
        val lengthOut = when (lengthUnit) {
            "m" -> "%.2f ft".format(num * 3.28084)
            "ft" -> "%.2f m".format(num / 3.28084)
            "km" -> "%.2f mi".format(num * 0.621371)
            else -> "%.2f km".format(num / 0.621371)
        }
        Text("= " + lengthOut, style = MaterialTheme.typography.bodyLarge)
        Text(stringResource(R.string.moneypro_units_weight), style = MaterialTheme.typography.titleMedium)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            FilterChip(selected = weightUnit == "kg", onClick = { weightUnit = "kg" }, label = { Text("kg") })
            FilterChip(selected = weightUnit == "lb", onClick = { weightUnit = "lb" }, label = { Text("lb") })
        }
        val weightOut = if (weightUnit == "kg") "%.2f lb".format(num * 2.20462) else "%.2f kg".format(num / 2.20462)
        Text("= " + weightOut, style = MaterialTheme.typography.bodyLarge)
        Text(stringResource(R.string.moneypro_units_temp), style = MaterialTheme.typography.titleMedium)
        Text("%.1f °C = %.1f °F".format(num, num * 9 / 5 + 32), style = MaterialTheme.typography.bodyLarge)
        Text("%.1f °F = %.1f °C".format(num, (num - 32) * 5 / 9), style = MaterialTheme.typography.bodyLarge)
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
