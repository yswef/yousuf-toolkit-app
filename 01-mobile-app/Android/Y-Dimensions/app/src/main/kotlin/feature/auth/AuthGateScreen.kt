// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import com.yousuf.toolkit.R
import core.design.Feedback
import core.design.InfoCard
import core.design.InfoTone
import core.net.Api
import core.net.ApiException
import core.net.authError
import core.security.BiometricAuth
import core.security.MainExecutor
import data.local.LocalStore
import kotlinx.coroutines.launch

/**
 * بوابة الدخول: فورم مركزي صغير «ثلاثي الأبعاد»، تحته مربعات أيقونات
 * (دخول / إنشاء حساب / تبديل الحساب)، وزر دعم فني في ركن الأعلى.
 * عنوان الخادم ورمز التطبيق مخفيان ومحمّلان من الكود.
 */
@Composable
fun AuthGateScreen() {
    val store = LocalStore.current
    val context = LocalContext.current
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    var mode by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf(store.accountEmail) }
    var password by remember { mutableStateOf("") }
    var activeBase by remember { mutableStateOf(store.serverUrl) }
    var activeToken by remember { mutableStateOf(store.appToken) }
    var busy by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }
    var accountsDialog by remember { mutableStateOf(false) }
    var pinGateKey by remember { mutableStateOf<String?>(null) }
    var pinValue by remember { mutableStateOf("") }
    val label = remember { "${android.os.Build.MANUFACTURER} ${android.os.Build.MODEL}".trim() }
    val fullText = stringResource(R.string.accounts_save_failed)
    val savedText = stringResource(R.string.accounts_saved_ok)

    fun submit() {
        busy = true
        status = ""
        scope.launch {
            // دخول أوفلاين أولاً لحساب محفوظ على الجهاز (بلا إنترنت) — التسجيل أو حساب جديد يتطلبان النت
            if (!mode && store.loginOffline(email, password)) {
                Feedback.onSaved(view)
                status = savedText
                password = ""
                busy = false
                return@launch
            }
            val base = Api.normalizeBase(activeBase)
            val token = activeToken.trim()
            runCatching {
                if (mode) Api.register(base, name.trim(), email.trim(), password, label, label, token)
                else Api.login(base, email.trim(), password, label, label, token)
            }.onSuccess { result ->
                val ok = store.attachAccount(
                    result.token, result.user.id, result.user.name, result.user.email, base, token,
                    password = password
                )
                if (ok) Feedback.onSaved(view)
                status = if (ok) savedText else fullText
                password = ""
            }.onFailure { e ->
                status = if (e is ApiException) authError(context, e)
                else context.getString(R.string.auth_gate_error)
            }
            busy = false
        }
    }

    Box(Modifier.fillMaxSize()) {
        // زر الدعم الفني في الركن الأعلى
        IconButton(
            onClick = {
                val mail = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(android.content.Intent.EXTRA_EMAIL, arrayOf("yswefalhmzy@gmail.com"))
                    putExtra(android.content.Intent.EXTRA_SUBJECT, context.getString(R.string.shop_mail_subject))
                }
                runCatching {
                    context.startActivity(android.content.Intent.createChooser(mail, context.getString(R.string.auth_support)))
                }
            },
            modifier = Modifier.align(Alignment.TopEnd).padding(12.dp)
        ) {
            Icon(Icons.Filled.Email, contentDescription = stringResource(R.string.auth_support))
        }

        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // الفورم المركزي — بطاقة مرتفعة (عمق ثلاثي الأبعاد)
            Surface(
                shape = RoundedCornerShape(28.dp),
                shadowElevation = 20.dp,
                tonalElevation = 8.dp,
                color = MaterialTheme.colorScheme.surfaceContainerHigh,
                modifier = Modifier.width(320.dp)
            ) {
                Column(
                    Modifier.padding(24.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        stringResource(R.string.auth_gate_title),
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Black
                    )
                    Text(
                        stringResource(R.string.auth_gate_sub),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    if (mode) {
                        OutlinedTextField(
                            value = name, onValueChange = { name = it },
                            label = { Text(stringResource(R.string.auth_gate_name)) },
                            singleLine = true, modifier = Modifier.fillMaxWidth()
                        )
                    }
                    OutlinedTextField(
                        value = email, onValueChange = { email = it },
                        label = { Text(stringResource(R.string.auth_gate_email)) },
                        singleLine = true, modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = password, onValueChange = { password = it },
                        label = { Text(stringResource(R.string.auth_gate_password)) },
                        singleLine = true, visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (busy) CircularProgressIndicator(Modifier.size(24.dp))
                    if (status.isNotBlank()) InfoCard(text = status, tone = InfoTone.WARN)
                }
            }

            Spacer(Modifier.height(18.dp))

            // مربعات الأيقونات: دخول / إنشاء حساب / تبديل الحساب
            Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                ActionBox(
                    icon = Icons.Filled.Person,
                    label = stringResource(R.string.auth_box_login),
                    selected = !mode,
                    enabled = !busy && email.isNotBlank() && password.length >= 8,
                    onClick = {
                        if (mode) mode = false else submit()
                    }
                )
                ActionBox(
                    icon = Icons.Filled.AccountCircle,
                    label = stringResource(R.string.auth_box_register),
                    selected = mode,
                    enabled = !busy && email.isNotBlank() && password.length >= 8,
                    onClick = {
                        if (mode) submit() else {
                            mode = true
                            status = ""
                        }
                    }
                )
                if (store.savedAccounts.isNotEmpty()) {
                    ActionBox(
                        icon = Icons.Filled.Refresh,
                        label = stringResource(R.string.auth_box_switch),
                        selected = false,
                        enabled = !busy,
                        onClick = { accountsDialog = true }
                    )
                }
            }
        }
    }

    if (accountsDialog) {
        AlertDialog(
            onDismissRequest = { accountsDialog = false },
            title = { Text(stringResource(R.string.auth_box_switch)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    store.savedAccounts.forEach { account ->
                        Row(
                            Modifier.fillMaxWidth().clickable {
                                accountsDialog = false
                                if (account.key == store.activeAccountKey) {
                                    status = ""
                                } else if (store.lockEnabled) {
                                    pinGateKey = account.key
                                    pinValue = ""
                                } else if (store.switchAccount(account.key)) {
                                    Feedback.onSaved(view)
                                } else {
                                    status = context.getString(R.string.accounts_switch_failed)
                                }
                            }.padding(vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Filled.Lock, contentDescription = null, Modifier.size(18.dp))
                            Spacer(Modifier.width(8.dp))
                            Column(Modifier.weight(1f)) {
                                Text(account.name, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.bodyMedium)
                                Text(account.email, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            if (account.key == store.activeAccountKey) {
                                Text("✓", color = MaterialTheme.colorScheme.primary)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { accountsDialog = false }) { Text(stringResource(R.string.setup_dismiss)) }
            }
        )
    }

    // بوابة الرمز/البصمة قبل الدخول بحساب محفوظ
    if (pinGateKey != null) {
        Dialog(onDismissRequest = { pinGateKey = null }) {
            Surface(shape = RoundedCornerShape(24.dp), tonalElevation = 6.dp) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(stringResource(R.string.auth_pin_prompt), fontWeight = FontWeight.Bold)
                    OutlinedTextField(
                        value = pinValue, onValueChange = { pinValue = it },
                        label = { Text(stringResource(R.string.auth_pin_label)) },
                        singleLine = true, visualTransformation = PasswordVisualTransformation()
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = {
                            if (store.verifyAppLock(pinValue)) {
                                val key = pinGateKey
                                pinGateKey = null
                                if (key != null && store.switchAccount(key)) Feedback.onSaved(view)
                            } else {
                                pinValue = ""
                                status = context.getString(R.string.auth_pin_wrong)
                            }
                        }) { Text(stringResource(R.string.auth_pin_enter)) }
                        if (store.biometricEnabled && BiometricAuth.available(context)) {
                            TextButton(onClick = {
                                BiometricAuth.prompt(
                                    context,
                                    context.getString(R.string.applock_biometric_title),
                                    context.getString(R.string.applock_biometric_subtitle),
                                    context.getString(R.string.applock_biometric_negative),
                                    MainExecutor(context),
                                    onSuccess = {
                                        val key = pinGateKey
                                        pinGateKey = null
                                        if (key != null && store.switchAccount(key)) Feedback.onSaved(view)
                                    },
                                    onFail = { pinValue = "" }
                                )
                            }) { Text(stringResource(R.string.applock_biometric_title)) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ActionBox(
    icon: ImageVector,
    label: String,
    selected: Boolean,
    enabled: Boolean,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = if (selected) MaterialTheme.colorScheme.primaryContainer
        else MaterialTheme.colorScheme.surfaceContainerHigh,
        shadowElevation = if (selected) 10.dp else 4.dp,
        modifier = Modifier.size(74.dp).clickable(enabled = enabled, onClick = onClick)
    ) {
        Column(
            Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(
                icon,
                contentDescription = label,
                tint = if (selected) MaterialTheme.colorScheme.primary
                else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(30.dp)
            )
            Text(
                label,
                style = MaterialTheme.typography.labelSmall,
                color = if (selected) MaterialTheme.colorScheme.primary
                else MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1
            )
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
