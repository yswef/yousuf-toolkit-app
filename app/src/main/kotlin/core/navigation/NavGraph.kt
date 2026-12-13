// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
package core.navigation

import androidx.compose.animation.fadeOut
import androidx.compose.animation.fadeIn
import androidx.compose.animation.core.tween
import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import core.design.UiState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.yousuf.toolkit.R
import data.local.LocalStore
import feature.accounts.AccountsScreen
import feature.adhkar.AdhkarScreen
import feature.alarm.AlarmScreen
import feature.blocker.BlockerScreen
import feature.cleaner.CleanerScreen
import feature.contacts.ContactsScreen
import feature.device.DeviceScreen
import feature.device.DeviceUsageScreen
import feature.device.DeviceNotificationsScreen
import feature.emergency.EmergencyScreen
import feature.diagnostics.DiagnosticsScreen
import feature.devicepro.DeviceProScreen
import feature.devmode.DevmodeScreen
import feature.faith.FaithScreen
import feature.firewall.FirewallScreen
import feature.forum.ForumScreen
import feature.apps.AppsScreen
import feature.auth.AppLockSettingsScreen
import feature.auth.AuthGateScreen
import feature.game.GameScreen
import feature.gitbook.GitBookPage
import feature.gitbook.GitBookRoutes
import feature.gitbook.GitDetailHost
import feature.gitbook.GitPanes
import feature.home.AccountScreen
import feature.home.HomeScreen
import feature.home.PathScreen
import feature.home.StatsScreen
import feature.intro.IntroScreen
import feature.journal.JournalEditorScreen
import feature.journal.JournalScreen
import feature.learn.LearnScreen
import feature.legal.RightsScreen
import feature.life.LifeScreen
import feature.library.LibraryScreen
import feature.license.LicenseScreen
import feature.media.MediaVaultScreen
import feature.money.MoneyScreen
import feature.moneypro.MoneyProScreen
import feature.onboarding.OnboardingScreen
import feature.onboarding.RegisterScreen
import feature.profile.DevicesScreen
import feature.profile.ProfileScreen
import feature.reader.FileManagerScreen
import feature.reader.PdfReaderScreen
import feature.raids.RaidsScreen
import feature.rewards.RewardsScreen
import feature.settings.SettingsScreen
import feature.settings.VisibilityScreen
import feature.shop.ShopScreen
import feature.skin.SkinScreen
import feature.sleep.SleepScreen
import feature.tasks.TasksScreen
import feature.taskspro.TasksProScreen
import feature.tests.TestsScreen
import feature.updater.UpdaterScreen
import feature.vault.VaultScreen
import feature.wallets.WalletsScreen
import feature.water.WaterScreen
import feature.workouts.WorkoutsScreen

