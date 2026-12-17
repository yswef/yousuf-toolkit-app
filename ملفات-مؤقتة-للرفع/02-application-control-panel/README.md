# Application control panel — لوحة تطبيق Y-Dimensions

مصدر اللوحة وواجهات الـAPI الفعلية هو `server/` في جذر المستودع، وحزمة النشر الأساسية هي `docs/mother-panel/y-dimensions-mother-panel.zip`.

يُحدّث `latest/y-dimensions-mother-panel.zip` تلقائياً عند تشغيل:

```bash
python3 server/tools/build_panel_data.py
python3 server/tools/build_mother_panel_zip.py
```

الحزمة الموجودة هنا مرآة رفع قابلة لإعادة التوليد، وليست مصدراً مستقلاً. لا تُعدّلها يدوياً ولا تضع `config.php` أو بيانات دخول حقيقية فيها.
