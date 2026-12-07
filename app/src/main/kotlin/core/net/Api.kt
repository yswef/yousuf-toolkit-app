// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.net

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import com.yousuf.toolkit.BuildConfig
import domain.model.LearningPlan
import java.net.HttpURLConnection
import java.net.URL

class ApiException(val code: Int, message: String, val serverCode: String = "") : Exception(message)

data class RemoteUser(val id: Long, val name: String, val email: String)

data class AuthResult(val token: String, val user: RemoteUser)

data class BoardThread(val id: Long, val title: String, val author: String, val createdAt: Long, val postCount: Int)

data class BoardPost(val id: Long, val author: String, val body: String, val createdAt: Long)

data class ShopItem(val id: Long, val title: String, val description: String, val price: Int, val kind: String)

data class ShopBuyResult(val balance: Int, val title: String)
data class RewardTask(val id: String, val title: String, val description: String, val xp: Int, val coins: Int, val kind: String, val claimed: Boolean)
data class RewardRank(val name: String, val xp: Int, val coins: Int)
data class RewardBoard(val tasks: List<RewardTask>, val ranks: List<RewardRank>, val emailVerified: Boolean)
data class RewardClaim(val xp: Int, val coins: Int, val balance: Int, val totalXp: Int)

data class RaidInfo(val season: Long, val progress: Int, val goal: Int, val members: Int, val rank: Int)

data class CheckinResult(val connected: Boolean, val nextInSeconds: Int, val day: Int)

data class DeviceInfo(val id: Long, val label: String, val model: String, val lastSeen: Long, val createdAt: Long)
data class ContentFile(val name: String, val sha256: String, val size: Long, val url: String)
data class ContentManifest(val version: String, val files: List<ContentFile>)
data class SiblingApp(val name: String, val summary: String, val version: String, val type: String, val url: String)
data class DeveloperStatus(val developer: Boolean, val role: String, val maxAccounts: Int, val tests: List<String>)
data class LearningPlanSummary(val serverId: Long, val title: String, val category: String, val courseType: String, val level: String, val minutes: Int, val siteUrl: String)

object Api {
    const val SERVER_HTML = "server_html"
    const val NETWORK_ERROR = "network_error"
    const val BAD_JSON = "invalid_json_response"
    const val INVALID_BASE = "invalid_base"

    fun validBase(raw: String): Boolean {
        val value = raw.trim()
        if (value.startsWith("https://")) return true
        // http:// غير مشفّر يُقبل فقط في بنية التطوير (Debug) لتسهيل الاتصال بخادم محلي
        // أثناء التطوير؛ في الإصدار الموزَّع فعلياً يُرفض لمنع إرسال كلمة المرور/التوكن
        // عبر اتصال غير مشفّر إذا أُدخل عنوان خادم بروتوكول http بالخطأ أو عمداً.
        return BuildConfig.DEBUG && value.startsWith("http://")
    }

    /** يُستخدم في واجهة إعداد الخادم لعرض تحذير بصري دون منع الإدخال في وضع التطوير. */
    fun isInsecureBase(raw: String): Boolean = raw.trim().startsWith("http://")

    /**
     * مفتاح ربط التطبيق الصادر من اللوحة الأم. إن وُجد يتكلم التطبيق مع بوابة اللوحة الأم `/api/v1/...`
     * (ترويسة X-App-Token)، وإن كان فارغاً يتكلم مع خادم التطبيق المستقل (ملفات auth.php وsync.php ... تحت `/api`).
     */
    @Volatile var appToken: String = ""

    /** معرّف ثابت لهذا الجهاز تحتاجه بوابة اللوحة الأم لتمييز الأجهزة. */
    @Volatile var deviceUid: String = ""

    private val gateway: Boolean get() = appToken.isNotBlank()

    /**
     * يُرجع جذر الخادم دون شرطة أخيرة ودون لاحقة `/api` أو `/api/v1`: كل المسارات أدناه تبدأ أصلاً بـ `/api/...`،
     * فكتابة `https://host/api` كانت تنتج `/api/api/...` وتصل إلى بوابة اللوحة الأم بدل خادم التطبيق.
     */
    fun normalizeBase(raw: String): String {
        var value = raw.trim().trimEnd('/')
        while (true) {
            val stripped = value.replace(Regex("/api(/v1)?$", RegexOption.IGNORE_CASE), "").trimEnd('/')
            if (stripped == value) return value
            value = stripped
        }
    }

