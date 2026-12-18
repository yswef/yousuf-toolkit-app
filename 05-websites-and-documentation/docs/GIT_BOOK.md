# كتاب Git المستقل — دليل الميزات والحدود
<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

هذا المستند يشرح كتاب **إدارة مستودعات Git** داخل التطبيق: ما هو منفَّذ فعلياً، وما لا تدعمه بيئة الهاتف في هذا البناء، وكيف تُخزَّن الرموز، وكيف تعمل الحزم والنسخ الاحتياطية. لا تعرض الشاشات زراً لوظيفة غير منفَّذة؛ تظهر الوظيفة كغير مدعومة مع السبب.

## 1. مكان الكتاب والتنقل

- الكتاب مستقل في شبكة **الأدوات** (`feature/home/Books.kt`) بالمسار `Routes.GIT` = `git`، ولم يعد داخل الإعدادات.
- المسارات: `git` (Overview)، `gitbook_local`، `gitbook_github`، `gitbook_changes`، `gitbook_commits`، `gitbook_branches`، `gitbook_history`، `gitbook_sync`، `gitbook_backups`، `gitbook_migration`، `gitbook_quality`، `gitbook_tags`، `gitbook_settings`، والتفاصيل `gitbook_detail/{pane}`.
- `GitBookState` واحد يُنشأ في `AppNav` ويُشارك بين كل الصفحات، فيبقى المستودع المحدد محفوظاً أثناء التنقل. `Routes.GIT` القديم ما زال صالحاً للروابط وWidget، ويُعيد التوجيه إلى الكتاب الجديد.

## 2. قائمة الميزات: موجودة / مضافة / غير مدعومة

### منفَّذ ويعمل في هذا البناء

| المجال | ما يُنفَّذ فعلياً | كيف |
| --- | --- | --- |
| مستودعات GitHub | استعراض، بحث، تصفية خاص/عام، ربط، إنشاء، إعادة تسمية، Fork، Transfer (حسب صلاحيات الرمز) | `core/git/book/GitHubClient.kt` عبر REST API |
| تفاصيل GitHub | الفروع، آخر Commits، المقارنة (ahead/behind)، Releases، Tags، Issues، Pull Requests، Actions، Collaborators، Topics | نفس العميل |
| المزامنة | **Fetch أولاً** (تحديث مراجع GitHub)، تحليل Clean/Ahead/Behind/Diverged، Merge بعيد عبر API بعد تأكيد | صفحة Sync |
| المستودعات المحلية | فتح مجلد عبر منتقي النظام ونسخه كـSnapshot خاص بالتطبيق، Clone (أرشيف GitHub للقراءة فقط)، ربط بعيد فقط، إزالة من القائمة، حذف الملفات بتأكيد كتابي `DELETE` | `FolderSnapshot.kt`, `RepoImportService.kt` |
| الفروع | عرض المحلي/البعيد، التبديل، إنشاء، إعادة تسمية، حذف (بعد حماية الفرع الحالي والافتراضي)، مقارنة | `SnapshotBackend` + API |
| التاريخ | سجل مبسّط، بحث، مقارنة بصمتين، عرض Diff، نسخ البصمة، استعادة ملف | `log`, `diffCommits` |
| النسخ الاحتياطية | Zip محلي بترويسة `backup.json`، استعادة إلى **مجلد جديد**، مقارنة قبل التطبيق، حذف | `BackupManager.kt` |
| حزم .rmpatch | إنشاء خفيفة (Placeholder) أو With Images، manifest، checksums.sha256، تحقق SHA-256، منع Zip Slip والمسارات المطلقة، معاينة جديد/معدّل/متعارض، نسخة احتياطية قبل التطبيق | `packageformat/*` |
| Commit per file | خطة Commit لكل ملف أو مجمّعة، لا Commit لملف غير متغير، ولا Commit فارغ | `ChangePlanner`, صفحة Commits |
| الجودة والأمان | Scanner محلي للأسرار (مع إخفاء القيم)، الملفات الحساسة، الملفات الكبيرة، صحة المستودع وإحصاءات | `RepositoryScanner.kt` |
| الحسابات | أكثر من حساب GitHub، تخزين الرموز في Android Keystore فقط، ترحيل الرمز القديم | `GitAccounts.kt`, `AndroidSecureText.kt` |
| اللغات | عربي/إنجليزي، RTL/LTR عبر `strings_features.xml` و`values-en/strings.xml` | موارد التطبيق |

