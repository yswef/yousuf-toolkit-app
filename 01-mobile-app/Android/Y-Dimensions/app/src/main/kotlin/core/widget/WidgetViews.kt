// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.yousuf.toolkit.MainActivity
import com.yousuf.toolkit.R
import core.navigation.Routes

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
        WidgetLayout.TODAY -> today(context, spec)
        WidgetLayout.TILE_LIVE -> tileLive(context, spec)
    }

    /**
     * ويدجت «اليوم» المركّب: أرقام حقيقية من state.json (نقاط/ماء/رصيد الشهر)
     * + أزرار إضافة سريعة. لا أرقام وهمية — أي حقل مفقود يظهر «—».
     */
    private fun today(context: Context, spec: WidgetSpec): RemoteViews {
        val stats = todayStats(context)
        return RemoteViews(context.packageName, R.layout.widget_today).apply {
            setTextViewText(R.id.widget_stat_points, context.getString(R.string.widget_today_points) + ": " + stats.first)
            setTextViewText(R.id.widget_stat_water, context.getString(R.string.widget_today_water) + ": " + stats.second)
            setTextViewText(R.id.widget_stat_month, context.getString(R.string.widget_today_month) + ": " + stats.third)
            setOnClickPendingIntent(R.id.widget_quick_task, quickPending(context, "today_task", Routes.TASKS))
            setOnClickPendingIntent(R.id.widget_quick_money, quickPending(context, "today_money", Routes.MONEY))
            setOnClickPendingIntent(R.id.widget_quick_water, quickPending(context, "today_water", Routes.WATER))
            setOnClickPendingIntent(R.id.widget_root, pending(context, spec))
        }
    }

    /** ويدجت حيّ: العنوان من الكتالوج والسطر الثاني من البيانات الفعلية. */
    private fun tileLive(context: Context, spec: WidgetSpec): RemoteViews {
        val live = when (spec.live) {
            "phrase" -> runCatching {
                context.resources.getStringArray(com.yousuf.toolkit.R.array.daily_motivation)[java.time.LocalDate.now().dayOfYear % 7]
            }.getOrNull() ?: ""
            "tasks" -> runCatching {
                val file = java.io.File(context.applicationContext.filesDir, "state.json")
                if (!file.exists()) return@runCatching ""
                val root = org.json.JSONObject(file.readText())
                val tasks = root.optJSONArray("tasks")?.length() ?: 0
                if (tasks > 0) "$tasks " + context.getString(R.string.widget_tasks_today_open) else context.getString(R.string.widget_tasks_today_none)
            }.getOrNull() ?: ""
            else -> ""
        }
        return RemoteViews(context.packageName, R.layout.widget_tile).apply {
            setTextViewText(R.id.widget_title, context.getString(spec.title))
            setTextViewText(R.id.widget_subtitle, live)
            setInt(R.id.widget_accent, "setBackgroundColor", spec.color)
            setOnClickPendingIntent(R.id.widget_root, pending(context, spec))
        }
    }

    /** يقرأ state.json مباشرة (بدون Store) بأمان كامل مع بدائل لكل حقل. */
    private fun todayStats(context: Context): Triple<String, String, String> = runCatching {
        val file = java.io.File(context.applicationContext.filesDir, "state.json")
        if (!file.exists()) return@runCatching null
        val root = org.json.JSONObject(file.readText())
        val points = root.optInt("points", -1)
        val day = java.time.LocalDate.now().toString()
        val waterCups = root.optJSONObject("water")?.optInt(day, -1) ?: -1
        var income = 0.0
        var expense = 0.0
        val month = day.substring(0, 7)
        val extras = root.optJSONArray("extras")
        if (extras != null) {
            for (i in 0 until extras.length()) {
                val e = extras.optJSONObject(i) ?: continue
                val at = e.optLong("at", 0L)
                val d = java.time.Instant.ofEpochMilli(at).atZone(java.time.ZoneId.systemDefault()).toLocalDate().toString()
                if (!d.startsWith(month)) continue
                val amount = e.optDouble("amount", 0.0)
                if (e.optBoolean("income", false)) income += amount else expense += amount
            }
        }
        Triple(
            if (points >= 0) "\u25C6 " + points else "\u2014",
            if (waterCups >= 0) waterCups.toString() + " \u2615" else "\u2014",
            (if (income - expense >= 0) "+" else "") + String.format(java.util.Locale.US, "%.0f", income - expense)
        )
    }.getOrNull() ?: Triple("\u2014", "\u2014", "\u2014")

    private fun quickPending(context: Context, kind: String, route: String): PendingIntent =
        PendingIntent.getActivity(
            context,
            kind.hashCode(),
            Intent(context, MainActivity::class.java).apply {
                action = "yd.widget." + kind
                putExtra(WidgetRouter.EXTRA_HAS, true)
                putExtra(WidgetRouter.EXTRA_ROUTE, route)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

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
