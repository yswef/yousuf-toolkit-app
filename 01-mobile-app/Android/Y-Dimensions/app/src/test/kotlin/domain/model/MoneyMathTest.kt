// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain.model

import java.time.Instant
import java.time.YearMonth
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class MoneyMathTest {
    @Test
    fun acceptsArabicAndDecimalAmountsButRejectsInvalidValues() {
        assertEquals(1234.5, positiveMoneyAmount("١٬٢٣٤٫٥")!!, 0.0)
        assertEquals(19.75, positiveMoneyAmount("19,75")!!, 0.0)
        listOf("", "0", "-5", "NaN", "Infinity", "1e999", "1.2.3").forEach {
            assertNull(positiveMoneyAmount(it))
        }
    }

    @Test
    fun convertsUsingUnitsPerBaseCurrency() {
        assertEquals(25.0, convertCurrency(100.0, 4.0, 1.0)!!, 0.0)
        assertEquals(400.0, convertCurrency(100.0, 1.0, 4.0)!!, 0.0)
        assertNull(convertCurrency(100.0, 0.0, 1.0))
        assertNull(convertCurrency(Double.POSITIVE_INFINITY, 1.0, 1.0))
    }

    @Test
    fun budgetCountsOnlyExpensesInTheChosenMonthAndCurrency() {
        val zone = ZoneId.of("UTC")
        val day = Instant.parse("2026-12-02T12:00:00Z").toEpochMilli()
        val previous = Instant.parse("2026-11-30T12:00:00Z").toEpochMilli()
        val rows = listOf(
            Ledger(1, "food", 50.0, false, "food", day, currency = "SAR"),
            Ledger(2, "food", 500.0, false, "food", day, currency = "YER"),
            Ledger(3, "refund", 10.0, true, "food", day, currency = "SAR"),
            Ledger(4, "old", 20.0, false, "food", previous, currency = "SAR"),
            Ledger(5, "bills", 30.0, false, "bills", day, currency = "SAR")
        )
        assertEquals(50.0, monthlyCategorySpending(rows, "food", "SAR", YearMonth.of(2026, 12), zone), 0.0)
        assertEquals(500.0, monthlyCategorySpending(rows, "food", "YER", YearMonth.of(2026, 12), zone), 0.0)
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
