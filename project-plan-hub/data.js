// بيانات موقع الخطة التفاعلي — مولّدة آلياً من tools/build_data.py (لا تعدّل يدوياً)
window.YD_DATA = {
 "meta": {
  "app": "Y- Dimensions",
  "version": "0.25.8 (versionCode 34)",
  "builtFrom": "ui-map.json (92 شاشة بمعاينات HTML حية) + تحليل الشيفرة الفعلي (38,000+ سطراً Kotlin)",
  "generatedAt": "2026-12-08"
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
     "goto": "AccountScreen",
     "x": 92,
     "y": 5
    },
    {
     "name": "HomeSettingsButton",
     "type": "IconButton",
     "note": "أيقونة الترس — تفتح SettingsScreen.",
     "goto": "SettingsScreen",
     "x": 7,
     "y": 5
    },
    {
     "name": "V3Hero",
     "type": "Card",
     "note": "بطاقة البطل: حلقة V3Ring بنسبة الإنجاز والمستوى والرتبة وشريط XP.",
     "goto": "PathScreen",
     "x": 50,
     "y": 16
    },
    {
     "name": "TodayTasksSection",
     "type": "SectionHeader",
     "note": "عنوان «مهام اليوم» مع إجراء «عرض الكل».",
     "goto": "TasksScreen",
     "x": 50,
     "y": 38
    },
    {
     "name": "WaterHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة الماء مع زر إضافة سريع.",
     "goto": "WaterScreen",
     "x": 80,
     "y": 69
    },
    {
     "name": "FaithHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة العبادات مع إضافة الصلاة التالية.",
     "goto": "FaithScreen",
     "x": 50,
     "y": 69
    },
    {
     "name": "SleepHabitTile",
     "type": "V3HabitTile",
     "note": "بلاطة النوم — تفتح شاشة النوم.",
     "goto": "SleepScreen",
     "x": 20,
     "y": 69
    },
    {
     "name": "TodayStatsRow",
     "type": "V3Row",
     "note": "صفّ «الإحصاءات» يفتح StatsScreen.",
     "goto": "StatsScreen",
     "x": 50,
     "y": 79
    },
    {
     "name": "HomeQuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + عائم يفتح BottomSheet الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen",
     "x": 87.5,
     "y": 96
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen",
     "x": 37.5,
     "y": 96
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab",
     "x": 12.5,
     "y": 96
    },
    {
     "name": "HomeTopAppBar",
     "type": "TopAppBar",
     "note": "شريط علوي شفاف: صورة الحساب، التحية «أهلاً، يوسف»، وزر الإعدادات.",
     "goto": "",
     "x": 50,
     "y": 5
    },
    {
     "name": "TodayEnergyRow",
     "type": "V3Row",
     "note": "الطاقة الحالية/القصوى؛ الضغط يستريح إذا لم تكن ممتلئة.",
     "goto": "",
     "x": 50,
     "y": 30
    },
    {
     "name": "TodayTaskRows",
     "type": "V3CheckRow",
     "note": "أول 3 مهام مع علامة إنجاز ونقطة أولوية؛ التبديل ينقص الطاقة.",
     "goto": "",
     "x": 50,
     "y": 48
    },
    {
     "name": "TodayHabitsSection",
     "type": "SectionHeader",
     "note": "عنوان «العادات».",
     "goto": "",
     "x": 50,
     "y": 62
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>أهلاً، يوسف</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><div class=\"topbar-title\"><h1>أهلاً، يوسف</h1></div><button class=\"avatar\" data-goto=\"AccountScreen\">ي</button><span class=\"sp\"></span><button class=\"iconbtn\" data-goto=\"SettingsScreen\">⚙</button></div><div class=\"body\">\n<div class=\"card\" style=\"background:linear-gradient(135deg,#6C4CF1,#3A2C80);color:#fff;border:0\">\n  <div style=\"display:flex;align-items:center;gap:18px\">\n    <div style=\"width:84px;height:84px;border-radius:50%;border:9px solid rgba(255,255,255,.35);display:grid;place-items:center;font-weight:800;font-size:17px;background:rgba(255,255,255,.12)\">3/8</div>\n    <div style=\"flex:1;display:grid;gap:6px\">\n      <b style=\"font-size:16px\">تقدّم اليوم 3/8</b>\n      <span style=\"font-size:12px;opacity:.9\">المستوى 12 · حكيم</span>\n      <div class=\"bar\" style=\"background:rgba(255,255,255,.25)\"><i style=\"width:64%;background:#E9E3FF\"></i></div>\n      <span style=\"font-size:11px;opacity:.9\">التالي: أسطوري · 120 XP</span>\n    </div>\n  </div>\n</div>\n<div class=\"group\"><div class=\"row\"><span class=\"ic\">⚡</span><div class=\"txt\"><b>الطاقة</b><span>7 من 10 — اضغط للاستراحة</span></div></div></div>\n<div class=\"sec\" style=\"display:flex;justify-content:space-between\">مهام اليوم <a href=\"#\" style=\"font-size:12px\" data-goto=\"TasksScreen\">عرض الكل</a></div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>مراجعة التقرير</b><span>أولوية عالية</span></div><span class=\"pill\">+15</span></div>\n  <div class=\"row\"><span class=\"ic\">○</span><div class=\"txt\"><b>تمرين 20 دقيقة</b><span>أولوية عادية</span></div><span class=\"pill\">+10</span></div>\n  <div class=\"row\"><span class=\"ic\">○</span><div class=\"txt\"><b>قراءة صفحتين</b><span>أولوية منخفضة</span></div><span class=\"pill\">+5</span></div>\n</div>\n<div class=\"sec\">العادات</div>\n<div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr)\">\n  <button class=\"tile\" data-goto=\"WaterScreen\"><span class=\"sym\">💧</span><b>الماء</b><span style=\"font-size:12px\">3 / 8</span><span class=\"progress\"><i style=\"width:37%\"></i></span><span style=\"font-size:11px\">أضف واحداً</span></button>\n  <button class=\"tile\" data-goto=\"FaithScreen\"><span class=\"sym\">⭐</span><b>العبادات</b><span style=\"font-size:12px\">2 / 5</span><span class=\"progress\"><i style=\"width:40%;background:#9A741F\"></i></span><span style=\"font-size:11px\">أضف واحداً</span></button>\n  <button class=\"tile\" data-goto=\"SleepScreen\"><span class=\"sym\">🌙</span><b>النوم</b><span style=\"font-size:12px\">6.5 س</span><span class=\"progress\"><i style=\"width:81%\"></i></span><span style=\"font-size:11px\">افتح</span></button>\n</div>\n<div class=\"group\"><div class=\"row\" data-goto=\"StatsScreen\"><span class=\"ic\">📊</span><div class=\"txt\"><b>الإحصاءات</b><span>نسبة الإنجاز</span></div></div></div>\n<div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr)\">\n  <div class=\"tile\" style=\"cursor:default\"><b style=\"font-size:22px\">5</b><span style=\"font-size:11px\">مفتوحة</span></div>\n  <div class=\"tile\" style=\"cursor:default\"><b style=\"font-size:22px\">3</b><span style=\"font-size:11px\">منجزة</span></div>\n  <div class=\"tile\" style=\"cursor:default\"><b style=\"font-size:22px\">38%</b><span style=\"font-size:11px\">النسبة</span></div>\n</div>\n</div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button><a data-goto=\"PathScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">مسار الترقّي</a><nav class=\"bottomnav\"><button class=\"on\" data-goto=\"HomeScreen\">اليوم</button><button data-goto=\"TasksScreen\">المهام</button><button data-goto=\"MoneyScreen\">المال</button><button data-goto=\"ToolsTab\">الأدوات</button></nav></div></body></html>",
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
     "goto": "HomeScreen",
     "x": 50,
     "y": 62
    },
    {
     "name": "AccountSwitcher",
     "type": "AccountSwitcher",
     "note": "قائمة الحسابات المحفوظة + إضافة/خروج/إعادة مصادقة.",
     "goto": "AccountsScreen",
     "x": 50,
     "y": 88
    },
    {
     "name": "AuthModeChips",
     "type": "V3Chip",
     "note": "شرائح دخول/تسجيل تتحكم بإظهار حقل الاسم.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "ServerUrlField",
     "type": "OutlinedTextField",
     "note": "عنوان الخادم الذي يُطبَّع عبر Api.normalizeBase.",
     "goto": "",
     "x": 50,
     "y": 22
    },
    {
     "name": "AppTokenField",
     "type": "OutlinedTextField",
     "note": "رمز التطبيق المشترك.",
     "goto": "",
     "x": 50,
     "y": 29
    },
    {
     "name": "HealthCheckButton",
     "type": "OutlinedButton",
     "note": "يستدعي Api.health ويعرض الحالة.",
     "goto": "",
     "x": 50,
     "y": 36
    },
    {
     "name": "EmailTextField",
     "type": "OutlinedTextField",
     "note": "بريد المستخدم.",
     "goto": "",
     "x": 50,
     "y": 45
    },
    {
     "name": "PasswordTextField",
     "type": "OutlinedTextField",
     "note": "كلمة المرور مع إخفاء الأحرف.",
     "goto": "",
     "x": 50,
     "y": 53
    },
    {
     "name": "AuthStatusCard",
     "type": "InfoCard",
     "note": "يعرض أخطاء المصادقة أو نجاح الحفظ.",
     "goto": "",
     "x": 50,
     "y": 70
    },
    {
     "name": "AuthDeviceText",
     "type": "Text",
     "note": "ماركة وموديل الجهاز المرسل للخادم.",
     "goto": "",
     "x": 50,
     "y": 75
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"body\"><div class=\"card\" style=\"display:grid;gap:8px\"><b style=\"font-size:14px\">ماذا يحدث عند الدخول؟</b>\n<ul style=\"margin:0;padding-inline-start:18px;font-size:12px;line-height:1.9;color:#5E5A6E\"><li>يُحفظ الرمز في التخزين المحلي المشفّر.</li><li>تُرفع بيانات الجهاز (الماركة والموديل) لتسمية الجلسة.</li><li>تتزامن حالتك مع خادمك إن كان متاحاً.</li></ul></div>\n<h2 style=\"margin:0;font-size:22px;text-align:center\">الدخول إلى Y-Dimension</h2>\n<p style=\"margin:0;font-size:13px;text-align:center;color:#5E5A6E\">سجّل دخولك أو أنشئ حساباً على خادمك.</p>\n<div style=\"display:flex;gap:8px\"><button class=\"chip on\" style=\"flex:1\">دخول</button><button class=\"chip\" style=\"flex:1\">تسجيل جديد</button></div>\n<div class=\"field\"><label>عنوان الخادم</label><input value=\"https://api.y-dimensions.example\"></div>\n<div class=\"field\"><label>رمز التطبيق</label><input value=\"••••••••\"></div>\n<button class=\"btn outline block\">فحص الاتصال</button>\n<div class=\"field\"><label>البريد الإلكتروني</label><input value=\"yswef@example.com\" type=\"email\"></div>\n<div class=\"field\"><label>كلمة المرور</label><input value=\"••••••••\" type=\"password\"></div>\n<button class=\"btn block\" data-goto=\"HomeScreen\">دخول</button>\n<div class=\"note\">أدخل بيانات صحيحة للاتصال بالخادم.</div>\n<p style=\"font-size:11px;color:#5E5A6E;margin:0;text-align:center\">الجهاز: manufacturer model</p>\n<div class=\"sec2 sec\">تبديل الحساب</div>\n<div class=\"group\"><div class=\"row\"><div class=\"txt\"><b>الحسابات المحفوظة</b><span>اضغط لاختيار حساب أو إضافة آخر</span></div><span class=\"pill\">2</span></div></div>\n</div></div><a data-goto=\"AccountsScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">قائمة الحسابات المحفوظة + إضافة/خروج/إعادة مصادقة.</a></body></html>",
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
     "goto": "HomeScreen",
     "x": 50,
     "y": 82
    },
    {
     "name": "RegisterMentorHeader",
     "type": "Row",
     "note": "صورة دائرية 78dp + عنوان ووصف المعلمة.",
     "goto": "",
     "x": 50,
     "y": 12
    },
    {
     "name": "ProfileFields",
     "type": "Form",
     "note": "حقول الاسم/العمر + شرائح الهدف + شرائح الفريق (2 لكل صف).",
     "goto": "",
     "x": 50,
     "y": 42
    },
    {
     "name": "NameTextField",
     "type": "TextField",
     "note": "OutlinedTextField لاسم المستخدم، سطر واحد.",
     "goto": "",
     "x": 50,
     "y": 26
    },
    {
     "name": "AgeTextField",
     "type": "TextField",
     "note": "OutlinedTextField رقمي يُتحقق منه 10..99.",
     "goto": "",
     "x": 50,
     "y": 34
    },
    {
     "name": "GoalChipRow",
     "type": "Chip",
     "note": "LazyRow لشرائح اختيار الهدف.",
     "goto": "",
     "x": 50,
     "y": 42
    },
    {
     "name": "TeamChipGrid",
     "type": "Chip",
     "note": "شرائح الفريق بصفوف ثنائية بوزن متساوٍ.",
     "goto": "",
     "x": 50,
     "y": 52
    },
    {
     "name": "RegisterErrorText",
     "type": "Text",
     "note": "رسالة تحقق حمراء عند إدخال غير صالح.",
     "goto": "",
     "x": 50,
     "y": 89
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"body\">\n<div style=\"display:flex;align-items:center;gap:14px\">\n  <div style=\"width:78px;height:78px;border-radius:50%;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;font-size:38px\">🧕</div>\n  <div><b style=\"font-size:16px\">المعلمة نور ترحّب بك</b>\n  <p style=\"margin:2px 0 0;font-size:12px;color:#5E5A6E\">عرّفني عليك لنبدأ رحلتك في البُعد.</p></div>\n</div>\n<div class=\"card\" style=\"display:grid;gap:12px\">\n  <div class=\"field\"><label>اسمك</label><input value=\"يوسف\"></div>\n  <div class=\"field\"><label>عمرك</label><input value=\"24\" inputmode=\"numeric\"></div>\n  <div><div class=\"sec\" style=\"margin:0 0 8px\">هدفك</div>\n    <div style=\"display:flex;gap:8px;overflow:auto\"><button class=\"chip on\">الانضباط</button><button class=\"chip\">الصحة</button><button class=\"chip\">التعلّم</button><button class=\"chip\">المال</button></div>\n  </div>\n  <div><div class=\"sec\" style=\"margin:0 0 8px\">فريقك</div>\n    <div class=\"grid\"><button class=\"chip\">المحاربون</button><button class=\"chip on\">الحكماء</button><button class=\"chip\">المستكشفون</button><button class=\"chip\">البنّاؤون</button></div>\n  </div>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>بياناتك محلية</b><span>لا تُرسل تلقائياً إلى أي خادم</span></div></div>\n  <div class=\"row\"><span class=\"ic\">🎯</span><div class=\"txt\"><b>الهدف يحدد بدايتك</b><span>الانضباط / الصحة / التعلّم / المال</span></div></div>\n  <div class=\"row\"><span class=\"ic\">🛡</span><div class=\"txt\"><b>الفريق يحدد رتبتك الأولى</b><span>المحاربون / الحكماء / المستكشفون / البنّاؤون</span></div></div>\n</div>\n<button class=\"btn block\" data-goto=\"HomeScreen\">حفظ والبدء</button>\n<p style=\"font-size:12px;color:#C03943;margin:0\">العمر يجب أن يكون بين 10 و99.</p>\n</div></div></body></html>",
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
     "goto": "RegisterScreen",
     "x": 14,
     "y": 4
    },
    {
     "name": "OnboardingBackgroundImage",
     "type": "Image",
     "note": "صورة المعلمة نور مع تدرّج ليلي وتلألؤ نجمي وتأثير Reveal.",
     "goto": "",
     "x": 50,
     "y": 20
    },
    {
     "name": "OnboardingAppName",
     "type": "Text",
     "note": "اسم التطبيق بالذهبي أعلى الشاشة.",
     "goto": "",
     "x": 82,
     "y": 4
    },
    {
     "name": "MentorCard",
     "type": "Card",
     "note": "بطاقة الحوار: اسم المعلمة + زر الصوت + النص المكتوب تدريجياً.",
     "goto": "",
     "x": 50,
     "y": 58
    },
    {
     "name": "MentorVoiceButton",
     "type": "IconButton",
     "note": "يشغّل المقطع الصوتي R.raw.nour_intro.",
     "goto": "",
     "x": 16,
     "y": 50
    },
    {
     "name": "OnboardingStepDots",
     "type": "Row",
     "note": "أربعة مؤشرات: الحالي عريض 22dp والمنجز ذهبي.",
     "goto": "",
     "x": 78,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"body\">\n<div style=\"position:relative;margin:-8px -16px 0;height:296px;overflow:hidden;border-radius:0 0 26px 26px;background:linear-gradient(180deg,#1B1030,#07030F)\">\n  <div style=\"position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,rgba(242,212,138,.28),transparent 62%)\"></div>\n  <div style=\"position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-size:96px\">🧕</div>\n  <div style=\"position:absolute;left:0;right:0;bottom:0;padding:14px 4px\"><span class=\"pill\" style=\"background:rgba(255,209,102,.16);color:#FFD166\">Y-Dimension</span></div>\n</div>\n<div class=\"card\" style=\"margin-top:-26px;position:relative;background:rgba(18,10,36,.96);border:1px solid rgba(255,209,102,.35);color:#fff\">\n  <div style=\"display:flex;align-items:center;gap:8px;margin-bottom:10px\">\n    <span style=\"font-size:18px\">✨</span><b style=\"color:#FFD166;flex:1\">المعلمة نور</b>\n    <button class=\"iconbtn\" style=\"color:#FFD166\">▶</button>\n  </div>\n  <p style=\"margin:0;min-height:84px;line-height:1.7\">أهلاً بك في Y-Dimension. أنا نور، معلّمتك في هذا العالم.</p>\n  <div style=\"display:flex;gap:6px;margin-top:10px;flex-wrap:wrap\">\n    <span class=\"pill\" style=\"background:rgba(255,209,102,.16);color:#FFD166\">درس 1 من 4</span>\n    <span class=\"pill\" style=\"background:rgba(255,255,255,.10);color:#fff\">الأبعاد</span>\n    <span class=\"pill\" style=\"background:rgba(255,255,255,.10);color:#fff\">العادات</span>\n  </div>\n</div>\n<div class=\"card\" style=\"background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#fff\">\n  <b style=\"font-size:13px;color:#FFD166\">ما ستتعلمه</b>\n  <ul style=\"margin:8px 0 0;padding-inline-start:18px;font-size:12px;line-height:1.9;opacity:.92\">\n    <li>تبني عادات صغيرة كل يوم</li><li>تربح نقاطاً وترتقي في الرتب</li><li>تربط صحتك وتعلّمك وعباداتك في مكان واحد</li>\n  </ul>\n</div>\n<div style=\"display:flex;align-items:center;gap:6px;margin-top:12px\">\n  <span style=\"width:22px;height:6px;border-radius:3px;background:#FFD166\"></span>\n  <span style=\"width:6px;height:6px;border-radius:3px;background:#FFD166\"></span>\n  <span style=\"width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.25)\"></span>\n  <span style=\"width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.25)\"></span>\n  <span style=\"flex:1\"></span>\n  <button class=\"btn\" style=\"background:#FFD166;color:#2A1300\" data-goto=\"RegisterScreen\">التالي</button>\n</div>\n</div></div></body></html>",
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
     "goto": "OnboardingScreen",
     "x": 50,
     "y": 89
    },
    {
     "name": "IntroCanvas",
     "type": "Canvas",
     "note": "خلفية متحركة: تدرج ليلي + 64 نجمة + حلقة ذهبية/بنفسجية دوارة + 12 نقطة مدارية تتوسّع مع الانتقال.",
     "goto": "",
     "x": 50,
     "y": 34
    },
    {
     "name": "IntroTitleText",
     "type": "Text",
     "note": "عنوان التطبيق 34sp ذهبي بتباعد 7sp وتأثير ظهور خلال 1.4 ثانية.",
     "goto": "",
     "x": 50,
     "y": 46
    },
    {
     "name": "IntroTaglineText",
     "type": "Text",
     "note": "الشعار «بُعدك السحري يبدأ من هنا» بخط bodyLarge أبيض شفاف.",
     "goto": "",
     "x": 50,
     "y": 51
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"body\">\n<div style=\"position:fixed;inset:0;background:linear-gradient(180deg,#06040F,#191036 55%,#06040F);z-index:-1\"></div>\n<div style=\"position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);width:250px;height:250px;border-radius:50%;background:radial-gradient(circle,rgba(124,92,255,.34),transparent 70%)\"></div>\n<div style=\"position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);width:190px;height:190px;border-radius:50%;border:2px solid rgba(185,166,255,.55);box-shadow:0 0 0 1px rgba(242,212,138,.25) inset\"></div>\n<div style=\"position:fixed;left:50%;top:34%;transform:translate(-50%,-50%) rotate(-38deg);width:190px;height:190px;border-radius:50%;border:5px solid transparent;border-top-color:#F2D48A\"></div>\n<div style=\"min-height:100vh;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:32px\">\n  <h1 style=\"color:#F2D48A;font-size:34px;letter-spacing:7px;margin:0;font-weight:800\">Y-DIMENSION</h1>\n  <p style=\"color:rgba(255,255,255,.82);font-size:16px;margin:0\">بُعدك السحري يبدأ من هنا</p>\n  <div style=\"width:64px;height:2px;background:linear-gradient(90deg,transparent,#F2D48A,transparent);margin-top:12px\"></div>\n</div>\n<div style=\"position:fixed;left:0;right:0;bottom:40px;max-width:412px;margin:0 auto;padding:0 32px;display:grid;gap:12px;justify-items:center\">\n  <div style=\"width:100%;height:4px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden\"><i style=\"display:block;height:100%;width:62%;background:#F2D48A\"></i></div>\n  <button class=\"backbtn\" style=\"background:transparent;color:rgba(255,255,255,.8);font-weight:700\" data-goto=\"OnboardingScreen\">تخطي</button>\n</div>\n</div></div></body></html>",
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
     "goto": "WaterScreen",
     "x": 50,
     "y": 21
    },
    {
     "name": "ToolGroupCardMoney",
     "type": "ToolGroupCard",
     "note": "مجموعة المال: المحافظ + المال المتقدّم.",
     "goto": "WalletsScreen",
     "x": 50,
     "y": 32
    },
    {
     "name": "ToolGroupCardHealth",
     "type": "ToolGroupCard",
     "note": "مجموعة الصحة: أبعاد الحياة + التمارين.",
     "goto": "WorkoutsScreen",
     "x": 50,
     "y": 42
    },
    {
     "name": "ToolGroupCardDevice",
     "type": "ToolGroupCard",
     "note": "مجموعة الجهاز: الاستخدام والحجب والنطاقات والإشعارات والخزنة.",
     "goto": "DeviceUsageScreen",
     "x": 50,
     "y": 52
    },
    {
     "name": "LinkSleepScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SleepScreen.",
     "goto": "SleepScreen",
     "x": 50,
     "y": 12.4
    },
    {
     "name": "LinkFaithScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FaithScreen.",
     "goto": "FaithScreen",
     "x": 50,
     "y": 14.8
    },
    {
     "name": "LinkLibraryScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LibraryScreen.",
     "goto": "LibraryScreen",
     "x": 50,
     "y": 17.3
    },
    {
     "name": "NavBarTasks",
     "type": "NavigationBarItem",
     "note": "تبويب «المهام» في شريط التنقل السفلي.",
     "goto": "TasksScreen",
     "x": 62.5,
     "y": 96
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen",
     "x": 37.5,
     "y": 96
    },
    {
     "name": "LinkJournalScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى JournalScreen.",
     "goto": "JournalScreen",
     "x": 50,
     "y": 24.5
    },
    {
     "name": "LinkAdhkarScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AdhkarScreen.",
     "goto": "AdhkarScreen",
     "x": 50,
     "y": 27
    },
    {
     "name": "LinkWatchScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى WatchScreen.",
     "goto": "WatchScreen",
     "x": 50,
     "y": 29.4
    },
    {
     "name": "LinkLearnScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LearnScreen.",
     "goto": "LearnScreen",
     "x": 50,
     "y": 31.8
    },
    {
     "name": "LinkLifeScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LifeScreen.",
     "goto": "LifeScreen",
     "x": 50,
     "y": 34.2
    },
    {
     "name": "LinkGameScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GameScreen.",
     "goto": "GameScreen",
     "x": 50,
     "y": 36.7
    },
    {
     "name": "LinkRewardsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى RewardsScreen.",
     "goto": "RewardsScreen",
     "x": 50,
     "y": 39.1
    },
    {
     "name": "LinkShopScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ShopScreen.",
     "goto": "ShopScreen",
     "x": 50,
     "y": 41.5
    },
    {
     "name": "LinkRaidsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى RaidsScreen.",
     "goto": "RaidsScreen",
     "x": 50,
     "y": 43.9
    },
    {
     "name": "LinkProfileScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ProfileScreen.",
     "goto": "ProfileScreen",
     "x": 50,
     "y": 46.4
    },
    {
     "name": "LinkSkinScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SkinScreen.",
     "goto": "SkinScreen",
     "x": 50,
     "y": 48.8
    },
    {
     "name": "LinkBlockerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى BlockerScreen.",
     "goto": "BlockerScreen",
     "x": 50,
     "y": 51.2
    },
    {
     "name": "LinkFirewallScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FirewallScreen.",
     "goto": "FirewallScreen",
     "x": 50,
     "y": 53.6
    },
    {
     "name": "LinkDeviceNotificationsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DeviceNotificationsScreen.",
     "goto": "DeviceNotificationsScreen",
     "x": 50,
     "y": 56.1
    },
    {
     "name": "LinkVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى VaultScreen.",
     "goto": "VaultScreen",
     "x": 50,
     "y": 58.5
    },
    {
     "name": "LinkDeviceProScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DeviceProScreen.",
     "goto": "DeviceProScreen",
     "x": 50,
     "y": 60.9
    },
    {
     "name": "LinkGitBookScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitBookScreen.",
     "goto": "GitBookScreen",
     "x": 50,
     "y": 63.3
    },
    {
     "name": "LinkAccountsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AccountsScreen.",
     "goto": "AccountsScreen",
     "x": 50,
     "y": 65.8
    },
    {
     "name": "LinkSiblingAppsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى SiblingAppsScreen.",
     "goto": "SiblingAppsScreen",
     "x": 50,
     "y": 68.2
    },
    {
     "name": "LinkForumScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى ForumScreen.",
     "goto": "ForumScreen",
     "x": 50,
     "y": 70.6
    },
    {
     "name": "LinkAlarmScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AlarmScreen.",
     "goto": "AlarmScreen",
     "x": 50,
     "y": 73
    },
    {
     "name": "LinkLicenseScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى LicenseScreen.",
     "goto": "LicenseScreen",
     "x": 50,
     "y": 75.5
    },
    {
     "name": "LinkDevmodeScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DevmodeScreen.",
     "goto": "DevmodeScreen",
     "x": 50,
     "y": 77.9
    },
    {
     "name": "LinkTestsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى TestsScreen.",
     "goto": "TestsScreen",
     "x": 50,
     "y": 80.3
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen",
     "x": 87.5,
     "y": 96
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab",
     "x": 12.5,
     "y": 96
    },
    {
     "name": "ToolsSearchField",
     "type": "OutlinedTextField",
     "note": "بحث فوري في كل الكتب؛ زر مسح عند وجود نص.",
     "goto": "",
     "x": 50,
     "y": 9
    },
    {
     "name": "ToolsSubtitle",
     "type": "Text",
     "note": "وصف مختصر أسفل البحث.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "ToolsSectionHeader",
     "type": "V3SectionHeader",
     "note": "عنوان القسم (الأساسيات/اليومية/اللعب/الجهاز/المزيد).",
     "goto": "",
     "x": 50,
     "y": 65
    },
    {
     "name": "MagicBookOpenDialog",
     "type": "Dialog",
     "note": "حوار «فتح الكتاب» مع تأثير الانتقال قبل التنقل.",
     "goto": "",
     "x": 50,
     "y": 50
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الأدوات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><div class=\"topbar-title\"><h1>الأدوات</h1></div></div><div class=\"body\">\n<div style=\"display:grid;gap:8px\">\n  <div class=\"field\"><input placeholder=\"🔍 ابحث عن أداة...\" value=\"\"></div>\n  <p style=\"margin:0;font-size:12px;color:#5E5A6E\">كل أدواتك في مكان واحد — رتّبها كما تحب.</p>\n</div>\n<div style=\"display:flex;gap:8px;margin-top:2px\">\n  <button class=\"tile\" style=\"flex:1\" data-goto=\"WaterScreen\"><span class=\"sym\">💧</span><b>الماء</b></button>\n  <button class=\"tile\" style=\"flex:1\" data-goto=\"SleepScreen\"><span class=\"sym\">🌙</span><b>النوم</b></button>\n  <button class=\"tile\" style=\"flex:1\" data-goto=\"FaithScreen\"><span class=\"sym\">⭐</span><b>العبادات</b></button>\n  <button class=\"tile\" style=\"flex:1\" data-goto=\"LibraryScreen\"><span class=\"sym\">📚</span><b>المكتبة</b></button>\n</div>\n<div class=\"sec\">مجموعات الأدوات</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"WalletsScreen\"><span class=\"ic\">🛒</span><div class=\"txt\"><b>المال</b><span>المحافظ والميزانية</span></div></div>\n  <div class=\"row\" data-goto=\"WorkoutsScreen\"><span class=\"ic\">🏋️</span><div class=\"txt\"><b>الصحة</b><span>التمارين واللياقة</span></div></div>\n  <div class=\"row\" data-goto=\"DeviceUsageScreen\"><span class=\"ic\">📱</span><div class=\"txt\"><b>الجهاز</b><span>الاستخدام والحجب والأمان</span></div></div>\n</div>\n<div class=\"sec\">الأساسيات</div><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr);gap:10px\"><button class=\"book\" style=\"background:linear-gradient(135deg,#7B2FF7,#3B0F86)\" data-goto=\"TasksScreen\"><span class=\"sym\">✧</span><b>المهام</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#F7B733,#9C5C00)\" data-goto=\"MoneyScreen\"><span class=\"sym\">✧</span><b>المال</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#FF5F6D,#8E0F28)\" data-goto=\"WorkoutsScreen\"><span class=\"sym\">✧</span><b>التمارين</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#00C6FF,#005E9E)\" data-goto=\"JournalScreen\"><span class=\"sym\">✧</span><b>المذكرات</b></button></div><div class=\"sec\">اليومية</div><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr);gap:10px\"><button class=\"book\" style=\"background:linear-gradient(135deg,#22D3EE,#0B5C86)\" data-goto=\"WaterScreen\"><span class=\"sym\">✧</span><b>الماء</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#6A5CFF,#2A1B7A)\" data-goto=\"SleepScreen\"><span class=\"sym\">✧</span><b>النوم</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#10B981,#046B4A)\" data-goto=\"FaithScreen\"><span class=\"sym\">✧</span><b>العبادات</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#047857,#022C22)\" data-goto=\"AdhkarScreen\"><span class=\"sym\">✧</span><b>الأذكار</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#EC4899,#831843)\" data-goto=\"WatchScreen\"><span class=\"sym\">✧</span><b>مراقبة الشاشة</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#84CC16,#3F6212)\" data-goto=\"LearnScreen\"><span class=\"sym\">✧</span><b>التعلّم</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#D97706,#7C2D12)\" data-goto=\"LibraryScreen\"><span class=\"sym\">✧</span><b>المكتبة</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#0F766E,#042F2E)\" data-goto=\"LifeScreen\"><span class=\"sym\">✧</span><b>أبعاد الحياة</b></button></div><div class=\"sec\">اللعب</div><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr);gap:10px\"><button class=\"book\" style=\"background:linear-gradient(135deg,#EC4899,#7A1040)\" data-goto=\"GameScreen\"><span class=\"sym\">✧</span><b>اللعبة</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#3B82F6,#172554)\" data-goto=\"RewardsScreen\"><span class=\"sym\">✧</span><b>المكافآت</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#F59E0B,#8A3D05)\" data-goto=\"ShopScreen\"><span class=\"sym\">✧</span><b>المتجر</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#EF4444,#6E1414)\" data-goto=\"RaidsScreen\"><span class=\"sym\">✧</span><b>الغزوات</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#8B5CF6,#43188C)\" data-goto=\"ProfileScreen\"><span class=\"sym\">✧</span><b>الملف الشخصي</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#F472B6,#8C1145)\" data-goto=\"SkinScreen\"><span class=\"sym\">✧</span><b>المظهر</b></button></div><div class=\"sec\">الجهاز</div><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr);gap:10px\"><button class=\"book\" style=\"background:linear-gradient(135deg,#2563EB,#172554)\" data-goto=\"DeviceUsageScreen\"><span class=\"sym\">✧</span><b>استخدام الجهاز</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#DC2626,#7F1D1D)\" data-goto=\"BlockerScreen\"><span class=\"sym\">✧</span><b>حاجب التطبيقات</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#0D9488,#134E4A)\" data-goto=\"FirewallScreen\"><span class=\"sym\">✧</span><b>النطاقات</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#D97706,#78350F)\" data-goto=\"DeviceNotificationsScreen\"><span class=\"sym\">✧</span><b>إشعارات الجهاز</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#7C3AED,#3B0764)\" data-goto=\"VaultScreen\"><span class=\"sym\">✧</span><b>الخزنة</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#475569,#0F172A)\" data-goto=\"DeviceProScreen\"><span class=\"sym\">✧</span><b>أدوات الجهاز</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#EA6D2C,#5C1E04)\" data-goto=\"GitBookScreen\"><span class=\"sym\">✧</span><b>إدارة مستودعات Git</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#1D4ED8,#0B1F52)\" data-goto=\"AccountsScreen\"><span class=\"sym\">✧</span><b>الحسابات</b></button></div><div class=\"sec\">المزيد</div><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr);gap:10px\"><button class=\"book\" style=\"background:linear-gradient(135deg,#0EA5E9,#0C4A6E)\" data-goto=\"SiblingAppsScreen\"><span class=\"sym\">✧</span><b>تطبيقات أخرى</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#6366F1,#312E81)\" data-goto=\"ForumScreen\"><span class=\"sym\">✧</span><b>المنتدى</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#F59E0B,#7C2D12)\" data-goto=\"AlarmScreen\"><span class=\"sym\">✧</span><b>المنبّه</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#A8A29E,#44403C)\" data-goto=\"LicenseScreen\"><span class=\"sym\">✧</span><b>الترخيص</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#334155,#020617)\" data-goto=\"DevmodeScreen\"><span class=\"sym\">✧</span><b>وضع المطور</b></button><button class=\"book\" style=\"background:linear-gradient(135deg,#A855F7,#581C87)\" data-goto=\"TestsScreen\"><span class=\"sym\">✧</span><b>الاختبارات</b></button></div></div><nav class=\"bottomnav\"><button data-goto=\"HomeScreen\">اليوم</button><button data-goto=\"TasksScreen\">المهام</button><button data-goto=\"MoneyScreen\">المال</button><button class=\"on\" data-goto=\"ToolsTab\">الأدوات</button></nav></div></body></html>",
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
     "goto": "TasksScreen",
     "x": 75,
     "y": 58
    },
    {
     "name": "QuickAddMoneyTile",
     "type": "Tile",
     "note": "ينقل إلى المال مع فتح حوار العملية.",
     "goto": "MoneyScreen",
     "x": 25,
     "y": 58
    },
    {
     "name": "QuickAddWaterTile",
     "type": "Tile",
     "note": "يزيد كأس ماء مباشرة ثم يغلق.",
     "goto": "WaterScreen",
     "x": 75,
     "y": 70
    },
    {
     "name": "QuickAddJournalTile",
     "type": "Tile",
     "note": "ينقل إلى محرر المذكرة.",
     "goto": "JournalEditorScreen",
     "x": 25,
     "y": 70
    },
    {
     "name": "QuickAddCloseButton",
     "type": "OutlinedButton",
     "note": "يغلق اللوحة دون إضافة.",
     "goto": "HomeScreen",
     "x": 50,
     "y": 84
    },
    {
     "name": "QuickAddSheetPanel",
     "type": "ModalBottomSheet",
     "note": "اللوحة السفلية مع مقبض السحب والزوايا العلوية المستديرة.",
     "goto": "",
     "x": 50,
     "y": 70
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"body\">\n<div style=\"position:fixed;inset:0;background:rgba(20,14,40,.45);z-index:1\"></div>\n<div style=\"position:relative;z-index:2;margin:60px -16px -24px;background:#FFFFFF;border-radius:26px 26px 0 0;padding:20px;min-height:70vh;box-shadow:0 -18px 40px rgba(20,14,40,.18)\">\n  <div style=\"width:44px;height:5px;border-radius:99px;background:#DDD7EA;margin:0 auto 16px\"></div>\n  <h2 style=\"margin:0 0 4px;font-size:18px\">إضافة سريعة</h2>\n  <p style=\"margin:0 0 16px;font-size:12px;color:#5E5A6E\">اختر ما تريد إضافته الآن.</p>\n  <div class=\"grid\" style=\"gap:10px\">\n    <button class=\"tile\" data-goto=\"TasksScreen\"><span class=\"sym\">✅</span><b>مهمة</b></button>\n    <button class=\"tile\" data-goto=\"MoneyScreen\"><span class=\"sym\">💰</span><b>عملية مالية</b></button>\n    <button class=\"tile\" data-goto=\"WaterScreen\"><span class=\"sym\">💧</span><b>كأس ماء</b></button>\n    <button class=\"tile\" data-goto=\"JournalEditorScreen\"><span class=\"sym\">📝</span><b>مذكرة</b></button>\n  </div>\n  <button class=\"btn outline block\" style=\"margin-top:16px\" data-goto=\"HomeScreen\">إغلاق</button>\n</div>\n<div class=\"card\" style=\"display:grid;gap:6px\"><b style=\"font-size:14px\">اختصارات</b>\n<div class=\"meta\"><span>آخر إضافة</span><span>كأس ماء · 10:20</span></div><div class=\"meta\"><span>مهام اليوم</span><span>3 من 8</span></div>\n<div class=\"meta\"><span>رصيد الطاقة</span><span>7 / 10</span></div></div></div></div></body></html>",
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
     "goto": "TasksScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen",
     "x": 87.5,
     "y": 96
    },
    {
     "name": "NavBarMoney",
     "type": "NavigationBarItem",
     "note": "تبويب «المال» في شريط التنقل السفلي.",
     "goto": "MoneyScreen",
     "x": 37.5,
     "y": 96
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab",
     "x": 12.5,
     "y": 96
    },
    {
     "name": "TasksEnergyBar",
     "type": "Row",
     "note": "الطاقة الحالية وزر الاستراحة.",
     "goto": "",
     "x": 50,
     "y": 26
    },
    {
     "name": "TasksFilterChips",
     "type": "V3Chip",
     "note": "تصفية المهام حسب الحالة والتاريخ.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "TasksList",
     "type": "V3CheckRow",
     "note": "قائمة مهام بعلامة إنجاز ونقاط، الضغط يبدّل الإنجاز.",
     "goto": "",
     "x": 50,
     "y": 62
    },
    {
     "name": "TasksEnergyDialog",
     "type": "AlertDialog",
     "note": "يظهر عند عدم كفاية الطاقة مع زر استراحة.",
     "goto": "",
     "x": 50,
     "y": 50
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المهام</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><div class=\"topbar-title\"><h1>المهام</h1><p>نظّم مهامك اليومية وتابع تقدّمك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الطاقة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل مهمة تستهلك طاقة؛ إذا نفدت يمكنك الاستراحة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">نظّم مهامك اليومية وتابع تقدّمك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>مراجعة التقرير</b><span>أولوية عالية · اليوم</span></div><span class=\"pill\">+15</span></div><div class=\"row\"><span class=\"ic\">○</span><div class=\"txt\"><b>شراء مستلزمات</b><span>أولوية عادية</span></div><span class=\"pill\">+10</span></div><div class=\"row\"><span class=\"ic\">↻</span><div class=\"txt\"><b>تمرين 20 دقيقة</b><span>متكررة يومياً</span></div><span class=\"pill\">+10</span></div><div class=\"row\"><span class=\"ic\">○</span><div class=\"txt\"><b>قراءة صفحتين</b><span>أولوية منخفضة</span></div><span class=\"pill\">+5</span></div></div><div class=\"card\" style=\"display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:10px\"><span class=\"pill\">الطاقة 7/10</span><button class=\"btn outline\">استراحة</button></div><div style=\"display:flex;gap:6px;margin-top:10px\"><button class=\"chip on\">الكل</button><button class=\"chip\">متأخرة</button><button class=\"chip\">اليوم</button><button class=\"chip\">مكررة</button></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button><nav class=\"bottomnav\"><button data-goto=\"HomeScreen\">اليوم</button><button class=\"on\" data-goto=\"TasksScreen\">المهام</button><button data-goto=\"MoneyScreen\">المال</button><button data-goto=\"ToolsTab\">الأدوات</button></nav></div></body></html>",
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
     "goto": "WalletsScreen",
     "x": 12,
     "y": 28
    },
    {
     "name": "MoneyAddFab",
     "type": "FloatingActionButton",
     "note": "يفتح حوار إضافة عملية (مبلغ، عملة، فئة، ملاحظة).",
     "goto": "MoneyScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "MoneyMoreButton",
     "type": "IconButton",
     "note": "ينقل إلى المال المتقدّم.",
     "goto": "MoneyProScreen",
     "x": 7,
     "y": 5
    },
    {
     "name": "NavBarToday",
     "type": "NavigationBarItem",
     "note": "تبويب «اليوم» في شريط التنقل السفلي.",
     "goto": "HomeScreen",
     "x": 87.5,
     "y": 96
    },
    {
     "name": "NavBarTasks",
     "type": "NavigationBarItem",
     "note": "تبويب «المهام» في شريط التنقل السفلي.",
     "goto": "TasksScreen",
     "x": 62.5,
     "y": 96
    },
    {
     "name": "NavBarTools",
     "type": "NavigationBarItem",
     "note": "تبويب «الأدوات» في شريط التنقل السفلي.",
     "goto": "ToolsTab",
     "x": 12.5,
     "y": 96
    },
    {
     "name": "MoneyBalanceCard",
     "type": "Card",
     "note": "الرصيد والإيراد والمصروف للفترة.",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "MoneyPeriodChips",
     "type": "V3Chip",
     "note": "اليوم/الأسبوع/الشهر.",
     "goto": "",
     "x": 50,
     "y": 28
    },
    {
     "name": "MoneyLedgerList",
     "type": "V3Row",
     "note": "قائمة العمليات؛ الضغط يفتح التعديل.",
     "goto": "",
     "x": 50,
     "y": 45
    },
    {
     "name": "MoneyCategoryChart",
     "type": "Row",
     "note": "نسب المصروف حسب الفئة.",
     "goto": "",
     "x": 50,
     "y": 66
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المال</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><div class=\"topbar-title\"><h1>المال</h1></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الملخص</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">المصروف يظهر إيجابياً والدخل أخضر، والرصيد يتحدث فوراً.</p></div>\n<div class=\"card\" style=\"background:linear-gradient(135deg,#F7B733,#9C5C00);color:#fff;border:0\">\n  <div style=\"font-size:12px;opacity:.9\">رصيد المحفظة (ريال يمني)</div>\n  <b style=\"font-size:26px\">128,400</b>\n  <div style=\"display:flex;gap:16px;margin-top:8px;font-size:12px;opacity:.95\"><span>إيراد +24,000</span><span>مصروف −9,800</span></div>\n</div>\n<div style=\"display:flex;gap:8px;align-items:center\">\n  <button class=\"chip on\">اليوم</button><button class=\"chip\">الأسبوع</button><button class=\"chip\">الشهر</button>\n  <span style=\"flex:1\"></span><button class=\"chip\" data-goto=\"WalletsScreen\">المحافظ</button>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">🍽</span><div class=\"txt\"><b>مطعم</b><span>طعام · اليوم 12:30</span></div><b style=\"color:#C03943\">−2,400</b></div>\n  <div class=\"row\"><span class=\"ic\">💼</span><div class=\"txt\"><b>راتب</b><span>دخل · أمس</span></div><b style=\"color:#126c52\">+24,000</b></div>\n  <div class=\"row\"><span class=\"ic\">🚕</span><div class=\"txt\"><b>مواصلات</b><span>نقل · أمس</span></div><b style=\"color:#C03943\">−800</b></div>\n</div>\n<div class=\"card\">\n  <b style=\"font-size:14px\">حسب الفئة</b>\n  <div style=\"display:grid;gap:8px;margin-top:10px\">\n    <div><div class=\"meta\"><span>الطعام</span><span>38%</span></div><div class=\"bar\"><i style=\"width:38%\"></i></div></div>\n    <div><div class=\"meta\"><span>المواصلات</span><span>22%</span></div><div class=\"bar\"><i style=\"width:22%\"></i></div></div>\n    <div><div class=\"meta\"><span>الفواتير</span><span>17%</span></div><div class=\"bar\"><i style=\"width:17%\"></i></div></div>\n  </div>\n</div>\n</div><a data-goto=\"MoneyProScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">ينقل إلى المال المتقدّم.</a><nav class=\"bottomnav\"><button data-goto=\"HomeScreen\">اليوم</button><button data-goto=\"TasksScreen\">المهام</button><button class=\"on\" data-goto=\"MoneyScreen\">المال</button><button data-goto=\"ToolsTab\">الأدوات</button></nav></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "WaterProgressRing",
     "type": "CircularProgressIndicator",
     "note": "نسبة كؤوس اليوم من الهدف.",
     "goto": "",
     "x": 50,
     "y": 30
    },
    {
     "name": "WaterCountText",
     "type": "Text",
     "note": "«3 / 8» بخط headlineLarge.",
     "goto": "",
     "x": 50,
     "y": 30
    },
    {
     "name": "WaterGoalText",
     "type": "Text",
     "note": "«هدفك اليومي: 8 أكواب».",
     "goto": "",
     "x": 50,
     "y": 47
    },
    {
     "name": "WaterRemoveButton",
     "type": "OutlinedButton",
     "note": "ينقص كأساً، معطّل عند الصفر.",
     "goto": "",
     "x": 66,
     "y": 56
    },
    {
     "name": "WaterAddButton",
     "type": "Button",
     "note": "يزيد كأساً بحد أقصى 100.",
     "goto": "",
     "x": 34,
     "y": 56
    },
    {
     "name": "WaterWeekChart",
     "type": "Row",
     "note": "أعمدة 7 أيام بارتفاع نسبي وأحرف الأيام.",
     "goto": "",
     "x": 50,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الماء</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الماء</h1></div></div><div class=\"body\">\n<div class=\"card\" style=\"text-align:center;display:grid;gap:16px;padding:24px\">\n  <b style=\"font-size:15px\">ماء اليوم</b>\n  <div style=\"position:relative;width:180px;height:180px;margin:0 auto;border-radius:50%;background:conic-gradient(#6C4CF1 0 37%,#E8E3F2 37% 100%);display:grid;place-items:center\">\n    <div style=\"width:152px;height:152px;border-radius:50%;background:#fff;display:grid;place-items:center\">\n      <div><b style=\"font-size:32px\">3 / 8</b><div style=\"font-size:12px;color:#5E5A6E\">أكواب</div></div>\n    </div>\n  </div>\n  <p style=\"margin:0;font-size:13px\">هدفك اليومي: 8 أكواب</p>\n  <div style=\"display:flex;gap:12px;justify-content:center\"><button class=\"btn outline\">− إزالة</button><button class=\"btn\">+ إضافة</button></div>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">💧</span><div class=\"txt\"><b>آخر كأس</b><span>قبل 40 دقيقة · 250 مل</span></div><span class=\"pill\">اليوم</span></div>\n  <div class=\"row\"><span class=\"ic\">🏁</span><div class=\"txt\"><b>الهدف اليومي</b><span>8 أكواب · 2 لتر</span></div><span class=\"pill\">37%</span></div>\n  <div class=\"row\"><span class=\"ic\">🔥</span><div class=\"txt\"><b>سلسلة الأيام</b><span>5 أيام متتالية بلغت الهدف</span></div><span class=\"pill\">5</span></div>\n</div>\n<div class=\"card\">\n  <b style=\"font-size:14px\">الأسبوع</b>\n  <div style=\"display:flex;gap:6px;align-items:flex-end;margin-top:12px;height:96px\">\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">6</div><div style=\"height:48px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">ح</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">8</div><div style=\"height:58px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">ن</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">5</div><div style=\"height:40px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">ث</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">7</div><div style=\"height:52px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">ر</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">8</div><div style=\"height:58px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">خ</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">3</div><div style=\"height:24px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">ج</div></div>\n    <div style=\"flex:1;text-align:center\"><div style=\"font-size:10px;color:#5E5A6E\">3</div><div style=\"height:24px;width:18px;margin:4px auto;border-radius:4px;background:#6C4CF1\"></div><div style=\"font-size:10px\">س</div></div>\n  </div>\n</div>\n<p style=\"font-size:12px;color:#5E5A6E;margin:0\">تُحفظ الكؤوس في LocalStore وتُصفَّر تلقائياً مع بداية كل يوم جديد.</p>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "SettingsProfileRow",
     "type": "V3Row",
     "note": "يفتح تعديل الملف الشخصي.",
     "goto": "ProfileScreen",
     "x": 50,
     "y": 50
    },
    {
     "name": "SettingsSkinRow",
     "type": "V3Row",
     "note": "يفتح شاشة السِكن.",
     "goto": "SkinScreen",
     "x": 50,
     "y": 55
    },
    {
     "name": "SettingsLicenseRow",
     "type": "V3Row",
     "note": "يفتح شاشة الترخيص.",
     "goto": "LicenseScreen",
     "x": 50,
     "y": 59
    },
    {
     "name": "SettingsRightsRow",
     "type": "V3Row",
     "note": "يفتح صفحة الحقوق.",
     "goto": "RightsScreen",
     "x": 50,
     "y": 63
    },
    {
     "name": "SettingsAppLockRow",
     "type": "V3Row",
     "note": "يفتح إعدادات قفل التطبيق.",
     "goto": "AppLockSettingsScreen",
     "x": 50,
     "y": 67
    },
    {
     "name": "SettingsTestsRow",
     "type": "V3Row",
     "note": "يفتح شاشة الاختبارات.",
     "goto": "TestsScreen",
     "x": 50,
     "y": 71
    },
    {
     "name": "SettingsReplayIntroRow",
     "type": "V3Row",
     "note": "يعيد تشغيل شاشة الافتتاح.",
     "goto": "IntroScreen",
     "x": 50,
     "y": 75
    },
    {
     "name": "SettingsToolsGroup",
     "type": "V3Group",
     "note": "صفوف أدوات الجهاز والملفات والتشخيص.",
     "goto": "DevicesScreen",
     "x": 50,
     "y": 85
    },
    {
     "name": "LinkContactsScreen",
     "type": "Button",
     "note": "مدخل إلى جهات الاتصال.",
     "goto": "ContactsScreen",
     "x": 50,
     "y": 88
    },
    {
     "name": "LinkDevmodeScreen",
     "type": "Button",
     "note": "مدخل إلى وضع المطور.",
     "goto": "DevmodeScreen",
     "x": 50,
     "y": 88
    },
    {
     "name": "LinkAppsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AppsScreen.",
     "goto": "AppsScreen",
     "x": 50,
     "y": 21.4
    },
    {
     "name": "LinkVisibilityScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى VisibilityScreen.",
     "goto": "VisibilityScreen",
     "x": 50,
     "y": 32.9
    },
    {
     "name": "LinkMediaVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى MediaVaultScreen.",
     "goto": "MediaVaultScreen",
     "x": 50,
     "y": 44.3
    },
    {
     "name": "LinkFileManagerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FileManagerScreen.",
     "goto": "FileManagerScreen",
     "x": 50,
     "y": 55.7
    },
    {
     "name": "LinkDiagnosticsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DiagnosticsScreen.",
     "goto": "DiagnosticsScreen",
     "x": 50,
     "y": 67.1
    },
    {
     "name": "ThemeSystemSwitch",
     "type": "V3SwitchRow",
     "note": "اتباع نمط النظام؛ يتحكم بمفتاح الداكن.",
     "goto": "",
     "x": 50,
     "y": 12
    },
    {
     "name": "DarkThemeSwitch",
     "type": "V3SwitchRow",
     "note": "الوضع الداكن، معطّل عند اتباع النظام.",
     "goto": "",
     "x": 50,
     "y": 18
    },
    {
     "name": "SoundSwitch",
     "type": "V3SwitchRow",
     "note": "تشغيل/إيقاف أصوات اللمس (SoundFx).",
     "goto": "",
     "x": 50,
     "y": 24
    },
    {
     "name": "MotionChips",
     "type": "V3Chip",
     "note": "ثلاث شرائح: كاملة/خفيفة/بدون.",
     "goto": "",
     "x": 50,
     "y": 33
    },
    {
     "name": "AccentSwatches",
     "type": "V3ColorSwatch",
     "note": "أربع دوائر: بنفسجي، ذهبي، أخضر مزرق، وردي.",
     "goto": "",
     "x": 50,
     "y": 41
    },
    {
     "name": "SettingsCloudSyncGroup",
     "type": "V3Group",
     "note": "مفتاح المزامنة التلقائية (مدفوع).",
     "goto": "",
     "x": 50,
     "y": 92
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الإعدادات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الإعدادات</h1></div></div><div class=\"body\">\n<div class=\"sec2 sec\">المظهر</div>\n<div class=\"group\">\n  <div class=\"row\"><div class=\"txt\"><b>اتباع النظام</b><span>يتغير مع وضع الجهاز</span></div><span class=\"pill\">مفعّل</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>الوضع الداكن</b><span>معطّل ما دام اتباع النظام مفعّلاً</span></div><span class=\"pill\" style=\"background:#EEE9F7;color:#5E5A6E\">معطّل</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>الأصوات</b><span>أصوات لمس خفيفة</span></div><span class=\"pill\">مفعّل</span></div>\n</div>\n<div class=\"sec\">الحركة</div>\n<div style=\"display:flex;gap:8px\"><button class=\"chip on\" style=\"flex:1\">كاملة</button><button class=\"chip\" style=\"flex:1\">خفيفة</button><button class=\"chip\" style=\"flex:1\">بدون</button></div>\n<div class=\"sec\">الألوان</div>\n<div style=\"display:flex;gap:12px\">\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#6C4CF1;box-shadow:0 0 0 3px #E9E3FF\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#9A741F\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#0E8278\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#AA3E68\"></span>\n</div>\n<div class=\"sec2 sec\">الإعدادات</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"ProfileScreen\"><span class=\"ic\">👤</span><div class=\"txt\"><b>الملف الشخصي</b><span>تعديل بياناتك</span></div></div>\n  <div class=\"row\" data-goto=\"SkinScreen\"><span class=\"ic\">🎨</span><div class=\"txt\"><b>المظهر</b><span>السِكن والألوان</span></div></div>\n  <div class=\"row\" data-goto=\"LicenseScreen\"><span class=\"ic\">✅</span><div class=\"txt\"><b>الترخيص</b><span>تفعيل الميزات</span></div></div>\n  <div class=\"row\" data-goto=\"RightsScreen\"><span class=\"ic\">📄</span><div class=\"txt\"><b>الحقوق</b><span>الخصوصية والاستخدام</span></div></div>\n  <div class=\"row\" data-goto=\"AppLockSettingsScreen\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>قفل التطبيق</b><span>رمز الدخول</span></div></div>\n  <div class=\"row\" data-goto=\"TestsScreen\"><span class=\"ic\">🧪</span><div class=\"txt\"><b>الاختبارات</b><span>فحص سريع للمميزات</span></div></div>\n  <div class=\"row\" data-goto=\"IntroScreen\"><span class=\"ic\">▶</span><div class=\"txt\"><b>إعادة المقدمة</b><span>مشاهدة الافتتاح</span></div></div>\n</div>\n<div class=\"sec2 sec\">الأدوات</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"DevicesScreen\"><span class=\"ic\">📱</span><div class=\"txt\"><b>الأجهزة</b></div></div>\n  <div class=\"row\" data-goto=\"AppsScreen\"><span class=\"ic\">🗂</span><div class=\"txt\"><b>التطبيقات</b></div></div>\n  <div class=\"row\" data-goto=\"VisibilityScreen\"><span class=\"ic\">👁</span><div class=\"txt\"><b>الظهور</b></div></div>\n  <div class=\"row\" data-goto=\"MediaVaultScreen\"><span class=\"ic\">🖼</span><div class=\"txt\"><b>الوسائط</b></div></div>\n  <div class=\"row\" data-goto=\"FileManagerScreen\"><span class=\"ic\">📁</span><div class=\"txt\"><b>الملفات</b></div></div>\n  <div class=\"row\" data-goto=\"DiagnosticsScreen\"><span class=\"ic\">🩺</span><div class=\"txt\"><b>التشخيص</b></div></div>\n</div>\n<div class=\"sec2 sec\">مزامنة السحابة</div>\n<div class=\"group\"><div class=\"row\"><div class=\"txt\"><b>المزامنة التلقائية</b><span>تحتاج اشتراكاً</span></div><span class=\"pill\" style=\"background:#EEE9F7;color:#5E5A6E\">مقفل</span></div></div>\n<div class=\"card\" style=\"font-size:12px;color:#5E5A6E\">التطبيق: يوسف الحمزي — yswefalhmzy@gmail.com<br>البُعد: Y-Dimension 0.25.4 (30)</div>\n</div></div><a data-goto=\"ContactsScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">جهات الاتصال</a><a data-goto=\"DevmodeScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">وضع المطور</a></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "AccountProfileRow",
     "type": "V3Row",
     "note": "تعديل الملف الشخصي.",
     "goto": "ProfileScreen",
     "x": 50,
     "y": 44
    },
    {
     "name": "AccountSettingsRow",
     "type": "V3Row",
     "note": "فتح الإعدادات.",
     "goto": "SettingsScreen",
     "x": 50,
     "y": 51
    },
    {
     "name": "AccountAccountsRow",
     "type": "V3Row",
     "note": "إدارة حسابات التطبيق والجلسات.",
     "goto": "AccountsScreen",
     "x": 50,
     "y": 58
    },
    {
     "name": "AccountOtherAppsRow",
     "type": "V3Row",
     "note": "معلومات تطبيقات العائلة.",
     "goto": "AppsScreen",
     "x": 50,
     "y": 65
    },
    {
     "name": "AccountLogoutButton",
     "type": "OutlinedButton",
     "note": "ينقل إلى AuthGateScreen.",
     "goto": "AuthGateScreen",
     "x": 50,
     "y": 76
    },
    {
     "name": "AccountHeaderCard",
     "type": "Card",
     "note": "هوية المستخدم والرتبة.",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "AccountStatsRow",
     "type": "StatTile",
     "note": "النقاط/العملات/سلسلة الأيام.",
     "goto": "",
     "x": 50,
     "y": 30
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\">\n<div class=\"card\" style=\"text-align:center;display:grid;gap:6px\">\n  <div style=\"width:72px;height:72px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-size:26px;font-weight:800;margin:0 auto\">ي</div>\n  <b style=\"font-size:18px\">يوسف</b>\n  <span style=\"font-size:12px;color:#5E5A6E\">yswef@example.com</span>\n  <span class=\"pill\" style=\"justify-self:center\">المستوى 12 · حكيم</span>\n</div>\n<div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr)\">\n  <div class=\"tile\" style=\"cursor:default\"><b>1 240</b><span style=\"font-size:11px\">نقاط</span></div>\n  <div class=\"tile\" style=\"cursor:default\"><b>18 500</b><span style=\"font-size:11px\">ذهب</span></div>\n  <div class=\"tile\" style=\"cursor:default\"><b>7</b><span style=\"font-size:11px\">أيام متتالية</span></div>\n</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"ProfileScreen\"><span class=\"ic\">👤</span><div class=\"txt\"><b>الملف الشخصي</b><span>تعديل الاسم والعمر والهدف</span></div></div>\n  <div class=\"row\" data-goto=\"SettingsScreen\"><span class=\"ic\">⚙</span><div class=\"txt\"><b>الإعدادات</b><span>المظهر والحركة</span></div></div>\n  <div class=\"row\" data-goto=\"AccountsScreen\"><span class=\"ic\">👥</span><div class=\"txt\"><b>الحسابات</b><span>تبديل الحسابات واستعادة الجلسات</span></div></div>\n  <div class=\"row\" data-goto=\"AppsScreen\"><span class=\"ic\">🗂</span><div class=\"txt\"><b>تطبيقات أخرى</b><span>عائلة Y-Dimensions</span></div></div>\n</div>\n<button class=\"btn outline block\" data-goto=\"AuthGateScreen\">تسجيل الخروج</button>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "StatsList",
     "type": "V3Row",
     "note": "قائمة عناصر الإحصاءات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الإحصاءات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الإحصاءات</h1><p>نسب الإنجاز والاتجاهات.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الفترة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">اختر اليوم أو الأسبوع أو الشهر لمقارنة الإنجاز.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">نسب الإنجاز والاتجاهات.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📊</span><div class=\"txt\"><b>المهام</b><span>38% هذا الأسبوع</span></div></div><div class=\"row\"><span class=\"ic\">💰</span><div class=\"txt\"><b>المال</b><span>صافي +14,200</span></div></div><div class=\"row\"><span class=\"ic\">⭐</span><div class=\"txt\"><b>العادات</b><span>5 من 7 أيام</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "PathActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في مسار الترقّي.",
     "goto": "RewardsScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "PathList",
     "type": "V3Row",
     "note": "قائمة عناصر مسار الترقّي.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>مسار الترقّي</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>مسار الترقّي</h1><p>رتبة الحكيم وطريقها التالية.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">المكافآت</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل رتبة تفتح لقباً وأفاتاراً جديداً في المتجر.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">رتبة الحكيم وطريقها التالية.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🏅</span><div class=\"txt\"><b>الحكيم</b><span>المستوى 12</span></div></div><div class=\"row\"><span class=\"ic\">👑</span><div class=\"txt\"><b>أسطوري</b><span>المستوى 15</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"RewardsScreen\">عرض المكافآت</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "VaultUnlockField",
     "type": "TextField",
     "note": "كلمة مرور الخزنة أو بصمة.",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "VaultUnlockButton",
     "type": "Button",
     "note": "فتح الخزنة بعد التحقق.",
     "goto": "",
     "x": 50,
     "y": 28
    },
    {
     "name": "VaultCategoryList",
     "type": "V3Row",
     "note": "تصنيفات العناصر المحفوظة.",
     "goto": "",
     "x": 50,
     "y": 55
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">القفل</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يتطلب بصمة أو رمز دخول الجهاز لفتح الخزنة.</p></div>\n<div class=\"card\" style=\"display:grid;gap:10px\">\n  <div class=\"field\"><label>كلمة مرور الخزنة</label><input type=\"password\" value=\"••••••••\"></div>\n  <button class=\"btn block\">فتح الخزنة</button>\n</div>\n<div class=\"note\">تُشفَّر العناصر بجهازك فقط، ولا تُرسل إلى أي خادم.</div>\n<div class=\"group\"><div class=\"row\"><div class=\"txt\"><b>كلمات المرور</b><span>12 عنصراً</span></div><span class=\"pill\">🔒</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>ملاحظات آمنة</b><span>4 عناصر</span></div><span class=\"pill\">🔒</span></div></div>\n</div></div></body></html>",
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
   "role": "المذكرات — دوّن يومك وتابع مزاجك. — قائمة المذكرات + بحث + تحليل المزاج + مزامنة. أُضيف «📥 استرداد من MyDiary» (MyDiaryImporter.kt): يقرأ ملف التصدير النصي لتطبيق MyDiary (تواريخ عربية/هندية + عنوان اختياري + نص) ويستورد المذكرات الأقدم أولاً بالتوقيت الأصلي مع تخطّي المكرر.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "JournalActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المذكرات.",
     "goto": "JournalEditorScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "JournalList",
     "type": "V3Row",
     "note": "قائمة عناصر المذكرات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المذكرات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المذكرات</h1><p>دوّن يومك وتابع مزاجك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التحليل</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يحلل التطبيق مزاجك من الكلمات المفتاحية ويقترح تمارين.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">دوّن يومك وتابع مزاجك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📝</span><div class=\"txt\"><b>مذكرة اليوم</b><span>مزاج: جيد · اليوم</span></div></div><div class=\"row\"><span class=\"ic\">📔</span><div class=\"txt\"><b>أسبوع هادئ</b><span>مزاج: هادئ · أمس</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"JournalEditorScreen\">مذكرة جديدة</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "WorkoutsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التمارين.",
     "goto": "WorkoutExerciseScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "WorkoutsList",
     "type": "V3Row",
     "note": "قائمة عناصر التمارين.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التمارين</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التمارين</h1><p>برامج تمارين حسب المستوى.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الخطة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">اختر تمارينك حسب وقتك ومستواك، ويُحسب كل تكرار.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">برامج تمارين حسب المستوى.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🏃</span><div class=\"txt\"><b>تمرين الصباح</b><span>15 دقيقة · متوسط</span></div></div><div class=\"row\"><span class=\"ic\">🏋️</span><div class=\"txt\"><b>رفع أوزان</b><span>40 دقيقة · متقدّم</span></div></div><div class=\"row\"><span class=\"ic\">🧘</span><div class=\"txt\"><b>إطالة</b><span>10 دقائق · مبتدئ</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"WorkoutExerciseScreen\">ابدأ تمريناً</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "FaithActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في العبادات.",
     "goto": "AdhkarScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "FaithList",
     "type": "V3Row",
     "note": "قائمة عناصر العبادات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>العبادات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>العبادات</h1><p>متابعة الصلوات والأذكار.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الأوقات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يظهر الفرض التالي حسب توقيت جهازك.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">متابعة الصلوات والأذكار.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🌅</span><div class=\"txt\"><b>الفجر</b><span>أُدّيت</span></div></div><div class=\"row\"><span class=\"ic\">☀</span><div class=\"txt\"><b>الظهر</b><span>لم تُؤدَّ بعد</span></div></div><div class=\"row\"><span class=\"ic\">🌤</span><div class=\"txt\"><b>العصر</b><span>لم تُؤدَّ بعد</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"AdhkarScreen\">فتح الأذكار</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
   "role": "النوم — تتبّع ساعات نومك وجودته. — النوم: ساعات يدوية + هدف + متوسط أسبوع — أُضيف في 0.25.8 «استشعار جودة النوم» (SleepSenseService: حركة/مقاطعات شاشة/ضجيج اختياري → درجة 0-100 + تسجيل الساعات تلقائياً).",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "SleepActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في النوم.",
     "goto": "SleepScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "SleepList",
     "type": "V3Row",
     "note": "قائمة عناصر النوم.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>النوم</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>النوم</h1><p>تتبّع ساعات نومك وجودته.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التسجيل</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">سجّل وقت النوم والاستيقاظ لتحسب المدة وجودة النوم.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تتبّع ساعات نومك وجودته.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🌙</span><div class=\"txt\"><b>الليلة الماضية</b><span>6.5 ساعات</span></div></div><div class=\"row\"><span class=\"ic\">📈</span><div class=\"txt\"><b>متوسط الأسبوع</b><span>7.1 ساعات</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"SleepScreen\">تسجيل نوم</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "TasksProAddFab",
     "type": "FloatingActionButton",
     "note": "نموذج إضافة متقدّم.",
     "goto": "TasksProScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "TasksProCategoryList",
     "type": "V3Row",
     "note": "تصنيفات المهام مع عدّاداتها.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المهام المتقدّمة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المهام المتقدّمة</h1><p>تحكّم كامل في كل المهام والتصنيفات.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التصفية</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">صفِّ حسب الأولوية أو التاريخ أو التصنيف.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تحكّم كامل في كل المهام والتصنيفات.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📋</span><div class=\"txt\"><b>كل المهام</b><span>18 مهمة</span></div></div><div class=\"row\"><span class=\"ic\">↻</span><div class=\"txt\"><b>المكررة</b><span>5 مهام</span></div></div><div class=\"row\"><span class=\"ic\">⏳</span><div class=\"txt\"><b>المؤجّلة</b><span>3 مهام</span></div></div><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>المنجزة</b><span>42 مهمة</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"TasksProScreen\">إضافة متقدّمة</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "MoneyProAddFab",
     "type": "FloatingActionButton",
     "note": "إضافة بند مالي متقدّم.",
     "goto": "MoneyProScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "MoneyProBudgetsRow",
     "type": "V3Row",
     "note": "الميزانيات الحالية واستهلاكها.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "MoneyProSavingsRow",
     "type": "V3Row",
     "note": "أهداف الادخار.",
     "goto": "",
     "x": 50,
     "y": 50
    },
    {
     "name": "MoneyProObligationsRow",
     "type": "V3Row",
     "note": "الأقساط والالتزامات.",
     "goto": "",
     "x": 50,
     "y": 60
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المال المتقدّم</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المال المتقدّم</h1><p>ميزانيات ومدخرات والتزامات وتقارير.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الميزانية</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">شريط الاستهلاك يتحول للأحمر عند تجاوز الحد.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">ميزانيات ومدخرات والتزامات وتقارير.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📊</span><div class=\"txt\"><b>الميزانيات</b><span>3 ميزانيات نشطة</span></div></div><div class=\"row\"><span class=\"ic\">🏦</span><div class=\"txt\"><b>المدخرات</b><span>هدف 500,000</span></div></div><div class=\"row\"><span class=\"ic\">📅</span><div class=\"txt\"><b>الالتزامات</b><span>قسطان مستحقان</span></div></div><div class=\"row\"><span class=\"ic\">🏷</span><div class=\"txt\"><b>الفئات</b><span>12 فئة</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"MoneyProScreen\">إضافة ميزانية</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "WalletCard",
     "type": "Card",
     "note": "محفظة بعملة ورصيد وأزرار إيداع/سحب.",
     "goto": "",
     "x": 50,
     "y": 20
    },
    {
     "name": "WalletDepositButton",
     "type": "OutlinedButton",
     "note": "فتح حوار مبلغ الإيداع.",
     "goto": "",
     "x": 64,
     "y": 26
    },
    {
     "name": "WalletWithdrawButton",
     "type": "OutlinedButton",
     "note": "فتح حوار مبلغ السحب.",
     "goto": "",
     "x": 36,
     "y": 26
    },
    {
     "name": "WalletAddButton",
     "type": "Button",
     "note": "إضافة محفظة بعملة جديدة.",
     "goto": "",
     "x": 50,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المحافظ</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المحافظ</h1></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">العملات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل محفظة تحتفظ بعملتها وعملياتها منفصلة.</p></div>\n<div class=\"card\"><div class=\"meta\"><span>المحفظة اليمنية</span><span>YER</span></div><b style=\"font-size:22px\">128,400</b>\n  <div style=\"display:flex;gap:8px;margin-top:10px\"><button class=\"btn outline\">إيداع</button><button class=\"btn outline\">سحب</button></div></div>\n<div class=\"card\"><div class=\"meta\"><span>المحفظة السعودية</span><span>SAR</span></div><b style=\"font-size:22px\">1,250</b>\n  <div style=\"display:flex;gap:8px;margin-top:10px\"><button class=\"btn outline\">إيداع</button><button class=\"btn outline\">سحب</button></div></div>\n<div class=\"card\"><div class=\"meta\"><span>محفظة المدخرات</span><span>YER</span></div><b style=\"font-size:22px\">42,000</b></div>\n<button class=\"btn block\">+ محفظة جديدة</button>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DeviceUsageList",
     "type": "V3Row",
     "note": "قائمة عناصر استخدام الجهاز.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>استخدام الجهاز</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>استخدام الجهاز</h1><p>نظرة يومية على استخدام الشاشة والبيانات.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">المصدر</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">البيانات من UsageStatsManager وقد يحجب النظام بعض التطبيقات.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">نظرة يومية على استخدام الشاشة والبيانات.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📱</span><div class=\"txt\"><b>معلّق الشاشة</b><span>3 ساعات 42 دقيقة</span></div></div><div class=\"row\"><span class=\"ic\">📶</span><div class=\"txt\"><b>الواي فاي</b><span>1.2 GB</span></div></div><div class=\"row\"><span class=\"ic\">📡</span><div class=\"txt\"><b>بيانات الجوال</b><span>340 MB</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "BlockerList",
     "type": "V3Row",
     "note": "قائمة عناصر حاجب التطبيقات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>حاجب التطبيقات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>حاجب التطبيقات</h1><p>حدود وجدولة تطبيقات معيّنة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الحدود</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">عند تجاوز الحد يُغلق التطبيق ويظهر إشعار لطيف.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">حدود وجدولة تطبيقات معيّنة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🚫</span><div class=\"txt\"><b>حد تطبيقات</b><span>5 تطبيقات</span></div></div><div class=\"row\"><span class=\"ic\">🕒</span><div class=\"txt\"><b>جدول الحجب</b><span>12:00–14:00</span></div></div><div class=\"row\"><span class=\"ic\">⚠</span><div class=\"txt\"><b>تجاوزات اليوم</b><span>2</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "FirewallActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في النطاقات.",
     "goto": "FirewallScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "FirewallList",
     "type": "V3Row",
     "note": "قائمة عناصر النطاقات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>النطاقات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>النطاقات</h1><p>تحكّم في النطاقات المسموحة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">القواعد</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">القواعد تعمل محلياً عبر VPN محلي ولا تُرسل لقائمة خارجية.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تحكّم في النطاقات المسموحة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🚫</span><div class=\"txt\"><b>ads.example.com</b><span>محجوب</span></div></div><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>api.y-dimensions.example</b><span>مسموح</span></div></div><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>cdn.example.net</b><span>مسموح</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"FirewallScreen\">إضافة نطاق</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LinkNotiflogScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى NotiflogScreen.",
     "goto": "NotiflogScreen",
     "x": 50,
     "y": 30
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DeviceNotificationsList",
     "type": "V3Row",
     "note": "قائمة عناصر إشعارات الجهاز.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>إشعارات الجهاز</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>إشعارات الجهاز</h1><p>ملخص الاستخدام وسجلّ الإشعارات.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الملخص</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">ملخص واحد يومي بدل عشرات الإشعارات.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">ملخص الاستخدام وسجلّ الإشعارات.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🔔</span><div class=\"txt\"><b>ملخص الاستخدام</b><span>مفعّل · يتجدد يومياً</span></div></div><div class=\"row\" data-goto=\"NotiflogScreen\"><span class=\"ic\">🗂</span><div class=\"txt\"><b>سجلّ الإشعارات</b><span>128 إشعاراً</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "ProfileEditButton",
     "type": "Button",
     "note": "فتح نموذج تعديل البيانات.",
     "goto": "RegisterScreen",
     "x": 50,
     "y": 82
    },
    {
     "name": "LinkStatsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى StatsScreen.",
     "goto": "StatsScreen",
     "x": 50,
     "y": 30
    },
    {
     "name": "LinkPathScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى PathScreen.",
     "goto": "PathScreen",
     "x": 50,
     "y": 50
    },
    {
     "name": "ProfileHeaderCard",
     "type": "Card",
     "note": "الهوية والهدف.",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "ProfileStatsGroup",
     "type": "V3Group",
     "note": "الطاقة/المستوى/النقاط.",
     "goto": "",
     "x": 50,
     "y": 42
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\">\n<div class=\"card\" style=\"text-align:center;display:grid;gap:6px\">\n  <div style=\"width:84px;height:84px;border-radius:50%;background:#E9E3FF;display:grid;place-items:center;font-size:30px;margin:0 auto\">🦸</div>\n  <b style=\"font-size:18px\">يوسف · 24</b>\n  <span class=\"pill\" style=\"justify-self:center\">الهدف: الانضباط</span>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><div class=\"txt\"><b>الطاقة</b><span>7 / 10</span></div><span class=\"pill\">متجدد</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>المستوى</b><span>12 · حكيم</span></div><span class=\"pill\">1,240 XP</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>النقاط</b><span>قابلة للاستبدال</span></div><span class=\"pill\">1,240</span></div>\n</div>\n<div class=\"card\" style=\"display:grid;gap:8px\">\n  <b style=\"font-size:14px\">إحصاءاتك</b>\n  <div class=\"meta\"><span>المهام المنجزة</span><span>128</span></div>\n  <div class=\"meta\"><span>أيام النشاط</span><span>42</span></div>\n  <div class=\"meta\"><span>أفضل سلسلة</span><span>11 يوماً</span></div>\n  <div class=\"meta\"><span>الرتبة التالية</span><span>أسطوري · 120 XP</span></div>\n</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"StatsScreen\"><span class=\"ic\">📊</span><div class=\"txt\"><b>الإحصاءات</b><span>اتجاهات آخر 30 يوماً</span></div></div>\n  <div class=\"row\" data-goto=\"PathScreen\"><span class=\"ic\">🏅</span><div class=\"txt\"><b>مسار الترقّي</b><span>الرتب والمكافآت</span></div></div>\n</div>\n<button class=\"btn block\" data-goto=\"RegisterScreen\">تعديل الملف</button>\n</div></div></body></html>",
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
   "role": "تخصيص المظهر: اختيار الأفاتار من شبكة، واختيار اللون الأساسي (سِكن) من أربعة ألوان (بنفسجي/ذهبي/أخضر مزرق/وردي)، مع وصف مختصر. التغيير يُطبَّق فوراً على السمة. — المظهر: أُصبح صفحة الثيمات في 0.25.8 — 15 ثيم (5 مجانية + 10 مميزة تُفعَّل بالترخيص) ببطاقات تدرّج + الرمز الشخصي.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "SkinAvatarGrid",
     "type": "Row",
     "note": "اختيار رمز المستخدم.",
     "goto": "",
     "x": 50,
     "y": 20
    },
    {
     "name": "SkinAccentSwatches",
     "type": "V3ColorSwatch",
     "note": "أربعة ألوان أساسية.",
     "goto": "",
     "x": 50,
     "y": 52
    },
    {
     "name": "SkinDescriptionText",
     "type": "Text",
     "note": "شرح تأثير المظهر.",
     "goto": "",
     "x": 50,
     "y": 70
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\">\n<div class=\"card\"><b>الأفاتار</b><div style=\"display:flex;gap:10px;margin-top:10px;flex-wrap:wrap\">\n  <span style=\"width:56px;height:56px;border-radius:50%;background:#E9E3FF;display:grid;place-items:center;font-size:24px;box-shadow:0 0 0 3px #6C4CF1\">🦸</span>\n  <span style=\"width:56px;height:56px;border-radius:50%;background:#FFF0C2;display:grid;place-items:center;font-size:24px\">🦉</span>\n  <span style=\"width:56px;height:56px;border-radius:50%;background:#D5F3EF;display:grid;place-items:center;font-size:24px\">🐉</span>\n</div></div>\n<div class=\"card\"><b>اللون الأساسي</b><div style=\"display:flex;gap:12px;margin-top:10px\">\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#6C4CF1;box-shadow:0 0 0 3px #E9E3FF\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#9A741F\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#0E8278\"></span>\n  <span style=\"width:48px;height:48px;border-radius:50%;background:#AA3E68\"></span>\n</div></div>\n<div class=\"card\"><b>الخلفية</b><div class=\"grid\" style=\"margin-top:10px\">\n  <div style=\"height:56px;border-radius:4px;background:linear-gradient(135deg,#191036,#6C4CF1);box-shadow:0 0 0 3px #6C4CF1\"></div>\n  <div style=\"height:56px;border-radius:4px;background:linear-gradient(135deg,#FBF9FF,#DDD7EA)\"></div>\n  <div style=\"height:56px;border-radius:4px;background:linear-gradient(135deg,#0F2027,#2C5364)\"></div>\n  <div style=\"height:56px;border-radius:4px;background:linear-gradient(135deg,#FFD166,#AA3E68)\"></div>\n</div></div>\n<div class=\"group\">\n  <div class=\"row\"><div class=\"txt\"><b>معاينة مباشرة</b><span>يُطبَّق فوراً على كل الشاشات</span></div><span class=\"pill\">مفعّل</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>إعادة الافتراضي</b><span>بنفسجي + أفاتار أساسي</span></div></div>\n</div>\n<p style=\"font-size:12px;color:#5E5A6E;margin:0\">اختر أفاتارك واللون والخلفية التي تظهر في كل الشاشات، ويُحفظ الاختيار محلياً.</p>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "AppLockSettingsList",
     "type": "V3Row",
     "note": "قائمة عناصر قفل التطبيق.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>قفل التطبيق</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>قفل التطبيق</h1><p>احمِ تطبيقك برمز.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">نسيت الرمز؟</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يمكن استعادته بالبصمة إن كانت مفعّلة أو بالخروج من جميع الجلسات.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">احمِ تطبيقك برمز.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>تفعيل القفل</b><span>مفعّل</span></div></div><div class=\"row\"><span class=\"ic\">🔢</span><div class=\"txt\"><b>تغيير الرمز</b><span>4 أرقام</span></div></div><div class=\"row\"><span class=\"ic\">⏱</span><div class=\"txt\"><b>مهلة القفل</b><span>فوراً</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
   "role": "محرر المذكرة: عنوان ونص، اختيار المزاج من أربع حالات، اختيار الخلفية، وأزرار حفظ/إلغاء. الحفظ يعود إلى قائمة المذكرات ويُحدّث تحليل المزاج. — محرر المذكرات — أُعيد تصميمه في 0.25.8: شريط أدوات سفلي بأوراق منبثقة (تنسيق/رسم/صورة/تسجيل/ملصقات/خلفية/خطوط/ألوان) + خلفيات بيئات أنمي مولّدة (5 صور بشخصيات).",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "JournalSaveButton",
     "type": "Button",
     "note": "حفظ والعودة للقائمة.",
     "goto": "JournalScreen",
     "x": 28,
     "y": 84
    },
    {
     "name": "JournalTitleField",
     "type": "OutlinedTextField",
     "note": "عنوان المذكرة.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "JournalBodyField",
     "type": "OutlinedTextField",
     "note": "نص المذكرة متعدد الأسطر.",
     "goto": "",
     "x": 50,
     "y": 32
    },
    {
     "name": "JournalMoodRow",
     "type": "FilterChip",
     "note": "اختيار المزاج.",
     "goto": "",
     "x": 50,
     "y": 58
    },
    {
     "name": "JournalBackgroundField",
     "type": "TextField",
     "note": "خلفية المذكرة.",
     "goto": "",
     "x": 50,
     "y": 70
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">معاينة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">سيظهر النص في قائمة المذكرات مع المزاج والخلفية المختارة، ويمكن تعديله أو حذفه لاحقاً.</p></div>\n<div class=\"field\"><label>العنوان</label><input value=\"يوم هادئ\"></div>\n<div class=\"field\"><label>النص</label><textarea rows=\"5\">اليوم أنجزت مهامي الثلاث، ومارست المشي 20 دقيقة...</textarea></div>\n<div class=\"sec\">المزاج</div>\n<div style=\"display:flex;gap:8px\"><button class=\"chip\">😞</button><button class=\"chip\">😐</button><button class=\"chip on\">🙂</button><button class=\"chip\">😄</button></div>\n<div class=\"field\"><label>الخلفية</label><input value=\"تدرّج ليلي\"></div>\n<div class=\"sec\">وسوم</div>\n<div style=\"display:flex;gap:6px;flex-wrap:wrap\"><button class=\"chip on\">#عمل</button><button class=\"chip\">#عائلة</button><button class=\"chip\">#رياضة</button><button class=\"chip\">#قراءة</button></div>\n<div class=\"group\"><div class=\"row\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>خاص</b><span>لا يظهر في المنتدى</span></div><span class=\"pill\">مفعّل</span></div></div>\n<div style=\"display:flex;gap:8px\"><button class=\"btn outline\" style=\"flex:1\" data-goto=\"JournalScreen\">إلغاء</button><button class=\"btn\" style=\"flex:1\" data-goto=\"JournalScreen\">حفظ</button></div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "GameActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في اللعبة.",
     "goto": "GameScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "GameList",
     "type": "V3Row",
     "note": "قائمة عناصر اللعبة.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>اللعبة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>اللعبة</h1><p>حملات يومية وتحديات ونقاط خبرة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الحملات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل حملة يومية تتجدد منتصف الليل، والأسبوعية كل يوم سبت.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">حملات يومية وتحديات ونقاط خبرة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🎯</span><div class=\"txt\"><b>حملة الصباح</b><span>3 مهام · متاحة</span></div></div><div class=\"row\"><span class=\"ic\">🗓</span><div class=\"txt\"><b>حملة الأسبوع</b><span>7 مهام · 2 منجز</span></div></div><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>تسجيل الحضور</b><span>اليوم</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"GameScreen\">تحدّي جديد</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "RewardsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المكافآت.",
     "goto": "ShopScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "RewardsList",
     "type": "V3Row",
     "note": "قائمة عناصر المكافآت.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المكافآت</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المكافآت</h1><p>استبدل نقاطك بمكافآت.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الاستبدال</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الاستبدال نهائي ولا يمكن التراجع عنه.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">استبدل نقاطك بمكافآت.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🎁</span><div class=\"txt\"><b>150 XP</b><span>باقة أفاتار</span></div></div><div class=\"row\"><span class=\"ic\">🖼</span><div class=\"txt\"><b>500 XP</b><span>خلفية جديدة</span></div></div><div class=\"row\"><span class=\"ic\">👑</span><div class=\"txt\"><b>1200 XP</b><span>لقب أسطوري</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"ShopScreen\">فتح المتجر</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "ShopActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المتجر.",
     "goto": "RewardsScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "ShopList",
     "type": "V3Row",
     "note": "قائمة عناصر المتجر.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المتجر</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المتجر</h1><p>اشترِ سمات ومكافآت.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الدفع</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الشراء يُخصم من رصيد الذهب داخل التطبيق فقط.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">اشترِ سمات ومكافآت.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🌌</span><div class=\"txt\"><b>خلفية ليلية</b><span>300 ذهبة</span></div></div><div class=\"row\"><span class=\"ic\">🏅</span><div class=\"txt\"><b>لقب الحكيم</b><span>800 ذهبة</span></div></div><div class=\"row\"><span class=\"ic\">🔥</span><div class=\"txt\"><b>أفاتار ناري</b><span>500 ذهبة</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"RewardsScreen\">المكافآت</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "RaidsList",
     "type": "V3Row",
     "note": "قائمة عناصر الغزوات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الغزوات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الغزوات</h1><p>انضم إلى تحديات جماعية.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الغزوات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">تحتاج اتصالاً بالخادم للانضمام ومتابعة المشاركين.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">انضم إلى تحديات جماعية.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">⚔</span><div class=\"txt\"><b>غزوة الفجر</b><span>8/12 مشارك · بعد 20 دقيقة</span></div></div><div class=\"row\"><span class=\"ic\">💰</span><div class=\"txt\"><b>غزوة المال</b><span>3/8 مشارك · غداً</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LearnActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التعلّم.",
     "goto": "LearnScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "LearnList",
     "type": "V3Row",
     "note": "قائمة عناصر التعلّم.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التعلّم</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التعلّم</h1><p>خطط تعليمية وحزمة دروس.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الخطط</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الخطط القادمة من الخادم تُنزَّل مرة واحدة ثم تعمل دون اتصال.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">خطط تعليمية وحزمة دروس.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">➗</span><div class=\"txt\"><b>خطة الرياضيات</b><span>الأسبوع 3 من 8</span></div></div><div class=\"row\"><span class=\"ic\">🔤</span><div class=\"txt\"><b>خطة اللغة</b><span>لم تبدأ</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"LearnScreen\">خطة جديدة</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LibraryActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المكتبة.",
     "goto": "LearnScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "LibraryList",
     "type": "V3Row",
     "note": "قائمة عناصر المكتبة.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المكتبة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المكتبة</h1><p>كتبك وخططك التعليمية.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الكتب</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل كتاب يحفظ صفحتك الأخيرة ووقت القراءة تلقائياً.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">كتبك وخططك التعليمية.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📖</span><div class=\"txt\"><b>كتاب قيد القراءة</b><span>الصفحة 42 من 180</span></div></div><div class=\"row\" data-goto=\"LearnScreen\"><span class=\"ic\">🎓</span><div class=\"txt\"><b>خطط التعلّم</b><span>3 خطط</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"LearnScreen\">فتح خطط التعلّم</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
   "role": "الأذكار — أذكار الصباح والمساء. — الأذكار — أُعيد بناؤها بالكامل بأسلوب المعاينة: بطاقتان «أذكار الصباح 🌅 / أذكار المساء 🌙» مستقلتان (تُفتحان مباشرة من الصفحة الرئيسية)، شريط «🎧 استمع» يحوّل نص الذكر إلى صوت عربي (TTS)، «الذكر N من M» بنقاط تقدّم، عدّاد دائري كبير لكل ذكر مع «متابعة»، ومفضلة بالنجوم مع بحث.",
   "elements": [
    {
     "name": "BackButton",
     "type": "IconButton",
     "note": "زر الرجوع في الشريط العلوي (popBackStack).",
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "AdhkarList",
     "type": "V3Row",
     "note": "قائمة عناصر الأذكار.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الأذكار</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الأذكار</h1><p>أذكار الصباح والمساء.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التذكير</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يمكن جدولة إشعار لكل ذكر، ويُحسب العدّ محلياً.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">أذكار الصباح والمساء.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🌅</span><div class=\"txt\"><b>أذكار الصباح</b><span>12 ذكراً</span></div></div><div class=\"row\"><span class=\"ic\">🌙</span><div class=\"txt\"><b>أذكار المساء</b><span>10 أذكار</span></div></div><div class=\"row\"><span class=\"ic\">🛏</span><div class=\"txt\"><b>أذكار النوم</b><span>6 أذكار</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "AlarmActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المنبّه.",
     "goto": "AlarmScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "AlarmList",
     "type": "V3Row",
     "note": "قائمة عناصر المنبّه.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المنبّه</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المنبّه</h1><p>منبّهات ذكية مرتبطة بمهامك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">المنبّهات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يعمل المنبّه دون اتصال، ويحتاج إذن الإشعارات والمنبّه الدقيق.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">منبّهات ذكية مرتبطة بمهامك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">⏰</span><div class=\"txt\"><b>06:30</b><span>منبّه الصباح · يومي</span></div></div><div class=\"row\"><span class=\"ic\">🌙</span><div class=\"txt\"><b>22:30</b><span>تذكير النوم</span></div></div><div class=\"row\"><span class=\"ic\">✨</span><div class=\"txt\"><b>منبّه ذكي</b><span>يقرأ جدولك غداً</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"AlarmScreen\">منبّه جديد</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "WatchList",
     "type": "V3Row",
     "note": "قائمة عناصر مراقبة الشاشة.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>مراقبة الشاشة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>مراقبة الشاشة</h1><p>تابع وقتك على الشاشة يومياً.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الخصوصية</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">تُقرأ إحصاءات الاستخدام من النظام ولا تُرفع إلا بموافقتك.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تابع وقتك على الشاشة يومياً.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📱</span><div class=\"txt\"><b>اليوم</b><span>3 ساعات 42 دقيقة</span></div></div><div class=\"row\"><span class=\"ic\">📈</span><div class=\"txt\"><b>الأسبوع</b><span>21 ساعة</span></div></div><div class=\"row\"><span class=\"ic\">💬</span><div class=\"txt\"><b>أكثر تطبيق</b><span>الرسائل · 52 دقيقة</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LinkCleanerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى CleanerScreen.",
     "goto": "CleanerScreen",
     "x": 50,
     "y": 21.4
    },
    {
     "name": "LinkFileManagerScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى FileManagerScreen.",
     "goto": "FileManagerScreen",
     "x": 50,
     "y": 32.9
    },
    {
     "name": "LinkMediaVaultScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى MediaVaultScreen.",
     "goto": "MediaVaultScreen",
     "x": 50,
     "y": 44.3
    },
    {
     "name": "LinkDiagnosticsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى DiagnosticsScreen.",
     "goto": "DiagnosticsScreen",
     "x": 50,
     "y": 55.7
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DeviceProList",
     "type": "V3Row",
     "note": "قائمة عناصر أدوات الجهاز.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>أدوات الجهاز</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>أدوات الجهاز</h1><p>كل أدوات النظام في مكان واحد.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الأدوات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل أداة تعمل مستقلة وتطلب إذنها عند الحاجة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">كل أدوات النظام في مكان واحد.</p><div class=\"group\"><div class=\"row\" data-goto=\"CleanerScreen\"><span class=\"ic\">🧹</span><div class=\"txt\"><b>التنظيف</b><span>تحرير مساحة</span></div></div><div class=\"row\" data-goto=\"FileManagerScreen\"><span class=\"ic\">📁</span><div class=\"txt\"><b>الملفات</b><span>مدير الملفات</span></div></div><div class=\"row\" data-goto=\"MediaVaultScreen\"><span class=\"ic\">🖼</span><div class=\"txt\"><b>الوسائط</b><span>الخزنة المرئية</span></div></div><div class=\"row\" data-goto=\"DiagnosticsScreen\"><span class=\"ic\">🩺</span><div class=\"txt\"><b>التشخيص</b><span>فحص النظام</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "CleanerActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التنظيف.",
     "goto": "CleanerScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "CleanerList",
     "type": "V3Row",
     "note": "قائمة عناصر التنظيف.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التنظيف</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التنظيف</h1><p>حرّر مساحة بأمان.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الحذف</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">لا يُحذف أي ملف خارج مساحة التطبيق دون اختيارك.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">حرّر مساحة بأمان.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🗑</span><div class=\"txt\"><b>ملفات مؤقتة</b><span>420 MB</span></div></div><div class=\"row\"><span class=\"ic\">📥</span><div class=\"txt\"><b>تنزيلات قديمة</b><span>1.1 GB</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"CleanerScreen\">تحليل المساحة</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div><div class=\"card\" style=\"display:grid;gap:8px\"><b style=\"font-size:14px\">ما يمكن تحريره</b>\n<div class=\"meta\"><span>ذاكرة التخزين المؤقت</span><span>420 MB</span></div><div class=\"meta\"><span>تنزيلات قديمة</span><span>1.1 GB</span></div>\n<div class=\"meta\"><span>ملفات مكررة</span><span>240 MB</span></div><div class=\"meta\"><span>تطبيقات غير مستخدمة</span><span>3 تطبيقات</span></div></div>\n<div class=\"note\">الحذف نهائي بعد التأكيد؛ راجع العناصر قبل التنظيف.</div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "ContactsList",
     "type": "V3Row",
     "note": "قائمة عناصر جهات الاتصال.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>جهات الاتصال</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>جهات الاتصال</h1><p>اربط جهات اتصالك بحسابك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الخصوصية</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">تُقرأ جهات الاتصال بإذنك فقط، وتُخزَّن أرقام مختصرة محلياً دون رفعها للخادم.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">اربط جهات اتصالك بحسابك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📥</span><div class=\"txt\"><b>استيراد</b><span>من دفتر الهاتف</span></div></div><div class=\"row\"><span class=\"ic\">🔗</span><div class=\"txt\"><b>المرتبطة</b><span>12 جهة</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LinkAuthGateScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى AuthGateScreen.",
     "goto": "AuthGateScreen",
     "x": 50,
     "y": 30
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "AccountsList",
     "type": "V3Row",
     "note": "قائمة عناصر الحسابات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الحسابات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الحسابات</h1><p>أدر حساباتك على هذا الجهاز.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">العزل</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل حساب له بياناته المحلية المنفصلة تماماً.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">أدر حساباتك على هذا الجهاز.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">👤</span><div class=\"txt\"><b>يوسف</b><span>yswef@example.com · نشط</span></div><span class=\"pill\">نشط</span></div><div class=\"row\" data-goto=\"AuthGateScreen\"><span class=\"ic\">➕</span><div class=\"txt\"><b>إضافة حساب</b><span>تسجيل دخول حساب آخر</span></div></div><div class=\"row\"><span class=\"ic\">🔄</span><div class=\"txt\"><b>تبديل الحساب</b><span>يحفظ لقطة كاملة قبل التبديل</span></div></div><div class=\"row\"><span class=\"ic\">🔑</span><div class=\"txt\"><b>الأكواد</b><span>أكواد التسجيل المحفوظة</span></div><span class=\"pill\">3</span></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DevicesList",
     "type": "V3Row",
     "note": "قائمة عناصر الأجهزة.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الأجهزة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الأجهزة</h1><p>أجهزتك النشطة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الأمان</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">إنهاء جلسة لا يحذف بياناتك؛ يعيدك فقط لشاشة الدخول على ذلك الجهاز.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">أجهزتك النشطة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📱</span><div class=\"txt\"><b>هذا الجهاز</b><span>Android 14 · نشط الآن</span></div></div><div class=\"row\"><span class=\"ic\">📱</span><div class=\"txt\"><b>جهاز لوحي</b><span>Android 13 · منذ يومين</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "DiagnosticsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التشخيص.",
     "goto": "DiagnosticsScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DiagnosticsList",
     "type": "V3Row",
     "note": "قائمة عناصر التشخيص.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التشخيص</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التشخيص</h1><p>فحص النظام وإصلاحات آمنة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الخصوصية</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">لا IMEI ولا رقم هاتف ولا SSID حقيقي ولا موقع في الحزمة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">فحص النظام وإصلاحات آمنة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🔋</span><div class=\"txt\"><b>البطارية</b><span>78% · صحة جيدة</span></div></div><div class=\"row\"><span class=\"ic\">💾</span><div class=\"txt\"><b>التخزين</b><span>82% مستخدم</span></div></div><div class=\"row\"><span class=\"ic\">📶</span><div class=\"txt\"><b>الشبكة</b><span>Wi-Fi · مستقرة</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"DiagnosticsScreen\">تقرير جديد</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "TestsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الاختبارات.",
     "goto": "TestsScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "TestsList",
     "type": "V3Row",
     "note": "قائمة عناصر الاختبارات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الاختبارات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الاختبارات</h1><p>تحقّق سريع من سلامة المميزات.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">كيف تعمل؟</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل اختبار يفحص ميزة واحدة ويعطيك نتيجته فوراً دون إرسال أي بيانات.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تحقّق سريع من سلامة المميزات.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">👤</span><div class=\"txt\"><b>الحساب</b><span>✔ ناجح</span></div></div><div class=\"row\"><span class=\"ic\">🔔</span><div class=\"txt\"><b>الإشعارات</b><span>✔ ناجح</span></div></div><div class=\"row\"><span class=\"ic\">♿</span><div class=\"txt\"><b>إمكانية الوصول</b><span>⚠ يحتاج انتباه</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"TestsScreen\">إعادة الاختبار</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LicenseActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الترخيص.",
     "goto": "LicenseScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "LicenseList",
     "type": "V3Row",
     "note": "قائمة عناصر الترخيص.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الترخيص</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الترخيص</h1><p>فعّل ميزات النسخة الكاملة.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">ماذا يفتح الترخيص؟</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">المزامنة السحابية، النسخ الاحتياطي التلقائي، سمات المتجر الكاملة، ودعم التطوير المستمر.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">فعّل ميزات النسخة الكاملة.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">ℹ</span><div class=\"txt\"><b>الحالة</b><span>غير مفعّل</span></div></div><div class=\"row\"><span class=\"ic\">🔑</span><div class=\"txt\"><b>الكود</b><span>30 حرفاً</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"LicenseScreen\">تفعيل</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "RightsActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الحقوق.",
     "goto": "HomeScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "RightsList",
     "type": "V3Row",
     "note": "قائمة عناصر الحقوق.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الحقوق</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الحقوق</h1><p>خصوصيتك وحقوقك في التطبيق.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">بياناتك تبقى لك</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يمكنك تصدير نسخة كاملة أو حذف كل شيء من داخل التطبيق في أي وقت.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">خصوصيتك وحقوقك في التطبيق.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🔐</span><div class=\"txt\"><b>الخصوصية</b><span>بيانات الجهاز لا تُرسل تلقائياً</span></div></div><div class=\"row\"><span class=\"ic\">📤</span><div class=\"txt\"><b>التصدير</b><span>نسخة كاملة من بياناتك</span></div></div><div class=\"row\"><span class=\"ic\">🗑</span><div class=\"txt\"><b>الحذف</b><span>حذف كل البيانات</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"HomeScreen\">أوافق</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LinkTestsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى TestsScreen.",
     "goto": "TestsScreen",
     "x": 50,
     "y": 30
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "DevmodeList",
     "type": "V3Row",
     "note": "قائمة عناصر وضع المطور.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>وضع المطور</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>وضع المطور</h1><p>أدوات تشخيص متقدّمة للمطوّر.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">للخبراء</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">المفاتيح هنا تخص المطوّر وتُسجَّل كل عملية.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">أدوات تشخيص متقدّمة للمطوّر.</p><div class=\"group\"><div class=\"row\" data-goto=\"TestsScreen\"><span class=\"ic\">🧪</span><div class=\"txt\"><b>اختبارات المميزات</b><span>26 اختباراً</span></div></div><div class=\"row\"><span class=\"ic\">💾</span><div class=\"txt\"><b>نسخة الحالة</b><span>آخر نسخة</span></div></div><div class=\"row\"><span class=\"ic\">🧾</span><div class=\"txt\"><b>فوارق الإصدارات</b><span>0.25.4</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "UpdaterActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في التحديث.",
     "goto": "UpdaterScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "UpdaterList",
     "type": "V3Row",
     "note": "قائمة عناصر التحديث.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التحديث</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التحديث</h1><p>احصل على أحدث إصدار.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التحقق</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">يُتحقق من توقيع الحزمة قبل التثبيت، وتُرفض أي حزمة غير موقّعة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">احصل على أحدث إصدار.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📦</span><div class=\"txt\"><b>الإصدار الحالي</b><span>0.25.4 (30)</span></div></div><div class=\"row\"><span class=\"ic\">🔎</span><div class=\"txt\"><b>آخر إصدار</b><span>تحقّق الآن</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"UpdaterScreen\">تحقّق من التحديث</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "VisibilityList",
     "type": "V3Row",
     "note": "قائمة عناصر الظهور.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الظهور</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الظهور</h1><p>اختَر ما تشاركه.</p></div></div><div class=\"body\"><p style=\"margin:0;font-size:13px;color:#5E5A6E\">اختَر ما تشاركه.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>المهام</b><span>ظاهر</span></div></div><div class=\"row\"><span class=\"ic\">🚫</span><div class=\"txt\"><b>المال</b><span>مخفي</span></div></div><div class=\"row\"><span class=\"ic\">✅</span><div class=\"txt\"><b>العادات</b><span>ظاهر</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div><div class=\"card\" style=\"display:grid;gap:10px\"><b style=\"font-size:14px\">أين تُشارَك البيانات؟</b>\n<p style=\"margin:0;font-size:13px;color:#5E5A6E\">الظهور يتحكم بما يظهر في الملف العام والمنتدى فقط، ولا يؤثر على المزامنة أو الخزنة. كل مفتاح يُحفظ محلياً ويُطبَّق فوراً.</p>\n<div class=\"group\"><div class=\"row\"><span class=\"ic\">📊</span><div class=\"txt\"><b>الإحصاءات العامة</b><span>الإنجاز والسلاسل</span></div><span class=\"pill\">ظاهر</span></div>\n<div class=\"row\"><span class=\"ic\">📔</span><div class=\"txt\"><b>المذكرات</b><span>نصوصك الخاصة</span></div><span class=\"pill\">مخفي</span></div>\n<div class=\"row\"><span class=\"ic\">🏅</span><div class=\"txt\"><b>الرتبة والأوسمة</b><span>تظهر للمجتمع</span></div><span class=\"pill\">ظاهر</span></div></div>\n</div><div class=\"note\">يمكنك تغيير أي نوع في أي وقت؛ لا تتم مشاركة أي بيانات دون تفعيلك.</div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "AppsList",
     "type": "V3Row",
     "note": "قائمة عناصر التطبيقات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التطبيقات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التطبيقات</h1><p>أدر تطبيقات جهازك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">ملاحظة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">إخفاء التطبيق هنا لا يحذفه من الجهاز.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">أدر تطبيقات جهازك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">💬</span><div class=\"txt\"><b>الرسائل</b><span>ظاهر</span></div></div><div class=\"row\"><span class=\"ic\">📷</span><div class=\"txt\"><b>الكاميرا</b><span>مخفي</span></div></div><div class=\"row\"><span class=\"ic\">🏦</span><div class=\"txt\"><b>البنك</b><span>ظاهر</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div><div class=\"card\"><b style=\"font-size:14px\">ملخص</b>\n<div class=\"meta\"><span>إجمالي التطبيقات</span><span>64</span></div>\n<div class=\"meta\"><span>المخفية</span><span>6</span></div>\n<div class=\"meta\"><span>المثبّتة على الشاشة</span><span>12</span></div><div class=\"meta\"><span>المساحة المستخدمة</span><span>18.4 GB</span></div></div>\n<div class=\"group\"><div class=\"row\"><span class=\"ic\">🔍</span><div class=\"txt\"><b>بحث وتصفية</b><span>بالاسم، الحجم، آخر استخدام</span></div></div>\n<div class=\"row\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>تطبيقات مقفلة</b><span>3 تطبيقات تحتاج بصمة</span></div></div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "MediaVaultActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في الوسائط.",
     "goto": "MediaVaultScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "MediaVaultList",
     "type": "V3Row",
     "note": "قائمة عناصر الوسائط.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الوسائط</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الوسائط</h1><p>معرض محمي على الجهاز.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">التشفير</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الوسائط المخفية تبقى داخل مساحة التطبيق الخاصة ومحمية برمز القفل.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">معرض محمي على الجهاز.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🔒</span><div class=\"txt\"><b>الصور المخفية</b><span>24 صورة</span></div></div><div class=\"row\"><span class=\"ic\">🎬</span><div class=\"txt\"><b>مقاطع الفيديو</b><span>3 مقاطع</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"MediaVaultScreen\">فتح المعرض</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LinkPdfReaderScreen",
     "type": "Button",
     "note": "مدخل إلى قارئ PDF.",
     "goto": "PdfReaderScreen",
     "x": 50,
     "y": 88
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "FileManagerList",
     "type": "V3Row",
     "note": "قائمة عناصر الملفات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الملفات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الملفات</h1><p>تصفّح ملفاتك وأدرها.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">الوصول</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الوصول عبر منتقي النظام (SAF) دون أذونات تخزين عامة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تصفّح ملفاتك وأدرها.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📂</span><div class=\"txt\"><b>مجلد التنزيل</b><span>12 ملفاً</span></div></div><div class=\"row\"><span class=\"ic\">📄</span><div class=\"txt\"><b>مستندات</b><span>8 ملفات</span></div></div><div class=\"row\"><span class=\"ic\">🖼</span><div class=\"txt\"><b>صور</b><span>64 ملفاً</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div><a data-goto=\"PdfReaderScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">قارئ PDF</a></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "PdfPageView",
     "type": "Box",
     "note": "عرض صفحة PDF.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "PdfPageControls",
     "type": "Row",
     "note": "السابق/التالي ورقم الصفحة.",
     "goto": "",
     "x": 50,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\">\n<div class=\"mono\" style=\"min-height:60vh;display:grid;place-items:center;background:#EEE9F7\">📄 صفحة PDF</div>\n<div style=\"display:flex;gap:8px;justify-content:center;margin-top:12px\"><button class=\"btn outline\">◀</button><span class=\"pill\">3 / 24</span><button class=\"btn outline\">▶</button></div>\n<div class=\"card\"><b style=\"font-size:14px\">المستند</b>\n<div class=\"meta\"><span>الملف</span><span>docs/GIT_BOOK.pdf</span></div><div class=\"meta\"><span>الصفحات</span><span>24</span></div><div class=\"meta\"><span>الحجم</span><span>1.8 MB</span></div></div>\n<div class=\"group\"><div class=\"row\"><span class=\"ic\">🔍</span><div class=\"txt\"><b>تكبير</b><span>عرض الصفحة كاملة</span></div></div>\n<div class=\"row\"><span class=\"ic\">🔗</span><div class=\"txt\"><b>فتح بالخارج</b><span>تطبيق PDF آخر</span></div></div></div></div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "ForumActionFab",
     "type": "FloatingActionButton",
     "note": "إجراء الإضافة في المنتدى.",
     "goto": "ForumScreen",
     "x": 12,
     "y": 84
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "ForumList",
     "type": "V3Row",
     "note": "قائمة عناصر المنتدى.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المنتدى</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المنتدى</h1><p>ناقش وشارك تجاربك.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">قواعد المنتدى</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">اكتب بأدب، لا تشارك بيانات شخصية، ويُحذف المحتوى المخالف بعد مراجعة المشرف.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">ناقش وشارك تجاربك.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">✍</span><div class=\"txt\"><b>موضوع جديد</b><span>اكتب مشاركة</span></div></div><div class=\"row\"><span class=\"ic\">💬</span><div class=\"txt\"><b>آخر المواضيع</b><span>12 موضوعاً</span></div></div></div><button class=\"btn block\" style=\"margin-top:10px\" data-goto=\"ForumScreen\">نشر موضوع</button></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "SiblingAppsList",
     "type": "V3Row",
     "note": "قائمة عناصر تطبيقات أخرى.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>تطبيقات أخرى</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>تطبيقات أخرى</h1><p>تطبيقات من Y-Dimensions.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">عن العائلة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">كل تطبيقات Y-Dimensions تتشارك نفس الحساب والتزامن ومظهر الواجهة.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">تطبيقات من Y-Dimensions.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">📝</span><div class=\"txt\"><b>Y-Notes</b><span>مذكرات وورد</span></div></div><div class=\"row\"><span class=\"ic\">📚</span><div class=\"txt\"><b>Y-Learn</b><span>تعلّم تفاعلي</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "LifeList",
     "type": "V3Row",
     "note": "قائمة عناصر أبعاد الحياة.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>أبعاد الحياة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>أبعاد الحياة</h1><p>الصحة والتعلّم والعبادات والمكتبة في تبويب واحد.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">أبعادك الأربعة</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">الصحة والتعلّم والعبادات والمكتبة في تبويب واحد مع مؤشر لكل بُعد.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">الصحة والتعلّم والعبادات والمكتبة في تبويب واحد.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">🫀</span><div class=\"txt\"><b>الصحة</b><span>3 عادات</span></div></div><div class=\"row\"><span class=\"ic\">📚</span><div class=\"txt\"><b>التعلّم</b><span>خطتان</span></div></div><div class=\"row\"><span class=\"ic\">🕌</span><div class=\"txt\"><b>العبادات</b><span>5 فرائض</span></div></div><div class=\"row\"><span class=\"ic\">📖</span><div class=\"txt\"><b>المكتبة</b><span>12 كتاباً</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QuickAddFab",
     "type": "FloatingActionButton",
     "note": "زر + العائم يفتح لوحة الإضافة السريعة.",
     "goto": "QuickAddSheet",
     "x": 12,
     "y": 84
    },
    {
     "name": "NotiflogList",
     "type": "V3Row",
     "note": "قائمة عناصر سجلّ الإشعارات.",
     "goto": "",
     "x": 50,
     "y": 45
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>سجلّ الإشعارات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>سجلّ الإشعارات</h1><p>كل ما وصلك مصنّفاً.</p></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">السجل</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">تبقى آخر 500 إشعار فقط ويُحذف الأقدم تلقائياً.</p></div><p style=\"margin:0;font-size:13px;color:#5E5A6E\">كل ما وصلك مصنّفاً.</p><div class=\"group\"><div class=\"row\"><span class=\"ic\">💳</span><div class=\"txt\"><b>بنك: عملية شراء</b><span>مالي · 12:30</span></div></div><div class=\"row\"><span class=\"ic\">⏰</span><div class=\"txt\"><b>تذكير مهمة</b><span>مهم · 09:00</span></div></div><div class=\"row\"><span class=\"ic\">💬</span><div class=\"txt\"><b>رسالة</b><span>عام · 08:10</span></div></div></div></div><button class=\"fab\" data-goto=\"QuickAddSheet\" aria-label=\"إضافة\">+</button></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "WorkoutFinishButton",
     "type": "Button",
     "note": "إنهاء التمرين والعودة.",
     "goto": "WorkoutsScreen",
     "x": 50,
     "y": 86
    },
    {
     "name": "WorkoutProgressHeader",
     "type": "Card",
     "note": "عنوان التمرين ومدّته ومستواه والحركة الحالية.",
     "goto": "",
     "x": 50,
     "y": 22
    },
    {
     "name": "WorkoutStepsList",
     "type": "V3Row",
     "note": "حركات التمرين وحالتها.",
     "goto": "",
     "x": 50,
     "y": 62
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:grid;gap:8px;text-align:center\">\n  <b style=\"font-size:16px\">تمرين الصباح</b>\n  <span style=\"font-size:12px;color:#5E5A6E\">15 دقيقة · متوسط · 6 حركات</span>\n  <div style=\"width:100%;height:140px;border-radius:16px;background:linear-gradient(135deg,#FF5F6D,#8E0F28);display:grid;place-items:center;color:#fff;font-size:34px\">🏃</div>\n  <div class=\"bar\"><i style=\"width:25%\"></i></div>\n  <span style=\"font-size:12px;color:#5E5A6E\">الحركة 2 من 6</span>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><div class=\"txt\"><b>القفز على المكان</b><span>30 ثانية</span></div><span class=\"pill\">تم</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>سكوات</b><span>12 تكراراً</span></div><span class=\"pill\">جارٍ</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>إطالة</b><span>20 ثانية</span></div></div>\n</div>\n<button class=\"btn block\" data-goto=\"WorkoutsScreen\">إنهاء التمرين</button>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "RepoCard",
     "type": "BookCard",
     "note": "المستودع المحدد: الاسم والنوع محلي/بعيد.",
     "goto": "GitRepoDetailScreen",
     "x": 50,
     "y": 26
    },
    {
     "name": "OverviewContent",
     "type": "BookCard",
     "note": "الفرع وآخر Commit والحالة وعدد التغييرات.",
     "goto": "GitChangesScreen",
     "x": 50,
     "y": 38
    },
    {
     "name": "GitLocalReposRow",
     "type": "HubRow",
     "note": "ينقل إلى المستودعات المحلية.",
     "goto": "GitLocalReposScreen",
     "x": 50,
     "y": 50
    },
    {
     "name": "GitGitHubRow",
     "type": "HubRow",
     "note": "ينقل إلى مستودعات GitHub.",
     "goto": "GitGitHubScreen",
     "x": 50,
     "y": 56
    },
    {
     "name": "GitCommitsRow",
     "type": "HubRow",
     "note": "ينقل إلى الالتزامات.",
     "goto": "GitCommitsScreen",
     "x": 50,
     "y": 67
    },
    {
     "name": "GitBranchesRow",
     "type": "HubRow",
     "note": "ينقل إلى الفروع.",
     "goto": "GitBranchesScreen",
     "x": 50,
     "y": 72
    },
    {
     "name": "GitHistoryRow",
     "type": "HubRow",
     "note": "ينقل إلى التاريخ والفروقات.",
     "goto": "GitHistoryScreen",
     "x": 50,
     "y": 77
    },
    {
     "name": "GitSyncRow",
     "type": "HubRow",
     "note": "ينقل إلى المزامنة.",
     "goto": "GitSyncScreen",
     "x": 50,
     "y": 82
    },
    {
     "name": "GitToolsGroup",
     "type": "HubRow",
     "note": "النسخ، النقل، الجودة، الوسوم، الإعدادات.",
     "goto": "GitBackupsScreen",
     "x": 50,
     "y": 90
    },
    {
     "name": "LinkGitMigrationScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitMigrationScreen.",
     "goto": "GitMigrationScreen",
     "x": 50,
     "y": 23.3
    },
    {
     "name": "LinkGitQualityScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitQualityScreen.",
     "goto": "GitQualityScreen",
     "x": 50,
     "y": 36.7
    },
    {
     "name": "LinkGitTagsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitTagsScreen.",
     "goto": "GitTagsScreen",
     "x": 50,
     "y": 50
    },
    {
     "name": "LinkGitSettingsScreen",
     "type": "Button",
     "note": "زر/رابط داخل الشاشة ينقل إلى GitSettingsScreen.",
     "goto": "GitSettingsScreen",
     "x": 50,
     "y": 63.3
    },
    {
     "name": "BookHeader",
     "type": "BookHeader",
     "note": "بطاقة رأس الكتاب البرتقالية.",
     "goto": "",
     "x": 50,
     "y": 15
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title></title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1></h1></div></div><div class=\"body\"><div class=\"card\"><b style=\"font-size:14px\">معلومات</b><p style=\"margin:6px 0 0;font-size:13px;color:#5E5A6E\">افتح تفاصيل المستودع من زر المعلومات أعلى الصفحة.</p></div>\n<div class=\"card\" style=\"background:linear-gradient(135deg,#EA6D2C,#5C1E04);color:#fff;border:0\">\n  <b style=\"font-size:16px\">إدارة مستودعات Git</b>\n  <p style=\"margin:4px 0 0;font-size:12px;opacity:.92\">مستودعك المحدد يُحفظ أثناء التنقل بين الصفحات.</p>\n</div>\n<div class=\"card\">\n  <div class=\"meta\"><span>المستودع</span><span>yousuf-toolkit-app</span></div>\n  <div class=\"meta\"><span>الفرع الحالي</span><span>arena/c13def11</span></div>\n  <div class=\"meta\"><span>آخر Commit</span><span>7115849 · إضافة اختبارات</span></div>\n  <div class=\"meta\"><span>الحالة</span><span class=\"pill\">متزامن</span></div>\n  <div class=\"meta\"><span>التغييرات</span><span>3 معدّلة · 1 جديد</span></div>\n</div>\n<div class=\"sec\">المستودعات</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"GitLocalReposScreen\"><span class=\"ic\">📁</span><div class=\"txt\"><b>المستودعات المحلية</b><span>فتح مجلد عبر SAF ونسخه كلقطة</span></div></div>\n  <div class=\"row\" data-goto=\"GitGitHubScreen\"><span class=\"ic\">🐙</span><div class=\"txt\"><b>مستودعات GitHub</b><span>ربط وإنشاء وإدارة حسب الصلاحيات</span></div></div>\n</div>\n<div class=\"sec\">سير العمل</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"GitChangesScreen\"><span class=\"ic\">✏</span><div class=\"txt\"><b>التغييرات</b><span>مرحّل/غير مرحّل/جديد/محذوف</span></div></div>\n  <div class=\"row\" data-goto=\"GitCommitsScreen\"><span class=\"ic\">✅</span><div class=\"txt\"><b>الالتزامات</b><span>Commit لكل ملف أو مجمّع</span></div></div>\n  <div class=\"row\" data-goto=\"GitBranchesScreen\"><span class=\"ic\">🌿</span><div class=\"txt\"><b>الفروع</b><span>إنشاء وتبديل وحذف محمي</span></div></div>\n  <div class=\"row\" data-goto=\"GitHistoryScreen\"><span class=\"ic\">🕘</span><div class=\"txt\"><b>التاريخ والفروقات</b><span>بحث ومقارنة واستعادة ملف</span></div></div>\n  <div class=\"row\" data-goto=\"GitSyncScreen\"><span class=\"ic\">🔄</span><div class=\"txt\"><b>المزامنة</b><span>Fetch ثم تحليل Ahead/Behind/Conflicted</span></div></div>\n</div>\n<div class=\"sec\">البيانات والأدوات</div>\n<div class=\"group\">\n  <div class=\"row\" data-goto=\"GitBackupsScreen\"><span class=\"ic\">💾</span><div class=\"txt\"><b>النسخ الاحتياطية</b><span>Zip واستعادة لمجلد جديد</span></div></div>\n  <div class=\"row\" data-goto=\"GitMigrationScreen\"><span class=\"ic\">📦</span><div class=\"txt\"><b>النقل والحزم</b><span>حزم .rmpatch مع manifest وchecksums</span></div></div>\n  <div class=\"row\" data-goto=\"GitQualityScreen\"><span class=\"ic\">🛡</span><div class=\"txt\"><b>الجودة والأمان</b><span>فحص محلي للأسرار والملفات الكبيرة</span></div></div>\n  <div class=\"row\" data-goto=\"GitTagsScreen\"><span class=\"ic\">🏷</span><div class=\"txt\"><b>الوسوم والإصدارات</b><span>Tag ثم إصدار مسودّة بمرحلتين</span></div></div>\n  <div class=\"row\" data-goto=\"GitSettingsScreen\"><span class=\"ic\">⚙</span><div class=\"txt\"><b>الإعدادات والحسابات</b><span>رموز في Keystore فقط</span></div></div>\n</div>\n<div class=\"note warn\">أوامر Git المحلية (Stage/Commit/Push) تظهر «غير مدعوم» لأن محرّك Git المحلي غير مضمّن بعد.</div>\n</div></div><a data-goto=\"GitRepoDetailScreen\" style=\"display:block;margin:10px 0;padding:11px;border-radius:12px;background:#F3EFFA;color:#241A52;font-weight:700;text-decoration:none\">المستودع المحدد: الاسم والنوع محلي/بعيد.</a></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "LocalRepoList",
     "type": "BookCard",
     "note": "مستودعات محلية وأرشيفات مع نوعها وحالتها.",
     "goto": "",
     "x": 50,
     "y": 20
    },
    {
     "name": "LocalOpenFolderButton",
     "type": "OutlinedButton",
     "note": "منتقي SAF ثم نسخ لقطة.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "LocalCloneArchiveButton",
     "type": "OutlinedButton",
     "note": "استنساخ أرشيف GitHub للقراءة فقط.",
     "goto": "",
     "x": 50,
     "y": 49
    },
    {
     "name": "LocalLinkRemoteButton",
     "type": "OutlinedButton",
     "note": "ربط المستودع بعنوان بعيد.",
     "goto": "",
     "x": 50,
     "y": 58
    },
    {
     "name": "LocalRemoveButton",
     "type": "OutlinedButton",
     "note": "إزالة الرابط دون حذف الملفات.",
     "goto": "",
     "x": 50,
     "y": 72
    },
    {
     "name": "LocalDeleteButton",
     "type": "OutlinedButton",
     "note": "حذف فعلي بعد كتابة DELETE في حوار التأكيد.",
     "goto": "",
     "x": 50,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المستودعات المحلية</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المستودعات المحلية</h1><p>مجلداتك المفتوحة ومجلدات أرشيف GitHub</p></div></div><div class=\"body\">\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">📁</span><div class=\"txt\"><b>yousuf-toolkit-app</b><span>مجلد محلي · main</span></div><span class=\"pill\">محدد</span></div>\n  <div class=\"row\"><span class=\"ic\">📦</span><div class=\"txt\"><b>demo-repo</b><span>أرشيف GitHub · للقراءة فقط</span></div><span class=\"pill\">مرتبط</span></div>\n</div>\n<div style=\"display:grid;gap:8px;margin-top:12px\">\n  <button class=\"btn outline block\">اختيار مجلد (SAF)</button>\n  <button class=\"btn outline block\">استنساخ أرشيف من GitHub</button>\n  <button class=\"btn outline block\">ربط بمستودع بعيد</button>\n</div>\n<div class=\"sec\">إدارة المستودع المحدد</div>\n<div class=\"group\">\n  <div class=\"row\"><div class=\"txt\"><b>إزالة من القائمة</b><span>تزيل الرابط فقط وتُبقي ملفاتك على الجهاز</span></div></div>\n  <div class=\"row\"><div class=\"txt\"><b>حذف ملفات المستودع</b><span>حذف فعلي — يتطلب كتابة DELETE للتأكيد</span></div><span class=\"pill\" style=\"background:#FBE0E2;color:#3F0008\">خطير</span></div>\n</div>\n<div class=\"note\">يعمل الكل بمساحة التطبيق الخاصة دون أذونات تخزين؛ الوصول للمجلدات عبر منتقي SAF.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "GitHubAccountCard",
     "type": "BookCard",
     "note": "الحساب المرتبط ونطاقاته.",
     "goto": "",
     "x": 50,
     "y": 18
    },
    {
     "name": "GitHubRepoList",
     "type": "BookCard",
     "note": "مستودعات الحساب مع خصوصيتها وفرعها الافتراضي.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "GitHubCreateButton",
     "type": "OutlinedButton",
     "note": "إنشاء مستودع جديد.",
     "goto": "",
     "x": 68,
     "y": 62
    },
    {
     "name": "GitHubAttachButton",
     "type": "Button",
     "note": "ربط مستودع موجود.",
     "goto": "",
     "x": 30,
     "y": 62
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>مستودعات GitHub</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>مستودعات GitHub</h1><p>ربط وإنشاء وإدارة المستودعات</p></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:flex;gap:10px;align-items:center\">\n  <span style=\"width:40px;height:40px;border-radius:50%;background:#EA6D2C;color:#fff;display:grid;place-items:center\">🐙</span>\n  <div style=\"flex:1\"><b>@yswef</b><div style=\"font-size:12px;color:#5E5A6E\">repo, workflow</div></div>\n  <span class=\"pill\">مرتبط</span>\n</div>\n<div class=\"sec\">مستودعاتي</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">📚</span><div class=\"txt\"><b>yousuf-toolkit-app</b><span>خاص · dev · 3 نجوم</span></div></div>\n  <div class=\"row\"><span class=\"ic\">📚</span><div class=\"txt\"><b>y-dimensions-site</b><span>عام · main</span></div></div>\n</div>\n<div style=\"display:flex;gap:8px;margin-top:12px\"><button class=\"btn outline\" style=\"flex:1\">مستودع جديد</button><button class=\"btn\" style=\"flex:1\">ربط مستودع</button></div>\n<div class=\"note\">الإنشاء يحتاج نطاق repo؛ النطاقات الناقصة تُعرض برسالة واضحة بدل خطأ صامت.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "ChangesFilterChips",
     "type": "BookChips",
     "note": "شرائح الحالة الست.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "ChangesFileList",
     "type": "BookCard",
     "note": "ملفات التغيير بحالتها وعدد الأسطر.",
     "goto": "",
     "x": 50,
     "y": 32
    },
    {
     "name": "ChangesDiffPreview",
     "type": "MonoBlock",
     "note": "معاينة Diff قابلة للتمرير والنسخ.",
     "goto": "",
     "x": 50,
     "y": 62
    },
    {
     "name": "ChangesStageButton",
     "type": "OutlinedButton",
     "note": "Stage — معطّل حين لا يدعم المحرّك.",
     "goto": "",
     "x": 70,
     "y": 80
    },
    {
     "name": "ChangesUnstageButton",
     "type": "OutlinedButton",
     "note": "Unstage — معطّل حين لا يدعم المحرّك.",
     "goto": "",
     "x": 30,
     "y": 80
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التغييرات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التغييرات</h1><p>مرحّل وغير مرحّل وجديد ومحذوف</p></div></div><div class=\"body\">\n<div style=\"display:flex;gap:6px;overflow:auto\">\n  <button class=\"chip on\">الكل</button><button class=\"chip\">مرحّل</button><button class=\"chip\">غير مرحّل</button><button class=\"chip\">جديد</button><button class=\"chip\">محذوف</button><button class=\"chip\">تعارض</button>\n</div>\n<div class=\"group\" style=\"margin-top:10px\">\n  <div class=\"row\"><span class=\"ic\">M</span><div class=\"txt\"><b>GitSyncPage.kt</b><span>معدّل · +42 −8</span></div><span class=\"pill\">غير مرحّل</span></div>\n  <div class=\"row\"><span class=\"ic\">A</span><div class=\"txt\"><b>ci/check_strings.py</b><span>جديد · +60</span></div><span class=\"pill\">مرحّل</span></div>\n  <div class=\"row\"><span class=\"ic\">D</span><div class=\"txt\"><b>docs/old-notes.md</b><span>محذوف</span></div><span class=\"pill\">غير مرحّل</span></div>\n</div>\n<div class=\"sec\">معاينة الفرق</div>\n<div class=\"mono\">@@ -12,6 +12,10 @@\n- stateName = classify(ahead, behind)\n+ stateName = classify(ahead, behind, conflicted)</div>\n<div class=\"note warn\">Stage وUnstage وDiscard تحتاج محرّك Git محلياً؛ تظهر معطّلة مع السبب.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "CommitMessageField",
     "type": "OutlinedTextField",
     "note": "رسالة الالتزام مع اقتراح بادئة.",
     "goto": "",
     "x": 50,
     "y": 18
    },
    {
     "name": "CommitFileSelection",
     "type": "BookCard",
     "note": "الملفات المحدّدة ومعاينتها.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "CommitPerFileButton",
     "type": "OutlinedButton",
     "note": "خطة Commit لكل ملف.",
     "goto": "",
     "x": 70,
     "y": 62
    },
    {
     "name": "CommitGroupedButton",
     "type": "Button",
     "note": "Commit مجمّع بعد التأكيد.",
     "goto": "",
     "x": 30,
     "y": 62
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الالتزامات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الالتزامات</h1><p>Commit لكل ملف أو مجمّع</p></div></div><div class=\"body\">\n<div class=\"field\"><label>رسالة الالتزام</label><input value=\"fix: detect merge conflicts from merge base\"></div>\n<div class=\"sec\">الملفات المحدّدة</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>GitSyncPage.kt</b><span>fix: detect merge conflicts</span></div></div>\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>SyncAnalyzer.kt</b><span>fix: add conflicted state</span></div></div>\n</div>\n<div style=\"display:flex;gap:8px;margin-top:10px\"><button class=\"btn outline\" style=\"flex:1\">Commit لكل ملف</button><button class=\"btn\" style=\"flex:1\">Commit مجمّع</button></div>\n<div class=\"note\">الملفات غير المتغيرة لا تُلتزَم أبداً، ولا تُنشأ Commit فارغة. Push خطوة منفصلة بمعاينة وموافقة.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "BranchList",
     "type": "BookCard",
     "note": "فروع محلية وبعيدة مع Ahead/Behind وحماية الحالي.",
     "goto": "",
     "x": 50,
     "y": 26
    },
    {
     "name": "BranchCreateButton",
     "type": "Button",
     "note": "إنشاء فرع جديد.",
     "goto": "",
     "x": 50,
     "y": 55
    },
    {
     "name": "BranchRenameButton",
     "type": "OutlinedButton",
     "note": "إعادة تسمية فرع بعد التأكيد.",
     "goto": "",
     "x": 50,
     "y": 65
    },
    {
     "name": "BranchDeleteButton",
     "type": "OutlinedButton",
     "note": "حذف فرع مع منع الحالي/الافتراضي.",
     "goto": "",
     "x": 50,
     "y": 75
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الفروع</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الفروع</h1><p>تبديل وإنشاء وحذف محمي</p></div></div><div class=\"body\">\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">✔</span><div class=\"txt\"><b>arena/c13def11</b><span>الفرع الحالي · محلي</span></div><span class=\"pill\">الحالي</span></div>\n  <div class=\"row\"><span class=\"ic\">🌿</span><div class=\"txt\"><b>dev</b><span>2 تقدّم · 0 تأخّر</span></div><span class=\"pill\">افتراضي</span></div>\n  <div class=\"row\"><span class=\"ic\">☁</span><div class=\"txt\"><b>origin/main</b><span>بعيد</span></div></div>\n</div>\n<div style=\"display:grid;gap:8px;margin-top:12px\">\n  <button class=\"btn block\">فرع جديد</button>\n  <button class=\"btn outline block\">إعادة تسمية</button>\n  <button class=\"btn outline block\" style=\"color:#C03943;border-color:#C03943\">حذف فرع</button>\n</div>\n<div class=\"note\">لا يمكن حذف الفرع الحالي أو الافتراضي؛ يُعرض سبب المنع بدل تعطيل صامت.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "HistorySearchField",
     "type": "OutlinedTextField",
     "note": "بحث في رسائل الالتزامات.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "CommitGraphList",
     "type": "BookCard",
     "note": "رسم خطّي بسيط للـCommits مع البحث.",
     "goto": "",
     "x": 50,
     "y": 34
    },
    {
     "name": "CommitDiffBlock",
     "type": "MonoBlock",
     "note": "فرق الالتزام المحدد باتجاه LTR وزر نسخ.",
     "goto": "",
     "x": 50,
     "y": 62
    },
    {
     "name": "HistoryCopyShaButton",
     "type": "OutlinedButton",
     "note": "نسخ البصمة الكاملة.",
     "goto": "",
     "x": 65,
     "y": 82
    },
    {
     "name": "HistoryRestoreFileButton",
     "type": "OutlinedButton",
     "note": "استعادة ملف واحد بعد تأكيد.",
     "goto": "",
     "x": 28,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التاريخ والفروقات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>التاريخ والفروقات</h1><p>سجلّ ومقارنة واستعادة ملف</p></div></div><div class=\"body\">\n<div class=\"field\"><input placeholder=\"🔍 ابحث في الالتزامات...\"></div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">●</span><div class=\"txt\"><b>fix: add conflicted state</b><span>7115849 · اليوم</span></div></div>\n  <div class=\"row\"><span class=\"ic\">│</span><div class=\"txt\"><b>ci: annotate failing tests</b><span>6e2872d · أمس</span></div></div>\n  <div class=\"row\"><span class=\"ic\">●</span><div class=\"txt\"><b>docs: update GIT_BOOK</b><span>f77f148 · أمس</span></div></div>\n</div>\n<div class=\"sec\">الفرق</div>\n<div class=\"mono\">commit 7115849\n+ SyncState.CONFLICTED\n+ conflictingFiles(...)</div>\n<div style=\"display:flex;gap:8px;margin-top:10px\"><button class=\"btn outline\" style=\"flex:1\">نسخ البصمة</button><button class=\"btn outline\" style=\"flex:1\">استعادة ملف</button></div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "SyncBranchFields",
     "type": "OutlinedTextField",
     "note": "الفرع المحلي والبعيد.",
     "goto": "",
     "x": 50,
     "y": 12
    },
    {
     "name": "SyncFetchButton",
     "type": "OutlinedButton",
     "note": "Fetch: قراءة المراجع البعيدة أولاً.",
     "goto": "",
     "x": 68,
     "y": 28
    },
    {
     "name": "SyncAnalyzeButton",
     "type": "OutlinedButton",
     "note": "تحليل Ahead/Behind/Conflicted.",
     "goto": "",
     "x": 28,
     "y": 28
    },
    {
     "name": "SyncStatusCard",
     "type": "BookCard",
     "note": "الحالة الخمسية والعدّادات ووقت الـFetch.",
     "goto": "",
     "x": 50,
     "y": 44
    },
    {
     "name": "SyncMergeButton",
     "type": "OutlinedButton",
     "note": "دمج بعيد بعد معاينة؛ محظور عند التعارض.",
     "goto": "",
     "x": 50,
     "y": 64
    },
    {
     "name": "SyncPushButton",
     "type": "OutlinedButton",
     "note": "Push — غير مدعوم بلا محرّك محلي.",
     "goto": "",
     "x": 50,
     "y": 73
    },
    {
     "name": "SyncPullButton",
     "type": "OutlinedButton",
     "note": "Pull — غير مدعوم بلا محرّك محلي.",
     "goto": "",
     "x": 50,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المزامنة</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>المزامنة</h1><p>Fetch أولاً ثم التحليل والدمج</p></div></div><div class=\"body\">\n<div class=\"card\">\n  <div class=\"meta\"><span>الفرع المحلي</span><span>arena/c13def11</span></div>\n  <div class=\"meta\"><span>الفرع البعيد</span><span>origin/dev</span></div>\n  <div class=\"meta\"><span>محلي متقدّم</span><span>2</span></div>\n  <div class=\"meta\"><span>الخادم متقدّم</span><span>1</span></div>\n  <div class=\"meta\"><span>وقت Fetch</span><span>14:32</span></div>\n  <p style=\"margin:10px 0 0;font-weight:700;color:#C03943\">متعارض — ملف تغيّر على الجهتين</p>\n  <p style=\"margin:4px 0 0;font-size:12px;color:#5E5A6E\">لا يُنفَّذ Merge تلقائي؛ عالج التعارض أولاً.</p>\n</div>\n<div style=\"display:flex;gap:8px\"><button class=\"btn outline\" style=\"flex:1\">Fetch</button><button class=\"btn outline\" style=\"flex:1\">تحليل</button></div>\n<div class=\"sec\">إجراءات المزامنة</div>\n<div style=\"display:grid;gap:8px\">\n  <button class=\"btn block\" disabled style=\"opacity:.5\">دمج بعيد (محظور بالتعارض)</button>\n  <button class=\"btn outline block\">Push</button>\n  <button class=\"btn outline block\">Pull</button>\n</div>\n<div class=\"note warn\">Push وPull تحتاج محرّك Git محلياً وتبقى «غير مدعوم» مع السبب.</div>\n<div class=\"sec\">ملفات التعارض</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">⚠</span><div class=\"txt\"><b>SyncAnalyzer.kt</b><span>تغيّر محلياً وبعيداً · 3 مواضع</span></div><span class=\"pill\">تعارض</span></div>\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>GitSyncPage.kt</b><span>محلي فقط · جاهز للدمج</span></div></div>\n</div>\n<div class=\"sec\">سجلّ المزامنة</div>\n<div class=\"mono\">14:32  fetch origin  → 3 refs\n14:32  analyze       → ahead 2 / behind 1 / conflicted 1\n13:05  merge preview → blocked (conflict)</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "BackupCreateButton",
     "type": "Button",
     "note": "إنشاء نسخة مع شريط تقدّم.",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "BackupList",
     "type": "BookCard",
     "note": "النسخ المتاحة مع التاريخ والحجم.",
     "goto": "",
     "x": 50,
     "y": 40
    },
    {
     "name": "BackupRestoreButton",
     "type": "OutlinedButton",
     "note": "استعادة إلى مجلد جديد.",
     "goto": "",
     "x": 65,
     "y": 64
    },
    {
     "name": "BackupCompareButton",
     "type": "OutlinedButton",
     "note": "مقارنة قبل الاستعادة.",
     "goto": "",
     "x": 30,
     "y": 64
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>النسخ الاحتياطية</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>النسخ الاحتياطية</h1><p>Zip محلي واستعادة إلى مجلد جديد</p></div></div><div class=\"body\">\n<button class=\"btn block\">إنشاء نسخة احتياطية</button>\n<div class=\"group\" style=\"margin-top:12px\">\n  <div class=\"row\"><span class=\"ic\">💾</span><div class=\"txt\"><b>before-git-sync</b><span>اليوم 14:10 · 12 MB · 340 ملفاً</span></div><span class=\"pill\">متاحة</span></div>\n  <div class=\"row\"><span class=\"ic\">💾</span><div class=\"txt\"><b>nightly</b><span>أمس · 11.6 MB · 338 ملفاً</span></div></div>\n</div>\n<div class=\"note\">الاستعادة تُنشئ مجلداً جديداً تحت imports/ ولا تلمس مجلدك الحالي إلا باختيار صريح بعد مقارنة.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "PackageWithImagesSwitch",
     "type": "Switch",
     "note": "تبديل حزمة كاملة أم خفيفة.",
     "goto": "",
     "x": 18,
     "y": 16
    },
    {
     "name": "PackageBuildButton",
     "type": "Button",
     "note": "بناء الحزمة في الخلفية مع تقدّم.",
     "goto": "",
     "x": 50,
     "y": 30
    },
    {
     "name": "PackagePickButton",
     "type": "OutlinedButton",
     "note": "اختيار ملف .rmpatch عبر SAF.",
     "goto": "",
     "x": 50,
     "y": 44
    },
    {
     "name": "PackagePreviewList",
     "type": "BookCard",
     "note": "معاينة جديد/معدّل/متعارض مع Diff ورسالة Commit.",
     "goto": "",
     "x": 50,
     "y": 62
    },
    {
     "name": "PackageApplyButton",
     "type": "Button",
     "note": "تطبيق بعد نسخة احتياطية — دون Commit أو Push.",
     "goto": "",
     "x": 50,
     "y": 86
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>النقل والحزم</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>النقل والحزم</h1><p>حزم .rmpatch مع manifest وchecksums</p></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:grid;gap:10px\">\n  <div style=\"display:flex;align-items:center;justify-content:space-between\"><b>تضمين الصور</b><span class=\"pill\">مغلق</span></div>\n  <div class=\"note\">الحزمة الخفيفة تستبعد الصور والفيديو والملفات الحساسة وتُبقي أيقونات التطبيق، وتضع .placeholder.txt مكان كل صورة.</div>\n  <button class=\"btn block\">إنشاء حزمة ومشاركتها</button>\n</div>\n<div class=\"sec\">استيراد حزمة</div>\n<button class=\"btn outline block\">اختيار ملف .rmpatch</button>\n<div class=\"group\" style=\"margin-top:12px\">\n  <div class=\"row\"><span class=\"ic\">+</span><div class=\"txt\"><b>ci/check_strings.py</b><span>جديد · feat: add check script</span></div></div>\n  <div class=\"row\"><span class=\"ic\">~</span><div class=\"txt\"><b>SyncAnalyzer.kt</b><span>معدّل · fix: conflicted state</span></div><span class=\"pill\">متعارض</span></div>\n</div>\n<div class=\"note warn\">إدخالات DELETE لا تُطبَّق أبداً، والـplaceholder لا يُطبَّق كصورة، والملفات الغائبة عن الحزمة لا تُحذف.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "QualitySummaryCard",
     "type": "BookCard",
     "note": "ملخص الفحص: ملفات، أسرار، ملفات كبيرة، صحة.",
     "goto": "",
     "x": 50,
     "y": 22
    },
    {
     "name": "QualityFindingList",
     "type": "BookCard",
     "note": "نتائج الفحص مع إخفاء القيم.",
     "goto": "",
     "x": 50,
     "y": 48
    },
    {
     "name": "QualityRescanButton",
     "type": "Button",
     "note": "إعادة الفحص محلياً.",
     "goto": "",
     "x": 50,
     "y": 80
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الجودة والأمان</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الجودة والأمان</h1><p>فحص محلي للأسرار والملفات</p></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:grid;gap:8px\">\n  <div class=\"meta\"><span>ملفات مفحوصة</span><span>1,204</span></div>\n  <div class=\"meta\"><span>أسرار محتملة</span><span style=\"color:#C03943\">2</span></div>\n  <div class=\"meta\"><span>ملفات كبيرة (&gt; 5 MB)</span><span>3</span></div>\n  <div class=\"meta\"><span>صحة المستودع</span><span class=\"pill\">جيدة</span></div>\n</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">🔑</span><div class=\"txt\"><b>config/local.properties</b><span>مفتاح محتمل · ••••••••</span></div><span class=\"pill\" style=\"background:#FBE0E2;color:#3F0008\">حساس</span></div>\n  <div class=\"row\"><span class=\"ic\">📦</span><div class=\"txt\"><b>assets/demo.zip</b><span>18 MB</span></div><span class=\"pill\">كبير</span></div>\n</div>\n<button class=\"btn block\" style=\"margin-top:12px\">إعادة الفحص</button>\n<div class=\"note\">الفحص يعمل على الجهاز فقط، ويُخفي القيم ولا يرسل أي ملف لأي خدمة خارجية.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "TagNameField",
     "type": "OutlinedTextField",
     "note": "اسم الوسم.",
     "goto": "",
     "x": 50,
     "y": 14
    },
    {
     "name": "TagShaField",
     "type": "OutlinedTextField",
     "note": "بصمة الـCommit المستهدف.",
     "goto": "",
     "x": 50,
     "y": 21
    },
    {
     "name": "CreateTagButton",
     "type": "OutlinedButton",
     "note": "إنشاء وسم بعد تأكيد أول.",
     "goto": "",
     "x": 50,
     "y": 29
    },
    {
     "name": "ReleaseFields",
     "type": "OutlinedTextField",
     "note": "وسم وعنوان وملاحظات الإصدار.",
     "goto": "",
     "x": 50,
     "y": 46
    },
    {
     "name": "CreateDraftReleaseButton",
     "type": "OutlinedButton",
     "note": "إنشاء إصدار مسودّة بتأكيد منفصل.",
     "goto": "",
     "x": 50,
     "y": 58
    },
    {
     "name": "TagsList",
     "type": "BookCard",
     "note": "الوسوم المتاحة مع زر «استخدام للإصدار».",
     "goto": "",
     "x": 50,
     "y": 76
    },
    {
     "name": "ReleasesList",
     "type": "BookCard",
     "note": "الإصدارات بحالتها وتاريخها.",
     "goto": "",
     "x": 50,
     "y": 88
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الوسوم والإصدارات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الوسوم والإصدارات</h1><p>Tag ثم إصدار مسودّة بمرحلتين</p></div></div><div class=\"body\">\n<div class=\"field\"><label>اسم الوسم</label><input value=\"v0.25.5\"></div>\n<div class=\"field\"><label>البصمة (SHA)</label><input value=\"7115849\"></div>\n<button class=\"btn block\">إنشاء وسم (تأكيد)</button>\n<div class=\"sec\">الإصدارات</div>\n<div class=\"field\"><label>الوسم</label><input value=\"v0.25.5\"></div>\n<div class=\"field\"><label>العنوان</label><input value=\"Y-Dimension v0.25.5\"></div>\n<div class=\"field\"><label>الملاحظات</label><textarea rows=\"3\">إصلاحات وتحسينات...</textarea></div>\n<button class=\"btn outline block\">إنشاء إصدار مسودّة (تأكيد منفصل)</button>\n<div class=\"group\" style=\"margin-top:12px\">\n  <div class=\"row\"><div class=\"txt\"><b>v0.25.4</b><span>منشور · 2026-12-02</span></div><span class=\"pill\">منشور</span></div>\n  <div class=\"row\"><div class=\"txt\"><b>v0.25.5</b><span>مسودّة</span></div><span class=\"pill\">مسودّة</span></div>\n</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "GitTokenField",
     "type": "OutlinedTextField",
     "note": "حقل الرمز (يُمسح بعد الحفظ).",
     "goto": "",
     "x": 50,
     "y": 16
    },
    {
     "name": "GitSignInButton",
     "type": "Button",
     "note": "تحقق /user ثم حفظ آمن.",
     "goto": "",
     "x": 50,
     "y": 28
    },
    {
     "name": "GitAccountList",
     "type": "BookCard",
     "note": "الحسابات ونطاقاتها وحالة النشاط.",
     "goto": "",
     "x": 50,
     "y": 52
    },
    {
     "name": "GitSecurityNote",
     "type": "BookNote",
     "note": "ملاحظة أمان الرموز والترحيل القديم.",
     "goto": "",
     "x": 50,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الإعدادات والحسابات</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>الإعدادات والحسابات</h1><p>رموز GitHub في Android Keystore فقط</p></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:grid;gap:10px\">\n  <div class=\"field\"><label>رمز الوصول الشخصي (PAT)</label><input type=\"password\" value=\"••••••••••••\"></div>\n  <button class=\"btn block\">تسجيل الدخول والتحقق</button>\n  <div class=\"note\">الرمز يُفحص عبر /user ثم يُشفَّر بمفتاح AES-GCM غير قابل للتصدير داخل Keystore.</div>\n</div>\n<div class=\"sec\">الحسابات</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">🐙</span><div class=\"txt\"><b>@yswef</b><span>github.com · repo, workflow</span></div><span class=\"pill\">نشط</span></div>\n  <div class=\"row\"><span class=\"ic\">🐙</span><div class=\"txt\"><b>@yswef-alt</b><span>github.com · public_repo</span></div></div>\n</div>\n<div class=\"note warn\">لا يُكتب الرمز في state.json أو accounts.json أو السجلات أو النسخ الاحتياطية أو الحزم، ولا يُعاد عرضه بعد الحفظ.</div>\n</div></div></body></html>",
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
     "goto": "",
     "x": 92,
     "y": 5
    },
    {
     "name": "RepoDetailCard",
     "type": "BookCard",
     "note": "بيانات المستودع الكاملة.",
     "goto": "",
     "x": 50,
     "y": 26
    },
    {
     "name": "CapabilityChips",
     "type": "BookChips",
     "note": "قدرات المحرّك المتاحة وغير المتاحة.",
     "goto": "",
     "x": 50,
     "y": 56
    },
    {
     "name": "CapabilityNote",
     "type": "BookNote",
     "note": "سبب تعطيل القدرات غير المتاحة.",
     "goto": "",
     "x": 50,
     "y": 72
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>تفاصيل المستودع</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}\n*{ -webkit-font-smoothing:antialiased }\n.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}\n.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}\n.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}\n.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}\n.topbar-title h1:empty{display:none}\n.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}\n.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}\n.body{padding:8px 16px 24px;display:grid;gap:14px}\n.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}\n.group{background:#F3EFFA;border-radius:24px;overflow:hidden}\n.row{display:flex;align-items:center;gap:14px;padding:12px 16px;min-height:64px;cursor:pointer;background:transparent;border:0;width:100%;text-align:start;font:inherit;color:inherit}\n.row:hover{background:#EEE9F7}\n.row+.row{border-top:1px solid #DDD7EA}\n.row .ic{width:44px;height:44px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;flex:none;font-size:16px}\n.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:15px;font-weight:600}\n.row .txt span{display:block;font-size:12px;color:#5E5A6E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.sec{font-size:13px;font-weight:700;color:#6C4CF1;margin:14px 4px 6px}\nh2.sec2{font-size:16px;margin:6px 2px 2px}\n.btn{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;background:#6C4CF1;color:#FFFFFF}\n.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}\n.btn.block{width:100%;display:block}\n.chip{border:1px solid #857F96;border-radius:999px;padding:8px 14px;background:transparent;color:#1B1A24;font:inherit;cursor:pointer;font-size:13px}\n.chip.on{background:#E9E3FF;border-color:#6C4CF1;color:#241A52;font-weight:700}\n.field{display:grid;gap:6px}\n.field label{font-size:12px;color:#5E5A6E}\n.field input,.field select,.field textarea{border:1px solid #857F96;border-radius:12px;padding:13px;font:inherit;background:transparent;color:inherit;width:100%}\n.note{font-size:12px;line-height:1.6;padding:11px 13px;border-radius:12px;background:#EEE9F7;color:#1B1A24}\n.note.warn{background:#FFF3E6;color:#8A4B00}.note.err{background:#FBE0E2;color:#3F0008}\n.meta{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:#5E5A6E;padding:3px 0}\n.pill{display:inline-block;border-radius:999px;background:#D5F3EF;color:#00201D;padding:3px 10px;font-size:11px;font-weight:700}\n.bottomnav{position:fixed;bottom:0;left:0;right:0;max-width:412px;margin:0 auto;background:#F3EFFA;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #DDD7EA;padding:6px 0 10px;z-index:5}\n.bottomnav button{border:0;background:transparent;color:#5E5A6E;display:grid;justify-items:center;gap:3px;font:inherit;font-size:11px;cursor:pointer;padding:6px 0}\n.bottomnav button.on{color:#6C4CF1;font-weight:700}\n.fab{position:fixed;bottom:92px;inset-inline-end:calc(50% - 206px + 16px);width:56px;height:56px;border-radius:18px;border:0;background:#6C4CF1;color:#FFFFFF;font-size:24px;box-shadow:0 12px 24px rgba(108,76,241,.35);cursor:pointer;z-index:6}\n.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.tile{background:#F3EFFA;border-radius:16px;padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;border:0;font:inherit;color:inherit}\n.tile .sym{font-size:22px}.tile b{font-size:13px}\n.bar{height:8px;border-radius:99px;background:#E8E3F2;overflow:hidden}.bar i{display:block;height:100%;background:#6C4CF1}\n.mono{font-family:ui-monospace,'Courier New',monospace;font-size:12px;direction:ltr;text-align:left;background:#EEE9F7;border-radius:12px;padding:12px;white-space:pre-wrap}\n.book{border-radius:16px;padding:14px;min-height:112px;color:#fff;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;border:1px solid rgba(255,255,255,.32);box-shadow:0 6px 16px rgba(0,0,0,.16)}\n.book b{font-size:13px;line-height:1.35}.book .sym{font-size:18px}\n.progress{height:6px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden}.progress i{display:block;height:100%;background:#6C4CF1}\n.backbtn{border:0;background:#EEE9F7;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;color:inherit}\n</style></head><body class=\"\"><div class=\"phone\"><div class=\"topbar\"><button class=\"backbtn\" data-goto=\"back\">→</button><div class=\"topbar-title\"><h1>تفاصيل المستودع</h1><p>yousuf-toolkit-app</p></div></div><div class=\"body\">\n<div class=\"card\" style=\"display:grid;gap:6px\">\n  <b style=\"font-size:16px\">yousuf-toolkit-app</b>\n  <div class=\"meta\"><span>الرابط</span><span>github.com/yswef/yousuf-toolkit-app</span></div>\n  <div class=\"meta\"><span>النوع</span><span>محلي + بعيد</span></div>\n  <div class=\"meta\"><span>الفرع الافتراضي</span><span>dev</span></div>\n  <div class=\"meta\"><span>النجوم / Forks</span><span>3 / 0</span></div>\n  <div class=\"meta\"><span>الحجم</span><span>12.4 MB</span></div>\n</div>\n<div class=\"sec\">قدرات المحرّك</div>\n<div style=\"display:flex;flex-wrap:wrap;gap:6px\"><span class=\"pill\">STATUS</span><span class=\"pill\">DIFF</span><span class=\"pill\">HISTORY</span><span class=\"chip\" style=\"opacity:.5\">STAGE</span><span class=\"chip\" style=\"opacity:.5\">COMMIT</span><span class=\"chip\" style=\"opacity:.5\">NETWORK</span></div>\n<div class=\"note warn\">القدرات الرمادية تحتاج محرّك Git محلياً؛ الأزرار المرتبطة تظهر معطّلة مع السبب.</div>\n<div class=\"sec\">آخر النشاط</div>\n<div class=\"group\">\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>7115849</b><span>fix: add conflicted state · اليوم 14:10</span></div></div>\n  <div class=\"row\"><span class=\"ic\">✓</span><div class=\"txt\"><b>6e2872d</b><span>ci: annotate failing tests · أمس</span></div></div>\n  <div class=\"row\"><span class=\"ic\">↻</span><div class=\"txt\"><b>تنظيف مراجع قديمة</b><span>لم يُنفَّذ — غير مدعوم</span></div><span class=\"pill\">معطّل</span></div>\n</div>\n<div style=\"display:flex;gap:8px\"><button class=\"btn outline\" style=\"flex:1\">فتح التغييرات</button><button class=\"btn\" style=\"flex:1\">نسخ الرابط البعيد</button></div>\n</div></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 22
    },
    {
     "name": "PanelQuickLinks",
     "type": "QuickLink",
     "note": "أربعة روابط سريعة إلى الأقسام الأكثر استخداماً.",
     "goto": "PanelUsersPage",
     "x": 45,
     "y": 30
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "PanelHeader",
     "type": "Header",
     "note": "ترويسة موحّدة: الشعار واسم اللوحة والإصدار وحسابات الدخول والخروج.",
     "goto": "",
     "x": 50,
     "y": 4
    },
    {
     "name": "PanelSidebar",
     "type": "Sidebar",
     "note": "قائمة الأقسام الأربعة مع بحث فوري وروابط التصفية.",
     "goto": "",
     "x": 91,
     "y": 45
    },
    {
     "name": "PanelHero",
     "type": "Hero",
     "note": "بطاقة تطبيق Y- Dimensions من data/app.json.",
     "goto": "",
     "x": 45,
     "y": 16
    },
    {
     "name": "PanelStatsGrid",
     "type": "StatCard",
     "note": "إحصاءات حيّة تُقرأ من قاعدة البيانات عند كل تحميل.",
     "goto": "",
     "x": 45,
     "y": 48
    },
    {
     "name": "PanelAutoFillCard",
     "type": "Card",
     "note": "شرح مصادر التعبئة التلقائية وملفات data.",
     "goto": "",
     "x": 45,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الرئيسية — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" class=\"on\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الرئيسية</p><h1>الرئيسية</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"hero\"><i>Y</i><div><h1>Y- Dimensions</h1><p>بُعدك السحري — تطبيق الأبعاد الشخصية</p><p style=\"color:#625E73;font-size:12px\">الإصدار 0.25.4 · mobile · يوسف الحمزي</p></div></section>\n<div class=\"q\"><a href=\"?p=users\" data-goto=\"PanelUsersPage\"><b>المستخدمون</b><span>مراجعة الحسابات</span></a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\"><b>خطط التعلم</b><span>مراجعة ونشر المحتوى</span></a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\"><b>التشخيص</b><span>البلاغات والحلول</span></a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\"><b>الإصدارات</b><span>تفاصيل النشر</span></a></div>\n<h2 style=\"font-size:16px\">نظرة على البيانات</h2>\n<div class=\"grid\"><div class=\"stat\"><b>128</b><span>المستخدمون</span></div><div class=\"stat\"><b>42</b><span>التراخيص النشطة</span></div><div class=\"stat\"><b>96</b><span>الأجهزة</span></div><div class=\"stat\"><b>17</b><span>بلاغات التشخيص</span></div><div class=\"stat\"><b>31</b><span>الكتب السحرية</span></div><div class=\"stat\"><b>7</b><span>خطط التعلم</span></div></div>\n<section class=\"card\"><h2>مصادر التعبئة التلقائية</h2><ul style=\"margin:0;padding-inline-start:18px;line-height:1.9\">\n<li><code>data/app.json</code> → الاسم، الإصدار، المطوّر، البريد، التطبيقات الأخرى، إعدادات اللعبة.</li>\n<li><code>data/environments.json</code> → عنوان API.</li><li><code>data/books.json</code> → 31 كتاباً سحرياً في 5 أقسام (مستخرجة من كود التطبيق).</li>\n<li>قاعدة البيانات → كل الأرقام والجداول أعلاه، تُقرأ عند كل فتح للصفحة.</li></ul>\n<p style=\"color:#625E73;font-size:12px;margin:10px 0 0\">لا توجد قيم <code>&#123;&#123;...&#125;&#125;</code> في هذه اللوحة؛ كل حقل يُقرأ ويُعرض من مصدره مباشرة.</p></section>\n<section class=\"card\"><h2>آخر النشاطات</h2><table><thead><tr><th>الحدث</th><th>المستخدم</th><th>الوقت</th></tr></thead><tbody>\n<tr><td>تسجيل جهاز جديد</td><td>سارة</td><td>قبل 12 دقيقة</td></tr>\n<tr><td>رفع خطة تعلم</td><td>يوسف</td><td>قبل ساعة</td></tr>\n<tr><td>بلاغ تشخيص جديد</td><td>أحمد</td><td>قبل 3 ساعات</td></tr>\n<tr><td>نشر إصدار v0.25.4</td><td>يوسف</td><td>اليوم</td></tr></tbody></table></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ApplicationsHero",
     "type": "Hero",
     "note": "بطاقة التطبيق.",
     "goto": "",
     "x": 45,
     "y": 12
    },
    {
     "name": "AppIdentityTable",
     "type": "Table",
     "note": "حقول data/app.json كاملة.",
     "goto": "",
     "x": 45,
     "y": 42
    },
    {
     "name": "AppIconsCard",
     "type": "Card",
     "note": "أيقونتا SVG/PNG من assets.",
     "goto": "",
     "x": 45,
     "y": 66
    },
    {
     "name": "SisterAppsTable",
     "type": "Table",
     "note": "جدول تطبيقات العائلة من sister_apps.",
     "goto": "",
     "x": 45,
     "y": 82
    },
    {
     "name": "BoardsCard",
     "type": "Card",
     "note": "حالة اللوحة التابعة boards/y-dimensions.",
     "goto": "",
     "x": 45,
     "y": 93
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التطبيقات — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" class=\"on\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / التطبيقات</p><h1>التطبيقات</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"hero\"><i>Y</i><div><h1>Y- Dimensions</h1><p style=\"color:#625E73\">بطاقة التطبيق الأساسية — تُقرأ تلقائياً من <code>data/app.json</code></p></div></section>\n<section class=\"card\"><h2>بيانات التطبيق</h2><table>\n<tr><th>المعرّف</th><td>y-dimensions</td></tr><tr><th>الاسم</th><td>Y- Dimensions</td></tr>\n<tr><th>النوع</th><td>mobile</td></tr><tr><th>الإصدار</th><td>0.25.4</td></tr>\n<tr><th>versionCode</th><td>30</td></tr><tr><th>المطوّر</th><td>يوسف الحمزي</td></tr>\n<tr><th>البريد</th><td>yswefalhmzy@gmail.com</td></tr><tr><th>عنوان API</th><td><code>https://api.y-dimensions.example</code></td></tr>\n<tr><th>الأيقونة</th><td>assets/icon.svg</td></tr><tr><th>الوسوم</th><td>إنتاجية، ألعاب، تتبّع عادات</td></tr>\n</table></section>\n<section class=\"card\"><h2>الصور</h2><i style=\"display:inline-block;width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A)\"></i>\n<i style=\"display:inline-block;width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,#F2D48A,#9A741F);margin-inline-start:10px\"></i>\n<p style=\"color:#625E73;font-size:12px;margin:10px 0 0\">ملفان داخل المجلد: <code>assets/icon.svg</code> و<code>assets/icon.png</code>.</p></section>\n<section class=\"card\"><h2>التطبيقات الأخرى (2)</h2><table><thead><tr><th>التطبيق</th><th>الرابط</th><th>الأيقونة</th></tr></thead>\n<tbody><tr><td>Y-Notes</td><td>notes.y-dimensions.example</td><td>assets/notes.svg</td></tr><tr><td>Y-Learn</td><td>learn.y-dimensions.example</td><td>assets/learn.svg</td></tr></tbody></table></section>\n<section class=\"card\"><h2>اللوحة التابعة</h2><p>مجلد <code>boards/y-dimensions/</code> داخل نفس المجلد هو لوحة إعلانية تابعة للوحة الأم (MAP.json + 13 فحصاً).</p></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "UsersStats",
     "type": "StatCard",
     "note": "إحصاءات المستخدمين.",
     "goto": "",
     "x": 45,
     "y": 20
    },
    {
     "name": "UsersTable",
     "type": "Table",
     "note": "جدول المستخدمين مع البحث والتصفية.",
     "goto": "",
     "x": 45,
     "y": 55
    },
    {
     "name": "UsersRowAction",
     "type": "Button",
     "note": "إجراءات الصف: عرض الملف / إيقاف.",
     "goto": "",
     "x": 10,
     "y": 52
    },
    {
     "name": "UsersToolbar",
     "type": "ButtonRow",
     "note": "تصدير، إعادة تعيين، دعوة مستخدم.",
     "goto": "",
     "x": 45,
     "y": 88
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المستخدمون — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" class=\"on\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / المستخدمون</p><h1>المستخدمون</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<div class=\"grid\"><div class=\"stat\"><b>128</b><span>إجمالي المستخدمين</span></div><div class=\"stat\"><b>37</b><span>نشطون اليوم</span></div><div class=\"stat\"><b>9</b><span>جدد هذا الأسبوع</span></div><div class=\"stat\"><b>3</b><span>موقوفون</span></div></div>\n<section class=\"card\"><h2>جدول المستخدمين</h2><table><thead><tr><th>#</th><th>الاسم</th><th>البريد</th><th>الهدف</th><th>آخر نشاط</th><th>الحالة</th></tr></thead><tbody><tr><td>1</td><td>يوسف</td><td>yswef@example.com</td><td>الانضباط</td><td>الآن</td><td>نشط</td></tr><tr><td>2</td><td>سارة</td><td>sara@example.com</td><td>الصحة</td><td>قبل ساعة</td><td>نشط</td></tr><tr><td>3</td><td>أحمد</td><td>ahmed@example.com</td><td>التعلّم</td><td>أمس</td><td>موقوف</td></tr></tbody></table></section>\n<section class=\"card\"><h2>إجراءات</h2><div style=\"display:flex;gap:8px\"><button class=\"btn\">تصدير CSV</button><button class=\"btn\">إعادة تعيين كلمات المرور</button><button class=\"btn pri\">دعوة مستخدم</button></div></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ReleasesTable",
     "type": "Table",
     "note": "كل الإصدارات وحالتها.",
     "goto": "",
     "x": 45,
     "y": 32
    },
    {
     "name": "ReleaseDetailCard",
     "type": "Card",
     "note": "تفاصيل تشغيل CI والمخرجات.",
     "goto": "",
     "x": 45,
     "y": 62
    },
    {
     "name": "ReleaseDownloadButton",
     "type": "Button",
     "note": "تنزيل حزمة APK.",
     "goto": "",
     "x": 60,
     "y": 80
    },
    {
     "name": "ReleaseOpenGitHubButton",
     "type": "Button",
     "note": "فتح صفحة الإصدار على GitHub.",
     "goto": "",
     "x": 38,
     "y": 80
    },
    {
     "name": "ReleasePanelZipButton",
     "type": "Button",
     "note": "تنزيل حزمة اللوحة.",
     "goto": "",
     "x": 16,
     "y": 80
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الإصدارات — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" class=\"on\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الإصدارات</p><h1>الإصدارات</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>الإصدارات</h2><table><thead><tr><th>الإصدار</th><th>الوسم</th><th>التاريخ</th><th>APK</th><th>الحالة</th></tr></thead><tbody><tr><td>0.25.4</td><td>v0.25.4</td><td>2026-12-02</td><td>33.3 MB</td><td>منشور</td></tr><tr><td>0.25.3</td><td>v0.25.3</td><td>2026-11-28</td><td>33.1 MB</td><td>منشور</td></tr><tr><td>0.25.5</td><td>v0.25.5</td><td>—</td><td>—</td><td>مسودّة</td></tr></tbody></table></section>\n<section class=\"card\"><h2>تفاصيل النشر</h2><div class=\"grid\" style=\"grid-template-columns:repeat(4,1fr)\">\n<div class=\"stat\"><b>✓</b><span>CI 46985138430</span></div><div class=\"stat\"><b>18m 42s</b><span>مدة البناء</span></div>\n<div class=\"stat\"><b>2</b><span>مخرجات</span></div><div class=\"stat\"><b>218 KB</b><span>حزمة اللوحة</span></div></div>\n<div style=\"display:flex;gap:8px;margin-top:12px\"><button class=\"btn pri\">تنزيل APK</button><button class=\"btn\">فتح Release على GitHub</button><button class=\"btn\">تنزيل حزمة اللوحة</button></div></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "DevicesStats",
     "type": "StatCard",
     "note": "ملخص الأجهزة.",
     "goto": "",
     "x": 45,
     "y": 20
    },
    {
     "name": "DevicesTable",
     "type": "Table",
     "note": "الأجهزة المرتبطة بالحسابات.",
     "goto": "",
     "x": 45,
     "y": 50
    },
    {
     "name": "DeviceRevokeButton",
     "type": "Button",
     "note": "إبطال جلسة الجهاز المحدد.",
     "goto": "",
     "x": 10,
     "y": 47
    },
    {
     "name": "DevicesBulkRevoke",
     "type": "Button",
     "note": "إبطال كل الجلسات القديمة.",
     "goto": "",
     "x": 45,
     "y": 85
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الأجهزة المسجّلة — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" class=\"on\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الأجهزة المسجّلة</p><h1>الأجهزة المسجّلة</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div><div class=\"grid\"><div class=\"stat\"><b>96</b><span>أجهزة مسجّلة</span></div><div class=\"stat\"><b>84</b><span>نشطة</span></div><div class=\"stat\"><b>12</b><span>جلسات منتهية</span></div></div>\n<section class=\"card\"><h2>الأجهزة</h2><table><thead><tr><th>#</th><th>المستخدم</th><th>الطراز</th><th>أندرويد</th><th>آخر نشاط</th><th>الحالة</th></tr></thead><tbody><tr><td>1</td><td>يوسف</td><td>Samsung SM-A546</td><td>14</td><td>الآن</td><td>نشط</td></tr><tr><td>2</td><td>سارة</td><td>Xiaomi 22101316</td><td>13</td><td>أمس</td><td>نشط</td></tr><tr><td>3</td><td>أحمد</td><td>Pixel 7</td><td>15</td><td>قبل 8 أيام</td><td>منتهٍ</td></tr></tbody></table></section>\n<section class=\"card\"><h2>إجراء</h2><button class=\"btn\">إبطال كل الجلسات القديمة</button></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "LicensesTable",
     "type": "Table",
     "note": "كل التراخيص وحالتها.",
     "goto": "",
     "x": 45,
     "y": 40
    },
    {
     "name": "LicenseGenerateForm",
     "type": "Form",
     "note": "توليد دفعة أكواد حسب الخطة والمدة.",
     "goto": "",
     "x": 45,
     "y": 78
    },
    {
     "name": "LicenseRevokeButton",
     "type": "Button",
     "note": "إبطال ترخيص.",
     "goto": "",
     "x": 10,
     "y": 37
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التراخيص — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" class=\"on\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / التراخيص</p><h1>التراخيص</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div><section class=\"card\"><h2>التراخيص</h2><table><thead><tr><th>الكود</th><th>المستخدم</th><th>الخطة</th><th>التفعيل</th><th>الانتهاء</th><th>الحالة</th></tr></thead><tbody><tr><td>YDM-4F2A-9931</td><td>يوسف</td><td>سنوي</td><td>2026-01-12</td><td>2027-01-12</td><td>نشط</td></tr><tr><td>YDM-77BC-1024</td><td>سارة</td><td>شهري</td><td>2026-11-02</td><td>2026-12-02</td><td>ينتهي اليوم</td></tr><tr><td>YDM-0AA1-5510</td><td>أحمد</td><td>مدى الحياة</td><td>2025-06-20</td><td>—</td><td>مدى الحياة</td></tr></tbody></table></section>\n<section class=\"card\"><h2>توليد أكواد</h2><div class=\"grid\" style=\"grid-template-columns:repeat(3,1fr)\"><div><label>الخطة</label><select><option>شهري</option><option>سنوي</option><option>مدى الحياة</option></select></div><div><label>العدد</label><input value=\"10\"></div><div><label>المدة (يوم)</label><input value=\"365\"></div></div>\n<div style=\"display:flex;gap:8px;margin-top:12px\"><button class=\"btn pri\">توليد</button><button class=\"btn\">تنزيل CSV</button></div></section>\n<section class=\"card\"><h2>ملخص</h2><table><thead><tr><th>الخطة</th><th>العدد</th><th>النشط</th></tr></thead><tbody>\n<tr><td>شهري</td><td>14</td><td>9</td></tr><tr><td>سنوي</td><td>22</td><td>20</td></tr><tr><td>مدى الحياة</td><td>6</td><td>6</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ApiEndpointsTable",
     "type": "Table",
     "note": "قائمة النقاط وطريقة مصادقتها.",
     "goto": "",
     "x": 45,
     "y": 35
    },
    {
     "name": "ApiExampleBlock",
     "type": "Pre",
     "note": "مثال cURL جاهز للنسخ.",
     "goto": "",
     "x": 45,
     "y": 70
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الـ API — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" class=\"on\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الـ API</p><h1>الـ API</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>نقاط</h2><table><thead><tr><th>المسار</th><th>المصادقة</th><th>الوصف</th></tr></thead><tbody>\n<tr><td><code>GET health.php</code></td><td>application token</td><td>صحة الخادم</td></tr>\n<tr><td><code>POST auth.php</code></td><td>application token</td><td>دخول/تسجيل</td></tr>\n<tr><td><code>POST sync.php</code></td><td>user token</td><td>مزامنة الحالة</td></tr>\n</tbody></table></section>\n<section class=\"card\"><h2>مثال</h2><pre>curl -H \"X-App-Token: ***\" \\\n  https://api.y-dimensions.example/health.php</pre></section>\n<section class=\"card\"><h2>المصادقة</h2><table><thead><tr><th>الترويسة</th><th>الوصف</th></tr></thead><tbody>\n<tr><td><code>X-App-Token</code></td><td>مفتاح التطبيق الثابت</td></tr><tr><td><code>Authorization</code></td><td>رمز جلسة المستخدم</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "FieldsTable",
     "type": "Table",
     "note": "خريطة الحقول ومصادرها.",
     "goto": "",
     "x": 45,
     "y": 40
    },
    {
     "name": "FieldsValidateCard",
     "type": "Card",
     "note": "نتيجة التحقق من عدم وجود قيم غير مستبدلة.",
     "goto": "",
     "x": 45,
     "y": 80
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الحقول التلقائية — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" class=\"on\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الحقول التلقائية</p><h1>الحقول التلقائية</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>الحقول</h2><table><thead><tr><th>الحقل</th><th>المصدر</th><th>النوع</th><th>يُحدَّث عند</th></tr></thead><tbody><tr><td>name / version</td><td>data/app.json</td><td>نص</td><td>فتح الصفحة</td></tr><tr><td>api_base</td><td>data/environments.json</td><td>رابط</td><td>فتح الصفحة</td></tr><tr><td>books[]</td><td>Books.kt → data/books.json</td><td>مصفوفة</td><td>بناء اللوحة</td></tr><tr><td>users / profiles</td><td>قاعدة البيانات</td><td>جدول</td><td>كل طلب</td></tr><tr><td>releases[]</td><td>config/releases.json</td><td>مصفوفة</td><td>كل طلب</td></tr></tbody></table></section>\n<section class=\"card\"><h2>التحقق</h2><p style=\"color:#126C52\">✔ لا توجد قيم <code>&#123;&#123;...&#125;&#125;</code> غير مستبدلة في هذه اللوحة.</p></section>\n<section class=\"card\"><h2>ملفات المصدر</h2><table><thead><tr><th>الملف</th><th>يغذّي</th></tr></thead><tbody>\n<tr><td><code>data/app.json</code></td><td>الاسم/الإصدار/المطوّر</td></tr><tr><td><code>data/books.json</code></td><td>شبكة الكتب</td></tr><tr><td><code>data/environments.json</code></td><td>عنوان API</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "CommandSelect",
     "type": "Select",
     "note": "اختيار الأداة التنفيذية.",
     "goto": "",
     "x": 45,
     "y": 20
    },
    {
     "name": "CommandArgs",
     "type": "Input",
     "note": "معاملات آمنة.",
     "goto": "",
     "x": 45,
     "y": 30
    },
    {
     "name": "CommandRunButton",
     "type": "Button",
     "note": "تنفيذ وإظهار المخرجات.",
     "goto": "",
     "x": 58,
     "y": 40
    },
    {
     "name": "CommandOutput",
     "type": "Pre",
     "note": "المخرجات ورمز الخروج.",
     "goto": "",
     "x": 45,
     "y": 62
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>تنفيذ الأوامر — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" class=\"on\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / تنفيذ الأوامر</p><h1>تنفيذ الأوامر</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>تنفيذ أمر</h2><div style=\"max-width:520px;display:grid;gap:8px\">\n<label>الأداة</label><select><option>build_panel_data.py</option><option>build_mother_panel_zip.py</option><option>check_strings.py</option></select>\n<label>معاملات</label><input placeholder=\"--dry-run\">\n<button class=\"btn pri\" style=\"justify-self:start\">تنفيذ</button></div></section>\n<section class=\"card\"><h2>آخر المخرجات</h2><pre>strings ok: 1763 base keys, 313 strict Git keys\nexit 0</pre></section>\n<section class=\"card\"><h2>آخر الأوامر</h2><table><thead><tr><th>الأداة</th><th>المستخدم</th><th>المدة</th><th>النتيجة</th></tr></thead><tbody><tr><td>build_panel_data.py</td><td>يوسف</td><td>1.2s</td><td>نجاح</td></tr><tr><td>check_strings.py</td><td>يوسف</td><td>0.4s</td><td>نجاح</td></tr><tr><td>build_mother_panel_zip.py</td><td>يوسف</td><td>2.8s</td><td>نجاح</td></tr></tbody></table></section>\n<section class=\"card\"><h2>تنبيه</h2><div class=\"warn\">الأوامر تُنفَّذ على الخادم فقط، وتُسجَّل في جدول سجل الأوامر مع المستخدم ووقت التنفيذ.</div></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "RequirementsTable",
     "type": "Table",
     "note": "متطلبات كل تطبيق.",
     "goto": "",
     "x": 45,
     "y": 40
    },
    {
     "name": "RequirementsCheckButton",
     "type": "Button",
     "note": "تشغيل فحص التوافق.",
     "goto": "",
     "x": 45,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>متطلبات التطبيقات — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" class=\"on\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / متطلبات التطبيقات</p><h1>متطلبات التطبيقات</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>المتطلبات</h2><table><thead><tr><th>التطبيق</th><th>الحد الأدنى</th><th>الحقول المطلوبة</th><th>الحالة</th></tr></thead><tbody><tr><td>Y-Dimensions</td><td>0.25.0</td><td>name, version, api_base</td><td>مطابق</td></tr><tr><td>Y-Notes</td><td>0.20.0</td><td>name, version</td><td>مطابق</td></tr><tr><td>Y-Learn</td><td>0.18.0</td><td>name, version, books</td><td>ناقص حقل books</td></tr></tbody></table></section>\n<section class=\"card\"><h2>فحص التوافق</h2><button class=\"btn pri\">تشغيل الفحص</button></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ContentTable",
     "type": "Table",
     "note": "مفاتيح المحتوى وحالتها.",
     "goto": "",
     "x": 45,
     "y": 35
    },
    {
     "name": "ContentEditForm",
     "type": "Form",
     "note": "تحرير ونشر قيمة مفتاح.",
     "goto": "",
     "x": 45,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>التحديثات الفرعية — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" class=\"on\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / التحديثات الفرعية</p><h1>التحديثات الفرعية</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>المحتوى</h2><table><thead><tr><th>المفتاح</th><th>اللغة</th><th>القيمة</th><th>الحالة</th></tr></thead><tbody><tr><td>daily.greeting</td><td>ar</td><td>أهلاً بك في بُعدك</td><td>منشور</td></tr><tr><td>mentor.line.1</td><td>ar</td><td>أنا نور، معلّمتك</td><td>منشور</td></tr><tr><td>campaign.weekly.title</td><td>ar</td><td>حملة الأسبوع</td><td>مسودّة</td></tr></tbody></table></section>\n<section class=\"card\"><h2>تحرير</h2><label>المفتاح</label><input value=\"campaign.weekly.title\"><label style=\"margin-top:8px\">القيمة</label><input value=\"حملة الأسبوع\"><label style=\"margin-top:8px\">اللغة</label><select><option>العربية</option><option>English</option></select><button class=\"btn pri\" style=\"margin-top:12px\">نشر</button></section>\n<section class=\"card\"><h2>اللغات</h2><table><thead><tr><th>اللغة</th><th>المفاتيح</th><th>الحالة</th></tr></thead><tbody>\n<tr><td>العربية</td><td>1763</td><td>مكتملة</td></tr><tr><td>English</td><td>1763</td><td>مكتملة</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ForumThreadsTable",
     "type": "Table",
     "note": "مواضيع المنتدى مع حالة الإشراف.",
     "goto": "",
     "x": 45,
     "y": 38
    },
    {
     "name": "ForumModerationButton",
     "type": "Button",
     "note": "إخفاء/تثبيت/حذف موضوع.",
     "goto": "",
     "x": 10,
     "y": 35
    },
    {
     "name": "OpinionsTable",
     "type": "Table",
     "note": "تقييمات المستخدمين.",
     "goto": "",
     "x": 45,
     "y": 74
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الآراء والمنتدى — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" class=\"on\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الآراء والمنتدى</p><h1>الآراء والمنتدى</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div><section class=\"card\"><h2>المواضيع</h2><table><thead><tr><th>#</th><th>المؤلف</th><th>العنوان</th><th>الردود</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody><tr><td>1</td><td>سارة</td><td>كيف ألتزم بالماء؟</td><td>12</td><td>منشور</td><td>اليوم</td></tr><tr><td>2</td><td>أحمد</td><td>أفضل طريقة لتنظيم المهام</td><td>5</td><td>مثبّت</td><td>أمس</td></tr><tr><td>3</td><td>مجهول</td><td>محتوى مخالف</td><td>0</td><td>مخفي</td><td>أمس</td></tr></tbody></table></section>\n<section class=\"card\"><h2>الآراء</h2><table><thead><tr><th>المستخدم</th><th>التقييم</th><th>الرأي</th></tr></thead><tbody>\n<tr><td>يوسف</td><td>5/5</td><td>تطبيق متكامل</td></tr><tr><td>سارة</td><td>4/5</td><td>أحب تتبّع الماء</td></tr></tbody></table></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "LearningPlansTable",
     "type": "Table",
     "note": "خطط التعلم المرفوعة وحالتها وفحص الحقوق.",
     "goto": "",
     "x": 45,
     "y": 26
    },
    {
     "name": "LearningPreviewCard",
     "type": "Card",
     "note": "معاينة course.md و site.html.",
     "goto": "",
     "x": 45,
     "y": 58
    },
    {
     "name": "LearningPublishButton",
     "type": "Button",
     "note": "نشر الموقع إلى /learn/{id}/.",
     "goto": "",
     "x": 12,
     "y": 23
    },
    {
     "name": "LearningRejectButton",
     "type": "Button",
     "note": "رفض الخطة.",
     "goto": "",
     "x": 20,
     "y": 23
    },
    {
     "name": "LearningPublishedTable",
     "type": "Table",
     "note": "الخطط المنشورة وروابطها.",
     "goto": "",
     "x": 45,
     "y": 88
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>خطط التعلم — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" class=\"on\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / خطط التعلم</p><h1>خطط التعلم</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div><section class=\"card\"><h2>مراجعة الخطط التعليمية</h2><p style=\"color:#625E73;font-size:13px\">التطبيق يرفع حزمة ZIP المستوردة إلى <code>api/learning.php?action=upload</code>. هنا يظهر نوع الكورس ونص الخطة والموقع قبل النشر.</p>\n<p style=\"color:#625E73;font-size:12px\">بعد الموافقة يُكتب <code>index.html</code> في <code>/learn/{id}/</code> ويتحدّث <code>learn/plans.json</code>، ثم تسحبه التطبيقات كخطة جاهزة.</p></section>\n<section class=\"card\"><h2>الخطط المرفوعة</h2><table><thead><tr><th>#</th><th>المستخدم</th><th>العنوان</th><th>نوع الكورس</th><th>المستوى</th><th>الدقائق</th><th>الحالة</th><th>فحص الحقوق</th><th>المراجعة</th></tr></thead><tbody><tr><td>7</td><td>1</td><td>أساسيات الرياضيات</td><td>مسار</td><td>مبتدئ</td><td>45</td><td>منتظرة</td><td>سليم</td><td>نشر | رفض</td></tr><tr><td>6</td><td>2</td><td>اللغة العربية</td><td>دورة</td><td>متوسط</td><td>60</td><td>منشورة</td><td>سليم</td><td>منشور</td></tr></tbody></table></section>\n<section class=\"card\"><h2>مراجعة #7</h2><p><b>أساسيات الرياضيات</b> · مسار · مبتدئ</p><h3 style=\"font-size:14px\">course.md</h3><pre># أساسيات الرياضيات\n## الوحدة 1: الأعداد\n...</pre><h3 style=\"font-size:14px\">site.html</h3><pre>&lt;!doctype html&gt;\n&lt;h1&gt;أساسيات الرياضيات&lt;/h1&gt;...</pre></section>\n<section class=\"card\"><h2>الخطط المنشورة</h2><table><thead><tr><th>#</th><th>العنوان</th><th>نوع الكورس</th><th>الرابط</th></tr></thead><tbody><tr><td>6</td><td>اللغة العربية</td><td>دورة</td><td>/learn/6/</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "DevtestsStats",
     "type": "StatCard",
     "note": "ملخص الاختبارات.",
     "goto": "",
     "x": 45,
     "y": 18
    },
    {
     "name": "DevtestsTable",
     "type": "Table",
     "note": "نتائج اختبارات المطوّر.",
     "goto": "",
     "x": 45,
     "y": 45
    },
    {
     "name": "DevtestsFailures",
     "type": "Pre",
     "note": "الأعطال المفتوحة بتفاصيلها.",
     "goto": "",
     "x": 45,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>اختبارات المطور — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" class=\"on\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / اختبارات المطور</p><h1>اختبارات المطور</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<div class=\"grid\"><div class=\"stat\"><b>26</b><span>اختباراً</span></div><div class=\"stat\"><b>23</b><span>ناجح</span></div><div class=\"stat\"><b>2</b><span>فاشل</span></div><div class=\"stat\"><b>1</b><span>معلّق</span></div></div>\n<section class=\"card\"><h2>آخر النتائج</h2><table><thead><tr><th>الاختبار</th><th>النتيجة</th><th>الجهاز</th><th>الإصدار</th><th>التاريخ</th></tr></thead><tbody><tr><td>حفظ المهمة</td><td>ناجح</td><td>SM-A546</td><td>0.25.4</td><td>اليوم</td></tr><tr><td>مزامنة Git</td><td>فاشل</td><td>SM-A546</td><td>0.25.4</td><td>اليوم</td></tr><tr><td>فتح الخزنة</td><td>ناجح</td><td>Pixel 7</td><td>0.25.3</td><td>أمس</td></tr></tbody></table></section>\n<section class=\"card\"><h2>أعطال مفتوحة</h2><pre>SYNC_CONFLICT_UI — متوقع: تظهر حالة «متعارض»، الفعلي: تظهر «متزامن»</pre></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "DevelopersTable",
     "type": "Table",
     "note": "حسابات الإدارة وأدوارها.",
     "goto": "",
     "x": 45,
     "y": 38
    },
    {
     "name": "DeveloperInviteForm",
     "type": "Form",
     "note": "دعوة مشرف أو مطوّر بالبريد.",
     "goto": "",
     "x": 45,
     "y": 78
    },
    {
     "name": "DeveloperRoleSelect",
     "type": "Select",
     "note": "تغيير دور الحساب.",
     "goto": "",
     "x": 22,
     "y": 78
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>المشرفون والمطورون — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" class=\"on\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / المشرفون والمطورون</p><h1>المشرفون والمطورون</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>الحسابات الإدارية</h2><table><thead><tr><th>#</th><th>الاسم</th><th>البريد</th><th>الدور</th><th>آخر دخول</th><th>الحالة</th></tr></thead><tbody><tr><td>1</td><td>يوسف الحمزي</td><td>yswefalhmzy@gmail.com</td><td>مالك</td><td>الآن</td><td>نشط</td></tr><tr><td>2</td><td>مشرف المحتوى</td><td>content@y-dimensions.example</td><td>مشرف</td><td>أمس</td><td>نشط</td></tr><tr><td>3</td><td>مطوّر سابق</td><td>old@y-dimensions.example</td><td>مطوّر</td><td>قبل شهر</td><td>معطّل</td></tr></tbody></table></section>\n<section class=\"card\"><h2>دعوة</h2><div style=\"display:flex;gap:8px;max-width:520px\"><input placeholder=\"البريد الإلكتروني\"><select style=\"max-width:160px\"><option>مشرف</option><option>مطوّر</option></select><button class=\"btn pri\">إرسال</button></div></section>\n<section class=\"card\"><h2>الصلاحيات</h2><table><thead><tr><th>الدور</th><th>ما يستطيع فعله</th></tr></thead><tbody>\n<tr><td>مالك</td><td>كل شيء + الإصدارات</td></tr><tr><td>مشرف</td><td>المحتوى والمستخدمون</td></tr><tr><td>مطوّر</td><td>الاختبارات والتشخيص</td></tr></tbody></table></section></main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "BooksCatalogGrid",
     "type": "BookGrid",
     "note": "شبكة 31 كتاباً في 5 أقسام مع لون ومسار كل كتاب.",
     "goto": "",
     "x": 45,
     "y": 50
    },
    {
     "name": "BooksSectionCard",
     "type": "Card",
     "note": "بطاقة قسم «الأساسيات» (المهام/المال/التمارين/المذكرات).",
     "goto": "",
     "x": 70,
     "y": 18
    },
    {
     "name": "UserBooksTable",
     "type": "Table",
     "note": "كتب المستخدمين المخزّنة في جدول books.",
     "goto": "",
     "x": 45,
     "y": 95
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الكتب — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" class=\"on\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الكتب</p><h1>الكتب</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div><section class=\"card\"><h2>الأساسيات</h2><div class=\"books\"><div class=\"book\"><i style=\"background:linear-gradient(135deg,#7B2FF7,#3B0F86)\"></i><div><b>المهام</b><small>TasksScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#F7B733,#9C5C00)\"></i><div><b>المال</b><small>MoneyScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#FF5F6D,#8E0F28)\"></i><div><b>التمارين</b><small>WorkoutsScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#00C6FF,#005E9E)\"></i><div><b>المذكرات</b><small>JournalScreen</small></div></div></div></section><section class=\"card\"><h2>اليومية</h2><div class=\"books\"><div class=\"book\"><i style=\"background:linear-gradient(135deg,#22D3EE,#0B5C86)\"></i><div><b>الماء</b><small>WaterScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#6A5CFF,#2A1B7A)\"></i><div><b>النوم</b><small>SleepScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#10B981,#046B4A)\"></i><div><b>العبادات</b><small>FaithScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#047857,#022C22)\"></i><div><b>الأذكار</b><small>AdhkarScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#EC4899,#831843)\"></i><div><b>مراقبة الشاشة</b><small>WatchScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#84CC16,#3F6212)\"></i><div><b>التعلّم</b><small>LearnScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#D97706,#7C2D12)\"></i><div><b>المكتبة</b><small>LibraryScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#0F766E,#042F2E)\"></i><div><b>أبعاد الحياة</b><small>LifeScreen</small></div></div></div></section><section class=\"card\"><h2>اللعب</h2><div class=\"books\"><div class=\"book\"><i style=\"background:linear-gradient(135deg,#EC4899,#7A1040)\"></i><div><b>اللعبة</b><small>GameScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#3B82F6,#172554)\"></i><div><b>المكافآت</b><small>RewardsScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#F59E0B,#8A3D05)\"></i><div><b>المتجر</b><small>ShopScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#EF4444,#6E1414)\"></i><div><b>الغزوات</b><small>RaidsScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#8B5CF6,#43188C)\"></i><div><b>الملف الشخصي</b><small>ProfileScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#F472B6,#8C1145)\"></i><div><b>المظهر</b><small>SkinScreen</small></div></div></div></section><section class=\"card\"><h2>الجهاز</h2><div class=\"books\"><div class=\"book\"><i style=\"background:linear-gradient(135deg,#2563EB,#172554)\"></i><div><b>استخدام الجهاز</b><small>DeviceUsageScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#DC2626,#7F1D1D)\"></i><div><b>حاجب التطبيقات</b><small>BlockerScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#0D9488,#134E4A)\"></i><div><b>النطاقات</b><small>FirewallScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#D97706,#78350F)\"></i><div><b>إشعارات الجهاز</b><small>DeviceNotificationsScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#7C3AED,#3B0764)\"></i><div><b>الخزنة</b><small>VaultScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#475569,#0F172A)\"></i><div><b>أدوات الجهاز</b><small>DeviceProScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#EA6D2C,#5C1E04)\"></i><div><b>إدارة مستودعات Git</b><small>GitBookScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#1D4ED8,#0B1F52)\"></i><div><b>الحسابات</b><small>AccountsScreen</small></div></div></div></section><section class=\"card\"><h2>المزيد</h2><div class=\"books\"><div class=\"book\"><i style=\"background:linear-gradient(135deg,#0EA5E9,#0C4A6E)\"></i><div><b>تطبيقات أخرى</b><small>SiblingAppsScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#6366F1,#312E81)\"></i><div><b>المنتدى</b><small>ForumScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#F59E0B,#7C2D12)\"></i><div><b>المنبّه</b><small>AlarmScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#A8A29E,#44403C)\"></i><div><b>الترخيص</b><small>LicenseScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#334155,#020617)\"></i><div><b>وضع المطور</b><small>DevmodeScreen</small></div></div><div class=\"book\"><i style=\"background:linear-gradient(135deg,#A855F7,#581C87)\"></i><div><b>الاختبارات</b><small>TestsScreen</small></div></div></div></section><section class=\"card\"><h2>كتب المستخدمين في قاعدة البيانات</h2><table><thead><tr><th>المستخدم</th><th>العنوان</th><th>الصفحة</th><th>من</th></tr></thead>\n<tbody><tr><td>1</td><td>كتاب الماء</td><td>2/8</td><td>قبل 3 ساعات</td></tr><tr><td>1</td><td>مذكرة الليل</td><td>1/1</td><td>أمس</td></tr></tbody></table></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "ToolsApiTable",
     "type": "Table",
     "note": "نقاط الـAPI المفحوصة تلقائياً مع وجود ملف التنفيذ.",
     "goto": "",
     "x": 45,
     "y": 32
    },
    {
     "name": "ToolsTableSelector",
     "type": "Select",
     "note": "اختيار جدول للاستعلام.",
     "goto": "",
     "x": 45,
     "y": 72
    },
    {
     "name": "ToolsTableSearch",
     "type": "Input",
     "note": "بحث فوري داخل صفوف الجدول المحدد.",
     "goto": "",
     "x": 45,
     "y": 82
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>الأدوات والجداول — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" class=\"on\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / الأدوات والجداول</p><h1>الأدوات والجداول</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>نقاط API داخل هذا المجلد</h2><table><thead><tr><th>المسار</th><th>الطريقة</th><th>الوظيفة</th><th>المتطلبات</th><th>الملف</th></tr></thead><tbody>\n<tr><td><code>health.php</code></td><td>GET</td><td>فحص صحة الخادم والإصدار</td><td>app token</td><td>موجود</td></tr>\n<tr><td><code>auth.php</code></td><td>POST</td><td>تسجيل/دخول</td><td>app token</td><td>موجود</td></tr>\n<tr><td><code>sync.php</code></td><td>POST</td><td>مزامنة الحالة</td><td>user token</td><td>موجود</td></tr>\n<tr><td><code>learning.php</code></td><td>POST</td><td>رفع/نشر الخطط</td><td>user token</td><td>موجود</td></tr>\n<tr><td><code>diagnostics.php</code></td><td>POST</td><td>بلاغات التشخيص</td><td>app token</td><td>موجود</td></tr>\n</tbody></table></section>\n<section class=\"card\"><h2>استعلام جدول</h2><label>الجدول</label><select><option>users</option><option>profiles</option><option>journal</option><option>ledger</option><option>books</option><option>wallets</option><option>threads</option><option>posts</option></select>\n<label style=\"margin-top:10px\">بحث</label><input placeholder=\"ابحث في الصفوف...\">\n<p style=\"color:#625E73;font-size:12px;margin:10px 0 0\">القراءة فقط في وضع المعاينة؛ التعديل يحتاج جلسة مفتوحة.</p></section>\n</main></div></body></html>",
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
     "goto": "PanelHomePage",
     "x": 91,
     "y": 18
    },
    {
     "name": "SidebarApps",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelAppsPage",
     "x": 91,
     "y": 22.4
    },
    {
     "name": "SidebarBooks",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelBooksPage",
     "x": 91,
     "y": 26.7
    },
    {
     "name": "SidebarTools",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelToolsPage",
     "x": 91,
     "y": 31.1
    },
    {
     "name": "SidebarUsers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelUsersPage",
     "x": 91,
     "y": 35.4
    },
    {
     "name": "SidebarLicenses",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLicensesPage",
     "x": 91,
     "y": 39.8
    },
    {
     "name": "SidebarOpinions",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelOpinionsPage",
     "x": 91,
     "y": 44.1
    },
    {
     "name": "SidebarLearning",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelLearningPage",
     "x": 91,
     "y": 48.5
    },
    {
     "name": "SidebarDevices",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevicesPage",
     "x": 91,
     "y": 52.8
    },
    {
     "name": "SidebarCommands",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelCommandsPage",
     "x": 91,
     "y": 57.2
    },
    {
     "name": "SidebarFields",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelFieldsPage",
     "x": 91,
     "y": 61.5
    },
    {
     "name": "SidebarApi",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelApiPage",
     "x": 91,
     "y": 65.9
    },
    {
     "name": "SidebarRequirements",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelRequirementsPage",
     "x": 91,
     "y": 70.2
    },
    {
     "name": "SidebarContent",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelContentPage",
     "x": 91,
     "y": 74.6
    },
    {
     "name": "SidebarReleases",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelReleasesPage",
     "x": 91,
     "y": 78.9
    },
    {
     "name": "SidebarDevelopers",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevelopersPage",
     "x": 91,
     "y": 83.3
    },
    {
     "name": "SidebarDevtests",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDevtestsPage",
     "x": 91,
     "y": 87.6
    },
    {
     "name": "SidebarDiagnostics",
     "type": "NavLink",
     "note": "قسم في الشريط الجانبي للوحة.",
     "goto": "PanelDiagnosticsPage",
     "x": 91,
     "y": 92
    },
    {
     "name": "DiagnosticsIntroCard",
     "type": "Card",
     "note": "شرح ما يجمعه المساعد وحدود الخصوصية.",
     "goto": "",
     "x": 45,
     "y": 18
    },
    {
     "name": "DiagnosticsReportsTable",
     "type": "Table",
     "note": "آخر بلاغات التشخيص.",
     "goto": "",
     "x": 45,
     "y": 42
    },
    {
     "name": "DiagnosticsSolutionsTable",
     "type": "Table",
     "note": "الحلول المعروفة القابلة للمطابقة.",
     "goto": "",
     "x": 45,
     "y": 72
    },
    {
     "name": "DiagnosticsPromptLink",
     "type": "Link",
     "note": "رابط System Prompt الكامل.",
     "goto": "",
     "x": 45,
     "y": 90
    }
   ],
   "html": "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>بلاغات التشخيص — لوحة Y-Dimension</title><style>\n*{box-sizing:border-box}\nbody{margin:0;background:#F6F6FB;color:#1D1B2A;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;font-size:14px;line-height:1.65;direction:rtl}\na{color:#5C45BD;text-decoration:none}\nheader{display:flex;align-items:center;gap:14px;padding:12px 28px;border-bottom:1px solid #E1DEED;background:#fff}\n.brand{display:flex;align-items:center;gap:12px}.brand i{width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800}\n.brand h1{font-size:15px;margin:0}.brand p{margin:0;color:#625E73;font-size:12px}\n.sp{flex:1}.ver{background:#E9E5FB;color:#5C45BD;border-radius:99px;padding:5px 11px;font-weight:700;font-size:12px}\n.hact{display:flex;gap:12px;align-items:center;font-size:13px}\n.layout{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1600px;margin:auto;min-height:calc(100vh - 70px)}\naside{background:#fff;border-inline-end:1px solid #E1DEED;padding:20px 14px}\n.nav-search{width:100%;padding:10px 12px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;font:inherit;margin-bottom:12px}\n.ng{font-size:12px;font-weight:700;color:#625E73;margin:16px 10px 5px}\nnav{display:grid;gap:3px}nav a{display:block;padding:8px 11px;border-radius:10px;color:#1D1B2A}\nnav a.on{background:#E9E5FB;color:#5C45BD;font-weight:700}\n.af{margin:18px 10px 0;padding-top:14px;border-top:1px solid #E1DEED;font-size:12px}\nmain{padding:24px 34px 60px;min-width:0}\n.ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}\n.ph p{margin:0;color:#625E73;font-size:13px}.ph h1{font-size:24px;margin:0}\n.st{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:#F0EFF8;color:#625E73;font-size:12px}\n.st.ok{color:#126C52}.st:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.card,.hero{background:#fff;border:1px solid #E1DEED;border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 32px rgba(38,27,80,.05)}\n.card h2{font-size:16px;margin:0 0 12px}\n.hero{display:flex;align-items:center;gap:18px}.hero i{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#6C4CF1,#2A1B7A);display:grid;place-items:center;color:#fff;font-size:26px;font-style:normal}\n.hero h1{font-size:21px;margin:0 0 4px}.hero p{margin:0;color:#625E73}\n.q{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}\n.q a{display:grid;gap:4px;padding:15px;border:1px solid #E1DEED;border-radius:14px;background:#fff;color:#1D1B2A}\n.q span{font-size:12px;color:#625E73}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid #E1DEED;border-radius:14px;padding:15px}\n.stat b{display:block;font-size:23px}.stat span{font-size:12px;color:#625E73}\ntable{width:100%;border-collapse:collapse;font-size:13px}\nth,td{text-align:start;padding:9px 10px;border-bottom:1px solid #E1DEED;vertical-align:top}\nth{color:#625E73;white-space:nowrap}\n.warn{background:#FDF0F1;border:1px solid #A52B3B;color:#A52B3B;border-radius:12px;padding:11px 13px;margin-bottom:14px;font-size:13px}\ncode{background:#F0EFF8;padding:2px 5px;border-radius:5px;font-size:12px;direction:ltr;display:inline-block}\npre{background:#F0EFF8;border-radius:10px;padding:12px;overflow:auto;font-size:12px;white-space:pre-wrap;direction:ltr;text-align:left}\n.books{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}\n.book{display:flex;align-items:center;gap:10px;background:#F0EFF8;border-radius:12px;padding:9px}\n.book i{width:32px;height:32px;border-radius:9px;flex:none;display:block}\n.book small{color:#625E73;display:block}\n.btn{border:1px solid #E1DEED;border-radius:9px;background:#F0EFF8;padding:8px 12px;font:inherit;cursor:pointer;color:inherit}\n.btn.pri{background:#5C45BD;color:#fff;border:0;font-weight:700}\ninput,select,textarea{font:inherit;padding:10px;border:1px solid #E1DEED;border-radius:10px;background:#F6F6FB;color:inherit;width:100%}\nlabel{font-size:12px;color:#625E73;display:block;margin-bottom:4px}\n</style></head><body><header><div class=\"brand\"><i>Y</i><div><h1>لوحة Y-Dimension</h1><p>إدارة التطبيق والمحتوى</p></div></div><span class=\"sp\"></span><span class=\"ver\">0.25.4</span><div class=\"hact\"><a href=\"#\">حساب آخر</a><a href=\"#\">خروج</a></div></header><div class=\"layout\"><aside><input class=\"nav-search\" placeholder=\"ابحث عن قسم\"><div class=\"ng\">نظرة عامة</div><nav><a href=\"?p=home\" data-goto=\"PanelHomePage\">الرئيسية</a><a href=\"?p=apps\" data-goto=\"PanelAppsPage\">التطبيقات</a><a href=\"?p=books\" data-goto=\"PanelBooksPage\">الكتب</a><a href=\"?p=tools\" data-goto=\"PanelToolsPage\">الأدوات والجداول</a></nav><div class=\"ng\">المستخدمون والمحتوى</div><nav><a href=\"?p=users\" data-goto=\"PanelUsersPage\">المستخدمون</a><a href=\"?p=licenses\" data-goto=\"PanelLicensesPage\">التراخيص</a><a href=\"?p=opinions\" data-goto=\"PanelOpinionsPage\">الآراء والمنتدى</a><a href=\"?p=learning\" data-goto=\"PanelLearningPage\">خطط التعلم</a><a href=\"?p=devices\" data-goto=\"PanelDevicesPage\">الأجهزة المسجّلة</a></nav><div class=\"ng\">التشغيل والتحديث</div><nav><a href=\"?p=commands\" data-goto=\"PanelCommandsPage\">تنفيذ الأوامر</a><a href=\"?p=fields\" data-goto=\"PanelFieldsPage\">الحقول التلقائية</a><a href=\"?p=api\" data-goto=\"PanelApiPage\">الـ API</a><a href=\"?p=requirements\" data-goto=\"PanelRequirementsPage\">متطلبات التطبيقات</a><a href=\"?p=content\" data-goto=\"PanelContentPage\">التحديثات الفرعية</a><a href=\"?p=releases\" data-goto=\"PanelReleasesPage\">الإصدارات</a></nav><div class=\"ng\">المطور والتشخيص</div><nav><a href=\"?p=developers\" data-goto=\"PanelDevelopersPage\">المشرفون والمطورون</a><a href=\"?p=devtests\" data-goto=\"PanelDevtestsPage\">اختبارات المطور</a><a href=\"?p=diagnostics\" class=\"on\" data-goto=\"PanelDiagnosticsPage\">بلاغات التشخيص</a></nav><div class=\"af\"><a href=\"#\">العودة إلى الموقع الأساسي</a></div></aside><main><div class=\"ph\"><div><p>لوحة التحكم / بلاغات التشخيص</p><h1>بلاغات التشخيص</h1></div><span class=\"st ok\">قاعدة البيانات متصلة</span></div>\n<section class=\"card\"><h2>مساعد تشخيص العتاد والنظام</h2><p style=\"color:#625E73;font-size:13px\">التطبيق يجمع قراءات فعلية (البطارية/الشحن، التخزين الداخلي والخارجي، الواي فاي، الشريحة والشبكة، RAM/CPU)، ويولّد تقريراً عربياً وأوامر إصلاح آمنة، ثم يرسل حزمة مجهّلة بالكامل إلى <code>diagnostics.php?action=report</code>.</p>\n<p style=\"color:#625E73;font-size:12px\">مطابقة «حل معروف» تتم أولاً عبر <code>action=match</code>؛ لا IMEI ولا رقم هاتف ولا SSID حقيقي ولا موقع.</p></section>\n<section class=\"card\"><h2>آخر البلاغات</h2><table><thead><tr><th>#</th><th>توقيع المشكلة</th><th>الطراز</th><th>أندرويد</th><th>التاريخ</th></tr></thead><tbody><tr><td>17</td><td>BATTERY_DRAIN_FAST</td><td>SM-A546</td><td>14</td><td>اليوم</td></tr><tr><td>16</td><td>STORAGE_LOW_INTERNAL</td><td>Pixel 7</td><td>15</td><td>أمس</td></tr></tbody></table></section><section class=\"card\"><h2>حلول معروفة</h2><table><thead><tr><th>توقيع المشكلة</th><th>الحل</th></tr></thead><tbody><tr><td>BATTERY_DRAIN_FAST</td><td>أغلق التطبيقات الخلفية الثقيلة وقلّل سطوع الشاشة</td></tr><tr><td>STORAGE_LOW_INTERNAL</td><td>استخدم أداة التنظيف وأفرغ سلة المهملات</td></tr></tbody></table></section>\n<section class=\"card\"><a href=\"#\">System Prompt الكامل لمساعد التشخيص</a></section>\n</main></div></body></html>",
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
  },
  {
   "id": "R23",
   "cat": "الموارد والصوتيات",
   "title": "أصوات مؤذنين (أذان) للمنبّه/الإنذار",
   "why": "طلبك: إضافة أصوات مؤذنين كخيار للتنبيهات. ✅ رفعت 12 تسجيلاً للمؤذّن محمد المرهبي في assts/adhan/محمد المرهبي/ (الأسماء موحّدة أذان 01..12) — المتبقي ربطها بالتطبيق.",
   "steps": [
    {
     "text": "✅ الملفات متوفرة ومفصولة عن الأذكار: assts/adhan/محمد المرهبي/أذان 01..12.m4a (انظر assts/README.md)."
    },
    {
     "text": "انقل نسخة مضغوطة إلى app/src/main/res/raw/ أو حمّلها عند الطلب من مجلد assts — ووثّق المصدر في الملف."
    },
    {
     "text": "أضف أسماء الأصوات في strings.xml ومنتقي النغمة في AlarmScreen (بيانات SoundsCatalog)."
    },
    {
     "text": "اختبر التشغيل: المنبّه → النغمة → معاينة الأذان، مع التأكد من عدم انقطاعه عند قفل الشاشة (WakeLock)."
    }
   ]
  },
  {
   "id": "R24",
   "cat": "الموارد والصوتيات",
   "title": "استبدال المؤثرات الصوتية المزعجة بأصوات مريحة (بديل اختياري)",
   "why": "المؤثرات الحالية (sfx_tap/success/error...) كانت صاخبة ومزعجة — استُبدلت في هذه الجولة بأصوات هادئة من نفس الأسماء؛ يمكنك اعتمادها أو طلب بديل آخر.",
   "steps": [
    {
     "text": "المؤثرات التسعة الحالية مولّدة بترددات منخفضة وذروة صوتية ≤ 30% (نفس ملفات R.raw.sfx_*)."
    },
    {
     "text": "إن رغبت أسلوباً آخر (أجراس/طبيعة) اذكر التفضيل في ملاحظاتك ويُعاد التوليد بنفس الأسماء بلا تغيير كود."
    },
    {
     "text": "اختبر على الجهاز: الأصوات في إعدادات الصوت (SoundFx) عند كل حدث حفظ/إنجاز."
    }
   ]
  },
  {
   "id": "R25",
   "cat": "الموارد والصوتيات",
   "title": "مكتبة الأذكار الكاملة (باقي الأذكار) — مفصولة عن الأذان",
   "why": "طلبك: فصل الأذان عن الأذكار وإكمال باقي الأذكار. ✅ الصباح والمساء متوفران (مشاري العفاسي) في assts/adhkar/{الصباح,المساء}/ — المطلوب بقية الأقسام الصوتية.",
   "steps": [
    {
     "text": "✅ المتوفر: أذكار الصباح + أذكار المساء (assts/adhkar/ — منفصلة عن assts/adhan/)."
    },
    {
     "text": "المطلوب إضافة: بعد الصلاة، النوم، الاستيقاظ، المنزل (دخول/خروج)، السفر، الطعام، الهم والحزن، المريض، المسجد، سيد الاستغفار والتكبيرات.",
     "code": "assts/adhkar/بعد الصلاة/  assts/adhkar/النوم/  assts/adhkar/الاستيقاظ/\nassts/adhkar/المنزل/  assts/adhkar/السفر/  assts/adhkar/الطعام/ …"
    },
    {
     "text": "ادمجها في شاشة الأذكار (feature/adhkar) مع مشغّل صوتي وتكرار عدّاد لكل ذكر."
    },
    {
     "text": "اختبر: التشغيل في الخلفية + الاستمرار عند قفل الشاشة + الحفظ بين الجلسات."
    }
   ]
  },
  {
   "id": "R26",
   "cat": "الموارد والصوتيات",
   "title": "أصوات القرّاء والمؤذّنين — فارس عباد أولاً ثم البقية",
   "why": "طلبك: إضافة باقي أصوات المقرئين وخصوصاً فارس عباد. كل قارئ في مجلد مستقل باسمه داخل assts/ — بصيغ موحدة وحقوق واضحة.",
   "steps": [
    {
     "text": "⭐ الأولوية القصوى: تسجيلات فارس عباد (تلاوات + أذكار) — مجلد assts/adhkar/فارس عباد/ و assts/adhan/فارس عباد/ عند توفّر أذانه."
    },
    {
     "text": "باقي القائمة: عبدالباسط عبدالصمد، سعد الغامدي، ماهر المعيقلي، ياسر الدوسري، خالد الجليل، ناصر القطامي، عبدالرحمن السديس، سعد الحميد، عبدالله عواد الجهني.",
     "code": "assts/adhkar/<اسم القارئ>/<الذكر>.mp3"
    },
    {
     "text": "اختر المصدر بحقوق واضحة (تسجيل شخصي أو مفتوح الترخيص) ووثّقه في assts/README.md."
    },
    {
     "text": "اختبر في التطبيق: التبديل بين القرّاء أثناء التشغيل دون انقطاع."
    }
   ]
  },
  {
   "id": "R27",
   "cat": "البيانات",
   "title": "استرداد المذكرات من تصدير MyDiary",
   "why": "طلبك: طريقة للاسترداد من تطبيق مذكراتك القديم. ✅ نُفّذ في هذه الجولة: MyDiaryImporter.kt يحلّل ملف التصدير النصي (تواريخ عربية/هندية + عنوان اختياري + نص) وزر «📥 استرداد» في شاشة المذكرات.",
   "steps": [
    {
     "text": "✅ المحلل MyDiaryImporter يفصل العنوان عن النص ويستخرج المزاج من سؤال «شعورك اليوم» ويستورد الأقدم أولاً مع تخطّي المكرر."
    },
    {
     "text": "من المذكرات → 📥 استرداد → اختر ملف MyDiary_all_*.txt → تظهر رسالة بعدد المستورد والمكرر."
    },
    {
     "text": "اختبر بملفك الحقيقي: MyDiary_all_1796683812768.txt (9 مذكرات من 2022 إلى 2027)."
    }
   ]
  },
  {
   "id": "R28",
   "cat": "الواجهات",
   "title": "توحيد واجهات التطبيق مع معاينات الخطة (نظام V3)",
   "why": "اكتشافك: معاينات موقع الخطة أجمل بكثير من واجهات التطبيق الحقيقية. نظام V3 (core/design/V3.kt) مبني على نفس لغة المعاينات (V3Hero/V3Row/V3HabitTile/V3Group…) — المطلوب ترحيل بقية الشاشات إليه شاشة بشاشة.",
   "steps": [
    {
     "text": "✅ هذه الجولة: أُعيد بناء الأذكار بالكامل بأسلوب المعاينة + بطاقة الأذكار في الرئيسية (صباح/مساء)."
    },
    {
     "text": "✅ متابعة: شاشة الماء بأسلوب V3 (بطل مائي متدرج + حلقة عدّاد + أعمدة الأسبوع) + تحسينات مظهر الموقع (بطاقات متحركة، ظلال، أزرار متدرجة)."
    },
    {
     "text": "المتبقي حسب الأولوية: شاشات المال (MoneyScreen/WalletsScreen)، المهام (TasksScreen)، النوم، الإحصائيات، الإعدادات، ثم شاشات الأدوات الثانوية."
    },
    {
     "text": "القاعدة: كل شاشة مرحّلة تستبدل Card/Row الخام بمكوّنات V3 (V3Group/V3Row/V3SectionHeader) بنفس ألوان المعاينة (#6C4CF1 أساسي، خلفية فاتحة، بطاقات مستديرة 16-18dp)."
    },
    {
     "text": "التحقق من كل شاشة: مقارنة معاينتها في هذا الموقع مع لقطة من التطبيق — الفارق البصري يجب أن يختفي."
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
   "text": "شريط بحث عام في الإعدادات (SettingsScreen بلا بحث اليوم — يصعب الوصول لـ20+ خيار).",
   "desc": "حقل بحث أعلى الإعدادات يفلتر العناصر فوراً؛ يوفر عشرات النقرات في شاشة مزدحمة."
  },
  {
   "id": "I002",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "مسار إعداد أول (Setup checklist) بعد التسجيل: أذونات → هدف يومي → أول مهمة → أول محفظة.",
   "desc": "قائمة تحقق من 4 خطوات تظهر مرة واحدة بعد التسجيل؛ ترفع اكتمال التفعيل وتقلل التخلي المبكر."
  },
  {
   "id": "I003",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دمج الشاشتين الميتتين: نقل «سجل الإشعارات» كتبويب داخل DeviceNotificationsScreen بدل شاشة منفصلة ميتة.",
   "desc": "الشاشة مسجّلة في NavGraph ولا يفتحها أحد؛ دمجها كتبويب يجعل الميزة مستخدمة فعلاً."
  },
  {
   "id": "I004",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تحويل Routes.DEVICE الميت إلى مدخل «أدوات الجهاز» حقيقي من ToolsTab أو إزالة تسجيله من NavGraph.",
   "desc": "مسار ميت يربك الصيانة؛ إما تفعيله كمدخل حقيقي أو حذف تسجيله نهائياً لتنظيف الخريطة."
  },
  {
   "id": "I005",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "وضع «المبتدئ/المحترف» يخفي الشاشات المتقدمة (Git/Devmode/Tests) عن المستخدم العادي.",
   "desc": "مفتاح واحد في الإعدادات يبسط القوائم للمستخدم العادي ويُبقي أدوات المطور للمحترف."
  },
  {
   "id": "I006",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "إشعارات ذكية بملخص الصباح (المهام المتبقية + الماء + أولوية اليوم) بدل الإشعارات المنفصلة.",
   "desc": "إشعار واحد مركّز عند الصباح بدل عدة إشعارات متناثرة؛ يقلل المقاطعة ويرفع الاستجابة."
  },
  {
   "id": "I007",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شاشة «اليوم» (TodayTab) كقائمة مهام مركّزة بزر واحد لكل إجراء (أقل نقرات).",
   "desc": "كل مهمة بزر إجراء واحد مباشر (تم/تأجيل)؛ تصميم يد واحدة وقرارات أقل."
  },
  {
   "id": "I008",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "Widgets أكبر للشاشة الرئيسية: بطاقة مهام اليوم + بطاقة رصيد المحفظة معاً (WidgetCatalog يدعم ذلك).",
   "desc": "ودجت مركّب يعرض أهم رقمين يومياً دون فتح التطبيق؛ البنية التحتية موجودة في WidgetCatalog."
  },
  {
   "id": "I009",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تحسين اكتشاف الكتب السحرية: فهرس أبجدي + تمييز آخر استخدام + ترتيب ذكي (الأكثر استخداماً أولاً).",
   "desc": "الشبكة الحالية ثابتة؛ الترتيب حسب الاستخدام + فهرس أبجدي يسرّع الوصول للكتاب المطلوب."
  },
  {
   "id": "I010",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "بحث داخل TodayTab/StatsTab (البحث موجود في ToolsTab فقط).",
   "desc": "توحيد شريط بحث في كل التبويبات الرئيسية؛ نفس السلوك المتوقع من كل قوائم التطبيق."
  },
  {
   "id": "I011",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "Dark/Light حقيقي مستقل عن مزج الألوان الحالي (Theme.kt/Skin.kt) مع معاينة فورية.",
   "desc": "مخطط ألوان فاتح/داكن مستقل لكل ثيم؛ المعاينة الفورية تجعل الاختيار ممتعاً."
  },
  {
   "id": "I012",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دعم Material You (Dynamic Color) على Android 12+ مع بقاء السِكنز المخصصة.",
   "desc": "استخراج الألوان من خلفية الجهاز على Android 12+ مع زر رجوع للثيمات المخصصة."
  },
  {
   "id": "I013",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شاشة إنجازات/شارات للسلسلات (streaks) — البنية موجودة (faithFullDays) لكن بلا تمثيل بصري.",
   "desc": "البيانات موجودة في Store؛ تحتاج فقط شاشة شارات ورسوم متحركة للمكافأة المعنوية."
  },
  {
   "id": "I014",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شريط تقدّم عام «اكتمال الملف الشخصي» يحفّز إدخال البيانات الناقصة.",
   "desc": "نسبة اكتمال بسيطة (أهداف/عادات/محفظات) مع اقتراح الخطوة التالية مباشرة."
  },
  {
   "id": "I015",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "لقطات توضيحية داخل التطبيق (coach marks) لأول استخدام كل كتاب سحري.",
   "desc": "طلاء شفاف مع بقعة إضاءة على العنصر المستهدف؛ يُعرض مرة واحدة لكل كتاب."
  },
  {
   "id": "I016",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "استبدال أشرطة التبويب السفلية بتبويب «أنا» موحد (الحساب/المسار/الإحصاءات مبعثرة اليوم بين ACCOUNT/PATH/STATS).",
   "desc": "دمج ثلاث شاشات متجاورة تحت تبويب واحد؛ خريطة تنقّل أقصر وأوضح."
  },
  {
   "id": "I017",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "عرض «الميزانية المتبقية لهذا الشهر» مباشرة في رأس MoneyScreen (الموجود حالياً في MoneyPro).",
   "desc": "الرقم الأهم للمستخدم اليوم مدفون في النسخة الاحترافية؛ نقله للرأس يخدم الجميع."
  },
  {
   "id": "I018",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "إعادة تصميم AuthGateScreen كصفحة خطوات (wizard) بدل نموذج واحد مزدحم.",
   "desc": "خطوة لكل إجراء (عنوان API → رمز → دخول)؛ يقلل الأخطاء على الجوال."
  },
  {
   "id": "I019",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "دعم اللقطات السريعة: ضغط مطوّل على أيقونة التطبيق → إضافة مهمة/مصروف (App Shortcuts).",
   "desc": "إضافة مهمة أو مصروف من خارج التطبيق بنقرتين؛ App Shortcuts API جاهزة للربط."
  },
  {
   "id": "I020",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تقليل الحشوة البصرية في V3Hero/StatTile (الكثافة العالية ترفع الإجهاد المعرفي).",
   "desc": "تقليل عدد الأرقام المعروضة دفعة واحدة مع زر «المزيد»؛ التركيز أهم من الاحتواء."
  },
  {
   "id": "I021",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "«وضع القراءة» للمذكرات والكتب (مسافة أسطر/خط أوسع) في JournalEditorScreen.",
   "desc": "مفتاح يغيّر line-height وحجم الخط في WebView؛ مريح للقراءات الطويلة."
  },
  {
   "id": "I022",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "تأكيد بصري فوري (haptic + sound) عند كل حفظ ناجح — SoundFx موجود لكن غير موصول بكل الأحداث.",
   "desc": "ربط SoundFx + HapticFeedback بأحداث الحفظ/الحذف في كل الشاشات؛ تجربة مرضية بتكلفة بسيطة."
  },
  {
   "id": "I023",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "شريط أدوات سفلي ثابت في محرر المذكرات (الأدوات الحالية مبعثرة فوق المحرر).",
   "desc": "نقل كل أدوات التنسيق/الرسم/الصور إلى شريط سفلي بأوراق منبثقة؛ الوصول بيد واحدة كما في التطبيقات الحديثة."
  },
  {
   "id": "I024",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "خلفيات بيئات أنمي جاهزة للمذكرات (صور مولّدة بشخصيات داخل البيئة).",
   "desc": "5 خلفيات بيئة + شخصية أضيفت في هذه الجولة؛ التوسعة: حزم خلفيات قابلة للشراء بالنقاط."
  },
  {
   "id": "I025",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "ترتيب قابل للتخصيص للتبويبات الأربعة الرئيسية.",
   "desc": "السماح بإعادة ترتيب التبويبات السفلية حسب الأكثر استخداماً؛ تجربة شخصية بامتياز."
  },
  {
   "id": "I026",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "وضع «التركيز الليلي» يخفف السطوع والألوان بعد المغرب تلقائياً.",
   "desc": "جدولة دافئة للألوان ليلاً؛ مريح للعين والنوم."
  },
  {
   "id": "I027",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "بطاقة «ماذا اليوم؟» اقتراحية عند فتح التطبيق صباحاً.",
   "desc": "اقتراح إجراء واحد ذكي عند أول فتح؛ يحوّل التطبيق من سجل إلى مساعد."
  },
  {
   "id": "I028",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "قفز سريع (quick jump) بين الشاشات من شريط علوي قابل للسحب.",
   "desc": "شريط أفقي بآخر 4 شاشات مفتوحة؛ رجوع أسرع من التنقل الكامل."
  },
  {
   "id": "I029",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "معاينة مباشرة داخل بطاقات الأدوات (رصيد المحفظة/الماء) قبل الفتح.",
   "desc": "أرقام حية داخل بطاقة الكتاب في ToolsTab؛ نظرة سريعة بلا فتح."
  },
  {
   "id": "I030",
   "cat": "واجهة المستخدم وتجربة الاستخدام",
   "text": "رسوم متحركة احتفالية صغيرة عند بلوغ الهدف اليومي.",
   "desc": "لحظة فرح صغيرة عند إتمام هدف الماء/النوم؛ تعزيز إيجابي موثّق."
  },
  {
   "id": "I031",
   "cat": "ميزات جديدة",
   "text": "استيراد تلقائي للمعاملات من إشعارات البنك (NotificationCollectorService موجود — يُبنى عليه تدفّق تلقائي للمال).",
   "desc": "تحليل إشعارات المحافظ والبنوك فور وصولها وتسجيل الحركة تلقائياً؛ نُفِّذ جزئياً لجيب في هذه الجولة."
  },
  {
   "id": "I032",
   "cat": "ميزات جديدة",
   "text": "ميزانيات بالظرف (envelope budgeting) داخل MoneyProScreen.",
   "desc": "توزيع الرصيد على ظروف (طعام/مواصلات) مع تنبيه عند تجاوز كل ظرف."
  },
  {
   "id": "I033",
   "cat": "ميزات جديدة",
   "text": "تكرار المهام الذكي (كل يوم عمل، كل يومين بعد الإنجاز...) — التكرار الحالي بسيط.",
   "desc": "قواعد تكرار مرنة تُحسب من وقت الإنجاز الفعلي لا من التقويم فقط."
  },
  {
   "id": "I034",
   "cat": "ميزات جديدة",
   "text": "وضع «تخطيط الأسبوع» (weekly planning session) يجمع المهام والعادات في شاشة واحدة.",
   "desc": "جلسة أسبوعية موجهة: مراجعة الماضي + ترتيب القادم؛ ترفع الالتزام بشكل موثّق."
  },
  {
   "id": "I035",
   "cat": "ميزات جديدة",
   "text": "دفتر ديون تشاركي (مشاركة دين مع جهة اتصال عبر رابط).",
   "desc": "رابط موقّع يعرض حالة الدين للطرفين دون كشف باقي البيانات."
  },
  {
   "id": "I036",
   "cat": "ميزات جديدة",
   "text": "تقارير PDF شهرية للمال/العادات (قابلة للمشاركة).",
   "desc": "توليد PDF من بيانات StatsScreen؛ مشاركة احترافية مع محاسب/شريك."
  },
  {
   "id": "I037",
   "cat": "ميزات جديدة",
   "text": "أرشفة تلقائية للمهام المكتملة بعد 30 يوماً (تقليل الازدحام).",
   "desc": "نقل المكتمل القديم لقسم مؤرشف قابل للاسترجاع؛ القائمة تبقى نظيفة."
  },
  {
   "id": "I038",
   "cat": "ميزات جديدة",
   "text": "محرك قواعد إشعارات متقدم (if-then): «إذا وصل إشعار بنك X فسجّل مصروفاً تلقائياً» — القواعد موجودة جزئياً (matchingNotificationRule).",
   "desc": "واجهة لبناء القواعد بنفسك (شرط → إجراء) فوق البنية الموجودة."
  },
  {
   "id": "I039",
   "cat": "ميزات جديدة",
   "text": "تكامل التقويم (Calendar Provider) لعرض المواعيد في TodayTab.",
   "desc": "قراءة مواعيد اليوم من تقويم الجهاز (بصلاحية) وعرضها بين المهام."
  },
  {
   "id": "I040",
   "cat": "ميزات جديدة",
   "text": "وضع الطوارئ: بطاقة معلومات طبية/اتصالات مهمة على الشاشة القفل.",
   "desc": "زمرة دم/حساسية/جهة اتصال طوارئ تظهر من ودجت دون فتح التطبيق."
  },
  {
   "id": "I041",
   "cat": "ميزات جديدة",
   "text": "سلاسل عادات مرئية (habit chains) تربط الماء+النوم+الرياضة في شريط واحد.",
   "desc": "شريط واحد يعرض تقدّم كل العادات اليومية كحلقات مترابطة؛ دافع بصري قوي."
  },
  {
   "id": "I042",
   "cat": "ميزات جديدة",
   "text": "لعبة «الغزوات» مع أصدقاء حقيقيين (Raids موجودة لكن بلا دعوات/محادثة).",
   "desc": "دعوات عبر رابط + غرفة حالة مشتركة للغزوة؛ يحول اللعبة الفردية إلى تجربة جماعية."
  },
  {
   "id": "I043",
   "cat": "ميزات جديدة",
   "text": "متجر سمات حقيقية (SkinScreen حالياً اختيار لون فقط).",
   "desc": "تم تنفيذ النواة: 15 ثيم (5 مجانية + 10 مميزة) في هذه الجولة؛ التوسعة: حزم ثيمات موسمية."
  },
  {
   "id": "I044",
   "cat": "ميزات جديدة",
   "text": "مساعد صوتي بسيط: «سجّل مصروف 5 ريال» عبر RecognizerIntent.",
   "desc": "تحويل أمر صوتي إلى عملية مالية فورية؛ RecognizerIntent بلا نماذج معقدة."
  },
  {
   "id": "I045",
   "cat": "ميزات جديدة",
   "text": "قراءة الفواتير (OCR) من الكاميرا إلى عملية مالية.",
   "desc": "التقاط الفاتورة → نص → مبالغ → عملية مسودة للمراجعة."
  },
  {
   "id": "I046",
   "cat": "ميزات جديدة",
   "text": "وضع السيارة/السفر: تعليق التذكيرات تلقائياً حسب الموقع/الاتصال.",
   "desc": "كشف الحركة/السفر تلقائياً وكتم التنبيهات حتى العودة؛ يمنع إزعاج القيادة."
  },
  {
   "id": "I047",
   "cat": "ميزات جديدة",
   "text": "نسخ احتياطي كامل مشفّر لجميع بيانات التطبيق (لا Git فقط) مع استعادة كاملة.",
   "desc": "Zip مشفّر AES بكلمة مرور يشمل كل ملفات الحسابات؛ استعادة بمعالج خطوات."
  },
  {
   "id": "I048",
   "cat": "ميزات جديدة",
   "text": "سجل نشاط كامل (audit log) لكل تعديل مالي/مذكرة للرجوع.",
   "desc": "من غيّر ماذا ومتى؛ ضروري للثقة في البيانات المالية طويلة الأمد."
  },
  {
   "id": "I049",
   "cat": "ميزات جديدة",
   "text": "وضع «إنجاز جماعي» للعائلة: أهداف ماء/رياضة مشتركة.",
   "desc": "هدف عائلي مشترك يجمع إنجازات كل الأعضاء في عدّاد واحد."
  },
  {
   "id": "I050",
   "cat": "ميزات جديدة",
   "text": "تصدير المذكرات كـ EPUB/Markdown منظم.",
   "desc": "تحويل richBody إلى فصل EPUB لكل مذكرة؛ أرشفة شخصية أنيقة."
  },
  {
   "id": "I051",
   "cat": "ميزات جديدة",
   "text": "محرك اقتراحات أهداف أسبوعية بناءً على تاريخ الإنجاز (StatsScreen يملك البيانات).",
   "desc": "اقتراح هدف الأسبوع القادم من متوسط الأسابيع السابقة؛ أهداف واقعية لا مثالية."
  },
  {
   "id": "I052",
   "cat": "ميزات جديدة",
   "text": "شاشة «خلاصة السنة» (Year in Review) مع رسوم بيانية.",
   "desc": "إحصاءات السنة كاملة في شاشة مشاركة جميلة؛ ولاء ودافع في نهاية كل عام."
  },
  {
   "id": "I053",
   "cat": "ميزات جديدة",
   "text": "دعم Samsung Watch/Wear OS حقيقي (WatchScreen موجود للساعة المخصصة فقط).",
   "desc": "تطبيق مرافق خفيف لـWear OS يعرض مهام اليوم ويردّ على الماء بنقرة."
  },
  {
   "id": "I054",
   "cat": "ميزات جديدة",
   "text": "بطاقات مشاركة (Share cards) للإنجازات على شبكات التواصل.",
   "desc": "توليد صورة بطاقة إنجاز (سلسلة/هدف) بقالب جميل قابل للمشاركة."
  },
  {
   "id": "I055",
   "cat": "ميزات جديدة",
   "text": "استشعار جودة النوم التلقائي (وضع نوم يقيس الحركة والمقاطعات والضجيج).",
   "desc": "نُفِّذ في هذه الجولة: SleepSenseService + تقرير جودة 0-100 وتسجيل الساعات تلقائياً."
  },
  {
   "id": "I056",
   "cat": "ميزات جديدة",
   "text": "أصوات مؤذنين للمنبّه (أذان الفجر/الإقامة) كمورد صوتي جديد.",
   "desc": "طلب مورد أصوات أذان مرخّصة يُضاف لشاشة المنبّه؛ مطلوب في صفحة المتطلبات."
  },
  {
   "id": "I057",
   "cat": "ميزات جديدة",
   "text": "دفتر وصفات/وجبات مرتبط بسجل المال والسعرات.",
   "desc": "وجبة مرتبطة بمصروفها وسعراتها؛ دفتر حياة متكامل."
  },
  {
   "id": "I058",
   "cat": "ميزات جديدة",
   "text": "تذكيرات الدواء الدورية مع سجل الالتزام.",
   "desc": "جدول دواء بتنبيهات وتقرير التزام أسبوعي."
  },
  {
   "id": "I059",
   "cat": "ميزات جديدة",
   "text": "مقياس المزاج اليومي الممتد (مزاج + طاقة + إجهاد).",
   "desc": "ثلاثة أرقام يومية تكشف الأنماط عبر StatsScreen."
  },
  {
   "id": "I060",
   "cat": "ميزات جديدة",
   "text": "محفظة ادخار أهداف (هدف: حاسوب — 40% مكتمل).",
   "desc": "هدف ادخار بصري مع إسهامات متكررة؛ تحفيز ملموس."
  },
  {
   "id": "I061",
   "cat": "الأداء",
   "text": "تفكيك state.json: قراءة/كتابة جزئية لكل نطاق (المال وحده قد يتجاوز مئات KB).",
   "desc": "ملفات منفصلة لكل نطاق (money/tasks/journal)؛ يقلل زمن الإقلاع والكتابة."
  },
  {
   "id": "I062",
   "cat": "الأداء",
   "text": "تأجيل تحميل عناصر Git book (lazy) — الصفحات الـ13 تُبنى كلها في gitState.",
   "desc": "بناء كل صفحة عند فتحها فقط؛ توفير ذاكرة وبدء أسرع."
  },
  {
   "id": "I063",
   "cat": "الأداء",
   "text": "Baseline Profiles للشاشات الثقلية (Home/Money/Git book) — قياس أول إطار <500ms.",
   "desc": "ملف baseline profile يسرّع الترجمة المسبقة للمسارات الأكثر استخداماً."
  },
  {
   "id": "I064",
   "cat": "الأداء",
   "text": "استبدال القوائم غير المحدودة بـpagination (سجل الإشعارات/المعاملات).",
   "desc": "تحميل 50 عنصراً كل مرة مع زر «المزيد»؛ القوائم الطويلة توقف التمرير."
  },
  {
   "id": "I065",
   "cat": "الأداء",
   "text": "ضغط الصور المدخلة (MediaVault) وإنشاء thumbnails بدل فتح الأصول الأصلية.",
   "desc": "صور مصغّرة للمعاينة؛ فتح الأصل فقط عند الطلب."
  },
  {
   "id": "I066",
   "cat": "الأداء",
   "text": "Memoization لحسابات الرصيد اليومية (moneyToday تُحسب في كل إعادة تركيب).",
   "desc": "تخزين النتيجة اليومية وinvalidate عند أي تعديل مالي."
  },
  {
   "id": "I067",
   "cat": "الأداء",
   "text": "نقل تحليل JSON من主线 إلى Dispatchers.IO بشكل موحد (Api.kt يفعلها جزئياً).",
   "desc": "كل تحليل JSON خارج الخيط الرئيسي؛ يمنع التهنيج عند ردود كبيرة."
  },
  {
   "id": "I068",
   "cat": "الأداء",
   "text": "تقليل recomposition: تحويل Store fields إلى StateFlow مجزّأة بدل mutableStateOf عملاقة.",
   "desc": "تدفقات مجزّأة لكل مجال؛ إعادة التركيب تصيب المكوّن المتغير فقط."
  },
  {
   "id": "I069",
   "cat": "الأداء",
   "text": "تفعيل R8 minify + resource shrinking (معطّل حالياً).",
   "desc": "تقليص حجم APK بنسبة ملحوظة مع قواعد ProGuard مختبرة."
  },
  {
   "id": "I070",
   "cat": "الأداء",
   "text": "ProGuard rules + measurement عبر APK Analyzer قبل كل إصدار.",
   "desc": "فحص حجم الحزم ضمن سلسلة الإصدار لمنع التضخم الصامت."
  },
  {
   "id": "I071",
   "cat": "الأداء",
   "text": "Cache محلي لبيانات اللوحة (forum/shop/rewards) مع invalidation ذكي.",
   "desc": "عرض فوري من الكاش ثم تحديث في الخلفية؛ تجربة أسرع على الشبكات الضعيفة."
  },
  {
   "id": "I072",
   "cat": "الأداء",
   "text": "إعادة استخدام الاتصالات (HttpURLConnection جديد لكل طلب — استخدم connection pooling عبر OkHttp).",
   "desc": "اتصالات مُعاد استخدامها تقلل زمن الطلب الأول والثاني."
  },
  {
   "id": "I073",
   "cat": "الأداء",
   "text": "قياس startup time في DevmodeScreen كأداة داخلية دائمة.",
   "desc": "رقم زمن الإقلاع معروض للمطور دائماً؛ يكشف التراجعات مبكراً."
  },
  {
   "id": "I074",
   "cat": "الأداء",
   "text": "WebP تلقائي لكل الصور المستقبلية (بعض الأصول PNG).",
   "desc": "تحويل المصغّرات إلى WebP عند الحفظ؛ توفير مساحة وعرض أسرع."
  },
  {
   "id": "I075",
   "cat": "الأداء",
   "text": "تحميل كسول لخلفيات المذكرات (الصور الكبيرة تُرمّز عند أول اختيار فقط).",
   "desc": "ترميز base64 عند الطلب بدل التحميل المسبق؛ فتح المحرر أسرع."
  },
  {
   "id": "I076",
   "cat": "الأداء",
   "text": "ضغط ملفات الصوت (sfx) بصيغة opus عند توفرها — نفس الأسماء والجودة بحجم أقل.",
   "desc": "إذا كان الحجم حرجاً؛ الحفاظ على الأسماء يعني بلا تغيير كود."
  },
  {
   "id": "I077",
   "cat": "الأداء",
   "text": "استخدام DataStore بدل SharedPreferences للإعدادات الصغيرة.",
   "desc": "قراءة غير محجوبة للإعدادات؛ إقلاع أنعم."
  },
  {
   "id": "I078",
   "cat": "الأداء",
   "text": "تجميع استعلامات Room المستقبلية في جلسة واحدة.",
   "desc": "عند الترحيل إلى Room؛ استعلامات مجمّعة تقلل زمن الوصول."
  },
  {
   "id": "I079",
   "cat": "الأداء",
   "text": "فحص حجم الذاكرة (LeakCanary) في نسخ التطوير.",
   "desc": "كشف التسريبات أثناء التطوير قبل وصولها للإنتاج."
  },
  {
   "id": "I080",
   "cat": "الأداء",
   "text": "تأجيل تهيئة المكتبات الثقيلة (analytics/backup) عند أول استخدام لها.",
   "desc": "بدء أسرع بثوانٍ؛ التهيئة عند الحاجة فقط."
  },
  {
   "id": "I081",
   "cat": "الأداء",
   "text": "ضغط JSON المحفوظ محلياً (gzip) للملفات الكبيرة.",
   "desc": "state.json مضغوط؛ مساحة أقل وقراءة أسرع."
  },
  {
   "id": "I082",
   "cat": "الأداء",
   "text": "استخدام Flow مبرّداً (conflate) لتحديثات العدادات السريعة.",
   "desc": "تحديثات UI مهدأة أثناء العد السريع؛ CPU أقل."
  },
  {
   "id": "I083",
   "cat": "الأداء",
   "text": "حدود صارمة لحجم richBody في المذكرات (تفادي مقالات عملاقة).",
   "desc": "حد أقصى مع تلميح؛ يحافظ على سرعة المحرر."
  },
  {
   "id": "I084",
   "cat": "الأداء",
   "text": "تحويل صور الخلفيات إلى WebP داخل التطبيق بعد أول تحميل.",
   "desc": "ترميز أسرع في المرات التالية؛ ذاكرة أقل."
  },
  {
   "id": "I085",
   "cat": "الأداء",
   "text": "قائمة LazyColumn بمفاتيح ثابتة لكل السجلات (تقليل إعادة البناء).",
   "desc": "مفاتيح مستقرة تمنع إعادة بناء الصفوف عند الحذف."
  },
  {
   "id": "I086",
   "cat": "الأداء",
   "text": "قياس وتفعيل Baseline Profiles للـgitbook على الأجهزة الضعيفة.",
   "desc": "أداء مقبول على الأجهزة الاقتصادية؛ سوق أوسع."
  },
  {
   "id": "I087",
   "cat": "الأداء",
   "text": "إلغاء تحميلات الشبكة الملغاة فعلاً (Coroutine cancellation).",
   "desc": "إلغاء حقيقي عند مغادرة الشاشة؛ بطارية وبيانات أقل."
  },
  {
   "id": "I088",
   "cat": "الأداء",
   "text": "ذاكرة مؤقتة للبحث (search cache) في ToolsTab.",
   "desc": "نتائج فورية للبحث المتكرر؛ تجربة أسلس."
  },
  {
   "id": "I089",
   "cat": "الأداء",
   "text": "ضغط نسخ الحالة المرسلة للخادم (minify JSON).",
   "desc": "حذف الحقول الفارغة قبل الإرسال؛ نقل أقل."
  },
  {
   "id": "I090",
   "cat": "الأداء",
   "text": "استخدام WebP lossy للصور المشاركة آلياً.",
   "desc": "صور مشاركة أخف مع جودة كافية."
  },
  {
   "id": "I091",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد «نور» حقيقي: LLM عبر API مع ذاكرة سياق من مهام/عادات المستخدم (Onboarding يقدّم الشخصية).",
   "desc": "ربط الشخصية المقدَّمة حالياً بمحرك حوار حقيقي مع خصوصية: ملخص سياق فقط لا بيانات خام."
  },
  {
   "id": "I092",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح تلقائي لأولويات المهام بناءً على وقت الإنجاز التاريخي.",
   "desc": "من ينجز المهام الثقيلة صباحاً؟ اقتراح ترتيب يطابق إيقاع المستخدم."
  },
  {
   "id": "I093",
   "cat": "الذكاء الاصطناعي",
   "text": "تلخيص يومي تلقائي من المذكرات (يحتاج خصوصية: معالجة على الجهاز أولاً).",
   "desc": "سطر خلاصة لكل يوم من مذكراته؛ معالجة محلية اختيارية قبل أي إرسال."
  },
  {
   "id": "I094",
   "cat": "الذكاء الاصطناعي",
   "text": "تصنيف تلقائي للمعاملات المالية من النص (WalletTxParser قاعدة جيدة).",
   "desc": "توسيع المحلل ليقترح فئة (طعام/مواصلات) من الكلمات المفتاحية."
  },
  {
   "id": "I095",
   "cat": "الذكاء الاصطناعي",
   "text": "كشف الشذوذ في الإنفاق («إنفاقك اليوم أعلى 30% من متوسطك»).",
   "desc": "تنبيه لطيف عند انحراف الإنفاق؛ إحصاء بسيط بلا نماذج معقدة."
  },
  {
   "id": "I096",
   "cat": "الذكاء الاصطناعي",
   "text": "توليد خطط تعلّم مخصّصة (LearnScreen + LearningPrompt قابلان للربط بـLLM).",
   "desc": "توليد خطة أسبوعية من الهدف والمدة المتاحة؛ الواجهة موجودة."
  },
  {
   "id": "I097",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد إعدادات: «أريد النوم مبكراً» → يقترح تعديل التنبيهات تلقائياً.",
   "desc": "تحويل نيّة المستخدم إلى تغييرات إعدادات مقترحة بضغطة موافقة."
  },
  {
   "id": "I098",
   "cat": "الذكاء الاصطناعي",
   "text": "توليد تمارين مخصّصة حسب التجهيز المتاح (WorkoutPlans).",
   "desc": "وصف التجهيز → خطة تمرين مناسبة؛ مكتبة التمارين جاهزة للربط."
  },
  {
   "id": "I099",
   "cat": "الذكاء الاصطناعي",
   "text": "إجابات على أسئلة الكتاب من محتوى المستخدم (RAG على المذكرات/الكتب).",
   "desc": "استرجاع مقاطع ذات صلة من محتوى المستخدم نفسه ثم الإجابة باقتباس."
  },
  {
   "id": "I100",
   "cat": "الذكاء الاصطناعي",
   "text": "تنبؤ أسبوعي بالإنجاز («احتمال إكمال خطتك 62%») لتعديل الأهداف.",
   "desc": "نسبة ثقة بسيطة من تاريخ الإنجاز؛ تحفّز وتعديل الأهداف واقعياً."
  },
  {
   "id": "I101",
   "cat": "الذكاء الاصطناعي",
   "text": "صياغة تلقائية لرسائل المنتدى/الديون المهذبة.",
   "desc": "اقتراح صياغة مهذبة بزر واحد؛ يوفر الوقت ويرفع جودة التواصل."
  },
  {
   "id": "I102",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد اختبار ذاتي: يقترح اختبارات يدوية جديدة بناءً على آخر تغييرات الكود.",
   "desc": "من git diff إلى قائمة اختبارات مقترحة في DevmodeScreen."
  },
  {
   "id": "I103",
   "cat": "الذكاء الاصطناعي",
   "text": "ترجمة فورية للمذكرات ثنائية اللغة.",
   "desc": "زر ترجمة داخل المحرر مع حفظ النصين معاً."
  },
  {
   "id": "I104",
   "cat": "الذكاء الاصطناعي",
   "text": "«ذكاء البطارية»: جدولة المهام الثقيلة/التحديثات في أوقات الشحن.",
   "desc": "تأجيل المزامنة/التحديثات حتى الشحن أو Wi-Fi؛ بطارية أطول."
  },
  {
   "id": "I105",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح تلقائي لأسماء المذكرات من محتواها.",
   "desc": "عنوان مقترح من أول سطر؛ يوفر الكتابة ويحسّن البحث."
  },
  {
   "id": "I106",
   "cat": "الذكاء الاصطناعي",
   "text": "ملخص أسبوعي ذكي يجمع المال والعادات والنوم في فقرات.",
   "desc": "تقرير أسبوعي مكتوب آلياً يُرسل كإشعار أو يُحفظ في المذكرات."
  },
  {
   "id": "I107",
   "cat": "الذكاء الاصطناعي",
   "text": "كشف لغة العدوان في رسائل المنتدى مع اقتراح تلطيف.",
   "desc": "تنبيه لطيف للكاتب قبل النشر؛ مجتمع أصح."
  },
  {
   "id": "I108",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح تصنيف أولي للمهمة (عمل/منزل/صحة) عند الإنشاء.",
   "desc": "تصنيف تلقائي يوفر الحقول اليدوية."
  },
  {
   "id": "I109",
   "cat": "الذكاء الاصطناعي",
   "text": "محرك «ذكريات»: إعادة عرض ذكرى مذكرة قبل سنة.",
   "desc": "إشعار أسبوعي بذكرى قديمة؛ قيمة عاطفية عالية."
  },
  {
   "id": "I110",
   "cat": "الذكاء الاصطناعي",
   "text": "تنبؤ تكلفة الشهر المتبقية من إيقاع الإنفاق.",
   "desc": "رقم تقديري: «باقي الشهر نحو 420 ريال»؛ تخطيط أوضح."
  },
  {
   "id": "I111",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح أوقات تمارين مناسبة من نمط النشاط.",
   "desc": "موعد تمرين مقترح حين تكون طاقتك الأعلى تاريخياً."
  },
  {
   "id": "I112",
   "cat": "الذكاء الاصطناعي",
   "text": "تلخيص نقاشات المنتدى في نقاط للعضو الجديد.",
   "desc": "خلاصة موضوع طويلة في 3 نقاط؛ توفير قراءة."
  },
  {
   "id": "I113",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد قواعد اللغة العربية للمذكرات (تدقيق بسيط).",
   "desc": "تصحيح إملائي خفيف أثناء الكتابة؛ مظهر احترافي."
  },
  {
   "id": "I114",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح عادات جديدة مرتبطة بعاداتك الحالية.",
   "desc": "«من يشرب ماء كثيراً ينام أفضل — جرّب تتبع النوم»؛ نمو عضوي."
  },
  {
   "id": "I115",
   "cat": "الذكاء الاصطناعي",
   "text": "كشف التناقضات في بيانات المستخدم (هدف ماء 10 لكن متوسط 3).",
   "desc": "سؤال تصحيحي لطيف؛ بيانات أنظف."
  },
  {
   "id": "I116",
   "cat": "الذكاء الاصطناعي",
   "text": "توليد اقتباس تحفيزي يومي مخصص حسب هدفك.",
   "desc": "سطر تحفيز يومي مرتبط بهدفك الفعلي لا عبارات عامة."
  },
  {
   "id": "I117",
   "cat": "الذكاء الاصطناعي",
   "text": "مساعد استيراد: قراءة لقطة شاشة لإشعار بنك واستخراج المبلغ.",
   "desc": "OCR على لقطة الإشعار مباشرة؛ يعالج الحالات التي يفشل فيها الالتقاط."
  },
  {
   "id": "I118",
   "cat": "الذكاء الاصطناعي",
   "text": "تصنيف تلقائي للإشعارات الملتقطة (مالي/ترويجي/شخصي).",
   "desc": "تنظيم سجل الإشعارات تلقائياً؛ بحث أسرع."
  },
  {
   "id": "I119",
   "cat": "الذكاء الاصطناعي",
   "text": "توقع اكتمال خطة التعلم بناءً على وتيرة الأسبوع.",
   "desc": "«ستنهي الدورة في 3 أسابيع بهذا الإيقاع»؛ إدارة توقعات."
  },
  {
   "id": "I120",
   "cat": "الذكاء الاصطناعي",
   "text": "اقتراح مهام مكررة ذكية من سلوك الإنجاز المتكرر.",
   "desc": "«تنتهي شراء البقالة كل جمعة — أنشئ مهمة متكررة؟»."
  },
  {
   "id": "I121",
   "cat": "الأتمتة",
   "text": "أتمتة الإصدارات: سكربت واحد يرفع versionName + يولّد panel data + zip + وسم (حلّت مشكلة 3 فشلات).",
   "desc": "سكربت release.sh ينفّذ الخطوات الثماني الموثّقة في CHANGELOG؛ يمنع خطوات النشر المنسية."
  },
  {
   "id": "I122",
   "cat": "الأتمتة",
   "text": "GitHub Action لاختبار Lighthouse على لوحة التحكم مع كل PR.",
   "desc": "درجة أداء/جودة لكل PR للموقع واللوحة؛ تراجع مبكر عن التدهور."
  },
  {
   "id": "I123",
   "cat": "الأتمتة",
   "text": "مزامنة ليلية تلقائية (WorkManager) مع تقرير صباحي بالفشل/النجاح.",
   "desc": "مزامنة أثناء الشحن الليلي + سطر حالة في إشعار الصباح."
  },
  {
   "id": "I124",
   "cat": "الأتمتة",
   "text": "قواعد أتمتة المهام: «المهمة المتأخرة 3 أيام تُرفع أولويتها تلقائياً».",
   "desc": "محرك قواعد صغير داخل التطبيق يعمل على حالة المهام كل ليلة."
  },
  {
   "id": "I125",
   "cat": "الأتمتة",
   "text": "تنظيف تلقائي للإشعارات القديمة (cleanup موجود جزئياً — يُفعَّل افتراضياً).",
   "desc": "تفعيل التنظيف الجاهز افتراضياً مع الاحتفاظ بالمفضلة."
  },
  {
   "id": "I126",
   "cat": "الأتمتة",
   "text": "تصدير بيانات أسبوعي تلقائي إلى مجلد المستخدم (SAF).",
   "desc": "نسخة JSON أسبوعية في مجلد يختاره المستخدم؛ أمان نفسي دون جهد."
  },
  {
   "id": "I127",
   "cat": "الأتمتة",
   "text": "إغلاق تلقائي للمهام المتكررة المنجزة عند منتصف الليل.",
   "desc": "توليد نسخة جديدة نظيفة كل يوم بدل تراكم المكتمل."
  },
  {
   "id": "I128",
   "cat": "الأتمتة",
   "text": "جدولة نسخ احتياطي من الخادم (cron على الاستضافة) مع إشعار بالنتيجة.",
   "desc": "cron يومي ينسخ قاعدة البيانات ويرسل نتيجة نجاح/فشل."
  },
  {
   "id": "I129",
   "cat": "الأتمتة",
   "text": "توليد تقرير CI أسبوعي يُرسل للبريد (نجاح/فشل/زمن البناء).",
   "desc": "ملخص أسبوعي لأداء سلسلة البناء؛ ظهور الاتجاهات مبكراً."
  },
  {
   "id": "I130",
   "cat": "الأتمتة",
   "text": "أتمتة الرد على استفسارات المنتدى الشائعة (مقترحات جاهزة للمشرف).",
   "desc": "اقتراح رد من الأسئلة السابقة؛ يسرّع دعم المجتمع."
  },
  {
   "id": "I131",
   "cat": "الأتمتة",
   "text": "تحديث تلقائي لأسعار العملات (money متعدد العملات يحتاج أسعاراً — API مجاني).",
   "desc": "سعر صرف يومي لتحويل الأرصدة بين العملات تلقائياً."
  },
  {
   "id": "I132",
   "cat": "الأتمتة",
   "text": "تفعيل/تعطيل الإشعارات حسب وضع التركيز في النظام (Do Not Disturb access).",
   "desc": "احترام وضع التركيز: كتم كل إشعارات التطبيق تلقائياً معه."
  },
  {
   "id": "I133",
   "cat": "الأتمتة",
   "text": "روبوت استيراد من تطبيقات أخرى (CSV من تطبيقات المهام الشهيرة).",
   "desc": "معالج استيراد CSV بأنماط شائعة؛ يقلل حاجز الترحيل."
  },
  {
   "id": "I134",
   "cat": "الأتمتة",
   "text": "إغلاق حلقة التذاكر: كل فشل مزامنة يفتح بطاقة تشخيص تلقائياً.",
   "desc": "فشل مزامنة → بطاقة تشخيص جاهزة تُرسل للدعم مباشرة."
  },
  {
   "id": "I135",
   "cat": "الأتمتة",
   "text": "مؤقّت «وضع النوم» التلقائي: يبدأ الاستشعار حسب موعد النوم المعتاد.",
   "desc": "تعلم موعد النوم من التاريخ واقتراح بدء وضع النوم تلقائياً."
  },
  {
   "id": "I136",
   "cat": "الأتمتة",
   "text": "تذكير تلقائي بشرب الماء عند انقطاع طويل (العداد موجود).",
   "desc": "إشعار لطيف بعد ساعتين بلا تسجيل ماء؛ حسب نمط المستخدم."
  },
  {
   "id": "I137",
   "cat": "الأتمتة",
   "text": "إعادة جدولة تلقائية للمهام الفائتة إلى أول وقت فراغ.",
   "desc": "نقل الفائت ذكياً بدل تراكمه في الأحمر."
  },
  {
   "id": "I138",
   "cat": "الأتمتة",
   "text": "وضع الصمت التلقائي أثناء اجتماعات التقويم.",
   "desc": "كتم تلقائي مرتبط بمواعيد التقويم المدمجة."
  },
  {
   "id": "I139",
   "cat": "الأتمتة",
   "text": "نسخ احتياطي تلقائي قبل كل تحديث إصدار.",
   "desc": "أمان إضافي في لحظة الخطر الأعلى (الترقية)."
  },
  {
   "id": "I140",
   "cat": "الأتمتة",
   "text": "تذكير تلقائي بمراجعة الاشتراكات الشهرية المتكررة.",
   "desc": "مراجعة المصروفات المتكررة شهرياً؛ توفير صامت."
  },
  {
   "id": "I141",
   "cat": "الأتمتة",
   "text": "إغلاق تلقائي للنافذة المنبثقة بعد قراءتها (اختياري).",
   "desc": "تنظيف مسار القراءة اليومي؛ أقل نقرات."
  },
  {
   "id": "I142",
   "cat": "الأتمتة",
   "text": "زامن تلقائي لحالة المهام مع ودجت بعد كل تغيير.",
   "desc": "الودجت يعكس الحالة دائماً دون تحديث يدوي."
  },
  {
   "id": "I143",
   "cat": "الأتمتة",
   "text": "تصدير تلقائي للشهادات/التقارير عند نهاية كل شهر.",
   "desc": "ملف PDF شهري جاهز في مجلد المستخدم."
  },
  {
   "id": "I144",
   "cat": "الأتمتة",
   "text": "تذكير تلقائي بتجديد الترخيص قبل انتهائه بـ7 أيام.",
   "desc": "تنبيه مبكر يمنع انقطاع الخدمة."
  },
  {
   "id": "I145",
   "cat": "الأتمتة",
   "text": "مهام آلية عند شروط البطارية (تحت 20%: كتم المزامنة).",
   "desc": "حفظ الطاقة تلقائياً في الحرجة."
  },
  {
   "id": "I146",
   "cat": "الأتمتة",
   "text": "إنشاء نسخة احتياطية عند أول تشغيل بعد الترقية.",
   "desc": "نقطة استرجاع فورية بعد التحديث."
  },
  {
   "id": "I147",
   "cat": "الأتمتة",
   "text": "تشغيل التنظيف العميق (Cleaner) أسبوعياً في الخلفية.",
   "desc": "صيانة دورية تلقائية؛ الجهاز يبقى نظيفاً."
  },
  {
   "id": "I148",
   "cat": "الأتمتة",
   "text": "تذكير تلقائي بالصدقة الأسبوعية (مبلغ محسوب من الدخل).",
   "desc": "اقتراح مبلغ صدقة أسبوعي من متوسط الدخل."
  },
  {
   "id": "I149",
   "cat": "الأتمتة",
   "text": "إيقاف الإنذارات المكررة الفاشلة بعد 3 محاولات.",
   "desc": "منع استهلاك البطارية على إنذار لا يُسمع."
  },
  {
   "id": "I150",
   "cat": "الأتمتة",
   "text": "تبديل الثيم تلقائياً حسب الوقت (فاتح نهاراً/داكن ليلاً).",
   "desc": "جدولة ثيم يومية؛ راحة بصرية تلقائية."
  },
  {
   "id": "I151",
   "cat": "الأمان والخصوصية",
   "text": "تشفير state.json كامل (VaultCrypto أثبت النمط — وسّعه لكل البيانات).",
   "desc": "نفس تشفير الخزنة AES-GCM لكل بيانات التطبيق؛ مفتاح في AndroidKeyStore."
  },
  {
   "id": "I152",
   "cat": "الأمان والخصوصية",
   "text": "قفل بالبصمة للخزنة موجود — أضفه للمذكرات/المال اختيارياً.",
   "desc": "مفتاح قفل لكل قسم حسّاس؛ البنية (AppLockGate) موجودة."
  },
  {
   "id": "I153",
   "cat": "الأمان والخصوصية",
   "text": "مصادقة ثنائية حقيقية للحساب (TOTP مبني في core/security/Totp — فعّله للخادم).",
   "desc": "الكود موجود في التطبيق؛ يلزم تفعيله في auth.php فقط."
  },
  {
   "id": "I154",
   "cat": "الأمان والخصوصية",
   "text": "إخفاء المبالغ في الشاشة الرئيسية (privacy mode) — سريع للنظرة العامة.",
   "desc": "زر عين يخفي الأرقام خلف رموز؛ خصوصية في الأماكن العامة."
  },
  {
   "id": "I155",
   "cat": "الأمان والخصوصية",
   "text": "مراجعة أذونات دورية داخل التطبيق (شاشة تعرض ما مُنح ولماذا).",
   "desc": "جدول صلاحيات مع سبب كل منها ورابط الإعدادات؛ ثقة وشفافية."
  },
  {
   "id": "I156",
   "cat": "الأمان والخصوصية",
   "text": "عزل بيانات الحسابات المتعددة تشفيراً (الآن ملفات منفصلة بلا تشفير).",
   "desc": "تشفير كل مجلد حساب بمفتاح مشتق من الرمز؛ لا قراءة بين الحسابات."
  },
  {
   "id": "I157",
   "cat": "الأمان والخصوصية",
   "text": "إشعار عند تسجيل دخول من جهاز جديد (DevicesScreen يملك البيانات).",
   "desc": "تنبيه فوري عند deviceUid جديد؛ كشف اختراق مبكر."
  },
  {
   "id": "I158",
   "cat": "الأمان والخصوصية",
   "text": "سجل جلسات نشطة مع إمكانية الإنهاء عن بعد.",
   "desc": "قائمة الأجهزة النشطة + زر إنهاء؛ موجود جزئياً في devices.php."
  },
  {
   "id": "I159",
   "cat": "الأمان والخصوصية",
   "text": "Auto-lock تلقائي بعد خلفية X دقائق (AppLockGate موجود — أضف مؤقّت إعدادي).",
   "desc": "إعداد مدة قفل تلقائي (1/5/15 دقيقة)؛ تطبيق فوري عند العودة."
  },
  {
   "id": "I160",
   "cat": "الأمان والخصوصية",
   "text": "منع لقطات الشاشة للخزنة (FLAG_SECURE).",
   "desc": "سطر واحد يمنع لقطات الشاشة في الشاشات الحساسة."
  },
  {
   "id": "I161",
   "cat": "الأمان والخصوصية",
   "text": "تدوير رموز API تلقائياً (appToken/deviceUid).",
   "desc": "تجديد دوري للرموز مع إشعار قبل الانتهاء؛ تقليل نافذة سوء الاستخدام."
  },
  {
   "id": "I162",
   "cat": "الأمان والخصوصية",
   "text": "سياسة احتفاظ بالبيانات: حذف تلقائي للمذكرات القديمة (> سنة) اختيارياً.",
   "desc": "إعداد احتفاظ اختياري؛ من يريد أرشفة خفيفة تلقائياً."
  },
  {
   "id": "I163",
   "cat": "الأمان والخصوصية",
   "text": "فحص SSL pinning لنطاق الخادم (منع MITM على الشبكات العامة).",
   "desc": "تثبيت بصمة شهادة الخادم في الاتصالات؛ حماية على Wi-Fi العام."
  },
  {
   "id": "I164",
   "cat": "الأمان والخصوصية",
   "text": "«وضع الضيف» مؤقت يخفي البيانات الحساسة دون تسجيل خروج.",
   "desc": "زر يُظهر نسخة مخفية البيانات لحظة إعارة الهاتف."
  },
  {
   "id": "I165",
   "cat": "الأمان والخصوصية",
   "text": "تقرير خصوصية داخل التطبيق يشرح كل إذن بلغة بسيطة (RightsScreen قابل للتوسعة).",
   "desc": "توسعة شاشة الحقوق لتعرض كل إذن فعلي مطلوب ولماذا."
  },
  {
   "id": "I166",
   "cat": "الأمان والخصوصية",
   "text": "أمان النسخ الاحتياطية: تشفير Zip + كلمة مرور (BackupManager).",
   "desc": "كل نسخة احتياطية مشفّرة؛ لا نسخ خام على التخزين."
  },
  {
   "id": "I167",
   "cat": "الأمان والخصوصية",
   "text": "تشفير المرفقات المحلية (صور/تسجيلات المذكرات).",
   "desc": "الملفات المرفقة مشفّرة كالمحتوى؛ لا ثغرة جانبية."
  },
  {
   "id": "I168",
   "cat": "الأمان والخصوصية",
   "text": "إخفاء إشعارات المحتوى الحساس على شاشة القفل.",
   "desc": "معاينة إشعار محايدة للمبالغ والمذكرات."
  },
  {
   "id": "I169",
   "cat": "الأمان والخصوصية",
   "text": "كلمة مرور منفصلة للخزنة عن حساب الدخول.",
   "desc": "عزل أقوى؛ اختراق حساب لا يعني قراءة الخزنة."
  },
  {
   "id": "I170",
   "cat": "الأمان والخصوصية",
   "text": "سجل تدقيق للدخول (آخر 20 دخولة بالجهاز/المدينة).",
   "desc": "شفافية كاملة لنشاط الحساب."
  },
  {
   "id": "I171",
   "cat": "الأمان والخصوصية",
   "text": "قفل بيومتري لتفعيل النسخ الاحتياطي.",
   "desc": "خطوة تأكيد قبل أي نقل للبيانات."
  },
  {
   "id": "I172",
   "cat": "الأمان والخصوصية",
   "text": "وضع قراءة آمن للمذكرات عند العرض العلني (تمويه اختياري).",
   "desc": "تمويه سطور محددة أثناء العرض العلني."
  },
  {
   "id": "I173",
   "cat": "الأمان والخصوصية",
   "text": "تحذير من شبكات Wi-Fi غير الموثوقة قبل المزامنة.",
   "desc": "تنبيه اختياري على الشبكات المفتوحة."
  },
  {
   "id": "I174",
   "cat": "الأمان والخصوصية",
   "text": "حماية قوة غاشمة على قفل التطبيق (تأخير تصاعدي).",
   "desc": "بعد 5 محاولات؛ تأخير متزايد يوقف التخمين."
  },
  {
   "id": "I175",
   "cat": "الأمان والخصوصية",
   "text": "مسح آلي للبيانات بعد محاولات فاشلة كثيرة (اختياري).",
   "desc": "حماية قصوى للحساسين؛ اختيار صريح للمستخدم."
  },
  {
   "id": "I176",
   "cat": "الأمان والخصوصية",
   "text": "فصل صلاحيات الحساب عن صلاحيات اللوحة (roles أدق).",
   "desc": "صلاحيات دقيقة للمشرفين والمطورين في لوحة الأم."
  },
  {
   "id": "I177",
   "cat": "الأمان والخصوصية",
   "text": "إعادة تشفير البيانات عند تغيير رمز القفل.",
   "desc": "عملية إعادة تشفير آمنة وشفافة للمستخدم."
  },
  {
   "id": "I178",
   "cat": "الأمان والخصوصية",
   "text": "توقيع محلي للنسخ الاحتياطية (كشف العبث).",
   "desc": "بصمة توقيع تكشف أي تعديل على النسخة."
  },
  {
   "id": "I179",
   "cat": "الأمان والخصوصية",
   "text": "وضع تصفح محدود لحسابات الأطفال (لوحة أمان أسرية).",
   "desc": "ملف طفل بإعدادات مخففة ومحفوظة."
  },
  {
   "id": "I180",
   "cat": "الأمان والخصوصية",
   "text": "إشعار انتهاء صلاحية الجلسات مع تجديد سلس.",
   "desc": "لا انقطاع مفاجئ؛ تجديد تلقائي آمن."
  },
  {
   "id": "I181",
   "cat": "المزامنة والخادم",
   "text": "Offline-first حقيقي: طابور عمليات (outbox) مع إعادة المحاولة عند العودة — sync.php ينتظر ذلك.",
   "desc": "كل تعديل يُسجَّل في طابور ثم يُرسل؛ لا فشل مزامنة بسبب انقطاع لحظي."
  },
  {
   "id": "I182",
   "cat": "المزامنة والخادم",
   "text": "حل تعارضات مزامنة واضح (last-write-wins اليوم مخفي — اعرض التعارض للمستخدم).",
   "desc": "حفظ النسختين وعرض شاشة اختيار عند التعارض؛ لا فقدان صامت للبيانات."
  },
  {
   "id": "I183",
   "cat": "المزامنة والخادم",
   "text": "ضغط payload المزامنة (gzip) — بعض الحمولات نصوص طويلة.",
   "desc": "ضغط الطلبات الكبيرة؛ توفير نقل وسرعة على الشبكات الضعيفة."
  },
  {
   "id": "I184",
   "cat": "المزامنة والخادم",
   "text": "WebSocket/SSE للتحديثات الفورية (المنتدى/ال raids).",
   "desc": "تحديث مباشر بدل الاستعلام الدوري؛ تجربة جماعية حية."
  },
  {
   "id": "I185",
   "cat": "المزامنة والخادم",
   "text": "شريط حالة اتصال دائم (متصل/آخر مزامنة/فشل) في شاشة الحساب.",
   "desc": "حالة المزامنة مرئية دائماً؛ قلق أقل وتشخيص أسرع."
  },
  {
   "id": "I186",
   "cat": "المزامنة والخادم",
   "text": "بوابة /api/v1 موحّدة (gateway موجود جزئياً) — ألغِ التفرعات if (gateway) المتناثرة في Api.kt.",
   "desc": "مسار API واحد لكل النهايات؛ صيانة أوضح وتوافق أسهل."
  },
  {
   "id": "I187",
   "cat": "المزامنة والخادم",
   "text": "إعادة كتابة auth.php مع rate-limiting أقوى (login_throttle جديد — وسّعه لكل endpoints).",
   "desc": "حماية موحّدة لكل نقاط الدخول؛ منع القوة الغاشمة."
  },
  {
   "id": "I188",
   "cat": "المزامنة والخادم",
   "text": "دعم المرفقات في المنتدى (صور مضغوطة).",
   "desc": "رفع صورة مضغوطة مع كل موضوع؛ تفاعل أعلى."
  },
  {
   "id": "I189",
   "cat": "المزامنة والخادم",
   "text": "نسخ احتياطي سحابي اختياري (Supabase/WebDAV) لمن لا يملك خادم Y-Dimensions.",
   "desc": "خيار نسخ احتياطي لمستخدمي النسخة المستقلة؛ يرفع الثقة."
  },
  {
   "id": "I190",
   "cat": "المزامنة والخادم",
   "text": "تقرير صحة الخادم من التطبيق (DiagnosticsScreen → diagnostics.php).",
   "desc": "زر «فحص الخادم» يعرض حالة كل نقطة نهاية؛ تشخيص ذاتي."
  },
  {
   "id": "I191",
   "cat": "المزامنة والخادم",
   "text": "دعم عدة بيئات (staging/production) في config/environments.json مع تبديل سهل.",
   "desc": "تبديل بيئة من داخل التطبيق للمطورين؛ يسرّع الاختبار."
  },
  {
   "id": "I192",
   "cat": "المزامنة والخادم",
   "text": "إشعارات push حقيقية (FCM أو ntfy self-hosted) بدل الاستعلام الدوري.",
   "desc": "وصول فوري للإشعارات المهمة مع استهلاك بطارية أقل."
  },
  {
   "id": "I193",
   "cat": "المزامنة والخادم",
   "text": "API عام موثّق (OpenAPI) للوحة الأم — PanelApiPage يوثّقه يدوياً اليوم.",
   "desc": "ملف OpenAPI مولّد من الكود؛ توثيق حي لا يتقادم."
  },
  {
   "id": "I194",
   "cat": "المزامنة والخادم",
   "text": "اختبار حمل بسيط للـsync (k6) ضمن CI الشهري.",
   "desc": "سيناريو حمل صغير يكشف اختناقات القاعدة قبل المستخدمون."
  },
  {
   "id": "I195",
   "cat": "المزامنة والخادم",
   "text": "مزامنة إعدادات الثيمات عبر الحساب (الثيم يعود على جهاز جديد).",
   "desc": "حفظ themeKey في state المتزامن؛ تجربة موحّدة بين الأجهزة."
  },
  {
   "id": "I196",
   "cat": "المزامنة والخادم",
   "text": "إشعارات موثّقة بالتوقيع (HMAC) لمنع تزوير طلبات اللوحة.",
   "desc": "توقيع الطلبات الحساسة بين التطبيق والخادم؛ طبقة حماية إضافية."
  },
  {
   "id": "I197",
   "cat": "المزامنة والخادم",
   "text": "ضغط الصور المرفوعة للمنتدى على الخادم.",
   "desc": "خادم يضغط الصور تلقائياً؛ مساحة وعرض أسرع."
  },
  {
   "id": "I198",
   "cat": "المزامنة والخادم",
   "text": "دعم مزامنة انتقائية (نطاقات محددة فقط).",
   "desc": "مزامنة المال فقط مثلاً؛ مرونة وخصوصية."
  },
  {
   "id": "I199",
   "cat": "المزامنة والخادم",
   "text": "سجل نسخ احتياطية للخادم مع استرجاع بأحد الأيام.",
   "desc": "نقاط استرجاع يومية على الخادم."
  },
  {
   "id": "I200",
   "cat": "المزامنة والخادم",
   "text": "مراقبة Uptime للخادم مع إشعار عند الانقطاع.",
   "desc": "تنبيه سريع عند تعطل الخادم؛ معالجة أسرع."
  },
  {
   "id": "I201",
   "cat": "المزامنة والخادم",
   "text": "تشفير قفل نهائي للبيانات على الخادم (zero-knowledge اختياري).",
   "desc": "الخادم يخزن مشفّراً لا يقرؤه؛ خصوصية قصوى."
  },
  {
   "id": "I202",
   "cat": "المزامنة والخادم",
   "text": "توحيد أسلوب الأخطاء في كل نقاط PHP (تنسيق واحد).",
   "desc": "ردود خطأ موحدة تسهّل معالجتها في التطبيق."
  },
  {
   "id": "I203",
   "cat": "المزامنة والخادم",
   "text": "دعم الحزم الكبيرة (chunked upload) للنسخ الاحتياطية.",
   "desc": "رفع الملفات الكبيرة على دفعات؛ لا فشل بسبب الحد."
  },
  {
   "id": "I204",
   "cat": "المزامنة والخادم",
   "text": "دعم WebDAV كهدف مزامنة اختياري.",
   "desc": "خادم المستخدم نفسه كهدف مزامنة؛ استقلالية كاملة."
  },
  {
   "id": "I205",
   "cat": "المزامنة والخادم",
   "text": "API لمزامنة الأجهزة المتعددة بلحظة واحدة.",
   "desc": "تعديل على جهاز يظهر على الآخر فوراً عبر SSE."
  },
  {
   "id": "I206",
   "cat": "المزامنة والخادم",
   "text": "اختبارات تكامل شهرية لكل نقاط النهاية في CI.",
   "desc": "فحص آلي دوري لكامل API؛ كشف التراجع مبكراً."
  },
  {
   "id": "I207",
   "cat": "المزامنة والخادم",
   "text": "نسخ احتياطي متدرج (incremental) بدل النسخة الكاملة.",
   "desc": "نسخ أصغر وأسرع؛ تكلفة تخزين أقل."
  },
  {
   "id": "I208",
   "cat": "المزامنة والخادم",
   "text": "دعم مفاتيح API متعددة لكل حساب (أجهزة/تطبيقات).",
   "desc": "مفتاح لكل جهاز؛ سحب مفتاح لا يقطع البقية."
  },
  {
   "id": "I209",
   "cat": "المزامنة والخادم",
   "text": "سجل تغييرات موحد على الخادم لكل الجداول الحساسة.",
   "desc": "من غيّر ماذا ومتى على مستوى الخادم."
  },
  {
   "id": "I210",
   "cat": "المزامنة والخادم",
   "text": "بوابة صحة مفتوحة (health endpoint) للمراقبة العامة.",
   "desc": "نقطة status بسيطة لأدوات المراقبة المجانية."
  },
  {
   "id": "I211",
   "cat": "بنية الكود والجودة",
   "text": "تفكيك Store.kt (2,668 سطراً) إلى TasksRepo/MoneyRepo/HabitsRepo + use-cases قابلة للاختبار.",
   "desc": "تقسيم الكائن العملاق؛ اختبارات وحدة حقيقية لكل مجال."
  },
  {
   "id": "I212",
   "cat": "بنية الكود والجودة",
   "text": "إدخال حقن التبعيات (Hilt أو manual DI) لفصل Api/Store عن Composables.",
   "desc": "مكوّنات قابلة للاختبار والمحاكاة؛ بنية اختبارات نظيفة."
  },
  {
   "id": "I213",
   "cat": "بنية الكود والجودة",
   "text": "استبدال HttpURLConnection بـOkHttp/Retrofit + Moshi (أو kotlinx.serialization).",
   "desc": "طبقات شبكة حديثة مع logging وinterceptors؛ كود أقل وأخطاء أقل."
  },
  {
   "id": "I214",
   "cat": "بنية الكود والجودة",
   "text": "توحيد معالجة الأخطاء: Result<T> sealed class بدل exceptions المتفرقة.",
   "desc": "مسار خطأ موحد في كل API؛ رسائل مفهومة للمستخدم."
  },
  {
   "id": "I215",
   "cat": "بنية الكود والجودة",
   "text": "رفع التغطية: اختبارات MoneyMath/Store أولًا (خط النار المالي).",
   "desc": "المنطق المالي أخطر ما يمكن؛ اختبارات تحميه من التراجع."
  },
  {
   "id": "I216",
   "cat": "بنية الكود والجودة",
   "text": "Detekt + ktlint في CI (الشيفرة 38k سطراً بلا فاحص أسلوب).",
   "desc": "فحص أسلوب آلي يمنع تراكم الديون التقنية."
  },
  {
   "id": "I217",
   "cat": "بنية الكود والجودة",
   "text": "توثيق KDoc للواجهات العامة (الأسماء وحدها لا تكفي بعد 6 أشهر).",
   "desc": "KDoc لكل دوال public في core؛ ذاكرة خارجية للمشروع."
  },
  {
   "id": "I218",
   "cat": "بنية الكود والجودة",
   "text": "حذف الكود الميت: SnapshotBackend legacy، المسارات غير المستعملة، الـimports الميتة (git history يظهر جولات حذف سابقة).",
   "desc": "تنظيف دوري موثّق؛ حجم أقل ووضوح أكثر."
  },
  {
   "id": "I219",
   "cat": "بنية الكود والجودة",
   "text": "فصل module للميزات (feature:gitbook كـandroid library مستقل).",
   "desc": "وحدات بناء منفصلة تسرّع البناء وتحدّ التبعيات."
  },
  {
   "id": "I220",
   "cat": "بنية الكود والجودة",
   "text": "مخطط قاعدة بيانات للمستقبل: Room للبيانات العلائقية (المهام/المعاملات) بدل JSON.",
   "desc": "ترحيل تدريجي إلى Room؛ استعلامات أسرع وثباتية أعلى."
  },
  {
   "id": "I221",
   "cat": "بنية الكود والجودة",
   "text": "استخدام kotlinx-datetime بدل java.time المتداخل يدوياً في Store.",
   "desc": "وقت واحد موحد عبر الطبقات؛ أخطاء توقيت أقل."
  },
  {
   "id": "I222",
   "cat": "بنية الكود والجودة",
   "text": "واجهات Repository قابلة للمحاكاة لاختبارات التكامل (لا اختبارات UI حقيقية اليوم).",
   "desc": "طبقة محاكاة تسمح اختبارات تدفّق كاملة بلا جهاز."
  },
  {
   "id": "I223",
   "cat": "بنية الكود والجودة",
   "text": "سياسات إصدارات semantic + changelog generated من Conventional Commits.",
   "desc": "سجل تغييرات مولّد تلقائياً؛ مستخدمون يفهمون كل إصدار."
  },
  {
   "id": "I224",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات screenshot (Paparazzi) لحماية نظام V3 من الانهيار البصري.",
   "desc": "قفل بصري على الشاشات الرئيسية؛ أي تغيير ملوّن يُكتشف فوراً."
  },
  {
   "id": "I225",
   "cat": "بنية الكود والجودة",
   "text": "عقد API موحد بين التطبيق والخادم (JSON Schema tests في الطرفين).",
   "desc": "اختبارات تطابق العقد في CI؛ تعارضات التكامل تُكشف قبل الدمج."
  },
  {
   "id": "I226",
   "cat": "بنية الكود والجودة",
   "text": "مراجعة أداء دورية (Macrobenchmark) ضمن دورة الإصدار.",
   "desc": "قياسات أداء آلية كل إصدار؛ منع التراجع الصامت."
  },
  {
   "id": "I227",
   "cat": "بنية الكود والجودة",
   "text": "توثيق بنية المشروع (ARCHITECTURE.md) مع رسوم تبعيات.",
   "desc": "خريطة معمارية محدّثة؛ انضمام/صيانة أسرع."
  },
  {
   "id": "I228",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات عقارية (property-based) للمنطق المالي.",
   "desc": "خصائص رياضية تُفحص آلياً؛ ثقة أعلى من أمثلة ثابتة."
  },
  {
   "id": "I229",
   "cat": "بنية الكود والجودة",
   "text": "تقليل التبعيات الخارجية غير المستعملة (dependency cleanup).",
   "desc": "فحص دوري للمكتبات؛ APK أخف وأمان أعلى."
  },
  {
   "id": "I230",
   "cat": "بنية الكود والجودة",
   "text": "عقود واجهات موثّقة بـKDoc + أمثلة استخدام.",
   "desc": "كل واجهة public مع مثال؛ توثيق عملي."
  },
  {
   "id": "I231",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات تكاملية لـNotificationCollectorService (إشعارات وهمية).",
   "desc": "سيناريوهات إشعار تجريبية تحمي تدفّق المال."
  },
  {
   "id": "I232",
   "cat": "بنية الكود والجودة",
   "text": "مقياس تعقيد دوري (cyclomatic) مع حدود مقبولة.",
   "desc": "رصد الدوال المعقّدة قبل تضخّمها."
  },
  {
   "id": "I233",
   "cat": "بنية الكود والجودة",
   "text": "فحص اعتمادات معلنة بشكل صحيح (api vs implementation).",
   "desc": "حدود وحدات صحيحة؛ بناء أسرع ووعي أوضح."
  },
  {
   "id": "I234",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات تحمّل locale مختلفين (أرقام تواريخ).",
   "desc": "التنسيق العربي/الإنجليزي مُختبر آلياً."
  },
  {
   "id": "I235",
   "cat": "بنية الكود والجودة",
   "text": "قالب pull request موحّد (اختبار/توثيق/لقطة).",
   "desc": "جودة مراجعة ثابتة لكل تغيير."
  },
  {
   "id": "I236",
   "cat": "بنية الكود والجودة",
   "text": "فهرس قرارات معمارية (ADR) للاختيارات الكبرى.",
   "desc": "توثيق «لماذا» الاختيارات؛ لا إعادة اكتشاف."
  },
  {
   "id": "I237",
   "cat": "بنية الكود والجودة",
   "text": "اختبارات محاكاة للـWebView (richBody) ضد تلف HTML.",
   "desc": "اختبارات تحفظ المحرر من تلف التنسيق."
  },
  {
   "id": "I238",
   "cat": "بنية الكود والجودة",
   "text": "فحص روابط التوثيق (لا روابط ميتة في README).",
   "desc": "اختبار آلي للروابط؛ توثيق حي."
  },
  {
   "id": "I239",
   "cat": "بنية الكود والجودة",
   "text": "قياس زمن اختبارات CI واستبقائه تحت 10 دقائق.",
   "desc": "CI سريع يُستخدم فعلاً؛ قياس وتحسين مستمر."
  },
  {
   "id": "I240",
   "cat": "بنية الكود والجودة",
   "text": "توحيد أسماء الحزم والملفات ضمن دليل تسمية قصير.",
   "desc": "اتساق أسماء يسرّع البحث والتنقل."
  },
  {
   "id": "I241",
   "cat": "النمو والانتشار",
   "text": "صفحة هبوط بسيطة للمنتج (README فقط اليوم).",
   "desc": "صفحة واحدة بالمشكلة/الحل/روابط التحميل؛ أساس أي إطلاق."
  },
  {
   "id": "I242",
   "cat": "النمو والانتشار",
   "text": "فيديو تعريفي 60 ثانية من mockups ui-map.",
   "desc": "الـmockups جاهزة؛ مونتاج قصير يشرح المنتج بسرعة."
  },
  {
   "id": "I243",
   "cat": "النمو والانتشار",
   "text": "نموذج انتظار (waitlist) لجمع أول 100 مستخدم مهتم.",
   "desc": "بريد + اهتمام؛ يبني جمهوراً قبل الإطلاق."
  },
  {
   "id": "I244",
   "cat": "النمو والانتشار",
   "text": "حزمة Play Store: Data Safety + privacy policy (لا يوجد نص قانوني جاهز).",
   "desc": "نصوص Data Safety وسياسة الخصوصية شرط نشر؛ تُكتب مرة واحدة."
  },
  {
   "id": "I245",
   "cat": "النمو والانتشار",
   "text": "برنامج إحالة (invite a friend) داخل اللعبة/المكافآت.",
   "desc": "رابط إحالة بمكافأة نقاط؛ نمو عضوي."
  },
  {
   "id": "I246",
   "cat": "النمو والانتشار",
   "text": "دعم اللغات: التركية/الإندونيسية (جماهير المحتملة للتطبيقات الإنتاجية).",
   "desc": "سلاسل strings جاهزة للترجمة؛ توسعة أسواق بأقل تكلفة."
  },
  {
   "id": "I247",
   "cat": "النمو والانتشار",
   "text": "تفعيل Firebase App Distribution لنسخ تجريبية سريعة.",
   "desc": "توزيع نسخ تجريبية للمختبرين بضغطة؛ تغذية راجعة أسرع."
  },
  {
   "id": "I248",
   "cat": "النمو والانتشار",
   "text": "استطلاع رأي داخل التطبيق بعد 7 أيام استخدام.",
   "desc": "سؤال واحد بسيط يجمع رأي المستخدم المبكر."
  },
  {
   "id": "I249",
   "cat": "النمو والانتشار",
   "text": "شراكات محتوى: خطط تعلّم جاهزة من مصادر مفتوحة (learn/).",
   "desc": "استيراد خطط مفتوحة المصدر؛ محتوى فوري بلا تكلفة."
  },
  {
   "id": "I250",
   "cat": "النمو والانتشار",
   "text": "مدونة تقنية توثّق رحلة البناء (SEO + ثقة).",
   "desc": "مقالات قصيرة عن القرارات التقنية؛ جذب عضوي طويل الأمد."
  },
  {
   "id": "I251",
   "cat": "النمو والانتشار",
   "text": "صفحة «ما الجديد» داخل التطبيق لكل إصدار.",
   "desc": "عرض CHANGELOG بصياغة المستخدم؛ يبرز التحسينات المستمرة."
  },
  {
   "id": "I252",
   "cat": "النمو والانتشار",
   "text": "برنامج سفراء لطلاب الجامعات (نسخ مخصصة).",
   "desc": "شراكات جامعية تمنح انتشاراً مبكراً في شريحة نشطة."
  },
  {
   "id": "I253",
   "cat": "النمو والانتشار",
   "text": "قالب مشاركة جميل للإنجازات يحمل شعار التطبيق.",
   "desc": "كل بطاقة مشاركة إعلان ضمني للمنتج."
  },
  {
   "id": "I254",
   "cat": "النمو والانتشار",
   "text": "دعم RTL/English مزدوج في صفحة الهبوط نفسها.",
   "desc": "صفحة الهبوط بلغتين؛ السوق العالمي جاهز."
  },
  {
   "id": "I255",
   "cat": "النمو والانتشار",
   "text": "لوحة مؤشرات نمو بسيطة (تنزيلات/تفعيل/بقاء 7 أيام).",
   "desc": "أرقام النمو مرئية في لوحة الأم؛ قرارات مبنية على بيانات."
  },
  {
   "id": "I256",
   "cat": "النمو والانتشار",
   "text": "شراكات مطوري الثيمات (سوق ثيمات يفتح للغير).",
   "desc": "إتاحة تصميم ثيمات لغير المطوّرين مقابل نقاط/إيراد."
  },
  {
   "id": "I257",
   "cat": "النمو والانتشار",
   "text": "حزمة صور متجر (screenshots + وصف) جاهزة لكل لغة.",
   "desc": "أصول متجر مجهّزة مسبقاً؛ نشر أسرع."
  },
  {
   "id": "I258",
   "cat": "النمو والانتشار",
   "text": "استطلاع سبب إلغاء الاستخدام (exit survey) لطيف.",
   "desc": "سؤال واحد عند إلغاء التفعيل؛ تعلم مبكر."
  },
  {
   "id": "I259",
   "cat": "النمو والانتشار",
   "text": "صفحة أسئلة شائعة حيّة تُبنى من أسئلة الاستكشاف.",
   "desc": "محتوى FAQ متجدد من بيانات المستخدمين الفعلية."
  },
  {
   "id": "I260",
   "cat": "النمو والانتشار",
   "text": "شراكة مع مؤثرين تقنيين صغار (تجربة صادقة).",
   "desc": "وصول نوعي بتكلفة معقولة."
  },
  {
   "id": "I261",
   "cat": "النمو والانتشار",
   "text": "برنامج مكافآت نقاط للمساهمين (مترجمون/مختبرون).",
   "desc": "تكافئ المجتمع المبني حول المنتج."
  },
  {
   "id": "I262",
   "cat": "النمو والانتشار",
   "text": "دعم شهادات الإنجاز المطبوعة للخطط التعليمية.",
   "desc": "شهادة PDF بنمط جميل؛ مشاركة وفخر."
  },
  {
   "id": "I263",
   "cat": "النمو والانتشار",
   "text": "وضع تعريفي تفاعلي داخل التطبيق (جولة 60 ثانية).",
   "desc": "جولة مصغرة تُظهر القيمة بسرعة."
  },
  {
   "id": "I264",
   "cat": "النمو والانتشار",
   "text": "تحويل بنك الأفكار إلى استطلاعات عامة للمجتمع.",
   "desc": "المجتمع يصوّت للأفكار؛ ارتباط أعلى."
  },
  {
   "id": "I265",
   "cat": "النمو والانتشار",
   "text": "نشر دراسات حالة (كيف وفّر التطبيق وقتاً/مالاً).",
   "desc": "قصص واقعية تبني ثقة السوق."
  },
  {
   "id": "I266",
   "cat": "النمو والانتشار",
   "text": "دعم شارات متجر التطبيقات البديلة (فوري/أوبن).",
   "desc": "أي ميزة يحبها متصفّح المتجر تظهر في الوصف."
  },
  {
   "id": "I267",
   "cat": "النمو والانتشار",
   "text": "نسخة تجريبية عامة (beta channel) بتحديثات أسبوعية.",
   "desc": "قناة تجريبية تجمع ملاحظات سريعة."
  },
  {
   "id": "I268",
   "cat": "النمو والانتشار",
   "text": "صفحة مقارنة (لماذا نحن) ضد أشهر التطبيقات.",
   "desc": "مقارنة صادقة تُظهر التموضع."
  },
  {
   "id": "I269",
   "cat": "النمو والانتشار",
   "text": "نظام تقييم موجّه داخل التطبيق (طلب نجوم بعد إنجاز).",
   "desc": "طلب تقييم في لحظة الرضا؛ تقييمات أعلى."
  },
  {
   "id": "I270",
   "cat": "النمو والانتشار",
   "text": "ملصقات/أفاتار قابلة للمشاركة كهوية مجتمعية.",
   "desc": "هوية بصرية يتبناها المستخدمون ويشاركونها."
  },
  {
   "id": "I271",
   "cat": "إمكانية الوصول",
   "text": "contentDescription لكل الأيقونات (حالياً null في أغلب الشاشات).",
   "desc": "وصف نصي لكل أيقونة؛ TalkBack يصبح مفيداً فعلياً."
  },
  {
   "id": "I272",
   "cat": "إمكانية الوصول",
   "text": "دعم قارئ الشاشة TalkBack: ترتيب التركيز ومنطق RTL في MagicBookCard.",
   "desc": "ترتيب تركيز منطقي بالعربية؛ تجربة كاملة لمستخدمي TalkBack."
  },
  {
   "id": "I273",
   "cat": "إمكانية الوصول",
   "text": "أحجام خط ديناميكية (Font Scale) دون كسر التخطيط — اختبر على 200%.",
   "desc": "اختبار 200% لكل شاشة رئيسية؛ الكبار يستخدمون أجهزتهم براحة."
  },
  {
   "id": "I274",
   "cat": "إمكانية الوصول",
   "text": "تباين ألوان أعلى في النغمات الثانوية (Theme.kt) وفق WCAG AA.",
   "desc": "رفع تباين النصوص الثانوية؛ وضوح في الإضاءة القوية."
  },
  {
   "id": "I275",
   "cat": "إمكانية الوصول",
   "text": "أوضاع مبسطة (Simple mode): عناصر أكبر ونصوص أوضح لكبار السن.",
   "desc": "وضع بعناصر أكبر وخطوات أقل؛ شريحة كبرى مهملة عادة."
  },
  {
   "id": "I276",
   "cat": "إمكانية الوصول",
   "text": "اختصارات TalkBack مخصصة للإجراءات السريعة (إضافة مهمة/ماء).",
   "desc": "إيماءات TalkBack لأكثر الإجراءات استخداماً؛ سرعة لمن لا يستخدم اللمس."
  },
  {
   "id": "I277",
   "cat": "إمكانية الوصول",
   "text": "زر «تكبير المحتوى» في قارئ PDF والكتب.",
   "desc": "تكبير مريح بضغطة؛ للقراءة الطويلة."
  },
  {
   "id": "I278",
   "cat": "إمكانية الوصول",
   "text": "وضع تباين عالٍ كامل يتجاوز الثيمات (أبيض/أسود).",
   "desc": "خيار أخير للرؤية الضعيفة؛ لا يتأثر بأي ثيم."
  },
  {
   "id": "I279",
   "cat": "إمكانية الوصول",
   "text": "إعادة تسمية الأزرار النصية لتكون أوامر واضحة («حفظ المذكرة» لا «حفظ» فقط).",
   "desc": "نصوص أوامر صريحة تفيد TalkBack وتقلل اللبس."
  },
  {
   "id": "I280",
   "cat": "إمكانية الوصول",
   "text": "اختبار دوري بأداة Accessibility Scanner ضمن الإصدار.",
   "desc": "فحص آلي يكشف مشاكل الوصول الجديدة قبل النشر."
  },
  {
   "id": "I281",
   "cat": "إمكانية الوصول",
   "text": "تعزيز أحجام لمس (48dp) لكل أزرار الشريط السفلي.",
   "desc": "أهداف لمس أكبر تقلل النقر الخاطئ؛ خصوصاً بيد واحدة."
  },
  {
   "id": "I282",
   "cat": "إمكانية الوصول",
   "text": "دعم Voice Access: أسماء واجهات قابلة للنطق لكل عنصر تفاعلي.",
   "desc": "تسميات تُمكّن التحكم الصوتي بالنظام مباشرة."
  },
  {
   "id": "I283",
   "cat": "إمكانية الوصول",
   "text": "ألوان الحالة (نجاح/خطأ) لا تعتمد على اللون وحده (أيقونة + نص).",
   "desc": "رمز بجانب اللون؛ مفهوم لعمى الألوان."
  },
  {
   "id": "I284",
   "cat": "إمكانية الوصول",
   "text": "إشعارات مرتبة بأولوية TalkBack (المهم أولاً في قراءة الشاشة).",
   "desc": "ترتيب قراءة منطقي؛ المعلومة الأساسية أولاً."
  },
  {
   "id": "I285",
   "cat": "إمكانية الوصول",
   "text": "دليل استخدام قصير مخصص لمستخدمي قارئ الشاشة.",
   "desc": "صفحة تشرح كيفية الاستخدام مع TalkBack؛ اهتمام حقيقي بالشريحة."
  },
  {
   "id": "I286",
   "cat": "إمكانية الوصول",
   "text": "وضع اهتزاز اختياري مطوّل للإجراءات المتكررة (ماء/صلاة).",
   "desc": "اهتزاز تأكيد لكل إنجاز؛ إحساس ملموس بدون النظر."
  },
  {
   "id": "I287",
   "cat": "إمكانية الوصول",
   "text": "ترتيب تركيز منطقي في شاشات النماذج (نموذج → حفظ).",
   "desc": "Tab order يطابق التدفق البصري؛ أسهل للتنقل بلوحة المفاتيح."
  },
  {
   "id": "I288",
   "cat": "إمكانية الوصول",
   "text": "دعم مكبرات الشاشة (Magnification) دون قص المحتوى.",
   "desc": "تخطيطات لا تُقص عند التكبير النظامي."
  },
  {
   "id": "I289",
   "cat": "إمكانية الوصول",
   "text": "أزرار إجراء ثابتة في متناول الإبهام (bottom actions).",
   "desc": "الإجراءات الأساسية أسفل الشاشة دائماً؛ استخدام بيد واحدة."
  },
  {
   "id": "I290",
   "cat": "إمكانية الوصول",
   "text": "ترجمة نصوص الخطأ بلغة مفهومة (لا رموز تقنية).",
   "desc": "رسائل خطأ بشرية تشرح الخطوة التالية."
  },
  {
   "id": "I291",
   "cat": "إمكانية الوصول",
   "text": "دعم الوضع الأفقي في الشاشات الرئيسية.",
   "desc": "تخطيط عمودي/أفقي متجاوب؛ شاشات أكبر مغطاة."
  },
  {
   "id": "I292",
   "cat": "إمكانية الوصول",
   "text": "إلغاء عمليات طويلة بزر واضح + تقدّم مرئي.",
   "desc": "لا انتظار أعمى؛ إلغاء متاح دائماً."
  },
  {
   "id": "I293",
   "cat": "إمكانية الوصول",
   "text": "عرض زمن القراءة التقديري للمذكرات الطويلة.",
   "desc": "«3 دقائق قراءة»؛ توقع واضح."
  },
  {
   "id": "I294",
   "cat": "إمكانية الوصول",
   "text": "تأكيد تراجع (Undo) لكل إجراء حذف (SwipeActionRow يدعمه).",
   "desc": "فرصة التراجع تمنع الحذف بالخطأ؛ التوسع لكل الشاشات."
  },
  {
   "id": "I295",
   "cat": "إمكانية الوصول",
   "text": "أصوات إمكانية وصول اختيارية مع كل إجراء (تنبيه صوتي).",
   "desc": "تغذية راجعة صوتية إضافية لضعاف البصر."
  },
  {
   "id": "I296",
   "cat": "إمكانية الوصول",
   "text": "فحص RTL كامل للنصوص المختلطة (عربي/إنجليزي/أرقام).",
   "desc": "ضبط اتجاه الفقرات المختلطة؛ احترافية الطباعة."
  },
  {
   "id": "I297",
   "cat": "إمكانية الوصول",
   "text": "دعم لوحات المفاتيح الخارجية (اختصارات Ctrl+N مثلاً).",
   "desc": "اختصارات لمن يستخدم لوحة مفاتيح مع الجهاز."
  },
  {
   "id": "I298",
   "cat": "إمكانية الوصول",
   "text": "زر «مساعدة» سياقي في كل شاشة معقدة (Git/اللوحة).",
   "desc": "شرح مصغّر للشاشة الحالية؛ تعلم مدمج."
  },
  {
   "id": "I299",
   "cat": "إمكانية الوصول",
   "text": "وضع خط موحد (Dyslexia-friendly font) اختياري.",
   "desc": "خط أسهل القراءة لبعض المستخدمين؛ ميزة تميّز."
  },
  {
   "id": "I300",
   "cat": "إمكانية الوصول",
   "text": "اختبار تلقائي للتباين لكل ثيم ضمن CI (WCAG scanner).",
   "desc": "كل ثيم جديد يُفحص تباينه آلياً قبل الإضافة."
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
 "themes": [
  {
   "id": "violet",
   "name": "بنفسجي",
   "desc": "توهّج بنفسجي ناعم",
   "style": "GLOW",
   "premium": false,
   "colors": [
    "#6C4CF1",
    "#B347E0",
    "#E59BF0"
   ]
  },
  {
   "id": "gold",
   "name": "ذهبي",
   "desc": "جمر ذهبي دافئ",
   "style": "EMBER",
   "premium": false,
   "colors": [
    "#9A741F",
    "#D1872C",
    "#F0A24D"
   ]
  },
  {
   "id": "teal",
   "name": "فيروزي",
   "desc": "أمواج محيطية",
   "style": "OCEAN",
   "premium": false,
   "colors": [
    "#0E8278",
    "#0EA5E9",
    "#67C3F2"
   ]
  },
  {
   "id": "rose",
   "name": "وردي",
   "desc": "بتلات ساكورا",
   "style": "SAKURA",
   "premium": false,
   "colors": [
    "#AA3E68",
    "#C2185B",
    "#E59BF0"
   ]
  },
  {
   "id": "midnight",
   "name": "أزرق الليل",
   "desc": "سماء كونية هادئة",
   "style": "COSMIC",
   "premium": false,
   "colors": [
    "#2B3A67",
    "#4C6FFF",
    "#6B8CFF"
   ]
  },
  {
   "id": "titan",
   "name": "غارة العمالقة",
   "desc": "فولاذ ونار ملحمية — بأنمي الخيال الملحمي",
   "style": "STEEL",
   "premium": true,
   "colors": [
    "#7E3B2F",
    "#B2452F",
    "#FF7A5C"
   ]
  },
  {
   "id": "ninja",
   "name": "طريق النينجا",
   "desc": "نار برتقالية وورق أخضر — بأنمي المغامرات",
   "style": "FLAME",
   "premium": true,
   "colors": [
    "#E3742B",
    "#4C8C3F",
    "#7ED06A"
   ]
  },
  {
   "id": "pirate",
   "name": "قرصان الشبح",
   "desc": "بحر أزرق وشراع أحمر — بأنمي البحار",
   "style": "OCEAN",
   "premium": true,
   "colors": [
    "#2C5AA8",
    "#B23A48",
    "#FF8A9B"
   ]
  },
  {
   "id": "soul",
   "name": "شفرة الشينيغامي",
   "desc": "جليد أسود ونصل سماوي — بأنمي الأرواح",
   "style": "STEEL",
   "premium": true,
   "colors": [
    "#1F2D3D",
    "#2FA8D4",
    "#7FE3F2"
   ]
  },
  {
   "id": "hunter",
   "name": "مسار الصياد",
   "desc": "زمرّد غابات — بأنمي الصيادين",
   "style": "FOREST",
   "premium": true,
   "colors": [
    "#1D7A54",
    "#2FBF8E",
    "#6FE0B0"
   ]
  },
  {
   "id": "dragon",
   "name": "كرة التنين",
   "desc": "شمس برتقالية ذهبية — بأنمي القتال الأسطوري",
   "style": "EMBER",
   "premium": true,
   "colors": [
    "#D97714",
    "#F2A31D",
    "#FFE08A"
   ]
  },
  {
   "id": "demon",
   "name": "غضب الشياطين",
   "desc": "قرمزي وليل بنفسجي — بأنمي الشياطين",
   "style": "FLAME",
   "premium": true,
   "colors": [
    "#8E2247",
    "#5B2A86",
    "#B48AFF"
   ]
  },
  {
   "id": "alchemy",
   "name": "فولاذ الخيميائي",
   "desc": "صدأ وذهب قديم — بأنمي الخيمياء",
   "style": "EMBER",
   "premium": true,
   "colors": [
    "#8A5A1E",
    "#C2410C",
    "#FFA25C"
   ]
  },
  {
   "id": "tokyo",
   "name": "طوكيو الليلية",
   "desc": "نيون سايبربانك — بأنمي المدن المستقبلية",
   "style": "NEON",
   "premium": true,
   "colors": [
    "#3D2B8F",
    "#E040A0",
    "#7FE8FF"
   ]
  },
  {
   "id": "cosmos",
   "name": "نجم الفضاء",
   "desc": "ضباب كوني وتوهّج أزرق — بأنمي الفضاء",
   "style": "COSMIC",
   "premium": true,
   "colors": [
    "#4B2B7E",
    "#1E88A8",
    "#63D8E8"
   ]
  }
 ],
 "apps": [
  {
   "id": "A01",
   "name": "GlassWire",
   "kind": "مراقبة بيانات الشبكة",
   "ideas": "لوحة استهلاك بيانات واضحة بالساعة/اليوم؛ تنبيهات تجاوز الحد؛ كشف التطبيقات المستهلكة.",
   "why": "مرجعك في مقارنة قراءة البيانات الشبكية — التطبيق يوازن قراءته بـqueryDetailsForDevice كما يفعل GlassWire."
  },
  {
   "id": "A02",
   "name": "Notion",
   "kind": "تنظيم ومذكرات",
   "ideas": "بلوكات محتوى قابلة للسحب؛ قوالب الصفحات؛ قواعد عرض متعددة لنفس البيانات.",
   "why": "قالب تجربة تحرير المذكرات المتعددة الأدوات (النسخة الحالية تعتمد WebView بنفس المنطق)."
  },
  {
   "id": "A03",
   "name": "Google Keep",
   "kind": "ملاحظات سريعة",
   "ideas": "إضافة بنقرة واحدة؛ تلوين الملاحظات؛ تذكيرات موقع/وقت مدمجة.",
   "why": "مرجع السرعة: أي ميزة مذكرة يجب أن تُضاف في أقل من ثانيتين."
  },
  {
   "id": "A04",
   "name": "Sleep Cycle",
   "kind": "تحليل النوم",
   "ideas": "تسجيل النوم بضغطة؛ تحليل الحركة بالمستشعر؛ درجة جودة يومية ورسوم بيانية.",
   "why": "المرجع الأساسي لفكرة استشعار النوم المُنفّذة في هذه الجولة (درجة 0-100 + تحليل حركة/مقاطعات)."
  },
  {
   "id": "A05",
   "name": "YNAB",
   "kind": "ميزانيات",
   "ideas": "ميزانيات بالظروف (envelope)؛ ميزانية كل ريال له وظيفة؛ تقارير الالتزام الشهري.",
   "why": "مرجع فكرة الميزانيات بالظرف وفلسفة «كل ريال له مهمة»."
  },
  {
   "id": "A06",
   "name": "Habitica",
   "kind": "عادات باللعبة",
   "ideas": "تحويل العادات إلى RPG؛ مكافآت/عقوبات؛ غزوات جماعية للعادات.",
   "why": "مرجع نظام النقاط والغزوات الحالي (Raids) — للتعميق الجماعي."
  },
  {
   "id": "A07",
   "name": "TickTick",
   "kind": "مهام",
   "ideas": "إضافة سريعة بالصوت؛ عرض التقويم؛ مصفوفة أيزنهاور؛ Pomodoro مدمج.",
   "why": "مرجع كثافة ميزات المهام مع بقاء الواجهة نظيفة — ميزان يجب الحفاظ عليه."
  },
  {
   "id": "A08",
   "name": "Duolingo",
   "kind": "تعلّم",
   "ideas": "سلاسل يومية؛ دروس مصغّرة أقل من 5 دقائق؛ مراجعة متباعدة (spaced repetition).",
   "why": "مرجع التعلّم المدمج (LearnScreen/LearningPrompt) وسلاسل الالتزام."
  },
  {
   "id": "A09",
   "name": "حاسبات الزكاة والصدقات",
   "kind": "مال إسلامي",
   "ideas": "حاسبة زكاة تلقائية من الدخل/المحفظة؛ تذكير الصدقة الأسبوعية.",
   "why": "مجال قريب من اهتمامات المستخدم (FaithScreen + المال) — أفكار التكامل بينهما."
  },
  {
   "id": "A10",
   "name": "MyFitnessPal",
   "kind": "صحة ورياضة",
   "ideas": "قاعدة أطعمة ضخمة؛ ربط التمارين بالسعرات؛ تقارير أسبوعية.",
   "why": "مرجع ربط المال (مصاريف الطعام) بالصحة (السعرات) في فكرة دفتر الوجبات."
  },
  {
   "id": "A11",
   "name": "Bitwarden",
   "kind": "أمان وكلمات مرور",
   "ideas": "تشفير zero-knowledge؛ قفل بيومتري؛ مشاركة آمنة؛ تدقيق قوة كلمات المرور.",
   "why": "مرجع معايير الأمان للخزنة (VaultCrypto) والنسخ الاحتياطي المشفّر."
  },
  {
   "id": "A12",
   "name": "Forest",
   "kind": "تركيز",
   "ideas": "زر تركيز واحد؛ مكافأة بصرية (شجرة)؛ منع مغادرة التطبيق أثناء الجلسة.",
   "why": "مرجع الأحادية البسيطة: زر واحد = تجربة كاملة — ينطبق على وضع النوم والتركيز."
  }
 ],
 "audioLibrary": {
  "adhan": [
   {
    "name": "محمد المرهبي",
    "files": 12,
    "done": true,
    "path": "assts/adhan/محمد المرهبي/أذان 01..12.m4a",
    "note": "12 تسجيلاً — الأسماء موحّدة بعد التنظيف"
   }
  ],
  "adhanPlanned": [
   "فارس عباد",
   "سعد الغامدي",
   "ماهر المعيقلي",
   "ياسر الدوسري",
   "خالد الجليل",
   "ناصر القطامي",
   "سعد الحميد",
   "عبدالله عواد الجهني"
  ],
  "adhkar": [
   {
    "name": "أذكار الصباح",
    "done": true,
    "path": "assts/adhkar/الصباح/",
    "reciter": "مشاري العفاسي"
   },
   {
    "name": "أذكار المساء",
    "done": true,
    "path": "assts/adhkar/المساء/",
    "reciter": "مشاري العفاسي HD"
   },
   {
    "name": "أذكار بعد الصلاة",
    "done": false,
    "path": "assts/adhkar/بعد الصلاة/"
   },
   {
    "name": "أذكار النوم",
    "done": false,
    "path": "assts/adhkar/النوم/"
   },
   {
    "name": "أذكار الاستيقاظ",
    "done": false,
    "path": "assts/adhkar/الاستيقاظ/"
   },
   {
    "name": "أذكار المنزل (دخول/خروج)",
    "done": false,
    "path": "assts/adhkar/المنزل/"
   },
   {
    "name": "أذكار السفر",
    "done": false,
    "path": "assts/adhkar/السفر/"
   },
   {
    "name": "أذكار الطعام",
    "done": false,
    "path": "assts/adhkar/الطعام/"
   },
   {
    "name": "أذكار الهم والحزن",
    "done": false,
    "path": "assts/adhkar/الهم والحزن/"
   },
   {
    "name": "أذكار المريض",
    "done": false,
    "path": "assts/adhkar/المريض/"
   },
   {
    "name": "أذكار المسجد",
    "done": false,
    "path": "assts/adhkar/المسجد/"
   },
   {
    "name": "سيد الاستغفار والتكبيرات",
    "done": false,
    "path": "assts/adhkar/متنوعة/"
   }
  ],
  "reciters": [
   {
    "name": "فارس عباد",
    "priority": "⭐ أولوية قصوى",
    "done": false,
    "kind": "تلاوات + أذكار"
   },
   {
    "name": "مشاري العفاسي",
    "priority": "",
    "done": true,
    "kind": "أذكار (متوفر)"
   },
   {
    "name": "محمد المرهبي",
    "priority": "",
    "done": true,
    "kind": "أذان (12 تسجيلاً)"
   },
   {
    "name": "عبدالباسط عبدالصمد",
    "priority": "",
    "done": false,
    "kind": "تلاوات"
   },
   {
    "name": "سعد الغامدي",
    "priority": "",
    "done": false,
    "kind": "أذان + تلاوات"
   },
   {
    "name": "ماهر المعيقلي",
    "priority": "",
    "done": false,
    "kind": "أذان + تلاوات"
   },
   {
    "name": "ياسر الدوسري",
    "priority": "",
    "done": false,
    "kind": "أذان + تلاوات"
   },
   {
    "name": "خالد الجليل",
    "priority": "",
    "done": false,
    "kind": "أذان"
   },
   {
    "name": "ناصر القطامي",
    "priority": "",
    "done": false,
    "kind": "أذان + تلاوات"
   },
   {
    "name": "عبدالرحمن السديس",
    "priority": "",
    "done": false,
    "kind": "تلاوات"
   },
   {
    "name": "سعد الحميد",
    "priority": "",
    "done": false,
    "kind": "أذان"
   },
   {
    "name": "عبدالله عواد الجهني",
    "priority": "",
    "done": false,
    "kind": "أذان"
   }
  ]
 },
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