    suspend fun register(
        base: String, name: String, email: String, password: String,
        deviceLabel: String = "", deviceModel: String = "", applicationToken: String = appToken
    ): AuthResult =
        withContext(Dispatchers.IO) {
            if (applicationToken.isNotBlank()) {
                val response = call(
                    base, "/api/v1/auth/register", "POST",
                    gatewayAuthBody(email, password, deviceLabel, deviceModel).put("display_name", name),
                    applicationToken = applicationToken
                )
                return@withContext gatewayAuthResult(response)
            }
            val response = call(
                base, "/api/auth.php?action=register", "POST",
                JSONObject().put("name", name).put("email", email).put("password", password)
                    .put("device_label", deviceLabel).put("device_model", deviceModel),
                applicationToken = applicationToken
            )
            AuthResult(response.getString("token"), user(response.getJSONObject("user")))
        }

    suspend fun login(
        base: String, email: String, password: String,
        deviceLabel: String = "", deviceModel: String = "", applicationToken: String = appToken
    ): AuthResult =
        withContext(Dispatchers.IO) {
            if (applicationToken.isNotBlank()) {
                val response = call(
                    base, "/api/v1/auth/login", "POST",
                    gatewayAuthBody(email, password, deviceLabel, deviceModel),
                    applicationToken = applicationToken
                )
                return@withContext gatewayAuthResult(response)
            }
            val response = call(
                base, "/api/auth.php?action=login", "POST",
                JSONObject().put("email", email).put("password", password)
                    .put("device_label", deviceLabel).put("device_model", deviceModel),
                applicationToken = applicationToken
            )
            AuthResult(response.getString("token"), user(response.getJSONObject("user")))
        }

    suspend fun forgot(base: String, email: String) {
        withContext(Dispatchers.IO) {
            call(base, "/api/auth.php?action=forgot", "POST", JSONObject().put("email", email))
        }
    }

    suspend fun logout(base: String, token: String) {
        withContext(Dispatchers.IO) {
            if (gateway) call(base, "/api/v1/auth/logout", "POST", JSONObject(), token)
            else call(base, "/api/auth.php?action=logout", "POST", null, token)
        }
    }

    suspend fun sync(base: String, token: String, payload: JSONObject): JSONObject =
        withContext(Dispatchers.IO) {
            if (gateway) {
                // بوابة اللوحة الأم تحفظ حمولة المزامنة كاملة كـ sync_data واحد لكل حساب وتزيد sync_version.
                val body = JSONObject()
                    .put("action", "push")
                    .put("sync_data", payload)
                    .put("force", true)
                    .put("device_uid", deviceUid)
                    .put("platform", "android")
                call(base, "/api/v1/sync", "POST", body, token)
            } else {
                call(base, "/api/sync.php", "POST", payload, token)
            }
        }

    private fun gatewayAuthBody(email: String, password: String, deviceLabel: String, deviceModel: String) =
        JSONObject()
            .put("email", email)
            .put("password", password)
            .put("device_uid", deviceUid)
            .put("platform", "android")
            .put("device_name", deviceLabel.ifBlank { deviceModel }.ifBlank { "Android" })

    private fun gatewayAuthResult(response: JSONObject): AuthResult {
        val token = response.optString("session_token", "")
        if (token.isBlank()) throw ApiException(0, BAD_JSON)
        val u = response.optJSONObject("user") ?: throw ApiException(0, BAD_JSON)
        return AuthResult(
            token,
            RemoteUser(u.optLong("id"), u.optString("display_name").ifBlank { u.optString("name") }, u.optString("email"))
        )
    }

