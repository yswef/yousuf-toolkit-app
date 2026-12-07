// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package feature.learn

import android.content.Context
import android.content.Intent
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.yousuf.toolkit.R
import core.net.Api
import core.net.LearningPlanSummary
import data.local.LocalStore
import domain.model.LearningPlan
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun LearningPromptCard() {
    val clipboard = LocalClipboardManager.current
    val template = stringResource(R.string.learn_prompt_template)
    var subject by remember { mutableStateOf("") }
    var level by remember { mutableStateOf("") }
    var goals by remember { mutableStateOf(listOf("")) }
    var minutes by remember { mutableStateOf("30") }
    var mode by remember { mutableStateOf("daily") }
    var prompt by remember { mutableStateOf("") }
    val minutesUnit = stringResource(R.string.learn_minutes_unit)
    val dailyDuration = stringResource(R.string.learn_daily_duration)
    val modeText = stringResource(if (mode == "daily") R.string.learn_mode_daily else R.string.learn_mode_time)

    fun updateGoal(index: Int, value: String) {
        val next = goals.toMutableList()
        next[index] = value
        goals = next
    }

    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.learn_prompt), style = MaterialTheme.typography.titleMedium)
            OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text(stringResource(R.string.learn_prompt_subject)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = level, onValueChange = { level = it }, label = { Text(stringResource(R.string.learn_prompt_level)) }, singleLine = true, modifier = Modifier.fillMaxWidth())
            goals.forEachIndexed { index, goal ->
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(value = goal, onValueChange = { updateGoal(index, it) }, label = { Text(stringResource(R.string.learn_goal, index + 1)) }, singleLine = true, modifier = Modifier.weight(1f))
                    if (goals.size > 1) TextButton(onClick = { goals = goals.filterIndexed { i, _ -> i != index } }) { Text(stringResource(R.string.learn_goal_remove)) }
                }
            }
            OutlinedButton(onClick = { goals = goals + "" }) { Text(stringResource(R.string.learn_goal_add)) }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(selected = mode == "daily", onClick = { mode = "daily" }, label = { Text(stringResource(R.string.learn_mode_daily)) })
                FilterChip(selected = mode == "time", onClick = { mode = "time" }, label = { Text(stringResource(R.string.learn_mode_time)) })
            }
            if (mode == "time") {
                OutlinedTextField(value = minutes, onValueChange = { minutes = it.filter(Char::isDigit) }, label = { Text(stringResource(R.string.learn_prompt_minutes)) }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.fillMaxWidth())
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { prompt = LearningPrompt.build(template, subject, level, goals, modeText, if (mode == "time") minutes.trim() + " " + minutesUnit else dailyDuration) }) { Text(stringResource(R.string.learn_prompt_build)) }
                if (prompt.isNotBlank()) {
                    TextButton(onClick = { clipboard.setText(AnnotatedString(prompt)) }) { Text(stringResource(R.string.learn_prompt_copy)) }
                }
            }
            if (prompt.isNotBlank()) Text(prompt, style = MaterialTheme.typography.bodySmall)
            Text(stringResource(R.string.learn_zip_hint), style = MaterialTheme.typography.bodySmall)
        }
    }
}

@Composable
fun LearningImportCard() {
    val store = LocalStore.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var status by remember { mutableStateOf("") }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        scope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching { LearningZipImporter.parse(context, uri) }
            }
            result.onSuccess { draft ->
                val plan = store.importLearningPlan(draft)
                status = context.getString(R.string.learn_import_done, plan.title.ifBlank { context.getString(R.string.learn_unknown) })
                if (store.authToken.isNotBlank()) {
                    val uploaded = runCatching {
                        Api.uploadLearningPlan(Api.normalizeBase(store.serverUrl), store.authToken, plan)
                    }
                    uploaded.onSuccess { id ->
                        if (id > 0L) {
                            store.markLearningPlanUploaded(plan.id, id)
                            status = context.getString(R.string.learn_upload_done)
                        }
                    }.onFailure { status = context.getString(R.string.learn_upload_failed) }
                }
            }.onFailure {
                status = context.getString(R.string.learn_import_failed)
            }
        }
    }
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.learn_import_title), style = MaterialTheme.typography.titleMedium)
            Text(stringResource(R.string.learn_zip_hint), style = MaterialTheme.typography.bodySmall)
            OutlinedButton(onClick = { picker.launch(arrayOf("application/zip")) }, modifier = Modifier.fillMaxWidth()) {
                Text(stringResource(R.string.learn_import_pick))
            }
            if (status.isNotBlank()) Text(status, style = MaterialTheme.typography.bodySmall)
        }
    }
}

