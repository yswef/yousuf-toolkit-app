# تقرير مراجعة كود — إعادة بناء Flutter (Y-Dimensions)

## مقدمة

- **تاريخ المراجعة:** 2026-12-22
- **آخر commit تمت مراجعته (الـ hash الكامل من `git log`):**
  `00bceddb010cbf5eede5a3787daf91e5afe61f9c` — بتاريخ 2026-12-21، ورسالته:
  `Merge branch 'flutter/rebuild' into main`.
  أُجريت المراجعة على فرع العمل الحالي المشتق من هذا الـ commit مباشرة.
- **عدد الملفات التي فُتحت فعلياً:** 56 ملفاً في نطاق المشروع قُرئت كاملة
  (7 ملفات إلزامية من الخطوة 2 + `analysis_options.yaml` + ملفا الترجمة
  `ar.json`/`en.json` + `assets/config/app.json` + 39 ملف Dart تحت `lib/` +
  6 ملفات اختبار تحت `test/` — مجموع ملفات Dart المقروءة سطراً سطراً 45 ملفاً
  بعدد 4296 سطراً)، إضافة إلى فحوص موضعية (`grep`/`wc -l`/قراءة مقاطع) لستة
  ملفات Kotlin مرجعية من التطبيق الأصلي المجمّد للتحقق من ادعاءات التوثيق
  في المحور 7 حصراً، دون أي تعديل عليها.
- **النطاق:** التطبيق الجديد الوحيد الذي رُوجع هو
  `01-mobile-app/Flutter/Y-Dimensions`. لم يُعدَّل أي ملف سوى هذا التقرير.

### ملخص تنفيذي (أخطر النتائج، بالترتيب)

1. **فقدان بيانات محتمل عند فشل قراءة الملف المحفوظ:** خطأ التخزين يُبتلع
   ويُستبدل بحالة فارغة، ثم تُحفظ الحالة الفارغة فوق الملف الأصلي عند أول
   تعديل (المحور 1، البند 1.1).
2. **تسجيل الدخول لا يمكن أن ينجح أبداً في الإعداد الحالي:** عميل الشبكة
   يُبنى بعنوان خادم فارغ، فيُرفض كل طلب قبل إرساله (المحوران 1 و5).
3. **استثناءات من تحليل ردّ الخادم تهرب من نمط `Result`** وتُجمّد حالة
   زرّ «تسجيل الدخول» إلى الأبد عند أي ردّ مشوّه الأنواع (المحوران 1 و5).
4. **اختبار اكتمال الترجمة يفشل بحد ذاته** بسبب تعليق برمجي، وفي الوقت نفسه
   لا يرصد أربعة مفاتيح رسائل خطأ مفقودة من ملفي JSON ستظهر للمستخدم
   كنصوص إنجليزية خام (المحوران 4 و6).
5. **طبقة Domain تستورد Flutter** رغم أن تعليقها الأول يزعم العكس
   (المحور 3)، وبعض قواعد العمل تُستدعى بشكل غير متسق (المحور 1).

### منهجية التحقق

كل ملاحظة في هذا التقرير بُنيت على فتح الملف وقراءة السطر نفسه، مدعومة
حيث أمكن بفحوص آلية أُعيد تنفيذها أثناء المراجعة: مقارنة آلية لملفي
الترجمة بسكربت Python (طابقتا 107/107 مفتاحاً)، إعادة تنفيذ تعبير
الاختبار النظامي (regex) الخاص باختبار الترجمة بحرفيته، إعادة حساب
يدوية لكل توقعات الاختبارات مقابل منطق الدوال، ومحاكاة بايثون أمينة
لخوارزمية مواقيت الصلاة للتحقق من أرقام اختبارها (المحور 6)، وفحص
`grep` الشامل لاستيرادات Domain وللتحويلات القسرية `as` ولعمليات
`.clamp()` ولمفاتيح الترجمة. لم يُشغَّل أي كود Dart فعلياً لغياب
Flutter SDK (انظر المحور 10).

---

## المحور 1: أخطاء برمجية حقيقية (Bugs)

### 1.1 [حرج — فقدان بيانات] فشل تحميل الحالة يُبتلع ثم يُحفظ فوق الملف الأصلي

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/providers.dart`
- **الأسطر 67–70:**
  ```dart
  final base = loaded.when(ok: (s) => s, err: (f) {
    ref.read(lastFailureProvider.notifier).state = f;
    return const LifeState();
  });
  ```
- **الشرح:** عند فشل `LifeRepositoryImpl.load()` (مثلاً تلف ملف
  `state.json` ونسخته الاحتياطية معاً، أو خطأ صلاحيات ملفات يمرّ عبر
  `catch` المستودع في
  `01-mobile-app/Flutter/Y-Dimensions/lib/data/repositories/life_repository_impl.dart:17`
  `return Err(Failure(FailureKind.storage, 'storage_read_failed', code: e.toString()));`)
  تُبنى حالة فارغة جديدة وتُسلَّم كأنّها نجاح. أي تعديل تالٍ من المستخدم
  (إضافة مهمة، كوب ماء...) يستدعي `_commit` فتُحفظ الحالة الفارغة فوق
  الملف التالف — فيضيع كل شيء ما كان يمكن استعادته من النسخة
  الاحتياطية أو من إصلاح الملف. كما أن شاشة خطأ الإقلاع
  `_BootError` في `01-mobile-app/Flutter/Y-Dimensions/lib/main.dart:48`
  تصبح عملياً غير قابلة للوصول في هذا المسار، لأن `build()` لا ترمي
  أبداً بل تعيد `AsyncData`.
- **الإصلاح المقترح:**
  ```dart
  final base = loaded.when(
    ok: (s) => s,
    err: (f) {
      ref.read(lastFailureProvider.notifier).state = f;
      throw f; // AsyncError حقيقي: تُعرض شاشة _BootError ولا يُحفظ شيء
    },
  );
  ```

### 1.2 [حرج — وظيفة معطّلة] تسجيل الدخول/إنشاء الحساب لا يمكن أن ينجح إطلاقاً

- **الملفات:**
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/providers.dart:177`:
  ```dart
  final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());
  ```
  `01-mobile-app/Flutter/Y-Dimensions/lib/core/network/api_client.dart:37`:
  ```dart
  ApiClient({Dio? dio, this.baseUrl = '', this.appToken = '', this.deviceUid = ''})
  ```
  `01-mobile-app/Flutter/Y-Dimensions/lib/core/network/api_client.dart:61`:
  ```dart
  return const Err(Failure(FailureKind.server, 'invalid_base'));
  ```
- **الشرح:** عنوان الخادم و`appToken` و`deviceUid` لا تُضبط في أي مكان
  في التطبيق (لا من إعدادات، لا من `flutter_secure_storage` رغم وجوده
  في التبعيات، ولا من أي ملف تكوين؛ فـ`main()` في
  `01-mobile-app/Flutter/Y-Dimensions/lib/main.dart:13-17` يحمّل الترجمة
  فقط). لذلك يرفض `call()` كل طلب قبل إرساله، ويرى المستخدم دائماً
  رسالة «عنوان الخادم غير صالح». وحتى لو ضُبط العنوان يدوياً، فإن
  نتيجة النجاح تُرمى في
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/auth/auth_screen.dart:47-49`:
  ```dart
  ok: (auth) {
    ref.read(lifeProvider.notifier).completeOnboarding(name: auth.user.name);
    context.go(Routes.today);
  },
  ```
  أي إن `auth.token` لا يُحفظ في أي مكان، فلا توجد جلسة بعد إعادة تشغيل
  التطبيق.
- **الإصلاح المقترح (حدّ أدنى):**
  ```dart
  final apiClientProvider = Provider<ApiClient>(
    (_) => ApiClient(
      baseUrl: const String.fromEnvironment('API_BASE_URL'),
      appToken: const String.fromEnvironment('APP_TOKEN'),
    ),
  );
  ```
  ```dart
  // داخل فرع ok في auth_screen.dart — مع جعل المعالج async:
  await const FlutterSecureStorage().write(key: 'session_token', value: auth.token);
  await const FlutterSecureStorage().write(key: 'user_id', value: '${auth.user.id}');
  ```

### 1.3 [حرج — تعليق واجهة] تحويلات قسرية في تحليل ردّ المصادقة تهرب من `Result` وتُبقي الزرّ مشغولاً للأبد

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/data/remote/auth_api.dart`
- **الأسطر 32، 38، 42:**
  ```dart
  final token = (gateway ? m['session_token'] : m['token']) as String? ?? '';
  ? ((u['display_name'] as String?)?.isNotEmpty == true ? u['display_name'] as String : (u['name'] as String? ?? ''))
  RemoteUser(id: (u['id'] as num?)?.toInt() ?? 0, name: name, email: u['email'] as String? ?? ''),
  ```
- **الشرح:** إذا أعاد الخادم أيًّا من هذه الحقول بنوع غير المتوقّع
  (مثل `token` رقمياً أو `id` نصياً) يرمي التحويل `TypeError`.
  `_toAuth` يُستدعى **بعد** عودة `_client.call` (خارج منطقة `try/catch`
  الخاصة به)، ولا يوجد أي `try/catch` في `AuthApi.login` ولا في
  `_submit` داخل
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/auth/auth_screen.dart:36-54`
  (الذي يصفّر `_busy` في السطر 53 فقط إذا لم يُرمه الانتظار). النتيجة:
  خطأ غير معالَج يصل إلى `Zone`، وزرّ الدخول يبقى في حالة
  `CircularProgressIndicator` معطّلاً حتى إغلاق الشاشة.
- **الإصلاح المقترح:**
  ```dart
  String _str(Object? v) => v is String ? v : '';
  int _int(Object? v) => v is num ? v.toInt() : 0;

  final token = _str(gateway ? m['session_token'] : m['token']);
  final displayName = _str(u['display_name']);
  final name = displayName.isNotEmpty ? displayName : _str(u['name']);
  return Ok(AuthResult(token, RemoteUser(id: _int(u['id']), name: name, email: _str(u['email']))));
  ```
  ```dart
  // وفي auth_screen.dart أضف try/finally حول الانتظار لتصفير _busy دائماً:
  try {
    final r = _register ? await api.register(...) : await api.login(...);
    ...
  } catch (_) {
    if (mounted) setState(() => _error = 'unknown');
  } finally {
    if (mounted) setState(() => _busy = false);
  }
  ```

### 1.4 [متوسط] سباق تحميل إعدادات الاقتصاد: أول بناء قد يستخدم القيم الافتراضية رغم ضبط `app.json`

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/providers.dart`
- **الأسطر 43 و64 و109:**
  ```dart
  final cfg = ref.watch(economyConfigProvider).valueOrNull ?? const EconomyConfig();
  final rules = ref.read(lifeRulesProvider);
  LifeRules get _r => ref.read(lifeRulesProvider);
  ```
- **الشرح:** `economyConfigProvider` تحميل غير متزامن من الأصول، و
  `build()` يقرأ `lifeRulesProvider` مرة واحدة بـ`ref.read` قبل أن
  يكتمل التحميل غالباً، فيعمل `ensureDay`/`refillEnergy` الافتتاحيان
  بقيم افتراضية. (عمليات لاحقة عبر `_r` تُعيد القراءة كل مرة فتتصحح
  نفسها تلقائياً.) العيب مخفيٌّ حالياً لأن قيم
  `assets/config/app.json` (طاقة 100/10/20، نقاط 10/15/5/20/10/5/5،
  `xpPerLevel` 100...) تطابق افتراضيات `EconomyConfig` حرفياً، لكنه
  ينكشف فور تغيير أي قيمة في `app.json`.