@Composable
fun AppNav(ui: UiState, nav: NavHostController = rememberNavController()) {
    val store = LocalStore.current
    val context = androidx.compose.ui.platform.LocalContext.current
    // The Git book keeps one state instance per app process so the selected
    // repository survives navigation between its pages.
    val gitState = androidx.compose.runtime.remember {
        core.git.book.GitBookState(core.git.book.GitSetup.repository(context))
    }
    androidx.compose.runtime.LaunchedEffect(Unit) {
        // One-time migration: the legacy token is read from disk, moved into the
        // Keystore-backed store and erased from state.json in the same step.
        val legacy = store.takeLegacyToken()
        if (legacy.isNotBlank()) {
            core.git.book.GitSetup.repository(context).accounts.migrateLegacy(legacy, store.gitOwner)
        }
    }
    val spec = tween<Float>(300)
    val routeRequest = core.widget.WidgetRouter.pendingRoute.value
    val homeRequest = core.widget.WidgetRouter.homeRequest.value
    LaunchedEffect(routeRequest) {
        val route = routeRequest ?: return@LaunchedEffect
        core.widget.WidgetRouter.pendingRoute.value = null
        if (store.authToken.isBlank() || !store.onboarded) return@LaunchedEffect
        nav.navigate(route) { launchSingleTop = true }
    }
    LaunchedEffect(homeRequest?.id) {
        if (homeRequest == null) return@LaunchedEffect
        if (store.authToken.isBlank() || !store.onboarded) {
            core.widget.WidgetRouter.homeRequest.value = null
            return@LaunchedEffect
        }
        nav.navigate(Routes.HOME) { launchSingleTop = true }
    }
    NavHost(
        navController = nav,
        startDestination = when {
            !store.rightsAccepted -> Routes.RIGHTS
            store.authToken.isBlank() || !store.onboarded -> Routes.AUTH
            else -> Routes.INTRO
        },
        enterTransition = {
            slideIntoContainer(AnimatedContentTransitionScope.SlideDirection.Start, tween(320), initialOffset = { it / 3 }) + fadeIn(spec)
        },
        exitTransition = {
            slideOutOfContainer(AnimatedContentTransitionScope.SlideDirection.Start, tween(320), targetOffset = { it / 6 }) + fadeOut(tween(200))
        },
        popEnterTransition = {
            slideIntoContainer(AnimatedContentTransitionScope.SlideDirection.End, tween(320), initialOffset = { it / 6 }) + fadeIn(spec)
        },
        popExitTransition = {
            slideOutOfContainer(AnimatedContentTransitionScope.SlideDirection.End, tween(320), targetOffset = { it / 3 }) + fadeOut(tween(200))
        }
    ) {
        composable(Routes.INTRO) {
            IntroScreen(onFinish = {
                val target = if (store.onboarded && store.hasProfile) Routes.HOME else Routes.ONBOARDING
                nav.navigate(target) {
                    popUpTo(Routes.INTRO) { inclusive = true }
                }
            })
        }
        composable(Routes.ONBOARDING) {
            OnboardingScreen(onRegister = { nav.navigate(Routes.REGISTER) })
        }
        composable(Routes.REGISTER) {
            RegisterScreen(
                onBack = { nav.popBackStack() },
                onDone = {
                    nav.navigate(Routes.HOME) {
                        popUpTo(Routes.ONBOARDING) { inclusive = true }
                    }
                }
            )
        }
        composable(Routes.HOME) {
            HomeScreen(
                onFeature = { nav.navigate(it) },
                onSettings = { nav.navigate(Routes.SETTINGS) },
                onAccount = { nav.navigate(Routes.ACCOUNT) },
                onShop = { nav.navigate(Routes.SHOP) }
            )
        }
        composable(Routes.AGECALC) {
            feature.agecalc.AgeCalculatorScreen(onBack = { nav.popBackStack() })
        }
        composable(Routes.STATS) {
            StatsScreen(onBack = { nav.popBackStack() })
        }
        composable(Routes.ACHIEVEMENTS) {
            feature.rewards.AchievementsScreen(store = store, onBack = { nav.popBackStack() })
        }
        composable(Routes.AUDIT) {
            feature.settings.AuditLogScreen(onBack = { nav.popBackStack() })
        }
        composable(Routes.PATH) {
            PathScreen(onBack = { nav.popBackStack() }, onFeature = { nav.navigate(it) })
        }
        composable(Routes.ACCOUNT) {
            AccountScreen(
                onBack = { nav.popBackStack() },
                onFeature = { nav.navigate(it) },
                onSettings = { nav.navigate(Routes.SETTINGS) },
                ui = ui,
                onLogout = {
                    nav.navigate(Routes.AUTH) { popUpTo(Routes.HOME) { inclusive = true } }
                }
            )
        }
        composable(Routes.SETTINGS) {
            SettingsScreen(
                ui = ui,
                onBack = { nav.popBackStack() },
                onReplayIntro = {
                    nav.navigate(Routes.INTRO) {
                        popUpTo(Routes.HOME) { inclusive = true }
                    }
                },
                onProfile = { nav.navigate(Routes.PROFILE) },
                onSkin = { nav.navigate(Routes.SKIN) },
                onLicense = { nav.navigate(Routes.LICENSE) },
                onTests = { nav.navigate(Routes.TESTS) },
                onFeature = { nav.navigate(it) }
            )
        }
        composable(Routes.ACCOUNTS) { AccountsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.ADHKAR) { AdhkarScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.ALARM) { AlarmScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.BLOCKER) { BlockerScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.CLEANER) { CleanerScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.CONTACTS) { ContactsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.DEVICE) { DeviceScreen(onBack = { nav.popBackStack() }, onMore = { nav.navigate(Routes.DEVICEPRO) }) }
        composable(Routes.EMERGENCY) { EmergencyScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.DEVICE_USAGE) { DeviceUsageScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.DEVICE_NOTIFICATIONS) { DeviceNotificationsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.DEVICEPRO) { DeviceProScreen(onBack = { nav.popBackStack() }, onOpen = { nav.navigate(it) }) }
        composable(Routes.DEVMODE) {
            if (ui.mode == core.design.UiMode.SIMPLE) {
                AdvancedLockedScreen(ui) { nav.popBackStack() }
            } else {
                DevmodeScreen(onBack = { nav.popBackStack() }, onFeature = { nav.navigate(it) })
            }
        }
        composable(Routes.DIAGNOSTICS) { DiagnosticsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.FAITH) { FaithScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.HEALTHPRO) { LifeScreen(initialTab = 0, onBack = { nav.popBackStack() }) }
        composable(Routes.LEARNPRO) { LifeScreen(initialTab = 1, onBack = { nav.popBackStack() }) }
        composable(Routes.FAITHPRO) { LifeScreen(initialTab = 2, onBack = { nav.popBackStack() }) }
        composable(Routes.LIBRARYPRO) { LifeScreen(initialTab = 3, onBack = { nav.popBackStack() }) }
        composable(Routes.FIREWALL) { FirewallScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.FORUM) { ForumScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.GAME) { GameScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.JOURNAL) { JournalScreen(onBack = { nav.popBackStack() }, onAdd = { nav.navigate(Routes.JOURNAL_EDITOR) }) }
        composable(Routes.JOURNAL_EDITOR) { JournalEditorScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.APPLOCK) { AppLockSettingsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.RIGHTS) {
            RightsScreen(onAccepted = {
                val target = if (store.authToken.isBlank() || !store.onboarded) Routes.AUTH else Routes.HOME
                nav.navigate(target) { popUpTo(Routes.RIGHTS) { inclusive = true } }
            })
        }
        composable(Routes.LEARN) { LearnScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.LIBRARY) {
            LibraryScreen(
                onBack = { nav.popBackStack() },
                onPdf = { nav.navigate(Routes.PDFREADER) },
                onGit = { nav.navigate(Routes.GIT) { launchSingleTop = true } }
            )
        }
        composable(Routes.LICENSE) { LicenseScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.MONEY) {
            MoneyScreen(
                onBack = { nav.popBackStack() },
                onWallets = { nav.navigate(Routes.WALLETS) },
                onMore = { nav.navigate(Routes.MONEYPRO) },
                editLedgerId = core.widget.WidgetRouter.pendingLedgerId.value,
                onEditConsumed = { core.widget.WidgetRouter.pendingLedgerId.value = null }
            )
        }
        composable(Routes.MONEYPRO) { MoneyProScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.PROFILE) { ProfileScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.PDFREADER) { PdfReaderScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.RAIDS) { RaidsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.REWARDS) { RewardsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.SHOP) { ShopScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.SKIN) { SkinScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.SLEEP) { SleepScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.TASKS) { TasksScreen(onBack = { nav.popBackStack() }, onMore = { nav.navigate(Routes.TASKSPRO) }) }
        composable(Routes.TASKSPRO) { TasksProScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.TESTS) {
            if (ui.mode == core.design.UiMode.SIMPLE) {
                AdvancedLockedScreen(ui) { nav.popBackStack() }
            } else {
                TestsScreen(onBack = { nav.popBackStack() })
            }
        }
        composable(Routes.UPDATER) { UpdaterScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.VAULT) { VaultScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.WALLETS) { WalletsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.WATER) { WaterScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.WATCH) { feature.watch.WatchScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.WORKOUTS) { WorkoutsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.AUTH) {
            val initialToken = androidx.compose.runtime.remember { store.authToken }
            val initialAccount = androidx.compose.runtime.remember { store.activeAccountKey }
            val addingAccount = androidx.compose.runtime.remember { initialToken.isNotBlank() && nav.previousBackStackEntry != null }
            AuthGateScreen()
            LaunchedEffect(store.authToken, store.activeAccountKey) {
                if (store.authToken.isNotBlank() && (!addingAccount || store.authToken != initialToken || store.activeAccountKey != initialAccount)) {
                    nav.navigate(if (store.onboarded) Routes.HOME else Routes.INTRO) {
                        popUpTo(Routes.AUTH) { inclusive = true }
                    }
                }
            }
        }
        composable(Routes.DEVICES) {
            DevicesScreen(
                onBack = { nav.popBackStack() },
                onLoggedOut = {
                    nav.navigate(Routes.AUTH) { popUpTo(Routes.HOME) { inclusive = true } }
                }
            )
        }
        composable(Routes.APPS) { AppsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.OTHER_APPS) { feature.apps.SiblingAppsScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.VISIBILITY) { VisibilityScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.MEDIA) { MediaVaultScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.FILES) { FileManagerScreen(onBack = { nav.popBackStack() }) }
        composable(Routes.GIT) {
            if (ui.mode == core.design.UiMode.SIMPLE) {
                AdvancedLockedScreen(ui) { nav.popBackStack() }
            } else {
                GitBookPage(
                    route = GitBookRoutes.OVERVIEW,
                    state = gitState,
                    onBack = { nav.popBackStack() },
                    onPage = { route -> nav.navigate(route) { launchSingleTop = true } },
                    onDetail = { pane -> nav.navigate(GitBookRoutes.detail(pane)) { launchSingleTop = true } }
                )
            }
        }
        // Each book page is registered as its own destination; the shared
        // GitBookState keeps the selected repository while navigating.
        val gitPages = listOf(
            GitBookRoutes.LOCAL,
            GitBookRoutes.GITHUB,
            GitBookRoutes.CHANGES,
            GitBookRoutes.COMMITS,
            GitBookRoutes.BRANCHES,
            GitBookRoutes.HISTORY,
            GitBookRoutes.SYNC,
            GitBookRoutes.BACKUPS,
            GitBookRoutes.MIGRATION,
            GitBookRoutes.QUALITY,
            GitBookRoutes.TAGS,
            GitBookRoutes.SETTINGS
        )
        gitPages.forEach { page ->
            composable(page) {
                if (ui.mode == core.design.UiMode.SIMPLE) {
                    AdvancedLockedScreen(ui) { nav.popBackStack() }
                } else {
                    GitBookPage(
                        route = page,
                        state = gitState,
                        onBack = { nav.popBackStack() },
                        onPage = { target -> nav.navigate(target) { launchSingleTop = true } },
                        onDetail = { pane -> nav.navigate(GitBookRoutes.detail(pane)) { launchSingleTop = true } }
                    )
                }
            }
        }
        composable(GitBookRoutes.DETAIL_PATTERN) { entry ->
            if (ui.mode == core.design.UiMode.SIMPLE) {
                AdvancedLockedScreen(ui) { nav.popBackStack() }
            } else {
                GitDetailHost(
                    pane = entry.arguments?.getString("pane") ?: GitPanes.REPO,
                    state = gitState,
                    onBack = { nav.popBackStack() },
                    onPage = { target -> nav.navigate(target) { launchSingleTop = true } }
                )
            }
        }
    }
}

@Composable
private fun AdvancedLockedScreen(ui: UiState, onBack: () -> Unit) {
    Column(
        Modifier.fillMaxSize().padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            stringResource(R.string.advanced_locked_title),
            style = MaterialTheme.typography.titleLarge
        )
        Text(
            stringResource(R.string.advanced_locked_sub),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Button(onClick = { ui.mode = core.design.UiMode.PROFESSIONAL }) {
            Text(stringResource(R.string.advanced_unlock))
        }
        Button(onClick = onBack) {
            Text(stringResource(R.string.back))
        }
    }
}
// توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