@Composable
fun LearningPlansCard() {
    val store = LocalStore.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var planStatus by remember { mutableStateOf("") }
    var viewing by remember { mutableStateOf<LearningPlan?>(null) }
    val unknown = stringResource(R.string.learn_unknown)
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.learn_plans_title), style = MaterialTheme.typography.titleMedium)
            if (store.learningPlans.isEmpty()) {
                Text(stringResource(R.string.learn_plans_empty), style = MaterialTheme.typography.bodySmall)
            } else {
                store.learningPlans.forEach { plan ->
                    Column {
                        Text(plan.title.ifBlank { unknown }, style = MaterialTheme.typography.titleSmall)
                        Text(stringResource(R.string.learn_plan_category, plan.category.ifBlank { unknown }), style = MaterialTheme.typography.bodySmall)
                        Text(stringResource(R.string.learn_plan_lessons, plan.lessons.size), style = MaterialTheme.typography.bodySmall)
                        Text(stringResource(R.string.learn_status, stringResource(statusLabel(plan.status))), style = MaterialTheme.typography.bodySmall)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            item {
                                TextButton(onClick = { viewing = plan }) { Text(stringResource(R.string.learn_plan_view_site)) }
                            }
                            item {
                                TextButton(onClick = {
                                    scope.launch {
                                        val uploaded = runCatching {
                                            Api.uploadLearningPlan(Api.normalizeBase(store.serverUrl), store.authToken, plan)
                                        }
                                        uploaded.onSuccess { id ->
                                            if (id > 0L) {
                                                store.markLearningPlanUploaded(plan.id, id)
                                                planStatus = context.getString(R.string.learn_upload_done)
                                            } else planStatus = context.getString(R.string.learn_upload_failed)
                                        }.onFailure { planStatus = context.getString(R.string.learn_upload_failed) }
                                    }
                                }, enabled = store.authToken.isNotBlank()) { Text(stringResource(R.string.learn_upload_button)) }
                            }
                            items(plan.lessons, key = { it.id }) { lesson ->
                                TextButton(onClick = { store.toggleLearningLesson(plan.id, lesson.id) }) {
                                    Text(if (lesson.done) stringResource(R.string.learn_lesson_undo) else stringResource(R.string.learn_lesson_done))
                                }
                            }
                        }
                    }
                }
            }
            if (planStatus.isNotBlank()) Text(planStatus, style = MaterialTheme.typography.bodySmall)
        }
    }
    viewing?.let { plan -> LearningPlanViewerDialog(plan = plan, onDismiss = { viewing = null }) }
}

@Composable
fun ReadyPlansCard() {
    val store = LocalStore.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var plans by remember { mutableStateOf(listOf<LearningPlanSummary>()) }
    var status by remember { mutableStateOf("") }
    LaunchedEffect(store.serverUrl) {
        plans = runCatching { Api.readyLearningPlans(Api.normalizeBase(store.serverUrl)) }.getOrDefault(emptyList())
    }
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(stringResource(R.string.learn_ready_title), style = MaterialTheme.typography.titleMedium)
            if (plans.isEmpty()) Text(stringResource(R.string.learn_ready_empty), style = MaterialTheme.typography.bodySmall)
            plans.forEach { summary ->
                Column {
                    Text(summary.title.ifBlank { stringResource(R.string.learn_unknown) }, style = MaterialTheme.typography.titleSmall)
                    Text(stringResource(R.string.learn_plan_course_type, summary.courseType.ifBlank { summary.category }.ifBlank { stringResource(R.string.learn_unknown) }), style = MaterialTheme.typography.bodySmall)
                    TextButton(onClick = {
                        scope.launch {
                            val result = runCatching { Api.learningPlan(Api.normalizeBase(store.serverUrl), summary.serverId) }
                            val plan = result.getOrNull()
                            if (plan != null) {
                                store.upsertReadyPlan(plan)
                                status = context.getString(R.string.learn_ready_done)
                            } else {
                                status = context.getString(R.string.learn_ready_failed)
                            }
                        }
                    }) { Text(stringResource(R.string.learn_ready_download)) }
                }
            }
            if (status.isNotBlank()) Text(status, style = MaterialTheme.typography.bodySmall)
        }
    }
}

private fun statusLabel(status: String): Int = when (status) {
    "pending" -> R.string.learn_status_pending
    "approved" -> R.string.learn_status_approved
    "rejected" -> R.string.learn_status_rejected
    "ready" -> R.string.learn_status_ready
    else -> R.string.learn_status_local
}

@Composable
private fun LearningPlanViewerDialog(plan: LearningPlan, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        confirmButton = { TextButton(onClick = onDismiss) { Text(stringResource(R.string.back)) } },
        title = { Text(plan.title) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(stringResource(R.string.learn_sandbox_notice), style = MaterialTheme.typography.bodySmall)
                AndroidView(
                    modifier = Modifier.fillMaxWidth().height(360.dp),
                    factory = { context ->
                        createLearningWebView(context).apply {
                            loadDataWithBaseURL(null, prepareLearningHtml(plan.siteHtml), "text/html", "UTF-8", null)
                        }
                    }
                )
            }
        }
    )
}

internal open class LearningWebViewClient(private val context: Context) : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        if (request.hasGesture() && uri.scheme in setOf("http", "https")) {
            runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, uri)) }
        }
        return uri.scheme !in setOf("about", "data")
    }
}

internal fun createLearningWebView(context: Context): WebView = WebView(context).apply {
    settings.javaScriptEnabled = true
    settings.domStorageEnabled = false
    settings.allowFileAccess = false
    settings.allowContentAccess = false
    settings.blockNetworkLoads = true
    webViewClient = LearningWebViewClient(context)
}

internal fun prepareLearningHtml(html: String): String {
    val storage = """<script>(function(){function storage(){var m=Object.create(null);return {
        getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},
        setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},
        clear:function(){m=Object.create(null)},key:function(i){return Object.keys(m)[i]||null},
        get length(){return Object.keys(m).length}}}
        ["localStorage","sessionStorage"].forEach(function(n){try{Object.defineProperty(window,n,{value:storage(),configurable:true})}catch(e){}})})();</script>"""
    val head = Regex("<head\\b[^>]*>", RegexOption.IGNORE_CASE).find(html)
    return if (head == null) storage + html else html.substring(0, head.range.last + 1) + storage + html.substring(head.range.last + 1)
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
