# المرحلة 1 — الأساس

## ما تم
- هيكل مجلدات المشروع (`config`, `database`, `includes`, `public`, `uploads`, `storage`, `docs`).
- قاعدة بيانات SQLite كاملة (`database/schema.sql`): categories, tags, topics, authors,
  series, books (عمود `status` يغطي pending/moved/deleted/rejected بدل جداول منفصلة),
  remaining_books (صفحة المتبقي), best_sellers (صفحة 2), extraction_batches (صفحة 10), settings (صفحة 11).
- زرع تلقائي لـ 26 فئة و264 وسم فرعي منقولة حرفياً من ملفك (`database/categories_seed_data.php`,
  تم التحقق آلياً من العدد قبل التسليم).
- `database/init.php`: ينشئ القاعدة، يطبّق المخطط، يزرع البيانات، ويطبع تقرير نجاح/فشل
  (شغّله وارجع لي المخرجات لو صار أي FAIL).
- `composer.json` يحدد `setasign/fpdi` + `fpdf` لمرحلة مقارنة الـ PDF القادمة.

## خطوات التشغيل على سيرفرك
```bash
cd library-system
php database/init.php
```
يفترض يطبع في الآخر `RESULT: SUCCESS`.
(composer install صار اختياري فقط — شوف docs/fixes-log.md)

## لم يُبنَ بعد (المراحل القادمة)
- واجهات الصفحات (الرئيسية، القائمة الجانبية، عرض الكتب...).
- منطق رفع ومقارنة PDF.
- جدول topics ما زال فاضي (المستوى الثالث بالقائمة الجانبية) — سيُعبّى تدريجياً بعد
  الاتفاق على المجالات الأولى في مرحلة المحتوى.
