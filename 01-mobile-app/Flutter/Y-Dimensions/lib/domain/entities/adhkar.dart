// كيان الذكر — نقي، بلا اعتماد على Flutter أو أي مكتبة عرض.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class Dhikr {
  const Dhikr({
    required this.id,
    required this.text,
    this.translation = '',
    this.repeat = 1,
    this.category = '',
  });

  final String id;
  final String text;
  final String translation;
  final int repeat; // عدد التكرارات المستهدفة
  final String category;

  Map<String, Object?> toJson() => {
        'id': id,
        'text': text,
        'translation': translation,
        'repeat': repeat,
        'category': category,
      };

  factory Dhikr.fromJson(Map<String, Object?> j) => Dhikr(
        id: j['id'] as String? ?? '',
        text: j['text'] as String? ?? '',
        translation: j['translation'] as String? ?? '',
        repeat: (j['repeat'] as num?)?.toInt() ?? 1,
        category: j['category'] as String? ?? '',
      );
}
