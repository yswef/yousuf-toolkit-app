// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain.model

import java.time.Instant
import java.time.YearMonth
import java.time.ZoneId

fun positiveMoneyAmount(input: String): Double? {
    val normalized = buildString {
        for (char in input.trim()) {
            when {
                char.digitToIntOrNull() != null -> append(char.digitToInt())
                char == '.' || char == ',' || char == '٫' -> append('.')
                char == '٬' || char.isWhitespace() -> Unit
                else -> return null
            }
        }
    }
    val value = normalized.toDoubleOrNull() ?: return null
    return value.takeIf { it.isFinite() && it > 0.0 && it <= 1_000_000_000_000_000.0 }
}

fun convertCurrency(amount: Double, sourceRate: Double, targetRate: Double): Double? {
    if (!amount.isFinite() || amount < 0.0 || !sourceRate.isFinite() || sourceRate <= 0.0 || !targetRate.isFinite() || targetRate <= 0.0) return null
    return (amount / sourceRate * targetRate).takeIf { it.isFinite() }
}

fun monthlyCategorySpending(entries: List<Ledger>, category: String, currency: String, month: YearMonth, zone: ZoneId): Double =
    entries.asSequence()
        .filter { !it.income && it.category == category && it.currency == currency }
        .filter { YearMonth.from(Instant.ofEpochMilli(it.at).atZone(zone)) == month }
        .sumOf { it.amount }

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
