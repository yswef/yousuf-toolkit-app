// القائمة الوحيدة التي تحتاج تعديلاً لإضافة لغة جديدة.
// الخطوات: (1) أضف ملف JSON مترجم في assets/l10n/<code>.json بنفس مفاتيح en.json
// بالضبط (استخدم en.json كمصدر وحيد للمفاتيح). (2) أضف سطراً واحداً هنا.
// لا حاجة لمس أي شاشة أو ملف Dart آخر — لا تُعاد كتابة الكود إطلاقاً.
import 'package:flutter/widgets.dart';

class SupportedLocale {
  const SupportedLocale(this.code, this.nativeName);

  /// رمز اللغة (ISO 639-1) ويُستخدم أيضاً كاسم ملف الترجمة: assets/l10n/<code>.json
  final String code;

  /// الاسم المعروض باللغة نفسها (للاختيار من قائمة الإعدادات).
  final String nativeName;

  Locale get locale => Locale(code);
}

/// لغة المصدر: هي "عقد" المفاتيح — أي لغة أخرى يجب أن تحوي المفاتيح نفسها تماماً
/// (يتحقق من ذلك اختبار test/l10n/l10n_completeness_test.dart).
const String kSourceLocale = 'en';

/// أضف لغة جديدة بسطر واحد هنا بعد وضع ملف JSON الخاص بها في assets/l10n/.
const List<SupportedLocale> kSupportedLocales = [
  SupportedLocale('ar', 'العربية'),
  SupportedLocale('en', 'English'),
];

List<Locale> get kSupportedFlutterLocales => [for (final l in kSupportedLocales) l.locale];

bool isSupportedLanguageCode(String code) => kSupportedLocales.any((l) => l.code == code);

/// يختار أقرب لغة مدعومة للغة الجهاز، وإلا العربية (اللغة الافتراضية للتطبيق).
String resolveLanguageCode(String deviceLanguageCode) =>
    isSupportedLanguageCode(deviceLanguageCode) ? deviceLanguageCode : 'ar';
