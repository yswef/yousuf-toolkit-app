// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/**
 * @param status HTTP status, 0 for network failures.
 * @param rateLimited true when GitHub rejected the call for quota reasons; the
 *   UI shows a retry hint instead of pretending the token is wrong.
 * @param unauthorized true when the token is missing, expired or revoked.
 */
class GitHubException(
    message: String,
    val status: Int = 0,
    val rateLimited: Boolean = false,
    val unauthorized: Boolean = false
) : Exception(message)

data class GhUser(val id: Long, val login: String, val name: String, val avatar: String, val scopes: List<String>)
data class GhRepo(
    val id: Long,
    val name: String,
    val fullName: String,
    val owner: String,
    val private: Boolean,
    val fork: Boolean,
    val defaultBranch: String,
    val description: String,
    val updatedAt: String,
    val language: String,
    val stars: Int,
    val openIssues: Int,
    val sizeKb: Long,
    val htmlUrl: String
) {
    val ownerName: Pair<String, String> get() = owner to name
}
data class GhCommit(val sha: String, val message: String, val date: String, val author: String, val avatar: String)
data class GhBranch(val name: String, val sha: String, val protected: Boolean)
data class GhIssue(val number: Int, val title: String, val state: String, val user: String, val comments: Int, val url: String)
data class GhPull(
    val number: Int,
    val title: String,
    val state: String,
    val draft: Boolean,
    val user: String,
    val head: String,
    val base: String,
    val mergeable: Boolean?,
    val additions: Int,
    val deletions: Int,
    val changedFiles: Int,
    val url: String
)
data class GhRun(
    val id: Long,
    val name: String,
    val status: String,
    val conclusion: String,
    val branch: String,
    val createdAt: String,
    val event: String,
    val url: String
)
data class GhRelease(
    val id: Long,
    val tag: String,
    val name: String,
    val draft: Boolean,
    val prerelease: Boolean,
    val publishedAt: String,
    val body: String,
    val htmlUrl: String
)
data class GhCollaborator(val login: String, val permission: String, val avatar: String)
data class GhContent(
    val name: String,
    val path: String,
    val sha: String,
    val type: String,
    val size: Long,
    val downloadUrl: String,
    val changes: Int = 0
)

/**
 * Thin, typed GitHub REST client.
 *
 * Only `https://api.github.com` is used. The token is an explicit parameter of
 * every call, is never cached in a field and never written anywhere.
 */
class GitHubClient(private val baseUrl: String = "https://api.github.com") {

    suspend fun user(token: String): GhUser {
        val obj = json(token, "GET", "/user", null)
        val scopes = scopeHeader.split(',').map { it.trim() }.filter { it.isNotBlank() }
        return GhUser(obj.optLong("id"), obj.optString("login"), obj.optString("name"), obj.optString("avatar_url"), scopes)
    }

    suspend fun repos(token: String, page: Int = 1, perPage: Int = 50): List<GhRepo> =
        array(token, "/user/repos?per_page=$perPage&page=$page&sort=updated").map { it.repo() }

    suspend fun repo(token: String, owner: String, name: String): GhRepo =
        json(token, "GET", "/repos/$owner/$name", null).repo()

    suspend fun branches(token: String, owner: String, name: String): List<GhBranch> =
        array(token, "/repos/$owner/$name/branches?per_page=100").map {
            GhBranch(it.optString("name"), it.optJSONObject("commit")?.optString("sha").orEmpty(), it.optBoolean("protected"))
        }

    suspend fun commits(token: String, owner: String, name: String, ref: String, perPage: Int = 30): List<GhCommit> =
        array(token, "/repos/$owner/$name/commits?sha=${enc(ref)}&per_page=$perPage").map {
            val c = it.optJSONObject("commit") ?: JSONObject()
            GhCommit(
                sha = it.optString("sha"),
                message = c.optString("message").lineSequence().firstOrNull().orEmpty(),
                date = c.optJSONObject("committer")?.optString("date").orEmpty(),
                author = c.optJSONObject("author")?.optString("name").orEmpty(),
                avatar = it.optJSONObject("author")?.optString("avatar_url").orEmpty()
            )
        }

