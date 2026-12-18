// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain.model

enum class Priority { LOW, NORMAL, HIGH }

data class Task(
    val id: Long,
    val title: String,
    val note: String,
    val priority: Priority,
    val done: Boolean,
    val createdAt: Long,
    val dueAt: Long = 0L,
    val repeat: String = "",
    val list: String = "",
    val repeatParentId: Long = 0L,
    val completedAt: Long = 0L
)

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
