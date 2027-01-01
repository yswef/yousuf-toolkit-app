// نقطة تجميع الاعتماديات (Composition root) بواسطة Riverpod.
//
// لماذا Riverpod وليس Bloc؟
//  1) الحالة الأصلية (Store.kt) كائن واحد كبير يتشاركه كل شيء؛ Riverpod يعبّر عن ذلك
//     بـ Notifier واحد + مزوّدات مشتقة (select) بلا boilerplate أحداث/حالات لكل ميزة.
//  2) لا يعتمد على BuildContext → تُختبر المنطق بلا واجهة (ProviderContainer).
//  3) AsyncValue يعطي حالات loading/error جاهزة وموحّدة لكل الشاشات.
//  4) بلا توليد كود (build_runner) فيبقى المشروع قابلاً للبناء مباشرة.
import 'dart:async';
import 'dart:io';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';

import '../core/design/app_theme.dart';
import '../core/design/experience_themes.dart';
import '../core/error/failure.dart';
import '../core/network/api_client.dart';
import '../data/local/json_file_store.dart';
import '../data/remote/auth_api.dart';
import '../data/repositories/account_repository_impl.dart';
import '../data/repositories/journal_repository_impl.dart';
import '../data/repositories/life_repository_impl.dart';
import '../domain/economy/economy_config.dart';
import '../domain/entities/account.dart';
import '../domain/entities/entities.dart';
import '../domain/entities/journal.dart';
import '../domain/entities/life_state.dart';
import '../domain/entities/workout.dart';
import '../domain/repositories/account_repository.dart';
import '../domain/repositories/journal_repository.dart';
import '../domain/repositories/life_repository.dart';
import '../domain/services/workout_tracker.dart';
import '../domain/usecases/account_switcher.dart';
import '../domain/usecases/app_lock.dart';
import '../domain/usecases/life_usecases.dart';

/// الساعة قابلة للاستبدال في الاختبارات.
final clockProvider = Provider<DateTime Function()>((_) => DateTime.now);

final economyConfigProvider = FutureProvider<EconomyConfig>((ref) async {
  try {
    return EconomyConfig.fromJsonString(await rootBundle.loadString('assets/config/app.json'));
  } catch (_) {
    return const EconomyConfig();
  }
});

final lifeRulesProvider = Provider<LifeRules>((ref) {
  // يُستخدم فقط بعد اكتمال economyConfigProvider (نُنتظره صراحة في build() أدناه)،
  // لذا .valueOrNull هنا دائماً محمّل فعلياً لا افتراضياً (يصلح البند 1.4 من مراجعة الكود).
  final cfg = ref.watch(economyConfigProvider).valueOrNull ?? const EconomyConfig();
  return LifeRules(cfg);
});

final lifeRepositoryProvider = FutureProvider<LifeRepository>((ref) async {
  final dir = await getApplicationDocumentsDirectory();
  return LifeRepositoryImpl(JsonFileStore(File('${dir.path}/state.json')));
});

/// مستودع مبدّل الحسابات (AccountSwitcher) — ملف منفصل `accounts.json`،
/// لا علاقة له بـ `state.json` حتى لا يتشابك حذف/تبديل حساب مع بيانات الحياة.
final accountRepositoryProvider = FutureProvider<AccountRepository>((ref) async {
  final dir = await getApplicationDocumentsDirectory();
  return AccountRepositoryImpl(JsonFileStore(File('${dir.path}/accounts.json')));
});

/// متحكم مبدّل الحسابات: يحمّل من accountRepositoryProvider ويحفظ فوراً بعد كل
/// تعديل (بلا تجميع/تأخير كما في LifeController؛ تبديل الحساب نادر الحدوث).
class AccountController extends AsyncNotifier<AccountSwitcher> {
  late AccountRepository _repo;

  @override
  Future<AccountSwitcher> build() async {
    _repo = await ref.watch(accountRepositoryProvider.future);
    final loaded = await _repo.load();
    return loaded.when(ok: (s) => s, err: (f) => throw f);
  }

