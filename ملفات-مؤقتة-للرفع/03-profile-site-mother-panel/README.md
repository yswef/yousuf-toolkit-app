# موقع الملف الشخصي ولوحة الأم

`site-root/` هو جذر نسخة الموقع المرفوعة سابقاً. يحتوي صفحات الموقع، لوحة الأم، بيانات الموقع، ونسخة لوحة Y-Dimensions الفرعية في `site-root/data/boards/y-dimensions/panel.zip`.

نسخة لوحة Y-Dimensions تُزامَن من مصدرها `server/` عبر `server/tools/build_mother_panel_zip.py`. احتفظ بقاعدة البيانات والملفات الداخلية كما هي؛ لا تحذف بيانات ولا تستبدل ملف إعداد حيّاً. قبل النشر، اتبع تعليمات `site-root/docs/DEPLOY-UPDATE.md` وملفات التسليم داخل الموقع.
