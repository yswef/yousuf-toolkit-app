// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R

/** يبني RemoteViews لكل ويدجت حسب وصفه. كل زر له Intent فريد عبر action. */
object WidgetViews {
    private val cellIds = intArrayOf(
        R.id.cell_0, R.id.cell_1, R.id.cell_2,
        R.id.cell_3, R.id.cell_4, R.id.cell_5,
        R.id.cell_6, R.id.cell_7, R.id.cell_8
    )

    fun build(context: Context, spec: WidgetSpec): RemoteViews = when (spec.layout) {
        WidgetLayout.TILE -> tile(context, spec)
        WidgetLayout.GRID -> grid(context, spec)
    }

    private fun tile(context: Context, spec: WidgetSpec): RemoteViews =
        RemoteViews(context.packageName, R.layout.widget_tile).apply {
            setTextViewText(R.id.widget_title, context.getString(spec.title))
            setTextViewText(R.id.widget_subtitle, context.getString(spec.subtitle))
            setInt(R.id.widget_accent, "setBackgroundColor", spec.color)
            setOnClickPendingIntent(R.id.widget_root, pending(context, spec))
        }

    private fun grid(context: Context, spec: WidgetSpec): RemoteViews =
        RemoteViews(context.packageName, R.layout.widget_grid).apply {
            setTextViewText(R.id.widget_title, context.getString(spec.title))
            spec.cells.take(cellIds.size).forEachIndexed { index, cell ->
                setTextViewText(cellIds[index], context.getString(cell.title))
                setOnClickPendingIntent(cellIds[index], pending(context, cell))
            }
        }

    private fun pending(context: Context, spec: WidgetSpec): PendingIntent =
        PendingIntent.getActivity(
            context,
            spec.kind.hashCode(),
            intentFor(context, spec),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

    private fun intentFor(context: Context, spec: WidgetSpec): Intent =
        Intent(context, MainActivity::class.java).apply {
            action = "yd.widget." + spec.kind
            putExtra(WidgetRouter.EXTRA_HAS, true)
            spec.route?.let { putExtra(WidgetRouter.EXTRA_ROUTE, it) }
            putExtra(WidgetRouter.EXTRA_TAB, spec.homeTab)
            putExtra(WidgetRouter.EXTRA_QUERY, spec.toolsQuery?.let { context.getString(it) }.orEmpty())
            putExtra(WidgetRouter.EXTRA_QUICK, spec.quickAdd)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
