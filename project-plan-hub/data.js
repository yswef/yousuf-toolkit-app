// بيانات موقع الخطة التفاعلي — مولّدة آلياً من tools/build_data.py (لا تعدّل يدوياً)
window.YD_DATA = {
 "meta": {
  "app": "Y- Dimensions",
  "version": "0.25.6 (versionCode 32)",
  "builtFrom": "ui-map.json (92 شاشة) + تحليل الشيفرة الفعلي (37,799 سطراً Kotlin)",
  "generatedAt": "2026-12-05"
 },
 "evaluation": {
  "overall": 6.2,
  "dimensions": [
   {
    "name": "الفكرة والمنتج",
    "score": 7.5,
    "comment": "سوبر-أب حقيقي: مهام + مال + عادات + أدوات جهاز + كتاب Git + لوحة أم وخادم PHP في منظومة واحدة. الطموح استثنائي والندرة واضحة (لا أحد يجمع كتاب Git داخل تطبيق عادات). لكن النطاق مشتت: 60+ شاشة و32 كتاباً في إصدار 0.25 — المنتج لا يعرف بعد ما هو «جوهره» الذي لا يمكن الاستغناء عنه."
   },
   {
    "name": "التصميم والواجهة",
    "score": 7.0,
    "comment": "نظام تصميم V3 متماسك فعلاً (24 مكوّناً موحّداً)، RTL أصلي، خطوط Cairo، استعارة «الكتب السحرية» مميزة وقابلة للتمييز. لكن: ازدحام شبكة الأدوات، اكتشاف الميزات الصعبة، غياب بحث الإعدادات، وتدرّجات/حشوات غير متسقة بين الشاشات القديمة والجديدة."
   },
   {
    "name": "جودة الكود",
    "score": 5.5,
    "comment": "الشيفرة تُبنى وتُنشر وتنجح CI — وهذا إنجاز حقيقي. لكن Store.kt وحده 2,668 سطراً (God Class بالمعنى الحرفي)، الشبكة HttpURLConnection خام بدون طبقة عميل موحدة، نسبة الاختبارات ~4% من الشيفرة، شاشتان ميتتان (device/notiflog)، وrelease بلا R8/تصغير."
   },
   {
    "name": "القابلية للتوسع",
    "score": 5.0,
    "comment": "لا حقن تبعيات، لا طبقة مستودعات، ملف state.json واحد لكل شيء، وخادم PHP مسطّح. إضافة ميزة جديدة اليوم تعني لمس 3-4 ملفات عملاقة. سلسلة فشل البناء الأخيرة (3 التزامات) أثبتت هشاشة اقتران التوليدات المولّدة بوسم الإصدار."
   }
  ]
 },
 "critique": {
  "opinion": "الرأي الصارم: هذا ليس «تطبيقاً ناقصاً» بل «منتج مبكر مفرط الطموح». القوة التنفيذية واضحة (نظام تصميم، أمن، CI/CD، توثيق) لكن الاستراتيجية ضعيفة: كل فكرة تُنفّذ ولا شيء يُحذف. النتيجة: كود يعمل لكنه يصعب السيطرة عليه، وتجربة مستخدم غنية لكنها مرهقة. قبل أي ميزة جديدة، يحتاج التطبيق إلى: (1) تفكيك Store وبناء طبقة بيانات، (2) حذف/دمج الشاشات الميتة والمكررة، (3) سياسة Play Store للصلاحيات الحساسة، (4) رفع التغطية إلى 30%+ على المنطق الحسابي والمزامنة. البديل الأسوأ: الاستمرار في التوسع حتى يصبح كل تعديل مستحيلاً.",
  "strengths": [
   "خط CI/CD ناضج: 3 سير عمل (Android validation، Server/panel validation، release) مع فحوص أمان ولوحة وتكامل MySQL وتوقيع — نادر في مشاريع الأفراد.",
   "نظام تصميم V3 حقيقي: 24 مكوّناً موحّداً، موبايل-first، RTL أصلي، خطوط Cairo مرخّصة (OFL) — لا واجهات «عشوائية».",
   "أمان أصلي لا زخرفي: AES-GCM على AndroidKeyStore للخزنة والرموز، TOTP، بصمة، رفض http:// في الإنتاج، حوار عزل دروس التعلم مع اختبار تسريب حقيقي (panel_browser_test).",
   "ميزات نادرة في السوق: كتاب Git كامل (13 صفحة، .rmpatch، حسابات GitHub متعددة)، حاجب تطبيقات، قارئ SMS للمعاملات المالية، ودجات منزلية، متعدد الحسابات والعملات.",
   "انضباط توثيقي ممتاز: CHANGELOG مفصل، handover_state، RULES، BUILD_LOCAL — ومصادر البيانات مولّدة من الكود (build_panel_data) بدل النسخ اليدوية.",
   "البنية التحتية للإصدارات مصممة جيداً: سياسة وسوم v*، توقيع مرحلي، إرفاق حزمة اللوحة تلقائياً، فحص مطابقة التوقيع مع آخر إصدار."
  ],
  "gaps": [
   {
    "area": "بنية الكود",
    "points": [
     "Store.kt (2,668 سطراً) يجمع الحالة + التخزين + منطق الأعمال + التواريخ — أي تعديل يخاطر بكل شيء، وuntestable عملياً.",
     "لا Dependency Injection ولا Repository pattern؛ Api object ثابت (@Volatile vars) يصعب اختباره أو محاكاته.",
     "الشبكة HttpURLConnection خام مع تحليل JSON يدوي في 584 سطراً — الهشاشة تتراكم مع كل endpoint جديد.",
     "37,799 سطراً إنتاج مقابل 1,529 سطراً اختبارات (~4%)، ولا اختبارات UI سوى 5 ملفات androidTest."
    ]
   },
   {
    "area": "الأمان والخصوصية",
    "points": [
     "state.json يُخزَّن نصاً صاراً على الجهاز (كل المهام/المال/المذكرات) — الخزنة فقط مشفرة.",
     "استرجاع كلمة المرور يُكتب في storage/mail_outbox/outbox.log بدل إرساله — تدفّق مكسور يعمل «كأنه يعمل».",
     "مفتاح توقيع اختبار ci/test-signing.p12 داخل المستودع — مقبول كخطة طوارئ لكنه يصبح خطراً إن نُسي في إنتاج.",
     "صلاحيات سياسة Google Play خطرة: Accessibility (حجب)، NotificationListener، READ_SMS، UsageAccess، تثبيت APK مباشر (UpdaterScreen) — كلها أسباب رفض شائعة."
    ]
   },
   {
    "area": "الأداء",
    "points": [
     "كل البيانات في الذاكرة كـmutableStateOf داخل كائن واحد — قوائم كبيرة (إشعارات/معاملات) تعني إعادة تركيب واسعة.",
     "لا Baseline Profiles ولا benchmark module؛ أول تشغيل لكل شاشة Compose ثقيلة غير محسّن.",
     "الصور (webp/png) بلا تحميل كسول منظم خارج Coil (RemoteImage مخصص للساعة فقط)."
    ]
   },
   {
    "area": "المنطق والموثوقية",
    "points": [
     "شاشتان ميتتان مسجّلتان بلا أي navigate(): Routes.DEVICE و Routes.NOTIFLOG — كود وصيانة بلا قيمة.",
     "سلسلة فشل البناء (3 التزامات متتالية) كشفت اقتراناً هشاً: رقم الإصدار → ملفات مولّدة → git diff — تم تثبيت الجذر (توليد حرفي) لكن العملية كلها تحتاج أتمتة كاملة.",
     "لا معالجة أخطاء موحدة للشبكة/الخلفية؛ retry يدوي في CI فقط، والمزامنة تفشل بصمت في التطبيق.",
     "لا نظام Feature Flags — كل ميزة تُشحن دائماً لكل المستخدمين."
    ]
   },
   {
    "area": "تجربة المستخدم",
    "points": [
     "60+ شاشة و32 كتاباً سحرياً — المستخدم الجديد يضيع؛ لا بحث عام في الإعدادات ولا مسار إعداد موصى به.",
     "الترجمة الإنجليزية (values-en) غير مكتملة — النصف مفتاحات ناقصة تظهر كأرقام/رموز.",
     "لا تقارير أعطال (Crashlytics أو بديل محترم للخصوصية) — تشخيص مشاكل الأجهزة الفعلية أعمى.",
     "Accessibility: أغلب الأيقونات contentDescription=null — قارئات الشاشة تجربة مكسورة."
    ]
   }
  ]
 },
 "screens": [
  {
   "id": "S001",
   "n": 1,
   "name": "HomeScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الشاشة الرئيسية بأربعة تبويبات سفلية (اليوم، المهام، المال، الأدوات). تبويب «اليوم»: بطاقة البطل مع حلقة إنجاز المهام واسم الرتبة وشريط XP، صفّ الطاقة القابل للاستراحة، أول 3 مهام مع شارة نقاط، ثلاثة بلاطات عادات (الماء/العبادات/النوم)، صفّ الإحصاءات، وثلاث بلاطات أرقام. الشريط العلوي: صورة الحساب (تفتح AccountScreen) والتحية وزرّ الإعدادات. زر عائم + يفتح QuickAddSheet. — الحاوية الأم: 4 تبويبات سفلية (اليوم/المهام/المال/الأدوات) + زر + للإضافة السريعة + شريط علوي بالحساب والإعدادات. الكود: feature/home/HomeScreen.kt.",
   "elements": [
    {
     "name": "V3Avatar",
     "type": "Avatar",
     "note": "صورة/حرف المستخدم — تفتح AccountScreen.",
     "goto": "AccountScreen"
    },
    {
     "name": "HomeSettingsButton",
     "type": "IconButton",
     "note": "أيقونة الترس — تفتح SettingsScreen.",
     "goto": "SettingsScreen"
    },
    {
     "name": "V3Hero",
     "type": "Card",
     "note": "بطاقة البطل: حلقة V3Ring بنسبة الإنجاز والمستوى والرتبة وشريط XP.",
     "goto": "PathScreen"
    },
    {
     "name": "TodayTasksSection",
     "type": "SectionHeader",
     "note": "عنوان «مهام اليوم» مع إجراء «عرض الكل».",
     "goto": "TasksScreen"
    },
    {
     "name": "WaterHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة الماء مع زر إضافة سريع.",
     "goto": "WaterScreen"
    },
    {
     "name": "FaithHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة العبادات مع إضافة الصلاة التالية.",
     "goto": "FaithScreen"
    },
    {
     "name": "SleepHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة النوم — تفتح شاشة النوم.",
     "goto": "SleepScreen"
    },
    {
     "name": "TodayStatsRow",
     "type": "V3Row",
     "note": "صفّ «الإحصاءات» يفتح StatsScreen.",
     "goto": "StatsScreen"
    },
    {
     "name": "HomeQuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + عائم يفتح BottomSheet الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen"
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen"
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab"
    },
    {
     "name": "HomeTopAppBar",
     "type": "TopAppBar",
     "note": "شريط علوي شفاف: صورة الحساب، التحية «أهلاً، يوسف»، وزر الإعدادات.",
     "goto": ""
    },
    {
     "name": "TodayEnergyRow",
     "type": "V3Row",
     "note": "الطاقة الحالية/القصوى؛ الضغط يستريح إذا لم تكن ممتلئة.",
     "goto": ""
    },
    {
     "name": "TodayTaskRows",
     "type": "V3CheckRow",
     "note": "أول 3 مهام مع علامة إنجاز ونقطة أولوية؛ التبديل ينقص الطاقة.",
     "goto": ""
    },
    {
     "name": "TodayHabitsSection",
     "type": "SectionHeader",
     "note": "عنوان «العادات».",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: HomeScreen.",
    "اختبر العناصر: «V3Avatar» (Avatar) — صورة/حرف المستخدم — تفتح AccountScreen.؛ «HomeSettingsButton» (IconButton) — أيقونة الترس — تفتح SettingsScreen.؛ «V3Hero» (Card) — بطاقة البطل: حلقة V3Ring بنسبة الإنجاز والمستوى والرتبة وشريط XP.؛ «TodayTasksSection» (SectionHeader) — عنوان «مهام اليوم» مع إجراء «عرض الكل»..",
    "اختبار الترابط: اضغط «V3Avatar» يجب أن يفتح AccountScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «HomeSettingsButton» يجب أن يفتح SettingsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «V3Hero» يجب أن يفتح PathScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «TodayTasksSection» يجب أن يفتح TasksScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S002",
   "n": 2,
   "name": "AuthGateScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "بوابة المصادقة على الخادم: عنوان الخادم ورمز التطبيق وفحص الصحة، شرائح دخول/تسجيل، حقل الاسم في وضع التسجيل، البريد وكلمة المرور مع تحقق 8 أحرف، زر الدخول/التسجيل، مؤشر تحميل، بطاقة حالة/خطأ، وصفّ الجهاز (الماركة والموديل)، وقائمة تبديل الحساب/إعادة المصادقة/إضافة حساب. — بوابة الدخول للخادم: عنوان API، رمز التطبيق، فحص الصحة، تسجيل/دخول/استرجاع كلمة المرور. الكود: feature/auth/AuthGateScreen.kt + core/net/Api.kt.",
   "elements": [
    {
     "name": "AuthSubmitButton",
     "type": "Button",
     "note": "دخول/تسجيل ثم حفظ الجلسة والانتقال للرئيسية.",
     "goto": "HomeScreen"
    },
    {
     "name": "AccountSwitcher",
     "type": "AccountSwitcher",
     "note": "قائمة الحسابات المحفوظة + إضافة/خروج/إعادة مصادقة.",
     "goto": "AccountsScreen"
    },
    {
     "name": "AuthModeChips",
     "type": "V3Chip",
     "note": "شرائح دخول/تسجيل تتحكم بإظهار حقل الاسم.",
     "goto": ""
    },
    {
     "name": "ServerUrlField",
     "type": "OutlinedTextField",
     "note": "عنوان الخادم الذي يُطبَّع عبر Api.normalizeBase.",
     "goto": ""
    },
    {
     "name": "AppTokenField",
     "type": "OutlinedTextField",
     "note": "رمز التطبيق المشترك.",
     "goto": ""
    },
    {
     "name": "HealthCheckButton",
     "type": "OutlinedButton",
     "note": "يستدعي Api.health ويعرض الحالة.",
     "goto": ""
    },
    {
     "name": "EmailTextField",
     "type": "OutlinedTextField",
     "note": "بريد المستخدم.",
     "goto": ""
    },
    {
     "name": "PasswordTextField",
     "type": "OutlinedTextField",
     "note": "كلمة المرور مع إخفاء الأحرف.",
     "goto": ""
    },
    {
     "name": "AuthStatusCard",
     "type": "InfoCard",
     "note": "يعرض أخطاء المصادقة أو نجاح الحفظ.",
     "goto": ""
    },
    {
     "name": "AuthDeviceText",
     "type": "Text",
     "note": "ماركة وموديل الجهاز المرسل للخادم.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AuthGateScreen ← AccountScreen ← HomeScreen.",
    "اختبر العناصر: «AuthSubmitButton» (Button) — دخول/تسجيل ثم حفظ الجلسة والانتقال للرئيسية.؛ «AccountSwitcher» (AccountSwitcher) — قائمة الحسابات المحفوظة + إضافة/خروج/إعادة مصادقة.؛ «AuthModeChips» (V3Chip) — شرائح دخول/تسجيل تتحكم بإظهار حقل الاسم.؛ «ServerUrlField» (OutlinedTextField) — عنوان الخادم الذي يُطبَّع عبر Api.normalizeBase..",
    "اختبار الترابط: اضغط «AuthSubmitButton» يجب أن يفتح HomeScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «AccountSwitcher» يجب أن يفتح AccountsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S003",
   "n": 3,
   "name": "RegisterScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة إنشاء الملف الشخصي بعد الحوار: صورة المعلمة، حقول (الاسم، العمر الرقمي)، شرائح الهدف وشرائح الفريق بصفّين، ملاحظة أن البيانات محلية، زر «حفظ والبدء» المعطّل حتى تصبح البيانات صحيحة، ورسالة خطأ حمراء عند إدخال عمر خارج 10..99. تُستخدم ProfileFields المشتركة.",
   "elements": [
    {
     "name": "RegisterSaveButton",
     "type": "Button",
     "note": "يحفظ الملف عبر store.saveProfile ثم onDone().",
     "goto": "HomeScreen"
    },
    {
     "name": "RegisterMentorHeader",
     "type": "Row",
     "note": "صورة دائرية 78dp + عنوان ووصف المعلمة.",
     "goto": ""
    },
    {
     "name": "ProfileFields",
     "type": "Form",
     "note": "حقول الاسم/العمر + شرائح الهدف + شرائح الفريق (2 لكل صف).",
     "goto": ""
    },
    {
     "name": "NameTextField",
     "type": "TextField",
     "note": "OutlinedTextField لاسم المستخدم، سطر واحد.",
     "goto": ""
    },
    {
     "name": "AgeTextField",
     "type": "TextField",
     "note": "OutlinedTextField رقمي يُتحقق منه 10..99.",
     "goto": ""
    },
    {
     "name": "GoalChipRow",
     "type": "Chip",
     "note": "LazyRow لشرائح اختيار الهدف.",
     "goto": ""
    },
    {
     "name": "TeamChipGrid",
     "type": "Chip",
     "note": "شرائح الفريق بصفوف ثنائية بوزن متساوٍ.",
     "goto": ""
    },
    {
     "name": "RegisterErrorText",
     "type": "Text",
     "note": "رسالة تحقق حمراء عند إدخال غير صالح.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: RegisterScreen ← OnboardingScreen ← IntroScreen.",
    "اختبر العناصر: «RegisterSaveButton» (Button) — يحفظ الملف عبر store.saveProfile ثم onDone().؛ «RegisterMentorHeader» (Row) — صورة دائرية 78dp + عنوان ووصف المعلمة.؛ «ProfileFields» (Form) — حقول الاسم/العمر + شرائح الهدف + شرائح الفريق (2 لكل صف).؛ «NameTextField» (TextField) — OutlinedTextField لاسم المستخدم، سطر واحد..",
    "اختبار الترابط: اضغط «RegisterSaveButton» يجب أن يفتح HomeScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S004",
   "n": 4,
   "name": "OnboardingScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة تعريف المعلمة «نور»: صورة الخلفية مع تدرّج ليلي، بطاقة حوار تكتب النص حرفاً حرفاً (4 أسطر تعريفية)، زر تشغيل الصوت، مؤشرات تقدّم الأسطر، وزر «التالي/سجّل بياناتك» الذي ينقل إلى RegisterScreen. يوجد زر «تخطي الحوار» أعلى الشاشة.",
   "elements": [
    {
     "name": "OnboardingSkipButton",
     "type": "TextButton",
     "note": "«تخطي الحوار» ينتقل مباشرة إلى التسجيل.",
     "goto": "RegisterScreen"
    },
    {
     "name": "OnboardingBackgroundImage",
     "type": "Image",
     "note": "صورة المعلمة نور مع تدرّج ليلي وتلألؤ نجمي وتأثير Reveal.",
     "goto": ""
    },
    {
     "name": "OnboardingAppName",
     "type": "Text",
     "note": "اسم التطبيق بالذهبي أعلى الشاشة.",
     "goto": ""
    },
    {
     "name": "MentorCard",
     "type": "Card",
     "note": "بطاقة الحوار: اسم المعلمة + زر الصوت + النص المكتوب تدريجياً.",
     "goto": ""
    },
    {
     "name": "MentorVoiceButton",
     "type": "IconButton",
     "note": "يشغّل المقطع الصوتي R.raw.nour_intro.",
     "goto": ""
    },
    {
     "name": "OnboardingStepDots",
     "type": "Row",
     "note": "أربعة مؤشرات: الحالي عريض 22dp والمنجز ذهبي.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: OnboardingScreen ← IntroScreen.",
    "اختبر العناصر: «OnboardingSkipButton» (TextButton) — «تخطي الحوار» ينتقل مباشرة إلى التسجيل.؛ «OnboardingBackgroundImage» (Image) — صورة المعلمة نور مع تدرّج ليلي وتلألؤ نجمي وتأثير Reveal.؛ «OnboardingAppName» (Text) — اسم التطبيق بالذهبي أعلى الشاشة.؛ «MentorCard» (Card) — بطاقة الحوار: اسم المعلمة + زر الصوت + النص المكتوب تدريجياً..",
    "اختبار الترابط: اضغط «OnboardingSkipButton» يجب أن يفتح RegisterScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S005",
   "n": 5,
   "name": "IntroScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة الافتتاح السينمائية قبل التطبيق: خلفية كونية متحركة (64 نجمة متلألئة)، حلقة ذهبية تدور حول نواة بنفسجية، عنوان التطبيق «Y-DIMENSION» بحروف متباعدة، والشعار الفرعي، شريط تقدّم مدّته 4.6 ثانية ثم الانتقال التلقائي إلى OnboardingScreen أو HomeScreen إن كان المستخدم مسجّلاً. زر «تخطي» ينهي الشاشة فوراً.",
   "elements": [
    {
     "name": "IntroProgressIndicator",
     "type": "ProgressIndicator",
     "note": "شريط تقدّم ذهبي لمدّة 4.6 ثانية ثم ينادي onFinish().",
     "goto": "OnboardingScreen"
    },
    {
     "name": "IntroCanvas",
     "type": "Canvas",
     "note": "خلفية متحركة: تدرج ليلي + 64 نجمة + حلقة ذهبية/بنفسجية دوارة + 12 نقطة مدارية تتوسّع مع الانتقال.",
     "goto": ""
    },
    {
     "name": "IntroTitleText",
     "type": "Text",
     "note": "عنوان التطبيق 34sp ذهبي بتباعد 7sp وتأثير ظهور خلال 1.4 ثانية.",
     "goto": ""
    },
    {
     "name": "IntroTaglineText",
     "type": "Text",
     "note": "الشعار «بُعدك السحري يبدأ من هنا» بخط bodyLarge أبيض شفاف.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: IntroScreen.",
    "اختبر العناصر: «IntroProgressIndicator» (ProgressIndicator) — شريط تقدّم ذهبي لمدّة 4.6 ثانية ثم ينادي onFinish().؛ «IntroCanvas» (Canvas) — خلفية متحركة: تدرج ليلي + 64 نجمة + حلقة ذهبية/بنفسجية دوارة + 12 نقطة مدارية تتوسّع مع الانتقال.؛ «IntroTitleText» (Text) — عنوان التطبيق 34sp ذهبي بتباعد 7sp وتأثير ظهور خلال 1.4 ثانية.؛ «IntroTaglineText» (Text) — الشعار «بُعدك السحري يبدأ من هنا» بخط bodyLarge أبيض شفاف..",
    "اختبار الترابط: اضغط «IntroProgressIndicator» يجب أن يفتح OnboardingScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S006",
   "n": 6,
   "name": "ToolsTab",
   "kind": "tab",
   "device": "mobile",
   "role": "تبويب «الأدوات»: بحث فوري داخل كل الكتب، وصف مختصر، إجراءات سريعة (الماء/النوم/العبادات/المكتبة)، بطاقات مجموعات (المال، الصحة، الجهاز)، ثم شبكة الكتب السحرية مقسّمة إلى أقسام (الأساسيات، اليومية، اللعب، الجهاز، المزيد) ببطاقات متدرّجة اللون. الضغط على أي كتاب يفتح حوار التحميل ثم الشاشة. — شبكة الـ32 كتاباً سحرياً مع بحث فوري وإخفاء حسب المزاج (moodHiddenRoutes). الكود: feature/home/ToolsTab.kt + Books.kt.",
   "elements": [
    {
     "name": "ToolsQuickActions",
     "type": "Row",
     "note": "أربعة أزرار سريعة للأدوات الأكثر استخداماً.",
     "goto": "WaterScreen"
    },
    {
     "name": "ToolGroupCardMoney",
     "type": "ToolGroupCard",
     "note": "مجموعة المال: المحافظ + المال المتقدّم.",
     "goto": "WalletsScreen"
    },
    {
     "name": "ToolGroupCardHealth",
     "type": "ToolGroupCard",
     "note": "مجموعة الصحة: أبعاد الحياة + التمارين.",
     "goto": "WorkoutsScreen"
    },
    {
     "name": "ToolGroupCardDevice",
     "type": "ToolGroupCard",
     "note": "مجموعة الجهاز: الاستخدام والحجب والنطاقات والإشعارات والخزنة.",
     "goto": "DeviceUsageScreen"
    },
    {
     "name": "LinkSleepScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SleepScreen.",
     "goto": "SleepScreen"
    },
    {
     "name": "LinkFaithScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FaithScreen.",
     "goto": "FaithScreen"
    },
    {
     "name": "LinkLibraryScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LibraryScreen.",
     "goto": "LibraryScreen"
    },
    {
     "name": "NavBarTasks",
     "type": "NavigationBarItem",
     "note": "تبويب «المهام» في شريط التنقل السفلي.",
     "goto": "TasksScreen"
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen"
    },
    {
     "name": "LinkJournalScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى JournalScreen.",
     "goto": "JournalScreen"
    },
    {
     "name": "LinkAdhkarScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AdhkarScreen.",
     "goto": "AdhkarScreen"
    },
    {
     "name": "LinkWatchScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى WatchScreen.",
     "goto": "WatchScreen"
    },
    {
     "name": "LinkLearnScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LearnScreen.",
     "goto": "LearnScreen"
    },
    {
     "name": "LinkLifeScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LifeScreen.",
     "goto": "LifeScreen"
    },
    {
     "name": "LinkGameScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GameScreen.",
     "goto": "GameScreen"
    },
    {
     "name": "LinkRewardsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى RewardsScreen.",
     "goto": "RewardsScreen"
    },
    {
     "name": "LinkShopScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ShopScreen.",
     "goto": "ShopScreen"
    },
    {
     "name": "LinkRaidsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى RaidsScreen.",
     "goto": "RaidsScreen"
    },
    {
     "name": "LinkProfileScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ProfileScreen.",
     "goto": "ProfileScreen"
    },
    {
     "name": "LinkSkinScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SkinScreen.",
     "goto": "SkinScreen"
    },
    {
     "name": "LinkBlockerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى BlockerScreen.",
     "goto": "BlockerScreen"
    },
    {
     "name": "LinkFirewallScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FirewallScreen.",
     "goto": "FirewallScreen"
    },
    {
     "name": "LinkDeviceNotificationsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DeviceNotificationsScreen.",
     "goto": "DeviceNotificationsScreen"
    },
    {
     "name": "LinkVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى VaultScreen.",
     "goto": "VaultScreen"
    },
    {
     "name": "LinkDeviceProScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DeviceProScreen.",
     "goto": "DeviceProScreen"
    },
    {
     "name": "LinkGitBookScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitBookScreen.",
     "goto": "GitBookScreen"
    },
    {
     "name": "LinkAccountsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AccountsScreen.",
     "goto": "AccountsScreen"
    },
    {
     "name": "LinkSiblingAppsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SiblingAppsScreen.",
     "goto": "SiblingAppsScreen"
    },
    {
     "name": "LinkForumScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ForumScreen.",
     "goto": "ForumScreen"
    },
    {
     "name": "LinkAlarmScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AlarmScreen.",
     "goto": "AlarmScreen"
    },
    {
     "name": "LinkLicenseScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LicenseScreen.",
     "goto": "LicenseScreen"
    },
    {
     "name": "LinkDevmodeScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DevmodeScreen.",
     "goto": "DevmodeScreen"
    },
    {
     "name": "LinkTestsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى TestsScreen.",
     "goto": "TestsScreen"
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen"
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab"
    },
    {
     "name": "ToolsSearchField",
     "type": "OutlinedTextField",
     "note": "بحث فوري في كل الكتب؛ زر مسح عند وجود نص.",
     "goto": ""
    },
    {
     "name": "ToolsSubtitle",
     "type": "Text",
     "note": "وصف مختصر أسفل البحث.",
     "goto": ""
    },
    {
     "name": "ToolsSectionHeader",
     "type": "V3SectionHeader",
     "note": "عنوان القسم (الأساسيات/اليومية/اللعب/الجهاز/المزيد).",
     "goto": ""
    },
    {
     "name": "MagicBookOpenDialog",
     "type": "Dialog",
     "note": "حوار «فتح الكتاب» مع تأثير الانتقال قبل التنقل.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: ToolsTab ← HomeScreen.",
    "اختبر العناصر: «ToolsQuickActions» (Row) — أربعة أزرار سريعة للأدوات الأكثر استخداماً.؛ «ToolGroupCardMoney» (ToolGroupCard) — مجموعة المال: المحافظ + المال المتقدّم.؛ «ToolGroupCardHealth» (ToolGroupCard) — مجموعة الصحة: أبعاد الحياة + التمارين.؛ «ToolGroupCardDevice» (ToolGroupCard) — مجموعة الجهاز: الاستخدام والحجب والنطاقات والإشعارات والخزنة..",
    "اختبار الترابط: اضغط «ToolsQuickActions» يجب أن يفتح WaterScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «ToolGroupCardMoney» يجب أن يفتح WalletsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «ToolGroupCardHealth» يجب أن يفتح WorkoutsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «ToolGroupCardDevice» يجب أن يفتح DeviceUsageScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S007",
   "n": 7,
   "name": "QuickAddSheet",
   "kind": "popup",
   "device": "mobile",
   "role": "لوحة سفلية (BottomSheet) تُفتح من زر + العائم في الرئيسية: مقبض سحب، عنوان «إضافة سريعة»، أربع بلاطات (مهمة، عملية مالية، كأس ماء، مذكرة) تنقل إلى الشاشة المناسبة مع فتح نموذج الإضافة، وزر إغلاق. — BottomSheet للإضافة السريعة (مهمة/عملية مالية/ماء/مذكرة) من زر + العائم. الكود: feature/home/QuickAdd.kt.",
   "elements": [
    {
     "name": "QuickAddTaskTile",
     "type": "Tile",
     "note": "ينقل إلى المهام مع فتح حوار الإضافة.",
     "goto": "TasksScreen"
    },
    {
     "name": "QuickAddMoneyTile",
     "type": "Tile",
     "note": "ينقل إلى المال مع فتح حوار العملية.",
     "goto": "MoneyScreen"
    },
    {
     "name": "QuickAddWaterTile",
     "type": "Tile",
     "note": "يزيد كأس ماء مباشرة ثم يغلق.",
     "goto": "WaterScreen"
    },
    {
     "name": "QuickAddJournalTile",
     "type": "Tile",
     "note": "ينقل إلى محرر المذكرة.",
     "goto": "JournalEditorScreen"
    },
    {
     "name": "QuickAddCloseButton",
     "type": "OutlinedButton",
     "note": "يغلق اللوحة دون إضافة.",
     "goto": "HomeScreen"
    },
    {
     "name": "QuickAddSheetPanel",
     "type": "ModalBottomSheet",
     "note": "اللوحة السفلية مع مقبض السحب والزوايا العلوية المستديرة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: QuickAddSheet ← HomeScreen.",
    "اختبر العناصر: «QuickAddTaskTile» (Tile) — ينقل إلى المهام مع فتح حوار الإضافة.؛ «QuickAddMoneyTile» (Tile) — ينقل إلى المال مع فتح حوار العملية.؛ «QuickAddWaterTile» (Tile) — يزيد كأس ماء مباشرة ثم يغلق.؛ «QuickAddJournalTile» (Tile) — ينقل إلى محرر المذكرة..",
    "اختبار الترابط: اضغط «QuickAddTaskTile» يجب أن يفتح TasksScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddMoneyTile» يجب أن يفتح MoneyScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddWaterTile» يجب أن يفتح WaterScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddJournalTile» يجب أن يفتح JournalEditorScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S008",
   "n": 8,
   "name": "TasksScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "إدارة المهام: صفّ الطاقة مع زر الاستراحة، شرائح تصفية (الكل/متأخرة/اليوم/مكررة)، قائمة مهام بعلامة إنجاز وأولوية ونقاط، حوار عند محاولة إنجاز مهمة بلا طاقة كافية، وزر إضافة مهمة عائم. تُضمَّن أيضاً داخل تبويب المهام في الرئيسية.",
   "elements": [
    {
     "name": "TasksAddFab",
     "type": "FloatingActionButton",
     "note": "يفتح حوار إضافة مهمة (عنوان، أولوية، تاريخ، تكرار).",
     "goto": "TasksScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen"
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen"
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab"
    },
    {
     "name": "TasksEnergyBar",
     "type": "Row",
     "note": "الطاقة الحالية وزر الاستراحة.",
     "goto": ""
    },
    {
     "name": "TasksFilterChips",
     "type": "V3Chip",
     "note": "تصفية المهام حسب الحالة والتاريخ.",
     "goto": ""
    },
    {
     "name": "TasksList",
     "type": "V3CheckRow",
     "note": "قائمة مهام بعلامة إنجاز ونقاط، الضغط يبدّل الإنجاز.",
     "goto": ""
    },
    {
     "name": "TasksEnergyDialog",
     "type": "AlertDialog",
     "note": "يظهر عند عدم كفاية الطاقة مع زر استراحة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: TasksScreen ← HomeScreen.",
    "اختبر العناصر: «TasksAddFab» (FloatingActionButton) — يفتح حوار إضافة مهمة (عنوان، أولوية، تاريخ، تكرار).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «NavBarToday» (NavigationBarItem) — تبويب «اليوم» في شريط التنقل السفلي.؛ «NavBarMoney» (NavigationBarItem) — تبويب «المال» في شريط التنقل السفلي..",
    "اختبار الترابط: اضغط «TasksAddFab» يجب أن يفتح TasksScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «NavBarToday» يجب أن يفتح HomeScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «NavBarMoney» يجب أن يفتح MoneyScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S009",
   "n": 9,
   "name": "MoneyScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "إدارة المال: بطاقة رصيد ببطاقة المحفظة واللون الذهبي مع الإيراد والمصروف، شرائح فترة (اليوم/الأسبوع/الشهر) وزر المحافظ، قائمة العمليات (مصروف/دخل بلون ورمز الفئة)، ومخططات توزيع المصروف حسب الفئة. زر + يفتح إضافة عملية.",
   "elements": [
    {
     "name": "MoneyWalletsButton",
     "type": "V3Chip",
     "note": "يفتح إدارة المحافظ.",
     "goto": "WalletsScreen"
    },
    {
     "name": "MoneyAddFab",
     "type": "FloatingActionButton",
     "note": "يفتح حوار إضافة عملية (مبلغ، عملة، فئة، ملاحظة).",
     "goto": "MoneyScreen"
    },
    {
     "name": "MoneyMoreButton",
     "type": "IconButton",
     "note": "ينقل إلى المال المتقدّم.",
     "goto": "MoneyProScreen"
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen"
    },
    {
     "name": "NavBarTasks",
     "type": "NavigationBarItem",
     "note": "تبويب «المهام» في شريط التنقل السفلي.",
     "goto": "TasksScreen"
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab"
    },
    {
     "name": "MoneyBalanceCard",
     "type": "Card",
     "note": "الرصيد والإيراد والمصروف للفترة.",
     "goto": ""
    },
    {
     "name": "MoneyPeriodChips",
     "type": "V3Chip",
     "note": "اليوم/الأسبوع/الشهر.",
     "goto": ""
    },
    {
     "name": "MoneyLedgerList",
     "type": "V3Row",
     "note": "قائمة العمليات؛ الضغط يفتح التعديل.",
     "goto": ""
    },
    {
     "name": "MoneyCategoryChart",
     "type": "Row",
     "note": "نسب المصروف حسب الفئة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: MoneyScreen ← HomeScreen.",
    "اختبر العناصر: «MoneyWalletsButton» (V3Chip) — يفتح إدارة المحافظ.؛ «MoneyAddFab» (FloatingActionButton) — يفتح حوار إضافة عملية (مبلغ، عملة، فئة، ملاحظة).؛ «MoneyMoreButton» (IconButton) — ينقل إلى المال المتقدّم.؛ «NavBarToday» (NavigationBarItem) — تبويب «اليوم» في شريط التنقل السفلي..",
    "اختبار الترابط: اضغط «MoneyWalletsButton» يجب أن يفتح WalletsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «MoneyAddFab» يجب أن يفتح MoneyScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «MoneyMoreButton» يجب أن يفتح MoneyProScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «NavBarToday» يجب أن يفتح HomeScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S010",
   "n": 10,
   "name": "WaterScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "تتبّع شرب الماء: حلقة تقدّم 180dp تعرض الكؤوس/الهدف، زرّان لإضافة أو إزالة كأس (الإزالة معطّلة عند 0)، نص الهدف، تنبيه عند بلوغ الهدف، ومخطط أعمدة لسبعة أيام مع عدد الكؤوس وأحرف الأيام.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "WaterProgressRing",
     "type": "CircularProgressIndicator",
     "note": "نسبة كؤوس اليوم من الهدف.",
     "goto": ""
    },
    {
     "name": "WaterCountText",
     "type": "Text",
     "note": "«3 / 8» بخط headlineLarge.",
     "goto": ""
    },
    {
     "name": "WaterGoalText",
     "type": "Text",
     "note": "«هدفك اليومي: 8 أكواب».",
     "goto": ""
    },
    {
     "name": "WaterRemoveButton",
     "type": "OutlinedButton",
     "note": "ينقص كأساً، معطّل عند الصفر.",
     "goto": ""
    },
    {
     "name": "WaterAddButton",
     "type": "Button",
     "note": "يزيد كأساً بحد أقصى 100.",
     "goto": ""
    },
    {
     "name": "WaterWeekChart",
     "type": "Row",
     "note": "أعمدة 7 أيام بارتفاع نسبي وأحرف الأيام.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: WaterScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «WaterProgressRing» (CircularProgressIndicator) — نسبة كؤوس اليوم من الهدف.؛ «WaterCountText» (Text) — «3 / 8» بخط headlineLarge.؛ «WaterGoalText» (Text) — «هدفك اليومي: 8 أكواب»..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S011",
   "n": 11,
   "name": "SettingsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة الإعدادات: المظهر (اتباع النظام/داكن/الأصوات)، الحركة (3 شرائح)، الألوان (4 دوائر للسِكن)، الإعدادات (الملف الشخصي، المظهر، الترخيص، الحقوق، القفل، الاختبارات، إعادة المقدمة)، الأدوات (الأجهزة، التطبيقات، الظهور، الوسائط، الملفات، التشخيص)، مزامنة السحابة، وبطاقة معلومات المطوّر. تُستخدم V3Row وV3Group وV3SwitchRow.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "SettingsProfileRow",
     "type": "V3Row",
     "note": "يفتح تعديل الملف الشخصي.",
     "goto": "ProfileScreen"
    },
    {
     "name": "SettingsSkinRow",
     "type": "V3Row",
     "note": "يفتح شاشة السِكن.",
     "goto": "SkinScreen"
    },
    {
     "name": "SettingsLicenseRow",
     "type": "V3Row",
     "note": "يفتح شاشة الترخيص.",
     "goto": "LicenseScreen"
    },
    {
     "name": "SettingsRightsRow",
     "type": "V3Row",
     "note": "يفتح صفحة الحقوق.",
     "goto": "RightsScreen"
    },
    {
     "name": "SettingsAppLockRow",
     "type": "V3Row",
     "note": "يفتح إعدادات قفل التطبيق.",
     "goto": "AppLockSettingsScreen"
    },
    {
     "name": "SettingsTestsRow",
     "type": "V3Row",
     "note": "يفتح شاشة الاختبارات.",
     "goto": "TestsScreen"
    },
    {
     "name": "SettingsReplayIntroRow",
     "type": "V3Row",
     "note": "يعيد تشغيل شاشة الافتتاح.",
     "goto": "IntroScreen"
    },
    {
     "name": "SettingsToolsGroup",
     "type": "V3Group",
     "note": "صفوف أدوات الجهاز والملفات والتشخيص.",
     "goto": "DevicesScreen"
    },
    {
     "name": "LinkContactsScreen",
     "type": "Button",
     "note": "مدخل إلى جهات الاتصال.",
     "goto": "ContactsScreen"
    },
    {
     "name": "LinkDevmodeScreen",
     "type": "Button",
     "note": "مدخل إلى وضع المطور.",
     "goto": "DevmodeScreen"
    },
    {
     "name": "LinkAppsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AppsScreen.",
     "goto": "AppsScreen"
    },
    {
     "name": "LinkVisibilityScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى VisibilityScreen.",
     "goto": "VisibilityScreen"
    },
    {
     "name": "LinkMediaVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى MediaVaultScreen.",
     "goto": "MediaVaultScreen"
    },
    {
     "name": "LinkFileManagerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FileManagerScreen.",
     "goto": "FileManagerScreen"
    },
    {
     "name": "LinkDiagnosticsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DiagnosticsScreen.",
     "goto": "DiagnosticsScreen"
    },
    {
     "name": "ThemeSystemSwitch",
     "type": "V3SwitchRow",
     "note": "اتباع نمط النظام؛ يتحكم بمفتاح الداكن.",
     "goto": ""
    },
    {
     "name": "DarkThemeSwitch",
     "type": "V3SwitchRow",
     "note": "الوضع الداكن، معطّل عند اتباع النظام.",
     "goto": ""
    },
    {
     "name": "SoundSwitch",
     "type": "V3SwitchRow",
     "note": "تشغيل/إيقاف أصوات اللمس (SoundFx).",
     "goto": ""
    },
    {
     "name": "MotionChips",
     "type": "V3Chip",
     "note": "ثلاث شرائح: كاملة/خفيفة/بدون.",
     "goto": ""
    },
    {
     "name": "AccentSwatches",
     "type": "V3ColorSwatch",
     "note": "أربع دوائر: بنفسجي، ذهبي، أخضر مزرق، وردي.",
     "goto": ""
    },
    {
     "name": "SettingsCloudSyncGroup",
     "type": "V3Group",
     "note": "مفتاح المزامنة التلقائية (مدفوع).",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «SettingsProfileRow» (V3Row) — يفتح تعديل الملف الشخصي.؛ «SettingsSkinRow» (V3Row) — يفتح شاشة السِكن.؛ «SettingsLicenseRow» (V3Row) — يفتح شاشة الترخيص..",
    "اختبار الترابط: اضغط «SettingsProfileRow» يجب أن يفتح ProfileScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SettingsSkinRow» يجب أن يفتح SkinScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SettingsLicenseRow» يجب أن يفتح LicenseScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SettingsRightsRow» يجب أن يفتح RightsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S012",
   "n": 12,
   "name": "AccountScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة الحساب: بطاقة الهوية (حرف/صورة، الاسم، البريد، الرتبة)، ثلاث بلاطات إحصائية (النقاط، العملات، سلسلة الأيام)، مجموعة صفوف (الملف الشخصي، الإعدادات، الحسابات، تطبيقات أخرى)، وزر تسجيل الخروج الذي ينقل إلى شاشة الدخول.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "AccountProfileRow",
     "type": "V3Row",
     "note": "تعديل الملف الشخصي.",
     "goto": "ProfileScreen"
    },
    {
     "name": "AccountSettingsRow",
     "type": "V3Row",
     "note": "فتح الإعدادات.",
     "goto": "SettingsScreen"
    },
    {
     "name": "AccountAccountsRow",
     "type": "V3Row",
     "note": "إدارة حسابات التطبيق والجلسات.",
     "goto": "AccountsScreen"
    },
    {
     "name": "AccountOtherAppsRow",
     "type": "V3Row",
     "note": "معلومات تطبيقات العائلة.",
     "goto": "AppsScreen"
    },
    {
     "name": "AccountLogoutButton",
     "type": "OutlinedButton",
     "note": "ينقل إلى AuthGateScreen.",
     "goto": "AuthGateScreen"
    },
    {
     "name": "AccountHeaderCard",
     "type": "Card",
     "note": "هوية المستخدم والرتبة.",
     "goto": ""
    },
    {
     "name": "AccountStatsRow",
     "type": "StatTile",
     "note": "النقاط/العملات/سلسلة الأيام.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AccountScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «AccountProfileRow» (V3Row) — تعديل الملف الشخصي.؛ «AccountSettingsRow» (V3Row) — فتح الإعدادات.؛ «AccountAccountsRow» (V3Row) — إدارة حسابات التطبيق والجلسات..",
    "اختبار الترابط: اضغط «AccountProfileRow» يجب أن يفتح ProfileScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «AccountSettingsRow» يجب أن يفتح SettingsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «AccountAccountsRow» يجب أن يفتح AccountsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «AccountOtherAppsRow» يجب أن يفتح AppsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S013",
   "n": 13,
   "name": "StatsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الإحصاءات — نسب الإنجاز والاتجاهات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "StatsList",
     "type": "V3Row",
     "note": "قائمة عناصر الإحصاءات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: StatsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «StatsList» (V3Row) — قائمة عناصر الإحصاءات..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S014",
   "n": 14,
   "name": "PathScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "مسار الترقّي — رتبة الحكيم وطريقها التالية.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "PathActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في مسار الترقّي.",
     "goto": "RewardsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "PathList",
     "type": "V3Row",
     "note": "قائمة عناصر مسار الترقّي.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PathScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «PathActionFab» (FloatingActionButton) — إجراء الإضافة في مسار الترقّي.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «PathList» (V3Row) — قائمة عناصر مسار الترقّي..",
    "اختبار الترابط: اضغط «PathActionFab» يجب أن يفتح RewardsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S015",
   "n": 15,
   "name": "VaultScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الخزنة: قفل بكلمة مرور أو بصمة، عناصر محفوظة (كلمات مرور وملاحظات آمنة) مشفّرة على الجهاز، إنشاء/تعديل/حذف عنصر، وتنبيه أن كل شيء محلي. — خزنة مشفرة AES-GCM عبر AndroidKeyStore (VaultCrypto) مع قفل بصمة/رمز. الكود: feature/vault + core/security.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "VaultUnlockField",
     "type": "TextField",
     "note": "كلمة مرور الخزنة أو بصمة.",
     "goto": ""
    },
    {
     "name": "VaultUnlockButton",
     "type": "Button",
     "note": "فتح الخزنة بعد التحقق.",
     "goto": ""
    },
    {
     "name": "VaultCategoryList",
     "type": "V3Row",
     "note": "تصنيفات العناصر المحفوظة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: VaultScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «VaultUnlockField» (TextField) — كلمة مرور الخزنة أو بصمة.؛ «VaultUnlockButton» (Button) — فتح الخزنة بعد التحقق.؛ «VaultCategoryList» (V3Row) — تصنيفات العناصر المحفوظة..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S016",
   "n": 16,
   "name": "JournalScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المذكرات — دوّن يومك وتابع مزاجك.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "JournalActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المذكرات.",
     "goto": "JournalEditorScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "JournalList",
     "type": "V3Row",
     "note": "قائمة عناصر المذكرات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: JournalScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «JournalActionFab» (FloatingActionButton) — إجراء الإضافة في المذكرات.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «JournalList» (V3Row) — قائمة عناصر المذكرات..",
    "اختبار الترابط: اضغط «JournalActionFab» يجب أن يفتح JournalEditorScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S017",
   "n": 17,
   "name": "WorkoutsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التمارين — برامج تمارين حسب المستوى.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "WorkoutsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التمارين.",
     "goto": "WorkoutExerciseScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "WorkoutsList",
     "type": "V3Row",
     "note": "قائمة عناصر التمارين.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: WorkoutsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «WorkoutsActionFab» (FloatingActionButton) — إجراء الإضافة في التمارين.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «WorkoutsList» (V3Row) — قائمة عناصر التمارين..",
    "اختبار الترابط: اضغط «WorkoutsActionFab» يجب أن يفتح WorkoutExerciseScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S018",
   "n": 18,
   "name": "FaithScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "العبادات — متابعة الصلوات والأذكار.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "FaithActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في العبادات.",
     "goto": "AdhkarScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "FaithList",
     "type": "V3Row",
     "note": "قائمة عناصر العبادات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: FaithScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «FaithActionFab» (FloatingActionButton) — إجراء الإضافة في العبادات.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «FaithList» (V3Row) — قائمة عناصر العبادات..",
    "اختبار الترابط: اضغط «FaithActionFab» يجب أن يفتح AdhkarScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S019",
   "n": 19,
   "name": "SleepScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "النوم — تتبّع ساعات نومك وجودته.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "SleepActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في النوم.",
     "goto": "SleepScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "SleepList",
     "type": "V3Row",
     "note": "قائمة عناصر النوم.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: SleepScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «SleepActionFab» (FloatingActionButton) — إجراء الإضافة في النوم.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «SleepList» (V3Row) — قائمة عناصر النوم..",
    "اختبار الترابط: اضغط «SleepActionFab» يجب أن يفتح SleepScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S020",
   "n": 20,
   "name": "TasksProScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المهام المتقدّمة: كل المهام مع بحث وتصفية، إحصاءات إنجاز، تصنيفات، أرشفة وإعادة تعيين، وأدوات للمهام المتكررة والمسودّات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "TasksProAddFab",
     "type": "FloatingActionButton",
     "note": "نموذج إضافة متقدّم.",
     "goto": "TasksProScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "TasksProCategoryList",
     "type": "V3Row",
     "note": "تصنيفات المهام مع عدّاداتها.",
     "goto": ""
    }
   ],
   "testGuide": [
    "هذه الواجهة غير موصولة في خريطة التنقل الحالية — تحقق أولاً من سبب عدم إمكانية الوصول إليها (انظر ملاحظات الفحص).",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «TasksProAddFab» (FloatingActionButton) — نموذج إضافة متقدّم.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «TasksProCategoryList» (V3Row) — تصنيفات المهام مع عدّاداتها..",
    "اختبار الترابط: اضغط «TasksProAddFab» يجب أن يفتح TasksProScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S021",
   "n": 21,
   "name": "MoneyProScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المال المتقدّم: فلاتر زمنية، فئات مخصّصة، ميزانيات شهرية بأشرطة استهلاك، مدخرات وأهداف، والتزامات وأقساط، وتصدير CSV.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "MoneyProAddFab",
     "type": "FloatingActionButton",
     "note": "إضافة بند مالي متقدّم.",
     "goto": "MoneyProScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "MoneyProBudgetsRow",
     "type": "V3Row",
     "note": "الميزانيات الحالية واستهلاكها.",
     "goto": ""
    },
    {
     "name": "MoneyProSavingsRow",
     "type": "V3Row",
     "note": "أهداف الادخار.",
     "goto": ""
    },
    {
     "name": "MoneyProObligationsRow",
     "type": "V3Row",
     "note": "الأقساط والالتزامات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: MoneyProScreen ← MoneyScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «MoneyProAddFab» (FloatingActionButton) — إضافة بند مالي متقدّم.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «MoneyProBudgetsRow» (V3Row) — الميزانيات الحالية واستهلاكها..",
    "اختبار الترابط: اضغط «MoneyProAddFab» يجب أن يفتح MoneyProScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S022",
   "n": 22,
   "name": "WalletsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "إدارة المحافظ متعددة العملات: بطاقة لكل محفظة بالنوع والعملة والرصيد وأزرار الإيداع والسحب، وزر إضافة محفظة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "WalletCard",
     "type": "Card",
     "note": "محفظة بعملة ورصيد وأزرار إيداع/سحب.",
     "goto": ""
    },
    {
     "name": "WalletDepositButton",
     "type": "OutlinedButton",
     "note": "فتح حوار مبلغ الإيداع.",
     "goto": ""
    },
    {
     "name": "WalletWithdrawButton",
     "type": "OutlinedButton",
     "note": "فتح حوار مبلغ السحب.",
     "goto": ""
    },
    {
     "name": "WalletAddButton",
     "type": "Button",
     "note": "إضافة محفظة بعملة جديدة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: WalletsScreen ← MoneyScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «WalletCard» (Card) — محفظة بعملة ورصيد وأزرار إيداع/سحب.؛ «WalletDepositButton» (OutlinedButton) — فتح حوار مبلغ الإيداع.؛ «WalletWithdrawButton» (OutlinedButton) — فتح حوار مبلغ السحب..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S023",
   "n": 23,
   "name": "DeviceUsageScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "استخدام الجهاز — نظرة يومية على استخدام الشاشة والبيانات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DeviceUsageList",
     "type": "V3Row",
     "note": "قائمة عناصر استخدام الجهاز.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DeviceUsageScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «DeviceUsageList» (V3Row) — قائمة عناصر استخدام الجهاز..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S024",
   "n": 24,
   "name": "BlockerScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "حاجب التطبيقات — حدود وجدولة تطبيقات معيّنة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "BlockerList",
     "type": "V3Row",
     "note": "قائمة عناصر حاجب التطبيقات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: BlockerScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «BlockerList» (V3Row) — قائمة عناصر حاجب التطبيقات..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S025",
   "n": 25,
   "name": "FirewallScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "النطاقات — تحكّم في النطاقات المسموحة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "FirewallActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في النطاقات.",
     "goto": "FirewallScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "FirewallList",
     "type": "V3Row",
     "note": "قائمة عناصر النطاقات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: FirewallScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «FirewallActionFab» (FloatingActionButton) — إجراء الإضافة في النطاقات.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «FirewallList» (V3Row) — قائمة عناصر النطاقات..",
    "اختبار الترابط: اضغط «FirewallActionFab» يجب أن يفتح FirewallScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S026",
   "n": 26,
   "name": "DeviceNotificationsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "إشعارات الجهاز — ملخص الاستخدام وسجلّ الإشعارات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LinkNotiflogScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى NotiflogScreen.",
     "goto": "NotiflogScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DeviceNotificationsList",
     "type": "V3Row",
     "note": "قائمة عناصر إشعارات الجهاز.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DeviceNotificationsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LinkNotiflogScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى NotiflogScreen.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «DeviceNotificationsList» (V3Row) — قائمة عناصر إشعارات الجهاز..",
    "اختبار الترابط: اضغط «LinkNotiflogScreen» يجب أن يفتح NotiflogScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S027",
   "n": 27,
   "name": "ProfileScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الملف الشخصي: أفاتار، الاسم والعمر، الهدف والفريق، مجموعة صفوف الطاقة والمستوى والنقاط، وزر تعديل الملف الذي يعيد استخدام نموذج التسجيل.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "ProfileEditButton",
     "type": "Button",
     "note": "فتح نموذج تعديل البيانات.",
     "goto": "RegisterScreen"
    },
    {
     "name": "LinkStatsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى StatsScreen.",
     "goto": "StatsScreen"
    },
    {
     "name": "LinkPathScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى PathScreen.",
     "goto": "PathScreen"
    },
    {
     "name": "ProfileHeaderCard",
     "type": "Card",
     "note": "الهوية والهدف.",
     "goto": ""
    },
    {
     "name": "ProfileStatsGroup",
     "type": "V3Group",
     "note": "الطاقة/المستوى/النقاط.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: ProfileScreen ← AccountScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «ProfileEditButton» (Button) — فتح نموذج تعديل البيانات.؛ «LinkStatsScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى StatsScreen.؛ «LinkPathScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى PathScreen..",
    "اختبار الترابط: اضغط «ProfileEditButton» يجب أن يفتح RegisterScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «LinkStatsScreen» يجب أن يفتح StatsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «LinkPathScreen» يجب أن يفتح PathScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S028",
   "n": 28,
   "name": "SkinScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "تخصيص المظهر: اختيار الأفاتار من شبكة، واختيار اللون الأساسي (سِكن) من أربعة ألوان (بنفسجي/ذهبي/أخضر مزرق/وردي)، مع وصف مختصر. التغيير يُطبَّق فوراً على السمة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "SkinAvatarGrid",
     "type": "Row",
     "note": "اختيار رمز المستخدم.",
     "goto": ""
    },
    {
     "name": "SkinAccentSwatches",
     "type": "V3ColorSwatch",
     "note": "أربعة ألوان أساسية.",
     "goto": ""
    },
    {
     "name": "SkinDescriptionText",
     "type": "Text",
     "note": "شرح تأثير المظهر.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: SkinScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «SkinAvatarGrid» (Row) — اختيار رمز المستخدم.؛ «SkinAccentSwatches» (V3ColorSwatch) — أربعة ألوان أساسية.؛ «SkinDescriptionText» (Text) — شرح تأثير المظهر..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S029",
   "n": 29,
   "name": "AppLockSettingsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "قفل التطبيق — احمِ تطبيقك برمز.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "AppLockSettingsList",
     "type": "V3Row",
     "note": "قائمة عناصر قفل التطبيق.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AppLockSettingsScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «AppLockSettingsList» (V3Row) — قائمة عناصر قفل التطبيق..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S030",
   "n": 30,
   "name": "JournalEditorScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "محرر المذكرة: عنوان ونص، اختيار المزاج من أربع حالات، اختيار الخلفية، وأزرار حفظ/إلغاء. الحفظ يعود إلى قائمة المذكرات ويُحدّث تحليل المزاج.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "JournalSaveButton",
     "type": "Button",
     "note": "حفظ والعودة للقائمة.",
     "goto": "JournalScreen"
    },
    {
     "name": "JournalTitleField",
     "type": "OutlinedTextField",
     "note": "عنوان المذكرة.",
     "goto": ""
    },
    {
     "name": "JournalBodyField",
     "type": "OutlinedTextField",
     "note": "نص المذكرة متعدد الأسطر.",
     "goto": ""
    },
    {
     "name": "JournalMoodRow",
     "type": "FilterChip",
     "note": "اختيار المزاج.",
     "goto": ""
    },
    {
     "name": "JournalBackgroundField",
     "type": "TextField",
     "note": "خلفية المذكرة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: JournalEditorScreen ← QuickAddSheet ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «JournalSaveButton» (Button) — حفظ والعودة للقائمة.؛ «JournalTitleField» (OutlinedTextField) — عنوان المذكرة.؛ «JournalBodyField» (OutlinedTextField) — نص المذكرة متعدد الأسطر..",
    "اختبار الترابط: اضغط «JournalSaveButton» يجب أن يفتح JournalScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S031",
   "n": 31,
   "name": "GameScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "اللعبة — حملات يومية وتحديات ونقاط خبرة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "GameActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في اللعبة.",
     "goto": "GameScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "GameList",
     "type": "V3Row",
     "note": "قائمة عناصر اللعبة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GameScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «GameActionFab» (FloatingActionButton) — إجراء الإضافة في اللعبة.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «GameList» (V3Row) — قائمة عناصر اللعبة..",
    "اختبار الترابط: اضغط «GameActionFab» يجب أن يفتح GameScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S032",
   "n": 32,
   "name": "RewardsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المكافآت — استبدل نقاطك بمكافآت.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "RewardsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المكافآت.",
     "goto": "ShopScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "RewardsList",
     "type": "V3Row",
     "note": "قائمة عناصر المكافآت.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: RewardsScreen ← PathScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «RewardsActionFab» (FloatingActionButton) — إجراء الإضافة في المكافآت.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «RewardsList» (V3Row) — قائمة عناصر المكافآت..",
    "اختبار الترابط: اضغط «RewardsActionFab» يجب أن يفتح ShopScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S033",
   "n": 33,
   "name": "ShopScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المتجر — اشترِ سمات ومكافآت.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "ShopActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المتجر.",
     "goto": "RewardsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "ShopList",
     "type": "V3Row",
     "note": "قائمة عناصر المتجر.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: ShopScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «ShopActionFab» (FloatingActionButton) — إجراء الإضافة في المتجر.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «ShopList» (V3Row) — قائمة عناصر المتجر..",
    "اختبار الترابط: اضغط «ShopActionFab» يجب أن يفتح RewardsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S034",
   "n": 34,
   "name": "RaidsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الغزوات — انضم إلى تحديات جماعية.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "RaidsList",
     "type": "V3Row",
     "note": "قائمة عناصر الغزوات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: RaidsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «RaidsList» (V3Row) — قائمة عناصر الغزوات..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S035",
   "n": 35,
   "name": "LearnScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التعلّم — خطط تعليمية وحزمة دروس.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LearnActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التعلّم.",
     "goto": "LearnScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "LearnList",
     "type": "V3Row",
     "note": "قائمة عناصر التعلّم.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: LearnScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LearnActionFab» (FloatingActionButton) — إجراء الإضافة في التعلّم.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «LearnList» (V3Row) — قائمة عناصر التعلّم..",
    "اختبار الترابط: اضغط «LearnActionFab» يجب أن يفتح LearnScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S036",
   "n": 36,
   "name": "LibraryScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المكتبة — كتبك وخططك التعليمية.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LibraryActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المكتبة.",
     "goto": "LearnScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "LibraryList",
     "type": "V3Row",
     "note": "قائمة عناصر المكتبة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: LibraryScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LibraryActionFab» (FloatingActionButton) — إجراء الإضافة في المكتبة.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «LibraryList» (V3Row) — قائمة عناصر المكتبة..",
    "اختبار الترابط: اضغط «LibraryActionFab» يجب أن يفتح LearnScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S037",
   "n": 37,
   "name": "AdhkarScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الأذكار — أذكار الصباح والمساء.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "AdhkarList",
     "type": "V3Row",
     "note": "قائمة عناصر الأذكار.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AdhkarScreen ← FaithScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «AdhkarList» (V3Row) — قائمة عناصر الأذكار..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S038",
   "n": 38,
   "name": "AlarmScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المنبّه — منبّهات ذكية مرتبطة بمهامك.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "AlarmActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المنبّه.",
     "goto": "AlarmScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "AlarmList",
     "type": "V3Row",
     "note": "قائمة عناصر المنبّه.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AlarmScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «AlarmActionFab» (FloatingActionButton) — إجراء الإضافة في المنبّه.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «AlarmList» (V3Row) — قائمة عناصر المنبّه..",
    "اختبار الترابط: اضغط «AlarmActionFab» يجب أن يفتح AlarmScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S039",
   "n": 39,
   "name": "WatchScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "مراقبة الشاشة — تابع وقتك على الشاشة يومياً.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "WatchList",
     "type": "V3Row",
     "note": "قائمة عناصر مراقبة الشاشة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: WatchScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «WatchList» (V3Row) — قائمة عناصر مراقبة الشاشة..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S040",
   "n": 40,
   "name": "DeviceProScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "أدوات الجهاز — كل أدوات النظام في مكان واحد.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LinkCleanerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى CleanerScreen.",
     "goto": "CleanerScreen"
    },
    {
     "name": "LinkFileManagerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FileManagerScreen.",
     "goto": "FileManagerScreen"
    },
    {
     "name": "LinkMediaVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى MediaVaultScreen.",
     "goto": "MediaVaultScreen"
    },
    {
     "name": "LinkDiagnosticsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DiagnosticsScreen.",
     "goto": "DiagnosticsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DeviceProList",
     "type": "V3Row",
     "note": "قائمة عناصر أدوات الجهاز.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DeviceProScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LinkCleanerScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى CleanerScreen.؛ «LinkFileManagerScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى FileManagerScreen.؛ «LinkMediaVaultScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى MediaVaultScreen..",
    "اختبار الترابط: اضغط «LinkCleanerScreen» يجب أن يفتح CleanerScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «LinkFileManagerScreen» يجب أن يفتح FileManagerScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «LinkMediaVaultScreen» يجب أن يفتح MediaVaultScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «LinkDiagnosticsScreen» يجب أن يفتح DiagnosticsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S041",
   "n": 41,
   "name": "CleanerScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التنظيف — حرّر مساحة بأمان.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "CleanerActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التنظيف.",
     "goto": "CleanerScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "CleanerList",
     "type": "V3Row",
     "note": "قائمة عناصر التنظيف.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: CleanerScreen ← DeviceProScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «CleanerActionFab» (FloatingActionButton) — إجراء الإضافة في التنظيف.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «CleanerList» (V3Row) — قائمة عناصر التنظيف..",
    "اختبار الترابط: اضغط «CleanerActionFab» يجب أن يفتح CleanerScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S042",
   "n": 42,
   "name": "ContactsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "جهات الاتصال — اربط جهات اتصالك بحسابك.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "ContactsList",
     "type": "V3Row",
     "note": "قائمة عناصر جهات الاتصال.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: ContactsScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «ContactsList» (V3Row) — قائمة عناصر جهات الاتصال..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S043",
   "n": 43,
   "name": "AccountsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الحسابات — أدر حساباتك على هذا الجهاز.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LinkAuthGateScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AuthGateScreen.",
     "goto": "AuthGateScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "AccountsList",
     "type": "V3Row",
     "note": "قائمة عناصر الحسابات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AccountsScreen ← AccountScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LinkAuthGateScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى AuthGateScreen.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «AccountsList» (V3Row) — قائمة عناصر الحسابات..",
    "اختبار الترابط: اضغط «LinkAuthGateScreen» يجب أن يفتح AuthGateScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S044",
   "n": 44,
   "name": "DevicesScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الأجهزة — أجهزتك النشطة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DevicesList",
     "type": "V3Row",
     "note": "قائمة عناصر الأجهزة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DevicesScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «DevicesList» (V3Row) — قائمة عناصر الأجهزة..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S045",
   "n": 45,
   "name": "DiagnosticsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التشخيص — فحص النظام وإصلاحات آمنة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "DiagnosticsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التشخيص.",
     "goto": "DiagnosticsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DiagnosticsList",
     "type": "V3Row",
     "note": "قائمة عناصر التشخيص.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DiagnosticsScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «DiagnosticsActionFab» (FloatingActionButton) — إجراء الإضافة في التشخيص.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «DiagnosticsList» (V3Row) — قائمة عناصر التشخيص..",
    "اختبار الترابط: اضغط «DiagnosticsActionFab» يجب أن يفتح DiagnosticsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S046",
   "n": 46,
   "name": "TestsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الاختبارات — تحقّق سريع من سلامة المميزات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "TestsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الاختبارات.",
     "goto": "TestsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "TestsList",
     "type": "V3Row",
     "note": "قائمة عناصر الاختبارات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: TestsScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «TestsActionFab» (FloatingActionButton) — إجراء الإضافة في الاختبارات.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «TestsList» (V3Row) — قائمة عناصر الاختبارات..",
    "اختبار الترابط: اضغط «TestsActionFab» يجب أن يفتح TestsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S047",
   "n": 47,
   "name": "LicenseScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الترخيص — فعّل ميزات النسخة الكاملة.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LicenseActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الترخيص.",
     "goto": "LicenseScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "LicenseList",
     "type": "V3Row",
     "note": "قائمة عناصر الترخيص.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: LicenseScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LicenseActionFab» (FloatingActionButton) — إجراء الإضافة في الترخيص.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «LicenseList» (V3Row) — قائمة عناصر الترخيص..",
    "اختبار الترابط: اضغط «LicenseActionFab» يجب أن يفتح LicenseScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S048",
   "n": 48,
   "name": "RightsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الحقوق — خصوصيتك وحقوقك في التطبيق.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "RightsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الحقوق.",
     "goto": "HomeScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "RightsList",
     "type": "V3Row",
     "note": "قائمة عناصر الحقوق.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: RightsScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «RightsActionFab» (FloatingActionButton) — إجراء الإضافة في الحقوق.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «RightsList» (V3Row) — قائمة عناصر الحقوق..",
    "اختبار الترابط: اضغط «RightsActionFab» يجب أن يفتح HomeScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S049",
   "n": 49,
   "name": "DevmodeScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "وضع المطور — أدوات تشخيص متقدّمة للمطوّر.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LinkTestsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى TestsScreen.",
     "goto": "TestsScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "DevmodeList",
     "type": "V3Row",
     "note": "قائمة عناصر وضع المطور.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: DevmodeScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LinkTestsScreen» (Button) — زر/رابط داخل الشاشة ينقل إلى TestsScreen.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «DevmodeList» (V3Row) — قائمة عناصر وضع المطور..",
    "اختبار الترابط: اضغط «LinkTestsScreen» يجب أن يفتح TestsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S050",
   "n": 50,
   "name": "UpdaterScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التحديث — احصل على أحدث إصدار.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "UpdaterActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التحديث.",
     "goto": "UpdaterScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "UpdaterList",
     "type": "V3Row",
     "note": "قائمة عناصر التحديث.",
     "goto": ""
    }
   ],
   "testGuide": [
    "هذه الواجهة غير موصولة في خريطة التنقل الحالية — تحقق أولاً من سبب عدم إمكانية الوصول إليها (انظر ملاحظات الفحص).",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «UpdaterActionFab» (FloatingActionButton) — إجراء الإضافة في التحديث.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «UpdaterList» (V3Row) — قائمة عناصر التحديث..",
    "اختبار الترابط: اضغط «UpdaterActionFab» يجب أن يفتح UpdaterScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S051",
   "n": 51,
   "name": "VisibilityScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الظهور — اختَر ما تشاركه.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "VisibilityList",
     "type": "V3Row",
     "note": "قائمة عناصر الظهور.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: VisibilityScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «VisibilityList» (V3Row) — قائمة عناصر الظهور..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S052",
   "n": 52,
   "name": "AppsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "التطبيقات — أدر تطبيقات جهازك.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "AppsList",
     "type": "V3Row",
     "note": "قائمة عناصر التطبيقات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: AppsScreen ← AccountScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «AppsList» (V3Row) — قائمة عناصر التطبيقات..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S053",
   "n": 53,
   "name": "MediaVaultScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الوسائط — معرض محمي على الجهاز.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "MediaVaultActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الوسائط.",
     "goto": "MediaVaultScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "MediaVaultList",
     "type": "V3Row",
     "note": "قائمة عناصر الوسائط.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: MediaVaultScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «MediaVaultActionFab» (FloatingActionButton) — إجراء الإضافة في الوسائط.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «MediaVaultList» (V3Row) — قائمة عناصر الوسائط..",
    "اختبار الترابط: اضغط «MediaVaultActionFab» يجب أن يفتح MediaVaultScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S054",
   "n": 54,
   "name": "FileManagerScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الملفات — تصفّح ملفاتك وأدرها.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LinkPdfReaderScreen",
     "type": "Button",
     "note": "مدخل إلى قارئ PDF.",
     "goto": "PdfReaderScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "FileManagerList",
     "type": "V3Row",
     "note": "قائمة عناصر الملفات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: FileManagerScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LinkPdfReaderScreen» (Button) — مدخل إلى قارئ PDF.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «FileManagerList» (V3Row) — قائمة عناصر الملفات..",
    "اختبار الترابط: اضغط «LinkPdfReaderScreen» يجب أن يفتح PdfReaderScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S055",
   "n": 55,
   "name": "PdfReaderScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "قارئ PDF مدمج: عرض الصفحة، التنقل بين الصفحات، التكبير، وفتح الملف من مدير الملفات.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "PdfPageView",
     "type": "Box",
     "note": "عرض صفحة PDF.",
     "goto": ""
    },
    {
     "name": "PdfPageControls",
     "type": "Row",
     "note": "السابق/التالي ورقم الصفحة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PdfReaderScreen ← FileManagerScreen ← SettingsScreen ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «PdfPageView» (Box) — عرض صفحة PDF.؛ «PdfPageControls» (Row) — السابق/التالي ورقم الصفحة..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S056",
   "n": 56,
   "name": "ForumScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "المنتدى — ناقش وشارك تجاربك.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "ForumActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المنتدى.",
     "goto": "ForumScreen"
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "ForumList",
     "type": "V3Row",
     "note": "قائمة عناصر المنتدى.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: ForumScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «ForumActionFab» (FloatingActionButton) — إجراء الإضافة في المنتدى.؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «ForumList» (V3Row) — قائمة عناصر المنتدى..",
    "اختبار الترابط: اضغط «ForumActionFab» يجب أن يفتح ForumScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S057",
   "n": 57,
   "name": "SiblingAppsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "تطبيقات أخرى — تطبيقات من Y-Dimensions.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "SiblingAppsList",
     "type": "V3Row",
     "note": "قائمة عناصر تطبيقات أخرى.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: SiblingAppsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «SiblingAppsList» (V3Row) — قائمة عناصر تطبيقات أخرى..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S058",
   "n": 58,
   "name": "LifeScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "أبعاد الحياة — الصحة والتعلّم والعبادات والمكتبة في تبويب واحد.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "LifeList",
     "type": "V3Row",
     "note": "قائمة عناصر أبعاد الحياة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: LifeScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «LifeList» (V3Row) — قائمة عناصر أبعاد الحياة..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S059",
   "n": 59,
   "name": "NotiflogScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "سجلّ الإشعارات — كل ما وصلك مصنّفاً. — سجل الإشعارات المصنّف — ملاحظة فحص: المسار Routes.NOTIFLOG مسجّل في NavGraph لكن لا يوجد أي navigate() يفتحه (شاشة ميتة فعلياً).",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet"
    },
    {
     "name": "NotiflogList",
     "type": "V3Row",
     "note": "قائمة عناصر سجلّ الإشعارات.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: NotiflogScreen ← DeviceNotificationsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QuickAddFab» (FloatingActionButton) — زر + العائم يفتح لوحة الإضافة السريعة.؛ «NotiflogList» (V3Row) — قائمة عناصر سجلّ الإشعارات..",
    "اختبار الترابط: اضغط «QuickAddFab» يجب أن يفتح QuickAddSheet ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S060",
   "n": 60,
   "name": "WorkoutExerciseScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "شاشة تنفيذ التمرين: صورة/رسم الحركة الحالية، شريط تقدّم، عدّاد/تكرارات، قائمة حركات التمرين وحالتها، وزر إنهاء يعود إلى قائمة التمارين.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "WorkoutFinishButton",
     "type": "Button",
     "note": "إنهاء التمرين والعودة.",
     "goto": "WorkoutsScreen"
    },
    {
     "name": "WorkoutProgressHeader",
     "type": "Card",
     "note": "عنوان التمرين ومدّته ومستواه والحركة الحالية.",
     "goto": ""
    },
    {
     "name": "WorkoutStepsList",
     "type": "V3Row",
     "note": "حركات التمرين وحالتها.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: WorkoutExerciseScreen ← WorkoutsScreen ← ToolsTab ← HomeScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «WorkoutFinishButton» (Button) — إنهاء التمرين والعودة.؛ «WorkoutProgressHeader» (Card) — عنوان التمرين ومدّته ومستواه والحركة الحالية.؛ «WorkoutStepsList» (V3Row) — حركات التمرين وحالتها..",
    "اختبار الترابط: اضغط «WorkoutFinishButton» يجب أن يفتح WorkoutsScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S061",
   "n": 61,
   "name": "GitBookScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "الصفحة الرئيسية لكتاب Git المستقل (14 صفحة): بطاقة رأس برتقالية، بطاقة المستودع المحدد (الاسم، الفرع، آخر Commit، حالة المزامنة، عدد التغييرات)، ومجموعات صفوف: المستودعات (محلية/GitHub)، سير العمل (التغييرات، الالتزامات، الفروع، التاريخ، المزامنة)، البيانات والأدوات (النسخ، النقل، الجودة، الوسوم، الإعدادات)، وملاحظة صريحة أن محرّك Git المحلي غير مضمّن. — مركز كتاب Git المستقل (13 صفحة) مع حالة مشتركة GitBookState ودعم .rmpatch وحسابات GitHub متعددة. الكود: feature/gitbook/.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "RepoCard",
     "type": "BookCard",
     "note": "المستودع المحدد: الاسم والنوع محلي/بعيد.",
     "goto": "GitRepoDetailScreen"
    },
    {
     "name": "OverviewContent",
     "type": "BookCard",
     "note": "الفرع وآخر Commit والحالة وعدد التغييرات.",
     "goto": "GitChangesScreen"
    },
    {
     "name": "GitLocalReposRow",
     "type": "HubRow",
     "note": "ينقل إلى المستودعات المحلية.",
     "goto": "GitLocalReposScreen"
    },
    {
     "name": "GitGitHubRow",
     "type": "HubRow",
     "note": "ينقل إلى مستودعات GitHub.",
     "goto": "GitGitHubScreen"
    },
    {
     "name": "GitCommitsRow",
     "type": "HubRow",
     "note": "ينقل إلى الالتزامات.",
     "goto": "GitCommitsScreen"
    },
    {
     "name": "GitBranchesRow",
     "type": "HubRow",
     "note": "ينقل إلى الفروع.",
     "goto": "GitBranchesScreen"
    },
    {
     "name": "GitHistoryRow",
     "type": "HubRow",
     "note": "ينقل إلى التاريخ والفروقات.",
     "goto": "GitHistoryScreen"
    },
    {
     "name": "GitSyncRow",
     "type": "HubRow",
     "note": "ينقل إلى المزامنة.",
     "goto": "GitSyncScreen"
    },
    {
     "name": "GitToolsGroup",
     "type": "HubRow",
     "note": "النسخ، النقل، الجودة، الوسوم، الإعدادات.",
     "goto": "GitBackupsScreen"
    },
    {
     "name": "LinkGitMigrationScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitMigrationScreen.",
     "goto": "GitMigrationScreen"
    },
    {
     "name": "LinkGitQualityScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitQualityScreen.",
     "goto": "GitQualityScreen"
    },
    {
     "name": "LinkGitTagsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitTagsScreen.",
     "goto": "GitTagsScreen"
    },
    {
     "name": "LinkGitSettingsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitSettingsScreen.",
     "goto": "GitSettingsScreen"
    },
    {
     "name": "BookHeader",
     "type": "BookHeader",
     "note": "بطاقة رأس الكتاب البرتقالية.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «RepoCard» (BookCard) — المستودع المحدد: الاسم والنوع محلي/بعيد.؛ «OverviewContent» (BookCard) — الفرع وآخر Commit والحالة وعدد التغييرات.؛ «GitLocalReposRow» (HubRow) — ينقل إلى المستودعات المحلية..",
    "اختبار الترابط: اضغط «RepoCard» يجب أن يفتح GitRepoDetailScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «OverviewContent» يجب أن يفتح GitChangesScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «GitLocalReposRow» يجب أن يفتح GitLocalReposScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «GitGitHubRow» يجب أن يفتح GitGitHubScreen ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S062",
   "n": 62,
   "name": "GitLocalReposScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "مجلداتك المفتوحة ومجلدات أرشيف GitHub",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "LocalRepoList",
     "type": "BookCard",
     "note": "مستودعات محلية وأرشيفات مع نوعها وحالتها.",
     "goto": ""
    },
    {
     "name": "LocalOpenFolderButton",
     "type": "OutlinedButton",
     "note": "منتقي SAF ثم نسخ لقطة.",
     "goto": ""
    },
    {
     "name": "LocalCloneArchiveButton",
     "type": "OutlinedButton",
     "note": "استنساخ أرشيف GitHub للقراءة فقط.",
     "goto": ""
    },
    {
     "name": "LocalLinkRemoteButton",
     "type": "OutlinedButton",
     "note": "ربط المستودع بعنوان بعيد.",
     "goto": ""
    },
    {
     "name": "LocalRemoveButton",
     "type": "OutlinedButton",
     "note": "إزالة الرابط دون حذف الملفات.",
     "goto": ""
    },
    {
     "name": "LocalDeleteButton",
     "type": "OutlinedButton",
     "note": "حذف فعلي بعد كتابة DELETE في حوار التأكيد.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitLocalReposScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «LocalRepoList» (BookCard) — مستودعات محلية وأرشيفات مع نوعها وحالتها.؛ «LocalOpenFolderButton» (OutlinedButton) — منتقي SAF ثم نسخ لقطة.؛ «LocalCloneArchiveButton» (OutlinedButton) — استنساخ أرشيف GitHub للقراءة فقط..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S063",
   "n": 63,
   "name": "GitGitHubScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "ربط وإنشاء وإدارة المستودعات",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "GitHubAccountCard",
     "type": "BookCard",
     "note": "الحساب المرتبط ونطاقاته.",
     "goto": ""
    },
    {
     "name": "GitHubRepoList",
     "type": "BookCard",
     "note": "مستودعات الحساب مع خصوصيتها وفرعها الافتراضي.",
     "goto": ""
    },
    {
     "name": "GitHubCreateButton",
     "type": "OutlinedButton",
     "note": "إنشاء مستودع جديد.",
     "goto": ""
    },
    {
     "name": "GitHubAttachButton",
     "type": "Button",
     "note": "ربط مستودع موجود.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitGitHubScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «GitHubAccountCard» (BookCard) — الحساب المرتبط ونطاقاته.؛ «GitHubRepoList» (BookCard) — مستودعات الحساب مع خصوصيتها وفرعها الافتراضي.؛ «GitHubCreateButton» (OutlinedButton) — إنشاء مستودع جديد..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S064",
   "n": 64,
   "name": "GitChangesScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "مرحّل وغير مرحّل وجديد ومحذوف",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "ChangesFilterChips",
     "type": "BookChips",
     "note": "شرائح الحالة الست.",
     "goto": ""
    },
    {
     "name": "ChangesFileList",
     "type": "BookCard",
     "note": "ملفات التغيير بحالتها وعدد الأسطر.",
     "goto": ""
    },
    {
     "name": "ChangesDiffPreview",
     "type": "MonoBlock",
     "note": "معاينة Diff قابلة للتمرير والنسخ.",
     "goto": ""
    },
    {
     "name": "ChangesStageButton",
     "type": "OutlinedButton",
     "note": "Stage — معطّل حين لا يدعم المحرّك.",
     "goto": ""
    },
    {
     "name": "ChangesUnstageButton",
     "type": "OutlinedButton",
     "note": "Unstage — معطّل حين لا يدعم المحرّك.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitChangesScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «ChangesFilterChips» (BookChips) — شرائح الحالة الست.؛ «ChangesFileList» (BookCard) — ملفات التغيير بحالتها وعدد الأسطر.؛ «ChangesDiffPreview» (MonoBlock) — معاينة Diff قابلة للتمرير والنسخ..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S065",
   "n": 65,
   "name": "GitCommitsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "Commit لكل ملف أو مجمّع",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "CommitMessageField",
     "type": "OutlinedTextField",
     "note": "رسالة الالتزام مع اقتراح بادئة.",
     "goto": ""
    },
    {
     "name": "CommitFileSelection",
     "type": "BookCard",
     "note": "الملفات المحدّدة ومعاينتها.",
     "goto": ""
    },
    {
     "name": "CommitPerFileButton",
     "type": "OutlinedButton",
     "note": "خطة Commit لكل ملف.",
     "goto": ""
    },
    {
     "name": "CommitGroupedButton",
     "type": "Button",
     "note": "Commit مجمّع بعد التأكيد.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitCommitsScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «CommitMessageField» (OutlinedTextField) — رسالة الالتزام مع اقتراح بادئة.؛ «CommitFileSelection» (BookCard) — الملفات المحدّدة ومعاينتها.؛ «CommitPerFileButton» (OutlinedButton) — خطة Commit لكل ملف..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S066",
   "n": 66,
   "name": "GitBranchesScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "تبديل وإنشاء وحذف محمي",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "BranchList",
     "type": "BookCard",
     "note": "فروع محلية وبعيدة مع Ahead/Behind وحماية الحالي.",
     "goto": ""
    },
    {
     "name": "BranchCreateButton",
     "type": "Button",
     "note": "إنشاء فرع جديد.",
     "goto": ""
    },
    {
     "name": "BranchRenameButton",
     "type": "OutlinedButton",
     "note": "إعادة تسمية فرع بعد التأكيد.",
     "goto": ""
    },
    {
     "name": "BranchDeleteButton",
     "type": "OutlinedButton",
     "note": "حذف فرع مع منع الحالي/الافتراضي.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitBranchesScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «BranchList» (BookCard) — فروع محلية وبعيدة مع Ahead/Behind وحماية الحالي.؛ «BranchCreateButton» (Button) — إنشاء فرع جديد.؛ «BranchRenameButton» (OutlinedButton) — إعادة تسمية فرع بعد التأكيد..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S067",
   "n": 67,
   "name": "GitHistoryScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "سجلّ ومقارنة واستعادة ملف",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "HistorySearchField",
     "type": "OutlinedTextField",
     "note": "بحث في رسائل الالتزامات.",
     "goto": ""
    },
    {
     "name": "CommitGraphList",
     "type": "BookCard",
     "note": "رسم خطّي بسيط للـCommits مع البحث.",
     "goto": ""
    },
    {
     "name": "CommitDiffBlock",
     "type": "MonoBlock",
     "note": "فرق الالتزام المحدد باتجاه LTR وزر نسخ.",
     "goto": ""
    },
    {
     "name": "HistoryCopyShaButton",
     "type": "OutlinedButton",
     "note": "نسخ البصمة الكاملة.",
     "goto": ""
    },
    {
     "name": "HistoryRestoreFileButton",
     "type": "OutlinedButton",
     "note": "استعادة ملف واحد بعد تأكيد.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitHistoryScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «HistorySearchField» (OutlinedTextField) — بحث في رسائل الالتزامات.؛ «CommitGraphList» (BookCard) — رسم خطّي بسيط للـCommits مع البحث.؛ «CommitDiffBlock» (MonoBlock) — فرق الالتزام المحدد باتجاه LTR وزر نسخ..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S068",
   "n": 68,
   "name": "GitSyncScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "Fetch أولاً ثم التحليل والدمج",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "SyncBranchFields",
     "type": "OutlinedTextField",
     "note": "الفرع المحلي والبعيد.",
     "goto": ""
    },
    {
     "name": "SyncFetchButton",
     "type": "OutlinedButton",
     "note": "Fetch: قراءة المراجع البعيدة أولاً.",
     "goto": ""
    },
    {
     "name": "SyncAnalyzeButton",
     "type": "OutlinedButton",
     "note": "تحليل Ahead/Behind/Conflicted.",
     "goto": ""
    },
    {
     "name": "SyncStatusCard",
     "type": "BookCard",
     "note": "الحالة الخمسية والعدّادات ووقت الـFetch.",
     "goto": ""
    },
    {
     "name": "SyncMergeButton",
     "type": "OutlinedButton",
     "note": "دمج بعيد بعد معاينة؛ محظور عند التعارض.",
     "goto": ""
    },
    {
     "name": "SyncPushButton",
     "type": "OutlinedButton",
     "note": "Push — غير مدعوم بلا محرّك محلي.",
     "goto": ""
    },
    {
     "name": "SyncPullButton",
     "type": "OutlinedButton",
     "note": "Pull — غير مدعوم بلا محرّك محلي.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitSyncScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «SyncBranchFields» (OutlinedTextField) — الفرع المحلي والبعيد.؛ «SyncFetchButton» (OutlinedButton) — Fetch: قراءة المراجع البعيدة أولاً.؛ «SyncAnalyzeButton» (OutlinedButton) — تحليل Ahead/Behind/Conflicted..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S069",
   "n": 69,
   "name": "GitBackupsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "Zip محلي واستعادة إلى مجلد جديد",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "BackupCreateButton",
     "type": "Button",
     "note": "إنشاء نسخة مع شريط تقدّم.",
     "goto": ""
    },
    {
     "name": "BackupList",
     "type": "BookCard",
     "note": "النسخ المتاحة مع التاريخ والحجم.",
     "goto": ""
    },
    {
     "name": "BackupRestoreButton",
     "type": "OutlinedButton",
     "note": "استعادة إلى مجلد جديد.",
     "goto": ""
    },
    {
     "name": "BackupCompareButton",
     "type": "OutlinedButton",
     "note": "مقارنة قبل الاستعادة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitBackupsScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «BackupCreateButton» (Button) — إنشاء نسخة مع شريط تقدّم.؛ «BackupList» (BookCard) — النسخ المتاحة مع التاريخ والحجم.؛ «BackupRestoreButton» (OutlinedButton) — استعادة إلى مجلد جديد..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S070",
   "n": 70,
   "name": "GitMigrationScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "حزم .rmpatch مع manifest وchecksums",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "PackageWithImagesSwitch",
     "type": "Switch",
     "note": "تبديل حزمة كاملة أم خفيفة.",
     "goto": ""
    },
    {
     "name": "PackageBuildButton",
     "type": "Button",
     "note": "بناء الحزمة في الخلفية مع تقدّم.",
     "goto": ""
    },
    {
     "name": "PackagePickButton",
     "type": "OutlinedButton",
     "note": "اختيار ملف .rmpatch عبر SAF.",
     "goto": ""
    },
    {
     "name": "PackagePreviewList",
     "type": "BookCard",
     "note": "معاينة جديد/معدّل/متعارض مع Diff ورسالة Commit.",
     "goto": ""
    },
    {
     "name": "PackageApplyButton",
     "type": "Button",
     "note": "تطبيق بعد نسخة احتياطية — دون Commit أو Push.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitMigrationScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «PackageWithImagesSwitch» (Switch) — تبديل حزمة كاملة أم خفيفة.؛ «PackageBuildButton» (Button) — بناء الحزمة في الخلفية مع تقدّم.؛ «PackagePickButton» (OutlinedButton) — اختيار ملف .rmpatch عبر SAF..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S071",
   "n": 71,
   "name": "GitQualityScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "فحص محلي للأسرار والملفات",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "QualitySummaryCard",
     "type": "BookCard",
     "note": "ملخص الفحص: ملفات، أسرار، ملفات كبيرة، صحة.",
     "goto": ""
    },
    {
     "name": "QualityFindingList",
     "type": "BookCard",
     "note": "نتائج الفحص مع إخفاء القيم.",
     "goto": ""
    },
    {
     "name": "QualityRescanButton",
     "type": "Button",
     "note": "إعادة الفحص محلياً.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitQualityScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «QualitySummaryCard» (BookCard) — ملخص الفحص: ملفات، أسرار، ملفات كبيرة، صحة.؛ «QualityFindingList» (BookCard) — نتائج الفحص مع إخفاء القيم.؛ «QualityRescanButton» (Button) — إعادة الفحص محلياً..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S072",
   "n": 72,
   "name": "GitTagsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "Tag ثم إصدار مسودّة بمرحلتين",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "TagNameField",
     "type": "OutlinedTextField",
     "note": "اسم الوسم.",
     "goto": ""
    },
    {
     "name": "TagShaField",
     "type": "OutlinedTextField",
     "note": "بصمة الـCommit المستهدف.",
     "goto": ""
    },
    {
     "name": "CreateTagButton",
     "type": "OutlinedButton",
     "note": "إنشاء وسم بعد تأكيد أول.",
     "goto": ""
    },
    {
     "name": "ReleaseFields",
     "type": "OutlinedTextField",
     "note": "وسم وعنوان وملاحظات الإصدار.",
     "goto": ""
    },
    {
     "name": "CreateDraftReleaseButton",
     "type": "OutlinedButton",
     "note": "إنشاء إصدار مسودّة بتأكيد منفصل.",
     "goto": ""
    },
    {
     "name": "TagsList",
     "type": "BookCard",
     "note": "الوسوم المتاحة مع زر «استخدام للإصدار».",
     "goto": ""
    },
    {
     "name": "ReleasesList",
     "type": "BookCard",
     "note": "الإصدارات بحالتها وتاريخها.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitTagsScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «TagNameField» (OutlinedTextField) — اسم الوسم.؛ «TagShaField» (OutlinedTextField) — بصمة الـCommit المستهدف.؛ «CreateTagButton» (OutlinedButton) — إنشاء وسم بعد تأكيد أول..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S073",
   "n": 73,
   "name": "GitSettingsScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "رموز GitHub في Android Keystore فقط",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "GitTokenField",
     "type": "OutlinedTextField",
     "note": "حقل الرمز (يُمسح بعد الحفظ).",
     "goto": ""
    },
    {
     "name": "GitSignInButton",
     "type": "Button",
     "note": "تحقق /user ثم حفظ آمن.",
     "goto": ""
    },
    {
     "name": "GitAccountList",
     "type": "BookCard",
     "note": "الحسابات ونطاقاتها وحالة النشاط.",
     "goto": ""
    },
    {
     "name": "GitSecurityNote",
     "type": "BookNote",
     "note": "ملاحظة أمان الرموز والترحيل القديم.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitSettingsScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «GitTokenField» (OutlinedTextField) — حقل الرمز (يُمسح بعد الحفظ).؛ «GitSignInButton» (Button) — تحقق /user ثم حفظ آمن.؛ «GitAccountList» (BookCard) — الحسابات ونطاقاتها وحالة النشاط..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S074",
   "n": 74,
   "name": "GitRepoDetailScreen",
   "kind": "screen",
   "device": "mobile",
   "role": "yousuf-toolkit-app",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": ""
    },
    {
     "name": "RepoDetailCard",
     "type": "BookCard",
     "note": "بيانات المستودع الكاملة.",
     "goto": ""
    },
    {
     "name": "CapabilityChips",
     "type": "BookChips",
     "note": "قدرات المحرّك المتاحة وغير المتاحة.",
     "goto": ""
    },
    {
     "name": "CapabilityNote",
     "type": "BookNote",
     "note": "سبب تعطيل القدرات غير المتاحة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: GitRepoDetailScreen ← GitBookScreen.",
    "اختبر العناصر: «BackButton» (IconButton) — زر الرجوع في الشريط العلوي (popBackStack).؛ «RepoDetailCard» (BookCard) — بيانات المستودع الكاملة.؛ «CapabilityChips» (BookChips) — قدرات المحرّك المتاحة وغير المتاحة.؛ «CapabilityNote» (BookNote) — سبب تعطيل القدرات غير المتاحة..",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S075",
   "n": 75,
   "name": "PanelHomePage",
   "kind": "panel",
   "device": "desktop",
   "role": "الصفحة الرئيسية للوحة الأم: بطاقة التطبيق (الاسم، الوصف، الإصدار، النوع، المطوّر)، روابط سريعة إلى المستخدمين وخطط التعلم والتشخيص والإصدارات، شبكة إحصاءات حيّة (مستخدمون، تراخيص، أجهزة، بلاغات...)، وبطاقة توضّح مصادر التعبئة التلقائية من data/app.json وenvironments.json وbooks.json وقاعدة البيانات.",
   "elements": [
    {
     "name": "PanelNavHome",
     "type": "NavLink",
     "note": "قسم الرئيسية.",
     "goto": "PanelHomePage"
    },
    {
     "name": "PanelQuickLinks",
     "type": "QuickLink",
     "note": "أربعة روابط سريعة إلى الأقسام الأكثر استخداماً.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "PanelHeader",
     "type": "Header",
     "note": "ترويسة موحّدة: الشعار واسم اللوحة والإصدار وحسابات الدخول والخروج.",
     "goto": ""
    },
    {
     "name": "PanelSidebar",
     "type": "Sidebar",
     "note": "قائمة الأقسام الأربعة مع بحث فوري وروابط التصفية.",
     "goto": ""
    },
    {
     "name": "PanelHero",
     "type": "Hero",
     "note": "بطاقة تطبيق Y- Dimensions من data/app.json.",
     "goto": ""
    },
    {
     "name": "PanelStatsGrid",
     "type": "StatCard",
     "note": "إحصاءات حيّة تُقرأ من قاعدة البيانات عند كل تحميل.",
     "goto": ""
    },
    {
     "name": "PanelAutoFillCard",
     "type": "Card",
     "note": "شرح مصادر التعبئة التلقائية وملفات data.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelHomePage.",
    "اختبر العناصر: «PanelNavHome» (NavLink) — قسم الرئيسية.؛ «PanelQuickLinks» (QuickLink) — أربعة روابط سريعة إلى الأقسام الأكثر استخداماً.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «PanelNavHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «PanelQuickLinks» يجب أن يفتح PanelUsersPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S076",
   "n": 76,
   "name": "PanelAppsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "بطاقة بيانات التطبيق الأساسية المقروءة من data/app.json (المعرّف، الاسم، النوع، الإصدار، versionCode، المطوّر، البريد، عنوان API، الأيقونة، الوسوم)، معرض الأيقونات (SVG/PNG)، جدول تطبيقات العائلة (sister_apps) وحالة المجلد التابع boards/y-dimensions/.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ApplicationsHero",
     "type": "Hero",
     "note": "بطاقة التطبيق.",
     "goto": ""
    },
    {
     "name": "AppIdentityTable",
     "type": "Table",
     "note": "حقول data/app.json كاملة.",
     "goto": ""
    },
    {
     "name": "AppIconsCard",
     "type": "Card",
     "note": "أيقونتا SVG/PNG من assets.",
     "goto": ""
    },
    {
     "name": "SisterAppsTable",
     "type": "Table",
     "note": "جدول تطبيقات العائلة من sister_apps.",
     "goto": ""
    },
    {
     "name": "BoardsCard",
     "type": "Card",
     "note": "حالة اللوحة التابعة boards/y-dimensions.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelAppsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S077",
   "n": 77,
   "name": "PanelUsersPage",
   "kind": "panel",
   "device": "desktop",
   "role": "مراجعة الحسابات: جدول المستخدمين (الهوية، البريد، الاسم، آخر نشاط، الحالة) مع بحث فوري، وأدوات لكل صف (عرض الملف، إيقاف/تفعيل)، وإحصاءات أعلى الصفحة (إجمالي المستخدمين، النشطون اليوم، الجدد هذا الأسبوع).",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "UsersStats",
     "type": "StatCard",
     "note": "إحصاءات المستخدمين.",
     "goto": ""
    },
    {
     "name": "UsersTable",
     "type": "Table",
     "note": "جدول المستخدمين مع البحث والتصفية.",
     "goto": ""
    },
    {
     "name": "UsersRowAction",
     "type": "Button",
     "note": "إجراءات الصف: عرض الملف / إيقاف.",
     "goto": ""
    },
    {
     "name": "UsersToolbar",
     "type": "ButtonRow",
     "note": "تصدير، إعادة تعيين، دعوة مستخدم.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelUsersPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S078",
   "n": 78,
   "name": "PanelReleasesPage",
   "kind": "panel",
   "device": "desktop",
   "role": "سجلّ الإصدارات المقروء من config/releases.json: جدول (الإصدار، الوسم، التاريخ، ملاحظات التغيير، حجم APK، حالة النشر)، تفاصيل النشر (تشغيل CI، مدة البناء، المخرجات)، وأزرار تنزيل الحزمة وفتح الـRelease على GitHub.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ReleasesTable",
     "type": "Table",
     "note": "كل الإصدارات وحالتها.",
     "goto": ""
    },
    {
     "name": "ReleaseDetailCard",
     "type": "Card",
     "note": "تفاصيل تشغيل CI والمخرجات.",
     "goto": ""
    },
    {
     "name": "ReleaseDownloadButton",
     "type": "Button",
     "note": "تنزيل حزمة APK.",
     "goto": ""
    },
    {
     "name": "ReleaseOpenGitHubButton",
     "type": "Button",
     "note": "فتح صفحة الإصدار على GitHub.",
     "goto": ""
    },
    {
     "name": "ReleasePanelZipButton",
     "type": "Button",
     "note": "تنزيل حزمة اللوحة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelReleasesPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S079",
   "n": 79,
   "name": "PanelDevicesPage",
   "kind": "panel",
   "device": "desktop",
   "role": "الأجهزة المرتبطة بالحسابات: جدول (المستخدم، الطراز، أندرويد، آخر نشاط، الحالة)، إبطال جلسة جهاز، وفلترة حسب المستخدم أو النظام.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "DevicesStats",
     "type": "StatCard",
     "note": "ملخص الأجهزة.",
     "goto": ""
    },
    {
     "name": "DevicesTable",
     "type": "Table",
     "note": "الأجهزة المرتبطة بالحسابات.",
     "goto": ""
    },
    {
     "name": "DeviceRevokeButton",
     "type": "Button",
     "note": "إبطال جلسة الجهاز المحدد.",
     "goto": ""
    },
    {
     "name": "DevicesBulkRevoke",
     "type": "Button",
     "note": "إبطال كل الجلسات القديمة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelDevicesPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S080",
   "n": 80,
   "name": "PanelLicensesPage",
   "kind": "panel",
   "device": "desktop",
   "role": "إدارة تراخيص التطبيق: جدول (الكود، المستخدم، الخطة، تاريخ التفعيل، الانتهاء، الحالة)، نموذج توليد أكواد جديدة بعدد وحجم دفعة، وأزرار إبطال/تجديد لكل ترخيص.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "LicensesTable",
     "type": "Table",
     "note": "كل التراخيص وحالتها.",
     "goto": ""
    },
    {
     "name": "LicenseGenerateForm",
     "type": "Form",
     "note": "توليد دفعة أكواد حسب الخطة والمدة.",
     "goto": ""
    },
    {
     "name": "LicenseRevokeButton",
     "type": "Button",
     "note": "إبطال ترخيص.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelLicensesPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S081",
   "n": 81,
   "name": "PanelApiPage",
   "kind": "panel",
   "device": "desktop",
   "role": "مرجع نقاط الـAPI مع مخطّطات الطلب والاستجابة، مفاتيح المصادقة (application token / user token)، أمثلة cURL، وحالة كل نقطة (موجودة/مفقودة).",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ApiEndpointsTable",
     "type": "Table",
     "note": "قائمة النقاط وطريقة مصادقتها.",
     "goto": ""
    },
    {
     "name": "ApiExampleBlock",
     "type": "Pre",
     "note": "مثال cURL جاهز للنسخ.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelApiPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S082",
   "n": 82,
   "name": "PanelFieldsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "خريطة الحقول التي تملأ اللوحة نفسها من مصادرها: جدول (الحقل، المصدر، النوع، يُحدَّث عند)، مع تحقق أن لا توجد أي قيمة &#123;&#123;...&#125;&#125; غير مستبدلة.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "FieldsTable",
     "type": "Table",
     "note": "خريطة الحقول ومصادرها.",
     "goto": ""
    },
    {
     "name": "FieldsValidateCard",
     "type": "Card",
     "note": "نتيجة التحقق من عدم وجود قيم غير مستبدلة.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelFieldsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S083",
   "n": 83,
   "name": "PanelCommandsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "أوامر إدارية جاهزة: اختيار الأداة من قائمة، تمرير معاملات آمنة، تنفيذ، ثم إظهار المخرجات ورمز الخروج. تشمل إعادة بناء بيانات اللوحة، فحص السلاسل، وبناء حزمة الإصدار.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "CommandSelect",
     "type": "Select",
     "note": "اختيار الأداة التنفيذية.",
     "goto": ""
    },
    {
     "name": "CommandArgs",
     "type": "Input",
     "note": "معاملات آمنة.",
     "goto": ""
    },
    {
     "name": "CommandRunButton",
     "type": "Button",
     "note": "تنفيذ وإظهار المخرجات.",
     "goto": ""
    },
    {
     "name": "CommandOutput",
     "type": "Pre",
     "note": "المخرجات ورمز الخروج.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelCommandsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S084",
   "n": 84,
   "name": "PanelRequirementsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "متطلبات كل تطبيق من تطبيقات العائلة (الاسم، الحد الأدنى للإصدار، الحقول المطلوبة، الحالة)، مع اختبار التوافق وإظهار النواقص.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "RequirementsTable",
     "type": "Table",
     "note": "متطلبات كل تطبيق.",
     "goto": ""
    },
    {
     "name": "RequirementsCheckButton",
     "type": "Button",
     "note": "تشغيل فحص التوافق.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelRequirementsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S085",
   "n": 85,
   "name": "PanelContentPage",
   "kind": "panel",
   "device": "desktop",
   "role": "إدارة المحتوى الديناميكي الفرعي (نصوص اليوم، تحديات الحملات، رسائل المعلمة) بجدول (المفتاح، اللغة، القيمة، الحالة) وتحرير مباشر ونشر.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ContentTable",
     "type": "Table",
     "note": "مفاتيح المحتوى وحالتها.",
     "goto": ""
    },
    {
     "name": "ContentEditForm",
     "type": "Form",
     "note": "تحرير ونشر قيمة مفتاح.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelContentPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S086",
   "n": 86,
   "name": "PanelOpinionsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "مراجعة محتوى المنتدى والآراء: جدول المواضيع (المؤلف، العنوان، الردود، الحالة، التاريخ)، إجراءات إخفاء/تثبيت/حذف، وبحث نصّي في المشاركات مع شارة الردود.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ForumThreadsTable",
     "type": "Table",
     "note": "مواضيع المنتدى مع حالة الإشراف.",
     "goto": ""
    },
    {
     "name": "ForumModerationButton",
     "type": "Button",
     "note": "إخفاء/تثبيت/حذف موضوع.",
     "goto": ""
    },
    {
     "name": "OpinionsTable",
     "type": "Table",
     "note": "تقييمات المستخدمين.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelOpinionsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S087",
   "n": 87,
   "name": "PanelLearningPage",
   "kind": "panel",
   "device": "desktop",
   "role": "مراجعة الخطط التعليمية المرفوعة من التطبيق إلى api/learning.php?action=upload: جدول الخطط (المستخدم، العنوان، نوع الكورس، التصنيف، المستوى، النمط، الدقائق، الحالة، فحص الحقوق، المراجعة)، معاينة course.md و site.html لكل خطة، أزرار نشر الموقع/رفض، وقائمة الخطط المنشورة وروابطها.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "LearningPlansTable",
     "type": "Table",
     "note": "خطط التعلم المرفوعة وحالتها وفحص الحقوق.",
     "goto": ""
    },
    {
     "name": "LearningPreviewCard",
     "type": "Card",
     "note": "معاينة course.md و site.html.",
     "goto": ""
    },
    {
     "name": "LearningPublishButton",
     "type": "Button",
     "note": "نشر الموقع إلى /learn/{id}/.",
     "goto": ""
    },
    {
     "name": "LearningRejectButton",
     "type": "Button",
     "note": "رفض الخطة.",
     "goto": ""
    },
    {
     "name": "LearningPublishedTable",
     "type": "Table",
     "note": "الخطط المنشورة وروابطها.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelLearningPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S088",
   "n": 88,
   "name": "PanelDevtestsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "نتائج اختبارات المطوّر اليدوية المرفوعة من التطبيق: جدول (الاختبار، النتيجة، الجهاز، الإصدار، التاريخ)، أعطال مفتوحة، وإعادة تشغيل الحزمة.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "DevtestsStats",
     "type": "StatCard",
     "note": "ملخص الاختبارات.",
     "goto": ""
    },
    {
     "name": "DevtestsTable",
     "type": "Table",
     "note": "نتائج اختبارات المطوّر.",
     "goto": ""
    },
    {
     "name": "DevtestsFailures",
     "type": "Pre",
     "note": "الأعطال المفتوحة بتفاصيلها.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelDevtestsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S089",
   "n": 89,
   "name": "PanelDevelopersPage",
   "kind": "panel",
   "device": "desktop",
   "role": "إدارة المشرفين والمطورين: جدول (الاسم، البريد، الدور، آخر دخول، الحالة)، دعوة مطوّر، وتغيير الدور أو التعطيل.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "DevelopersTable",
     "type": "Table",
     "note": "حسابات الإدارة وأدوارها.",
     "goto": ""
    },
    {
     "name": "DeveloperInviteForm",
     "type": "Form",
     "note": "دعوة مشرف أو مطوّر بالبريد.",
     "goto": ""
    },
    {
     "name": "DeveloperRoleSelect",
     "type": "Select",
     "note": "تغيير دور الحساب.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelDevelopersPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S090",
   "n": 90,
   "name": "PanelBooksPage",
   "kind": "panel",
   "device": "desktop",
   "role": "كل الكتب السحرية مستخرجة تلقائياً من Books.kt مع أسمائها العربية من موارد التطبيق: شبكة بطاقة لكل كتاب (أيقونة متدرجة + العنوان + اسم الشاشة/المسار) موزّعة على الأقسام الخمسة (الأساسيات، اليومية، اللعب، الجهاز، المزيد)، ثم جدول كتب المستخدمين في قاعدة البيانات.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "BooksCatalogGrid",
     "type": "BookGrid",
     "note": "شبكة 31 كتاباً في 5 أقسام مع لون ومسار كل كتاب.",
     "goto": ""
    },
    {
     "name": "BooksSectionCard",
     "type": "Card",
     "note": "بطاقة قسم «الأساسيات» (المهام/المال/التمارين/المذكرات).",
     "goto": ""
    },
    {
     "name": "UserBooksTable",
     "type": "Table",
     "note": "كتب المستخدمين المخزّنة في جدول books.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelBooksPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S091",
   "n": 91,
   "name": "PanelToolsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "جدول نقاط API التي تنفّذها هذه اللوحة (المسار، الطريقة، الوظيفة، المتطلبات، وجود الملف)، وأدوات استعلام الجداول مع بحث لكل جدول، وأزرار تنفيذ الأوامر الإدارية.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "ToolsApiTable",
     "type": "Table",
     "note": "نقاط الـAPI المفحوصة تلقائياً مع وجود ملف التنفيذ.",
     "goto": ""
    },
    {
     "name": "ToolsTableSelector",
     "type": "Select",
     "note": "اختيار جدول للاستعلام.",
     "goto": ""
    },
    {
     "name": "ToolsTableSearch",
     "type": "Input",
     "note": "بحث فوري داخل صفوف الجدول المحدد.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelToolsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  },
  {
   "id": "S092",
   "n": 92,
   "name": "PanelDiagnosticsPage",
   "kind": "panel",
   "device": "desktop",
   "role": "مساعد تشخيص العتاد والنظام: شرح ما يجمعه التطبيق (بطارية/شحن، تخزين، واي فاي، شريحة، RAM/CPU) وأنه لا يُرسل IMEI أو هاتف أو SSID أو موقع، جدول آخر البلاغات (التوقيع، الطراز، أندرويد، التاريخ)، وجدول الحلول المعروفة القابلة للمطابقة.",
   "elements": [
    {
     "name": "SidebarHome",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelHomePage"
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage"
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage"
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage"
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage"
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage"
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage"
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage"
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage"
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage"
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage"
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage"
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage"
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage"
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage"
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage"
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage"
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage"
    },
    {
     "name": "DiagnosticsIntroCard",
     "type": "Card",
     "note": "شرح ما يجمعه المساعد وحدود الخصوصية.",
     "goto": ""
    },
    {
     "name": "DiagnosticsReportsTable",
     "type": "Table",
     "note": "آخر بلاغات التشخيص.",
     "goto": ""
    },
    {
     "name": "DiagnosticsSolutionsTable",
     "type": "Table",
     "note": "الحلول المعروفة القابلة للمطابقة.",
     "goto": ""
    },
    {
     "name": "DiagnosticsPromptLink",
     "type": "Link",
     "note": "رابط System Prompt الكامل.",
     "goto": ""
    }
   ],
   "testGuide": [
    "خطوات الوصول: PanelDiagnosticsPage ← PanelHomePage.",
    "اختبر العناصر: «SidebarHome» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarApps» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarBooks» (NavLink) — قسم في الشريط الجانبي للوحة.؛ «SidebarTools» (NavLink) — قسم في الشريط الجانبي للوحة..",
    "اختبار الترابط: اضغط «SidebarHome» يجب أن يفتح PanelHomePage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarApps» يجب أن يفتح PanelAppsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarBooks» يجب أن يفتح PanelBooksPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة؛ اضغط «SidebarTools» يجب أن يفتح PanelToolsPage ثم ارجع بزر الرجوع وتأكد من بقاء الحالة.",
    "اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.",
    "سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح."
   ]
  }
 ],
 "popups": [
  {
   "id": "P01",
   "n": 1,
   "name": "FormDialog",
   "file": "core/design/FormDialog.kt",
   "host": "generic",
   "role": "النموذج القياسي ModalBottomSheet لكل الإضافة/التعديل: حقول + حفظ/إلغاء.",
   "testGuide": [
    "افتح أي شاشة إضافة (مهمة/مال/نوم) وتأكد من: فتح اللوحة، منع الحفظ الفارغ، إغلاقها بالسحب أو زر الإلغاء، وبقاء الحالة بعد الحفظ."
   ]
  },
  {
   "id": "P02",
   "n": 2,
   "name": "QuickAddSheet",
   "file": "feature/home/QuickAdd.kt",
   "host": "HomeScreen",
   "role": "لوحة الإضافة السريعة من زر +: بلاطات (مهمة، عملية مالية، كأس ماء، مذكرة) تنقل مع فتح النموذج مباشرة.",
   "testGuide": [
    "من الرئيسية اضغط +؛ اختر كل بلاطة بالترتيب؛ تأكد من فتح النموذج المناسب وتسجيل العنصر في الشاشة المستهدفة."
   ]
  },
  {
   "id": "P03",
   "n": 3,
   "name": "TaskDialog",
   "file": "feature/tasks/TasksScreen.kt",
   "host": "TasksScreen",
   "role": "إضافة/تعديل مهمة: العنوان، الوصف، الأجل، التكرار، الأولوية.",
   "testGuide": [
    "أنشئ مهمة متكررة يومياً؛ تحقق من ظهورها في «اليوم» وتحديث مؤشر الإنجاز؛ عدّلها واحذفها مع تأكيد الحذف."
   ]
  },
  {
   "id": "P04",
   "n": 4,
   "name": "LedgerDialog",
   "file": "feature/money/MoneyScreen.kt",
   "host": "MoneyScreen",
   "role": "إضافة عملية مالية: المبلغ، النوع (إيراد/مصروف)، المحفظة، الفئة، الملاحظة.",
   "testGuide": [
    "أضف مصروفاً من محفظة غير افتراضية؛ تحقق من خصم الرصيد فوراً وظهوره في الإحصاءات الشهرية."
   ]
  },
  {
   "id": "P05",
   "n": 5,
   "name": "LedgerCategoryDialog",
   "file": "feature/money/MoneyScreen.kt",
   "host": "MoneyScreen",
   "role": "تعديل فئة عملية قائمة بعد إنشائها.",
   "testGuide": [
    "غيّر فئة عملية قديمة ثم أعد فتح الفلاتر وتأكد من انتقالها للفئة الجديدة."
   ]
  },
  {
   "id": "P06",
   "n": 6,
   "name": "DebtDialog",
   "file": "feature/money/MoneyScreen.kt",
   "host": "MoneyScreen",
   "role": "تسجيل دين (دين لك/عليك) مع المبلغ والجهة.",
   "testGuide": [
    "سجّل ديناً ثم سوّه جزئياً؛ تحقق من تحديث المتبقي في بطاقة الديون."
   ]
  },
  {
   "id": "P07",
   "n": 7,
   "name": "AmountDialog",
   "file": "feature/water — SleepDialog/Water quick add",
   "host": "WaterScreen",
   "role": "إدخال كمية سريعة (أكواب/ساعات) من اللوحة السفلية.",
   "testGuide": [
    "أضف 3 أكواب متتالية؛ تحقق من دقة حلقة التقدم وحفظ اليوم في state.json."
   ]
  },
  {
   "id": "P08",
   "n": 8,
   "name": "SleepDialog",
   "file": "feature/sleep/SleepScreen.kt",
   "host": "SleepScreen",
   "role": "تسجيل ساعات النوم مع الجودة.",
   "testGuide": [
    "سجّل نوماً لليوم السابق؛ تأكد من احتسابه في إحصاءات الأسبوع لا اليوم فقط."
   ]
  },
  {
   "id": "P09",
   "n": 9,
   "name": "WorkoutDialog",
   "file": "feature/workouts/WorkoutsScreen.kt",
   "host": "WorkoutsScreen",
   "role": "إضافة تمرين مخصص (الاسم، المجموعات، التكرارات).",
   "testGuide": [
    "أضف تمريناً ثم ابدأ جلسة؛ تحقق من حفظ الجلسة في السجل التاريخي."
   ]
  },
  {
   "id": "P10",
   "n": 10,
   "name": "WorkoutPlanSheet",
   "file": "feature/workouts/WorkoutPlans.kt",
   "host": "WorkoutsScreen",
   "role": "اختيار برنامج تمرين حسب المستوى (مبتدئ/متوسط/متقدم).",
   "testGuide": [
    "بدّل البرنامج؛ تأكد من تحديث قائمة التمارين المرتبطة به."
   ]
  },
  {
   "id": "P11",
   "n": 11,
   "name": "ExerciseDetailSheet",
   "file": "feature/workouts/ExerciseLibraryScreen.kt",
   "host": "ExerciseLibraryScreen",
   "role": "تفاصيل تمرين من المكتبة: الرسم، العضلات المستهدفة، الخطوات.",
   "testGuide": [
    "افتح تمارين متعددة من المكتبة؛ تحقق من التحميل السليم للصور وبقاء التمرير سلساً."
   ]
  },
  {
   "id": "P12",
   "n": 12,
   "name": "LearnDialog",
   "file": "feature/learn/LearnScreen.kt",
   "host": "LearnScreen",
   "role": "إضافة عنصر تعلّم (العنوان والدقائق).",
   "testGuide": [
    "أضف عنصراً ثم أكمله؛ تحقق من نقله للمنجز وعكسه في StatsScreen."
   ]
  },
  {
   "id": "P13",
   "n": 13,
   "name": "LearnPathSheet",
   "file": "feature/learn/LearnPathsUi.kt",
   "host": "LearnScreen",
   "role": "استعراض مسار تعلّم جاهز (حزمة دروس).",
   "testGuide": [
    "اختر مساراً؛ شغّل درساً داخل الـWebView المعزول؛ تأكد من تسجيل الإتمام."
   ]
  },
  {
   "id": "P14",
   "n": 14,
   "name": "LearningPlanViewerDialog",
   "file": "feature/learn/LearningTools.kt",
   "host": "LearnScreen",
   "role": "عارض خطة التعلّم المرفوعة من الخادم (معاينة HTML معزولة).",
   "testGuide": [
    "افتح خطة من الخادم؛ اختبر التايمر وتسجيل الإتمام؛ جرّب رابطاً خارجياً (يجب أن يُفتح في المتصفح لا داخل الإطار)."
   ]
  },
  {
   "id": "P15",
   "n": 15,
   "name": "BookDialog",
   "file": "feature/library/LibraryScreen.kt",
   "host": "LibraryScreen",
   "role": "إضافة كتاب (العنوان وعدد الصفحات).",
   "testGuide": [
    "أضف كتاباً وحدّث تقدّم القراءة؛ تحقق من ظهور النسبة في بطاقة الكتاب."
   ]
  },
  {
   "id": "P16",
   "n": 16,
   "name": "EditDialog",
   "file": "feature/profile/ProfileScreen.kt",
   "host": "ProfileScreen",
   "role": "تعديل الملف الشخصي (الاسم، العمر، الهدف، الفريق).",
   "testGuide": [
    "عدّل الاسم ثم ارجع للرئيسية؛ يجب أن يتحدّث الحرف/الصورة في الشريط العلوي فوراً."
   ]
  },
  {
   "id": "P17",
   "n": 17,
   "name": "UsageDetailDialog",
   "file": "feature/device/UsageInsights.kt",
   "host": "DeviceUsageScreen",
   "role": "تفاصيل استخدام تطبيق معيّن ليوم معيّن.",
   "testGuide": [
    "من الرسم البياني اضغط عمود يوم؛ تحقق من الأرقام المطابقة لإحصاءات النظام."
   ]
  },
  {
   "id": "P18",
   "n": 18,
   "name": "UsageLimitEditorDialog",
   "file": "feature/device/UsageLimitDialogs.kt",
   "host": "DeviceUsageScreen",
   "role": "تحرير حد استخدام تطبيق (دقائق/يوم).",
   "testGuide": [
    "ضع حداً 5 دقائق لتطبيق؛ تجاوزه؛ تحقق من التنبيه والحجب إن كان مفعّلاً."
   ]
  },
  {
   "id": "P19",
   "n": 19,
   "name": "InternalFeatureEditorDialog",
   "file": "feature/device/UsageLimitDialogs.kt",
   "host": "DeviceUsageScreen",
   "role": "تحرير حدود الميزات الداخلية (الماء/النوم/اللعبة...).",
   "testGuide": [
    "غيّر هدف الماء؛ تأكد من تطبيقه في WaterScreen مباشرة."
   ]
  },
  {
   "id": "P20",
   "n": 20,
   "name": "AccountDialog",
   "file": "feature/accounts/AccountDialogs.kt",
   "host": "AccountsScreen",
   "role": "إضافة/تبديل حساب على الجهاز (بريد + كلمة مرور).",
   "testGuide": [
    "أضف حساباً ثانياً ثم انتقل بين الحسابين؛ يجب أن تبقى بيانات كل حساب معزولة (accounts.json/state.json)."
   ]
  },
  {
   "id": "P21",
   "n": 21,
   "name": "ConfirmDialog",
   "file": "feature/... (عدة شاشات)",
   "host": "generic",
   "role": "حوار التأكيد الموحّد للعمليات الخطرة (حذف/تصفير/إلغاء اشتراك).",
   "testGuide": [
    "جرّب حذف محفظة/مهمة/مذكرة؛ يجب أن يطلب التأكيد دائماً قبل الحذف النهائي."
   ]
  },
  {
   "id": "P22",
   "n": 22,
   "name": "RelationDialog",
   "file": "feature/contacts/ContactsScreen.kt",
   "host": "ContactsScreen",
   "role": "ربط جهة اتصال بحساب/ميزة.",
   "testGuide": [
    "اربط جهة ثم أزل الربط؛ تحقق من بقاء بيانات جهة الاتصال سليمة."
   ]
  },
  {
   "id": "P23",
   "n": 23,
   "name": "SearchSheet",
   "file": "feature/gitbook (BookKit)",
   "host": "GitBookScreen",
   "role": "بحث فوري داخل صفحات كتاب Git (مستودعات/ملفات/التزامات).",
   "testGuide": [
    "ابحث باسم ملف جزئي؛ يجب أن تُفلتر النتائج فوراً مع تمييز النص المطابق."
   ]
  },
  {
   "id": "P24",
   "n": 24,
   "name": "DetailSheet",
   "file": "feature/gitbook (BookKit)",
   "host": "GitBookScreen",
   "role": "تفاصيل عنصر من قوائم Git (diff/التزام/فرع).",
   "testGuide": [
    "افتح تفاصيل diff لملف؛ تأكد من عرض LTR صحيح للكود داخل MonoBlock."
   ]
  },
  {
   "id": "P25",
   "n": 25,
   "name": "HitSheet",
   "file": "feature/gitbook/SecurityScanner",
   "host": "GitQualityScreen",
   "role": "تفاصيل نتيجة فحص الأمان (سر مكشوف/ملف حساس).",
   "testGuide": [
    "شغّل الفحص على مستودع فيه ملف .env مصطنع؛ يجب أن يظهر التحذير مع المسار."
   ]
  },
  {
   "id": "P26",
   "n": 26,
   "name": "Lifecycle confirm dialogs",
   "file": "feature/cleaner, device, tasks, money (AlertDialog)",
   "host": "multi",
   "role": "حوارات تأكيد داخلية: مسح ذاكرة التخزين المؤقت، مسح سجل الظل، حذف كل المهام، تفريغ محفظة.",
   "testGuide": [
    "افتح كل حوار تأكيد وألغِ مرة ثم أعد ونفّذ؛ يجب ألا يبقى أثر للعملية الملغاة."
   ]
  }
 ],
 "requirements": [
  {
   "id": "R01",
   "cat": "التوقيع والإصدار",
   "title": "إنشاء أسرار GitHub Secrets للتوقيع الإنتاجي (4 أسرار)",
   "why": "بدونها يُوقَّع APK بمفتاح الاختبار المضمّن ci/test-signing.p12 (عام وليس سرياً) — لا يصلح لتوزيع إنتاجي.",
   "steps": [
    {
     "text": "أنشئ Keystore إنتاجي محلياً (مرة واحدة، واحتفظ به خارج المستودع):",
     "code": "keytool -genkeypair -v -keystore yd-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ydkey"
    },
    {
     "text": "حوّله إلى base64 سطر واحد:",
     "code": "base64 -w0 yd-release.jks"
    },
    {
     "text": "من GitHub → Settings → Secrets and variables → Actions → New repository secret أضف: KEYSTORE_B64 (الناتج base64)، KEYSTORE_PASSWORD، KEY_ALIAS (مثال: ydkey)، KEY_PASSWORD."
    },
    {
     "text": "تحقق: ادفع وسم v0.25.7-test.1 ثم تأكد من عدم ظهور تحذير 'test key' في سجل release.yml."
    }
   ]
  },
  {
   "id": "R02",
   "cat": "الخادم",
   "title": "ربط مزوّد SMTP حقيقي لاسترجاع كلمة المرور",
   "why": "auth_forgot() حالياً يكتب الرمز في storage/mail_outbox/outbox.log فقط — المستخدم لن يصله رمز أبداً.",
   "steps": [
    {
     "text": "اختر مزوّداً (Brevo/SendGrid/Mailgun) وأنشئ SMTP credentials."
    },
    {
     "text": "في server/src/auth.php: استبدل كتابة outbox.log بـ mail() أو PHPMailer عبر SMTP."
    },
    {
     "text": "اختبر end-to-end: POST /api/auth.php?action=forgot ببريد حقيقي ثم التحقق من وصول الرمز خلال دقيقة."
    }
   ]
  },
  {
   "id": "R03",
   "cat": "الاستضافة",
   "title": "رفع حزمة لوحة الأم إلى الاستضافة الفعلية",
   "why": "docs/mother-panel/y-dimensions-mother-panel.zip لا يزال محلياً؛ اللوحة الحقيقية غير مفعّلة.",
   "steps": [
    {
     "text": "اطلب من لوحة الأم المجلد المخصص {mother_panel.apps_dir} — لا تستخرج في public_html/ الجذر أبداً.",
     "code": "unzip y-dimensions-mother-panel.zip -d <allocated-folder>/"
    },
    {
     "text": "انسخ config/config.example.php إلى config/config.php واملأ db/base_url/license_secret/admin_token/allowed_origins بقيم حقيقية."
    },
    {
     "text": "طبّق الترحيلات 002..009 فقط بعد نسخة احتياطية — لا تستورد 001_init.sql كما هي (ينشئ users!)."
    },
    {
     "text": "تحقق: GET app_public_url/ → {\"ok\":true}، و panel_url?p=releases → جدول الإصدارات."
    }
   ]
  },
  {
   "id": "R04",
   "cat": "الاستضافة",
   "title": "تحديد apiBaseUrl الافتراضي داخل APK",
   "why": "config/environments.json يحدد العنوان المدمج؛ المستخدمون الحاليون يضبطونه يدوياً من شاشة الحساب.",
   "steps": [
    {
     "text": "عدّل config/environments.json → apiBaseUrl إلى مجلد public الفعلي.",
     "code": "python3 server/tools/build_panel_data.py && python3 server/tools/build_mother_panel_zip.py"
    },
    {
     "text": "أعد بناء APK — الأجهزة المثبتة تُحدَّث عبر شاشة الحساب دون بناء."
    }
   ]
  },
  {
   "id": "R05",
   "cat": "الاختبار",
   "title": "جهاز فعلي واحد على الأقل (API 34+) لاختبار يدوي كامل",
   "why": "المحاكي لا يختبر: الإشعارات المستمرة، البصمة، الصوت، الحجب (Accessibility)، الإصدارات المثبتة، الانتقال بين الحسابات.",
   "steps": [
    {
     "text": "مرّر قائمة handover_state «التحقق والقيود» كسكربت اختبار يدوي (20 دقيقة)."
    },
    {
     "text": "سجّل النتائج في صفحة «خريطة الواجهات» من موقع الخطة التفاعلي."
    }
   ]
  },
  {
   "id": "R06",
   "cat": "سياسة المتاجر",
   "title": "مراجعة صلاحيات Google Play الخطرة قبل النشر",
   "why": "Accessibility + READ_SMS + NotificationListener + UsageAccess + تثبيت APK مباشر = أسباب رفض متكررة.",
   "steps": [
    {
     "text": "جهّز Justification Declarations لكل إذن حساس (نموذج Data Safety + نموذج الأذونات)."
    },
    {
     "text": "فكّر في مسارين: نسخة Play بلا SMS/Accessibility (ميزات مقيدة) + نسخة مباشرة من الموقع بكامل الميزات."
    }
   ]
  },
  {
   "id": "R07",
   "cat": "الجودة",
   "title": "رفع تغطية الاختبارات إلى 30% على المنطق الحسابي والمزامنة",
   "why": "الحالي ~4%؛ MoneyMath و Store هما أكثر نقطتي انفجار في المشروع.",
   "steps": [
    {
     "text": "ابدأ بـ MoneyMathTest/Store: كل دوال التحويل بين العملات والرصيد.",
     "code": "./gradlew testDebugUnitTest"
    },
    {
     "text": "أضف اختبارات تكامل مزامنة (mock server) لتدفّق login→sync→conflict."
    }
   ]
  },
  {
   "id": "R08",
   "cat": "الإصدار",
   "title": "إطلاق v0.25.7 من التزام أخضر",
   "why": "v0.25.5 فشل ومُوسوم على التزام مكسور؛ v0.25.6 أصلح البيانات لكنه قبل إصلاح انحراف ZIP.",
   "steps": [
    {
     "text": "تأكد من خضري CI (Android + Server) على التزام الإصدار.",
     "code": "git tag v0.25.7 && git push origin v0.25.7"
    },
    {
     "text": "تحقق من الأصول: APK موقّع + y-dimensions-mother-panel.zip مرفق تلقائياً."
    }
   ]
  },
  {
   "id": "R09",
   "cat": "الأصول",
   "title": "صور المتجر: Feature Graphic + لقطات شاشة",
   "why": "لا توجد أصول متجر إطلاقاً؛ ui-map.json يحتوي mockup HTML لكل الشاشة يمكن تحويلها للقطات.",
   "steps": [
    {
     "text": "ولّد لقطات من mockups ui-map (1080×1920) لـ6 شاشات جوهرية."
    },
    {
     "text": "Feature graphic 1024×500 بأسلوب «الكتب السحرية»."
    }
   ]
  },
  {
   "id": "R10",
   "cat": "الاستضافة",
   "title": "نطاق + HTTPS للخادم (لوحة الأم)",
   "why": "التطبيق يرفض http:// في الإنتاج (Api.validBase) — بلا HTTPS لا يمكن للأجهزة الاتصال.",
   "steps": [
    {
     "text": "فعّل Let's Encrypt من لوحة الاستضافة؛ اختبر: curl -I https://<domain>/public/ → 200."
    },
    {
     "text": "حدّث allowed_origins في config.php بالدومين الفعلي."
    }
   ]
  },
  {
   "id": "R11",
   "cat": "الأمان",
   "title": "تدوير رمز المشرف (admin_token) بعد النشر",
   "why": "الرمز الحالي تدريبي؛ اللوحة تُغلق عند غيابه لكن أي تسريب = تحكم كامل.",
   "steps": [
    {
     "text": "ولّد رمزاً 32+ حرفاً عشوائياً ثم حدّث config.php و GitHub secret إن لزم.",
     "code": "openssl rand -hex 24"
    },
    {
     "text": "إذا كانت الاستضافة تمنع opcache_invalidate فأعد تشغيل PHP workers بعد التدوير."
    }
   ]
  },
  {
   "id": "R12",
   "cat": "البيانات",
   "title": "استراتيجية نسخ احتياطي مجدولة لقاعدة البيانات",
   "why": "الترحيلات (002..009) تشترط نسخة احتياطية أولاً — ولا يوجد cron للنسخ حتى الآن.",
   "steps": [
    {
     "text": "فعّل نسخ الاستضافة اليومي أو أضف cron mysqldump مع رفع إلى مساحة منفصلة.",
     "code": "mysqldump --single-transaction dbname | gzip > backup-$(date +%F).sql.gz"
    }
   ]
  },
  {
   "id": "R13",
   "cat": "الأداء",
   "title": "توليد Baseline Profile للإطلاق",
   "why": "أول تشغيل لكل شاشة Compose ثقيلة غير محسّن (لا baseline-prof.txt).",
   "steps": [
    {
     "text": "أضف androidx.benchmark:benchmark-macro-junit4 واكتب BaselineProfileGenerator."
    },
    {
     "text": "الهدف: تقليل زمن أول إطار للرئيسية تحت 500ms على جهاز متوسط."
    }
   ]
  },
  {
   "id": "R14",
   "cat": "المراقبة",
   "title": "تقرير أعطال محترم للخصوصية (أو Sentry self-hosted)",
   "why": "حالياً لا يُعرف سبب أي انهيار على الأجهزة الفعلية.",
   "steps": [
    {
     "text": "الخيار المحافظ: Firebase Crashlytics (مع إفصاح Data Safety)، أو Sentry بخادم خاص."
    },
    {
     "text": "لا تجمع: نصوص المذكرات/المال/الخزنة — علّم الحقول الحساسة بـ@Redact."
    }
   ]
  },
  {
   "id": "R15",
   "cat": "الترجمة",
   "title": "إكمال values-en/strings.xml",
   "why": "الترجمة الحالية ناقصة؛ المستخدم الإنجليزي يرى مفاتيح خاماً في مواضع عديدة.",
   "steps": [
    {
     "text": "قارن المفاتيح: أخرج الفارغ بين values وvalues-en وأكملها.",
     "code": "python3 - <<'EOF'\nimport xml.etree.ElementTree as ET\nar={i.get('name') for i in ET.parse('app/src/main/res/values/strings.xml').getroot()}\nen={i.get('name') for i in ET.parse('app/src/main/res/values-en/strings.xml').getroot()}\nprint(sorted(ar-en))\nEOF"
    }
   ]
  },
  {
   "id": "R16",
   "cat": "الاختبار",
   "title": "اختبار الاسترجاع من نسخة احتياطية (Backup/Restore drill)",
   "why": "BackupManager موجود لكن لم يُختبر على بيانات حقيقية كبيرة.",
   "steps": [
    {
     "text": "خذ نسخة من مستودع حقيقي، أعد الاستعادة إلى مجلد جديد، وقارن الملفات بالـchecksums.sha256."
    }
   ]
  },
  {
   "id": "R17",
   "cat": "البنية",
   "title": "تفكيك Store.kt إلى وحدات حسب النطاق",
   "why": "2,668 سطراً = أعلى مخاطر صيانة في المشروع.",
   "steps": [
    {
     "text": "أنشئ domain/usecase/: TasksRepo, MoneyRepo, HabitsRepo — كل وحدة مع interface قابل للاختبار."
    },
    {
     "text": "انقل التخزين إلى مخزن مفتاح/قيمة مشفّر (EncryptedSharedPreferences) تدريجياً."
    }
   ]
  },
  {
   "id": "R18",
   "cat": "الأمان",
   "title": "تشفير state.json (أو تقسيمه) على الجهاز",
   "why": "كل بيانات المستخدم الحساسة نص صار في filesDir.",
   "steps": [
    {
     "text": "استخدم نفس مسار VaultCrypto (AES-GCM/Keystore) لملف الحالة أو EncryptedFile."
    }
   ]
  },
  {
   "id": "R19",
   "cat": "الاستضافة",
   "title": "تفعيل HTTPS + HSTS + نسخة PHP 8.3 على الخادم",
   "why": "سير العمل يختبر على PHP 8.3؛ الاستضافة قد تشغّل أقدم.",
   "steps": [
    {
     "text": "php -v على الاستضافة؛ يجب أن يكون 8.3+ ليطابق بيئة الاختبارات."
    }
   ]
  },
  {
   "id": "R20",
   "cat": "التوثيق",
   "title": "تحديث handover_state.md بعد كل إصدار",
   "why": "الوثيقة هي عقد التسليم بين الجلسات — اتساقها يمنع فقدان السياق.",
   "steps": [
    {
     "text": "حدّث قسم «النسخة الحالية» و«التحقق والقيود» يدوياً ضمن قائمة الإصدار."
    }
   ]
  },
  {
   "id": "R21",
   "cat": "الأداء",
   "title": "قياس حجم APK وضبط minify/R8",
   "why": "isMinifyEnabled=false حالياً — APK أكبر وأبطأ وأسهل للهندسة العكسية.",
   "steps": [
    {
     "text": "فعّل R8 تدريجياً مع قواعد ProGuard للمكتبات الانعكاسية (Keystore/JSON).",
     "code": "./gradlew assembleRelease && ls -lh app/build/outputs/apk/release/"
    }
   ]
  },
  {
   "id": "R22",
   "cat": "الاختبار",
   "title": "اختبار بيئة الترقية (Upgrade path) من 0.25.4 → الأحدث",
   "why": "تعدد ملفات الحالة (state.json/accounts.json/device_settings) يخاطر بتلف الترقية.",
   "steps": [
    {
     "text": "ثبّت 0.25.4، أدخل بيانات، ثم حدّث للأحدث وتحقق من: الحسابات، المحافظ، المذكرات، القفل."
    }
   ]
  }
 ],
 "questions": [
  {
   "id": "Q01",
   "group": "التخيّل المستقبلي",
   "text": "بعد سنة من اليوم، ما هي الميزة الواحدة التي تريد أن يقول عنها مستخدم «هذا التطبيق غيّر روتيني»؟",
   "hint": "مثال: أن يحوّل رسائل المصاريف تلقائياً إلى ميزانية جاهزة."
  },
  {
   "id": "Q02",
   "group": "التخيّل المستقبلي",
   "text": "هل ترى التطبيق أداة شخصية لك وحدك، أم منتجاً ستوزّعه على آخرين (متجر/اشتراكات)؟ وكيف يغيّر ذلك أولوياتك؟",
   "hint": ""
  },
  {
   "id": "Q03",
   "group": "التخيّل المستقبلي",
   "text": "أي «كتاب سحري» تتمنى أن يضاف للشبكة الحالية (32 كتاباً) ولماذا؟",
   "hint": "فكر في فجوة حقيقية في يومك."
  },
  {
   "id": "Q04",
   "group": "التخيّل المستقبلي",
   "text": "ما الذي تتمنى أن «يفكر فيه» التطبيق نيابة عنك دون أن تطلب (اقتراحات تلقائية ذكية)؟",
   "hint": ""
  },
  {
   "id": "Q05",
   "group": "التخيّل المستقبلي",
   "text": "هل تريد لوحة تحكم أم أقوى (تقارير/تنبيهات) أم تكتفي بها للمراقبة فقط؟",
   "hint": ""
  },
  {
   "id": "Q06",
   "group": "التخيّل المستقبلي",
   "text": "لو اضطررت لحذف نصف الشاشات الحالية (60+)، ما هي الـ5 شاشات التي ستنجو بالتأكيد؟",
   "hint": "إجابة هذا السؤال تحدد جوهر المنتج."
  },
  {
   "id": "Q07",
   "group": "أدواتي وروتيني",
   "text": "ما التطبيقات الخمسة التي تفتحها كل يوم قبل هذا التطبيق؟ (تقويم، بنك، مهام، تواصل...)",
   "hint": ""
  },
  {
   "id": "Q08",
   "group": "أدواتي وروتيني",
   "text": "كيف تبدأ يومك عادةً؟ ما أول 30 دقيقة؟ وكيف ينتهي يومك؟",
   "hint": ""
  },
  {
   "id": "Q09",
   "group": "أدواتي وروتيني",
   "text": "أين تسجّل مصاريفك اليومية حالياً؟ (تطبيق بنكي، ورقي، لا شيء) وما أكثر شيء يزعجك في طريقة التسجيل؟",
   "hint": ""
  },
  {
   "id": "Q10",
   "group": "أدواتي وروتيني",
   "text": "هل تستخدم قوائم مهام/تقويم مشتركة مع أشخاص آخرين (عائلة/عمل)؟ هل تريد مشاركة داخل التطبيق؟",
   "hint": ""
  },
  {
   "id": "Q11",
   "group": "أدواتي وروتيني",
   "text": "كم ساعة تقريباً تعمل على: الجوال، الحاسوب، الأجهزة الذكية الأخرى؟ وأيها يستحق مراقبة أفضل؟",
   "hint": ""
  },
  {
   "id": "Q12",
   "group": "أدواتي وروتيني",
   "text": "هل لديك عادات دينية/صحية (أذكار، ماء، نوم، رياضة) تتبعها بتطبيق آخر الآن؟ ما الذي ينقصك فيه؟",
   "hint": ""
  },
  {
   "id": "Q13",
   "group": "تحدياتي اليومية",
   "text": "ما أكثر مهمة يومية تؤجّلها باستمرار؟ ولماذا برأيك؟",
   "hint": ""
  },
  {
   "id": "Q14",
   "group": "تحدياتي اليومية",
   "text": "ما أكبر فوضى رقمية تواجهك؟ (ملفات مبعثرة، صور، إشعارات، كلمات مرور...)",
   "hint": ""
  },
  {
   "id": "Q15",
   "group": "تحدياتي اليومية",
   "text": "هل سبق وأن أوقعتك رسالة بنكية/فاتورة في حساب خاطئ؟ كيف تتعامل مع المال متعدد العملات عملياً؟",
   "hint": ""
  },
  {
   "id": "Q16",
   "group": "تحدياتي اليومية",
   "text": "ما أكثر شيء يستهلك وقتك على الجوال دون أن تشعر؟ (مقاطع قصيرة، تصفح...)",
   "hint": "الميزة الحالية: shorts/blocker — هل تخدمك فعلاً؟"
  },
  {
   "id": "Q17",
   "group": "تحدياتي اليومية",
   "text": "عند انشغالك، ما الذي «ينسى» تماماً من خطتك اليومية؟ (ماء، أذكار، دواء، اتصال...)",
   "hint": ""
  },
  {
   "id": "Q18",
   "group": "تحدياتي اليومية",
   "text": "هل تشعر أن التنبيهات تساعدك أم ترهقك؟ كم إشعاراً تصلك تقريباً يومياً؟",
   "hint": ""
  },
  {
   "id": "Q19",
   "group": "تفاصيل تخصّني",
   "text": "ما ساعات نشاطك الذروة؟ (صباحاً/مساءً/ليلاً) — لنضبط بها التذكيرات الذكية.",
   "hint": ""
  },
  {
   "id": "Q20",
   "group": "تفاصيل تخصّني",
   "text": "هل تفضل التقارير: يومية قصيرة، أسبوعية مركّزة، أم شهرية شاملة؟",
   "hint": ""
  },
  {
   "id": "Q21",
   "group": "تفاصيل تخصّني",
   "text": "ما اللغات التي تستخدمها يومياً؟ هل تحتاج واجهة ثنائية (عربي/إنجليزي) بتبديل سريع؟",
   "hint": ""
  },
  {
   "id": "Q22",
   "group": "تفاصيل تخصّني",
   "text": "هل لديك أجهزة ذكية أخرى (ساعة، مكبر صوت، تلفاز) تريد ربطها بالتطبيق؟",
   "hint": ""
  },
  {
   "id": "Q23",
   "group": "تفاصيل تخصّني",
   "text": "ما ميزانيتك الشهرية التقريبية للبرامج/الاشتراكات؟ وهل تقبل نموذج اشتراك لاحقاً؟",
   "hint": ""
  },
  {
   "id": "Q24",
   "group": "تفاصيل تخصّني",
   "text": "ما الشيء الذي يدفعك للتخلي عن تطبيق نهائياً؟ (إعلانات، بطء، تعقيد، خصوصية...)",
   "hint": ""
  }
 ],
 "ideas": [
  {
   "id": "I001",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شريط بحث عام في الإعدادات (SettingsScreen بلا بحث اليوم — يصعب الوصول لـ20+ خيار)."
  },
  {
   "id": "I002",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "مسار إعداد أول (Setup checklist) بعد التسجيل: أذونات → هدف يومي → أول مهمة → أول محفظة."
  },
  {
   "id": "I003",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دمج الشاشتين الميتتين: نقل «سجل الإشعارات» كتبويب داخل DeviceNotificationsScreen بدل شاشة منفصلة ميتة."
  },
  {
   "id": "I004",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تحويل Routes.DEVICE الميت إلى مدخل «أدوات الجهاز» حقيقي من ToolsTab أو إزالة تسجيله من NavGraph."
  },
  {
   "id": "I005",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "وضع «المبتدئ/المحترف» يخفي الشاشات المتقدمة (Git/Devmode/Tests) عن المستخدم العادي."
  },
  {
   "id": "I006",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "إشعارات ذكية بملخص الصباح (المهام المتبقية + الماء + أولوية اليوم) بدل الإشعارات المنفصلة."
  },
  {
   "id": "I007",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شاشة «اليوم» (TodayTab) كقائمة مهام مركّزة بزر واحد لكل إجراء (أقل نقرات)."
  },
  {
   "id": "I008",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "Widgets أكبر للشاشة الرئيسية: بطاقة مهام اليوم + بطاقة رصيد المحفظة معاً (WidgetCatalog يدعم ذلك)."
  },
  {
   "id": "I009",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تحسين اكتشاف الكتب السحرية: فهرس أبجدي + تمييز آخر استخدام + ترتيب ذكي (الأكثر استخداماً أولاً)."
  },
  {
   "id": "I010",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "بحث داخل TodayTab/StatsTab (البحث موجود في ToolsTab فقط)."
  },
  {
   "id": "I011",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "Dark/Light حقيقي مستقل عن مزج الألوان الحالي (Theme.kt/Skin.kt) مع معاينة فورية."
  },
  {
   "id": "I012",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دعم Material You (Dynamic Color) على Android 12+ مع بقاء السِكنز المخصصة."
  },
  {
   "id": "I013",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شاشة إنجازات/شارات للسلسلات (streaks) — البنية موجودة (faithFullDays) لكن بلا تمثيل بصري."
  },
  {
   "id": "I014",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شريط تقدّم عام «اكتمال الملف الشخصي» يحفّز إدخال البيانات الناقصة."
  },
  {
   "id": "I015",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "لقطات توضيحية داخل التطبيق (coach marks) لأول استخدام كل كتاب سحري."
  },
  {
   "id": "I016",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "استبدال أشرطة التبويب السفلية بتبويب «أنا» موحد (الحساب/المسار/الإحصاءات مبعثرة اليوم بين ACCOUNT/PATH/STATS)."
  },
  {
   "id": "I017",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "عرض «الميزانية المتبقية لهذا الشهر» مباشرة في رأس MoneyScreen (الموجود حالياً في MoneyPro)."
  },
  {
   "id": "I018",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "إعادة تصميم AuthGateScreen كصفحة خطوات (wizard) بدل نموذج واحد مزدحم."
  },
  {
   "id": "I019",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دعم اللقطات السريعة: ضغط مطوّل على أيقونة التطبيق → إضافة مهمة/مصروف (App Shortcuts)."
  },
  {
   "id": "I020",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تقليل الحشوة البصرية في V3Hero/StatTile (الكثافة العالية ترفع الإجهاد المعرفي)."
  },
  {
   "id": "I021",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "«وضع القراءة» للمذكرات والكتب (مسافة أسطر/خط أوسع) في JournalEditorScreen."
  },
  {
   "id": "I022",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تأكيد بصري فوري (haptic + sound) عند كل حفظ ناجح — SoundFx موجود لكن غير موصول بكل الأحداث."
  },
  {
   "id": "I023",
   "cat": "ميزات جديدة",
   "text": "استيراد تلقائي للمعاملات من إشعارات البنك (NotificationCollectorService موجود — يُبنى عليه تدفّق تلقائي للمال)."
  },
  {
   "id": "I024",
   "cat": "ميزات جديدة",
   "text": "ميزانيات بالظرف (envelope budgeting) داخل MoneyProScreen."
  },
  {
   "id": "I025",
   "cat": "ميزات جديدة",
   "text": "تكرار المهام الذكي (كل يوم عمل، كل يومين بعد الإنجاز...) — التكرار الحالي بسيط."
  },
  {
   "id": "I026",
   "cat": "ميزات جديدة",
   "text": "وضع «تخطيط الأسبوع» (weekly planning session) يجمع المهام والعادات في شاشة واحدة."
  },
  {
   "id": "I027",
   "cat": "ميزات جديدة",
   "text": "دفتر ديون تشاركي (مشاركة دين مع جهة اتصال عبر رابط)."
  },
  {
   "id": "I028",
   "cat": "ميزات جديدة",
   "text": "تقارير PDF شهرية للمال/العادات (قابلة للمشاركة)."
  },
  {
   "id": "I029",
   "cat": "ميزات جديدة",
   "text": "أرشفة تلقائية للمهام المكتملة بعد 30 يوماً (تقليل الازدحام)."
  },
  {
   "id": "I030",
   "cat": "ميزات جديدة",
   "text": "محرك قواعد إشعارات متقدم (if-then): «إذا وصل إشعار بنك X فسجّل مصروفاً تلقائياً» — القواعد موجودة جزئياً (matchingNotificationRule)."
  },
  {
   "id": "I031",
   "cat": "ميزات جديدة",
   "text": "تكامل التقويم (Calendar Provider) لعرض المواعيد في TodayTab."
  },
  {
   "id": "I032",
   "cat": "ميزات جديدة",
   "text": "وضع الطوارئ: بطاقة معلومات طبية/اتصالات مهمة على الشاشة القفل."
  },
  {
   "id": "I033",
   "cat": "ميزات جديدة",
   "text": "سلاسل عادات مرئية (habit chains) تربط الماء+النوم+الرياضة في شريط واحد."
  },
  {
   "id": "I034",
   "cat": "ميزات جديدة",
   "text": "لعبة «الغزوات» مع أصدقاء حقيقيين (Raids موجودة لكن بلا دعوات/محادثة)."
  },
  {
   "id": "I035",
   "cat": "ميزات جديدة",
   "text": "متجر سمات حقيقية (SkinScreen حالياً اختيار لون فقط)."
  },
  {
   "id": "I036",
   "cat": "ميزات جديدة",
   "text": "مساعد صوتي بسيط: «سجّل مصروف 5 ريال» عبر RecognizerIntent."
  },
  {
   "id": "I037",
   "cat": "ميزات جديدة",
   "text": "قراءة الفواتير (OCR) من الكاميرا إلى عملية مالية."
  },
  {
   "id": "I038",
   "cat": "ميزات جديدة",
   "text": "وضع السيارة/السفر: تعليق التذكيرات تلقائياً حسب الموقع/الاتصال."
  },
  {
   "id": "I039",
   "cat": "ميزات جديدة",
   "text": "نسخ احتياطي كامل مشفّر لجميع بيانات التطبيق (لا Git فقط) مع استعادة كاملة."
  },
  {
   "id": "I040",
   "cat": "ميزات جديدة",
   "text": "سجل نشاط كامل (audit log) لكل تعديل مالي/مذكرة للرجوع."
  },
  {
   "id": "I041",
   "cat": "ميزات جديدة",
   "text": "وضع «إنجاز جماعي» للعائلة: أهداف ماء/رياضة مشتركة."
  },
  {
   "id": "I042",
   "cat": "ميزات جديدة",
   "text": "تصدير المذكرات كـ EPUB/Markdown منظم."
  },
  {
   "id": "I043",
   "cat": "ميزات جديدة",
   "text": "محرك اقتراحات أهداف أسبوعية بناءً على تاريخ الإنجاز (StatsScreen يملك البيانات)."
  },
  {
   "id": "I044",
   "cat": "ميزات جديدة",
   "text": "شاشة «خلاصة السنة» (Year in Review) مع رسوم بيانية."
  },
  {
   "id": "I045",
   "cat": "ميزات جديدة",
   "text": "دعم Samsung Watch/Wear OS حقيقي (WatchScreen موجود للساعة المخصصة فقط)."
  },
  {
   "id": "I046",
   "cat": "ميزات جديدة",
   "text": "بطاقات مشاركة (Share cards) للإنجازات على شبكات التواصل."
  },
  {
   "id": "I047",
   "cat": "الأداء",
   "text": "تفكيك state.json: قراءة/كتابة جزئية لكل نطاق (المال وحده قد يتجاوز مئات KB)."
  },
  {
   "id": "I048",
   "cat": "الأداء",
   "text": "تأجيل تحميل عناصر Git book (lazy) — الصفحات الـ13 تُبنى كلها في gitState."
  },
  {
   "id": "I049",
   "cat": "الأداء",
   "text": "Baseline Profiles للشاشات الثقلية (Home/Money/Git book) — قياس أول إطار <500ms."
  },
  {
   "id": "I050",
   "cat": "الأداء",
   "text": "استبدال القوائم غير المحدودة بـpagination (سجل الإشعارات/المعاملات)."
  },
  {
   "id": "I051",
   "cat": "الأداء",
   "text": "ضغط الصور المدخلة (MediaVault) وإنشاء thumbnails بدل فتح الأصول الأصلية."
  },
  {
   "id": "I052",
   "cat": "الأداء",
   "text": "Memoization لحسابات الرصيد اليومية (moneyToday تُحسب في كل إعادة تركيب)."
  },
  {
   "id": "I053",
   "cat": "الأداء",
   "text": "نقل تحليل JSON من主线 إلى Dispatchers.IO بشكل موحد (Api.kt يفعلها جزئياً)."
  },
  {
   "id": "I054",
   "cat": "الأداء",
   "text": "تقليل recomposition: تحويل Store fields إلى StateFlow مجزّأة بدل mutableStateOf عملاقة."
  },
  {
   "id": "I055",
   "cat": "الأداء",
   "text": "تفعيل R8 minify + resource shrinking (معطّل حالياً)."
  },
  {
   "id": "I056",
   "cat": "الأداء",
   "text": "ProGuard rules + measurement عبر APK Analyzer قبل كل إصدار."
  },
  {
   "id": "I057",
   "cat": "الأداء",
   "text": "Cache محلي لبيانات اللوحة (forum/shop/rewards) مع invalidation ذكي."
  },
  {
   "id": "I058",
   "cat": "الأداء",
   "text": "إعادة استخدام الاتصالات (HttpURLConnection جديد لكل طلب — استخدم connection pooling عبر OkHttp)."
  },
  {
   "id": "I059",
   "cat": "الأداء",
   "text": "قياس startup time في DevmodeScreen كأداة داخلية دائمة."
  },
  {
   "id": "I060",
   "cat": "الأداء",
   "text": "WebP تلقائي لكل الصور المستقبلية (بعض الأصول PNG)."
  },
  {
   "id": "I061",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد «نور» حقيقي: LLM عبر API مع ذاكرة سياق من مهام/عادات المستخدم (Onboarding يقدّم الشخصية)."
  },
  {
   "id": "I062",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح تلقائي لأولويات المهام بناءً على وقت الإنجاز التاريخي."
  },
  {
   "id": "I063",
   "cat": "الذكاء الاصطناعي",
   "text": "تلخيص يومي تلقائي من المذكرات (يحتاج خصوصية: معالجة على الجهاز أولاً)."
  },
  {
   "id": "I064",
   "cat": "الذكاء الاصطناعي",
   "text": "تصنيف تلقائي للمعاملات المالية من النص (WalletTxParser قاعدة جيدة)."
  },
  {
   "id": "I065",
   "cat": "الذكاء الاصطناعي",
   "text": "كشف الشذوذ في الإنفاق («إنفاقك اليوم أعلى 30% من متوسطك»)."
  },
  {
   "id": "I066",
   "cat": "الذكاء الاصطناعي",
   "text": "توليد خطط تعلّم مخصّصة (LearnScreen + LearningPrompt قابلان للربط بـLLM)."
  },
  {
   "id": "I067",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد إعدادات: «أريد النوم مبكراً» → يقترح تعديل التنبيهات تلقائياً."
  },
  {
   "id": "I068",
   "cat": "الذكاء الاصطناعي",
   "text": "توليد تمارين مخصّصة حسب التجهيز المتاح (WorkoutPlans)."
  },
  {
   "id": "I069",
   "cat": "الذكاء الاصطناعي",
   "text": "إجابات على أسئلة الكتاب من محتوى المستخدم (RAG على المذكرات/الكتب)."
  },
  {
   "id": "I070",
   "cat": "الذكاء الاصطناعي",
   "text": "تنبؤ أسبوعي بالإنجاز («احتمال إكمال خطتك 62%») لتعديل الأهداف."
  },
  {
   "id": "I071",
   "cat": "الذكاء الاصطناعي",
   "text": "صياغة تلقائية لرسائل المنتدى/الديون المهذبة."
  },
  {
   "id": "I072",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد اختبار ذاتي: يقترح اختبارات يدوية جديدة بناءً على آخر تغييرات الكود."
  },
  {
   "id": "I073",
   "cat": "الذكاء الاصطناعي",
   "text": "ترجمة فورية للمذكرات ثنائية اللغة."
  },
  {
   "id": "I074",
   "cat": "الذكاء الاصطناعي",
   "text": "«ذكاء البطارية»: جدولة المهام الثقيلة/التحديثات في أوقات الشحن."
  },
  {
   "id": "I075",
   "cat": "الأتمتة",
   "text": "أتمتة الإصدارات: سكربت واحد يرفع versionName + يولّد panel data + zip + وسم (حلّت مشكلة 3 فشلات)."
  },
  {
   "id": "I076",
   "cat": "الأتمتة",
   "text": "GitHub Action لاختبار Lighthouse على لوحة التحكم مع كل PR."
  },
  {
   "id": "I077",
   "cat": "الأتمتة",
   "text": "مزامنة ليلية تلقائية (WorkManager) مع تقرير صباحي بالفشل/النجاح."
  },
  {
   "id": "I078",
   "cat": "الأتمتة",
   "text": "قواعد أتمتة المهام: «المهمة المتأخرة 3 أيام تُرفع أولويتها تلقائياً»."
  },
  {
   "id": "I079",
   "cat": "الأتمتة",
   "text": "تنظيف تلقائي للإشعارات القديمة (cleanup موجود جزئياً — يُفعَّل افتراضياً)."
  },
  {
   "id": "I080",
   "cat": "الأتمتة",
   "text": "تصدير بيانات أسبوعي تلقائي إلى مجلد المستخدم (SAF)."
  },
  {
   "id": "I081",
   "cat": "الأتمتة",
   "text": "إغلاق تلقائي للمهام المتكررة المنجزة عند منتصف الليل."
  },
  {
   "id": "I082",
   "cat": "الأتمتة",
   "text": "جدولة نسخ احتياطي من الخادم (cron على الاستضافة) مع إشعار بالنتيجة."
  },
  {
   "id": "I083",
   "cat": "الأتمتة",
   "text": "توليد تقرير CI أسبوعي يُرسل للبريد (نجاح/فشل/زمن البناء)."
  },
  {
   "id": "I084",
   "cat": "الأتمتة",
   "text": "أتمتة الرد على استفسارات المنتدى الشائعة (مقترحات جاهزة للمشرف)."
  },
  {
   "id": "I085",
   "cat": "الأتمتة",
   "text": "تحديث تلقائي لأسعار العملات (money متعدد العملات يحتاج أسعاراً — API مجاني)."
  },
  {
   "id": "I086",
   "cat": "الأتمتة",
   "text": "تفعيل/تعطيل الإشعارات حسب وضع التركيز في النظام (Do Not Disturb access)."
  },
  {
   "id": "I087",
   "cat": "الأتمتة",
   "text": "روبوت استيراد من تطبيقات أخرى (CSV من تطبيقات المهام الشهيرة)."
  },
  {
   "id": "I088",
   "cat": "الأتمتة",
   "text": "إغلاق حلقة التذاكر: كل فشل مزامنة يفتح بطاقة تشخيص تلقائياً."
  },
  {
   "id": "I089",
   "cat": "الأمان والخصوصية",
   "text": "تشفير state.json كامل (VaultCrypto أثبت النمط — وسّعه لكل البيانات)."
  },
  {
   "id": "I090",
   "cat": "الأمان والخصوصية",
   "text": "قفل بالبصمة للخزنة موجود — أضفه للمذكرات/المال اختيارياً."
  },
  {
   "id": "I091",
   "cat": "الأمان والخصوصية",
   "text": "مصادقة ثنائية حقيقية للحساب (TOTP مبني في core/security/Totp — فعّله للخادم)."
  },
  {
   "id": "I092",
   "cat": "الأمان والخصوصية",
   "text": "إخفاء المبالغ في الشاشة الرئيسية (privacy mode) — سريع للنظرة العامة."
  },
  {
   "id": "I093",
   "cat": "الأمان والخصوصية",
   "text": "مراجعة أذونات دورية داخل التطبيق (شاشة تعرض ما مُنح ولماذا)."
  },
  {
   "id": "I094",
   "cat": "الأمان والخصوصية",
   "text": "عزل بيانات الحسابات المتعددة تشفيراً (الآن ملفات منفصلة بلا تشفير)."
  },
  {
   "id": "I095",
   "cat": "الأمان والخصوصية",
   "text": "إشعار عند تسجيل دخول من جهاز جديد (DevicesScreen يملك البيانات)."
  },
  {
   "id": "I096",
   "cat": "الأمان والخصوصية",
   "text": "سجل جلسات نشطة مع إمكانية الإنهاء عن بعد."
  },
  {
   "id": "I097",
   "cat": "الأمان والخصوصية",
   "text": "Auto-lock تلقائي بعد خلفية X دقائق (AppLockGate موجود — أضف مؤقّت إعدادي)."
  },
  {
   "id": "I098",
   "cat": "الأمان والخصوصية",
   "text": "منع لقطات الشاشة للخزنة (FLAG_SECURE)."
  },
  {
   "id": "I099",
   "cat": "الأمان والخصوصية",
   "text": "تدوير رموز API تلقائياً (appToken/deviceUid)."
  },
  {
   "id": "I100",
   "cat": "الأمان والخصوصية",
   "text": "سياسة احتفاظ بالبيانات: حذف تلقائي للمذكرات القديمة (> سنة) اختيارياً."
  },
  {
   "id": "I101",
   "cat": "الأمان والخصوصية",
   "text": "فحص SSL pinning لنطاق الخادم (منع MITM على الشبكات العامة)."
  },
  {
   "id": "I102",
   "cat": "الأمان والخصوصية",
   "text": "«وضع الضيف» مؤقت يخفي البيانات الحساسة دون تسجيل خروج."
  },
  {
   "id": "I103",
   "cat": "الأمان والخصوصية",
   "text": "تقرير خصوصية داخل التطبيق يشرح كل إذن بلغة بسيطة (RightsScreen قابل للتوسعة)."
  },
  {
   "id": "I104",
   "cat": "الأمان والخصوصية",
   "text": "أمان النسخ الاحتياطية: تشفير Zip + كلمة مرور (BackupManager)."
  },
  {
   "id": "I105",
   "cat": "المزامنة والخادم",
   "text": "Offline-first حقيقي: طابور عمليات (outbox) مع إعادة المحاولة عند العودة — sync.php ينتظر ذلك."
  },
  {
   "id": "I106",
   "cat": "المزامنة والخادم",
   "text": "حل تعارضات مزامنة واضح (last-write-wins اليوم مخفي — اعرض التعارض للمستخدم)."
  },
  {
   "id": "I107",
   "cat": "المزامنة والخادم",
   "text": "ضغط payload المزامنة (gzip) — بعض الحمولات نصوص طويلة."
  },
  {
   "id": "I108",
   "cat": "المزامنة والخادم",
   "text": "WebSocket/SSE للتحديثات الفورية (المنتدى/ال raids)."
  },
  {
   "id": "I109",
   "cat": "المزامنة والخادم",
   "text": "شريط حالة اتصال دائم (متصل/آخر مزامنة/فشل) في شاشة الحساب."
  },
  {
   "id": "I110",
   "cat": "المزامنة والخادم",
   "text": "بوابة /api/v1 موحّدة (gateway موجود جزئياً) — ألغِ التفرعات if (gateway) المتناثرة في Api.kt."
  },
  {
   "id": "I111",
   "cat": "المزامنة والخادم",
   "text": "إعادة كتابة auth.php مع rate-limiting أقوى (login_throttle جديد — وسّعه لكل endpoints)."
  },
  {
   "id": "I112",
   "cat": "المزامنة والخادم",
   "text": "دعم المرفقات في المنتدى (صور مضغوطة)."
  },
  {
   "id": "I113",
   "cat": "المزامنة والخادم",
   "text": "نسخ احتياطي سحابي اختياري (Supabase/WebDAV) لمن لا يملك خادم Y-Dimensions."
  },
  {
   "id": "I114",
   "cat": "المزامنة والخادم",
   "text": "تقرير صحة الخادم من التطبيق (DiagnosticsScreen → diagnostics.php)."
  },
  {
   "id": "I115",
   "cat": "المزامنة والخادم",
   "text": "دعم عدة بيئات (staging/production) في config/environments.json مع تبديل سهل."
  },
  {
   "id": "I116",
   "cat": "المزامنة والخادم",
   "text": "إشعارات push حقيقية (FCM أو ntfy self-hosted) بدل الاستعلام الدوري."
  },
  {
   "id": "I117",
   "cat": "المزامنة والخادم",
   "text": "API عام موثّق (OpenAPI) للوحة الأم — PanelApiPage يوثّقه يدوياً اليوم."
  },
  {
   "id": "I118",
   "cat": "المزامنة والخادم",
   "text": "اختبار حمل بسيط للـsync (k6) ضمن CI الشهري."
  },
  {
   "id": "I119",
   "cat": "بنية الكود والجودة",
   "text": "تفكيك Store.kt (2,668 سطراً) إلى TasksRepo/MoneyRepo/HabitsRepo + use-cases قابلة للاختبار."
  },
  {
   "id": "I120",
   "cat": "بنية الكود والجودة",
   "text": "إدخال حقن التبعيات (Hilt أو manual DI) لفصل Api/Store عن Composables."
  },
  {
   "id": "I121",
   "cat": "بنية الكود والجودة",
   "text": "استبدال HttpURLConnection بـOkHttp/Retrofit + Moshi (أو kotlinx.serialization)."
  },
  {
   "id": "I122",
   "cat": "بنية الكود والجودة",
   "text": "توحيد معالجة الأخطاء: Result<T> sealed class بدل exceptions المتفرقة."
  },
  {
   "id": "I123",
   "cat": "بنية الكود والجودة",
   "text": "رفع التغطية: اختبارات MoneyMath/Store أولًا (خط النار المالي)."
  },
  {
   "id": "I124",
   "cat": "بنية الكود والجودة",
   "text": "Detekt + ktlint في CI (الشيفرة 38k سطراً بلا فاحص أسلوب)."
  },
  {
   "id": "I125",
   "cat": "بنية الكود والجودة",
   "text": "توثيق KDoc للواجهات العامة (الأسماء وحدها لا تكفي بعد 6 أشهر)."
  },
  {
   "id": "I126",
   "cat": "بنية الكود والجودة",
   "text": "حذف الكود الميت: SnapshotBackend legacy، المسارات غير المستعملة، الـimports الميتة (git history يظهر جولات حذف سابقة)."
  },
  {
   "id": "I127",
   "cat": "بنية الكود والجودة",
   "text": "فصل module للميزات (feature:gitbook كـandroid library مستقل)."
  },
  {
   "id": "I128",
   "cat": "بنية الكود والجودة",
   "text": "مخطط قاعدة بيانات للمستقبل: Room للبيانات العلائقية (المهام/المعاملات) بدل JSON."
  },
  {
   "id": "I129",
   "cat": "بنية الكود والجودة",
   "text": "استخدام kotlinx-datetime بدل java.time المتداخل يدوياً في Store."
  },
  {
   "id": "I130",
   "cat": "بنية الكود والجودة",
   "text": "واجهات Repository قابلة للمحاكاة لاختبارات التكامل (لا اختبارات UI حقيقية اليوم)."
  },
  {
   "id": "I131",
   "cat": "بنية الكود والجودة",
   "text": "سياسة إصدارات semantic + changelog generated من Conventional Commits."
  },
  {
   "id": "I132",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات screenshot (Paparazzi) لحماية نظام V3 من الانهيار البصري."
  },
  {
   "id": "I133",
   "cat": "بنية الكود والجودة",
   "text": "عقد API موحد بين التطبيق والخادم (JSON Schema tests في الطرفين)."
  },
  {
   "id": "I134",
   "cat": "بنية الكود والجودة",
   "text": "مراجعة أداء دورية (Macrobenchmark) ضمن دورة الإصدار."
  },
  {
   "id": "I135",
   "cat": "النمو والانتشار",
   "text": "صفحة هبوط بسيطة للمنتج (README فقط اليوم)."
  },
  {
   "id": "I136",
   "cat": "النمو والانتشار",
   "text": "فيديو تعريفي 60 ثانية من mockups ui-map."
  },
  {
   "id": "I137",
   "cat": "النمو والانتشار",
   "text": "نموذج انتظار (waitlist) لجمع أول 100 مستخدم مهتم."
  },
  {
   "id": "I138",
   "cat": "النمو والانتشار",
   "text": "حزمة Play Store: Data Safety + privacy policy (لا يوجد نص قانوني جاهز)."
  },
  {
   "id": "I139",
   "cat": "النمو والانتشار",
   "text": "برنامج إحالة (invite a friend) داخل اللعبة/المكافآت."
  },
  {
   "id": "I140",
   "cat": "النمو والانتشار",
   "text": "دعم اللغات: التركية/الإندونيسية (جماهير المحتملة للتطبيقات الإنتاجية)."
  },
  {
   "id": "I141",
   "cat": "النمو والانتشار",
   "text": "تفعيل Firebase App Distribution لنسخ تجريبية سريعة."
  },
  {
   "id": "I142",
   "cat": "النمو والانتشار",
   "text": "استطلاع رأي داخل التطبيق بعد 7 أيام استخدام."
  },
  {
   "id": "I143",
   "cat": "النمو والانتشار",
   "text": "شراكات محتوى: خطط تعلّم جاهزة من مصادر مفتوحة (learn/)."
  },
  {
   "id": "I144",
   "cat": "النمو والانتشار",
   "text": "مدونة تقنية توثّق رحلة البناء (SEO + ثقة)."
  },
  {
   "id": "I145",
   "cat": "إمكانية الوصول",
   "text": "contentDescription لكل الأيقونات (حالياً null في أغلب الشاشات)."
  },
  {
   "id": "I146",
   "cat": "إمكانية الوصول",
   "text": "دعم قارئ الشاشة TalkBack: ترتيب التركيز ومنطق RTL في MagicBookCard."
  },
  {
   "id": "I147",
   "cat": "إمكانية الوصول",
   "text": "أحجام خط ديناميكية (Font Scale) دون كسر التخطيط — اختبر على 200%."
  },
  {
   "id": "I148",
   "cat": "إمكانية الوصول",
   "text": "تباين ألوان أعلى في النغمات الثانوية (Theme.kt) وفق WCAG AA."
  },
  {
   "id": "I149",
   "cat": "إمكانية الوصول",
   "text": "أوضاع مبسطة (Simple mode): عناصر أكبر ونصوص أوضح لكبار السن."
  },
  {
   "id": "I150",
   "cat": "إمكانية الوصول",
   "text": "اختصارات TalkBack مخصصة للإجراءات السريعة (إضافة مهمة/ماء)."
  }
 ],
 "ideaCategories": [
  "واجهة المستخدم وتجربة الاستخدام",
  "ميزات جديدة",
  "الأداء",
  "الذكاء الاصطناعي",
  "الأتمتة",
  "الأمان والخصوصية",
  "المزامنة والخادم",
  "بنية الكود والجودة",
  "النمو والانتشار",
  "إمكانية الوصول"
 ],
 "adminModules": {
  "tables": [
   {
    "id": "T01",
    "name": "users",
    "src": "migrations/001_init.sql",
    "desc": "الجدول الموحد لكل التطبيقات — أي تغيير يجب أن يتوافق مع قاعدة لوحة الأم (لا جدول مستخدمين خاص)."
   },
   {
    "id": "T02",
    "name": "admin/developer_accounts",
    "src": "migrations/002_admin.sql",
    "desc": "المشرفون والمطورون وصلاحياتهم (devmode tests تعتمد عليه)."
   },
   {
    "id": "T03",
    "name": "devices",
    "src": "migrations/003_devices.sql",
    "desc": "الأجهزة المرتبطة بالحسابات (deviceUid + آخر ظهور + سحب الوصول)."
   },
   {
    "id": "T04",
    "name": "devmode/tests",
    "src": "migrations/004_devmode.sql",
    "desc": "نتائج اختبارات المطور اليدوية المرفوعة من التطبيق."
   },
   {
    "id": "T05",
    "name": "journal",
    "src": "migrations/005_journal.sql",
    "desc": "المذكرات المزامنة (JournalSync)."
   },
   {
    "id": "T06",
    "name": "learning plans",
    "src": "migrations/006_learning.sql",
    "desc": "الخطط التعليمية المرفوعة (learning.php upload/ready)."
   },
   {
    "id": "T07",
    "name": "reward_tasks",
    "src": "migrations/007_reward_tasks.sql",
    "desc": "مهام المكافآت والمطالبات (rewards.php list/claim)."
   },
   {
    "id": "T08",
    "name": "money currencies",
    "src": "migrations/008_money_currencies.sql",
    "desc": "عملة وملاحظة ومصدر السجل المالي (يجب أن يعكس عملات المحافظ: YER/SAR/USD...)."
   },
   {
    "id": "T09",
    "name": "login_throttle + password_resets",
    "src": "migrations/009_security.sql",
    "desc": "تحصين الدخول واسترجاع كلمة المرور (SHA-256، 30 دقيقة، مرة واحدة)."
   }
  ],
  "endpoints": [
   {
    "id": "E01",
    "name": "auth.php (register/login/forgot/logout)",
    "desc": "المصادقة الأساسية + استرجاع كلمة المرور (SMTP ناقص)."
   },
   {
    "id": "E02",
    "name": "sync.php",
    "desc": "مزامنة الحالة الكاملة (state.json) — أكبر نقطة تكامل."
   },
   {
    "id": "E03",
    "name": "forum.php",
    "desc": "المنتدى (threads/posts/new)."
   },
   {
    "id": "E04",
    "name": "shop.php",
    "desc": "المتجر (list/buy)."
   },
   {
    "id": "E05",
    "name": "rewards.php",
    "desc": "المكافآت (list/claim/send_code/verify_email)."
   },
   {
    "id": "E06",
    "name": "raids.php",
    "desc": "الغزوات (info/checkin)."
   },
   {
    "id": "E07",
    "name": "license.php",
    "desc": "تفعيل التراخيص."
   },
   {
    "id": "E08",
    "name": "vault.php",
    "desc": "خزنة الخادم (GET/POST/DELETE client items)."
   },
   {
    "id": "E09",
    "name": "devices.php",
    "desc": "الأجهزة (list/revoke)."
   },
   {
    "id": "E10",
    "name": "content.php",
    "desc": "مانيفست المحتوى الديناميكي (manifest)."
   },
   {
    "id": "E11",
    "name": "devmode.php",
    "desc": "حالة المطور والاختبارات (verify developer_accounts)."
   },
   {
    "id": "E12",
    "name": "diagnostics.php",
    "desc": "مطابقة التشخيص (match)."
   },
   {
    "id": "E13",
    "name": "learning.php",
    "desc": "رفع/جاهزية خطط التعلم."
   },
   {
    "id": "E14",
    "name": "announcements.php",
    "desc": "الإعلانات."
   },
   {
    "id": "E15",
    "name": "requirements.php",
    "desc": "متطلبات التطبيقات."
   },
   {
    "id": "E16",
    "name": "gateway /api/v1/*",
    "desc": "بوابة لوحة الأم (X-App-Token): auth/sync/forum/shop/devices/licenses/status/devmode."
   }
  ],
  "features": [
   {
    "id": "F01",
    "name": "لوحة التحكم 18 تبويباً",
    "desc": "server/public/panel/index.php — أي شاشة جديدة في التطبيق تحتاج تبويب/عمود مقابل."
   },
   {
    "id": "F02",
    "name": "releases.json",
    "desc": "مصدره config/releases.json (لا تعدّل المولَّد مباشرة — سبب فشل سابق)."
   },
   {
    "id": "F03",
    "name": "حزمة الأم-لوحة ZIP",
    "desc": "docs/mother-panel/y-dimensions-mother-panel.zip — توليد حرفي (ZIP_STORED) منذ إصلاح الانحراف."
   },
   {
    "id": "F04",
    "name": "لوحة y-dimensions التابعة",
    "desc": "server/public/boards/y-dimensions/ + MAP.json — تُثبَّت بـ mother_panel.install.map."
   },
   {
    "id": "F05",
    "name": "بيئات التشغيل",
    "desc": "config/environments.json (apiBaseUrl) ينعكس على APK و panel/data."
   },
   {
    "id": "F06",
    "name": "اختبارات اللوحة",
    "desc": "panel_security_test.php + panel_browser_test.cjs + panel_integration_test.py — أي تغيير API يجب أن يحدّثها."
   }
  ]
 }
};
