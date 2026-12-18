package domain.model

data class UsageLimitRule(
    val id: Long,
    val name: String,
    val packages: Set<String> = emptySet(),
    val domains: Set<String> = emptySet(),
    val mode: String = "schedule", // always | schedule | daily
    val dailyMinutes: Int = 60,
    val startMinutes: Int = 22 * 60,
    val endMinutes: Int = 6 * 60,
    val active: Boolean = true
)
