// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent

/** تحديث كل الويدجتات فورياً بعد أي كتابة (مهمة/ماء/مال) — لا انتظار التحديث الدوري. */
object WidgetUpdater {
    fun refreshAll(context: Context) {
        runCatching {
            val manager = AppWidgetManager.getInstance(context)
            val providers = listOf(
                TodayWidget::class.java,
            PhraseWidget::class.java,
            TasksTodayWidget::class.java,
                FeatureTasksWidget::class.java,
                FeatureMoneyWidget::class.java,
                FeatureWaterWidget::class.java,
                QuickTaskWidget::class.java,
                QuickMoneyWidget::class.java,
                QuickWaterWidget::class.java,
                QuickJournalWidget::class.java
            )
            providers.forEach { provider ->
                val component = ComponentName(context, provider)
                val ids = manager.getAppWidgetIds(component)
                if (ids.isNotEmpty()) {
                    val intent = Intent(context, provider).apply {
                        action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                        putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
                    }
                    context.sendBroadcast(intent)
                }
            }
        }
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
