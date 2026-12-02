// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.packageformat

import core.git.engine.ArchiveLimits
import core.git.engine.ArchivePaths
import java.io.File
import java.io.IOException
import java.util.zip.ZipFile

/**
 * Read-only inspection of a `.rmpatch` file before anything is applied.
 *
 * The reader itself never writes into the repository: it extracts payload files
 * into a fresh staging directory, verifies them and returns a [StagedPackage].
 * The UI shows the report, and only then [PackageFormat.apply] can run after an
 * explicit confirmation and a backup.
 */
object PackageReader {

    fun inspect(file: File, localRoot: File?): VerificationReport {
        if (!file.isFile) return VerificationReport(null, listOf("Package file not found"), emptyList())
        return runCatching {
            ZipFile(file).use { zip ->
                val manifestEntry = zip.getEntry(PackageFormat.MANIFEST)
                    ?: throw IOException("manifest.json is missing (not a Repo Migrator package)")
                val manifestText = zip.getInputStream(manifestEntry).bufferedReader().use { it.readText() }
                val manifest = PackageFormat.parseManifest(manifestText)
                val checksumEntry = zip.getEntry(manifest.checksumsFile.ifBlank { PackageFormat.CHECKSUMS })
                    ?: throw IOException("checksums.sha256 is missing")
                val checksums = PackageFormat.parseChecksums(
                    zip.getInputStream(checksumEntry).bufferedReader().use { it.readText() }
                )
                val stage = java.nio.file.Files.createTempDirectory("rmpatch-stage").toFile()
                try {
                    var count = 0
                    var total = 0L
                    val entries = zip.entries()
                    while (entries.hasMoreElements()) {
                        val entry = entries.nextElement()
                        if (entry.isDirectory) continue
                        if (!entry.name.startsWith(PackageFormat.PAYLOAD)) continue
                        count++
                        ArchiveLimits.checkEntry(entry.name, entry.size, count, total)
                        val rel = entry.name.removePrefix(PackageFormat.PAYLOAD)
                        val safe = ArchivePaths.safeRelativePath(rel) ?: continue
                        val out = core.git.engine.resolveInside(stage, PackageFormat.PAYLOAD + safe)
                        out.parentFile?.mkdirs()
                        zip.getInputStream(entry).use { input -> out.outputStream().use { output -> input.copyTo(output) } }
                        total += out.length()
                        if (out.length() > ArchiveLimits.MAX_ENTRY_BYTES || total > ArchiveLimits.MAX_TOTAL_BYTES) {
                            throw IOException("Package exceeds the size limit")
                        }
                    }
                    PackageFormat.verify(manifest, checksums, stage, localRoot)
                } finally {
                    stage.deleteRecursively()
                }
            }
        }.getOrElse { error ->
            VerificationReport(null, listOf(error.message ?: "Unreadable package"), emptyList())
        }
    }

    /** Extracts to a persistent staging folder for preview and apply. */
    fun stage(file: File, localRoot: File?): StagedPackage {
        val dir = java.nio.file.Files.createTempDirectory("rmpatch").toFile()
        ZipFile(file).use { zip ->
            var count = 0
            var total = 0L
            val entries = zip.entries()
            while (entries.hasMoreElements()) {
                val entry = entries.nextElement()
                if (entry.isDirectory) continue
                if (!entry.name.startsWith(PackageFormat.PAYLOAD)) continue
                count++
                ArchiveLimits.checkEntry(entry.name, entry.size, count, total)
                val rel = entry.name.removePrefix(PackageFormat.PAYLOAD)
                val safe = ArchivePaths.safeRelativePath(rel) ?: continue
                val out = core.git.engine.resolveInside(dir, PackageFormat.PAYLOAD + safe)
                out.parentFile?.mkdirs()
                zip.getInputStream(entry).use { input -> out.outputStream().use { output -> input.copyTo(output) } }
                total += out.length()
            }
        }
        val report = inspect(file, localRoot)
        return StagedPackage(dir, report)
    }
}
