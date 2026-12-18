package domain.model

data class Wallet(
    val id: Long,
    val name: String,
    val balance: Double,
    val currency: String = "YER"
)
