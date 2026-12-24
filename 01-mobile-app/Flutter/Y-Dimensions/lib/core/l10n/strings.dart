// واجهة القراءة التي تستخدمها الشاشات: Strings.of(context) ثم استدعاء t
// بتمرير مفتاح الترجمة المطلوب. المصدر الفعلي للنصوص هو JSON في assets/l10n
// (عبر L10nLoader) — هذا الملف بروتوكول ثابت فقط ولا يحتوي نصوصاً، فلا يُعدَّل
// عند إضافة/تعديل ترجمة.
// ملاحظة: تعمّدنا عدم كتابة الاستدعاء هنا بصيغته الحرفية الكاملة (نقطة+قوس+
// علامة اقتباس) لأن اختبار test/l10n/l10n_completeness_test.dart يفحص كل
// ملفات lib/ عن نمط هذا الاستدعاء ليجمع المفاتيح المُستخدمة فعلياً؛ كتابته
// هنا حرفياً داخل تعليق كانت تُدخل كلمة وهمية "key" في تلك القائمة فيفشل
// الاختبار دائماً (أصلحه هذا السطر + تجاهل أسطر التعليقات في الاختبار نفسه).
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