### واجهة موجودة لكن العملية تحتاج محرك Git محلي (تظهر «غير مدعوم» مع السبب)

Stage، Unstage، Discard، Commit/Amend الحقيقي، Push، Pull، Merge/Rebase المحلي، Cherry-pick، Stash/Apply/Drop، استعادة ملف من Commit على مستودع محلي، تغيير الهوية، Git LFS، Submodules، Worktrees، Git Hooks، Aliases التنفيذية.

**السبب:** التطبيق لا يضم حالياً محرك Git محلياً (JGit)؛ جُرِّب محرك Kotlin خفيف أثناء العمل ورفُض لأنه لا ينتج packfiles صالحة لعمليات الشبكة، فلا يمكنه الوفاء بمعايير القبول. لا تعرض الشاشات نجاحاً وهمياً؛ `DefaultGitFactory` يعيد `SnapshotBackend` للمجلدات الحقيقية (قراءة فقط) و`LocalBackend` للروابط البعيدة، و`capabilities` فارغة يعني تعطيل الأزرار وشرح السبب.

> خطة إضافة المحرك: وحدة `:gitengine` تعتمد `org.eclipse.jgit` (النسخة 5.x متوافقة مع Android API 26+ كما توثّق مشكلات JGit المعروفة مع `readNBytes`) + `org.eclipse.jgit.http.server`، مع `HttpConnectionFactory` يدعم مصادقة Bearer، ثم تشغيل اختبارات Stage/Commit/Stash/Diff وClean/Ahead/Behind/Diverged/Conflict من معايير القبول.

## 3. المصادقة والتخزين الآمن

- الرمز يُدخَل في **الإعدادات والحسابات**، ويُتحقق منه بـ`GET /user` قبل حفظه.
- التخزين: `AndroidSecureText` يستخدم مفتاح AES-GCM غير قابل للتصدير داخل **Android Keystore** (`VaultCrypto`)، والنص المشفّر فقط يُحفظ في `SharedPreferences` خاص بالتطبيق (`git_secrets`).
- لا يُكتب الرمز في `state.json` أو `accounts.json` أو السجلات أو النسخ الاحتياطية أو الحزم. `GitAccount.toString()` لا يعرض الرمز، والرمز لا يُعاد عرضه في الشاشة بعد الحفظ.
- الرمز القديم `gitToken` في `state.json`: يُقرأ مرة واحدة عبر `Store.takeLegacyToken()`، يُنقل إلى المخزن الآمن ويُحذف من الملف فوراً.
- الصلاحيات المقترحة: Fine-grained token بصلاحيات `Contents` (قراءة/كتابة)، `Metadata` (قراءة)، و`Administration` فقط عند الحاجة للإنشاء/النقل. الرموز القديمة `repo` تعمل لكنها أوسع من اللازم.
- أخطاء 401/403/404/الحدود تُترجم إلى رسائل مفهومة، وقائمة الحسابات تسمح بالتبديل أو تسجيل الخروج الفردي أو الكلي.

## 4. الحزم (Project Exchange)

```
manifest.json        # الإصدار، المستودع، الإجراءات، البصمات، رسالة Commit المقترحة، المستبعد
checksums.sha256     # "<sha256>  <path>" لكل ملف مخزَّن
files/<path>         # المحتوى
files/<image>.placeholder.txt  # في الحزمة الخفيفة
```

- **الخفيفة**: تستبعد الصور والفيديو والملفات المتجاهلة (`build`, `node_modules`, …) والحساسة (`.env`, `*.p12`, `config.php`, …)، وتُبقي أيقونات التطبيق (`res/mipmap`, `ic_launcher`, `res/values`). تُستبدل الصور بملف `.placeholder.txt` صغير.
- **With Images**: تضم الصور الحقيقية فقط (الفيديو يبقى مستبعداً)، وتحذّر من الحجم.
- الاستيراد: تحقق من manifest وSHA-256 والمسارات قبل أي كتابة، معاينة لكل ملف مع Diff، ثم نسخة احتياطية، ثم تطبيق في **مجلد جديد** افتراضياً.
- **لا تُطبَّق** إدخالات `delete` أبداً، ولا تُطبَّق Placeholder كصورة، ولا تُلمس الصور المحلية. الملفات المحلية غير الموجودة في الحزمة تبقى كما هي.
- الحدود: 20,000 مدخل، 64 MiB للمدخل، 512 MiB إجمالاً، مع إنشاء في الخلفية وتقدّم `Progress`.

