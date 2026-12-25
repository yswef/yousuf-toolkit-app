# أدوات التحقق المستمر

- `annotate_unit_tests.py`: يحوّل نتائج JUnit إلى تعليقات موجزة في GitHub Actions.
- `run-android-instrumentation.sh`: يشغّل اختبارات Android على المحاكي مع إعادة المحاولة عند أخطاء الشبكة.
- `verify-release-signing.sh`: يقارن شهادة APK المرشح بآخر APK منشور، ويتحقق من معرّف التطبيق و`versionCode`.
- `verify_board_map.py`: يتحقق من أن `source_root` ومصادر `MAP.json` تقع داخل المستودع، وأن خطوات التثبيت متسلسلة وبصمات SHA-256 والأحجام مطابقة.
- `scripts/release.sh` (في جذر المستودع): نقطة موحّدة لـ`flutter pub get`، فحص الترجمات والتحليل والاختبارات، بناء APK/AAB للـdebug مع التحقق من توقيع APK، ثم توليد حزمة اللوحة ونسخ المرايا. الاستخدام: `bash scripts/release.sh all` أو `validate` أو `panel`. الحزمة جاهزة للرفع/rsync؛ لا تقوم بنشر تلقائي على خادم الإنتاج. يبقى مسار Android/Kotlin القديم في workflows إصداراته حتى يُحسم مصيره.

## مفتاح اختبار Android

`test-signing.p12` مفتاح اختبار عام فقط. يوقّع APKs الخاصة بـQA وdebug لتثبيت كل بناء فوق السابق. كلمة المرور والاسم المستعار `android` و`androiddebugkey`. لا تستخدمه لتوقيع إصدار المتجر.
