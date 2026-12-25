// مستورد يوميات "My Diary" — مكافئ لـ MyDiaryImporter.kt.
// يستقبل نص تصدير (JSON) من تطبيق My Diary ويعيد قيود اليوميات المتوافقة.
//
// الصيغة المدعومة (مصفوفة أو كائن فيه مفتاح entries/diary):
//   [ { "id": 1, "title": "...", "body": "...", "created_at": 1700000000000,
//       "mood": "happy", "tags": ["a","b"] }, ... ]
// يتسامح مع camelCase/snake_case ويتجاهل العناصر التالفة فرادى.
import 'dart:convert';

import '../entities/journal.dart';

class MyDiaryImporter {
  const MyDiaryImporter();

  List<JournalEntry> parse(String raw) {
    final decoded = _decode(raw);
    if (decoded == null) return const [];
    final list = _asList(decoded);
    final out = <JournalEntry>[];
    for (final e in list) {
      if (e is! Map<String, Object?>) continue;
      final title = (e['title'] as String?)?.trim() ?? '';
      if (title.isEmpty) continue; // عنوان فارغ → يتخطّاه
      out.add(JournalEntry.fromJson(e));
    }
    return out;
  }

  Object? _decode(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return null;
    try {
      return jsonDecode(trimmed);
    } on FormatException {
      return null;
    }
  }

  List<Object?> _asList(Object? decoded) {
    if (decoded is List) return decoded;
    if (decoded is Map<String, Object?>) {
      for (final key in const ['entries', 'diary', 'items', 'data']) {
        final v = decoded[key];
        if (v is List) return v;
      }
    }
    return const [];
  }
}
