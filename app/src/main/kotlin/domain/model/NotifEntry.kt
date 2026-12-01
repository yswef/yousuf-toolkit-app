package domain.model

data class NotifEntry(
    val id: Long,
    val pkg: String,
    val title: String,
    val text: String,
    val at: Long
)

data class NotificationRule(
    val id: Long,
    val packageName: String,
    val keyword: String,
    val action: String,
    val soundUri: String = "",
    val bypassDnd: Boolean = false
)
