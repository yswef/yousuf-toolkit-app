package domain.model

import java.util.Locale

fun currencyName(code: String): String = when (code.uppercase()) {
    "SAR" -> "ريال سعودي"
    else -> "ريال يمني"
}

fun currencyAmount(amount: Double, code: String): String =
    "${if (amount % 1.0 == 0.0) amount.toLong().toString() else String.format(Locale.US, "%.2f", amount)} ${currencyName(code)}"

fun expandCurrencyAbbreviations(text: String): String = text
    .replace(Regex("ر\\s*\\.\\s*ي"), "ريال يمني")
    .replace(Regex("ر\\s*\\.\\s*س"), "ريال سعودي")
