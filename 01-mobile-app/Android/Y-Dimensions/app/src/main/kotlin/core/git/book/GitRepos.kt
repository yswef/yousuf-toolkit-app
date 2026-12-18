// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import core.git.engine.GitRepoRef
import org.json.JSONArray
import org.json.JSONObject

/**
 * The list of repositories linked to the Git book.
 *
 * "Remove from list" drops the link only; it never deletes files on disk. A
 * separate explicit action (in Local Repositories) can delete a cloned folder
 * after confirmation.
 */
class GitRepos(private val store: RepoPersistence) {

    private val repos = ArrayList<GitRepoRef>()
    private var loaded = false

    /**
     * Bumped on every write so Compose screens can key their state on it and
     * recompose after add/remove (the catalogue is not a snapshot list).
     */
    var revision: Int = 0
        private set

    fun all(): List<GitRepoRef> {
        ensureLoaded()
        return repos.sortedByDescending { it.lastOpenedAt }
    }

    fun byId(id: String): GitRepoRef? {
        ensureLoaded()
        return repos.firstOrNull { it.id == id }
    }

    fun add(repo: GitRepoRef): GitRepoRef {
        ensureLoaded()
        repos.removeAll { it.id == repo.id }
        repos.add(repo)
        save()
        revision++
        return repo
    }

    fun update(repo: GitRepoRef) {
        ensureLoaded()
        val index = repos.indexOfFirst { it.id == repo.id }
        if (index >= 0) repos[index] = repo else repos.add(repo)
        save()
        revision++
    }

    fun touch(id: String) {
        ensureLoaded()
        val index = repos.indexOfFirst { it.id == id }
        if (index >= 0) {
            repos[index] = repos[index].copy(lastOpenedAt = System.currentTimeMillis())
            save()
            revision++
        }
    }

    /** Removes the entry from the book list. Never touches the repository folder. */
    fun removeFromList(id: String) {
        ensureLoaded()
        repos.removeAll { it.id == id }
        save()
        revision++
    }

    fun idForPath(path: String): String = "local:" + path.trimEnd('/')

    fun idForRemote(url: String): String = "remote:" + url.trim().removeSuffix("/")

    private fun ensureLoaded() {
        if (loaded) return
        loaded = true
        val text = store.read(FILE) ?: return
        runCatching {
            val root = JSONObject(text)
            val arr = root.optJSONArray("repos") ?: return
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                repos.add(
                    GitRepoRef(
                        id = o.optString("id"),
                        name = o.optString("name"),
                        path = o.optStringOrNull("path"),
                        remoteUrl = o.optString("remoteUrl"),
                        defaultBranch = o.optString("defaultBranch", "main"),
                        accountId = if (o.has("accountId") && !o.isNull("accountId")) o.optLong("accountId") else null,
                        addedAt = o.optLong("addedAt"),
                        lastOpenedAt = o.optLong("lastOpenedAt")
                    )
                )
            }
        }
    }

    private fun save() {
        val arr = JSONArray()
        repos.forEach { r ->
            arr.put(
                JSONObject()
                    .put("id", r.id)
                    .put("name", r.name)
                    .put("path", r.path ?: JSONObject.NULL)
                    .put("remoteUrl", r.remoteUrl)
                    .put("defaultBranch", r.defaultBranch)
                    .put("accountId", r.accountId ?: JSONObject.NULL)
                    .put("addedAt", r.addedAt)
                    .put("lastOpenedAt", r.lastOpenedAt)
            )
        }
        store.write(FILE, JSONObject().put("repos", arr).toString())
    }

    companion object {
        const val FILE = "git_repos.json"
    }
}
