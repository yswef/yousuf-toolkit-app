// تخزين JSON ذرّي: نكتب إلى ملف مؤقت ثم نعيد تسميته.
// هذا يعالج درس النسخة الأصلية: «الكتابة قد تُفرغ الملف إن فشلت» (handover v0.29.2).
// كما نحتفظ بنسخة .bak لاستعادة آخر حالة سليمة إن تلف الملف الرئيسي.
import 'dart:convert';
import 'dart:io';

class JsonFileStore {
  JsonFileStore(this.file);
  final File file;

  File get _tmp => File('${file.path}.tmp');
  File get _bak => File('${file.path}.bak');

  /// يقرأ الملف؛ إن كان تالفاً يجرّب النسخة الاحتياطية؛ وإلا يرجع null.
  Future<Map<String, Object?>?> read() async {
    for (final f in [file, _bak]) {
      try {
        if (!await f.exists()) continue;
        final text = await f.readAsString();
        if (text.trim().isEmpty) continue;
        final decoded = jsonDecode(text);
        if (decoded is Map<String, Object?>) return decoded;
      } on FormatException {
        continue; // ملف تالف → جرّب التالي
      }
    }
    return null;
  }

  Future<void> write(Map<String, Object?> data) async {
    await file.parent.create(recursive: true);
    await _tmp.writeAsString(jsonEncode(data), flush: true);
    if (await file.exists()) {
      // نسخة احتياطية من آخر حالة سليمة قبل الاستبدال.
      await file.copy(_bak.path);
    }
    await _tmp.rename(file.path);
  }
}
