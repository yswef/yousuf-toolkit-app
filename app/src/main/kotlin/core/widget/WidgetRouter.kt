// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import android.content.Intent
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf

/** طلب فتح تبويب الرئيسية، أو تبويب الأدوات مع قسم معيّن، أو الإضافة السريعة. */
data class HomeRequest(
    val id: Long,
    val tab: Int,
    val toolsQuery: String,
    val quickAdd: Boolean
)

/**
 * جسر بين ويدجات الشاشة الرئيسية وواجهة التطبيق.
 * الويدجت يرسل Intent فيه مسار أو طلب رئيسية، وMainActivity تمرّره هنا،
 * وAppNav والشاشة الرئيسية تستهلكان الطلب ثم تمسحانه.
 */
object WidgetRouter {
    const val EXTRA_HAS = "yd_widget_has"
    const val EXTRA_ROUTE = "yd_widget_route"
    const val EXTRA_LEDGER_ID = "yd_ledger_id"
    const val EXTRA_TAB = "yd_widget_tab"
    const val EXTRA_QUERY = "yd_widget_query"
    const val EXTRA_QUICK = "yd_widget_quick"

    val pendingRoute: MutableState<String?> = mutableStateOf(null)
    val pendingLedgerId: MutableState<Long?> = mutableStateOf(null)
    val homeRequest: MutableState<HomeRequest?> = mutableStateOf(null)

    fun accept(intent: Intent?) {
        if (intent == null || !intent.getBooleanExtra(EXTRA_HAS, false)) return
        val route = intent.getStringExtra(EXTRA_ROUTE)
        pendingLedgerId.value = intent.getLongExtra(EXTRA_LEDGER_ID, 0L).takeIf { it > 0L }
        if (!route.isNullOrBlank()) {
            pendingRoute.value = route
        } else {
            homeRequest.value = HomeRequest(
                id = System.nanoTime(),
                tab = intent.getIntExtra(EXTRA_TAB, -1),
                toolsQuery = intent.getStringExtra(EXTRA_QUERY).orEmpty(),
                quickAdd = intent.getBooleanExtra(EXTRA_QUICK, false)
            )
        }
        // نمنع إعادة التنفيذ عند إعادة إنشاء النشاط بنفس الـ Intent.
        intent.removeExtra(EXTRA_HAS)
        intent.removeExtra(EXTRA_LEDGER_ID)
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
