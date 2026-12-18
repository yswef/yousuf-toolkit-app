// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.journal

import java.time.LocalDate
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class MyDiaryImporterTest {

    private val zone = ZoneId.of("Asia/Aden")

    private val sample = """
        ٢٠٢٧/٠٣/١٣

        عنوان قصير


        Powered by MyDiary
        ---------------------------------------------

        ٢٠٢٤/٠٣/٠٣

        يوم جميل
        نص المذكرة الأولى
        سطر ثانٍ

        Powered by MyDiary
        ---------------------------------------------

        ٢٠٢٢/٠٨/٢٤


        ما الشيء الذي تتعلمه؟
        ذاكرت درساً

        كيف هو تقدمك مؤخرا؟
        درس واحد

        ما هو شعورك اليوم؟ أي ملخصات؟
        ممتاز

        Powered by MyDiary
        ---------------------------------------------

        2022/08/27

        نص بلا عنوان؟
        مذكرة بسؤال في العنوان

        Powered by MyDiary
        ---------------------------------------------
    """.trimIndent()

    @Test
    fun parsesAllEntriesOldestFirst() {
        val entries = MyDiaryImporter.parse(sample, zone)
        assertEquals(4, entries.size)
        assertEquals("2022-08-24", entries[0].date)
        assertEquals("2022-08-27", entries[1].date)
        assertEquals("2024-03-03", entries[2].date)
        assertEquals("2027-03-13", entries[3].date)
    }

    @Test
    fun splitsTitleFromBody() {
        val entries = MyDiaryImporter.parse(sample, zone)
        val titled = entries.first { it.date == "2024-03-03" }
        assertEquals("يوم جميل", titled.title)
        assertEquals("نص المذكرة الأولى\nسطر ثانٍ", titled.body)
    }

    @Test
    fun promptFirstLineMeansNoTitle() {
        val entries = MyDiaryImporter.parse(sample, zone)
        val promptEntry = entries.first { it.date == "2022-08-24" }
        assertEquals("", promptEntry.title)
        assertTrue(promptEntry.body.startsWith("ما الشيء الذي تتعلمه؟"))
        assertEquals("ممتاز", promptEntry.mood)
    }

    @Test
    fun questionLikeFirstLineStaysInBody() {
        val entries = MyDiaryImporter.parse(sample, zone)
        val entry = entries.first { it.date == "2022-08-27" }
        assertEquals("", entry.title)
        assertEquals("نص بلا عنوان؟\nمذكرة بسؤال في العنوان", entry.body)
    }

    @Test
    fun titleOnlyEntryKeepsEmptyBody() {
        val entries = MyDiaryImporter.parse(sample, zone)
        val entry = entries.first { it.date == "2027-03-13" }
        assertEquals("عنوان قصير", entry.title)
        assertEquals("", entry.body)
    }

    @Test
    fun epochIsStartOfDay() {
        val entries = MyDiaryImporter.parse(sample, zone)
        val expected = LocalDate.of(2022, 8, 27).atStartOfDay(zone).toInstant().toEpochMilli()
        assertEquals(expected, entries.first { it.date == "2022-08-27" }.at)
    }

    @Test
    fun unknownContentReturnsEmpty() {
        assertTrue(MyDiaryImporter.parse("نص عادي بلا صيغة", zone).isEmpty())
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
