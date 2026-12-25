// كيان قيد اليوميات — نقي، بلا اعتماد على Flutter أو أي مكتبة عرض.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class JournalEntry {
  const JournalEntry({
    required this.id,
    required this.title,
    required this.body,
    required this.createdAt,
    this.mood = '',
    this.tags = const [],
  });

  final int id;
  final String title;
  final String body;
  final int createdAt; // epoch ms
  final String mood;
  final List<String> tags;

  JournalEntry copyWith({
    String? title,
    String? body,
    String? mood,
    List<String>? tags,
  }) =>
      JournalEntry(
        id: id,
        title: title ?? this.title,
        body: body ?? this.body,
        createdAt: createdAt,
        mood: mood ?? this.mood,
        tags: tags ?? this.tags,
      );

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'body': body,
        'createdAt': createdAt,
        'mood': mood,
        'tags': tags,
      };

  factory JournalEntry.fromJson(Map<String, Object?> j) => JournalEntry(
        id: (j['id'] as num?)?.toInt() ?? 0,
        title: j['title'] as String? ?? '',
        body: j['body'] as String? ?? '',
        createdAt: (j['createdAt'] as num?)?.toInt() ??
            (j['created_at'] as num?)?.toInt() ??
            0,
        mood: j['mood'] as String? ?? '',
        tags: [for (final t in (j['tags'] as List?) ?? const []) t.toString()],
      );
}
