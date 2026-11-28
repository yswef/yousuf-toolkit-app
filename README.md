<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

# Y- Dimensions

تطبيق أندرويد للمهام والمال والعادات والأدوات، مع خادم PHP ولوحة تحكم. الدخول أونلاين أولاً، وبعض البيانات تُحفظ محلياً.

## الملخص

- الإصدار الحالي في الكود: `0.22.1` / `code 26` على فرع `dev`.
- آخر APK منشور فعلياً: `v0.22.0-beta.1` (0.22.0 / code 25). لا يوجد بعدُ وسم للإصدار 0.22.1.
- من لوحة التحكم: تعيين مشرفين ومطورين، إدارة حتى 3 حسابات، و18 تبويباً مع مراجعة خطط التعلم.
- في التطبيق: مذكرات غنية، استيراد خطط التعلم، مزامنة، قفل، صوت مدفوع، وموافقة حقوق قبل الدخول.
- سجل الإصدارات الكامل في `config/releases.json` (حتى 0.22.1)؛ مراجعة العيوب في `docs/dev/REVIEW_2026-11-28.md`.
- سياسة الإصدار: كل وسم `v*` يبني APK عبر `release.yml` ويُرفق تلقائياً معه `docs/mother-panel/y-dimensions-mother-panel.zip` كأصل في الإصدار.
- التوقيع: إن لم تُضبط أسرار `KEYSTORE_B64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` في المستودع، يُوقّع APK بمفتاح الاختبار المضمّن `ci/test-signing.p12` مع تحذير في سجل CI؛ توقيع الإنتاج يحتاج الأسرار الأربعة.

## البناء

اتبع `docs/dev/BUILD_LOCAL.md`. البناء والنشر على GitHub Releases عند دفع tag فقط.

```
python3 server/tools/build_panel_data.py
python3 server/tools/build_mother_panel_zip.py
git tag -a v0.22.1-beta.1 -m "v0.22.1-beta.1"
git push origin v0.22.1-beta.1
```

الخط يفشل قبل البناء إن كان رقم الوسم لا يساوي `versionName` في `app/build.gradle.kts`،
ويشغّل اختبارات الوحدة `testDebugUnitTest` قبل بناء APK.

## الهيكل

```
app/       تطبيق أندرويد
server/    خادم PHP + اللوحة الأساسية + ترحيلات SQL
config/    بيئات التشغيل وبيانات التطبيق
docs/plan/ ملخص الخطة وصفحة الاقتراحات والملاحظات
docs/      القواعد، البناء، الأصول، التشخيص، لوحة الأم، توثيق المستخدم
.github/   خط البناء
```

## قواعد مختصرة

اقرأ `docs/dev/RULES.md` و`handover_state.md`. قاعدة واحدة موحّدة: `users` واحدة لكل التطبيقات، ولا جدول مستخدمين خاص بتطبيق.
<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->
