// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class DiffParserTest {

    private val diff = """
        diff --git a/src/Main.kt b/src/Main.kt
        index 1111111..2222222 100644
        --- a/src/Main.kt
        +++ b/src/Main.kt
        @@ -1,4 +1,5 @@
         fun main() {
        -    println("old")
        +    println("new")
        +    println("extra")
         }
        @@ -20,3 +21,2 @@ class X
         val a = 1
        -val b = 2
    """.trimIndent()

    @Test
    fun parsesHunksAndCountsLines() {
        val parsed = UnifiedDiffParser.parse(diff, "src/Main.kt", DiffSide.WORKTREE)
        assertEquals(2, parsed.hunks.size)
        assertEquals(2, parsed.additions)
        assertEquals(2, parsed.deletions)
        assertEquals(1, parsed.hunks[0].oldStart)
        assertEquals(1, parsed.hunks[0].newStart)
        assertEquals(4, parsed.hunks[0].oldCount)
        assertEquals(5, parsed.hunks[0].newCount)
        assertEquals(20, parsed.hunks[1].oldStart)
        assertEquals(21, parsed.hunks[1].newStart)
        assertFalse(parsed.binary)
        assertFalse(parsed.empty)
    }

    @Test
    fun detectsBinaryAndEmptyDiffs() {
        assertTrue(UnifiedDiffParser.parse("Binary files a/x.png and b/x.png differ", "x.png", DiffSide.STAGED).binary)
        assertTrue(UnifiedDiffParser.parse("", "x.txt", DiffSide.HEAD).empty)
    }

    @Test
    fun tracksRenamedOldPath() {
        val rename = """
            diff --git a/old.txt b/new.txt
            similarity index 100%
            rename from old.txt
            rename to new.txt
            --- a/old.txt
            +++ b/new.txt
        """.trimIndent()
        assertEquals("old.txt", UnifiedDiffParser.parse(rename, "new.txt", DiffSide.STAGED).oldPath)
    }
}

class ArchivePathsTest {

    @Test
    fun rejectsZipSlipAndAbsolutePaths() {
        assertNull(ArchivePaths.safeRelativePath("../etc/passwd"))
        assertNull(ArchivePaths.safeRelativePath("a/../../b"))
        assertNull(ArchivePaths.safeRelativePath("/etc/passwd"))
        assertNull(ArchivePaths.safeRelativePath("C:/Windows/system32"))
        assertNull(ArchivePaths.safeRelativePath("a\\b"))
        assertNull(ArchivePaths.safeRelativePath(""))
        assertNull(ArchivePaths.safeRelativePath("dir//file"))
        assertEquals("src/Main.kt", ArchivePaths.safeRelativePath("src/Main.kt"))
    }

    @Test
    fun flagsSensitiveFiles() {
        assertTrue(ArchivePaths.isSensitive(".env"))
        assertTrue(ArchivePaths.isSensitive("config/.env.local"))
        assertTrue(ArchivePaths.isSensitive("07-development-tools/ci/test-signing.p12"))
        assertTrue(ArchivePaths.isSensitive("02-application-control-panel/Y-Dimensions/config/config.php"))
        assertTrue(ArchivePaths.isSensitive("keys/id_rsa"))
        assertTrue(ArchivePaths.isSensitive(".git/config"))
        assertFalse(ArchivePaths.isSensitive("README.md"))
    }

    @Test
    fun resolveInsideBlocksEscapes() {
        val root = java.nio.file.Files.createTempDirectory("repo").toFile()
        try {
            val ok = resolveInside(root, "src/Main.kt")
            assertTrue(ok.path.startsWith(root.path))
            val escaped = runCatching { resolveInside(root, "../outside.txt") }
            assertTrue(escaped.isFailure)
        } finally {
            root.deleteRecursively()
        }
    }
}
