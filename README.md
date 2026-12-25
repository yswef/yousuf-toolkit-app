<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

# Y-Dimensions — مستودع متعدد المنتجات

هذا المستودع يجمع تطبيقات Y-Dimensions وخدماتها ومواقعها في مكان واحد، مع فصل كل منصة ومنتج حتى يمكن إضافة نسخ Android وiPhone وWindows وLinux وmacOS مستقلة لاحقاً. المجلدات المستقبلية لا تعني وجود تطبيق جاهز ما لم يوجد مصدر وبناء واختبار فعلي.

## خريطة جذر المستودع

| القسم | المحتوى والحالة |
|---|---|
| `01-mobile-app/` | تطبيقات الهاتف. المشروع الحالي `Android/Y-Dimensions/`؛ لكل تطبيق Android أو iOS مستقبلي مجلد مشروع مستقل. |
| `02-application-control-panel/` | خدمات التطبيق ولوحة التحكم. مصدر Y-Dimensions الحالي داخل `Y-Dimensions/` ويضم API وPHP والترحيلات واللوحة. |
| `03-profile-site-mother-panel/` | المصدر النشط لموقع الملف الشخصي ولوحة الأم داخل `site-root/`. |
| `04-computer-application/` | أقسام Windows وLinux وmacOS؛ مساحات مستقبلية، ولا يوجد إصدار سطح مكتب حالي. |
| `05-websites-and-documentation/` | `project-plan-hub/` و`ui-store/` والوثائق الفعالة. |
| `06-shared-components/` | الإعدادات والبيانات المشتركة بين المنتجات في `config/`. إعداد الإصدار الخاص بكل تطبيق يبقى بجانب مشروعه. |
| `07-development-tools/` | أدوات CI وسكربتات المستودع والبناء والإصدارات. |
| `08-upload-staging/` | مرفقات ومساحة رفع مؤقتة فقط؛ ليست مصدر التطبيق النشط. لا تشغّل `done` إلا بطلب صريح، لأنه يحذف هذه المساحة من التاريخ. |

تبقى `README.md` و`CHANGELOG.md` و`.gitignore` في الجذر، كما تبقى `.github/workflows/` في الجذر لأن GitHub يشترط ذلك.

## إضافة تطبيق أو منصة جديدة

- Android: أنشئ مشروعاً مستقلاً تحت `01-mobile-app/Android/<product-slug>/`؛ المشروع الحالي `Y-Dimensions/`.
- iPhone/iOS: أنشئ مشروع Xcode مستقلاً تحت `01-mobile-app/iPhone/<product-slug>/`.
- سطح المكتب: استخدم `04-computer-application/<Windows|Linux|macOS>/<product-slug>/` لكل تطبيق ومنصة.
- خدمات API أو لوحات إضافية: أضف مجلداً مستقلاً تحت `02-application-control-panel/`.
- المواقع الإضافية: أضف مجلداً مستقلاً تحت `05-websites-and-documentation/`.

لا توضع نسخ منتجات مختلفة داخل مشروع Gradle واحد؛ لكل منتج إعدادات بناء وإصدار واختبارات وسير CI خاص به. ضع فقط البيانات التي تستخدمها عدة منتجات في `06-shared-components/`.

## نسخة Android وسياسة الإصدار

- إعداد تطبيق Android الحالي في `01-mobile-app/Android/Y-Dimensions/build-config.json` هو `0.29.6` (beta) و`versionCode 2906`؛ حالة النشر غير محسومة بسبب اختلاف تواريخ GitHub عن تاريخ هذه المراجعة. راجع `05-websites-and-documentation/docs/dev/RELEASE_VERSIONING.md` قبل إعلان إصدار أو إنشاء tag.
- تصعد خانة patch حتى `.9` ثم تنتقل خانة minor إلى الرقم التالي وتبدأ بـ`.0`؛ مثال `0.29.9 → 0.30.0`.
- أداة الاختيار `07-development-tools/repository-tools/version_next.py`. لا تنشئ tag يدوياً على APK غير متحقق.
- إصدارات Android ترفق APK وحزمة لوحة الأم `y-dimensions-mother-panel.zip` بعد تحقق CI من توقيع الشهادة ومعرّف التطبيق وزيادة `versionCode`.

