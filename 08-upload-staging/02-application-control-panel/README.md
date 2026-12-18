# Application control panel — لوحة تطبيق Y-Dimensions

مصدر اللوحة وواجهات API الفعلية هو `02-application-control-panel/Y-Dimensions/`، وحزمة النشر الأساسية `05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip`.

يُحدّث `latest/y-dimensions-mother-panel.zip` من جذر المستودع عبر:

```bash
python3 02-application-control-panel/Y-Dimensions/tools/build_panel_data.py
python3 02-application-control-panel/Y-Dimensions/tools/build_mother_panel_zip.py
```

الحزمة هنا مرآة رفع قابلة لإعادة التوليد، وليست مصدراً مستقلاً. لا تُعدّلها يدوياً ولا تضع `config.php` أو بيانات دخول حقيقية فيها.
