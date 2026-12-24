// التنقّل بـ go_router: تنقّل تصريحي، روابط عميقة، وحراس (guards) مركزية.
//
// ملاحظة دقة (تصحيح للبند 7.2 من مراجعة الكود): الحارس أدناه يفحص `onboarded`
// فقط، وهو تبسيط مقصود للمرحلة الحالية — وليس تطابقاً كاملاً مع تسلسل
// `startDestination` الرباعي الحقيقي في `NavGraph.kt` الأصلي:
//   !rightsAccepted → RIGHTS ; authToken فارغ/!onboarded → AUTH ;
//   licenseCode غير فارغ → HOME ; وإلا → INTRO.
// `LifeState` الحالي لا يحمل بعد حقول `authToken`/`licenseCode` المنفصلة
// (المصادقة نفسها غير موصولة شبكياً بعد — انظر docs/inventory وقسم المصادقة)،
// فتأجيل البوابة الكاملة حتى تُربط المصادقة والترخيص فعلياً أصدق من ادّعاء
// تطابق غير موجود في الكود.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/l10n/strings.dart';

import 'features/auth/auth_screen.dart';
import 'features/auth/welcome_screen.dart';
import 'features/faith/prayer_screen.dart';
import 'features/money/money_screen.dart';
import 'features/settings/settings_screen.dart';
import 'features/tasks/habits_screen.dart';
import 'features/tasks/tasks_screen.dart';
import 'features/today/today_screen.dart';
import 'features/tools/tools_screen.dart';
import 'features/water/water_screen.dart';
import 'providers.dart';
import 'shell/home_shell.dart';

abstract final class Routes {
  static const welcome = '/welcome';
  static const auth = '/auth';
  static const today = '/today';
  static const tasks = '/tasks';
  static const money = '/money';
  static const tools = '/tools';
  static const water = '/water';
  static const prayer = '/prayer';
  static const habits = '/habits';
  static const settings = '/settings';
}

final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  // يُعيد تقييم الـ redirect عند تغيّر حالة التحميل/البداية فقط.
  final refresh = ValueNotifier<int>(0);
  ref.listen(lifeProvider.select((s) => (s.isLoading, s.valueOrNull?.onboarded)), (_, __) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: Routes.today,
    refreshListenable: refresh,
    redirect: (context, state) {
      final life = ref.read(lifeProvider);
      if (life.isLoading && !life.hasValue) return null; // شاشة التحميل تُعرض من MaterialApp.builder
      final onboarded = life.valueOrNull?.onboarded ?? false;
      final loc = state.matchedLocation;
      if (!onboarded && loc != Routes.welcome && loc != Routes.auth) return Routes.welcome;
      if (onboarded && loc == Routes.welcome) return Routes.today;
      return null;
    },
    routes: [
      GoRoute(path: Routes.welcome, builder: (_, __) => const WelcomeScreen()),
      GoRoute(path: Routes.auth, builder: (_, __) => const AuthScreen()),
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => HomeShell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: Routes.today, builder: (_, __) => const TodayScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: Routes.tasks, builder: (_, __) => const TasksScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: Routes.money, builder: (_, __) => const MoneyScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: Routes.tools, builder: (_, __) => const ToolsScreen())]),
        ],
      ),
      GoRoute(path: Routes.water, builder: (_, __) => const WaterScreen()),
      GoRoute(path: Routes.prayer, builder: (_, __) => const PrayerScreen()),
      GoRoute(path: Routes.habits, builder: (_, __) => const HabitsScreen()),
      GoRoute(path: Routes.settings, builder: (_, __) => const SettingsScreen()),
    ],
    // نعرض رسالة مُترجمة عامة بدل نص الاستثناء الداخلي الخام بالإنجليزية
    // (يصلح البند 4.6 من مراجعة الكود)؛ تفصيل الاستثناء يبقى متاحاً فقط في
    // سجلات التصحيح عبر debugPrint لمن يحقق لاحقاً.
    errorBuilder: (context, state) {
      if (state.error != null) debugPrint('router error: ${state.error}');
      return Scaffold(body: Center(child: Text(context.l.t('error_generic'))));
    },
  );
});
