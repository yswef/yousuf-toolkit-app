# تطبيقات الجوال

كل منتج جوال له مجلد مستقل داخل منصته؛ لا تخلط نسخ منتجات مختلفة في مشروع Android واحد.

```text
01-mobile-app/
├── Android/<product-slug>/   # مشروع Gradle مستقل لكل تطبيق Android
└── iPhone/<product-slug>/    # مشروع Xcode مستقل عند بدء تطوير iOS
```

المشروع الحالي: [`Android/Y-Dimensions/`](Android/Y-Dimensions/). لا يوجد حالياً مشروع iOS فعلي؛ راجع [`iPhone/README.md`](iPhone/README.md).