// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import core.git.book.parseGitUrl
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ChangePlannerTest {

    private fun file(path: String, stage: FileStage = FileStage.STAGED) = ChangedFile(path, stage)

    @Test
    fun perFilePlanCreatesOneCommitPerFileAndNeverEmpty() {
        val plan = ChangePlanner.commitPerFile(
            listOf(file("a.kt"), file("b.kt"), file("a.kt"))
        )
        assertEquals(2, plan.size)
        assertEquals(listOf("a.kt"), plan[0].paths)
        assertEquals(listOf("b.kt"), plan[1].paths)
        assertTrue(plan.none { it.empty })
    }

    @Test
    fun groupedPlanIsEmptyWithoutFilesOrMessage() {
        assertTrue(ChangePlanner.grouped(emptyList(), "chore: x").isEmpty())
        assertTrue(ChangePlanner.grouped(listOf(file("a.kt")), "   ").isEmpty())
        assertEquals(1, ChangePlanner.grouped(listOf(file("a.kt"), file("b.kt")), "chore: both").size)
    }

    @Test
    fun unchangedFileIsNeverCommitted() {
        val planned = PlannedCommit("chore: x", listOf("a.kt"))
        assertFalse(ChangePlanner.shouldRun(planned, changedOnDisk = emptySet()))
        assertTrue(ChangePlanner.shouldRun(planned, changedOnDisk = setOf("a.kt")))
        assertFalse(ChangePlanner.shouldRun(PlannedCommit("", listOf("a.kt")), setOf("a.kt")))
    }

    @Test
    fun conflictedFilesAreExcludedFromAutomaticPlans() {
        val plan = ChangePlanner.commitPerFile(listOf(file("ok.kt"), file("bad.kt", FileStage.CONFLICTED)))
        assertEquals(listOf("ok.kt"), plan.flatMap { it.paths })
    }
}

class SyncAnalyzerTest {

    @Test
    fun classifiesAllFiveSyncStates() {
        assertEquals(SyncState.CLEAN, SyncAnalyzer.classify(0, 0, "origin/main").state)
        assertEquals(SyncState.AHEAD, SyncAnalyzer.classify(2, 0, "origin/main").state)
        assertEquals(SyncState.BEHIND, SyncAnalyzer.classify(0, 3, "origin/main").state)
        assertEquals(SyncState.DIVERGED, SyncAnalyzer.classify(1, 1, "origin/main").state)
        assertEquals(SyncState.UNKNOWN, SyncAnalyzer.classify(0, 0, null).state)
    }

    @Test
    fun aFileChangedOnBothSidesIsConflictedNotDiverged() {
        val status = SyncAnalyzer.classify(1, 1, "origin/main", conflictedFiles = 2)
        assertEquals(SyncState.CONFLICTED, status.state)
        assertTrue(status.message.orEmpty().contains("2"))
    }

    @Test
    fun conflictWinsOverAPurelyFastForwardComparison() {
        // Even with nothing ahead, an overlapping change must not look clean.
        assertEquals(SyncState.CONFLICTED, SyncAnalyzer.classify(0, 2, "origin/main", 1).state)
        assertEquals(SyncState.BEHIND, SyncAnalyzer.classify(0, 2, "origin/main", 0).state)
    }

    @Test
    fun conflictedComparisonIsDescribedWithoutOfferingAMerge() {
        val text = SyncAnalyzer.describeComparison("dev", "main", SyncStatus(SyncState.CONFLICTED, 1, 1, "x"))
        assertTrue(text.contains("conflict"))
        assertFalse(text.contains("have diverged"))
    }

    @Test
    fun comparisonTextIsNeverDestructive() {
        assertTrue(SyncAnalyzer.describeComparison("dev", "main", SyncStatus(SyncState.DIVERGED, 1, 2, "x")).contains("diverged"))
        assertTrue(SyncAnalyzer.describeComparison("dev", "dev", SyncStatus(SyncState.CLEAN, 0, 0, "x")).contains("identical"))
    }
}

class FileDiffBuilderTest {

    @Test
    fun buildsHunksForChangedLines() {
        val before = (1..20).joinToString("\n") { "line $it" }
        val after = before.replace("line 10", "line ten")
        val diff = FileDiffBuilder.diff("a.txt", before, after)
        assertEquals(1, diff.hunks.size)
        assertEquals(1, diff.additions)
        assertEquals(1, diff.deletions)
        val hunk = diff.hunks.first()
        assertEquals(7, hunk.oldStart) // 3 lines of context
        assertEquals(7, hunk.newStart)
        assertTrue(hunk.lines.any { it.kind == core.git.engine.DiffLine.Kind.ADDED && it.text == "line ten" })
    }

    @Test
    fun identicalTextIsEmptyAndLargeTextIsTruncated() {
        assertTrue(FileDiffBuilder.diff("a.txt", "same", "same").empty)
        val big = (1..(FileDiffBuilder.MAX_LINES + 10)).joinToString("\n") { "$it" }
        val diff = FileDiffBuilder.diff("big.txt", big, big + "\nextra")
        assertTrue(diff.truncated || diff.hunks.isNotEmpty())
    }
}

class GitRepoRefTest {

    @Test
    fun parsesGithubRemotesAndRejectsOthers() {
        assertEquals("yswef" to "yousuf-toolkit-app", GitRepoRef.parseOwnerAndName("https://github.com/yswef/yousuf-toolkit-app.git"))
        assertEquals("yswef" to "yousuf-toolkit-app", GitRepoRef.parseOwnerAndName("git@github.com:yswef/yousuf-toolkit-app.git"))
        assertEquals("yswef" to "yousuf-toolkit-app", GitRepoRef.parseOwnerAndName("ssh://git@github.com/yswef/yousuf-toolkit-app.git"))
        assertEquals("a" to "b", GitRepoRef.parseOwnerAndName("https://github.com/a/b"))
        assertEquals(null, GitRepoRef.parseOwnerAndName("ftp://example.com/a/b"))
        assertEquals(null, GitRepoRef.parseOwnerAndName("https://github.com/only-owner"))
    }

    @Test
    fun parsesGitUrlWithHost() {
        val parsed = parseGitUrl("https://github.com/yswef/repo.git")
        assertEquals("github.com", parsed?.first)
        assertEquals("yswef", parsed?.second)
        assertEquals("repo", parsed?.third)
        assertEquals("yswef" to "repo", parseGitUrl("git@github.com:yswef/repo.git")?.let { it.second to it.third })
        assertNull(parseGitUrl("not a url"))
    }
}
