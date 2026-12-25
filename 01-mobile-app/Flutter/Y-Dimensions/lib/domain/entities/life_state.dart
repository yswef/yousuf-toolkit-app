// LifeState: الحالة غير القابلة للتغيير (immutable) التي كانت تعيش داخل Store.kt.
// كل حالات الاستخدام (use cases) هي دوال نقية: LifeState → Result<LifeState>،
// فتصبح قابلة للاختبار بلا Flutter ولا تخزين.
import 'package:flutter/foundation.dart' show immutable;

import 'entities.dart';
import 'sleep.dart';

@immutable
class LifeState {
  const LifeState({
    this.onboarded = false,
    this.rightsAccepted = false,
    this.points = 0,
    this.xp = 0,
    this.energy = 100,
    this.energyDay = '',
    this.energyTankBonus = 0,
    this.energyUpdatedAt = 0,
    this.tasks = const [],
    this.taskArchive = const [],
    this.ledger = const [],
    this.habits = const [],
    this.wallets = const [],
    this.water = const {},
    this.waterGoalMlOverride = 0,
    this.prayers = const {},
    this.faithDays = const {},
    this.prayerCity = 'صنعاء',
    this.prayerLat = 15.3694,
    this.prayerLng = 44.1910,
    this.profileName = '',
    this.profileAge = 0,
    this.profileGender = '',
    this.licenseCode = '',
    this.appLockEnabled = false,
    this.appLockPinHash = '',
    this.unlockedAchievements = const {},
    this.purchasedShopItems = const {},
    this.sleepLog = const [],
    this.themeKey = 'neon',
    this.themeMode = 'system',
    this.uiMode = 'professional',
    this.lang = 'ar',
    this.seq = 1,
  });

  final bool onboarded;
  final bool rightsAccepted;

  final int points;
  final int xp;
  final int energy;
  final String energyDay;
  final int energyTankBonus;
  final int energyUpdatedAt;

  final List<Task> tasks;
  final List<Task> taskArchive;
  final List<LedgerEntry> ledger;
  final List<Habit> habits;
  final List<Wallet> wallets;

  /// ماء بالمللتر لكل يوم (yyyy-MM-dd).
  final Map<String, int> water;
  final int waterGoalMlOverride;

  /// الصلوات المؤداة لكل يوم، وأيام اكتمال الصلوات (لمنح النقاط مرة واحدة).
  final Map<String, Set<String>> prayers;
  final Set<String> faithDays;
  final String prayerCity;
  final double prayerLat;
  final double prayerLng;

  final String profileName;
  final int profileAge;
  final String profileGender;

  /// رمز الترخيص (licenseCode): إن لم يكن فارغاً فُضِلت الشاشة الرئيسية.
  final String licenseCode;

  /// قفل التطبيق (AppLock): هل PIN مفعّل، وما تجزئة PIN المخزَّنة ("salt:hash").
  final bool appLockEnabled;
  final String appLockPinHash;

  /// الإنجازات المفتوحة فعلاً (معرّفات من kAchievements).
  final Set<String> unlockedAchievements;

  /// عناصر المتجر المملوكة (معرّفات من kShopItems).
  final Set<String> purchasedShopItems;

  /// سجلّ النوم (اقرأ/اكتب فقط عبر addSleep).
  final List<SleepEntry> sleepLog;

  final String themeKey;

  /// 'system' | 'light' | 'dark'
  final String themeMode;

  /// 'simple' | 'professional'
  final String uiMode;
  final String lang;

  /// عدّاد المعرّفات التالي (يطابق seq في Store.kt).
  final int seq;

  LifeState copyWith({
    bool? onboarded,
    bool? rightsAccepted,
    int? points,
    int? xp,
    int? energy,
    String? energyDay,
    int? energyTankBonus,
    int? energyUpdatedAt,
    List<Task>? tasks,
    List<Task>? taskArchive,
    List<LedgerEntry>? ledger,
    List<Habit>? habits,
    List<Wallet>? wallets,
    Map<String, int>? water,
    int? waterGoalMlOverride,
    Map<String, Set<String>>? prayers,
    Set<String>? faithDays,
    String? prayerCity,
    double? prayerLat,
    double? prayerLng,
    String? profileName,
    int? profileAge,
    String? profileGender,
    String? licenseCode,
    bool? appLockEnabled,
    String? appLockPinHash,
    Set<String>? unlockedAchievements,
    Set<String>? purchasedShopItems,
    List<SleepEntry>? sleepLog,
    String? themeKey,
    String? themeMode,
    String? uiMode,
    String? lang,
    int? seq,
  }) =>
      LifeState(
        onboarded: onboarded ?? this.onboarded,
        rightsAccepted: rightsAccepted ?? this.rightsAccepted,
        points: points ?? this.points,
        xp: xp ?? this.xp,
        energy: energy ?? this.energy,
        energyDay: energyDay ?? this.energyDay,
        energyTankBonus: energyTankBonus ?? this.energyTankBonus,
        energyUpdatedAt: energyUpdatedAt ?? this.energyUpdatedAt,
        tasks: tasks ?? this.tasks,
        taskArchive: taskArchive ?? this.taskArchive,
        ledger: ledger ?? this.ledger,
        habits: habits ?? this.habits,
        wallets: wallets ?? this.wallets,
        water: water ?? this.water,
        waterGoalMlOverride: waterGoalMlOverride ?? this.waterGoalMlOverride,
        prayers: prayers ?? this.prayers,
        faithDays: faithDays ?? this.faithDays,
        prayerCity: prayerCity ?? this.prayerCity,
        prayerLat: prayerLat ?? this.prayerLat,
        prayerLng: prayerLng ?? this.prayerLng,
        profileName: profileName ?? this.profileName,
        profileAge: profileAge ?? this.profileAge,
        profileGender: profileGender ?? this.profileGender,
        licenseCode: licenseCode ?? this.licenseCode,
        appLockEnabled: appLockEnabled ?? this.appLockEnabled,
        appLockPinHash: appLockPinHash ?? this.appLockPinHash,
        unlockedAchievements: unlockedAchievements ?? this.unlockedAchievements,
        purchasedShopItems: purchasedShopItems ?? this.purchasedShopItems,
        sleepLog: sleepLog ?? this.sleepLog,
        themeKey: themeKey ?? this.themeKey,
        themeMode: themeMode ?? this.themeMode,
        uiMode: uiMode ?? this.uiMode,
        lang: lang ?? this.lang,
        seq: seq ?? this.seq,
      );

  // ---- قيم مشتقة (تطابق Store.kt) ----
  int level(int xpPerLevel) => xpPerLevel <= 0 ? 1 : xp ~/ xpPerLevel + 1;
  double levelProgress(int xpPerLevel) =>
      xpPerLevel <= 0 ? 0 : (xp % xpPerLevel) / xpPerLevel;
  int energyMax(int base) => base + energyTankBonus;

  /// هدف الماء اليومي (مل): يدوي إن وُجد (≥500) وإلا من العمر/الجنس، وإلا 2000.
  int get waterGoalMl {
    if (waterGoalMlOverride >= 500) return waterGoalMlOverride;
    if (profileAge >= 1 && profileAge <= 17) return 1600;
    if (profileAge >= 65) return 2000;
    if (profileGender.toLowerCase() == 'female') return 2000;
    if (profileGender.isNotEmpty) return 2500;
    return 2000;
  }
}