    suspend fun threads(base: String, token: String): List<BoardThread> = withContext(Dispatchers.IO) {
        val response = call(base, if (gateway) "/api/v1/forum/threads" else "/api/forum.php?action=threads", "GET", null, token)
        response.optJSONArray("threads").mapObjects {
            BoardThread(
                id = it.optLong("id"),
                title = it.optString("title"),
                author = it.optString("author"),
                createdAt = it.optLong("created_at") * 1000L,
                postCount = it.optInt("post_count")
            )
        }
    }

    suspend fun posts(base: String, token: String, threadId: Long): List<BoardPost> =
        withContext(Dispatchers.IO) {
            val response = call(
                base,
                if (gateway) "/api/v1/forum/posts?thread_id=$threadId" else "/api/forum.php?action=posts&thread_id=$threadId",
                "GET", null, token
            )
            response.optJSONArray("posts").mapObjects {
                BoardPost(
                    id = it.optLong("id"),
                    author = it.optString("author"),
                    body = it.optString("body"),
                    createdAt = it.optLong("created_at") * 1000L
                )
            }
        }

    suspend fun newThread(base: String, token: String, title: String, body: String) {
        withContext(Dispatchers.IO) {
            call(
                base, if (gateway) "/api/v1/forum/new_thread" else "/api/forum.php?action=new_thread", "POST",
                JSONObject().put("title", title).put("body", body), token
            )
        }
    }

    suspend fun newPost(base: String, token: String, threadId: Long, body: String) {
        withContext(Dispatchers.IO) {
            call(
                base, if (gateway) "/api/v1/forum/new_post" else "/api/forum.php?action=new_post", "POST",
                JSONObject().put("thread_id", threadId).put("body", body), token
            )
        }
    }

    suspend fun shop(base: String, token: String): List<ShopItem> = withContext(Dispatchers.IO) {
        val response = call(base, "/api/shop.php?action=list", "GET", null, token)
        response.optJSONArray("items").mapObjects {
            ShopItem(
                id = it.optLong("id"),
                title = it.optString("title"),
                description = it.optString("description"),
                price = it.optInt("price"),
                kind = it.optString("kind")
            )
        }
    }

    suspend fun buy(base: String, token: String, itemId: Long): ShopBuyResult =
        withContext(Dispatchers.IO) {
            val response = call(
                base, "/api/shop.php?action=buy", "POST", JSONObject().put("item_id", itemId), token
            )
            ShopBuyResult(response.optInt("balance"), response.optString("title"))
        }

    suspend fun rewardBoard(base: String, token: String): RewardBoard = withContext(Dispatchers.IO) {
        val response = call(base, "/api/rewards.php?action=list", "GET", null, token)
        val tasks = response.optJSONArray("tasks").mapObjects {
            RewardTask(it.optString("id"), it.optString("title"), it.optString("description"), it.optInt("xp"), it.optInt("coins"), it.optString("kind"), it.optBoolean("claimed"))
        }
        val ranks = response.optJSONArray("leaders").mapObjects {
            RewardRank(it.optString("name"), it.optInt("xp"), it.optInt("coins"))
        }
        RewardBoard(tasks, ranks, response.optBoolean("email_verified"))
    }

    suspend fun claimRewardTask(base: String, token: String, taskId: String, note: String = ""): RewardClaim = withContext(Dispatchers.IO) {
        val response = call(base, "/api/rewards.php?action=claim", "POST", JSONObject().put("task_id", taskId).put("note", note), token)
        RewardClaim(response.optInt("xp"), response.optInt("coins"), response.optInt("balance"), response.optInt("total_xp"))
    }

    suspend fun sendRewardEmailCode(base: String, token: String) = withContext(Dispatchers.IO) {
        call(base, "/api/rewards.php?action=send_code", "POST", JSONObject(), token)
    }

    suspend fun verifyRewardEmail(base: String, token: String, code: String) = withContext(Dispatchers.IO) {
        call(base, "/api/rewards.php?action=verify_email", "POST", JSONObject().put("code", code), token)
    }

    suspend fun raid(base: String, token: String): RaidInfo = withContext(Dispatchers.IO) {
        val response = call(base, "/api/raids.php?action=info", "GET", null, token)
        RaidInfo(
            season = response.optLong("season"),
            progress = response.optInt("progress"),
            goal = response.optInt("goal"),
            members = response.optInt("members"),
            rank = response.optInt("rank")
        )
    }

