// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package domain.model

/**
 * قيد في سجل النشاط الكامل: كل تعديل مالي أو مذكرة يُسجَّل هنا للرجوع إليه
 * (الإضافة/التعديل/الحذف/الاستعادة) مع تفاصيل قابلة للقراءة.
 */
data class AuditEntry(
    val id: Long,
    val at: Long,
    val kind: String,
    val action: String,
    val detail: String
)

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
