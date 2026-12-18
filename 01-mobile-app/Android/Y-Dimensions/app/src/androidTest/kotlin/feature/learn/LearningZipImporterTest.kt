// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.learn

import androidx.test.ext.junit.runners.AndroidJUnit4
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class LearningZipImporterTest {
    private fun archive(entries: List<Pair<String, ByteArray>>): ByteArray {
        val result = ByteArrayOutputStream()
        ZipOutputStream(result).use { zip ->
            entries.forEach { (name, data) ->
                zip.putNextEntry(ZipEntry(name))
                zip.write(data)
                zip.closeEntry()
            }
        }
        return result.toByteArray()
    }

    @Test
    fun importsPlanAndRejectsDuplicateBasenames() {
        val plan = """{"title":"Test","lessons":[{"title":"First"}]}""".toByteArray()
        val site = "<html><head></head><body>Lesson</body></html>".toByteArray()
        val valid = listOf("folder/plan.json" to plan, "folder/site.html" to site)
        val result = LearningZipImporter.parse(ByteArrayInputStream(archive(valid)))
        assertEquals("Test", result.title)
        assertEquals("First", result.lessons.single().title)
        val duplicate = valid + ("other/plan.json" to plan)
        assertThrows(IllegalArgumentException::class.java) {
            LearningZipImporter.parse(ByteArrayInputStream(archive(duplicate)))
        }
    }

    @Test
    fun rejectsTooManyEntriesAndOversizedDirectoryContent() {
        val tooMany = (1..101).map { "file-$it.txt" to byteArrayOf() }
        assertThrows(IllegalArgumentException::class.java) {
            LearningZipImporter.parse(ByteArrayInputStream(archive(tooMany)))
        }
        val largeDirectory = listOf("folder/" to ByteArray(8 * 1024 * 1024 + 1))
        assertThrows(IllegalArgumentException::class.java) {
            LearningZipImporter.parse(ByteArrayInputStream(archive(largeDirectory)))
        }
    }

    @Test
    fun rejectsOverlargeEntriesBeforeUnboundedAllocation() {
        val large = ByteArray(8 * 1024 * 1024 + 1)
        assertThrows(IllegalArgumentException::class.java) {
            LearningZipImporter.parse(ByteArrayInputStream(archive(listOf("site.html" to large))))
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