    suspend fun compare(token: String, owner: String, name: String, base: String, head: String): JSONObject =
        json(token, "GET", "/repos/$owner/$name/compare/${enc(base)}...${enc(head)}", null)

    /**
     * Files changed on each side since their common ancestor.
     *
     * `compare(base, head)` only lists the differences between the two tips, so
     * it cannot tell which side changed a file. Conflicts need the merge base:
     * a path touched by both lists is a file both sides edited independently.
     */
    suspend fun conflictingFiles(token: String, owner: String, name: String, base: String, head: String): List<String> {
        if (base == head) return emptyList()
        val comparison = compare(token, owner, name, base, head)
        val mergeBase = comparison.optJSONObject("merge_base_commit")?.optString("sha").orEmpty()
        // Without a merge base there is nothing reliable to compare; report no
        // conflicts rather than guessing and blocking a valid merge.
        if (mergeBase.isBlank()) return emptyList()
        val local = compareFiles(token, owner, name, mergeBase, base).map { it.path }.toSet()
        if (local.isEmpty()) return emptyList()
        val remote = compareFiles(token, owner, name, mergeBase, head).map { it.path }.toSet()
        return local.intersect(remote).sorted()
    }

    suspend fun compareFiles(token: String, owner: String, name: String, base: String, head: String): List<GhContent> =
        compare(token, owner, name, base, head).optJSONArray("files")?.objects().orEmpty().map {
            GhContent(
                name = it.optString("filename").substringAfterLast('/'),
                path = it.optString("filename"),
                sha = it.optString("sha"),
                type = "file",
                size = it.optLong("size"),
                downloadUrl = it.optString("raw_url"),
                changes = it.optInt("changes")
            )
        }

    suspend fun issues(token: String, owner: String, name: String, state: String = "open"): List<GhIssue> =
        array(token, "/repos/$owner/$name/issues?state=$state&per_page=50").mapNotNull { o ->
            if (o.has("pull_request")) null else GhIssue(
                number = o.optInt("number"),
                title = o.optString("title"),
                state = o.optString("state"),
                user = o.optJSONObject("user")?.optString("login").orEmpty(),
                comments = o.optInt("comments"),
                url = o.optString("html_url")
            )
        }

    suspend fun pulls(token: String, owner: String, name: String, state: String = "open"): List<GhPull> =
        array(token, "/repos/$owner/$name/pulls?state=$state&per_page=50").map { it.pull() }

    suspend fun pull(token: String, owner: String, name: String, number: Int): GhPull =
        json(token, "GET", "/repos/$owner/$name/pulls/$number", null).pull()

    suspend fun createPull(
        token: String, owner: String, name: String, title: String, head: String, base: String, body: String, draft: Boolean
    ): GhPull = json(
        token, "POST", "/repos/$owner/$name/pulls",
        JSONObject().put("title", title).put("head", head).put("base", base)
            .put("body", body).put("draft", draft).toString()
    ).pull()

    suspend fun runs(token: String, owner: String, name: String): List<GhRun> =
        json(token, "GET", "/repos/$owner/$name/actions/runs?per_page=20", null)
            .optJSONArray("workflow_runs")?.objects().orEmpty().map {
                GhRun(
                    id = it.optLong("id"),
                    name = it.optString("name"),
                    status = it.optString("status"),
                    conclusion = it.optString("conclusion"),
                    branch = it.optString("head_branch"),
                    createdAt = it.optString("created_at"),
                    event = it.optString("event"),
                    url = it.optString("html_url")
                )
            }

    suspend fun releases(token: String, owner: String, name: String): List<GhRelease> =
        array(token, "/repos/$owner/$name/releases?per_page=30").map { it.release() }

    suspend fun collaborators(token: String, owner: String, name: String): List<GhCollaborator> =
        array(token, "/repos/$owner/$name/collaborators?per_page=100").map {
            GhCollaborator(it.optString("login"), it.optString("role_name", "read"), it.optString("avatar_url"))
        }

