// ترميز LifeState ⇄ JSON. نحافظ على أسماء الحقول المتوافقة مع state.json الأصلي
// حيثما أمكن، ونضيف `schema` لتمكين ترحيل لاحق.
import '../../core/l10n/supported_locales.dart';
import '../../domain/entities/entities.dart';
import '../../domain/entities/life_state.dart';
import '../../domain/entities/sleep.dart';

const int kSchemaVersion = 1;

Map<String, Object?> encodeLifeState(LifeState s) => {
      'schema': kSchemaVersion,
      'onboarded': s.onboarded,
      'rightsAccepted': s.rightsAccepted,
      'points': s.points,
      'xp': s.xp,
      'energy': s.energy,
      'energyDay': s.energyDay,
      'energyTankBonus': s.energyTankBonus,
      'energyUpdatedAt': s.energyUpdatedAt,
      'tasks': s.tasks.map((e) => e.toJson()).toList(),
      'taskArchive': s.taskArchive.map((e) => e.toJson()).toList(),
      'ledger': s.ledger.map((e) => e.toJson()).toList(),
      'habits': s.habits.map((e) => e.toJson()).toList(),
      'wallets': s.wallets.map((e) => e.toJson()).toList(),
      'water': s.water,
      'waterGoalMlOverride': s.waterGoalMlOverride,
      'prayers': s.prayers.map((k, v) => MapEntry(k, v.toList())),
      'faithDays': s.faithDays.toList(),
      'prayerCity': s.prayerCity,
      'prayerLat': s.prayerLat,
      'prayerLng': s.prayerLng,
      'profileName': s.profileName,
      'profileAge': s.profileAge,
      'profileGender': s.profileGender,
      'licenseCode': s.licenseCode,
      'appLockEnabled': s.appLockEnabled,
      'appLockPinHash': s.appLockPinHash,
      'unlockedAchievements': s.unlockedAchievements.toList(),
      'purchasedShopItems': s.purchasedShopItems.toList(),
      'sleepLog': s.sleepLog.map((e) => e.toJson()).toList(),
      'accent': s.themeKey,
      'themeMode': s.themeMode,
      'uiMode': s.uiMode,
      'lang': s.lang,
      'seq': s.seq,
    };

/// عناصر القوائم التالفة تُتجاهل فرادى بدل إسقاط القائمة كلها.
List<T> _list<T>(Object? v, T Function(Map<String, Object?>) f) {
  final out = <T>[];
  if (v is! List) return out;
  for (final e in v) {
    if (e is! Map<String, Object?>) continue;
    try {
      out.add(f(e));
    } catch (_) {
      // عنصر تالف: تخطَّه.
    }
  }
  return out;
}

/// فكّ الترميز متسامح: أي حقل ناقص/تالف يأخذ قيمته الافتراضية بدل إسقاط كل الحالة.
LifeState decodeLifeState(Map<String, Object?> j) {
  const d = LifeState();
  int i(String k, int def) => j[k] is num ? (j[k]! as num).toInt() : def;
  double f(String k, double def) => j[k] is num ? (j[k]! as num).toDouble() : def;
  String s(String k, String def) => j[k] is String ? j[k]! as String : def;
  bool b(String k, bool def) => j[k] is bool ? j[k]! as bool : def;
  // تحقق من القيم المسموحة عند فكّ الترميز (يصلح البند 1.5): قيمة قديمة/تالفة
  // مثل themeMode="auto" أو lang="fr" كانت تمرّ خاماً فتكسر SegmentedButton في
  // شاشة الإعدادات لأنها لا تقابل أي ButtonSegment معروف.
  String enumStr(String k, Set<String> allowed, String def) =>
      j[k] is String && allowed.contains(j[k]) ? j[k]! as String : def;
  // تحقق من صحة إحداثية جغرافية محدودة (يصلح البند 1.11): قيمة NaN/Infinity
  // أو خارج نطاق -90..90 / -180..180 كانت تتسرّب حتى `.truncate()` في حساب
  // مواقيت الصلاة فترمي UnsupportedError أثناء بناء الشاشة.
  double coord(String k, double def, double lo, double hi) {
    final v = j[k];
    return v is num && v.isFinite && v >= lo && v <= hi ? v.toDouble() : def;
  }

  final rawWater = j['water'];
  final water = <String, int>{
    if (rawWater is Map<String, Object?>)
      for (final e in rawWater.entries)
        if (e.value is num) e.key: (e.value! as num).toInt(),
  };
  final rawPrayers = j['prayers'];
  final prayers = <String, Set<String>>{
    if (rawPrayers is Map<String, Object?>)
      for (final e in rawPrayers.entries)
        if (e.value is List) e.key: {for (final p in e.value! as List<Object?>) p.toString()},
  };
  final rawFaith = j['faithDays'];

  final rawUnlocked = j['unlockedAchievements'];
  final rawPurchased = j['purchasedShopItems'];
  final rawSleep = j['sleepLog'];

  return LifeState(
    onboarded: b('onboarded', d.onboarded),
    rightsAccepted: b('rightsAccepted', d.rightsAccepted),
    points: i('points', d.points),
    xp: i('xp', d.xp),
    energy: i('energy', d.energy),
    energyDay: s('energyDay', d.energyDay),
    energyTankBonus: i('energyTankBonus', d.energyTankBonus),
    energyUpdatedAt: i('energyUpdatedAt', d.energyUpdatedAt),
    tasks: _list(j['tasks'], Task.fromJson),
    taskArchive: _list(j['taskArchive'], Task.fromJson),
    ledger: _list(j['ledger'], LedgerEntry.fromJson),
    habits: _list(j['habits'], Habit.fromJson),
    wallets: _list(j['wallets'], Wallet.fromJson),
    water: water,
    waterGoalMlOverride: i('waterGoalMlOverride', 0),
    prayers: prayers,
    faithDays: {if (rawFaith is List) for (final x in rawFaith) x.toString()},
    prayerCity: s('prayerCity', d.prayerCity),
    prayerLat: coord('prayerLat', d.prayerLat, -90, 90),
    prayerLng: coord('prayerLng', d.prayerLng, -180, 180),
    profileName: s('profileName', d.profileName),
    profileAge: i('profileAge', d.profileAge),
    profileGender: s('profileGender', d.profileGender),
    licenseCode: s('licenseCode', d.licenseCode),
    appLockEnabled: b('appLockEnabled', d.appLockEnabled),
    appLockPinHash: s('appLockPinHash', d.appLockPinHash),
    unlockedAchievements: {
      if (rawUnlocked is List) for (final x in rawUnlocked) x.toString(),
    },
    purchasedShopItems: {
      if (rawPurchased is List) for (final x in rawPurchased) x.toString(),
    },
    sleepLog: _list(rawSleep, SleepEntry.fromJson),
    themeKey: s('accent', d.themeKey),
    themeMode: enumStr('themeMode', const {'system', 'light', 'dark'}, d.themeMode),
    uiMode: enumStr('uiMode', const {'simple', 'professional'}, d.uiMode),
    // يُقرأ من سجل اللغات المدعومة نفسه (supported_locales.dart) بدل مجموعة
    // ثابتة هنا، فإضافة لغة جديدة تبقى تعديل سطر واحد في مكان واحد فقط.
    lang: enumStr('lang', {for (final l in kSupportedLocales) l.code}, d.lang),
    seq: i('seq', d.seq),
  );
}
