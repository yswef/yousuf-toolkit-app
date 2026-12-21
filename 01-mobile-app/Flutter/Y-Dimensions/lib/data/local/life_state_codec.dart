// ترميز LifeState ⇄ JSON. نحافظ على أسماء الحقول المتوافقة مع state.json الأصلي
// حيثما أمكن، ونضيف `schema` لتمكين ترحيل لاحق.
import '../../domain/entities/entities.dart';
import '../../domain/entities/life_state.dart';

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
        if (e.value is List) e.key: {for (final p in e.value! as List) p.toString()},
  };
  final rawFaith = j['faithDays'];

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
    prayerLat: f('prayerLat', d.prayerLat),
    prayerLng: f('prayerLng', d.prayerLng),
    profileName: s('profileName', d.profileName),
    profileAge: i('profileAge', d.profileAge),
    profileGender: s('profileGender', d.profileGender),
    themeKey: s('accent', d.themeKey),
    themeMode: s('themeMode', d.themeMode),
    uiMode: s('uiMode', d.uiMode),
    lang: s('lang', d.lang),
    seq: i('seq', d.seq),
  );
}
