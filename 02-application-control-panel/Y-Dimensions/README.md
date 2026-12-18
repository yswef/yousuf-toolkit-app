<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

# Y-Dimensions — API ولوحة التحكم

خادم PHP 8.1+ لقاعدة MySQL 8، بواجهة JSON تحت `/api`.

## التهيئة

1. انسخ `config/config.example.php` إلى `config/config.php` واملأ `db` و`base_url`.
2. `allowed_origins` لقائمة أصول الويب المسموح لها، واتركها فارغة لتطبيق أندرويد.
3. استورد الترحيلات في قاعدة واحدة موحّدة: لا تُنفِّذ `001_init.sql` كما هو على قاعدة فيها `users`؛ طبّق `05-websites-and-documentation/docs/mother-panel/MOTHER_PANEL_HANDOFF.md` ثم استورد الترحيلات غير المكررة `002_admin.sql`…`009_security.sql`. `001_init.sql` يصلح لقاعدة فارغة جديدة فقط. الترحيلان 008 و009 يضيفان العملات وأدوات الأمان؛ ترحيل 007 ينشئ مهام XP/العملات وبريد التحقق، ويتطلب تهيئة `mail()` في PHP لإرسال رموز البريد.
4. للدومين الفارغ فقط اجعل جذر النطاق `02-application-control-panel/Y-Dimensions/public`، وليس جذر المستودع؛ مجلدات الإعداد والمصدر محمية بـ `.htaccess`. **أما إذا كان `public_html/` فيه لوحة أم/موقع آخر فلا ترفع `02-application-control-panel/Y-Dimensions/public/` إلى الجذر**: شغّل `python3 02-application-control-panel/Y-Dimensions/tools/build_mother_panel_zip.py` واستخرج `05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip` داخل المجلد الذي تخصصه لوحة الأم. **اللوحة الأساسية التنفيذية هي `public/panel/` داخل الحزمة**؛ `public/admin/` و`public/boards/` مستبعدان منها. الشرح: `05-websites-and-documentation/docs/mother-panel/UPLOAD_TO_MOTHER_PANEL.md`.
5. أضف عناصر المتجر ومواسم الغارات من SQL؛ لا توجد بيانات تجريبية مبطّنة.

## نقاط النهاية

- `GET /` فحص صحة (يعيد أيضاً `panel/`).
- `GET /panel/` اللوحة الأساسية: الرئيسية، التطبيقات، الكتب، الأدوات والجداول، المستخدمون، التراخيص، الآراء، تنفيذ الأوامر، الحقول التلقائية، الـ API. نفس `admin_token` و`yd_admin`.
- `GET /panel/api/*.php` محوّلات إلى نقاط `/api/*.php` الحقيقية، ليصلح `/panel` كعنوان API للتطبيق.
- `POST /api/auth.php?action=register|login|logout|forgot`.
- `POST /api/sync.php` مع `Authorization: Bearer <token>`.
- `GET|POST /api/forum.php?action=threads|posts|new_thread|new_post`.
- `GET|POST /api/shop.php?action=list|buy`.
- `GET|POST /api/raids.php?action=info|checkin`.
- `GET /api/rewards.php?action=list` و`POST` لإكمال المهام، وإرسال/التحقق من رمز البريد، واستلام XP والعملات مرة واحدة لكل مهمة.
- `GET|POST|DELETE /api/vault.php`.
- `GET|POST /api/license.php`.
- `GET|POST /admin/` لوحة إدارة محمية بـ `admin_token`، وكلها في مجلد واحد `public/admin/`.
- `GET /panel/` اللوحة الأساسية التنفيذية: متطلبات التطبيقات، التحديثات الفرعية، الأجهزة، الإصدارات، الأوامر، تبويب الـ API.
- `GET|POST /api/devices.php` الأجهزة المسجّلة وتسجيل الخروج عن بُعد.
- `GET /api/content.php?action=manifest` بيان التحديثات الفرعية (بيانات فقط بلا APK) و`action=file` لتنزيل ملف متغيّر.
- `GET|POST /api/requirements.php` متطلبات التطبيقات ومصادر الأصول مع الفرز والتأشير.

نشر هوستنجر: `HOSTINGER.md`. شرح اللوحة الأساسية ولماذا تُملأ الحقول تلقائياً: `public/panel/README.md`. توليد بياناتها: `python3 02-application-control-panel/Y-Dimensions/tools/build_panel_data.py`.

الحقول الزمنية كلها Unix UTC بالثواني. الخزنة تستقبل حمولة مشفّرة من الجهاز كما هي ولا يفكّه الخادم.

- `GET /api/devmode.php?action=status` صلاحية المطور وكتالوج الاختبارات (توكن المستخدم).
- `GET|POST /api/learning.php` رفع خطة تعليمية ومراجعتها ونشر الموقع المعتمد، مع `panel/?p=learning`.
- `GET|POST /api/diagnostics.php` مطابقة حل معروف / استقبال بلاغ تشخيص مجهّل / سرد البلاغات للوحة.
- `panel/?p=developers` تعيين المطورين وحسابات المشرفين (حد أقصى 3)، `p=devtests` كتالوج الاختبارات، `p=diagnostics` البلاغات والحلول.

> عند التثبيت داخل مجلد مخصص، كل مسار أعلاه يسبقه `app_public_url` الذي تُرجعه لوحة الأم؛
> مثلاً `GET {app_public_url}/panel/` وليس `https://<domain>/panel/`، و`api_base` هو نفسه
> `app_public_url` أو `{app_public_url}/panel`.
<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->
