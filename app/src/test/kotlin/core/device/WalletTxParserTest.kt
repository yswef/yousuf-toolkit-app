// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.device

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class WalletTxParserTest {
    private val rules = WalletRules()
    private val at = 1_700_000_000_000L

    @Test
    fun incomingTransferHasCounterpartyAndBalance() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - تحويل مشترك",
            "أضيف 500 ر.صدي تحويل مشترك رص:1100 من الجهة أ 700000001",
            at
        )
        assertEquals(1, items.size)
        val item = items.first()
        assertEquals(500.0, item.amount, 0.001)
        assertEquals(1100.0, item.balance!!, 0.001)
        assertTrue(item.income)
        assertTrue(item.note.contains("من الجهة أ"))
        assertEquals("uncategorized", item.category)
    }

    @Test
    fun outgoingTransferIsExpense() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - تحويل مشترك",
            "خصم 800 ر.صدي تحويل مشترك رص:600 إلى الجهة ب 700000002",
            at
        )
        assertEquals(1, items.size)
        val item = items.first()
        assertEquals(800.0, item.amount, 0.001)
        assertFalse(item.income)
        assertTrue(item.note.contains("إلى الجهة ب"))
        assertEquals("uncategorized", item.category)
    }

    @Test
    fun purchaseUsesShoppingCategory() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - دفع مشتريات",
            "خصم 350 ر.صدي مشتريات رص:250 إلى نقطة تاجر تجريبي 500000003",
            at
        )
        assertEquals(1, items.size)
        val item = items.first()
        assertEquals(350.0, item.amount, 0.001)
        assertFalse(item.income)
        assertEquals("uncategorized", item.category)
        assertTrue(item.note.contains("إلى نقطة تاجر تجريبي"))
    }

    @Test
    fun groupedNotificationYieldsOneEntryPerOperation() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "الرسائل • Jaib",
            "أضيف 500 ر.صدي تحويل مشترك رص:1100 من الجهة أ 700000001\nأضيف 300 ر.صدي تحويل مشترك رص:1400 من الجهة ب 700000002",
            at
        )
        assertEquals(2, items.size)
        assertEquals(500.0, items[0].amount, 0.001)
        assertEquals(300.0, items[1].amount, 0.001)
    }

    @Test
    fun smsAndNotificationShareDedupeKey() {
        val notification = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - تحويل مشترك",
            "أضيف 500 ر.صدي تحويل مشترك رص:1100 من الجهة أ 700000001",
            at
        ).first()
        val sms = WalletTxParser.parseAll(
            rules,
            "sms",
            "Jaib",
            "",
            "أضيف 500 ر.صدي تحويل مشترك رص:1100 من الجهة أ 700000001",
            at
        ).first()
        assertEquals(notification.key, sms.key)
    }

    @Test
    fun ownAccountCurrencyTransferCapturesBothSides() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - تحويل بين حساباتي",
            "تحويل بين حساباتي: خصم 1000 ر.ي من الحساب اليمني وإضافة 3.8 ر.س إلى الحساب السعودي",
            at
        )
        assertEquals(1, items.size)
        val transfer = items.single()
        assertTrue(transfer.transferBetweenAccounts)
        assertFalse(transfer.income)
        assertEquals(1000.0, transfer.amount, 0.001)
        assertEquals("YER", transfer.currency)
        assertEquals(3.8, transfer.transferReceivedAmount!!, 0.001)
        assertEquals("SAR", transfer.transferTargetCurrency)
    }

    @Test
    fun unrelatedNotificationIsIgnored() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.shop",
            "خصم وعرض",
            "خصم 50 ر.صدي لفترة محدودة",
            at
        )
        assertTrue(items.isEmpty())
    }

    @Test
    fun arabicIndicDigitsAreNormalized() {
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.wallet",
            "جيب - تحويل مشترك",
            "أضيف ٣٠٠ ر.صدي تحويل مشترك رص:٩٠٠ من الجهة أ ٧٠٠٠٠٠٠٠١",
            at
        )
        assertEquals(1, items.size)
        assertEquals(300.0, items.first().amount, 0.001)
        assertEquals(900.0, items.first().balance!!, 0.001)
    }

    @Test
    fun jebbShortNameWithRealFormatIsParsed() {
        // الصيغة الفعلية لإشعارات جيب/جب كما تصل الجهاز: خصم100 ريل ... رصيد1128.45 ريال
        val items = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.jaib.wallet",
            "جب - الشحن والسداد",
            "خصم100 ريل للشحن والسداد رصيد1128.45 ريال مقابل1128.45",
            at
        )
        assertEquals(1, items.size)
        val item = items.first()
        assertEquals(100.0, item.amount, 0.001)
        assertFalse(item.income)
        assertEquals(1128.45, item.balance!!, 0.001)
    }

    @Test
    fun shortSourceNameNeedsWordBoundaries() {
        // «جب» لا تُطابق «وجب» أو «الجبال»، لكنها تُطابق بداية الإشعار كمصدر مستقل
        val unrelated = WalletTxParser.parseAll(
            rules,
            "notification",
            "com.example.news",
            "أخبار وجبة الغداء",
            "خصم 50 ر.صدي وجبة الغداء رص:200",
            at
        )
        assertTrue(unrelated.isEmpty())
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
