// كيان سجل النوم — نقي، بلا اعتماد على Flutter أو أي مكتبة عرض.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class SleepEntry {
  const SleepEntry({
    required this.id,
    required this.bedAt,
    required this.wakeAt,
    this.quality = 3,
    this.note = '',
  });

  final int id;
  final int bedAt; // epoch ms — وقت النوم
  final int wakeAt; // epoch ms — وقت الاستيقاظ
  final int quality; // 1..5
  final String note;

  int get durationMinutes =>
      wakeAt > bedAt ? ((wakeAt - bedAt) / 60000).round() : 0;

  Map<String, Object?> toJson() => {
        'id': id,
        'bedAt': bedAt,
        'wakeAt': wakeAt,
        'quality': quality,
        'note': note,
      };

  factory SleepEntry.fromJson(Map<String, Object?> j) {
    final q = (j['quality'] as num?)?.toInt() ?? 3;
    return SleepEntry(
      id: (j['id'] as num?)?.toInt() ?? 0,
      bedAt: (j['bedAt'] as num?)?.toInt() ?? 0,
      wakeAt: (j['wakeAt'] as num?)?.toInt() ?? 0,
      quality: q < 1 ? 1 : q > 5 ? 5 : q,
      note: j['note'] as String? ?? '',
    );
  }
}