    suspend fun raidCheckin(base: String, token: String): CheckinResult =
        withContext(Dispatchers.IO) {
            val response = call(base, "/api/raids.php?action=checkin", "POST", null, token)
            CheckinResult(
                connected = response.optBoolean("connected"),
                nextInSeconds = response.optInt("next_in_seconds"),
                day = response.optInt("day")
            )
        }

    suspend fun activateLicense(base: String, token: String, code: String): String =
        withContext(Dispatchers.IO) {
            if (gateway) {
                val response = call(base, "/api/v1/licenses/activate", "POST", JSONObject().put("code", code), token)
                return@withContext response.optJSONObject("license")?.optString("code").orEmpty().ifBlank { code }
            }
            val response = call(
                base, "/api/license.php", "POST", JSONObject().put("code", code), token
            )
            response.optString("code", code)
        }

    suspend fun vaultList(base: String, token: String): JSONArray = withContext(Dispatchers.IO) {
        call(base, "/api/vault.php", "GET", null, token).optJSONArray("items") ?: JSONArray()
    }

    suspend fun vaultUpsert(base: String, token: String, clientId: Long, payload: String, updatedAt: Long) {
        withContext(Dispatchers.IO) {
            call(
                base, "/api/vault.php", "POST",
                JSONObject()
                    .put("client_id", clientId)
                    .put("payload", payload)
                    .put("updated_at", updatedAt),
                token
            )
        }
    }

    suspend fun vaultDelete(base: String, token: String, clientId: Long) {
        withContext(Dispatchers.IO) {
            call(base, "/api/vault.php?client_id=$clientId", "DELETE", null, token)
        }
    }

    suspend fun devices(base: String, token: String): List<DeviceInfo> = withContext(Dispatchers.IO) {
        val response = call(base, if (gateway) "/api/v1/devices" else "/api/devices.php?action=list", "GET", null, token)
        response.optJSONArray("devices").mapObjects {
            DeviceInfo(
                id = it.optLong("id"),
                label = it.optString("label"),
                model = it.optString("model"),
                lastSeen = it.optLong("last_seen") * 1000L,
                createdAt = it.optLong("created_at") * 1000L
            )
        }
    }

    suspend fun revokeDevice(base: String, token: String, deviceId: Long) {
        withContext(Dispatchers.IO) {
            call(
                base, if (gateway) "/api/v1/devices/revoke" else "/api/devices.php?action=revoke", "POST",
                JSONObject().put("device_id", deviceId), token
            )
        }
    }

    suspend fun contentManifest(base: String): ContentManifest = withContext(Dispatchers.IO) {
        val response = call(base, "/api/content.php?action=manifest", "GET", null)
        val files = response.optJSONArray("files").mapObjects {
            ContentFile(
                name = it.optString("name"),
                sha256 = it.optString("sha256"),
                size = it.optLong("size"),
                url = it.optString("url")
            )
        }
        ContentManifest(version = response.optString("version", "1"), files = files)
    }

    suspend fun download(url: String): ByteArray = withContext(Dispatchers.IO) {
        val connection = URL(url).openConnection() as HttpURLConnection
        try {
            connection.connectTimeout = 15000
            connection.readTimeout = 60000
            connection.setRequestProperty("Accept", "application/json")
            if (connection.responseCode !in 200..299) throw ApiException(connection.responseCode, "download failed")
            connection.inputStream.use { it.readBytes() }
        } catch (t: java.io.IOException) {
            throw ApiException(0, NETWORK_ERROR)
        } finally {
            connection.disconnect()
        }
    }