    suspend fun topics(token: String, owner: String, name: String): List<String> {
        val names = json(token, "GET", "/repos/$owner/$name/topics", null).optJSONArray("names") ?: return emptyList()
        return (0 until names.length()).map { names.optString(it) }.filter { it.isNotBlank() }
    }

    suspend fun tags(token: String, owner: String, name: String): List<String> =
        array(token, "/repos/$owner/$name/tags?per_page=100").map { it.optString("name") }

    suspend fun contents(token: String, owner: String, name: String, path: String, ref: String): List<GhContent> =
        array(token, "/repos/$owner/$name/contents/${path.split('/').joinToString("/") { enc(it) }}?ref=${enc(ref)}").map {
            GhContent(
                name = it.optString("name"),
                path = it.optString("path"),
                sha = it.optString("sha"),
                type = it.optString("type"),
                size = it.optLong("size"),
                downloadUrl = it.optString("download_url")
            )
        }

    suspend fun createRepo(token: String, name: String, description: String, private: Boolean, autoInit: Boolean): GhRepo =
        json(
            token, "POST", "/user/repos",
            JSONObject().put("name", name).put("description", description)
                .put("private", private).put("auto_init", autoInit).toString()
        ).repo()

    suspend fun renameRepo(token: String, owner: String, name: String, newName: String): GhRepo =
        json(token, "PATCH", "/repos/$owner/$name", JSONObject().put("name", newName).toString()).repo()

    suspend fun forkRepo(token: String, owner: String, name: String): GhRepo =
        json(token, "POST", "/repos/$owner/$name/forks", "{}").repo()

    suspend fun transferRepo(token: String, owner: String, name: String, newOwner: String): GhRepo =
        json(token, "POST", "/repos/$owner/$name/transfer", JSONObject().put("new_owner", newOwner).toString()).repo()

    /** Destructive; callers must show a typed confirmation first. */
    suspend fun deleteRepo(token: String, owner: String, name: String) {
        json(token, "DELETE", "/repos/$owner/$name", null)
    }

    suspend fun createTagRef(token: String, owner: String, name: String, tag: String, sha: String) {
        json(
            token, "POST", "/repos/$owner/$name/git/refs",
            JSONObject().put("ref", "refs/tags/$tag").put("sha", sha).toString()
        )
    }

    /** Creates a draft release by default; publishing is a separate, confirmed step. */
    suspend fun createRelease(
        token: String, owner: String, name: String, tag: String, title: String, body: String, draft: Boolean, prerelease: Boolean
    ): GhRelease = json(
        token, "POST", "/repos/$owner/$name/releases",
        JSONObject().put("tag_name", tag).put("name", title).put("body", body)
            .put("draft", draft).put("prerelease", prerelease).toString()
    ).release()

    suspend fun deleteBranch(token: String, owner: String, name: String, branch: String) {
        json(token, "DELETE", "/repos/$owner/$name/git/refs/heads/${branch.split('/').joinToString("/") { enc(it) }}", null)
    }

    suspend fun mergeBranch(token: String, owner: String, name: String, base: String, head: String): String =
        json(
            token, "POST", "/repos/$owner/$name/merges",
            JSONObject().put("base", base).put("head", head)
                .put("commit_message", "Merge $head into $base from Y-Dimensions").toString()
        ).optString("sha")

    private suspend fun json(token: String, method: String, path: String, body: String?): JSONObject =
        withContext(Dispatchers.IO) {
            val text = request(token, method, path, body)
            if (text.isBlank()) JSONObject() else runCatching { JSONObject(text) }
                .getOrElse { throw GitHubException("Unexpected GitHub response", 0) }
        }

    private suspend fun array(token: String, path: String): List<JSONObject> = withContext(Dispatchers.IO) {
        val text = request(token, "GET", path, null)
        runCatching { JSONArray(text) }.getOrElse { throw GitHubException("Unexpected GitHub response", 0) }.objects()
    }

