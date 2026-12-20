// محمّل ملفات الترجمة: يقرأ assets/l10n/<code>.json لكل لغة مدعومة في
// supported_locales.dart ويبقيها في الذاكرة. ملفات الترجمة JSON خالصة —
// منفصلة تماماً عن الكود البرمجي؛ إضافة/تعديل نص لا يحتاج أي تعديل في Dart.
import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import 'supported_locales.dart';

class L10nLoader {
  L10nLoader._();

  static final Map<String, Map<String, String>> _tables = {};
  static bool _loaded = false;

  static bool get isLoaded => _loaded;

  /// يُستدعى مرة واحدة في main() قبل runApp. عند فشل قراءة ملف لغة معيّنة
  /// (نادر: خطأ تعبئة) تبقى تلك اللغة فارغة وتُستبدل تلقائياً بمفاتيح [kSourceLocale].
  static Future<void> load() async {
    for (final locale in kSupportedLocales) {
      try {
        final raw = await rootBundle.loadString('assets/l10n/${locale.code}.json');
        final decoded = jsonDecode(raw) as Map<String, Object?>;
        _tables[locale.code] = decoded.map((k, v) => MapEntry(k, v?.toString() ?? ''));
      } catch (_) {
        _tables[locale.code] = const {};
      }
    }
    _loaded = true;
  }

  /// مفتاح من لغة معيّنة، مع احتياط للغة المصدر ثم المفتاح نفسه.
  static String lookup(String languageCode, String key) =>
      _tables[languageCode]?[key] ?? _tables[kSourceLocale]?[key] ?? key;
}
