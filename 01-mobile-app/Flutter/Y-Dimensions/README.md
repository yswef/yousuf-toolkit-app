# Y-Dimensions Toolkit — إعادة بناء Flutter (المرحلة 1)

إعادة هندسة لتطبيق Kotlin الأصلي (`yswef/yousuf-toolkit-app/01-mobile-app`) بـ Clean Architecture.
> **غير مُجمَّع بعد:** كُتب الكود في بيئة بلا Flutter SDK. شغّل أولاً:
> ```
> flutter create . --platforms=android,ios --org com.yousuf --project-name yousuf_toolkit
> flutter pub get && flutter analyze && flutter test
> ```
> (الأمر الأول يولّد مجلدات android/ios دون المساس بـ lib/ و pubspec.yaml).

## الطبقات
| الطبقة | المسار | المحتوى |
|---|---|---|
| Presentation | `lib/presentation`, `lib/core/design` | شاشات، go_router، Design System |
| State | `lib/presentation/providers.dart` | Riverpod `AsyncNotifier` |
| Domain | `lib/domain` | كيانات + `LifeRules` (use cases نقية) + مواقيت الصلاة + MoneyMath |
| Data | `lib/data`, `lib/core/network` | JSON ذرّي (+نسخة .bak)، Dio، AuthApi |

**لماذا Riverpod؟** حالة الأصل كائن واحد مركزي (Store.kt) ⇒ Notifier واحد + مزوّدات `select`؛ بلا BuildContext فيُختبر المنطق بلا واجهة؛ AsyncValue يوحّد loading/error؛ ولا يحتاج build_runner.

## Design System
- Tokens: `Sp` (مسافات 4dp)، `Rad` (زوايا كبيرة)، `Motion` (منحنيات M3 + نابض).
- 8 ثيمات من `ExperienceCatalog.kt` كبذور `ColorScheme.fromSeed`، Light/Dark تلقائي (`ThemeMode.system`).
- خط Cairo مدمج (Regular/Medium/Bold)، وضع «مبسّط» يكبّر الخط 15%.
- NavMode الأربعة (bottomBar/sideRail/dropdown/dashboard) + تحويل تلقائي لـ rail على الشاشات العريضة.
- «Material 3 Expressive»: دعم Flutter الرسمي ما زال جزئياً؛ طُبّق جوهره (زوايا كبيرة، تحوّل أشكال، ضغط نابض، حركة emphasized) لا المكوّنات الرسمية.

## اللغات (i18n)
ملفات الترجمة **JSON خالصة منفصلة عن الكود**: `assets/l10n/ar.json` و`assets/l10n/en.json`
(نفس المفاتيح بالضبط). الكود البرمجي (`lib/core/l10n/`) بروتوكول ثابت لا يحتوي أي نص:
- `supported_locales.dart`: القائمة الوحيدة التي تُعدَّل لإضافة لغة — سطر واحد، بعد وضع
  `assets/l10n/<code>.json` (انسخ `en.json` وترجم القيم، لا تغيّر المفاتيح).
- `l10n_loader.dart`: يحمّل كل ملفات JSON مرة واحدة في `main()`.
- `strings.dart`: واجهة القراءة `context.l.t('key')` التي تستخدمها كل الشاشات، دون تغيير.
- `test/l10n/l10n_completeness_test.dart`: يفشل في CI إن نقصت لغة مفتاحاً، أو احتوت
  مفتاحاً زائداً، أو استُخدم مفتاح في الكود غير موجود في `en.json` (لغة المصدر).

## CI/CD
`.github/workflows/flutter-validation.yml` يبني هذا المشروع فقط (لا يمسّ Android/Kotlin
القديم المُجمَّد): يولّد مجلدات `android/ios` إن لم تكن موجودة، `flutter analyze`،
`flutter test`، تحقّق تطابق ملفات الترجمة، وبناء APK تجريبي عند كل رفع.

## ما أُنجز / المتبقي
أُنجز: Today، Tasks (سحب حذف/تأجيل + Undo + تكرار)، Habits، Money (محافظ متعددة العملات)، Water، Prayer، Tools، Settings، Welcome، Auth، Offline banner، معالجة أخطاء موحّدة، نظام لغات JSON قابل للتوسعة، CI.
**لم يُنقل بعد** (من ~60 شاشة): الجرد الكامل جارٍ على دفعات في `docs/inventory/`؛
`docs/inventory/05-feature-requests-plan.md` يغطي الطلبات الخمسة الجديدة (المنبّه،
الأنمي/الأخبار، التعلّم، الصحة، الودجات) بتحليل الكود الأصلي + التصميم المقترح.
الأولوية المقترحة بعدها: Journal، Sleep، Workouts، Wallet SMS parser، Vault/Backup crypto،
Reports، ثم الميزات الأصلية (Blocker/Firewall/Git) عبر MethodChannel إلى Kotlin الموجود.

## تحسينات على الأصل
حذف حركة مالية يعكس رصيد المحفظة؛ حفظ ذرّي + نسخة احتياطية؛ فك ترميز متسامح؛ USD عملة ثالثة؛ حالات فارغة، Undo، تأجيل؛ نظام لغات JSON بدل جداول مُدمجة بالكود.
