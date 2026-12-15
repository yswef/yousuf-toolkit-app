// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.widget

import androidx.annotation.StringRes
import com.yousuf.toolkit.R
import core.navigation.Routes

enum class WidgetLayout { TILE, GRID, TODAY, TILE_LIVE }

/**
 * وصف ويدجت واحد. كل ويدجت له مسار واحد:
 * - route: يفتح الشاشة مباشرة (مثل المهام أو الماء).
 * - homeTab / toolsQuery / quickAdd: تفتح الرئيسية بتبويب معيّن، أو قسم داخل الأدوات، أو الإضافة السريعة.
 */
data class WidgetSpec(
    val kind: String,
    @StringRes val title: Int,
    @StringRes val subtitle: Int,
    val color: Int,
    val layout: WidgetLayout = WidgetLayout.TILE,
    val route: String? = null,
    val live: String? = null,
    val homeTab: Int = -1,
    @StringRes val toolsQuery: Int? = null,
    val quickAdd: Boolean = false,
    val cells: List<WidgetSpec> = emptyList()
)

private fun argb(value: Long): Int = value.toInt()

object WidgetCatalog {
    private fun feature(kind: String, @StringRes title: Int, route: String, color: Long) =
        WidgetSpec(kind, title, R.string.widget_open, argb(color), route = route)

    private fun section(kind: String, @StringRes title: Int, color: Long) =
        WidgetSpec(
            kind = kind,
            title = title,
            subtitle = R.string.widget_open_section,
            color = argb(color),
            homeTab = 3,
            toolsQuery = title
        )

    private fun quick(kind: String, @StringRes title: Int, color: Long, route: String? = null, tab: Int = -1) =
        WidgetSpec(
            kind = kind,
            title = title,
            subtitle = R.string.widget_quick_add,
            color = argb(color),
            route = route,
            homeTab = tab,
            quickAdd = route == null
        )

    // ---- ويدجت اليوم المركّب (نقاط + ماء + رصيد الشهر + إضافات سريعة) ----
    val TODAY = WidgetSpec(
        kind = "today",
        title = R.string.widget_today_title,
        subtitle = R.string.widget_today_sub,
        color = argb(0xFF6C4CF1),
        layout = WidgetLayout.TODAY
    )

    // ---- ويدجتات حيّة (نص/عدد يتغيران من البيانات الفعلية) ----
    val PHRASE = WidgetSpec(
        kind = "phrase",
        title = R.string.widget_phrase_title,
        subtitle = R.string.widget_open,
        color = argb(0xFF84CC16),
        layout = WidgetLayout.TILE_LIVE,
        live = "phrase"
    )
    val TASKS_TODAY = WidgetSpec(
        kind = "tasks_today",
        title = R.string.widget_tasks_today_title,
        subtitle = R.string.widget_open,
        color = argb(0xFF7B2FF7),
        layout = WidgetLayout.TILE_LIVE,
        live = "tasks",
        route = Routes.TASKS
    )

    // ---- ويدجت لكل ميزة ----
    val TASKS = feature("feature_tasks", R.string.feature_tasks, Routes.TASKS, 0xFF7B2FF7)
    val MONEY = feature("feature_money", R.string.feature_money, Routes.MONEY, 0xFFF7B733)
    val WORKOUTS = feature("feature_workouts", R.string.feature_workouts, Routes.WORKOUTS, 0xFFFF5F6D)
    val JOURNAL = feature("feature_journal", R.string.feature_journal, Routes.JOURNAL, 0xFF00C6FF)
    val WATER = feature("feature_water", R.string.feature_water, Routes.WATER, 0xFF22D3EE)
    val SLEEP = feature("feature_sleep", R.string.feature_sleep, Routes.SLEEP, 0xFF6A5CFF)
    val FAITH = feature("feature_faith", R.string.feature_faith, Routes.FAITH, 0xFF10B981)
    val ADHKAR = feature("feature_adhkar", R.string.feature_adhkar, Routes.ADHKAR, 0xFF047857)
    val LEARN = feature("feature_learn", R.string.feature_learn, Routes.LEARN, 0xFF84CC16)
    val LIBRARY = feature("feature_library", R.string.feature_library, Routes.LIBRARY, 0xFFD97706)

    // ---- ويدجت لكل قسم من أقسام الأدوات ----
    val SECTION_CORE = section("section_core", R.string.section_core, 0xFF7B2FF7)
    val SECTION_DAILY = section("section_daily", R.string.section_daily, 0xFF10B981)
    val SECTION_GAME = section("section_game", R.string.section_game, 0xFFEC4899)
    val SECTION_DEVICE = section("section_device", R.string.section_device, 0xFF475569)
    val SECTION_MORE = section("section_more", R.string.section_more, 0xFF6366F1)

    // ---- ويدجت لكل المميزات مع بعض ----
    val ALL = WidgetSpec(
        kind = "all_features",
        title = R.string.widget_all_title,
        subtitle = R.string.widget_open,
        color = argb(0xFF7B2FF7),
        layout = WidgetLayout.GRID,
        cells = listOf(TASKS, MONEY, WORKOUTS, JOURNAL, WATER, SLEEP, FAITH, LEARN, LIBRARY)
    )

    // ---- ويدجت التسجيل السريع من الخارج ----
    val QUICK_TASK = quick("quick_task", R.string.widget_quick_task, 0xFF7B2FF7, tab = 1)
    val QUICK_MONEY = quick("quick_money", R.string.widget_quick_money, 0xFFF7B733, tab = 2)
    val QUICK_WATER = quick("quick_water", R.string.widget_quick_water, 0xFF22D3EE, route = Routes.WATER)
    val QUICK_JOURNAL = quick("quick_journal", R.string.widget_quick_journal, 0xFF00C6FF, route = Routes.JOURNAL_EDITOR)

    /** كل الويدجت — للعرض في قائمة الإعدادات. */
    val all: List<WidgetSpec> = listOf(TODAY, 
        TASKS, MONEY, WORKOUTS, JOURNAL, WATER, SLEEP, FAITH, ADHKAR, LEARN, LIBRARY,
        SECTION_CORE, SECTION_DAILY, SECTION_GAME, SECTION_DEVICE, SECTION_MORE,
        ALL, QUICK_TASK, QUICK_MONEY, QUICK_WATER, QUICK_JOURNAL
    , PHRASE, TASKS_TODAY)
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
