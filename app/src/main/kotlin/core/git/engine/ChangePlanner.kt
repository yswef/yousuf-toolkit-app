// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/** One commit that the planner proposes to create. */
data class PlannedCommit(
    val message: String,
    val paths: List<String>
) {
    val empty: Boolean get() = paths.isEmpty() || message.isBlank()
}

/**
 * Pure planning logic for imports, per-file commits and grouped commits.
 *
 * Safety rules encoded here (and unit tested):
 *  - a file that did not change on disk never gets a commit;
 *  - a commit never includes a path that is not part of its group;
 *  - an empty plan never produces a commit.
 */
object ChangePlanner {

    /** Default conventional message for a single file. */
    fun suggestMessage(path: String, verb: String): String {
        val clean = path.replace('\\', '/').substringAfterLast('/')
        return "$verb: update $clean"
    }

    fun commitPerFile(files: List<ChangedFile>, verb: String = "chore"): List<PlannedCommit> =
        files.filter { it.stage != FileStage.CONFLICTED }
            .distinctBy { it.displayPath }
            .map { PlannedCommit(suggestMessage(it.displayPath, verb), listOf(it.displayPath)) }
            .filterNot { it.empty }

    fun grouped(files: List<ChangedFile>, message: String): List<PlannedCommit> {
        val paths = files.map { it.displayPath }.distinct()
        if (paths.isEmpty() || message.isBlank()) return emptyList()
        return listOf(PlannedCommit(message, paths))
    }

    /**
     * Decides whether a planned commit should run.
     * [changedOnDisk] is the authoritative answer from the backend.
     */
    fun shouldRun(plan: PlannedCommit, changedOnDisk: Set<String>): Boolean {
        if (plan.empty) return false
        return plan.paths.any { it in changedOnDisk }
    }
}