  Future<bool> _apply(Result<AccountSwitcher> Function(AccountSwitcher s) op) async {
    final raw = state.valueOrNull;
    if (raw == null) return false;
    return op(raw).when(
      ok: (next) {
        state = AsyncData(next);
        unawaited(_repo.save(next));
        return true;
      },
      err: (f) {
        ref.read(lastFailureProvider.notifier).state = f;
        return false;
      },
    );
  }

  Future<bool> switchTo(String id) => _apply((s) => s.switchTo(id));
  Future<bool> addAccount(Account account) => _apply((s) => s.addAccount(account));
  Future<bool> removeAccount(String id) => _apply((s) => s.removeAccount(id));
}

final accountProvider = AsyncNotifierProvider<AccountController, AccountSwitcher>(AccountController.new);

/// مستودع اليوميات — ملف منفصل `journal.json`، بنفس منطق الحدود المتّبع مع
/// الحسابات والتمارين (كل دومين مستقل له ملفه الخاص بدل تضخيم `state.json`).
final journalRepositoryProvider = FutureProvider<JournalRepository>((ref) async {
  final dir = await getApplicationDocumentsDirectory();
  return JournalRepositoryImpl(JsonFileStore(File('${dir.path}/journal.json')));
});

/// متحكم اليوميات: يحمّل كل القيود، ويحفظ القائمة كاملة بعد كل تعديل
/// (نفس نمط AccountController: لا تجميع/تأخير، لأن الكتابة هنا نادرة الحدوث
/// نسبياً — قيد جديد أو تعديل/حذف قيد، لا مزامنة مستمرة كما في LifeState).
class JournalController extends AsyncNotifier<List<JournalEntry>> {
  late JournalRepository _repo;

  @override
  Future<List<JournalEntry>> build() async {
    _repo = await ref.watch(journalRepositoryProvider.future);
    final loaded = await _repo.load();
    return loaded.when(ok: (list) => list, err: (f) => throw f);
  }

  Future<bool> _persist(List<JournalEntry> next) async {
    final saved = await _repo.save(next);
    return saved.when(
      ok: (_) {
        state = AsyncData(next);
        return true;
      },
      err: (f) {
        ref.read(lastFailureProvider.notifier).state = f;
        return false;
      },
    );
  }

  Future<bool> addEntry({
    required String title,
    required String body,
    String mood = '',
    List<String> tags = const [],
  }) {
    final current = state.valueOrNull ?? const <JournalEntry>[];
    final entry = JournalEntry(
      id: DateTime.now().microsecondsSinceEpoch,
      title: title,
      body: body,
      createdAt: DateTime.now().millisecondsSinceEpoch,
      mood: mood,
      tags: tags,
    );
    return _persist([...current, entry]);
  }

  Future<bool> updateEntry(
    int id, {
    String? title,
    String? body,
    String? mood,
    List<String>? tags,
  }) {
    final current = state.valueOrNull ?? const <JournalEntry>[];
    final next = [
      for (final e in current)
        if (e.id == id) e.copyWith(title: title, body: body, mood: mood, tags: tags) else e,
    ];
    return _persist(next);
  }

  Future<bool> deleteEntry(int id) {
    final current = state.valueOrNull ?? const <JournalEntry>[];
    return _persist([
      for (final e in current)
        if (e.id != id) e,
    ]);
  }
}

final journalProvider = AsyncNotifierProvider<JournalController, List<JournalEntry>>(JournalController.new);

/// رسالة فشل أخيرة تعرضها الواجهة كـ SnackBar ثم تمسحها.
final lastFailureProvider = StateProvider<Failure?>((_) => null);

/// المتحكم الرئيسي في الحالة — يحمّل، ثم يطبّق use cases، ثم يحفظ (مع تجميع الكتابات).
class LifeController extends AsyncNotifier<LifeState> {
  late LifeRepository _repo;
  Timer? _debounce;

  LifeState? _pending;