    suspend fun health(base: String, applicationToken: String = appToken): String {
        if (!validBase(base)) return INVALID_BASE
        return withContext(Dispatchers.IO) {
            if (applicationToken.isNotBlank()) {
                // نتحقق من المفتاح نفسه: status يرفض المفتاح الخاطئ ولا يكتفي بأن البوابة تعمل.
                val gw = runCatching { call(base, "/api/v1/status", "GET", null, applicationToken = applicationToken) }
                if (gw.getOrNull()?.optBoolean("ok") == true) return@withContext "ok"
                val failure = gw.exceptionOrNull()
                return@withContext if (failure is ApiException) {
                    failure.serverCode.ifBlank { failure.message ?: NETWORK_ERROR }
                } else NETWORK_ERROR
            }
            val root = runCatching { call(base, "/", "GET", null, applicationToken = applicationToken) }
            if (root.getOrNull()?.optBoolean("ok") == true) return@withContext "ok"
            val probe = runCatching { call(base, "/api/auth.php?action=login", "GET", null, applicationToken = applicationToken) }
            val failure = probe.exceptionOrNull()
            if (failure is ApiException) {
                // العنوان يشير إلى بوابة اللوحة الأم (لا خادم التطبيق المستقل): تحتاج مفتاح ربط، وليس "خادماً سليماً".
                if (failure.serverCode == "missing_app_token" || failure.serverCode == "legacy_endpoint") {
                    return@withContext "missing_app_token"
                }
                val msg = failure.message ?: NETWORK_ERROR
                val benign = setOf(
                    "use POST", "unknown action", "missing token", "invalid json",
                    "invalid credentials", "invalid name", "invalid email", "password too short"
                )
                return@withContext when {
                    msg == SERVER_HTML || msg == NETWORK_ERROR || msg == BAD_JSON || msg == INVALID_BASE -> msg
                    msg in benign -> "ok"
                    else -> msg
                }
            }
            if (probe.isSuccess) "ok" else NETWORK_ERROR
        }
    }

    /** تطبيقات المطوّر الأخرى المسجلة في اللوحة الأم (تحتاج مفتاح الربط؛ فارغة مع خادم التطبيق المستقل). */
    suspend fun siblingApps(base: String): List<SiblingApp> = withContext(Dispatchers.IO) {
        if (!gateway) return@withContext emptyList()
        val response = call(base, "/api/v1/status", "GET", null)
        response.optJSONArray("sibling_apps").mapObjects {
            SiblingApp(
                name = it.optString("app_name"),
                summary = it.optString("summary"),
                version = it.optString("version"),
                type = it.optString("app_type"),
                url = it.optString("repo_url")
            )
        }
    }

    suspend fun devmodeStatus(base: String, token: String): DeveloperStatus =
        withContext(Dispatchers.IO) {
            val response = call(base, if (gateway) "/api/v1/devmode/status" else "/api/devmode.php?action=status", "GET", null, token)
            val tests = response.optJSONArray("tests").mapObjects { it.optString("id") }
            DeveloperStatus(
                developer = response.optBoolean("developer", false),
                role = response.optString("role", ""),
                maxAccounts = response.optInt("max_accounts", 3),
                tests = tests
            )
        }

    suspend fun diagnosticsMatch(base: String, token: String, signature: String): String? =
        withContext(Dispatchers.IO) {
            val response = call(
                base, "/api/diagnostics.php?action=match", "POST",
                JSONObject().put("issue_signature", signature), token
            )
            if (response.optBoolean("known", false)) response.optString("solution_ar").takeIf { it.isNotBlank() }
            else null
        }

    suspend fun uploadLearningPlan(base: String, token: String, plan: LearningPlan): Long =
        withContext(Dispatchers.IO) {
            val payload = JSONObject()
                .put("title", plan.title)
                .put("subject", plan.subject)
                .put("category", plan.category)
                .put("course_type", plan.category)
                .put("level", plan.level)
                .put("mode", plan.mode)
                .put("minutes", plan.minutes)
                .put("goals", JSONArray(plan.goals))
                .put("plan_json", plan.planJson)
                .put("course_md", plan.courseMd)
                .put("roadmap_xml", plan.roadmapXml)
                .put("site_html", plan.siteHtml)
            call(base, "/api/learning.php?action=upload", "POST", payload, token).optLong("id", 0L)
        }

    suspend fun readyLearningPlans(base: String): List<LearningPlanSummary> = withContext(Dispatchers.IO) {
        call(base, "/api/learning.php?action=ready", "GET", null).optJSONArray("plans").mapObjects {
            LearningPlanSummary(
                serverId = it.optLong("id", 0L),
                title = it.optString("title", ""),
                category = it.optString("category", ""),
                courseType = it.optString("course_type", ""),
                level = it.optString("level", ""),
                minutes = it.optInt("minutes", 0),
                siteUrl = it.optString("site_url", "")
            )
        }
    }

