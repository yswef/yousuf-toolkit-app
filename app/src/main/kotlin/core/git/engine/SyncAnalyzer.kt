// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/** Turns ahead/behind counters into one of the five user-facing sync states. */
object SyncAnalyzer {

    fun classify(ahead: Int, behind: Int, upstream: String?): SyncStatus =
        classify(ahead, behind, upstream, conflictedFiles = 0)

    /**
     * @param conflictedFiles number of files reported as conflicting by the branch
     *   comparison. Any conflict wins over the pure ahead/behind verdict.
     */
    fun classify(ahead: Int, behind: Int, upstream: String?, conflictedFiles: Int): SyncStatus {
        val state = when {
            upstream.isNullOrBlank() -> SyncState.UNKNOWN
            conflictedFiles > 0 -> SyncState.CONFLICTED
            ahead > 0 && behind > 0 -> SyncState.DIVERGED
            ahead > 0 -> SyncState.AHEAD
            behind > 0 -> SyncState.BEHIND
            else -> SyncState.CLEAN
        }
        val message = if (state == SyncState.CONFLICTED) {
            "$conflictedFiles file(s) changed on both sides; resolve before merging"
        } else {
            null
        }
        return SyncStatus(state, ahead, behind, upstream, message)
    }

    /** A merge preview derived from a branch comparison. Never destructive. */
    fun describeComparison(base: String, head: String, diff: SyncStatus): String = when {
        diff.ahead == 0 && diff.behind == 0 -> "$base and $head are identical"
        diff.behind == 0 -> "$base is ${diff.ahead} commit(s) ahead of $head"
        diff.ahead == 0 -> "$base is ${diff.behind} commit(s) behind $head"
        diff.state == SyncState.CONFLICTED ->
            "$base and $head conflict in files changed on both sides"
        else -> "$base and $head have diverged (${diff.ahead} ahead, ${diff.behind} behind)"
    }
}