  @override
  Future<LifeState> build() async {
    ref.onDispose(() {
      _debounce?.cancel();
      // لا نُفرّغ _pending هنا لأن ref.read بعد onDispose غير آمن؛ المسار الطبيعي
      // لحفظ آخر تعديل هو flush() المستدعى من مراقب دورة حياة التطبيق (main.dart).
    });
    _repo = await ref.watch(lifeRepositoryProvider.future);
    // ننتظر إعدادات الاقتصاد صراحة بدل قراءتها عبر .valueOrNull (يصلح البند 1.4):
    // هكذا نضمن أن rules أدناه يستخدم القيم الفعلية من app.json لا الافتراضية.
    final cfg = await ref.watch(economyConfigProvider.future);
    final rules = LifeRules(cfg);
    final now = ref.read(clockProvider)();
    final loaded = await _repo.load();
    final base = loaded.when(
      ok: (s) => s,
      err: (f) {
        // لا نبتلع الفشل بحالة فارغة تُحفظ لاحقاً فوق الملف التالف (يصلح البند 1.1 الحرج):
        // رمي الفشل هنا يحوّل build() إلى AsyncError حقيقي، فتُعرض شاشة خطأ الإقلاع
        // في main.dart بدل الاستمرار بصمت ببيانات فارغة.
        throw f;
      },
    );
    // يوم جديد → طاقة كاملة وأرشفة؛ ثم تعبئة تلقائية.
    return rules.refillEnergy(rules.ensureDay(base, now), now);
  }

  LifeState? get _s => state.valueOrNull;

