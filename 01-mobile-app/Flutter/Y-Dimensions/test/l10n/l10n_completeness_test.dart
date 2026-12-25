// يمنع نشر لغة ناقصة المفاتيح أو تحتوي مفتاحاً زائداً غير مستخدم في en.json،
// وأي استخدام في الكود لمفتاح لا وجود له في en.json (المصدر).
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/l10n/supported_locales.dart';

Map<String, String> _load(String code) {
  // تحويل آمن النوع (strict-raw-types) بدل `as Map` الخام — يصلح البند 2.5
  // من مراجعة الكود.
  final decoded = jsonDecode(File('assets/l10n/$code.json').readAsStringSync()) as Map<String, Object?>;
  return decoded.map((k, v) => MapEntry(k, v?.toString() ?? ''));
}

void main() {
  final source = _load(kSourceLocale);

  test('every supported locale has exactly the keys of the source locale', () {
    for (final locale in kSupportedLocales) {
      final table = _load(locale.code);
      final missing = source.keys.toSet().difference(table.keys.toSet());
      final extra = table.keys.toSet().difference(source.keys.toSet());
      expect(missing, isEmpty, reason: '${locale.code}.json missing keys: $missing');
      expect(extra, isEmpty, reason: '${locale.code}.json has unused keys: $extra');
    }
  });

  test('no translation value is empty', () {
    for (final locale in kSupportedLocales) {
      final table = _load(locale.code);
      for (final e in table.entries) {
        expect(e.value.trim(), isNotEmpty, reason: '${locale.code}.json["${e.key}"] is empty');
      }
    }
  });

  test('every Strings.t(...) key and Failure(...) message used in lib/ exists in the source locale', () {
    final used = <String>{};
    // نمط استدعاء القراءة بمفتاح نصي حرفي: Strings.of(ctx).t('key') أو l.t('key').
    final tRe = RegExp(r"""\.t\(\s*['"]([a-z0-9_]+)['"]""");
    // نمط Failure(...) الذي يحمل رسالة ستُعرض عبر strings.t(f.message) ديناميكياً
    // (failure_listener.dart) — يصلح البند 6.2 الذي كان يتجاهل هذه المسارات
    // تماماً، وهو بالضبط ما أخفى غياب أربعة مفاتيح موجودة الآن.
    final failureRe = RegExp(r"""Failure\([^)]*?,\s*['"]([a-z0-9_]+)['"]""");
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
      if (!f.path.endsWith('.dart')) continue;
      // تُستبعد أسطر التعليقات (// ...) قبل المسح حتى لا يُدخل نص تعليقي
      // مطابق للنمط حرفياً مفتاحاً وهمياً غير موجود (كما حدث مع strings.dart).
      final src = f
          .readAsStringSync()
          .split('\n')
          .where((l) => !l.trimLeft().startsWith('//'))
          .join('\n');
      for (final m in tRe.allMatches(src)) {
        used.add(m.group(1)!);
      }
      for (final m in failureRe.allMatches(src)) {
        used.add(m.group(1)!);
      }
    }
    final missing = used.difference(source.keys.toSet());
    expect(missing, isEmpty, reason: 'keys used in code but missing from en.json: $missing');
  });

  test('{placeholder} tokens match between every locale and the source for shared keys', () {
    final placeholderRe = RegExp(r'\{(\w+)\}');
    Set<String> tokens(String v) => placeholderRe.allMatches(v).map((m) => m.group(1)!).toSet();
    for (final locale in kSupportedLocales) {
      if (locale.code == kSourceLocale) continue;
      final table = _load(locale.code);
      for (final key in source.keys) {
        final target = table[key];
        if (target == null) continue; // تُغطّى بالاختبار الأول أعلاه
        expect(
          tokens(target),
          tokens(source[key]!),
          reason: '$key: placeholder mismatch between ${locale.code}.json and $kSourceLocale.json',
        );
      }
    }
  });
}