- **الإصلاح المقترح:**
  ```dart
  final cfg = await ref.watch(economyConfigProvider.future);
  final rules = LifeRules(cfg);
  ```

### 1.5 [متوسط] قيم إعدادات مخزّنة فاسدة تكسر شاشة الإعدادات (`SegmentedButton`)

- **الملفات:**
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/settings/settings_screen.dart:39`:
  ```dart
  selected: {s?.themeMode ?? 'system'},
  ```
  (ونفس النمط في السطرين 53 `selected: {s?.uiMode ?? 'professional'}` و69
  `selected: {lang}`)، مقابل
  `01-mobile-app/Flutter/Y-Dimensions/lib/data/local/life_state_codec.dart:60`:
  ```dart
  String s(String k, String def) => j[k] is String ? j[k]! as String : def;
  ```
  المستخدَمة في الأسطر 102–104 لقبول أي سلسلة نصية في
  `themeMode`/`uiMode`/`lang` دون تحقق من القيم المسموحة.
- **الشرح:** حالة قديمة أو تالفة بقيمة مثل `themeMode: "auto"` أو
  `lang: "fr"` تجعل `selected` تحوي قيمة لا تقابل أي `ButtonSegment`،
  فينهار `SegmentedButton` بتحقق داخلي (AssertionError في وضع التطوير،
  وعنصر تحكم معطّل بصرياً في وضع الإصدار). لاحظ أن
  `themeModeProvider` في `providers.dart:158-164` يحوّل القيم المجهولة
  إلى `system` بشكل سليم، لكن شاشة الإعدادات تتجاوز هذا التحويل وتقرأ
  الحقل الخام. وبالمثل `langProvider` (`providers.dart:173-174`) يعيد
  اللغة الخام، فتصل إلى `Locale(lang)` في `main.dart:37` قيمة غير
  مدعومة.
- **الإصلاح المقترح:** التحقق عند حدود فكّ الترميز:
  ```dart
  String enumStr(String k, Set<String> allowed, String def) =>
      j[k] is String && allowed.contains(j[k]) ? j[k]! as String : def;
  // themeMode: enumStr('themeMode', const {'system', 'light', 'dark'}, d.themeMode),
  // uiMode:    enumStr('uiMode', const {'simple', 'professional'}, d.uiMode),
  // lang:      enumStr('lang', const {'ar', 'en'}, d.lang),
  ```

### 1.6 [متوسط] التراجع عن إنجاز مهمة متكررة يترك النسخ المنحدرة المنجزة يتيمة

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart`
- **السطر 155:**
  ```dart
  ]..removeWhere((t) => t.repeatParentId == id && !t.done);
  ```
- **الشرح + سيناريو:** أكمل مهمة يومية الاثنين فتُولَّد نسخة الثلاثاء؛
  أكمل الثلاثاء فتُولَّد نسخة الأربعاء. الآن ألغِ إنجاز مهمة الاثنين:
  لا تُحذف نسخة الثلاثاء لأنها `done`، فتبقى سلسلة منحدرة منجزة معلّقة
  بمهمة أب غير منجزة. وإذا أكملت الأب مجدداً تمنع حارس السطر 122
  (`!tasks.any((t) => t.repeatParentId == id)`) توليد نسخة جديدة
  رغم أن الموجودة تخص دورة سابقة، فيختل ترتيب التكرار ونقاطه.
- **الإصلاح المقترح (الأبسط أماناً — منع التراجع عند وجود ابن منجز):**
  ```dart
  if (s.tasks.any((t) => t.repeatParentId == id && t.done)) {
    return const Err(Failure(FailureKind.rule, 'task_child_completed'));
  }
  ```
  مع حذف شرط `!t.done` من `removeWhere` وإضافة مفتاح
  `task_child_completed` إلى ملفي الترجمة (انظر 4.1).

