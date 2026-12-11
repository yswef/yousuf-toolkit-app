// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.home

import androidx.activity.compose.BackHandler
import core.design.LocalSnackbar
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarHost
import androidx.compose.material.icons.outlined.ShoppingCart
import androidx.compose.material.icons.outlined.List
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.animation.togetherWith
import androidx.compose.animation.fadeOut
import androidx.compose.animation.fadeIn
import androidx.compose.animation.core.tween
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringArrayResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.yousuf.toolkit.R
import core.design.MagicBackground
import core.design.LocalMotionLevel
import core.design.ms
import core.design.V3Avatar
import core.navigation.Routes
import core.widget.WidgetRouter
import androidx.compose.runtime.key
import data.local.LocalStore
import feature.money.MoneyScreen
import feature.tasks.TasksScreen

private data class Tab(val label: Int, val icon: ImageVector, val iconOff: ImageVector)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    onFeature: (String) -> Unit,
    onSettings: () -> Unit,
    onAccount: () -> Unit
) {
    val store = LocalStore.current
    val starterTasks = stringArrayResource(R.array.starter_tasks).toList()
    LaunchedEffect(Unit) { store.seedStarterTasks(starterTasks) }
    var tab by rememberSaveable { mutableStateOf(0) }
    var adding by remember { mutableStateOf(false) }
    var toolsQuery by remember { mutableStateOf("") }
    var toolsRequest by remember { mutableStateOf(0L) }
    val tabOrder = (store.mainTabOrder.filter { it in data.local.MAIN_TAB_KEYS } + data.local.MAIN_TAB_KEYS.filter { it !in store.mainTabOrder }).distinct()
    val homeRequest = WidgetRouter.homeRequest.value
    LaunchedEffect(homeRequest?.id) {
        val req = homeRequest ?: return@LaunchedEffect
        if (req.tab >= 0) {
            val key = data.local.MAIN_TAB_KEYS.getOrNull(req.tab.coerceIn(0, 3)) ?: "today"
            tab = tabOrder.indexOf(key).coerceAtLeast(0)
        }
        toolsQuery = req.toolsQuery
        toolsRequest = req.id
        if (req.quickAdd) adding = true
        WidgetRouter.homeRequest.value = null
    }
    val motionMs = LocalMotionLevel.current.ms(220)
    BackHandler(enabled = tab != 0 && !adding) { tab = 0 }
    val tabs = tabOrder.map { key ->
        when (key) {
            "tasks" -> Tab(R.string.tab_tasks, Icons.Filled.CheckCircle, Icons.Outlined.CheckCircle)
            "money" -> Tab(R.string.tab_money, Icons.Filled.ShoppingCart, Icons.Outlined.ShoppingCart)
            "tools" -> Tab(R.string.tab_tools, Icons.Filled.List, Icons.Outlined.List)
            else -> Tab(R.string.tab_today, Icons.Filled.Home, Icons.Outlined.Home)
        }
    }
    val title = when (tabOrder.getOrNull(tab)) {
        "tasks" -> R.string.tab_tasks
        "money" -> R.string.tab_money
        "tools" -> R.string.tab_tools
        else -> R.string.tab_today
    }

    val homeSnack = remember { SnackbarHostState() }
    CompositionLocalProvider(LocalSnackbar provides homeSnack) {
    MagicBackground {
        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = Color.Transparent,
            contentColor = MaterialTheme.colorScheme.onBackground,
            snackbarHost = { SnackbarHost(homeSnack) },
            topBar = {
                TopAppBar(
                    navigationIcon = {
                        V3Avatar(
                            name = store.profileName,
                            fallback = stringResource(R.string.v3_avatar_guest),
                            onClick = onAccount
                        )
                    },
                    title = {
                        if (tab == 0) {
                            Column {
                                Text(
                                    if (store.profileName.isNotBlank()) {
                                        stringResource(R.string.home_greeting, store.profileName)
                                    } else {
                                        stringResource(R.string.home_greeting_guest)
                                    },
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    stringResource(title),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        } else {
                            Text(
                                stringResource(title),
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    },
                    actions = {
                        IconButton(onClick = onSettings) {
                            Icon(Icons.Filled.Settings, contentDescription = stringResource(R.string.feature_settings))
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.Transparent)
                )
            },
            bottomBar = {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surfaceContainer) {
                    tabs.forEachIndexed { index, item ->
                        NavigationBarItem(
                            selected = tab == index,
                            onClick = { tab = index },
                            icon = { Icon(if (tab == index) item.icon else item.iconOff, contentDescription = null) },
                            label = { Text(stringResource(item.label), fontSize = 12.sp) }
                        )
                    }
                }
            },
            floatingActionButton = {
                if (tabOrder.getOrNull(tab) != "tools") {
                    FloatingActionButton(onClick = { adding = true }) {
                        Icon(Icons.Filled.Add, contentDescription = stringResource(R.string.quick_add))
                    }
                }
            }
        ) { padding ->
            Box(Modifier.fillMaxSize().padding(padding)) {
                AnimatedContent(
                    targetState = tab,
                    transitionSpec = {
                        fadeIn(tween(motionMs, delayMillis = if (motionMs == 0) 0 else 60)) togetherWith
                            fadeOut(tween(if (motionMs == 0) 0 else 120))
                    },
                    label = "home-tabs"
                ) { current ->
                when (tabOrder.getOrNull(current)) {
                    "tasks" -> TasksScreen(
                        embedded = true,
                        onMore = { onFeature(Routes.TASKSPRO) }
                    )
                    "money" -> MoneyScreen(
                        embedded = true,
                        onWallets = { onFeature(Routes.WALLETS) },
                        onMore = { onFeature(Routes.MONEYPRO) }
                    )
                    "tools" -> key(toolsRequest) {
                        ToolsTab(onFeature, Modifier.fillMaxSize(), initialQuery = toolsQuery)
                    }
                    else -> TodayTab(
                        store = store,
                        onTasks = { tab = tabOrder.indexOf("tasks").coerceAtLeast(0) },
                        onRank = { onFeature(Routes.PATH) },
                        onStats = { onFeature(Routes.STATS) },
                        onWater = { onFeature(Routes.WATER) },
                        onFaith = { onFeature(Routes.FAITH) },
                        onSleep = { onFeature(Routes.SLEEP) },
                        onAdhkar = { focus ->
                            feature.adhkar.AdhkarLaunch.pendingFocus = focus
                            onFeature(Routes.ADHKAR)
                        },
                        onAchievements = { onFeature(Routes.ACHIEVEMENTS) },
                        onSetup = { key ->
                            when (key) {
                                "permissions" -> onFeature(Routes.SETTINGS)
                                "goal" -> onFeature(Routes.PROFILE)
                                "task" -> tab = tabOrder.indexOf("tasks").coerceAtLeast(0)
                                "wallet" -> onFeature(Routes.WALLETS)
                            }
                        },
                        modifier = Modifier.fillMaxSize()
                    )
                }
                }
            }
        }

        if (adding) {
            QuickAddSheet(store, onDismiss = { adding = false })
        }
    }
    }
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