## موقع الخطة التفاعلي

مصدر الموقع وخريطة الواجهات في `05-websites-and-documentation/project-plan-hub/`، والوثائق الفعالة في `05-websites-and-documentation/docs/`.

```bash
python3 05-websites-and-documentation/project-plan-hub/tools/update_ui_map.py
python3 05-websites-and-documentation/project-plan-hub/tools/build_data.py
```

افتح `05-websites-and-documentation/project-plan-hub/index.html` محلياً. خريطة الواجهات `ui-map.json` موجودة بجانب الموقع. الموقع يعرض معاينات HTML مبنية عليها، وليست تشغيل Compose أو لقطات فعلية من جهاز؛ اترك المعاينة موسومة بأنها تقريبية إن لم توجد لقطة حقيقية.

بنك الخطة يحتوي الأفكار والمتطلبات المفتوحة وسجل المراجعة. ملاحظات الموقع تحفظ محلياً في المتصفح ولا تُرسل تلقائياً إلى خدمة خارجية. تُراجع الوثائق تحت `05-websites-and-documentation/docs/` قبل اتخاذ تغييرات نطاق أو استضافة.

## تحديث حزمة لوحة التطبيق وموقع الملف الشخصي

مصدر API ولوحة التطبيق هو `02-application-control-panel/Y-Dimensions/`. لتوليد بيانات اللوحة والحزمة ومزامنة النسخ:

```bash
bash scripts/release.sh panel
```

تُحفظ الحزمة الرسمية في `05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip`، وتُزامن نسخة التوزيع في `08-upload-staging/02-application-control-panel/latest/` ونسخة الموقع في `03-profile-site-mother-panel/site-root/data/boards/y-dimensions/`. لا تعدّل ملفات ZIP يدوياً ولا تنشر إلى استضافة حيّة من هذه الخطوة.

## البناء والاختبار

للمشروع Flutter الموحّد (تحليل + اختبارات + APK/AAB للـdebug + حزمة اللوحة):

```bash
bash scripts/release.sh all
```

يمكن تشغيل `validate` للتحقق من Flutter فقط أو `panel` لتحديث حزمة اللوحة فقط. يبقى مسار Android/Kotlin القديم في workflows إصداراته.

Android يحتاج **JDK 17+** وAndroid SDK 36:

```bash
cd 01-mobile-app/Android/Y-Dimensions
./gradlew testDebugUnitTest assembleDebug
```

تُشغّل اختبارات الخادم واللوحة عبر `.github/workflows/server-validation.yml`، واختبارات Android عبر `.github/workflows/android-validation.yml`. عند تعذر البناء محلياً، لا تقدّم تحليل الصياغة على أنه build ناجح.

## الأمان والتوقيع

أسرار توقيع الإنتاج هي `KEYSTORE_B64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, و`KEY_PASSWORD` في GitHub Actions. قد تستخدم التهيئة المحلية مفتاح اختبار موجوداً في `07-development-tools/ci/test-signing.p12`؛ لا تستخدمه كتوقيع إنتاج ولا تضع أسراراً أو قواعد بيانات حيّة في Git أو مساحة الرفع.

## قواعد العمل

اقرأ `05-websites-and-documentation/docs/dev/RULES.md` و`05-websites-and-documentation/docs/dev/handover_state.md` قبل التعديل. حدّث خريطة الواجهات بعد تغييرات UI، وأعد توليد حزمة اللوحة بعد تغييرات API أو مخطط البيانات. حدّث هذا الملف و`CHANGELOG.md` عند تغير بنية المستودع أو حالة الإصدار.

<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->
