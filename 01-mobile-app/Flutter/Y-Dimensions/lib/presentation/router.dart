// التنقّل بـ go_router: تنقّل تصريحي، روابط عميقة، وحراس (guards) مركزية.
//
// البوابة الرباعية الآن موصولة فعلياً عبر `resolveRoute` (lib/domain/usecases/
// routing_gate.dart، مع اختباره في test/domain/routing_gate_test.dart):
//   !rightsAccepted → RIGHTS ; !onboarded → AUTH ; licenseCode غير فارغ → HOME ;
//   وإلا → INTRO.
// كل شاشة من شاشات البوابة (rights/welcome-auth/intro) تستدعي مُغيّراً مخصصاً
// في providers.dart (acceptRights/completeOnboarding/activateLicense أو
// continueWithFreeTier) ثم تُغادر عبر context.go — الـ redirect أدناه يعيد
// توجيه أي محاولة وصول مباشر (رابط عميق، رجوع المتصفح) إلى المرحلة الصحيحة.
//
// فوق البوابة الرباعية توجد بوابة إضافية مستقلة (AppLock): إن وصل المستخدم
// فعلاً للرئيسية (home) لكن appLockEnabled=true وجلسته الحالية مقفلة
// (sessionLockedProvider في providers.dart، تُعاد true عند كل إقلاع بارد وعند
// تعليق التطبيق في main.dart)، يُحوَّل إلى Routes.appLock حتى يُدخل PIN صحيحاً.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/l10n/strings.dart';
import '../domain/entities/life_state.dart';
import '../domain/usecases/routing_gate.dart';

import 'features/auth/app_lock_screen.dart';
import 'features/auth/auth_screen.dart';
import 'features/auth/intro_screen.dart';
import 'features/auth/rights_screen.dart';
import 'features/auth/welcome_screen.dart';
import 'features/faith/prayer_screen.dart';
import 'features/money/money_screen.dart';
import 'features/settings/settings_screen.dart';
import 'features/journal/journal_screen.dart';
import 'features/sleep/sleep_screen.dart';
import 'features/tasks/habits_screen.dart';
import 'features/tasks/tasks_screen.dart';
import 'features/today/today_screen.dart';
import 'features/tools/tools_screen.dart';
import 'features/water/water_screen.dart';
import 'features/workouts/workouts_screen.dart';
import 'providers.dart';
import 'shell/home_shell.dart';

abstract final class Routes {
  static const rights = '/rights';
  static const welcome = '/welcome';
  static const auth = '/auth';
  static const intro = '/intro';
  static const appLock = '/applock';
  static const today = '/today';
  static const tasks = '/tasks';
  static const money = '/money';
  static const tools = '/tools';
  static const water = '/water';
  static const prayer = '/prayer';
  static const habits = '/habits';
  static const sleep = '/sleep';
  static const workouts = '/workouts';
  static const journal = '/journal';
  static const settings = '/settings';

  /// الشاشات الواقعة ضمن تسلسل البوابة نفسها (لا إعادة توجيه بينها قسرياً).
  static const _gateLocations = {rights, welcome, auth, intro};
}

final _rootKey = GlobalKey<NavigatorState>(debugLabel: 'root');

final routerProvider = Provider<GoRouter>((ref) {
  // يُعيد تقييم الـ redirect عند تغيّر أي حقل من حقول البوابة الرباعية فقط.
  final refresh = ValueNotifier<int>(0);
  ref.listen(
    lifeProvider.select((s) => (
          s.isLoading,
          s.valueOrNull?.rightsAccepted,
          s.valueOrNull?.onboarded,
          s.valueOrNull?.licenseCode,
          s.valueOrNull?.appLockEnabled,
        )),
    (_, __) => refresh.value++,
  );
  ref.listen(sessionLockedProvider, (_, __) => refresh.value++);
  ref.onDispose(refresh.dispose);

  return GoRouter(
    navigatorKey: _rootKey,
    initialLocation: Routes.today,
    refreshListenable: refresh,
    redirect: (context, state) {
      final life = ref.read(lifeProvider);
      if (life.isLoading && !life.hasValue) return null; // شاشة التحميل تُعرض من MaterialApp.builder
      final loc = state.matchedLocation;
      // مرحلة auth تغطّيها شاشتان (ترحيب بلا حساب، أو تسجيل دخول صريح)؛ أي
      // منهما يُرضي البوابة، فلا نُعيد توجيه من إحداهما إلى الأخرى قسراً.
      final (gateLoc, allowed) = switch (resolveRoute(life.valueOrNull ?? const LifeState())) {
        RouteDestination.rights => (Routes.rights, const {Routes.rights}),
        RouteDestination.auth => (Routes.welcome, const {Routes.welcome, Routes.auth}),
        RouteDestination.intro => (Routes.intro, const {Routes.intro}),
        RouteDestination.home => (null, const <String>{}),
      };
      // لم تكتمل البوابة بعد: أي محاولة وصول لمسار خارج مرحلتها الحالية تُعاد
      // إلى الشاشة الصحيحة (رابط عميق، إعادة فتح التطبيق، أو زر رجوع المتصفح).
      if (gateLoc != null && !allowed.contains(loc)) return gateLoc;
      // اكتملت البوابة فعلاً (licenseCode غير فارغ) لكن المستخدم ما زال على
      // إحدى شاشاتها (مثلاً بعد ضغط تفعيل مباشرة قبل أن يصل context.go): وجّهه للرئيسية.
      if (gateLoc == null && Routes._gateLocations.contains(loc)) return Routes.today;
      // بوابة AppLock (مستقلة عن البوابة الرباعية، تُفحص فقط بعد الوصول لـ home).
      final appLockEnabled = life.valueOrNull?.appLockEnabled ?? false;
      final sessionLocked = ref.read(sessionLockedProvider);
      if (gateLoc == null && appLockEnabled && sessionLocked && loc != Routes.appLock) {
        return Routes.appLock;
      }
      if (gateLoc == null && loc == Routes.appLock && !(appLockEnabled && sessionLocked)) {
        return Routes.today;
      }
      return null;
    },
    routes: [
      GoRoute(path: Routes.rights, builder: (_, __) => const RightsScreen()),
      GoRoute(path: Routes.welcome, builder: (_, __) => const WelcomeScreen()),
      GoRoute(path: Routes.auth, builder: (_, __) => const AuthScreen()),
      GoRoute(path: Routes.intro, builder: (_, __) => const IntroScreen()),
      GoRoute(path: Routes.appLock, builder: (_, __) => const AppLockScreen()),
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
      GoRoute(path: Routes.sleep, builder: (_, __) => const SleepScreen()),
      GoRoute(path: Routes.workouts, builder: (_, __) => const WorkoutsScreen()),
      GoRoute(path: Routes.journal, builder: (_, __) => const JournalScreen()),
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