  void _commit(LifeState next) {
    state = AsyncData(next);
    _pending = next;
    // تأخير بسيط لدمج ضغطات متتالية (مثل زر الماء) في كتابة واحدة،
    // مع الاحتفاظ بآخر حالة في _pending حتى لا تُفقد عند قتل التطبيق
    // قبل انتهاء المهلة — يُفرَّغ المعلَّق فوراً عبر flush() (يصلح البند 1.8).
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), _flush);
  }

  /// يحفظ فوراً آخر حالة معلّقة إن وُجدت. يُستدعى من مراقب دورة حياة
  /// التطبيق (paused/inactive/detached) في main.dart حتى لا يضيع آخر
  /// تعديل عند قتل التطبيق أو سحب بطاقته داخل نافذة الـ300ms.
  Future<void> flush() async {
    final p = _pending;
    if (p == null) return;
    _pending = null;
    _debounce?.cancel();
    final r = await _repo.save(p);
    r.when(ok: (_) {}, err: (f) => ref.read(lastFailureProvider.notifier).state = f);
  }

  void _flush() {
    unawaited(flush());
  }

  /// يطبّق عملية قد تفشل؛ يرجع true عند النجاح وينشر الفشل للواجهة.
  /// يمرّ أولاً عبر ensureDay حتى لا تُنسى تهيئة اليوم الجديد قبل أي تعديل
  /// (يصلح البند 1.9: كل مسارات التعديل الآن متسقة بلا استثناء).
  bool _apply(Result<LifeState> Function(LifeState s, DateTime now) op) {
    final raw = _s;
    if (raw == null) return false;
    final now = ref.read(clockProvider)();
    final s = _r.ensureDay(raw, now);
    return op(s, now).when(
      ok: (n) {
        _commit(n);
        return true;
      },
      err: (f) {
        ref.read(lastFailureProvider.notifier).state = f;
        return false;
      },
    );
  }

  void _mutate(LifeState Function(LifeState s, DateTime now) op) {
    final raw = _s;
    if (raw == null) return;
    final now = ref.read(clockProvider)();
    final s = _r.ensureDay(raw, now);
    _commit(op(s, now));
  }

  LifeRules get _r => ref.read(lifeRulesProvider);

  // ---- المهام ----
  bool addTask(String title,
          {String note = '', Priority priority = Priority.normal, int dueAt = 0, RepeatRule repeat = RepeatRule.none}) =>
      _apply((s, n) => _r.addTask(s, n, title: title, note: note, priority: priority, dueAt: dueAt, repeat: repeat));
  bool toggleTask(int id) => _apply((s, n) => _r.toggleTask(s, id, n));
  bool postponeTask(int id) => _apply((s, n) => _r.postponeTask(s, id, n));
  void deleteTask(int id) => _mutate((s, _) => _r.deleteTask(s, id));
  void restoreTask(Task t) => _mutate((s, _) => _r.restoreTask(s, t));

  // ---- العادات ----
  bool addHabit(String title) => _apply((s, _) => _r.addHabit(s, title));
  bool checkHabit(int id) => _apply((s, n) => _r.checkHabit(s, id, n));

  // ---- المال ----
  bool addLedger({
    required String title,
    required double amount,
    required bool income,
    required String category,
    String currency = 'YER',
    String note = '',
  }) =>
      _apply((s, n) => _r.addLedger(s, n,
          title: title, amount: amount, income: income, category: category, currency: currency, note: note));
  bool deleteLedger(int id) => _apply((s, _) => _r.deleteLedger(s, id));

  // ---- الماء والصلاة ----
  void addWater(int ml) => _mutate((s, n) => _r.addWater(s, ml, n));
  bool togglePrayer(String key) => _apply((s, n) => _r.togglePrayer(s, key, n));

  // ---- النوم (Sleep) ----
  bool addSleep({required int bedAt, required int wakeAt, int quality = 3, String note = ''}) =>
      _apply((s, n) => _r.addSleep(s, n, bedAt: bedAt, wakeAt: wakeAt, quality: quality, note: note));

  // ---- الإعدادات ----
  void setTheme(String key) => _mutate((s, _) => s.copyWith(themeKey: key));
  void setThemeMode(String mode) => _mutate((s, _) => s.copyWith(themeMode: mode));
  void setUiMode(String mode) => _mutate((s, _) => s.copyWith(uiMode: mode));
  void setLang(String lang) => _mutate((s, _) => s.copyWith(lang: lang));

  // ---- بوابة التوجيه الرباعية (rights → auth/onboarded → licenseCode → intro) ----
  /// شاشة الشروط والأحكام (Rights): قبول لمرة واحدة، أول بوابة في `resolveRoute`.
  void acceptRights() => _mutate((s, _) => s.copyWith(rightsAccepted: true));

  /// شاشة الدخول/الترحيب (Auth): تكتمل بإنشاء/تسجيل حساب أو المتابعة بدون حساب.
  /// لا تَلمس `rightsAccepted` — تلك مسؤولية شاشة الشروط التي تسبقها دائماً.
  void completeOnboarding({String name = ''}) =>
      _mutate((s, _) => s.copyWith(onboarded: true, profileName: name.trim().isEmpty ? s.profileName : name.trim()));

  /// شاشة المقدّمة (Intro): تفعيل كود ترخيص حقيقي، أو المتابعة بوضع مجاني.
  /// وضع «FREE» قرار منتجي مؤقت موثَّق هنا: يسمح بإكمال البوابة محلياً دون
  /// طرف خادم ترخيص متصل بعد؛ يُستبدل متى رُبط Flutter بـ `/api/license.php`
  /// الذي أنجزه الفريق الآخر فعلياً (انظر 02-application-control-panel).
  void activateLicense(String code) {
    final trimmed = code.trim();
    if (trimmed.isEmpty) return;
    _mutate((s, _) => s.copyWith(licenseCode: trimmed));
  }

  void continueWithFreeTier() => _mutate((s, _) => s.copyWith(licenseCode: 'FREE'));

  // ---- قفل التطبيق (AppLock) — منطق AppLock الخالص في domain/usecases/app_lock.dart ----
  /// يضبط PIN جديداً أو يغيّر الحالي. يرجع false مع نشر Failure('pin_invalid') إن كان غير صالح.
  bool setAppLockPin(String pin) => _apply((s, _) => const AppLock().setPin(s, pin));

  void clearAppLockPin() => _mutate((s, _) => const AppLock().clearPin(s));

  bool verifyAppLockPin(String pin) => const AppLock().isUnlocked(_s ?? const LifeState(), pin);

  /// زيادة نقاط مباشرة بلا قاعدة اقتصاد إضافية (لا تكلفة طاقة، لا تأثير تتابع) —
  /// يُستخدم حالياً فقط من WorkoutController (تتبّع التمارين منفصل عن LifeState
  /// نفسه في ملفّه الخاص workouts.json). إن اكتسب تتبّع التمارين قواعد اقتصاد
  /// أعمق لاحقاً، الأنسب نقل هذا إلى دالة عامة في LifeRules (domain) بدل هذا
  /// المدخل المباشر المحصور هنا عمداً.
  void addRawPoints(int v) => _mutate((s, _) => s.copyWith(points: s.points + v));
}

