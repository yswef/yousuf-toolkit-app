// واجهة القراءة التي تستخدمها الشاشات: Strings.of(context).t('key').
// المصدر الفعلي للنصوص هو JSON في assets/l10n (عبر L10nLoader) — هذا الملف
// بروتوكول ثابت فقط ولا يحتوي نصوصاً، فلا يُعدَّل عند إضافة/تعديل ترجمة.
import 'package:flutter/widgets.dart';

import 'l10n_loader.dart';
import 'supported_locales.dart';

class Strings {
  const Strings(this.lang);
  final String lang;

  static Strings of(BuildContext context) =>
      Strings(resolveLanguageCode(Localizations.localeOf(context).languageCode));

  String t(String key, [Map<String, Object> args = const {}]) {
    var s = L10nLoader.lookup(lang, key);
    args.forEach((k, v) => s = s.replaceAll('{$k}', '$v'));
    return s;
  }
}

extension StringsContext on BuildContext {
  Strings get l => Strings.of(this);
}
