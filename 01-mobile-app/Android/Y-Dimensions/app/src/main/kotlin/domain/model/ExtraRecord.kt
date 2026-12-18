// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain.model

data class ExtraRecord(
    val id: Long,
    val kind: String,
    val title: String,
    val detail: String,
    val amount: Double,
    val status: String,
    val dueAt: Long,
    val createdAt: Long,
    val currency: String = "YER"
)

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