final lifeProvider = AsyncNotifierProvider<LifeController, LifeState>(LifeController.new);

/// تتبّع تقدّم التمارين — ملف منفصل `workouts.json`، بنفس نمط AccountController
/// (منطق الحساب نفسه WorkoutTracker من domain/services بلا أي تعديل عليه).
class WorkoutController extends AsyncNotifier<List<ExerciseProgress>> {
  late JsonFileStore _store;

  @override
  Future<List<ExerciseProgress>> build() async {
    final dir = await getApplicationDocumentsDirectory();
    _store = JsonFileStore(File('${dir.path}/workouts.json'));
    final json = await _store.read();
    final raw = (json?['progress'] as List?) ?? const [];
    return [for (final e in raw) ExerciseProgress.fromJson(e as Map<String, Object?>)];
  }

  /// يسجّل جلسة تمرين، يحفظها، ويمنح نقاط التمرين داخل LifeState نفسه
  /// (مصدر الحقيقة الوحيد للنقاط) عبر LifeController.addRawPoints.
  Future<void> recordSession(String exerciseId, {int seconds = 0}) async {
    final cfg = await ref.read(economyConfigProvider.future);
    final tracker = WorkoutTracker(cfg);
    final current = state.valueOrNull ?? const <ExerciseProgress>[];
    final (next, points) =
        tracker.recordSession(current, exerciseId, DateTime.now().millisecondsSinceEpoch, seconds: seconds);
    state = AsyncData(next);
    try {
      await _store.write({'progress': [for (final p in next) p.toJson()]});
    } catch (_) {
      // تتبّع التمارين ثانوي: فشل حفظ عابر لا يستحق مقاطعة تجربة المستخدم هنا.
    }
    ref.read(lifeProvider.notifier).addRawPoints(points);
  }
}

final workoutProvider = AsyncNotifierProvider<WorkoutController, List<ExerciseProgress>>(WorkoutController.new);

/// هل الجلسة الحالية مقفلة؟ `true` افتراضياً عند كل إقلاع بارد؛ تُقفَل ثانيةً
/// عند تعليق/إيقاف التطبيق (main.dart) إن كان appLockEnabled — راجع router.dart
/// لرؤية كيف تتحوّل هذه الحالة إلى توجيه فعلي لشاشة AppLockScreen.
final sessionLockedProvider = StateProvider<bool>((_) => true);

// ---- مزوّدات مشتقة (تعيد البناء فقط عند تغيّر القيمة المحددة) ----
final experienceProvider = Provider<ExperienceTheme>(
  (ref) => ExperienceCatalog.of(ref.watch(lifeProvider.select((s) => s.valueOrNull?.themeKey ?? 'neon'))),
);

final themeModeProvider = Provider<ThemeMode>((ref) {
  switch (ref.watch(lifeProvider.select((s) => s.valueOrNull?.themeMode ?? 'system'))) {
    case 'light':
      return ThemeMode.light;
    case 'dark':
      return ThemeMode.dark;
    default:
      return ThemeMode.system;
  }
});

final uiModeProvider = Provider<UiMode>((ref) =>
    ref.watch(lifeProvider.select((s) => s.valueOrNull?.uiMode ?? 'professional')) == 'simple'
        ? UiMode.simple
        : UiMode.professional);

final langProvider =
    Provider<String>((ref) => ref.watch(lifeProvider.select((s) => s.valueOrNull?.lang ?? 'ar')));

// ---- الشبكة ----
final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());
final authApiProvider = Provider<AuthApi>((ref) => AuthApi(ref.watch(apiClientProvider)));

/// حالة الاتصال: true = متصل.
final onlineProvider = StreamProvider<bool>((ref) async* {
  final c = Connectivity();
  bool ok(List<ConnectivityResult> r) => r.any((x) => x != ConnectivityResult.none);
  yield ok(await c.checkConnectivity());
  yield* c.onConnectivityChanged.map(ok);
});
