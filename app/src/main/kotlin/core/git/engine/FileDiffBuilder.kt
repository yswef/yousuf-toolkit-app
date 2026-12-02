// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/**
 * Builds a unified diff from two texts without a Git engine.
 *
 * Used by:
 *  - snapshot repositories (read-only copies) to show what a package would
 *    change before applying it;
 *  - unit tests that verify the diff viewer;
 *  - the Changes page preview for snapshots that are not Git repositories.
 *
 * Above [MAX_LINES] lines per side it falls back to a whole-file replacement so
 * memory and CPU stay predictable on phones.
 */
object FileDiffBuilder {

    const val MAX_LINES = 4_000
    const val CONTEXT = 3

    fun diff(path: String, before: String?, after: String?, side: DiffSide = DiffSide.WORKTREE): FileDiff {
        if (before == after) return FileDiff(path, side, emptyList())
        val a = (before ?: "").lines()
        val b = (after ?: "").lines()
        if (a.size > MAX_LINES || b.size > MAX_LINES) return wholeFile(path, side, before, after)

        // LCS lengths. Only three rows are needed because we reconstruct the
        // script with a second forward pass.
        val n = a.size
        val m = b.size
        val dp = Array(n + 1) { IntArray(m + 1) }
        for (i in n - 1 downTo 0) {
            for (j in m - 1 downTo 0) {
                dp[i][j] = if (a[i] == b[j]) dp[i + 1][j + 1] + 1 else maxOf(dp[i + 1][j], dp[i][j + 1])
            }
        }

        data class Op(val kind: Char, val oldIndex: Int, val newIndex: Int, val text: String)
        val ops = ArrayList<Op>()
        var i = 0
        var j = 0
        while (i < n && j < m) {
            when {
                a[i] == b[j] -> {
                    ops.add(Op(' ', i, j, a[i])); i++; j++
                }
                dp[i + 1][j] >= dp[i][j + 1] -> {
                    ops.add(Op('-', i, -1, a[i])); i++
                }
                else -> {
                    ops.add(Op('+', -1, j, b[j])); j++
                }
            }
        }
        while (i < n) { ops.add(Op('-', i, -1, a[i])); i++ }
        while (j < m) { ops.add(Op('+', -1, j, b[j])); j++ }

        // Group changes into hunks with context.
        val changed = ops.indices.filter { ops[it].kind != ' ' }
        if (changed.isEmpty()) return FileDiff(path, side, emptyList())
        val ranges = ArrayList<IntRange>()
        var start = (changed.first() - CONTEXT).coerceAtLeast(0)
        var end = (changed.first() + CONTEXT).coerceAtMost(ops.lastIndex)
        changed.drop(1).forEach { index ->
            if (index - CONTEXT <= end + 1) {
                end = (index + CONTEXT).coerceAtMost(ops.lastIndex)
            } else {
                ranges.add(start..end)
                start = (index - CONTEXT).coerceAtLeast(0)
                end = (index + CONTEXT).coerceAtMost(ops.lastIndex)
            }
        }
        ranges.add(start..end)

        // Walk all ops to derive the true start line of each hunk so the viewer
        // shows the same numbers `git diff` would print.
        val hunkStart = HashMap<Int, Pair<Int, Int>>() // range.first -> oldStart/newStart
        var oldLine = 1
        var newLine = 1
        var rangeIndex = 0
        ops.forEachIndexed { index, op ->
            if (rangeIndex < ranges.size && index == ranges[rangeIndex].first) {
                hunkStart[index] = oldLine to newLine
            }
            if (rangeIndex < ranges.size && index == ranges[rangeIndex].last) rangeIndex++
            if (op.kind != '+') oldLine++
            if (op.kind != '-') newLine++
        }
        val hunks = ranges.map { range ->
            val (oldStart, newStart) = hunkStart[range.first] ?: (1 to 1)
            var oldCount = 0
            var newCount = 0
            val lines = ArrayList<DiffLine>()
            range.forEach { index ->
                val op = ops[index]
                when (op.kind) {
                    ' ' -> {
                        oldCount++; newCount++
                        lines.add(DiffLine(DiffLine.Kind.CONTEXT, op.text))
                    }
                    '-' -> {
                        oldCount++
                        lines.add(DiffLine(DiffLine.Kind.REMOVED, op.text))
                    }
                    else -> {
                        newCount++
                        lines.add(DiffLine(DiffLine.Kind.ADDED, op.text))
                    }
                }
            }
            DiffHunk(oldStart, oldCount, newStart, newCount, lines)
        }
        return FileDiff(path, side, hunks)
    }

    private fun wholeFile(path: String, side: DiffSide, before: String?, after: String?): FileDiff {
        val old = before?.lines().orEmpty()
        val new = after?.lines().orEmpty()
        return FileDiff(
            path = path,
            side = side,
            hunks = listOf(
                DiffHunk(
                    oldStart = 1,
                    oldCount = old.size,
                    newStart = 1,
                    newCount = new.size,
                    lines = old.map { DiffLine(DiffLine.Kind.REMOVED, it) } + new.map { DiffLine(DiffLine.Kind.ADDED, it) }
                )
            ),
            truncated = old.size + new.size > 2_000
        )
    }
}