### 1.7 [متوسط] ترتيب النسخ الاحتياطي في التخزين الذرّي قد يدمّر النسخة السليمة الوحيدة

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/data/local/json_file_store.dart`
- **الأسطر 23 و32–37:**
  ```dart
  } on FormatException {
  await _tmp.writeAsString(jsonEncode(data), flush: true);
  await file.copy(_bak.path);
  await _tmp.rename(file.path);
  ```
- **الشرح:** أولاً، القراءة تلتقط `FormatException` فقط؛ أخطاء نظام
  الملفات (`FileSystemException`: صلاحيات، قرص ممتلئ) تمرّ مباشرة إلى
  المستودع. ثانياً، أثناء الكتابة يُنسخ الملف الرئيسي الحالي إلى
  `.bak` **قبل** التحقق من سلامته: فإذا كان الرئيسي تالفاً و`.bak`
  سليماً (وهي الحالة التي صُممت `.bak` من أجلها)، تُستبدل النسخة
  السليمة بالتالفة، وإن انقطع التيار بين النسخ وإعادة التسمية ضاع
  كل شيء.
- **الإصلاح المقترح:**
  ```dart
  Future<Map<String, Object?>?> read() async {
    for (final f in [file, _bak]) {
      try {
        if (!await f.exists()) continue;
        final text = await f.readAsString();
        if (text.trim().isEmpty) continue;
        final decoded = jsonDecode(text);
        if (decoded is Map<String, Object?>) return decoded;
      } on FormatException {
        continue;
      } on FileSystemException {
        continue; // جرّب النسخة الاحتياطية بدل إسقاط القراءة كلها
      }
    }
    return null;
  }

  Future<void> write(Map<String, Object?> data) async {
    await file.parent.create(recursive: true);
    await _tmp.writeAsString(jsonEncode(data), flush: true);
    if (await file.exists()) await file.rename(_bak.path); // نقلٌ لا نسخ!
    await _tmp.rename(file.path);
  }
  ```
  (النقل بدل النسخ يضمن أن `.bak` يحوي دائماً آخر ملف رئيسي مكتمل،
  وأن غياب الرئيسي لحظياً يُستردّ من `.bak` عند القراءة.)

### 1.8 [متوسط] الكتابة المؤجّلة 300ms تُفقد آخر تعديل عند قتل التطبيق

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/providers.dart`
- **الأسطر 81–83:**
  ```dart
  _debounce = Timer(const Duration(milliseconds: 300), () async {
    final r = await _repo.save(next);
    r.when(ok: (_) {}, err: (f) => ref.read(lastFailureProvider.notifier).state = f);
  });
  ```
- **الشرح:** كل تعديل يُعرض فوراً في الواجهة لكن لا يُكتب على القرص
  إلا بعد 300ms من آخر تعديل. قتل التطبيق (أو سحب بطاقته) في هذه
  النافذة يفقد آخر تعديل بصمت — وهو مسار واقعي لزرّ الماء المتكرر
  الذي صُمّم التأخير من أجله أصلاً.
- **الإصلاح المقترح:** الاحتفاظ بآخر حالة معلّقة وتفريغها عند إيقاف
  التطبيق:
  ```dart
  LifeState? _pending;
  void _commit(LifeState next) {
    state = AsyncData(next);
    _pending = next;
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), _flush);
  }
  Future<void> _flush() async {
    final p = _pending;
    if (p == null) return;
    _pending = null;
    _debounce?.cancel();
    final r = await _repo.save(p);
    r.when(ok: (_) {}, err: (f) => ref.read(lastFailureProvider.notifier).state = f);
  }
  ```
  واستدعاء `_flush()` من معالج دورة حياة التطبيق
  (`AppLifecycleState.paused`/`inactive`) المسجّل في `build()`.

### 1.9 [متوسط-منخفض] `ensureDay` لا يُستدعى قبل كل تعديل كما يدّعي التعليق

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart`
- **السطر 41:**
  ```dart
  /// يُستدعى قبل أي عملية تعدّل الحالة (كما يفعل ensureDay في الأصل).
  ```
  بينما دوال `addTask` (سطر 80) و`postponeTask` (سطر 159) و`addLedger`
  (سطر 225) لا تستدعيه، خلافاً لـ`toggleTask:107` و`checkHabit:191`
  و`addWater:285` و`togglePrayer:307`.
- **الشرح:** بعد منتصف الليل، إضافة مهمة أو حركة مالية لا تصفّر
  `energyDay` ولا تؤرشف المهام المنجزة القديمة ولا تعيد الطاقة، فتبقى
  الواجهة تعرض طاقة الأمس ومؤشرات أمس حتى أول عملية من النوع الآخر.
- **الإصلاح المقترح:** بدء كل دالة معدِّلة بنفس النمط:
  ```dart
  Result<LifeState> addTask(LifeState s0, DateTime now, {...}) {
    final s = ensureDay(s0, now);
    ...
  }
  ```
  (أو تطبيق `ensureDay` مركزياً في طبقة `LifeController._apply/_mutate`.)

### 1.10 [منخفض] الشاشات تتجاوز الساعة القابلة للحقن وتعلّق عند تبدّل اليوم

- **الملفات:**
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/today/today_screen.dart:33`:
  ```dart
  final today = dayKey(DateTime.now());
  ```
  ونفس النمط في `habits_screen.dart:37` و`water_screen.dart:20`
  و`prayer_screen.dart:28` و`money_screen.dart:36`، بينما
  `clockProvider` في `providers.dart:32` لا يُستخدم إلا داخل
  المزوّد نفسه (الأسطر 65، 91، 106).
- **الشرح:** تطبيق مفتوح عبر منتصف الليل يبقى يعرض «اليوم» السابق
  (ماء اليوم، صلوات اليوم، تتابع العادات) حتى يحدث تعديل يعيد بناء
  الشاشة؛ كما يستحيل اختبار أي منطق مرتبط بالتاريخ اخقناً من
  `clockProvider`.
- **الإصلاح المقترح:** قراءة `ref.read(clockProvider)()` في الشاشات
  الأربع، وإضافة مزوّد «نبضة يوم» يعيد البناء عند تغيّر التاريخ
  أثناء حياة التطبيق.

### 1.11 [منخفض] إحداثيات صلاة غير منتهية/غير صالحة تُسقط بناء شاشة الصلاة

- **الملفات:**
  `01-mobile-app/Flutter/Y-Dimensions/lib/domain/services/prayer_times.dart:86`:
  ```dart
  int toMillis(double hours) => base + (hours * 3600000.0).truncate();
  ```
  `01-mobile-app/Flutter/Y-Dimensions/lib/data/local/life_state_codec.dart:96-97`
  (قبول أي رقم في `prayerLat`/`prayerLng`)، و
  `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/faith/prayer_screen.dart:30`:
  ```dart
  final t = PrayerTimes.compute(now.year, now.month, now.day, s.prayerLat, s.prayerLng, offset);
  ```
- **الشرح:** `clamp` في السطر 72 يحمي `acos` من الخروج عن المجال، لكن
  إحداثية `NaN`/`Infinity` (مثلاً من قيمة JSON ‏`1e999` في ملف تالف)
  تتسرّب عبر كل العمليات ويرمي `.truncate()` عليها
  `UnsupportedError` أثناء `build` الشاشة. كما لا يوجد أي تحقق من
  النطاق (`-90..90`/`-180..180`) رغم أن الأصل كان يتحقق منه عند
  الإدخال اليدوي (موثّق في `docs/inventory/01-life-features.md` قسم
  الصلاة).
- **الإصلاح المقترح:** تحقق عند فكّ الترميز:
  ```dart
  double coord(String k, double def, double lo, double hi) {
    final v = j[k];
    return v is num && v.isFinite && v >= lo && v <= hi ? v.toDouble() : def;
  }
  // prayerLat:  coord('prayerLat', d.prayerLat, -90, 90),
  // prayerLng:  coord('prayerLng', d.prayerLng, -180, 180),
  ```

### 1.12 [منخفض] التخلص من متحكم حوار العادات قبل انتهاء حركة إغلاق الحوار

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/tasks/habits_screen.dart`
- **الأسطر 18 و29:**
  ```dart
  final title = await showDialog<String>(
  c.dispose();
  ```
- **الشرح:** مستقبل `showDialog` يكتمل لحظة طلب الإغلاق، بينما يبقى
  الحوار في الشجرة أثناء حركة الخروج. التخلص من `TextEditingController`
  فوراً في هذه النافذة نمط معروف المخاطرة (استعمال متحكم متخلَّص منه
  أثناء إعادة بناء إطار الخروج).
- **الإصلاح المقترح:** حوار مالك لمتحكمه:
  ```dart
  class _HabitTitleDialog extends StatefulWidget { ... }
  // داخل State الخاص به:
  final _c = TextEditingController();
  @override
  void dispose() { _c.dispose(); super.dispose(); }
  ```

### 1.13 [منخفض — سلوك موروث] عدم تناظر مكافآت الماء عند المقادير الجزئية

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart`
- **الأسطر 292–297:**
  ```dart
  final rewarded = (next < cap ? next : cap) - (current < cap ? current : cap);
  ...
  out = _addPoints(out, cfg.pointsWater * ((rewarded + _waterRewardStepMl - 1) ~/ _waterRewardStepMl));
  ...
  final steps = (-rewarded) ~/ _waterRewardStepMl;
  ```
- **الشرح:** الإضافة تُكافأ بسقف الخطوات (ceil:‏ +100مل تمنح نقاط
  كوب كامل)، والإنقاص يُعاقب بأرضية الخطوات مع حدّ أدنى خطوة واحدة
  (100مل − تخصم نقاط كوب كامل). كرّر +100/−100 بلا حدود لتضخيم
  النقاط. **تحقق إضافي:** هذا المنطق منقول بحرفيته من الأصل
  (`Store.kt:1977-1978` فيه نفس الصيغتين)، وواجهة Flutter الحالية لا
  تمرّر إلا ‎±250، فالعيب كامن لا ظاهر — لكنه سينكشف فور تنفيذ
  «الحاويات المخصّصة» المخططة في التوثيق.
- **الإصلاح المقترح (حدود خطوات متسقة):**
  ```dart
  int capped(int ml) => ml < s.waterGoalMl ? ml : s.waterGoalMl;
  final steps = (capped(next) ~/ _waterRewardStepMl) - (capped(current) ~/ _waterRewardStepMl);
  var out = s.copyWith(water: {...s.water, day: next});
  if (steps > 0) out = _addPoints(out, cfg.pointsWater * steps);
  else if (steps < 0) out = _takePoints(out, cfg.pointsWater * -steps);
  ```

### 1.14 [منخفض] مطابقة المحفظة بالعملة فقط لا بالمحفظة الفعلية

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart`
- **الأسطر 253 و272:**
  ```dart
  final i = wallets.indexWhere((w) => w.currency == code);
  final target = s.wallets.where((w) => w.currency == e.currency).firstOrNull;
  ```
- **الشرح:** `LedgerEntry` لا يحمل معرّف محفظة، فكل إضافة/حذف يصيب
  أول محفظة بنفس العملة. في دورة حياة Flutter وحدها لا توجد إلا
  محفظة واحدة لكل عملة (إنشاء تلقائي)، لكن ملف حالة مستورد من الأصل
  قد يحوي محفظتين بالعملة نفسها بأسماء مختلفة، فتتركز كل الحركات
  على الأولى ويضيع تتبّع الثانية.
- **الإصلاح المقترح:** إضافة `walletId` إلى `LedgerEntry` (رفع إصدار
  المخطط `kSchemaVersion`) وتسجيله عند الإنشاء، والمطابقة به في
  الحذف مع رجوع لاحق بالعملة للحركات القديمة.

### 1.15 [منخفض] بحث الأدوات حساس لحالة الأحرف

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/tools/tools_screen.dart:37`:
  ```dart
  final shown = _tools.where((t) => l.t(t.key).contains(_q.trim())).toList();
  ```
  البحث بـ`water` لا يطابق عنوان `Water` الإنجليزي. الإصلاح سطر واحد:
  ```dart
  final needle = _q.trim().toLowerCase();
  final shown = _tools.where((t) => l.t(t.key).toLowerCase().contains(needle)).toList();
  ```

---

## المحور 2: توافق Dart/Flutter الصارم (`strict-casts` / `strict-raw-types`)

الإعدادات المعلنة في
`01-mobile-app/Flutter/Y-Dimensions/analysis_options.yaml:5-6`:
```yaml
    strict-casts: true
    strict-raw-types: true
```

### 2.1 فحص `.clamp()` — سليم في المواضع الأربعة كلها

كل استدعاءات `.clamp()` في `lib/` و`test/` (أربعة مواضع) تُحوَّل
صراحةً بـ`.toDouble()`، فلا يتسرّب نوع `num` إلى أي موضع يتوقع
`double`:

- `01-mobile-app/Flutter/Y-Dimensions/lib/core/design/widgets/components.dart:141`:
  `tween: Tween(end: value.clamp(0.0, 1.0).toDouble()),`
- `01-mobile-app/Flutter/Y-Dimensions/lib/core/design/widgets/screen_scaffold.dart:58`:
  `opacity: v.clamp(0.0, 1.0).toDouble(),`
- `01-mobile-app/Flutter/Y-Dimensions/lib/domain/services/prayer_times.dart:72`:
  `final x = _arccos(inner.clamp(-1.0, 1.0).toDouble()) / 15.0;`
- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/water/water_screen.dart:21`:
  `final progress = goal == 0 ? 0.0 : (ml / goal).clamp(0.0, 1.0).toDouble();`

**لا مشاكل في هذا البند.**

### 2.2 [متوسط] تحويلات `as` في تحليل ردّ المصادقة — غير محمية (انظر 1.3)

`01-mobile-app/Flutter/Y-Dimensions/lib/data/remote/auth_api.dart:32,38,42`
(الاقتباسات في البند 1.3). التحويلات صريحة فلا تخالف `strict-casts`
شكلياً، لكنها ترمي `TypeError` وقت التشغيل عند أي اختلاف نوع قادم من
الشبكة، ولا يوجد من يلتقطها. الإصلاح الوارد في 1.3 يعالجها.

### 2.3 [متوسط] تحويلات `as` في `fromJson` للكيانات تُسقط العنصر كاملاً عند أي اختلاف نوع

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/entities/entities.dart`
- **أمثلة من الأسطر 86–210:**
  ```dart
  id: (j['id'] as num).toInt(),
  title: j['title'] as String? ?? '',
  priority: Priority.values.firstWhere(
    (p) => p.name == (j['priority'] as String?)?.toLowerCase(),
  ```
  ```dart
  id: (j['id'] as num).toInt(),
  amount: (j['amount'] as num?)?.toDouble() ?? 0,
  ```
- **الشرح:** التحويلات الاختيارية (`as String?`) ترمي إذا كان الحقل
  موجوداً بنوع آخر (رقم في `title` مثلاً). الملتقط الوحيد هو
  `try/catch` لكل عنصر في
  `01-mobile-app/Flutter/Y-Dimensions/lib/data/local/life_state_codec.dart:46-50`،
  فيُحذف العنصر كاملاً (مهمة/حركة/محفظة) بسبب حقل واحد مشوّه — سلوك
  «متسامح» يتحول إلى فقدان صامت لبيانات سليمة في أغلبها.
- **الإصلاح المقترح:** مساعدات آمنة بالنوع بدل التحويل القسري، مع رمي
  مُقصود فقط عند غياب المعرّف (ليتخطاه المُرمِّز):
  ```dart
  num? _num(Object? v) => v is num ? v : null;
  String _str(Object? v, String def) => v is String ? v : def;
  bool _bool(Object? v, bool def) => v is bool ? v : def;
  // id: (_num(j['id']) ?? (throw const FormatException('missing id'))).toInt(),
  // title: _str(j['title'], ''),
  // done: _bool(j['done'], false),
  ```

### 2.4 [منخفض] تحويلات رسالة خطأ الخادم تُصنّف الخطأ «مجهولاً» بدل «خادم»

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/core/network/api_client.dart:101-103`:
  ```dart
  final message = (errObj?['message'] as String?)?.trim().isNotEmpty == true
      ? errObj!['message']! as String
      : (err is String && err.isNotEmpty ? err : (map['message'] as String? ?? ''));
  ```
- **الشرح:** إذا جاءت `message` رقماً (خادم مشوّه، لا مستحيل) يرمي
  التحويل الأول، فيلتقطه `catch (_)` العام في `call()` ويحوّل الخطأ
  كله إلى `FailureKind.unknown` رغم أننا نملك رمز حالة HTTP ورمز خطأ
  معروفين. الإصلاح: استخدام التحويل الآمن
  `errObj?['message']?.toString()` بدل `as String?`.

### 2.5 [متوسط-منخفض] نوعان خامان يخالفان `strict-raw-types` المعلن

- `01-mobile-app/Flutter/Y-Dimensions/lib/data/local/life_state_codec.dart:73`:
  ```dart
  if (e.value is List) e.key: {for (final p in e.value! as List) p.toString()},
  ```
- `01-mobile-app/Flutter/Y-Dimensions/test/l10n/l10n_completeness_test.dart:10`:
  ```dart
  Map<String, String>.from(jsonDecode(File('assets/l10n/$code.json').readAsStringSync()) as Map);
  ```
  التحويل إلى `List`/`Map` الخامين بلا وسائط نوعية هو عين ما
  يجرّمه `strict-raw-types` في `analysis_options.yaml:6`، ومن المرجح أن
  يفشل `flutter analyze` عليهما (لم أتمكن من التأكد بتشغيل محلل — لا
  يوجد SDK؛ انظر المحور 10). الإصلاح:
  ```dart
  // في codec:
  if (e.value is List) e.key: {for (final p in e.value! as List<Object?>) p.toString()},
  // في الاختبار:
  final decoded = jsonDecode(...) as Map<String, Object?>;
  return decoded.map((k, v) => MapEntry(k, v?.toString() ?? ''));
  ```

### 2.6 تدقيق عمليات `!` و`.first` — أغلبها محروس، ومواضع بلا حارس

محروسة بشكل سليم (ذُكرت للاكتمال): `subtitle!` بعد فحص `!= null`
في `components.dart:115-117`، و`widget.onTap!()` بعد فحص النوع في
`pressable.dart:47-51`، و`_error!` بعد فحص العرض في
`auth_screen.dart:79-85`، و`_due!` بعد فحص `!= null` في
`add_task_sheet.dart:117-119`، وبانغات فكّ الترميز في
`life_state_codec.dart:58-73` لأنها تلي فحوص `is` مباشرة.

غير محروسة:

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/tasks/tasks_screen.dart:149`:
  ```dart
  style: text.titleMedium!.copyWith(
  ```
  يرمي إن كان `TextTheme.titleMedium` ‏`null` (لا يحدث مع ثيم التطبيق
  الحالي، لكن المكوّن يعتمد على افتراض غير موثّق). الإصلاح:
  ```dart
  style: (text.titleMedium ?? const TextStyle()).copyWith(
  ```
- `characters.first/.last` بلا فحص فراغ: `welcome_screen.dart:43`،
  `today_screen.dart:73` و`:143`، `settings_screen.dart:104`:
  ```dart
  child: Text(exp.characters.first, textAlign: TextAlign.center, style: const TextStyle(fontSize: 96)),
  ```
  كل الثيمات الثمانية الحالية تحمل شخصيتين (تحققت منها في
  `experience_themes.dart:42-81`)، لكن `ExperienceTheme` عام قابل
  للإنشاء بقائمة فارغة فيرمي `StateError`. الإصلاح: مضيف في الثيم:
  ```dart
  String get primaryCharacter => characters.isEmpty ? '' : characters.first;
  String get secondaryCharacter => characters.length < 2 ? primaryCharacter : characters[1];
  ```
  واستخدام المضيفين في المواضع الأربعة.

أما `.first` على مجموعات `SegmentedButton` (`add_entry_sheet.dart:77,108`،
`settings_screen.dart:40,53,69`، `add_task_sheet.dart:99`) فآمن بعقد
الودجت نفسه (الاختيار أحادي والافتراضي غير فارغ)، ولا ملاحظة عليها.

---

## المحور 3: الالتزام بـ Clean Architecture

### 3.1 [مخالفة مؤكدة] طبقة Domain تستورد حزمة Flutter مباشرة

- `01-mobile-app/Flutter/Y-Dimensions/lib/domain/entities/entities.dart:3`:
  ```dart
  import 'package:flutter/foundation.dart' show immutable;
  ```
  بينما سطراه الأولان يزعمان العكس حرفياً:
  ```dart
  // كيانات النطاق (Domain entities) — نقية، بلا اعتماد على Flutter أو أي مكتبة.
  ```
- `01-mobile-app/Flutter/Y-Dimensions/lib/domain/entities/life_state.dart:4`:
  ```dart
  import 'package:flutter/foundation.dart' show immutable;
  ```
- `01-mobile-app/Flutter/Y-Dimensions/lib/domain/economy/economy_config.dart:5`:
  ```dart
  import 'package:flutter/foundation.dart' show immutable;
  ```
- **مخالفة تبعية ترانزيتيف:** حتى `money_math.dart` و`prayer_times.dart`
  النقيتان تستوردان الكيانات فترثان Flutter عبرها، فضلاً عن أن
  `01-mobile-app/Flutter/Y-Dimensions/lib/domain/repositories/life_repository.dart:2`
  و`01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:4`
  يستوردان `../../core/error/failure.dart` الذي بدوره يستورد Flutter في
  `01-mobile-app/Flutter/Y-Dimensions/lib/core/error/failure.dart:2`:
  ```dart
  import 'package:flutter/foundation.dart' show immutable;
  ```
  فتصبح Domain معتمدة على طبقة Core أيضاً (اتجاه تبعية معكوس).
- **الإصلاح المقترح:** إزالة استيراد Flutter من هذه الملفات الأربعة
  كليةً (الاستيراد الوحيد المستخدم هو تعليقة `@immutable` التنبيهية،
  وفئة `Failure` لا تحتاج Flutter أصلاً)، ونقل `Result`/`Failure` إلى
  `lib/domain/shared/result.dart` بلغة Dart نقية:
  ```dart
  // lib/domain/shared/result.dart — بلا أي استيراد flutter
  enum FailureKind { offline, timeout, server, unauthorized, rule, storage, unknown }
  final class Failure {
    const Failure(this.kind, this.message, {this.code});
    final FailureKind kind;
    final String message;
    final String? code;
    @override
    String toString() => 'Failure($kind, $message)';
  }
  sealed class Result<T> { ... } // كما هي الآن دون تغيير
  ```
  وعند الرغبة في إبقاء التنبيه الثباتي يُستبدل السطر بـ
  `import 'package:meta/meta.dart' show immutable;` مع إعلان `meta`
  تبعية مباشرة في `pubspec.yaml` (وهي حالياً تبعية ترانزيتيف فقط).

### 3.2 [مخالفة] تحليل JSON الأصول داخل طبقة Domain

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/economy/economy_config.dart:3,44-47`:
  ```dart
  import 'dart:convert';
  factory EconomyConfig.fromJsonString(String source) {
    final root = jsonDecode(source) as Map<String, Object?>;
    Map<String, Object?> sec(String k) => (root[k] as Map<String, Object?>?) ?? const {};
    int n(Map<String, Object?> m, String k, int d) => (m[k] as num?)?.toInt() ?? d;
  ```
- **الشرح:** معرفة صيغة ملف الأصل `app.json` شأن طبقة بيانات، لا
  نطاق. الإصلاح: إبقاء `EconomyConfig` كياناً ثابتاً بقيم افتراضية
  فقط، ونقل `fromJsonString` إلى
  `lib/data/local/economy_config_parser.dart`، فيبقى Domain بلا
  `dart:convert` وبلا تحويلات قسرية على JSON.

### 3.3 [مخالفة] نصوص عرض عربية داخل منطق Domain

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:257-261`:
  ```dart
  final name = switch (code) {
    'SAR' => 'محفظة الريال السعودي',
    'USD' => 'محفظة الدولار',
    _ => 'محفظة الريال اليمني',
  };
  ```
  أسماء تُعرض للمستخدم (`money_screen.dart:67` ‏`Text(w.name)`) تُبنى
  داخل حالة استخدام نطاقية. الإصلاح: تخزين العملة فقط في المحفظة
  (وهو الموجود أصلاً في الحقل `currency`) وتوليد الاسم في طبقة
  العرض من مفتاح ترجمة حسب العملة (انظر 4.3).

### 3.4 ما هو سليم في هذا المحور

بفحص `grep "^import"` على كل ملفات `lib/domain/` (13 سطر استيراد):
لا يوجد أي استيراد من `lib/presentation/`، ولا من
`package:flutter_riverpod/`، ولا من `package:flutter/material.dart` أو
`widgets` داخل Domain إطلاقاً — المخالفات محصورة في
`flutter/foundation` (3.1) واعتماد Core (3.1) و`dart:convert` (3.2).
كما أن `presentation/providers.dart` (13 استيراداً، منها
`dart:io:10` و`data/...:22-24`) يعمل كجذر تجميع (Composition Root)
داخل مجلد Presentation — مقبول عملياً، لكن موضعه الأنظف
`lib/main.dart` أو `lib/core/di/` حتى لا تستورد طبقة واجهةٌ طبقةَ
بيانات عبر ملف مزوّداتها. ملاحظة تنظيمية لا عيب وظيفي.

---

## المحور 4: نظام الترجمة (i18n)

### نتيجة الفحص الآلي للتطابق

بمقارنة آلية كاملة لملف
`01-mobile-app/Flutter/Y-Dimensions/assets/l10n/ar.json` مع ملف
`01-mobile-app/Flutter/Y-Dimensions/assets/l10n/en.json`:

- العربي: **107 مفاتيح**؛ الإنجليزي: **107 مفاتيح**.
- مفتاح ناقص في العربي: **لا شيء**. مفتاح زائد في العربي: **لا شيء**.
- قيم فارغة `""` في أيٍّ منهما: **لا شيء**.
- عناصر الاستبدال `{name}`/`{n}`/`{ml}` متطابقة بين الملفين في كل
  مفتاح مشترك.

**المحور الأساسي (التطابق) سليم تماماً.** المخالفات أدناه تتعلق
بمفاتيح مستخدمة غير موجودة أصلاً، ونصوص مكتوبة مباشرة في الكود.

### 4.1 [متوسط-عالٍ] أربعة مفاتيح خطأ مستخدمة في المنطق وغير موجودة في ملفي الترجمة

تظهر للمستخدم كنصوص إنجليزية خام لأنه
`01-mobile-app/Flutter/Y-Dimensions/lib/presentation/shell/failure_listener.dart:16`
ينفّذ `strings.t(f.message)` فتعيد دالة البحث المفتاح نفسه عند
غيابه (`l10n_loader.dart:34-35`):

| الملف + السطر | الاقتباس | المفتاح المفقود |
|---|---|---|
| `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:181` | `return const Err(Failure(FailureKind.rule, 'habit_title_required'));` | `habit_title_required` |
| `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:195` | `if (h == null) return const Err(Failure(FailureKind.rule, 'habit_not_found'));` | `habit_not_found` |
| `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:270` | `if (e == null) return const Err(Failure(FailureKind.rule, 'ledger_not_found'));` | `ledger_not_found` |
| `01-mobile-app/Flutter/Y-Dimensions/lib/domain/usecases/life_usecases.dart:306` | `if (!prayerKeys.contains(key)) return const Err(Failure(FailureKind.rule, 'prayer_unknown'));` | `prayer_unknown` |

تحقق آلي: بحثتُ عن كل وسيطات `Failure(...)` النصية في `lib/` —
الوسيطات الأحد عشر الأخرى (`invalid_base`, `unknown`, `server_html`,
`bad_json`, `timeout`, `offline`, `storage_read_failed`,
`storage_write_failed`, `task_title_required`, `task_not_found`,
`not_enough_energy`, `ledger_invalid`) موجودة كلها في `en.json`، وهذه
الأربعة فقط مفقودة. الإصلاح: إضافة المفاتيح الأربعة للملفين:
```json
// ar.json
"habit_title_required": "اكتب عنوان العادة",
"habit_not_found": "العادة غير موجودة",
"ledger_not_found": "الحركة غير موجودة",
"prayer_unknown": "صلاة غير معروفة",
// en.json
"habit_title_required": "Enter a habit title",
"habit_not_found": "Habit not found",
"ledger_not_found": "Entry not found",
"prayer_unknown": "Unknown prayer",
```

### 4.2 [متوسط] أسماء ثيمات التجربة مكتوبة مباشرة بالعربية والإنجليزية في الكود

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/core/design/experience_themes.dart:42-81`
  (ثمانية ثيمات، مثال السطر 43):
  ```dart
  key: 'neon', nameAr: 'نيون', nameEn: 'Neon', nav: NavMode.bottomBar,
  ```
  وتُعرض في `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/settings/settings_screen.dart:109`:
  ```dart
  Text(t.name(lang), style: text.titleSmall),
  ```
- **الشرح:** 16 سلسلة واجهة (اسم عربي واسم إنجليزي لكل ثيم) خارج
  ملفي JSON، مخالفةً لقاعدة المشروع المعلنة في
  `README.md` («الكود البرمجي بروتوكول ثابت لا يحتوي أي نص»). يذكر أن
  الأصل كان يفعل الصواب: أسماء الثيمات في
  `ExperienceCatalog.kt` موارد `R.string.exp_neon_name` إلخ.
- **الإصلاح المقترح:** استبدال `nameAr/nameEn` بمفتاح ترجمة واحد:
  ```dart
  String nameKey(String lang) => 'exp_${key}_name'; // تُقرأ بـ l.t(nameKey)
  ```
  مع مفاتيح `exp_neon_name`, `exp_fayrouz_name`, ... في الملفين.

### 4.3 [متوسط] أسماء المحافظ الافتراضية نصوص عربية صلبة في Domain

`life_usecases.dart:258-260` (نفس اقتباس البند 3.3) وتُعرض في
`money_screen.dart:67` ‏`Text(w.name, ...)`. الإصلاح: مفتاح لكل عملة
في JSON ‏(`wallet_yer`، `wallet_sar`، `wallet_usd`) ويُولَّد الاسم في
الشاشة إن كان `wallet.name` فارغاً، أو يُبنى عند الإنشاء في طبقة
العرض/المزوّد لا في حالة الاستخدام.

### 4.4 [منخفض] مدينة الصلاة الافتراضية سلسلة عربية صلبة

- `01-mobile-app/Flutter/Y-Dimensions/lib/domain/entities/life_state.dart:28`:
  ```dart
  this.prayerCity = 'صنعاء',
  ```
  وتُعرض في `prayer_screen.dart:48` ‏`SectionHeader(s.prayerCity)`.
  الإصلاح: الافتراضي فارغ، وعند الفراغ تعرض الشاشة مفتاح
  `prayer_city_default` من JSON.

### 4.5 [منخفض] رموز العملات نصوص مباشرة داخل الودجت

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/money/add_entry_sheet.dart:103-105`:
  ```dart
  ButtonSegment(value: 'YER', label: Text('YER')),
  ButtonSegment(value: 'SAR', label: Text('SAR')),
  ButtonSegment(value: 'USD', label: Text('USD')),
  ```
  الإصلاح: مفاتيح `cur_yer`/`cur_sar`/`cur_usd` في الملفين (تُعرض
  في العربية بصورها المقروءة مثل «ريال يمني»). وبنفس الروح تُعرض
  رموز العملة الخام من البيانات في `money_screen.dart:68` و`:151`
  (`${w.currency}` / `${entry.currency}`) — قيم بيانات لا نصوص كود،
  لكن توطين الشكل يقتضي تمريرها عبر المفاتيح نفسها.

### 4.6 [منخفض] صفحة الخطأ في الموجّه تعرض نص استثناء إنجليزياً خاماً

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/router.dart:72-73`:
  ```dart
  errorBuilder: (context, state) => Scaffold(
    body: Center(child: Text(state.error?.toString() ?? '404')),
  ```
  عند أي مسار غير معروف يرى المستخدم رسالة الاستثناء الداخلية
  بالإنجليزية. الإصلاح: إعادة استخدام مفتاح `error_generic`
  الموجود أصلاً وغير المستعمل (انظر 4.9):
  ```dart
  errorBuilder: (context, state) => Scaffold(
    body: Center(child: Text(context.l.t('error_generic'))),
  ),
  ```

### 4.7 [منخفض] صيغ تواريخ وأوقات ثابتة لا تتوطّن

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/money/money_screen.dart:147`:
  ```dart
  Text('${l.t('cat_${entry.category}')} · ${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}',
  ```
- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/tasks/add_task_sheet.dart:118-119`
  بنفس صيغة `yyyy-MM-dd`، و`prayer_screen.dart:18-21` بصيغة `HH:mm`
  على مدار الساعة دائماً:
  ```dart
  String _hm(int ms) {
    final d = DateTime.fromMillisecondsSinceEpoch(ms);
    return '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';
  }
  ```
  حزمة `intl` معلنة في التبعيات لكنها غير مستوردة في أي ملف.
  الإصلاح: `DateFormat.yMd(Localizations.localeOf(context).languageCode)`
  و`DateFormat.jm(...)` من `intl` (متوفرة أصلاً).

### 4.8 [منخفض] رسالة خطأ عنوان حركة المال تحمل نص «المهمة» الخاطئ دلالياً

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/money/add_entry_sheet.dart:48`:
  ```dart
  _titleError = _title.text.trim().isEmpty ? l.t('task_title_required') : null;
  ```
  تظهر للمستخدم عبارة «اكتب عنوان المهمة» عند ترك عنوان حركة مالية
  فارغاً. الإصلاح: مفتاح عام `title_required`
  («اكتب العنوان» / "Enter a title") للموضعين.

### 4.9 [منخفض] مفاتيح ترجمة معرّفة ولا تُقرأ إطلاقاً

المفاتيح التالية موجودة في الملفين بنفس القيمة الصالحة، لكن بحث
`grep` لاستدعاءات `.t('...')` حرفياً في كل `lib/` لا يجد أي قراءة
لها: `appearance` ‏(`en.json:8`)، `balance` ‏(:11)، `category` ‏(:19)،
`currency` ‏(:21)، `delete` ‏(:22)، `error_generic` ‏(:27)،
`postpone` ‏(:56). (تحققت آلياً أن `appearance` و`error_generic`
لا تظهران في أي ملف Dart بأي صورة، وأن البقية لا تُقرأ كمفاتيح
`t('...')`.) الإصلاح: وصلها بواجهاتها المناسبة (`error_generic`
في 4.6، و`delete` في سياق حذف المهمة/الحركة) أو حذفها من الملفين
معاً. **تنبيه منهجي:** مفاتيح `cat_bills`... و`repeat_daily`... تبدو
ميتة بالفحص الحرفي لكنها مستعملة دينامياً عبر
`l.t('cat_$c')` ‏(`add_entry_sheet.dart:94`) و
`l.t('repeat_${...}')` ‏(`add_task_sheet.dart:107`)، فهي ليست ميتة.

### 4.10 [منخفض جداً] ملاحظات شكلية حول الاقتباسات الحرفية المتبقية

- أسماء اللغات الأصلية في
  `01-mobile-app/Flutter/Y-Dimensions/lib/core/l10n/supported_locales.dart:25-26`
  ‏`SupportedLocale('ar', 'العربية')` / `('en', 'English')` تُعرض في
  الإعدادات (`settings_screen.dart:67`). عرض اسم اللغة بلغتها نفسها
  عُرف دولي مقبول، لكنه يظل نص واجهة خارج JSON بحرفية القاعدة؛
  يُذكر للشفافية ولا يُصنّف عيباً عملياً.
- فواصل وعلامات تنسيق مبنية مباشرة في سلاسل العرض:
  `today_screen.dart:68` ‏`'${l.t('points')}: ${s.points}'`، و`:89`
  و`:108` و`:114` ‏(`' / '`)، و`habits_screen.dart:71` ‏`'🏆 ${h.best}'`.
  علامات ترقيم ورموز لا كلمات، أثرها المحلي الوحيد اتجاه الفاصلة في
  RTL؛ تُترك كملاحظة شكلية.
- **ليست مخالفات (فحصتها واستبعدتها):** بدائل العملات العربية في
  `life_usecases.dart:212-214` (`'ر.س'`، `'ريال سعودي'`) مدخلات
  مطابقة لا نصوص عرض؛ وأحرف الأرقام العربية في
  `money_math.dart:15,17` منطق تحليل مدخلات لا واجهة.

---

## المحور 5: التعامل مع الأخطاء (Error Handling)

### 5.1 [حرج] شبكة المصادقة غير موصولة أصلاً (تفصيله في 1.2)

`providers.dart:177` يبني `ApiClient()` بلا عنوان ولا رمز تطبيق،
و`main()` لا يهيّئ أي تكوين شبكة. كل استدعاءات `AuthApi`
(`auth_api.dart:48-84`) تنتهي بـ`invalid_base` المترجم، والرمز الناجح
يُرمى دون حفظ. لا توجد أيضاً أي قراءة من `flutter_secure_storage`
رغم إعلان التبعية في `pubspec.yaml:20` — التعليق في
`auth_screen.dart:3-4` يعترف بالتأجيل («حفظ الجلسة ... مؤجّلان
للمرحلة التالية»)، لكن واجهة المستخدم لا تفرّق بين «غير مهيّأ» و«فشل
اتصال»: يرى المستخدم خطأ عنوان خادم دائماً.

### 5.2 [حرج] استثناءات تهرب من نمط `Result` في مسار المصادقة (تفصيله في 1.3/2.2)

`_toAuth` و`_submit` بلا `try/catch` ولا `finally`، فأي `TypeError`
من حقل خادم واحد يجمّد الشاشة على مؤشر تحميل. هذا كسر مباشر
لاتفاقية المشروع المعلنة في
`01-mobile-app/Flutter/Y-Dimensions/lib/core/error/failure.dart:1`
(«كل الطبقات تُرجع Result بدل رمي استثناءات مبهمة للواجهة»).

### 5.3 [عالٍ] ابتلاع خطأ التحميل في وحدة التحكم (تفصيله في 1.1)

`providers.dart:67-70` يحوّل `Err(storage)` إلى حالة افتراضية ناجحة
الشكل. خطورة إضافية: رسالة الفشل تُكتب في
`lastFailureProvider` أثناء `build()` نفسه (سطر 68)، وهو موضع
يُفترض أن يكون خالياً من الآثار الجانبية على مزوّدات أخرى.

### 5.4 [متوسط] لا يوجد أي مستدعٍ لواجهتي «نسيت كلمة المرور» و«تسجيل الخروج»

`AuthApi.forgot` في `auth_api.dart:74-77` و`AuthApi.logout` في
`:79-84` معرفتان ومُختبرتان عقدياً، لكن بحثاً في كامل
`lib/presentation/` عن `forgot`/`logout` لا يعيد أي نتيجة: لا زرّ
استعادة كلمة مرور في شاشة الدخول، ولا إنهاء جلسة في الإعدادات.
إما وصلٌ بواجهة أو حذفٌ للرمز الميت حتى لا يُخدع القارئ باكتمال
الميزة.

### 5.5 [منخفض] تصنيف أخطاء Dio العامة يبتلع التفاصيل

- `01-mobile-app/Flutter/Y-Dimensions/lib/core/network/api_client.dart:110-116`:
  ```dart
  DioExceptionType.connectionError => const Failure(FailureKind.offline, 'offline'),
  _ => const Failure(FailureKind.unknown, 'unknown'),
  ```
  أخطاء الشهادات (`badCertificate`) والإلغاء (`cancel`) وسائر الأنواع
  تظهر للمستخدم «حدث خطأ غير معروف» رغم إمكانية عرض سبب أدق. كما أن
  `catch (_)` العام في `:79-81` يحوّل أي خطأ برمجي داخلي إلى
  `unknown` صامتاً دون تسجيل. الإصلاح: فرع صريح لـ`badCertificate`
  بمفتاح ترجمة، وتسجيل `e.stackTrace` في وضع التصحيح قبل التحويل.

### 5.6 [منخفض] فشل تحميل ملفات الترجمة/الإعدادات صامت تماماً

- `01-mobile-app/Flutter/Y-Dimensions/lib/core/l10n/l10n_loader.dart:26-28`:
  ```dart
  } catch (_) {
    _tables[locale.code] = const {};
  }
  ```
  ملف ترجمة مفقود ‏(خطأ تعبئة) يجعل الواجهة كلها باللغة الأخرى أو
  بمفاتيح خام دون أي تنبيه. وبالمثل
  `providers.dart:37-39` يبتلع أي فشل في قراءة `app.json` بقيم
  افتراضية. الحد الأدنى: `assert` في وضع التصحيح +
  `debugPrint` (أو إعادة رمي في `kDebugMode`).

### 5.7 [منخفض] فشل الحفظ يُعلَن لكن الحالة في الذاكرة تبقى منفصلة عن القرص

`providers.dart:83` يعرض فشل `_repo.save` عبر
`lastFailureProvider` — حسنٌ — لكن التعديل يبقى ظاهراً في الواجهة
كأنه حُفظ، بلا إعادة محاولة ولا علامة «غير محفوظ». عند إعادة تشغيل
التطبيق يتبخر التعديل. الإصلاح: إعادة محاولة واحدة على الأقل أو
حفظ فوري عند الفشل التالي مع إبقاء راية «توجد تغييرات غير محفوظة».

### 5.8 ما هو سليم في هذا المحور

- نمط `_apply -> lastFailureProvider -> FailureListener` في
  `providers.dart:88-101` و`failure_listener.dart:13-23` يعرض فعلاً
  أخطاء القواعد (طاقة غير كافية، مهمة غير موجودة) كـ SnackBar
  مترجم، وشاشة الدخول تعرض `Err` الشبكة في موضعه
  (`auth_screen.dart:51`).
- مهلات Dio مضبوطة (اتصال 8ث/استقبال 15ث،
  `api_client.dart:44-45`)، وانقطاع الشبكة مصنّف `offline` بمفتاح
  موجود، ولافتة عدم الاتصال موجودة في الغلاف
  (`home_shell.dart:42-66`، مدعومة بـ`onlineProvider` في
  `providers.dart:181-186`). (ملحوظة حدودية معروفة: الحزمة ترصد
  واجهة الشبكة لا وصول الإنترنت الفعلي، فالبوابات المقيدة تظهر
  «متصلاً» — سلوك قياسي للحزمة لا عيب خاص بهذا الكود.)

---

## المحور 6: فحص الاختبارات

### 6.1 [عالٍ] اختبار اكتمال الترجمة يفشل بحدّ ذاته بسبب تعليق

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/test/l10n/l10n_completeness_test.dart:36`
  ```dart
  final re = RegExp(r"""\.t\(\s*['"]([a-z0-9_]+)['"]""");
  ```
- **المستهلك الخاطئ:** `01-mobile-app/Flutter/Y-Dimensions/lib/core/l10n/strings.dart:1`:
  ```dart
  // واجهة القراءة التي تستخدمها الشاشات: Strings.of(context).t('key').
  ```
  التعليق يحوي النمط `.t('key')` حرفياً، فيلتقطه التعبير النظامي
  كمفتاح مستخدم، و`key` غير موجود في `en.json`، فيفشل الاختبار
  الثالث (`every Strings.t(...) key used in lib/ exists...`) دائماً.
  **الدليل:** أعدتُ تنفيذ نفس التعبير النظامي على كل ملفات `lib/`
  فكانت النتيجة `missing = {'key'}` فقط — وهي بالضبط قيمة ستفشل
  بها عبارة `expect(missing, isEmpty)` في السطر 44.
- **الإصلاح المقترح:** تجريد التعليقات قبل المسح، أو إعادة صياغة
  التعليق، ويفضّل الأول:
  ```dart
  for (final f in Directory('lib').listSync(recursive: true).whereType<File>()) {
    if (!f.path.endsWith('.dart')) continue;
    final src = f.readAsStringSync()
        .split('\n')
        .where((l) => !l.trimLeft().startsWith('//'))
        .join('\n');
    for (final m in re.allMatches(src)) used.add(m.group(1)!);
  }
  ```

### 6.2 [متوسط-عالٍ] اختبار الترجمة أعمى عن المفاتيح الديناميكية ورسائل الفشل

الاختبار (الأسطر 34–45) يفحص فقط `.t('literal')`. الغائب عن نظره:

- رسائل `Failure(...)` النصية التي تُعرض عبر `t(f.message)` ديناميكياً
  — وهي بالضبط المفاتيح الأربعة المفقودة في البند 4.1، فمرّت كلها
  دون أن يجرؤ الاختبار على رصدها.
- المفاتيح المركّبة: `cat_$c` ‏(`add_entry_sheet.dart:94`)،
  و`repeat_...` ‏(`add_task_sheet.dart:107`)، ومفاتيح الصلوات
  الممرّرة كمتغير `l.t(key)` ‏(`prayer_screen.dart:63`)، ومفاتيح
  تبويبات الغلاف `l.t(d.key)` ‏(`home_shell.dart:91` وغيرها)، ومفاتيح
  الأدوات `l.t(t.key)` ‏(`tools_screen.dart:37,70`).
- الإصلاح المقترح: إضافة مسح ثانٍ لوسيطات `Failure`، واختبارات صريحة
  لكل عائلة ديناميكية:
  ```dart
  final failureRe = RegExp(r"Failure\([^)]*?'([a-z0-9_]+)'");
  // + تأكيد أن كل عناصر categoryKeys وRepeatRule.values وprayerKeys
  //   و_dests و_tools تنتج مفاتيح موجودة في en.json
  ```

### 6.3 [منخفض] اختبار الترجمة لا يفحص تطابق عناصر الاستبدال `{}`

الاختباران الأولان (`l10n_completeness_test.dart:15-32`) يفحصان
المفاتيح والقيم الفارغة فقط. فحصتُ آلياً: عناصر `{name}`/`{n}`/`{ml}`
متطابقة حالياً بين `ar.json` و`en.json` في كل مفتاح، لكن الاختبار
لن يرصد أي انحراف مستقبلي. الإصلاح: مقارنة
`RegExp(r'\{(\w+)\}')` المجموعة بين اللغات لكل مفتاح.

### 6.4 نتيجة فحص باقي الاختبارات — توقعاتها صحيحة حسابياً

تحققتُ من كل اختبار بمقارنة قيمه المتوقعة بسلوك الدالة التي
يختبرها، وكانت النتيجة كما يلي (الأرقام أدناه معاد حسابها يدوياً
من الكود):

- **`test/design/theme_test.dart`** — **صحيح.** الثيمات الثمانية
  (`experience_themes.dart:83-85`) مدعومة بفحص العدد؛
  `buildTextTheme` يطبّق `kFontFamily` أصلاً ثم يضّبط الأوزان
  (`app_theme.dart:17-32`)؛ ومقياس `1.15` في الوضع المبسّط
  (`app_theme.dart:43`) يجعل حجم `bodyMedium` أكبر فعلاً في
  الوضعين. ملاحظة هشاشة وحيدة: السطر 28 يستعمل `!`
  على `fontSize` — آمن مع `Typography.material2021` الحالي.
- **`test/domain/life_state_codec_test.dart`** — **صحيح.** ذهاباً
  وإياباً: `encode` يكتب `accent` (`life_state_codec.dart:33`)
  و`decode` يقرأ `accent` (:101)، فيصمد `sunset`. الحالة المشوّهة:
  `points: 'bad'` يرجع الافتراضي 0 عبر حارس `is num` (:58)،
  والعنصران `1`/`'x'` يُتخطَّيان في `_list` (:43-45) فيبقى
  العنصر السليم وحده (السطر 26 `s.tasks.single.id == 3` متطابق).
- **`test/domain/life_usecases_test.dart`** (8 اختبارات) — **صحيح
  كلها بالحساب:** إكمال مهمة بطاقة 100 افتراضياً ناقص 10 = 90 ونقاط
  10 وXP ‏10؛ التراجع يعيد الطاقة إلى السقف 100 ويخصم 10 فيصفر
  الطرفان؛ رفض الطاقة عند 5 مع `energyDay` اليوم (فلا يصفّر الفحص
  اليومي الطاقة)؛ ولادة نسخة اليوم التالي (`_nextOccurrence`
  ‏`life_usecases.dart:325`) وحذفها عند التراجع؛ إضافة مصروف 500
  فتنشىء محفظة برصيد −500 وحذفها يعكسه إلى 0؛ ماء ‎±250 فيمنح 5
  نقاط ثم يخصمها؛ الصلوات الخمس تمنح 20 مرة واحدة (`faithDays`)
  وإلغاء واحدة يسحبها؛ تتابع العادة 1 ثم 2 لليوم التالي ثم 1
  عند قفزة 4 أيام مع بقاء `best == 2`. كل رقم متطابق مع الدوال.
- **`test/domain/money_math_test.dart`** — **صحيح.** ‏`١٬٢٣٤٫٥`
  تتحول (فاصل آلاف عربي يُتجاهل وفاصلة عشرية عربية تصبح `.`) إلى
  1234.5؛ و`19,75` ‏تتحول فاصلتها إلى عشرية فتعطي 19.75؛ وكل
  القيم المرفوضة (`''`، `0`، `-5`، `NaN`، `Infinity`، `1e999`،
  `1.2.3`) تقع فعلاً في فروع الرفض (`money_math.dart:17-24`).
  تحويل العملات ومصروف فئة/عملة/شهر متطابقان مع
  `money_math.dart:37-61`. **ملاحظة تغطية:** الدوال الثلاث المُختبرة
  (`convertCurrency`، `monthlyCategorySpending`، وضمناً
  `netBalance` غير المختبرة أصلاً) **غير مستدعاة من أي كود إنتاجي**
  — بحثت في `lib/` كله فلم أجد سوى تعليق `money_screen.dart:4`
  (انظر 7.3)؛ فالاختبار سليم لكنه يغطي كوداً ميتاً حالياً.
- **`test/domain/prayer_times_test.dart`** — **صحيح، بتحفظ منهجي.**
  لا يوجد Dart لتشغيله، فأعدتُ تنفيذ خوارزمية
  `prayer_times.dart:38-95` بصدق في Python بمقادير مطابقة للأسطر
  (نفس الزوايا 18°/17°/0.833° ونفس `adjust`): لصنعاء
  2026-06-15 ‏خرجت المواقيت المحلية
  ‏Fajr 04:12، Sunrise 05:32، Dhuhr 12:03، Asr 15:28،
  Maghrib 18:34، Isha 19:50 — مرتبة، وDhuhr ‏12:03 داخل نطاق
  الاختبار ‏11:30–12:35. ولمكة 2026-01-10: ‏Fajr ‏05:41
  (ساعة 5 ضمن 4–6) وSunrise ‏07:00 (ساعة 7 عند حدّ النطاق
  الشامل [6,7] تماماً — يمرّ لكنه على الحافة). ولخط عرض 60:
  ترتيب صارم سليم. التوصية: قيم ذهبية(eventual) أدق من
  مجرد الترتيب/النطاقات عند توفر SDK.

### 6.5 فجوات تغطية (لا اختبارات خاطئة، بل غياب كامل)

لا يوجد في `test/` أي اختبار لما يلي، وجميعها مسارات سبق أن وجدتُ
فيها عيوباً فعلية في هذا التقرير: الترميز الشهري لنهاية الشهر
(`_plusMonth` في `life_usecases.dart:334-338` — مهمة يوم 31 في
فبراير، وهي القاعدة التي يذكرها التوثيق صراحة)؛ خطوات الماء
الجزئية (1.13)؛ `JsonFileStore` بقراءته وكتابته ونسخته الاحتياطية؛
`ApiClient._parse` و`AuthApi` (مسار 1.3)؛ مزوّدا `LifeController`
والحفظ المؤجّل (1.1، 1.8)؛ بوابة الموجّه `redirect`؛ واختبارات
واجهة (widget tests) صفر — المجلدات الثلاثة (`design`، `domain`،
`l10n`) وحدات منطق فقط. أول ثلاث إضافات مستحقة: اختبار شهري
31 يناير ← 28 فبراير، اختبار ذهاب/إياب حقيقي لملف عبر
`JsonFileStore` مؤقت، واختبار وحدة لـ`_parse` بردّ مشوّه الأنواع.

---

## المحور 7: مطابقة ما تم بناؤه مع ما هو موثّق

### 7.1 ادعاءات تحققت وطابقت الواقع (فحصتها بنفسي)

- **أحجام ملفات Kotlin الأصلية في الجرد:** ‏`TasksScreen.kt` ‏1140
  سطراً، و`MoneyScreen/MoneyTools/MoneyStats` ‏885+554+230،
  و`WaterScreen.kt` ‏372، و`SleepScreen.kt` ‏344، و`NavGraph.kt`
  ‏397، و`ExperienceCatalog.kt` ‏155 — كلها مطابقة تماماً لما
  يذكره `docs/inventory/01-life-features.md` و`03-shell-ui-widgets.md`
  (قِستها بـ`wc -l`).
- **ثيمات التجربة الثمانية:** مفاتيحها وأنماط تنقّلها و`premium`
  وأسعارها (500) وألوانها الثلاثة الأولى هي مطابقة حرفياً بين
  `experience_themes.dart:42-81` و`ExperienceCatalog.kt` (قارنت
  الثمانية كلها، ومنها ألوان NEON ‏`6C4CF1/B8A6FF/00D4FF`
  الموجودة في الأصل بترتيب `tints` نفسه).
- **زوايا الصلاة:** ‏Fajr ‏18° وIsha ‏17° وSunrise/Maghrib
  ‏0.833° في `prayer_times.dart:89-94` تطابق
  `domain/PrayerTimes.kt:79-84` سطراً بسطر.
- **عقد الشبكة:** ترويسات `X-App-Token` وحقلا `device_uid` و
  `session_token` ودالة `normalizeBase` موجودة فعلاً في
  `core/net/Api.kt` (بحثت: الأسطر 62، 75، 149، 166، 520)، مطابقةً
  لتعليق رأس `api_client.dart:1-4`. ومصادر الأنمي/المسلسلات
  ‏Jikan/TVMaze في `WatchApi.kt:43-44` كما يذكر
  `docs/inventory/05-feature-requests-plan.md`.
- **قائمة «ما لم يُنقل بعد» صحيحة:** لا وجود في Flutter لأيٍّ من
  `sleep_screen.dart` / شاشة محافظ / إحصاءات / حساب / مسار، ولا
  واجهة إدخال موقع يدوي للصلاة (بحث `prayerLat/prayerLng` في
  `lib/`: لا يظهر إلا الافتراضي في `life_state.dart:29-30`،
  الترميز، وحساب الشاشة)، ولا حاويات ماء مخصّصة (الشاشة تملك
  ‎±250 فقط في `water_screen.dart:58-60` وإضافة سريعة 250 في
  `home_shell.dart:172`) — كلها كما تصفها ملفات الجرد.
- **منطق المهام والمال المنقول:** دوال
  `addTask/toggleTask/postponeTask/deleteTask/restoreTask` و
  `addLedger/deleteLedger` موجودة في `life_usecases.dart` وتعمل
  كموثّق، وحذف الحركة يعكس المحفظة فعلاً (`:268-281`)، وحذف
  المهمة مع Undo بSnackBar موجود في
  `tasks_screen.dart:113-122`.
- **README وCI:** خطوات العمل الموثّقة (توليد المجلدات عند
  الغياب ثم pub get ثم تحليل ثم اختبار ثم APK) مطابقة لملف
  سير العمل فعلاً (انظر المحور 8)، والخطوط Cairo موجودة في
  `assets/fonts/` ومعلنة في `pubspec.yaml:32-40`.

### 7.2 [عدم تطابق] بوابة بدء التشغيل في الموجّه لا تطابق الأصل رغم ادعاء التعليق

- **الملف:** `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/router.dart:2-3`:
  ```dart
  // الحراس تطابق منطق startDestination في NavGraph.kt:
  //   لم يقبل الحقوق/لم يُكمل البداية → /welcome، وإلا → /home.
  ```
  بينما التنفيذ الفعلي في `:52-57` يفحص `onboarded` فقط:
  ```dart
  final onboarded = life.valueOrNull?.onboarded ?? false;
  ...
  if (!onboarded && loc != Routes.welcome && loc != Routes.auth) return Routes.welcome;
  if (onboarded && loc == Routes.welcome) return Routes.today;
  ```
  والأصل في `NavGraph.kt` (قرأت موضعه) تسلسل رباعي:
  ```kotlin
  startDestination = when {
      !store.rightsAccepted -> Routes.RIGHTS
      store.authToken.isBlank() || !store.onboarded -> Routes.AUTH
      store.licenseCode.isNotBlank() -> Routes.HOME
      else -> Routes.INTRO
  }
  ```
  ملف الجرد `03-shell-ui-widgets.md` (القسم 1) ينبّه أصلاً إلى هذا
  التبسيط ويطلب تصحيحه — وبقي التصحيح غير منفذ، بل إن نموذج
  `LifeState` (`life_state.dart:41-82`) لا يحوي أصلاً حقول
  `authToken`/`licenseCode`/`hasProfile` اللازمة لبناء البوابة
  الرباعية، و`completeOnboarding` في `providers.dart:146-147`
  يدمج قبول الحقوق مع الإكمال في خطوة واحدة. التوثيق الجردي
  صادق هنا؛ وكود الموجّه وتعليقه هما المخالفان.

### 7.3 [عدم تطابق] تعليق شاشة المال يدّعي استخدام `monthlyCategorySpending` وهي غير مستخدمة إنتاجياً

- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/features/money/money_screen.dart:4`:
  ```dart
  //  • مصروف الشهر الحالي لكل عملة بجانب الرصيد (يُحسب بـ monthlyCategorySpending).
  ```
  لكن التنفيذ في `:38-46` دالة محلية مكرّرة `monthSpend` تعيد
  حساب الشهر/السنة بذاتها، ولا يستدعي أي ملف إنتاجي
  `monthlyCategorySpending` ولا `convertCurrency` ولا `netBalance`
  (بحث `grep` شامل: الظهور الوحيد في التعليق والاختبارات). الخطر
  المستقبلي: الدالة المجالية تستقبل `zoneOffset` افتراضياً صفراً
  وتعمل بـUTC، بينما التنفيذ المحلي الحالي يعمل بتوقيت الجهاز —
  من «يصلّح» التعليق باستدعاء الدالة كما هي سيكسر حدود الشهر
  لبلد كاليمن (+3) دون أن ينتبه. الإصلاح: حذف التعليق الكاذب
  واستدعاء الدالة المجالية بتمرير
  `zoneOffset: DateTime.now().timeZoneOffset`، أو حذف الدوال
  الميتة الثلاث من النطاق حتى تُستعمل فعلاً.

### 7.4 [عدم تطابق جزئي] «منقول بالكامل» لكتالوج الثيمات مبالغ فيه

يصف `03-shell-ui-widgets.md` قسم 14 كتالوج
`ExperienceCatalog.kt` بأنه «**منقول بالكامل ومؤكَّد**». فحصتُ
الأصل والنسخة: حُملت المفاتيح والأنماط والألوان الثلاثة الأولى
والأسماء الرمزية (إيموجي) والأسعار، لكن سقط من النقل: اللون
الرابع في `tints` (‏`Color(0xFF7FE8FF)` لنيون مثلاً)، وحقول
`descRes` و`navLabelRes`، وأسماء شخصيات كل ثيم
(`ThemeCharacter(emoji, R.string...)` اختُزلت إلى إيموجي فقط في
`experience_themes.dart:34` ‏`final List<String> characters`)،
و`ThemeStyle`. هذا نقص توثيقي لا وظيفي جسيم — التوصية تعديل
عبارة الجرد إلى «منقول جزئياً (البذور والأنماط والأسعار)».

### 7.5 [عدم تطابق] التحويل التلقائي إلى Rail عند الشاشات العريضة جزئي

- `01-mobile-app/Flutter/Y-Dimensions/README.md:25`:
  > NavMode الأربعة (...) + تحويل تلقائي لـ rail على الشاشات العريضة.
- `01-mobile-app/Flutter/Y-Dimensions/lib/presentation/shell/home_shell.dart:39`:
  ```dart
  final mode = wide && exp.nav == NavMode.bottomBar ? NavMode.sideRail : exp.nav;
  ```
  ثيما `dropdown` و`dashboard` يبقيان على نمطهما في العريض؛
  التحويل مقصور على `bottomBar`. إما تنفيذ الادعاء أو تصحيح سطر
  README إلى «تحويل bottomBar إلى sideRail في الشاشات العريضة».

### 7.6 [عدم تطابق] «أُنجز: ... Auth» في README مقابل مصادقة غير موصولة

`README.md:44` يدرج `Auth` ضمن «ما أُنجز»، ويضيف «معالجة أخطاء
موحّدة». الواقع المشاهد في 1.2/1.3/5.1: الشاشة موجودة وشكلها
كامل، لكن لا عنوان خادم مضبوطاً، ولا حفظ جلسة، ولا استثناءات
محتواة. العبارة الأدق: «واجهة Auth مبنية، والربط الشبكي والجلسة
مؤجلان» — وهو ما يعترف به تعليق الشاشة نفسها
(`auth_screen.dart:3-4`) ولا يعكسه README. وبنفس القدر فإن ادعاء
`README.md:35` عن اختبار الترجمة («يفشل في CI إن نقصت لغة
مفتاحاً...») غير متحقق حالياً للأسباب في 6.1 و6.2.

---

## المحور 8: فحص CI

الملف: `.github/workflows/flutter-validation.yml`

### سلامة التركيب والترتيب (الأساس سليم)

بنية YAML متماسكة ظاهرياً: مشغّلات `push`/`pull_request`/
`workflow_dispatch`، و`jobs.validate.steps` مرتبة منطقياً على
النحو الصحيح: checkout (سطر 32) ← Java (36) ← إعداد Flutter ‏(39)
← `flutter doctor` ‏(45) ← توليد مجلدات المنصات عند غيابها (50)
← `flutter pub get` ‏(55) ← فحص تطابق الترجمة بسكربت Python ‏(58)
← `flutter analyze` ‏(75) ← فحص التنسيق (80) ← `flutter test
--coverage` ‏(82) ← رفع التغطية (85) ← بناء APK ‏(93). **لا وجود
لخطأ «اختبار قبل pub get»**: التبعيات تُثبّت قبل أي تحليل أو
اختبار، و`defaults.run.working-directory` (سطر 28) يوجّه كل
خطوات `run` إلى مجلد المشروع الصحيح، ومسار رفع التغطية
(نسبي من جذر المستودع) صحيح لأن خطوات `uses` لا تتأثر بـ
`working-directory` الافتراضي.

### 8.1 [متوسط] إصدار Flutter غير مثبّت والمشروع بلا `pubspec.lock` — بناء غير قابل لإعادة الإنتاج

- `.github/workflows/flutter-validation.yml:42`:
  ```yaml
          channel: stable
  ```
  بلا `flutter-version`. ومع غياب `pubspec.lock` من المستودع
  (قائمة محتويات `01-mobile-app/Flutter/Y-Dimensions/` لا تحويه)،
  يحصل كل تشغيل على أحدث Flutter مستقر وأحدث إصدارات ضمن قيود
  `^` — و`pubspec.yaml:22` يقيّد مثلاً
  `intl: ">=0.19.0 <0.21.0"`، فتشدّد أي Flutter مستقبلي يثبّت
  `intl` أحدث من 0.21 سيكسر `pub get` فجأة دون أي تغيير في الكود.
  الإصلاح: تثبيت `flutter-version` في خطوة الإعداد والتزام
  `pubspec.lock` في المستودع:
  ```yaml
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          flutter-version: '3.27.0'
          cache: true
  ```

### 8.2 [منخفض] مشغّل طلبات السحب لا يشمل ملف سير العمل نفسه

- `.github/workflows/flutter-validation.yml:15-19`:
  ```yaml
    pull_request:
      branches: [dev, main]
      paths:
        - '01-mobile-app/Flutter/Y-Dimensions/**'
  ```
  بينما مشغّل `push` في `:12-14` يشمل أيضاً
  `.github/workflows/flutter-validation.yml`. أي تعديل على سير
  العمل نفسه عبر PR لن يُتحقق منه بتشغيل هذا السير. الإصلاح:
  إضافة الملف نفسه إلى قائمة `pull_request.paths`.

### 8.3 [منخفض] يُولَّد مجلد iOS ولا يُبنى iOS أبداً

خطوة التوليد تبني `android,ios` (سطر 51) لكن خطوة البناء الوحيدة
`flutter build apk --debug` (سطر 93) على `ubuntu-24.04`؛ فكومبايل
iOS (الذي يصطاد أخطاء خاصة بالمنصة من نوع أخطاء المحور 2)
يمرّ دون فحص أبداً رغم أن README يعدّ iOS منصة مستهدفة.

### 8.4 [منخفض] صلاحية كتابة طلبات السحب ممنوحة وغير مستخدمة

- `.github/workflows/flutter-validation.yml:21-23`:
  ```yaml
  permissions:
    contents: read
    pull-requests: write
  ```
  لا خطوة في السير تعلّق على PR أو تعدّله؛ الصلاحية الزائدة
  سطح هجوم بلا مقابل. الإصلاح: الاكتفاء بـ`contents: read`.

### 8.5 [منخفض — معلن قصداً] خطوة التنسيق لا تُفشل البناء

- `.github/workflows/flutter-validation.yml:78`:
  ```yaml
          continue-on-error: true # تحذيري فقط في أول مرحلة؛ يُشدَّد لاحقاً بعد أول تمريرة dart format
  ```
  مقصود وموثّق في التعليق، لكنه يعني أن انحراف التنسيق لن يظهر
  كفشل أخضر/أحمر؛ يُسجَّل هنا كدَين مؤقت معلوم لا كعيب خفي،
  ويُستحسن ربط إزالة `continue-on-error` بمرور `dart format`
  الأول فعلاً على الكود الحالي.

### 8.6 [منخفض جداً] سكربت تطابق الترجمة المضمّن أضعف من اختبار المشروع

خطوة Python (الأسطر 58–71) تقارن مجموعات المفاتيح فقط، فلا
تلتقط قيمة فارغة (يلتقطها اختبار Dart لاحقاً، فالشبكة مجتمعة
كافية)، وتدور على `glob('assets/l10n/*.json')` بما فيه
`en.json` نفسه (مطابقة ذاتية عقيمة). لا إصلاح لازم ما دام
`flutter test` يعمل بعده؛ تُذكر لاكتمال الصورة.

---

## المحور 9: التبعيات (`pubspec.yaml`)

تحققتُ من كل إصدار بالاستعلام عن
`https://pub.dev/api/packages/<package>/versions/<version>` على
pub.dev بتاريخ 2026-12-22، وعن أحدث إصدار من
`https://pub.dev/api/packages/<package>`.

| الحزمة | القيد (`pubspec.yaml`) | الإصدار المعني موجود على pub.dev؟ | أحدث إصدار عند الفحص | الحكم |
|---|---|---|---|---|
| `flutter_riverpod` | `^2.6.1` (:15) | نعم — 2.6.1 منشور 2024-10-22 | 3.5.0 | موجود؛ خلف خط إصدار رئيسي كامل |
| `go_router` | `^14.6.2` (:16) | نعم — 14.6.2 منشور 2024-12-03 | 18.2.1 | موجود؛ خلف بأربعة إصدارات رئيسية |
| `dio` | `^5.7.0` (:17) | نعم — 5.7.0 منشور 2024-09-03 | 5.11.1 | موجود؛ نفس الخط الرئيسي و`^` يلتقط الأحدث |
| `path_provider` | `^2.1.5` (:18) | نعم — 2.1.5 منشور 2024-10-29 | 2.1.7 | موجود؛ `^` يلتقط 2.1.7 |
| `connectivity_plus` | `^6.1.0` (:19) | نعم — 6.1.0 منشور 2024-10-17 | 7.3.2 | موجود؛ خلف إصدار رئيسي |
| `flutter_secure_storage` | `^9.2.2` (:20) | نعم — 9.2.2 منشور 2024-05-22 | 11.2.0 | موجود؛ خلف إصدارين رئيسيين |
| `crypto` | `^3.0.6` (:21) | نعم — 3.0.6 منشور 2024-10-16 | 3.0.8 | موجود |
| `intl` | `>=0.19.0 <0.21.0` (:22) | نعم — 0.19.0 و0.20.2 قائمان | 0.20.3 | موجود؛ المدى الحالي يلتقط 0.20.x |
| `flutter_lints` ‏(dev) | `^5.0.0` (:27) | نعم — 5.0.0 منشور 2024-09-25 | 6.0.0 | موجود |

**لا يوجد أي إصدار مختلَق أو غير موجود** — كل القيود التسعة
تطابق إصدارات حقيقية منشورة. قيودا البيئة في
`pubspec.yaml:7-8` (`sdk: ">=3.6.0 <4.0.0"` و
`flutter: ">=3.27.0"`) متسقتان مع إصدارات الإعلانات المتحقق
منها أعلاه (الأدنى بينها يطلب Dart ‏^3.5 كحدّ أدنى).

### 9.1 [متوسط] دلالة `^` على غياب القفل: المثبّت فعلياً في CI هو الأحدث ضمن الخط الرئيسي

لأن المستودع لا يحوي `pubspec.lock`، فإن `flutter pub get`
في CI لا يثبّت الأرقام المكتوبة أعلاه بل أحدث إصدار يسمح به
القيد: `dio 5.11.x` بدل 5.7.0، و`path_provider 2.1.7` بدل
2.1.5، و`crypto 3.0.8` بدل 3.0.6، و`flutter_riverpod 2.6.x`
الأخير بدل 2.6.1 وهكذا. هذا سليم كسياسة تحديث، لكنه يجعل
«الإصدارات المثبتة في pubspec» حدّاً أدنى لا نسخة بناء؛
والإصلاح الموثّق في 8.1 (تثبيت Flutter + التزام القفل) يغلق
النافذة من الطرفين.

### 9.2 [متوسط-منخفض] تبعية رئيسية خلف خطوط رئيسية تتطلب ترقية كبرى لاحقاً

`flutter_riverpod` على 2.x بينما الأحدث 3.5.0، و`go_router`
على 14.x بينما 18.2.1، و`connectivity_plus` على 6.x بينما
7.3.2، و`flutter_secure_storage` على 9.x بينما 11.2.0. ليست
عيوباً حالية (الكود مكتوب لواجهات إصداراته المعلنة ويتطابق
معها)، لكنها دَين ترقية: كل خط رئيسي مؤجل يتراكم مع غيره،
وللأخص `flutter_riverpod` تبدّل واجهات جوهرية بين الرئيسيين
تستحق التخطيط المبكر قبل أن يتضخم سطح الاستعمال. يُنصح
بترقية `go_router` و`connectivity_plus` أولاً (أقرب إلى
توافق خلفي) وجدولة Riverpod منفصلاً.

### 9.3 [منخفض] ثلاث تبعيات مباشرة بلا أي استيراد في الكود

بحث `package:<name>` في `lib/` و`test/` كاملاً:

- `flutter_secure_storage` ‏(`pubspec.yaml:20`): صفر استيراد — وهو
  بالضبط ما ينقص إصلاح 5.1، فالصواب **وصلُه** لا حذفه.
- `crypto` ‏(`pubspec.yaml:21`): صفر استيراد في أي ملف — حذف حتى
  تُستعمل فعلياً (لا حاجة توثيقية لها الآن).
- `intl` ‏(`pubspec.yaml:22`): صفر استيراد — لكنه مطلوب محتمل
  لإصلاح صيغ التاريخ في 4.7، وهو على أي حال مقيّد بشدة
  `flutter_localizations` المثبّت من SDK؛ إبقاؤه مع توثيق سبب
  المدى الضيق (`<0.21.0`) أو إزالته حتى الحاجة.

### 9.4 الثغرات الأمنية الموثقة

بحثت في بيانات pub.dev API (حقول الإصدارات المنشورة) وفي
استعلامات بحث عامة عن أي إعلانات أمنية (advisory/CVE) تخص
الإصدارات أعلاه، فلم أجد أي تنبيه موثّق مرتبط بها تحديداً.
**لا أذكر أي ثغرة محددة لهذه الإصدارات لعدم تحقق مصدر موثوق
منها**؛ والملاحظة القابلة للإثبات وحدها هي قِدم خطوط الأساس
(كلها من 2024 على أبعد تقدير في حدّها الأدنى المعلن) مع كون
`^` يخففها عملياً عند الحلّ (انظر 9.1).

---

## المحور 10: نتائج التشغيل الفعلي

**لم يتم التشغيل الفعلي — Flutter SDK غير متوفر في هذه البيئة.**

الأدلة المباشرة من هذه البيئة:

- أمر `which flutter dart` أعاد فارغاً، والأمران
  `flutter --version` و`dart --version` انتهيا برسالة
  `bash: flutter: command not found` / `dart: command not found`.
- لذلك لم أستطع تنفيذ `flutter pub get` ولا `flutter analyze`
  ولا `flutter test` في
  `01-mobile-app/Flutter/Y-Dimensions`، ولا توجد مخرجات stdout
  ألصقها؛ وكل ما في المحاور السابقة استنتاج من قراءة الكود
  وفحوص آلية بديلة موثّقة في «منهجية التحقق» (مقارنة JSON،
  إعادة تنفيذ regex الاختبار، حسابات يدوية، محاكاة Python
  لخوارزمية الصلاة) — ولم أخترع أي نتيجة تشغيل Dart.
- يتوافق هذا مع ما يعلنه المشروع نفسه في
  `01-mobile-app/Flutter/Y-Dimensions/README.md:4`:
  > **غير مُجمَّع بعد:** كُتب الكود في بيئة بلا Flutter SDK. شغّل أولاً:
  > `flutter create . --platforms=android,ios ...`
  > `flutter pub get && flutter analyze && flutter test`

ما يُنتظَر عند أول تشغيل حقيقي أن يُكشف عنه (توقعات مبنية على
القراءة لا منفذة): فشل اختبار الترجمة الثالث بسبب `'key'`
المذكور في 6.1 (دليل آلي قوي لا يحتاج Dart لاستنتاجه)، وربما
تشخيصات `strict-raw-types` في الموضعين المذكورين في 2.5. وبقية
العيوب السلوكية (1.1–1.15) ستظهر فور إضافتها إلى اختبارات
الوحدات/الواجهة المفقودة المذكورة في 6.5.

---

## خلاصة أولويات الإصلاح

1. **أوقف فقدان البيانات أولاً:** لا ابتلاع لخطأ التحميل
   (1.1)، وترتيب نسخ احتياطي آمن (1.7)، وتفريغ الحفظ المؤجل
   عند حياة التطبيق (1.8).
2. **اجعل المصادقة حقيقية أو أزل ادعاءها:** ربط عنوان الخادم
   والرمز وحفظ الجلسة (1.2/5.1) وإحاطة `_submit` بـ
   try/finally وآمنة الأنواع في `_toAuth` ‏(1.3).
3. **أصلح الترجمة:** المفاتيح الأربعة المفقودة (4.1)، واختبار
   الترجمة الأعمى والمكسور (6.1، 6.2)، وحذف/وصل المفاتيح
   الميتة (4.9).
4. **نظّف الحدود:** إخراج Flutter من `lib/domain` (3.1)،
   ونقل تحليل `app.json` إلى طبقة البيانات (3.2)، وتحقق
   قيم الإعدادات عند فكّ الترميز (1.5)، وتوحيد `ensureDay`
   (1.9).
5. **ثبات البناء:** تثبيت إصدار Flutter والتزام
   `pubspec.lock` (8.1/9.1)، وإضافة مسار ملف سير العمل إلى
   مشغّل PR ‏(8.2)، ثم شغلّوا `flutter analyze && flutter test`
   فعلاً للمرة الأولى وسدّوا فجوات التغطية في 6.5.
