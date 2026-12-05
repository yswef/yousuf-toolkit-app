<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

# سجل التغييرات — Y- Dimensions

> `versionCode` 32 · نُشر ضمن الإصدار `v0.25.6`.

## 0.25.6 — تصحيح فشل البناء

الوسم `v0.25.5` بُني وفشل: سير `release.yml` يعيد توليد `server/public/panel/data/*`
و`docs/mother-panel/y-dimensions-mother-panel.zip` من رقم الإصدار نفسه، ويفشل إن لم تكن النتيجة
مطابقة لما هو مُلتزَم به مسبقاً. رفعت رقم الإصدار دون تشغيل أدوات التوليد، فاكتشفه CI. هذا الإصدار
يصحح ذلك فقط (لا تغييرات وظيفية عن 0.25.5):

- تشغيل `server/tools/build_panel_data.py` و`build_mother_panel_zip.py` وتثبيت نتيجتهما.
- الوسم `v0.25.5` يبقى موسوماً على التزام فاشل البناء — استخدم `v0.25.6` بدلاً منه.

## 0.25.5 — تحصين الخادم + تحسينات واجهة

### أُصلح (خادم PHP)

- **حماية من تخمين كلمة المرور**: جدول `login_throttle` (`009_security.sql`) ووحدة `src/security.php` الجديدة؛
  قفل مؤقت 15 دقيقة بعد 5 محاولات دخول فاشلة لكل IP + بريد، مع تصفير العداد عند نجاح الدخول.
- **استرجاع كلمة المرور صار فعلياً**: `auth_forgot()`/`auth_reset()` الجديدة في `src/auth.php` تولّد رمزاً عشوائياً (32 بايت)،
  تخزّن بصمته SHA-256 في جدول `password_resets` الجديد بصلاحية 30 دقيقة ولمرة استخدام واحدة، وتُبطل كل جلسات المستخدم بعد التغيير.
  لا يزال الإرسال الفعلي للبريد ناقصاً (يُكتب حالياً في `storage/mail_outbox/outbox.log`) — يحتاج ربط مزوّد SMTP حقيقي لاحقاً.
- **إغلاق تسريب معلومات المطوّر**: نقطة `devmode.php?action=tests` صارت تتحقق من صلاحية `developer_accounts` قبل الاستجابة،
  بنفس ما يطبّقه `action=status`.
- **رفض `http://` في بناء الإصدار الفعلي**: `core/net/Api.kt` يسمح بعنوان غير مشفّر فقط عند `BuildConfig.DEBUG`.

### تحسين (واجهة Kotlin)

- تدرّجات لونية حقيقية بدل الألوان المسطحة في بطاقات الثيمات (`Skin.kt`, `V3.kt`) والبطاقات الزجاجية (`PathTab.kt`).

> ⚠️ هذه الدفعة لم تُبنَ محلياً (لا تتوفر Android SDK/Gradle في بيئة المراجعة) — تم التحقق من ملفات PHP فقط عبر `php -l`.
> تأكد من `./gradlew assembleDebug` قبل اعتماد الإصدار. لم يُنشأ أي مفتاح توقيع إنتاج ولا أسرار حقيقية ضمن هذه الدفعة.

## 0.25.4 — كتاب Git المستقل (Repo Migrator)

### أُضيف

- **كتاب «إدارة مستودعات Git»** مستقل في شبكة الأدوات، بديلاً عن قسم Git داخل الإعدادات، مع 13 صفحة:
  Overview، المستودعات المحلية، مستودعات GitHub، التغييرات، الالتزامات، الفروع، التاريخ والفروق،
  المزامنة، النسخ الاحتياطية، الترحيل، الجودة والأمان، الوسوم والإصدارات، الإعدادات والحسابات.
- **حالة مشتركة** (`GitBookState`) تُبقي المستودع المحدد أثناء التنقل بين الصفحات، وروابط قديمة عبر `Routes.GIT` تُحوَّل إلى الكتاب.
- **دعم `.rmpatch`**: `manifest.json`، `checksums.sha256`، `files/`، حزمة خفيفة تُبقي أيقونات التطبيق وتستبدل الصور بـ`.placeholder.txt`،
  وخيار With Images منفصل.
- **مستودعات GitHub** عبر REST: استعراض/بحث/تصفية، ربط، إنشاء، إعادة تسمية، Fork، Transfer بتأكيد مزدوج،
  إضافة إلى Releases/Tags/Issues/PRs/Actions/Collaborators/Topics وحسب الصلاحيات.
- **حسابات GitHub متعددة**، رموز في Android Keystore (AES-GCM) فقط، وترحيل تلقائي للرمز القديم من `state.json`.
- **نسخ احتياطية محلية** (Zip + `backup.json`) باستعادة إلى مجلد جديد ومقارنة قبل التطبيق.
- **فحص أمان محلي**: أسرار، ملفات حساسة، ملفات كبيرة، صحة المستودع.
- **مستودعات محلية** عبر SAF: Snapshot للقراءة، Clone للقراءة فقط، إزالة من القائمة مقابل حذف الملفات بتأكيد كتابي.

### تغيّر

- قسم Git في الإعدادات أصبح رأس **الأدوات** فقط، مع بقاء بقية الأقسام والروابط كما هي.
- تحديث كتالوج لوحة التحكم و`docs/mother-panel/y-dimensions-mother-panel.zip` ليشملا الكتاب الجديد.

### إصلاحات

- `ArchivePaths.isSensitive` يرفض `.git` كمسار جذري أيضاً (كان يرفض `/.git/` فقط)، فلا يدخل مجلد Git في أي حزمة أو نسخة.
- `SnapshotBackend` لم يعد يحجب دالة `unsupported` في الواجهة (أُعيدت تسميتها محلياً).
- `PackageFormat.verify` يعيد `Unit` من كل فرع بدل خلط `return@forEach` بقيمة `Boolean`.
- `GitHubClient` يفكّ `workflow_runs` و`topics` كمصفوفات JSON بدل `.toList()` الخاطئة.

### الاختبارات

- `DiffParserTest`, `ArchivePathsTest`, `ChangePlannerTest`, `SyncAnalyzerTest`, `FileDiffBuilderTest`,
  `GitRepoRefTest`, `GitReposTest`, `GitAccountsTest`, `PackageFormatTest` (JVM)،
  و`GitBookNavigationTest` (Android، API 34).
- `testOptions { unitTests.isReturnDefaultValues = true }` + `org.json:json:20240303` لتعمل اختبارات JVM.
- `ci/annotate_unit_tests.py` يعلن أسماء الاختبارات الفاشلة في GitHub Actions.

### حدود معروفة

- **لا محرك Git محلي مدمج بعد**: Stage/Commit/Push/Pull/Merge/Rebase/Stash/Cherry-pick تظهر «غير مدعوم» مع السبب،
  ولا تُعرض أزرار وهمية. الموصى به: وحدة JGit لاحقاً كما في `docs/GIT_BOOK.md`.
- لا مهام ولا جدولة داخل الكتاب (خارج النطاق المطلوب).
