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
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import core.git.book.GitAccount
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
 * Settings & Accounts page.
 *
 * Tokens are validated against `GET /user`, then stored only through the
 * Keystore-backed secure store. The screen never re-displays a stored token; it
 * shows the account login, the scopes and a sign-out button instead.
 */
@Composable
fun GitSettingsScreen(
    state: GitBookState,
    onBack: () -> Unit,
    onPage: (String) -> Unit,
    onDetail: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var accounts by remember { mutableStateOf(state.book.accounts.all()) }
    var activeId by remember { mutableStateOf(state.book.accounts.activeId()) }
    var token by remember { mutableStateOf("") }
    var signingIn by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<Throwable?>(null) }
    var message by remember { mutableStateOf("") }
    var signingOutAll by remember { mutableStateOf(false) }

    fun reload() {
        accounts = state.book.accounts.all()
        activeId = state.book.accounts.activeId()
    }

    BookPage(state, stringResource(R.string.gitbook_settings_title), stringResource(R.string.gitbook_settings_sub), onBack) {
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    token,
                    { token = it },
                    label = { Text(stringResource(R.string.gitbook_paste_token)) },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedButton(
                    onClick = {
                        val value = token.trim()
                        if (value.isBlank()) return@OutlinedButton
                        scope.launch {
                            signingIn = true
                            error = null
                            withContext(Dispatchers.IO) {
                                runCatching {
                                    val user = state.github.user(value)
                                    val account = GitAccount(
                                        id = user.id,
                                        login = user.login,
                                        name = user.name,
                                        avatarUrl = user.avatar,
                                        addedAt = System.currentTimeMillis(),
                                        scopes = user.scopes
                                    )
                                    state.book.accounts.upsert(account, value)
                                    account
                                }
                            }.onSuccess {
                                message = context.getString(R.string.gitbook_signed_in, it.login)
                                token = ""
                                reload()
                            }.onFailure { error = it }
                            signingIn = false
                        }
                    },
                    enabled = !signingIn && token.isNotBlank(),
                    modifier = Modifier.fillMaxWidth()
                ) { Text(stringResource(R.string.gitbook_sign_in)) }
                Text(
                    stringResource(R.string.gitbook_token_storage_note),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
        if (message.isNotBlank()) item { BookNote(message, Tone.INFO) }
        error?.let { item { BookError(errorText(it)) } }

        item { BookSectionTitle(stringResource(R.string.gitbook_accounts)) }
        if (accounts.isEmpty()) item { BookEmpty(stringResource(R.string.gitbook_accounts_empty)) }
        items(accounts, key = { it.id }) { account ->
            BookCard {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(account.login, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    if (account.id == activeId) {
                        Text(stringResource(R.string.gitbook_account_current), color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelSmall)
                    }
                }
                if (account.name.isNotBlank()) Text(account.name, style = MaterialTheme.typography.bodySmall)
                MetaLine(stringResource(R.string.gitbook_account_host), account.host)
                MetaLine(
                    stringResource(R.string.gitbook_account_scopes),
                    account.scopes.ifEmpty { listOf("—") }.joinToString(", ")
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (account.id != activeId) {
                        OutlinedButton(onClick = {
                            state.book.accounts.setActive(account.id)
                            reload()
                            message = context.getString(R.string.gitbook_account_switched, account.login)
                        }) { Text(stringResource(R.string.gitbook_use_account)) }
                    }
                    OutlinedButton(onClick = {
                        state.book.accounts.remove(account.id)
                        reload()
                        message = context.getString(R.string.gitbook_signed_out, account.login)
                    }) { Text(stringResource(R.string.gitbook_sign_out)) }
                }
            }
        }
        item {
            OutlinedButton(
                onClick = { signingOutAll = true },
                enabled = accounts.isNotEmpty(),
                modifier = Modifier.padding(horizontal = 16.dp).fillMaxWidth()
            ) { Text(stringResource(R.string.gitbook_sign_out_all)) }
        }

        item { BookSectionTitle(stringResource(R.string.gitbook_security_notes)) }
        item {
            Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                BookNote(stringResource(R.string.gitbook_security_tokens), Tone.INFO)
                BookNote(stringResource(R.string.gitbook_security_permissions), Tone.INFO)
                BookNote(stringResource(R.string.gitbook_legacy_token_note), Tone.WARN)
            }
        }
    }

    if (signingOutAll) {
        ConfirmDialog(
            title = stringResource(R.string.gitbook_sign_out_all),
            body = stringResource(R.string.gitbook_sign_out_all_body),
            confirmLabel = stringResource(R.string.gitbook_sign_out_all),
            destructive = true,
            onDismiss = { signingOutAll = false },
            onConfirm = {
                signingOutAll = false
                state.book.accounts.signOutAll()
                reload()
                message = context.getString(R.string.gitbook_signed_out_all)
            }
        )
    }
}
