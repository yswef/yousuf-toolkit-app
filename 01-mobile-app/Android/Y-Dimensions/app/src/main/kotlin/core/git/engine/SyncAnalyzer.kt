// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/** Turns ahead/behind counters into one of the four user-facing sync states. */
object SyncAnalyzer {

    fun classify(ahead: Int, behind: Int, upstream: String?): SyncStatus {
        val state = when {
            upstream.isNullOrBlank() -> SyncState.UNKNOWN
            ahead > 0 && behind > 0 -> SyncState.DIVERGED
            ahead > 0 -> SyncState.AHEAD
            behind > 0 -> SyncState.BEHIND
            else -> SyncState.CLEAN
        }
        return SyncStatus(state, ahead, behind, upstream)
    }

    /** A merge preview derived from a branch comparison. Never destructive. */
    fun describeComparison(base: String, head: String, diff: SyncStatus): String = when {
        diff.ahead == 0 && diff.behind == 0 -> "$base and $head are identical"
        diff.behind == 0 -> "$base is ${diff.ahead} commit(s) ahead of $head"
        diff.ahead == 0 -> "$base is ${diff.behind} commit(s) behind $head"
        else -> "$base and $head have diverged (${diff.ahead} ahead, ${diff.behind} behind)"
    }
}
