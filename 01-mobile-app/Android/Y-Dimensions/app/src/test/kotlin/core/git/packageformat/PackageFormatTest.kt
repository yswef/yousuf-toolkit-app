// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.packageformat

import core.git.engine.ArchivePaths
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class PackageFormatTest {

    @Test
    fun lightManifestExcludesImagesAndSensitiveFiles() {
        val repo = tempRepo()
        try {
            File(repo, "README.md").writeText("# readme\n")
            File(repo, "logo.png").writeBytes(byteArrayOf(1, 2, 3))
            File(repo, "clip.mp4").writeBytes(ByteArray(64))
            File(repo, ".env").writeText("SECRET=1\n")
            File(repo, "config.php").writeText("<?php\n")
            File(repo, "res/mipmap").mkdirs()
            File(repo, "res/mipmap/ic_launcher.png").writeBytes(byteArrayOf(9, 9))
            File(repo, "build").mkdirs()
            File(repo, "build/junk.kt").writeText("junk")

            val out = File(repo.parentFile, "light.rmpatch")
            val result = PackageBuilder().build(repo, out, "demo", withImages = false)

            val paths = result.manifest.entries.map { it.path }
            assertTrue(paths.any { it == "README.md" })
            assertTrue(paths.any { it == "res/mipmap/ic_launcher.png" })
            assertFalse(paths.any { it == "logo.png" || it == "clip.mp4" })
            assertTrue(paths.any { it == "logo.png" + PackageFormat.PLACEHOLDER_SUFFIX })
            assertFalse(paths.any { it == ".env" || it == "config.php" })
            assertFalse(paths.any { it.startsWith("build/") })
            assertFalse(result.manifest.withImages)
            assertTrue(out.isFile)
        } finally {
            repo.parentFile?.deleteRecursively()
        }
    }

    @Test
    fun withImagesPackageStoresRealImages() {
        val repo = tempRepo()
        try {
            File(repo, "logo.png").writeBytes(byteArrayOf(1, 2, 3))
            val out = File(repo.parentFile, "images.rmpatch")
            val result = PackageBuilder().build(repo, out, "demo", withImages = true)
            assertTrue(result.manifest.entries.any { it.path == "logo.png" })
            assertTrue(result.manifest.withImages)
        } finally {
            repo.parentFile?.deleteRecursively()
        }
    }

    @Test
    fun manifestRoundTripsAndChecksumsMatch() {
        val manifest = PackageFormat.buildManifest(
            packageId = "p1",
            repoName = "demo",
            withImages = false,
            entries = listOf("a.kt" to PackageEntry.Action.ADD, "b.png" to PackageEntry.Action.PLACEHOLDER),
            excluded = listOf(ExcludedItem(".env", "sensitive")),
            sizeOf = { 10L },
            groupBy = "folder"
        )
        val parsed = PackageFormat.parseManifest(PackageFormat.manifestJson(manifest))
        assertEquals(manifest.entries.size, parsed.entries.size)
        assertEquals("chore: placeholder for b.png", parsed.entries[1].commitMessage)
        val sums = PackageFormat.checksumsText(parsed.entries.map { it.copy(sha256 = "a".repeat(64)) })
        assertTrue(sums.contains("a".repeat(64) + "  a.kt"))
        assertEquals(1, PackageFormat.parseChecksums(sums).keys.count { it != "b.png" })
    }

    @Test
    fun verifyRejectsHashMismatchAndPlaceholdersAreSkipped() {
        val staged = java.nio.file.Files.createTempDirectory("stage").toFile()
        try {
            val dir = File(staged, "files")
            dir.mkdirs()
            File(dir, "ok.txt").writeText("hello")
            File(dir, "bad.txt").writeText("tampered")
            File(dir, "photo.png").writeBytes(byteArrayOf(1))
            File(dir, "photo.png.placeholder.txt").writeText("# placeholder")
            val manifest = PackageManifest(
                format = PackageFormat.FORMAT, version = 1, packageId = "p", createdAt = "",
                tool = "t", withImages = false, repoName = "demo",
                entries = listOf(
                    PackageEntry("ok.txt", PackageEntry.Action.ADD, 5, PackageFormat.sha256("hello".toByteArray()), PackageEntry.Kind.TEXT, "add"),
                    PackageEntry("bad.txt", PackageEntry.Action.MODIFY, 8, "0".repeat(64), PackageEntry.Kind.TEXT, "fix"),
                    PackageEntry("photo.png.placeholder.txt", PackageEntry.Action.PLACEHOLDER, 12, PackageFormat.sha256("# placeholder".toByteArray()), PackageEntry.Kind.IMAGE, "chore")
                ),
                excluded = emptyList(), checksumsFile = PackageFormat.CHECKSUMS, baseCommit = null, groupBy = "folder"
            )
            val report = PackageFormat.verify(manifest, emptyMap(), staged, null)
            assertEquals(1, report.additions.size)
            assertEquals(1, report.checks.count { it.state == EntryCheck.State.HASH_MISMATCH })
            assertEquals(1, report.placeholders.size)
            assertFalse(report.valid)
        } finally {
            staged.deleteRecursively()
        }
    }

    @Test
    fun applyNeverDeletesOrOverwritesPlaceholders() {
        val staged = java.nio.file.Files.createTempDirectory("apply").toFile()
        val target = java.nio.file.Files.createTempDirectory("target").toFile()
        try {
            val dir = File(staged, "files").apply { mkdirs() }
            File(dir, "new.txt").writeText("new content")
            File(dir, "photo.png.placeholder.txt").writeText("# placeholder")
            val targetFile = File(target, "photo.png")
            targetFile.writeBytes(byteArrayOf(7, 7, 7))
            val manifest = PackageManifest(
                format = PackageFormat.FORMAT, version = 1, packageId = "p", createdAt = "", tool = "t",
                withImages = false, repoName = "demo",
                entries = listOf(
                    PackageEntry("new.txt", PackageEntry.Action.ADD, 11, PackageFormat.sha256("new content".toByteArray()), PackageEntry.Kind.TEXT, "feat"),
                    PackageEntry("photo.png.placeholder.txt", PackageEntry.Action.PLACEHOLDER, 13, "", PackageEntry.Kind.IMAGE, "chore"),
                    PackageEntry("gone.txt", PackageEntry.Action.DELETE, 0, "", PackageEntry.Kind.TEXT, "chore")
                ),
                excluded = emptyList(), checksumsFile = PackageFormat.CHECKSUMS, baseCommit = null, groupBy = "folder"
            )
            val report = PackageFormat.verify(manifest, emptyMap(), staged, target)
            val applied = PackageFormat.apply(staged, report, target)
            assertEquals(listOf("new.txt"), applied.map { it.path })
            assertEquals("new content", File(target, "new.txt").readText())
            assertEquals(3, targetFile.readBytes().size)
            assertFalse(File(target, "photo.png.placeholder.txt").exists())
        } finally {
            staged.deleteRecursively()
            target.deleteRecursively()
        }
    }

    @Test
    fun readerRejectsZipSlip() {
        val zip = File.createTempFile("evil", ".rmpatch")
        try {
            ZipOutputStream(zip.outputStream()).use { out ->
                out.putNextEntry(ZipEntry("../../../evil.txt"))
                out.write("x".toByteArray())
                out.closeEntry()
                out.putNextEntry(ZipEntry(PackageFormat.MANIFEST))
                out.write(
                    JSONObject()
                        .put("format", PackageFormat.FORMAT).put("version", 1)
                        .put("packageId", "evil").put("repoName", "demo")
                        .put("checksumsFile", PackageFormat.CHECKSUMS)
                        .put("entries", org.json.JSONArray()).toString().toByteArray()
                )
                out.closeEntry()
                out.putNextEntry(ZipEntry(PackageFormat.CHECKSUMS))
                out.write("".toByteArray())
                out.closeEntry()
            }
            val report = PackageReader.inspect(zip, null)
            assertTrue(report.manifest != null)
            // Parsing must not crash on the hostile entry; the payload is simply
            // dropped and never written outside the staging folder.
            assertTrue(report.valid)
            assertNull(ArchivePaths.safeRelativePath("../../../evil.txt"))
            val staged = PackageReader.stage(zip, null)
            try {
                assertFalse(File(File(staged.dir, PackageFormat.PAYLOAD), "evil.txt").exists())
                assertFalse(File(staged.dir.parentFile, "evil.txt").exists())
            } finally {
                staged.dir.deleteRecursively()
            }
        } finally {
            zip.delete()
        }
    }

    @Test
    fun relocatedRepositoryPathsKeepTheirSemanticPackageGroups() {
        assertEquals("server", PackageFormat.groupOf("02-application-control-panel/Y-Dimensions/public/panel/index.php"))
        assertEquals("docs", PackageFormat.groupOf("05-websites-and-documentation/docs/dev/README.md"))
        assertEquals("ci", PackageFormat.groupOf("07-development-tools/ci/test-signing.p12"))
        assertEquals("server", PackageFormat.groupOf("server/public/index.php"))
        assertEquals("docs", PackageFormat.groupOf("docs/README.md"))
    }

    @Test
    fun sensitiveFileNamesAreRecognised() {
        assertTrue(PackageFormat.isSensitive(".env"))
        assertTrue(PackageFormat.isSensitive("02-application-control-panel/Y-Dimensions/config/config.php"))
        assertTrue(PackageFormat.isSensitive("07-development-tools/ci/keys/release.jks"))
        assertFalse(PackageFormat.isSensitive("README.md"))
    }

    private fun tempRepo(): File {
        val base = java.nio.file.Files.createTempDirectory("pkg").toFile()
        val repo = File(base, "repo").apply { mkdirs() }
        return repo
    }
}
