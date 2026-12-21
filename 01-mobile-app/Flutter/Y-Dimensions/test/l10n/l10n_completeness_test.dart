// يمنع نشر لغة ناقصة المفاتيح أو تحتوي مفتاحاً زائداً غير مستخدم في en.json،
// وأي استخدام في الكود لمفتاح لا وجود له في en.json (المصدر).
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/l10n/supported_locales.dart';

Map<String, String> _load(String code) =>
    Map<String, String>.from(jsonDecode(File('assets/l10n/$code.json').readAsStringSync()) as Map);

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

  test('every Strings.t(...) key used in lib/ exists in the source locale', () {
    final used = <String>{};
    final re = RegExp(r"""\.t\(\s*['"]([a-z0-9_]+)['"]""");
    for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
      if (!f.path.endsWith('.dart')) continue;
      for (final m in re.allMatches(f.readAsStringSync())) {
        used.add(m.group(1)!);
      }
    }
    final missing = used.difference(source.keys.toSet());
    expect(missing, isEmpty, reason: 'keys used in code but missing from en.json: $missing');
  });
}
