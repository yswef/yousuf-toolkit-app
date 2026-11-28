// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context

/**
 * قاعدة كل ويدجت في التطبيق. Android يحتاج كلاساً منفصلاً لكل ويدجت،
 * والكلاسات الفعلية في WidgetReceivers.kt تمرّر وصف الويدجت هنا.
 */
abstract class YdWidgetProvider(private val spec: WidgetSpec) : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val views = WidgetViews.build(context, spec)
        appWidgetIds.forEach { appWidgetManager.updateAppWidget(it, views) }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