## 5. الأمان

- Zip Slip: `ArchivePaths.safeRelativePath` يرفض `..` والمسارات المطلقة وأحرف محركات الأقراص والشرطات العكسية؛ `resolveInside` يتحقق من المسار النهائي بعد `canonicalFile`.
- الملفات الحساسة لا تدخل الحزم ولا تُنسخ في Snapshots.
- Scanner يعمل محلياً فقط، ويُخفي القيم (••••) ولا يرسل أي شيء لخدمة خارجية.
- فحص الأسرار يغطي: مفاتيح خاصة، رموز GitHub، AWS، Google، Slack، وأنماط أسرار عامة، مع حد للملفات والبايتات.
- أي عملية مدمّرة (حذف مجلد، حذف فرع، تجاهل تغييرات، Merge بعيد، نقل ملكية، إنشاء Tag/Release) تحتاج حوار تأكيد.

## 6. الاختبارات

- JVM Unit (`01-mobile-app/Android/Y-Dimensions/app/src/test/kotlin/`)، تُشغَّل بـ`cd 01-mobile-app/Android/Y-Dimensions && ./gradlew testDebugUnitTest`:
  - `core/git/engine/DiffParserTest.kt`: `DiffParserTest` (Unified diff، إعادة تسمية)، `ArchivePathsTest` (Zip Slip، المسارات المطلقة، الملفات الحساسة، `resolveInside`).
  - `core/git/engine/ChangePlannerTest.kt`: `ChangePlannerTest` (Commit لكل ملف/مجمّع، تجاهل غير المتغير)، `SyncAnalyzerTest` (Clean/Ahead/Behind/Diverged)، `FileDiffBuilderTest`، `GitRepoRefTest`.
  - `core/git/engine/GitReposTest.kt`: `GitReposTest` (إضافة/تحديث/إزالة/ترشيح)، `GitAccountsTest` (تعدد الحسابات، عدم تخزين الرمز في JSON).
  - `core/git/packageformat/PackageFormatTest.kt`: الحزمة الخفيفة، With Images، manifest/checksums، رفض SHA غير المطابق، تجاهل Placeholder، رفض Zip Slip عند الاستخراج.
  - ملاحظة: اختبارات JVM تحتاج `testOptions { unitTests.isReturnDefaultValues = true }` و`org.json:json` لأن stubs الخاصة بـ`android.jar` ترمي «not mocked».
- Android Instrumented (`01-mobile-app/Android/Y-Dimensions/app/src/androidTest/kotlin/core/git/GitBookNavigationTest.kt`): فتح الكتاب من مسار `git`، التأكد من الصفحات الـ13، بقاء المستودع المحدد أثناء التنقل، وعدم ظهور الرمز في التفضيلات العادية.
- `07-development-tools/ci/annotate_unit_tests.py` يحوّل نتائج JUnit XML إلى تعليقات على الـPR حتى لا تضيع الأعطال خلف حد التعليقات.
- CI: `android-validation.yml` يشغّل Unit + `assembleRelease` في وظيفة `validate`، ثم وظيفة `instrumentation` مستقلة تشغّل الاختبارات على محاكي API 34 وترفع APK للاختبار (ليس إصداراً).
- `.github/workflows/server-validation.yml` يعيد بناء كتالوج اللوحة ويقارنه بالملف الملتزم؛ أي تعديل في `feature/home/Books.kt` يتطلب تحديث `02-application-control-panel/Y-Dimensions/public/panel/data` و`05-websites-and-documentation/docs/mother-panel/*.zip` (أمر: `python3 02-application-control-panel/Y-Dimensions/tools/build_panel_data.py && python3 02-application-control-panel/Y-Dimensions/tools/build_mother_panel_zip.py`).

## 7. قيود بيئة الهاتف (مذكورة للمستخدم)

- لا جذر ولا shell؛ عمليات Git تحتاج مكتبة مدمجة أو GitHub API.
- النظام قد يقيّد الخلفية والتخزين؛ لذلك تُستخدم مساحة التطبيق الخاصة (بلا أذونات تخزين) ومنتقي SAF للمجلدات.
- GitHub API له حدود معدل (60/ساعة بدون رمز، 5000/ساعة مع رمز)؛ تُعرض الرسالة والسبب.
- الشبكة قد تنقطع؛ كل عملية شبكية تُظهر حالة خطأ قابلة لإعادة المحاولة.
