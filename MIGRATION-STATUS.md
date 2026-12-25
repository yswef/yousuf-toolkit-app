# حالة الهجرة والتسليم — Y-Dimensions

> تاريخ التدقيق: 2026-12-25 (UTC) · الفرع: `arena/9062dcd8-yousuf-toolkit-app` · كود التحقق: `42e4c80` (Flutter نُفّذ على `8c94c47` دون تغييرات Flutter بعدها).
>
> هذا الملف هو المرجع الحالي لمطابقة `docs/inventory/*.md` مع الكود. الجرد الأصلي يحتفظ بتفاصيل Kotlin؛ عبارة «منقول» هنا تعني وجود ملف Domain/Data فعلي، ولا تعني اكتمال شاشة أو ربطها بالتطبيق. أي فرق بين تقرير قديم وملف فعلي يُحلّ بهذا التقرير.

## 1) ما أُنجز فعلاً

### لوحة التحكم والخادم

- اكتملت إدارة الكورسات وأسعار المنتجات وإعدادات التطبيق والتراخيص والاشتراكات، مع صفحات إدارية تستخدم جلسة المشرف وحماية CSRF.
- توجد migrations حتى `02-application-control-panel/Y-Dimensions/migrations/013_subscriptions.sql`، و`.env.example` وتحميل الإعدادات وحماية `.env`.
- أُضيف `POST /api/auth.php?action=refresh`: يدور توكن الخادم داخل معاملة، يلغي التوكن القديم، وينقل سجل الجهاز إلى التوكن الجديد. Logout يعلّم الجهاز كمنتهٍ ويحذف التوكن.
- حُزم `panel.zip` ونسخ التوزيع الثلاثة وأُعيد توليدها بعد تعديل الخادم؛ الحجم الحالي `488024` بايت.

### Flutter والبناء

- أُنشئ `scripts/release.sh` كواجهة موحّدة:
  - `bash scripts/release.sh all` — pub get + تحقق الترجمات + analyze + test + APK/AAB للـdebug + حزمة اللوحة.
  - `bash scripts/release.sh validate` — Flutter فقط.
  - `bash scripts/release.sh panel` — حزمة اللوحة فقط.
- حدّث `flutter-validation.yml` ليستدعي السكربت، وأُضيف أرشيف `flutter-debug-artifacts` يحتوي APK وAAB.
- أصبح شغل الخادم في CI مصفوفة `7.4` و`8.3`، بعد أن كانت اختبارات MySQL تعمل على 8.3 فقط.

## 2) مطابقة الجرد مع الكود الفعلي

| الوحدة | Domain/Data الموجود | الواجهة/الربط الفعلي | الحالة الدقيقة |
|---|---|---|---|
| Tasks / Habits | `life_usecases.dart` واختباراته | `tasks_screen.dart`, `add_task_sheet.dart`, `habits_screen.dart` | منطق وUI أساسيان موجودان؛ بعض التفاعلات المتقدمة تبقى. |
| Money / Wallets | `money_math.dart`, `money_stats.dart`, CRUD في `life_usecases.dart` | `money_screen.dart`, `add_entry_sheet.dart` | منطق وUI أساسيان؛ أدوات MoneyTools الكاملة والرسوم البيانية غير مكتملة، وواجهة Wallets الكاملة غير موجودة. |
| Water | قواعد الماء في `life_usecases.dart` | `water_screen.dart` | UI أساسي موجود؛ الحاويات المخصّصة غير منقولة. |
| Sleep | `sleep.dart` و`LifeRules.addSleep` | لا `sleep_screen.dart` | Domain موجود، الواجهة غير منقولة. |
| Workouts | `workout.dart`, `workout_data.dart`, `workout_tracker.dart` | لا شاشة Workouts/الرسوم | Domain/Data موجود، UI غير منقول. |
| Journal | `journal.dart`, `journal_repository_impl.dart`, `my_diary_importer.dart` | لا محرر/شاشة Journal | Domain/Data موجود، UI غير منقول. |
| Faith | `prayer_times.dart` | `prayer_screen.dart` | خوارزمية وUI أساسيان؛ الموقع اليدوي و`faith_late` غير مكتملة. |
| Adhkar | `adhkar.dart`, `adhkar_progress.dart` | لا شاشة Adhkar/صوت | Domain موجود، UI والتعرّف الصوتي غير منقولين. |
| Rewards / Shop | `achievement.dart`, `rewards_usecases.dart` | لا شاشتا Rewards/Shop | منطق الإنجازات والشراء/الاستهلاك موجود، UI غير منقول. |
| Learning / Courses | `learning.dart`, `learning_plan_rules.dart`, `course_api.dart` | لا شاشة Learn | عميل الكورسات وقواعد التعلّم موجودان؛ واجهة Learn غير منقولة. |
| Media / Watch | `media.dart`, `media_rules.dart`, `tmdb_client.dart` | لا شاشة Media/Watch كاملة | عميل TMDB ونماذج موجودان؛ التكامل والواجهات غير مكتملة. |
| Health / sensitive data | نماذج و`SensitiveHealthStore` | لا واجهات كاملة | التخزين الحسّاس موجود؛ بقية الواجهات غير منقولة. |
| Auth / accounts | `AuthApi`, `AuthSession`, `SessionStore`, `AccountSwitcher` | `auth_screen.dart` أساسي فقط | الجلسة والتخزين الآمن موجودان؛ شاشة تبديل الحسابات غير منقولة. |
| AppLock | `app_lock.dart` مع PIN وملح SHA-256 واختبارات | لا واجهة قفل/بيومترية | منطق PIN فقط؛ لا يعتبر قفل التطبيق كاملاً. |
| Routing gate | `routing_gate.dart` واختباراته | `router.dart` ما زال يطبّق `onboarded` فقط | البوابة الرباعية موجودة في Domain لكنها **غير موصولة إلى router**. |
| Themes | `experience_themes.dart` | `settings_screen.dart` | الثيمات موجودة؛ شاشة Skin الكاملة غير مؤكدة/غير منقولة. |
| AgeCalc / Emergency / Library / Game / Forum / Tests / DevMode / NotifLog / Profile / Updater / Apps / Visibility | لا مكافئ كامل موثق | غير منقولة | تبقى في قائمة المتبقي، وليست «مكتملة». |