    suspend fun learningPlan(base: String, serverId: Long): LearningPlan? = withContext(Dispatchers.IO) {
        val response = call(base, "/api/learning.php?action=plan&id=$serverId", "GET", null)
        LearningPlanJson.parse(
            planJson = response.optString("plan_json", ""),
            siteHtml = response.optString("site_html", ""),
            courseMd = response.optString("course_md", ""),
            roadmapXml = response.optString("roadmap_xml", ""),
            serverId = serverId,
            siteUrl = response.optString("site_url", "")
        )
    }

    suspend fun diagnosticsReport(base: String, token: String, report: JSONObject) =
        withContext(Dispatchers.IO) {
            val response = call(
                base, "/api/diagnostics.php?action=report", "POST",
                JSONObject().put("server_report", report), token
            )
            response.optBoolean("stored", response.optBoolean("ok", false))
        }

    private fun call(
        base: String,
        path: String,
        method: String,
        body: JSONObject?,
        token: String = "",
        applicationToken: String = appToken
    ): JSONObject {
        if (!validBase(base)) throw ApiException(0, INVALID_BASE)
        val connection = try {
            URL(normalizeBase(base) + path).openConnection() as HttpURLConnection
        } catch (t: java.io.IOException) {
            throw ApiException(0, NETWORK_ERROR)
        }
        try {
            connection.requestMethod = method
            connection.connectTimeout = 8000
            connection.readTimeout = 15000
            connection.setRequestProperty("Accept", "application/json")
            if (applicationToken.isNotBlank()) {
                connection.setRequestProperty("X-App-Token", applicationToken)
                if (token.isNotBlank()) connection.setRequestProperty("X-Session-Token", token)
            } else if (token.isNotBlank()) {
                connection.setRequestProperty("Authorization", "Bearer $token")
            }
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            val type = connection.contentType.orEmpty()
            if (text.trimStart().startsWith("<") || type.contains("text/html", ignoreCase = true)) {
                throw ApiException(code, SERVER_HTML)
            }
            val parsed = runCatching { JSONObject(text) }.getOrElse {
                if (code in 200..299) throw ApiException(code, BAD_JSON)
                val fallback = parseServerError(text, code)
                throw ApiException(code, fallback.message, fallback.code)
            }
            // خادم التطبيق المستقل يرد {"error":"..."}، وبوابة اللوحة الأم ترد {"error":{"code":"...","message":"..."}}.
            val errorObject = parsed.optJSONObject("error")
            val rawCode = errorObject?.optString("code", "") ?: parsed.optString("code", "")
            val serverCode = rawCode.takeIf { it in KNOWN_ERROR_CODES }.orEmpty()
            val serverMessage = errorObject?.optString("message", "")?.takeIf { it.isNotBlank() }
                ?: (if (errorObject == null) parsed.optString("error", "") else "")
                    .ifBlank { parsed.optString("message", "") }
            if (code !in 200..299) {
                throw ApiException(
                    code,
                    serverMessage.ifBlank { serverCode.ifBlank { "HTTP $code" } },
                    serverCode
                )
            }
            if (serverCode.isNotBlank()) {
                throw ApiException(code, serverMessage.ifBlank { serverCode }, serverCode)
            }
            return parsed
        } catch (t: java.io.IOException) {
            throw ApiException(0, NETWORK_ERROR)
        } finally {
            connection.disconnect()
        }
    }

    private fun user(json: JSONObject) = RemoteUser(
        id = json.optLong("id"),
        name = json.optString("name"),
        email = json.optString("email")
    )
}

private fun <T> JSONArray?.mapObjects(block: (JSONObject) -> T): List<T> {
    if (this == null) return emptyList()
    val out = ArrayList<T>(length())
    for (i in 0 until length()) {
        val item = optJSONObject(i) ?: continue
        out.add(block(item))
    }
    return out
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