    private fun request(token: String, method: String, path: String, body: String?): String {
        val connection = URL(baseUrl + path).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = 15_000
            connection.readTimeout = 40_000
            connection.instanceFollowRedirects = true
            connection.setRequestProperty("Accept", "application/vnd.github+json")
            connection.setRequestProperty("User-Agent", "Y-Dimensions")
            connection.setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
            if (token.isNotBlank()) connection.setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json")
                connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val code = connection.responseCode
            scopeHeader = connection.headerFields["X-OAuth-Scopes"]?.joinToString(",").orEmpty()
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (code !in 200..299) {
                val message = runCatching { JSONObject(text).optString("message") }.getOrNull().orEmpty()
                // 403 is overloaded: GitHub also uses it for exhausted quotas.
                val limited = code == 429 ||
                    (code == 403 && (connection.getHeaderField("X-RateLimit-Remaining") == "0" ||
                        message.contains("rate limit", ignoreCase = true)))
                val unauthorized = code == 401 ||
                    (code == 403 && message.contains("Bad credentials", ignoreCase = true))
                throw GitHubException(
                    "HTTP $code ${message.ifBlank { "GitHub error" }}",
                    code,
                    rateLimited = limited,
                    unauthorized = unauthorized
                )
            }
            return text
        } catch (io: java.io.IOException) {
            throw GitHubException(io.message ?: "Network error", 0)
        } finally {
            connection.disconnect()
        }
    }

    @Volatile
    private var scopeHeader: String = ""

    private fun JSONObject.repo(): GhRepo = GhRepo(
        id = optLong("id"),
        name = optString("name"),
        fullName = optString("full_name"),
        owner = optJSONObject("owner")?.optString("login").orEmpty(),
        private = optBoolean("private"),
        fork = optBoolean("fork"),
        defaultBranch = optString("default_branch", "main"),
        description = optString("description"),
        updatedAt = optString("updated_at"),
        language = optString("language"),
        stars = optInt("stargazers_count"),
        openIssues = optInt("open_issues_count"),
        sizeKb = optLong("size"),
        htmlUrl = optString("html_url")
    )

    private fun JSONObject.pull(): GhPull = GhPull(
        number = optInt("number"),
        title = optString("title"),
        state = optString("state"),
        draft = optBoolean("draft"),
        user = optJSONObject("user")?.optString("login").orEmpty(),
        head = optJSONObject("head")?.optString("label").orEmpty(),
        base = optJSONObject("base")?.optString("label").orEmpty(),
        mergeable = if (has("mergeable") && !isNull("mergeable")) optBoolean("mergeable") else null,
        additions = optInt("additions"),
        deletions = optInt("deletions"),
        changedFiles = optInt("changed_files"),
        url = optString("html_url")
    )

    private fun JSONObject.release(): GhRelease = GhRelease(
        id = optLong("id"),
        tag = optString("tag_name"),
        name = optString("name"),
        draft = optBoolean("draft"),
        prerelease = optBoolean("prerelease"),
        publishedAt = optString("published_at"),
        body = optString("body"),
        htmlUrl = optString("html_url")
    )

    private fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull { optJSONObject(it) }

    private fun enc(value: String): String = URLEncoder.encode(value, "UTF-8").replace("+", "%20")
}

/** Extracts host/owner/name from a GitHub repository URL (https, ssh or scp form). */
fun parseGitUrl(url: String): Triple<String, String, String>? {
    val clean = url.trim().removeSuffix(".git")
    val host = when {
        clean.contains("://") -> clean.substringAfter("://").substringBefore('/').substringAfter('@')
        clean.startsWith("git@") -> clean.removePrefix("git@").substringBefore(':')
        else -> ""
    }.ifBlank { "github.com" }
    val path = when {
        clean.startsWith("git@") -> clean.substringAfter(':')
        clean.contains("://") -> clean.substringAfter("://").substringAfter('/', "")
        else -> ""
    }.trim('/')
    val parts = path.split('/').filter { it.isNotBlank() }
    if (parts.size < 2) return null
    return Triple(host, parts[0], parts[1])
}