## 3) مطابقة عقد API

| العنصر | النتيجة الفعلية |
|---|---|
| `normalizeBase` | مطابقة وظيفية أساسية لإزالة `/api` و`/api/v1`. |
| `AuthApi` | login/register/forgot/logout موجودة، و`refreshToken` الآن له endpoint خادم حقيقي. |
| Course / app settings | عملاء `course_api.dart` و`app_settings_api.dart` موجودان مع اختبارات. |
| `ApiClient` | ناقل عام بـDio؛ لا يحتوي كل دوال `Api.kt` الأصلية (`sync`, forum, shop, rewards, raids, vault, devices, content, learning, diagnostics, health). |
| `validBase` | **فجوة أمان متبقية:** Dart يقبل HTTP أيضاً، بينما Kotlin يقبل HTTP فقط في Debug. |
| أخطاء JSON | يعالج JSON سليم وظرفي الخطأ الأساسيين؛ لا ينفّذ `parseServerError` regex للJSON المقطوع كما في الأصل. |
| `health()` | غير موجود كدالة مكافئة في Flutter الحالي. |

لذلك لا نستخدم وصف «مطابَق حرفياً» لعقد `Api.kt`؛ العقد الحالي جزئي وموثّق بهذه الفجوات.

## 4) نتائج التشغيل الفعلية

### Flutter — نجاح كامل للسكربت

