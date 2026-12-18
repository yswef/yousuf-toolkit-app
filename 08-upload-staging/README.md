# مساحة الملفات المؤقتة

هذه مساحة **تجميع ورفع** وليست مكان المصدر النشط لأي تطبيق أو موقع. يشغّل `07-development-tools/scripts/pu` من جذر المستودع لرفع محتوياتها. الأداة `08-upload-staging/done` تحذف المساحة من الشجرة والتاريخ، لذلك لا تشغّلها إلا بطلب صريح وبعد التأكد من انتهاء الحاجة إلى كل محتوياتها.

## الأقسام

| المسار | الاستخدام |
|---|---|
| `01-mobile-app/Android/` | ملفات Android المؤقتة أو الواردة؛ مصدر تطبيق Android الحالي في `01-mobile-app/Android/Y-Dimensions/`. |
| `01-mobile-app/iPhone/` | ملفات iPhone/iOS الواردة أو مواصفات مستقبلية؛ لا يوجد تطبيق iOS فعلي حالياً. |
| `02-application-control-panel/` | نسخ توزيع مؤقتة للوحة/API؛ المصدر النشط `02-application-control-panel/Y-Dimensions/`. |
| `03-profile-site-mother-panel/` | مرفقات الموقع. المصدر النشط للموقع ولوحة الأم `03-profile-site-mother-panel/site-root/`. |
| `04-computer-application/Windows/`, `Linux/`, `macOS/` | ملفات مستقبلية مستقلة لكل نظام؛ لا توجد تطبيقات سطح مكتب فعلية حالياً. |
| `05-websites-and-documentation/` | مواقع ومراجع وكتب مرفوعة، ومنها مشروع المكتبة. |

## حدود مهمة

- مصادر المشاريع النشطة مصنفة في جذر المستودع تحت `01-mobile-app/`, `02-application-control-panel/`, `03-profile-site-mother-panel/`, `04-computer-application/`, `05-websites-and-documentation/`, `06-shared-components/`, و`07-development-tools/`.
- ملفات GitHub Actions تبقى في `.github/workflows/` لأن GitHub يشترط هذا المسار.
- لا تضع مفاتيح أو أسراراً أو نسخ قواعد بيانات حية هنا. استخدم ملفات `*.example.*` للتهيئة.
- راجع `08-upload-staging/RULES.md` قبل إضافة ملفات. احتفظ بالأصل عند أي تحويل أو أرشفة، ولا تستبدل النسخ دون تحقق.
