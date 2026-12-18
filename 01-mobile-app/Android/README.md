# تطبيقات Android

أضف كل تطبيق Android كمشروع مستقل باسم ثابت ومناسب للمستودع داخل هذا القسم. المشروع الحالي هو `Y-Dimensions/` ويحتوي Gradle Wrapper وملفات إعداد المشروع وموديول `app/` الخاص به.

- البناء من جذر المستودع: `./01-mobile-app/Android/Y-Dimensions/gradlew -p 01-mobile-app/Android/Y-Dimensions testDebugUnitTest assembleDebug`.
- إعداد نسخة Android الخاص به في `Y-Dimensions/build-config.json`.
- الإعدادات المشتركة غير الخاصة بتطبيق بعينه موجودة في `06-shared-components/config/`.
- لا تضع مفاتيح التوقيع أو الملفات الناتجة هنا.