Run: [`51745893525`](https://github.com/yswef/yousuf-toolkit-app/actions/runs/51745893525) · Job `159967347991` · Commit `8c94c47`.

```text
JOB validate success
  Flutter doctor: success
  Unified Flutter build and panel package: success
  Upload coverage: success
  Upload installable debug artifacts: success

flutter_analyze_exit=0
flutter_test_exit=0
```

السكربت نفّذ فعلاً `flutter pub get`, تحليل, اختبارات, `flutter build apk --debug`, `flutter build appbundle --debug`, التحقق من توقيع APK وفحص سلامة AAB. التحذير المتبقي: `Formatting is not yet enforced`; لا يُقدَّم أنه فحص تنسيق ناجح.

### الخادم واللوحة — نجاح على PHP 7.4 و8.3

Run: [`51748367730`](https://github.com/yswef/yousuf-toolkit-app/actions/runs/51748367730) · Commit `42e4c80`.

```text
JOB server (PHP 8.3) success
  Lint PHP and check security helpers: success
  Validate child-board source paths and hashes: success
  Apply migrations and verify idempotent currency migration: success
  Start isolated PHP server and run MySQL integration checks: success
  Test packaged panel preview in Chromium: success

JOB server (PHP 7.4) success
  Lint PHP and check security helpers: success
  Validate child-board source paths and hashes: success
  Apply migrations and verify idempotent currency migration: success
  Start isolated PHP server and run MySQL integration checks: success
  Test packaged panel preview in Chromium: success

JOB PHP 7.4 compatibility success
  Lint shared-host PHP and run dependency-free checks: success
```

اختبار التكامل شامل الآن لدورة الجلسة: رفض التوكن الناقص، إصدار توكن جديد، رفض القديم، بقاء الجديد صالحاً، تحديث سجل الجهاز، وLogout. هذه نتيجة CI حقيقية على MySQL، وليست فحص صياغة فقط.

### Android القديم — الاختبارات نجحت، لكن توقيع التحديث غير مطابق

Run: [`51748367734`](https://github.com/yswef/yousuf-toolkit-app/actions/runs/51748367734) · Commit `42e4c80`.

```text
validate: success
instrumentation: success
stage-matching-draft: success (لم يتم stage أي draft)
```

ومع ذلك فشلت في خطوة `Compare test APK to the last published signer` (وهي `continue-on-error`):

```text
The APK signing certificate differs from the latest published APK; publishing would break in-place updates.
Y-Dimension-v0.29.6.apk V2 Signer SHA-256: 725a02b3693d4e77db46a4d5ea12b6ff9d2bb0fb6ae1e529cb7e667d5de4220e
Y-Dimension-v0.29.7.apk V2 Signer SHA-256: 5f2b060bf943896e92d2fe312cff3aa0b70bc9e7fa76871275992d7993118eb9
```

لذلك نجاح الـworkflow الكلي **لا يعني** توافق توقيع الإصدار. لم يُنشر أي APK أو draft؛ توقيع debug Flutter الذي نجح في القسم السابق لا يغيّر هذا الفرق.

### فحص محلي للأحزمة والسكربتات

```text
Parsed 54 PHP files
YAML OK: .github/workflows/flutter-validation.yml
YAML OK: .github/workflows/server-validation.yml
YAML OK: .github/workflows/release.yml
YAML OK: .github/workflows/auto-release.yml
Verified upload-ready panel ZIP: 05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip (488024 bytes)
```

`python3 -m py_compile` و`bash -n scripts/release.sh` و`git diff --check` نجحت أيضاً. لا يوجد PHP/Flutter SDK محلي؛ لذلك لا ندعّي تشغيل هذه الأوامر محلياً، بل في GitHub Actions كما هو مبيّن أعلاه. السجل النصي الخام من Actions غير قابل للاسترجاع من هذه البيئة (EOF)، لذا تُوثَّق حالات كل خطوة وannotations المتاحة بدلاً من اختراع مخرجات.

## 5) ما تبقّى قبل الإطلاق

1. **النشر الفعلي:** لم تُطبَّق migrations على خادم إنتاج ولم يُرفع ZIP إلى Hostinger؛ CI يستخدم خادماً معزولاً فقط.
2. **الاختبار على جهاز حقيقي:** لم يُثبَّت APK على جهاز ويُجرَّب login/refresh/logout والكورس/الأسعار/الإعدادات مع الخادم الحي.
3. **الواجهات الناقصة:** Sleep وWorkouts وJournal وAdhkar وAgeCalc وEmergency وLibrary/Media/Watch وRewards/Shop وProfile/Account والعديد من شاشات Home والإعدادات.
4. **الربط الأمني:** `routing_gate.dart` غير موصول بـ`router.dart`، وواجهة AppLock/البيومترية غير موجودة. `BackupCrypto` و`PasswordTools` و`Totp` و`VaultCrypto` و`BiometricAuth` لم تُنقل بعد.
5. **عقد API الكامل:** الفجوات في القسم 3، خصوصاً HTTP في release و`health()` ودوال `Api.kt` الناقصة.
6. **توقيع Android القديم:** شهادة APK الاختبار تختلف عن شهادة آخر APK منشور؛ لا يُنشر هذا المسار قبل اختيار مفتاح الإصدار الصحيح أو إنشاء قناة اختبار منفصلة بوعي.
7. **قرار معماري مطلوب من المالك:** مسار Android/Kotlin القديم ما زال مستخدماً في workflows الإصدارات؛ يجب تأكيد هل يبقى مُجمَّداً أم يُستبدل بـFlutter قبل إصدار production.

## 6) الأمر الموحّد للمتابعة

```bash
bash scripts/release.sh all
```

هذا الأمر يبني ويختبر ويجهّز الأحزمة، لكنه **لا ينشر إلى خادم الإنتاج**. النشر والاختبار على جهاز حقيقي خطوات منفصلة يجب توثيقهما صراحةً.
