// نماذج الصحة الخاصة التي لا تُرسل إلى مزامنة LifeState أو الخادم.
import 'package:flutter/foundation.dart' show immutable;

enum WellnessCategory { hair, skin, body, quitHabit }

@immutable
class WellnessTip {
  const WellnessTip({
    required this.id,
    required this.title,
    required this.category,
    required this.summary,
    this.durationDays = 0,
    this.disclaimerKey = 'health_medical_disclaimer',
  });

  final String id;
  final String title;
  final WellnessCategory category;
  final String summary;
  final int durationDays;
  final String disclaimerKey;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'category': category.name,
        'summary': summary,
        'durationDays': durationDays,
        'disclaimerKey': disclaimerKey,
      };

  factory WellnessTip.fromJson(Map<String, Object?> json) => WellnessTip(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        category: WellnessCategory.values.firstWhere(
          (value) => value.name == json['category'],
          orElse: () => WellnessCategory.body,
        ),
        summary: json['summary'] as String? ?? '',
        durationDays: (json['durationDays'] as num?)?.toInt() ?? 0,
        disclaimerKey: json['disclaimerKey'] as String? ?? 'health_medical_disclaimer',
      );
}

@immutable
class CycleEntry {
  const CycleEntry({
    required this.id,
    required this.startedAt,
    this.endedAt,
    this.note = '',
  });

  final int id;
  /// epoch milliseconds؛ تبقى البيانات محلية ومشفّرة بواسطة SecureStorage.
  final int startedAt;
  final int? endedAt;
  final String note;

  Map<String, Object?> toJson() => {
        'id': id,
        'startedAt': startedAt,
        'endedAt': endedAt,
        'note': note,
      };

  factory CycleEntry.fromJson(Map<String, Object?> json) => CycleEntry(
        id: (json['id'] as num?)?.toInt() ?? 0,
        startedAt: (json['startedAt'] as num?)?.toInt() ?? 0,
        endedAt: (json['endedAt'] as num?)?.toInt(),
        note: json['note'] as String? ?? '',
      );
}

@immutable
class PrivateHabitEntry {
  const PrivateHabitEntry({
    required this.id,
    required this.habitKey,
    required this.at,
    this.note = '',
  });

  final int id;
  final String habitKey;
  final int at;
  final String note;

  Map<String, Object?> toJson() => {
        'id': id,
        'habitKey': habitKey,
        'at': at,
        'note': note,
      };

  factory PrivateHabitEntry.fromJson(Map<String, Object?> json) => PrivateHabitEntry(
        id: (json['id'] as num?)?.toInt() ?? 0,
        habitKey: json['habitKey'] as String? ?? '',
        at: (json['at'] as num?)?.toInt() ?? 0,
        note: json['note'] as String? ?? '',
      );
}

@immutable
class SensitiveHealthState {
  const SensitiveHealthState({
    this.cycleEntries = const [],
    this.privateHabitEntries = const [],
  });

  final List<CycleEntry> cycleEntries;
  final List<PrivateHabitEntry> privateHabitEntries;

  Map<String, Object?> toJson() => {
        'schema': 1,
        'cycleEntries': [for (final entry in cycleEntries) entry.toJson()],
        'privateHabitEntries': [
          for (final entry in privateHabitEntries) entry.toJson(),
        ],
      };

  factory SensitiveHealthState.fromJson(Map<String, Object?> json) =>
      SensitiveHealthState(
        cycleEntries: [
          for (final item in (json['cycleEntries'] as List?) ?? const [])
            if (item is Map<String, Object?>) CycleEntry.fromJson(item),
        ],
        privateHabitEntries: [
          for (final item in (json['privateHabitEntries'] as List?) ?? const [])
            if (item is Map<String, Object?>) PrivateHabitEntry.fromJson(item),
        ],
      );
}
