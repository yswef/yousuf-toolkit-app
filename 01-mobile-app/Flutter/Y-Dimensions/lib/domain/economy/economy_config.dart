// إعدادات الاقتصاد (طاقة/نقاط/مستويات) — تُقرأ من assets/config/app.json
// وهو نفس الملف المشترك مع النسخة الأصلية (06-shared-components/config/app.json).
import 'dart:convert';

import 'package:flutter/foundation.dart' show immutable;

@immutable
class EconomyConfig {
  const EconomyConfig({
    this.energyMax = 100,
    this.energyCost = 10,
    this.restGain = 20,
    this.pointsTask = 10,
    this.pointsWorkout = 15,
    this.pointsWater = 5,
    this.pointsFaith = 20,
    this.pointsLearn = 10,
    this.pointsReading = 5,
    this.pointsSleep = 5,
    this.xpPerLevel = 100,
    this.waterGoal = 8,
    this.sleepGoal = 8,
    this.shieldCost = 50,
    this.freezeCost = 30,
  });

  final int energyMax;
  final int energyCost;
  final int restGain;
  final int pointsTask;
  final int pointsWorkout;
  final int pointsWater;
  final int pointsFaith;
  final int pointsLearn;
  final int pointsReading;
  final int pointsSleep;
  final int xpPerLevel;
  final int waterGoal;
  final int sleepGoal;
  final int shieldCost;
  final int freezeCost;

  /// تحليل app.json. أي حقل ناقص يأخذ القيمة الافتراضية بدل أن ينهار التطبيق.
  factory EconomyConfig.fromJsonString(String source) {
    final root = jsonDecode(source) as Map<String, Object?>;
    Map<String, Object?> sec(String k) => (root[k] as Map<String, Object?>?) ?? const {};
    int n(Map<String, Object?> m, String k, int d) => (m[k] as num?)?.toInt() ?? d;
    final e = sec('energy'), p = sec('points'), l = sec('levels'), d = sec('daily'), g = sec('game');
    const def = EconomyConfig();
    return EconomyConfig(
      energyMax: n(e, 'max', def.energyMax),
      energyCost: n(e, 'costPerTask', def.energyCost),
      restGain: n(e, 'restGain', def.restGain),
      pointsTask: n(p, 'task', def.pointsTask),
      pointsWorkout: n(p, 'workout', def.pointsWorkout),
      pointsWater: n(p, 'water', def.pointsWater),
      pointsFaith: n(p, 'faith', def.pointsFaith),
      pointsLearn: n(p, 'learn', def.pointsLearn),
      pointsReading: n(p, 'reading', def.pointsReading),
      pointsSleep: n(p, 'sleep', def.pointsSleep),
      xpPerLevel: n(l, 'xpPerLevel', def.xpPerLevel),
      waterGoal: n(d, 'waterGoal', def.waterGoal),
      sleepGoal: n(d, 'sleepGoalHours', def.sleepGoal),
      shieldCost: n(g, 'shieldCost', def.shieldCost),
      freezeCost: n(g, 'freezeCost', def.freezeCost),
    );
  }
}
