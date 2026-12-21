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
import '../data/repositories/life_repository_impl.dart';
import '../domain/economy/economy_config.dart';
import '../domain/entities/entities.dart';
import '../domain/entities/life_state.dart';
import '../domain/repositories/life_repository.dart';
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
  final cfg = ref.watch(economyConfigProvider).valueOrNull ?? const EconomyConfig();
  return LifeRules(cfg);
});

final lifeRepositoryProvider = FutureProvider<LifeRepository>((ref) async {
  final dir = await getApplicationDocumentsDirectory();
  return LifeRepositoryImpl(JsonFileStore(File('${dir.path}/state.json')));
});

/// رسالة فشل أخيرة تعرضها الواجهة كـ SnackBar ثم تمسحها.
final lastFailureProvider = StateProvider<Failure?>((_) => null);

/// المتحكم الرئيسي في الحالة — يحمّل، ثم يطبّق use cases، ثم يحفظ (مع تجميع الكتابات).
class LifeController extends AsyncNotifier<LifeState> {
  late LifeRepository _repo;
  Timer? _debounce;

  @override
  Future<LifeState> build() async {
    ref.onDispose(() => _debounce?.cancel());
    _repo = await ref.watch(lifeRepositoryProvider.future);
    final rules = ref.read(lifeRulesProvider);
    final now = ref.read(clockProvider)();
    final loaded = await _repo.load();
    final base = loaded.when(ok: (s) => s, err: (f) {
      ref.read(lastFailureProvider.notifier).state = f;
      return const LifeState();
    });
    // يوم جديد → طاقة كاملة وأرشفة؛ ثم تعبئة تلقائية.
    return rules.refillEnergy(rules.ensureDay(base, now), now);
  }

  LifeState? get _s => state.valueOrNull;

  void _commit(LifeState next) {
    state = AsyncData(next);
    // تأخير بسيط لدمج ضغطات متتالية (مثل زر الماء) في كتابة واحدة.
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () async {
      final r = await _repo.save(next);
      r.when(ok: (_) {}, err: (f) => ref.read(lastFailureProvider.notifier).state = f);
    });
  }

  /// يطبّق عملية قد تفشل؛ يرجع true عند النجاح وينشر الفشل للواجهة.
  bool _apply(Result<LifeState> Function(LifeState s, DateTime now) op) {
    final s = _s;
    if (s == null) return false;
    return op(s, ref.read(clockProvider)()).when(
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
    final s = _s;
    if (s == null) return;
    _commit(op(s, ref.read(clockProvider)()));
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

  // ---- الإعدادات ----
  void setTheme(String key) => _mutate((s, _) => s.copyWith(themeKey: key));
  void setThemeMode(String mode) => _mutate((s, _) => s.copyWith(themeMode: mode));
  void setUiMode(String mode) => _mutate((s, _) => s.copyWith(uiMode: mode));
  void setLang(String lang) => _mutate((s, _) => s.copyWith(lang: lang));
  void completeOnboarding({String name = ''}) =>
      _mutate((s, _) => s.copyWith(onboarded: true, rightsAccepted: true, profileName: name.trim().isEmpty ? s.profileName : name.trim()));
}

final lifeProvider = AsyncNotifierProvider<LifeController, LifeState>(LifeController.new);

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
