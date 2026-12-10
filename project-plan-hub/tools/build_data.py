#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""يبني data.js لموقع الخطة التفاعلي من مصادر حقيقية:

1. ui-map.json (الجرد الكامل للواجهات والعناصر — 92 شاشة + 24 مكوّناً).
2. تحليل الكود الفعلي (الشاشات الميتة، God classes، التبعيات، الترحيلات، نقاط API).
3. محتوى تحريري مكتوب يدوياً مبني على فحص المصدر (تقييم، نقد، متطلبات، أسئلة، 150 فكرة).

التشغيل: python3 project-plan-hub/tools/build_data.py  (يولّد ../data.js)
"""

import json
import re
import sys
from collections import deque
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from book_categories import BOOK_CATEGORIES, BOOK_JSON_TEMPLATE, render_md as render_book_md  # noqa: E402
from wild_ideas_data import APP_BRIEF, WILD_IDEAS  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
UI_MAP = ROOT / "ui-map.json"
OUT = Path(__file__).resolve().parents[1] / "data.js"

# ---------------------------------------------------------------------------
# 1) الشاشات من ui-map.json + مسارات الوصول الفعلية
# ---------------------------------------------------------------------------

# الأهمية: ترتيب يدوي للشاشات الجوهرية ثم تُلحق البقية حسب نوعها.
PRIORITY = [
    "HomeScreen", "AuthGateScreen", "RegisterScreen", "OnboardingScreen", "IntroScreen",
    "ToolsTab", "QuickAddSheet", "TasksScreen", "MoneyScreen", "WaterScreen",
    "SettingsScreen", "AccountScreen", "StatsScreen", "PathScreen", "TodayTab",
    "VaultScreen", "JournalScreen", "WorkoutsScreen", "FaithScreen", "SleepScreen",
    "TasksProScreen", "MoneyProScreen", "WalletsScreen", "DeviceUsageScreen",
    "BlockerScreen", "FirewallScreen", "DeviceNotificationsScreen", "StatsTab",
    "AccountTab", "ProfileScreen", "SkinScreen", "AppLockSettingsScreen",
    "JournalEditorScreen", "GameScreen", "RewardsScreen", "ShopScreen", "RaidsScreen",
    "LearnScreen", "LibraryScreen", "AdhkarScreen", "AlarmScreen", "WatchScreen",
    "DeviceProScreen", "CleanerScreen", "ContactsScreen", "AccountsScreen",
    "DevicesScreen", "DiagnosticsScreen", "TestsScreen", "LicenseScreen",
    "RightsScreen", "DevmodeScreen", "UpdaterScreen", "VisibilityScreen",
    "AppsScreen", "MediaVaultScreen", "FileManagerScreen", "PdfReaderScreen",
    "ForumScreen", "SiblingAppsScreen", "LifeScreen", "NotiflogScreen",
    "WorkoutExerciseScreen",
    "GitBookScreen", "GitLocalReposScreen", "GitGitHubScreen", "GitChangesScreen",
    "GitCommitsScreen", "GitBranchesScreen", "GitHistoryScreen", "GitSyncScreen",
    "GitBackupsScreen", "GitMigrationScreen", "GitQualityScreen", "GitTagsScreen",
    "GitSettingsScreen", "GitRepoDetailScreen",
    "PanelHomePage", "PanelAppsPage", "PanelUsersPage", "PanelReleasesPage",
    "PanelDevicesPage", "PanelLicensesPage", "PanelApiPage", "PanelFieldsPage",
    "PanelCommandsPage", "PanelRequirementsPage", "PanelContentPage",
    "PanelOpinionsPage", "PanelLearningPage", "PanelDevtestsPage",
    "PanelDevelopersPage", "PanelBooksPage", "PanelToolsPage", "PanelDiagnosticsPage",
]

KIND_LABEL = {
    "screen": "واجهة", "tab": "تبويب", "popup": "نافذة منبثقة", "panel": "لوحة تحكم",
}

# وظائف مخصّصة قصيرة للشاشات الجوهرية (من قراءة الكود) — تُدمج مع وصف ui-map.
ROLE_EXTRA = {
    "HomeScreen": "الحاوية الأم: 4 تبويبات سفلية (اليوم/المهام/المال/الأدوات) + زر + للإضافة السريعة + شريط علوي بالحساب والإعدادات. الكود: feature/home/HomeScreen.kt.",
    "AuthGateScreen": "بوابة الدخول للخادم: عنوان API، رمز التطبيق، فحص الصحة، تسجيل/دخول/استرجاع كلمة المرور. الكود: feature/auth/AuthGateScreen.kt + core/net/Api.kt.",
    "ToolsTab": "شبكة الـ32 كتاباً سحرياً مع بحث فوري وإخفاء حسب المزاج (moodHiddenRoutes). الكود: feature/home/ToolsTab.kt + Books.kt.",
    "QuickAddSheet": "BottomSheet للإضافة السريعة (مهمة/عملية مالية/ماء/مذكرة) من زر + العائم. الكود: feature/home/QuickAdd.kt.",
    "VaultScreen": "خزنة مشفرة AES-GCM عبر AndroidKeyStore (VaultCrypto) مع قفل بصمة/رمز. الكود: feature/vault + core/security.",
    "GitBookScreen": "مركز كتاب Git المستقل (13 صفحة) مع حالة مشتركة GitBookState ودعم .rmpatch وحسابات GitHub متعددة. الكود: feature/gitbook/.",
    "NotiflogScreen": "سجل الإشعارات المصنّف — ملاحظة فحص: المسار Routes.NOTIFLOG مسجّل في NavGraph لكن لا يوجد أي navigate() يفتحه (شاشة ميتة فعلياً).",
    "DeviceScreen": "أداة الجهاز الكاملة بـ6 تبويبات — ملاحظة فحص: المسار Routes.DEVICE مسجّل لكن لا يُفتح من أي مكان (ميت)، وتُستخدم نسخه المغلّفة فقط (Blocker/Firewall/Vault بـ showTabs=false).",
}

# مسارات البداية لحساب خطوات الوصول
ROOTS = ["IntroScreen", "HomeScreen", "PanelHomePage", "GitBookScreen"]

SCREEN_KIND = {}
for n in PRIORITY:
    SCREEN_KIND[n] = "panel" if n.startswith("Panel") else "screen"


def load_screens():
    data = json.loads(UI_MAP.read_text(encoding="utf-8"))
    screens = []
    graph = {}
    by_name = {}
    for s in data["screens"]:
        name = s["name"]
        kind = SCREEN_KIND.get(name, "screen")
        if name in ("ToolsTab", "TodayTab", "StatsTab", "PathTab", "AccountTab", "QuickAddSheet"):
            kind = "tab" if name != "QuickAddSheet" else "popup"
        elements = []
        targets = []
        for el in s.get("elements", []):
            g = el.get("goto") or ""
            elements.append({
                "name": el.get("name", ""),
                "type": el.get("type", ""),
                "note": el.get("note", ""),
                "goto": g if g and g != "back" else "",
            })
            if g and g != "back" and not g.startswith("http"):
                targets.append(g)
        graph[name] = targets
        desc = s.get("description", "").strip()
        extra = ROLE_EXTRA.get(name, "")
        role = (desc + (" — " + extra if extra else "")).strip()
        screens.append({
            "name": name,
            "kind": kind,
            "device": s.get("device", "mobile"),
            "role": role,
            "elements": elements,
        })
        by_name[name] = screens[-1]
    return screens, graph, by_name


def entry_paths(graph):
    """BFS من الجذور لحساب مسار الوصول الفعلي لكل شاشة."""
    paths = {r: [r] for r in ROOTS if r in graph}
    q = deque(paths.keys())
    while q:
        cur = q.popleft()
        for nxt in graph.get(cur, []):
            if nxt in graph and nxt not in paths:
                paths[nxt] = paths[cur] + [nxt]
                q.append(nxt)
    return paths


def test_guide(screen, path):
    name = screen["name"]
    els = screen["elements"]
    steps = []
    if path:
        chain = " ← ".join(reversed(path))
        steps.append(f"خطوات الوصول: {chain}.")
    else:
        steps.append("هذه الواجهة غير موصولة في خريطة التنقل الحالية — تحقق أولاً من سبب عدم إمكانية الوصول إليها (انظر ملاحظات الفحص).")
    interactive = [e for e in els if e["note"]][:4]
    if interactive:
        steps.append("اختبر العناصر: " + "؛ ".join(f"«{e['name']}» ({e['type']}) — {e['note']}" for e in interactive) + ".")
    goto_els = [e for e in els if e["goto"]][:4]
    if goto_els:
        steps.append("اختبار الترابط: " + "؛ ".join(
            f"اضغط «{e['name']}» يجب أن يفتح {e['goto']} ثم ارجع بزر الرجوع وتأكد من بقاء الحالة" for e in goto_els) + ".")
    if screen["kind"] == "panel":
        steps.append("اللوحة: افتح بحالة YD_PANEL_PREVIEW=1 محلياً (قراءة فقط) ثم كرر الاختبار على الاستضافة الفعلية مع رمز مشرف.")
    steps.append("سجّل النتيجة والملاحظات في الحقل أدناه — يُحفظ تلقائياً في المتصفح.")
    return steps


def build_screens_block():
    screens, graph, by_name = load_screens()
    paths = entry_paths(graph)
    ordered = sorted(
        screens,
        key=lambda s: (PRIORITY.index(s["name"]) if s["name"] in PRIORITY else 999,
                       s["name"]),
    )
    out = []
    for i, s in enumerate(ordered, 1):
        path = paths.get(s["name"])
        out.append({
            "id": f"S{i:03d}",
            "n": i,
            "name": s["name"],
            "kind": s["kind"],
            "device": s["device"],
            "role": s["role"],
            "elements": s["elements"],
            "testGuide": test_guide(s, path),
        })
    return out


# ---------------------------------------------------------------------------
# 2) النوافذ المنبثقة الحقيقية (من grep للكود: Dialog/Sheet functions)
# ---------------------------------------------------------------------------

POPUPS = [
    ("FormDialog", "core/design/FormDialog.kt", "generic",
     "النموذج القياسي ModalBottomSheet لكل الإضافة/التعديل: حقول + حفظ/إلغاء.",
     "افتح أي شاشة إضافة (مهمة/مال/نوم) وتأكد من: فتح اللوحة، منع الحفظ الفارغ، إغلاقها بالسحب أو زر الإلغاء، وبقاء الحالة بعد الحفظ."),
    ("QuickAddSheet", "feature/home/QuickAdd.kt", "HomeScreen",
     "لوحة الإضافة السريعة من زر +: بلاطات (مهمة، عملية مالية، كأس ماء، مذكرة) تنقل مع فتح النموذج مباشرة.",
     "من الرئيسية اضغط +؛ اختر كل بلاطة بالترتيب؛ تأكد من فتح النموذج المناسب وتسجيل العنصر في الشاشة المستهدفة."),
    ("TaskDialog", "feature/tasks/TasksScreen.kt", "TasksScreen",
     "إضافة/تعديل مهمة: العنوان، الوصف، الأجل، التكرار، الأولوية.",
     "أنشئ مهمة متكررة يومياً؛ تحقق من ظهورها في «اليوم» وتحديث مؤشر الإنجاز؛ عدّلها واحذفها مع تأكيد الحذف."),
    ("LedgerDialog", "feature/money/MoneyScreen.kt", "MoneyScreen",
     "إضافة عملية مالية: المبلغ، النوع (إيراد/مصروف)، المحفظة، الفئة، الملاحظة.",
     "أضف مصروفاً من محفظة غير افتراضية؛ تحقق من خصم الرصيد فوراً وظهوره في الإحصاءات الشهرية."),
    ("LedgerCategoryDialog", "feature/money/MoneyScreen.kt", "MoneyScreen",
     "تعديل فئة عملية قائمة بعد إنشائها.",
     "غيّر فئة عملية قديمة ثم أعد فتح الفلاتر وتأكد من انتقالها للفئة الجديدة."),
    ("DebtDialog", "feature/money/MoneyScreen.kt", "MoneyScreen",
     "تسجيل دين (دين لك/عليك) مع المبلغ والجهة.",
     "سجّل ديناً ثم سوّه جزئياً؛ تحقق من تحديث المتبقي في بطاقة الديون."),
    ("AmountDialog", "feature/water — SleepDialog/Water quick add", "WaterScreen",
     "إدخال كمية سريعة (أكواب/ساعات) من اللوحة السفلية.",
     "أضف 3 أكواب متتالية؛ تحقق من دقة حلقة التقدم وحفظ اليوم في state.json."),
    ("SleepDialog", "feature/sleep/SleepScreen.kt", "SleepScreen",
     "تسجيل ساعات النوم مع الجودة.",
     "سجّل نوماً لليوم السابق؛ تأكد من احتسابه في إحصاءات الأسبوع لا اليوم فقط."),
    ("WorkoutDialog", "feature/workouts/WorkoutsScreen.kt", "WorkoutsScreen",
     "إضافة تمرين مخصص (الاسم، المجموعات، التكرارات).",
     "أضف تمريناً ثم ابدأ جلسة؛ تحقق من حفظ الجلسة في السجل التاريخي."),
    ("WorkoutPlanSheet", "feature/workouts/WorkoutPlans.kt", "WorkoutsScreen",
     "اختيار برنامج تمرين حسب المستوى (مبتدئ/متوسط/متقدم).",
     "بدّل البرنامج؛ تأكد من تحديث قائمة التمارين المرتبطة به."),
    ("ExerciseDetailSheet", "feature/workouts/ExerciseLibraryScreen.kt", "ExerciseLibraryScreen",
     "تفاصيل تمرين من المكتبة: الرسم، العضلات المستهدفة، الخطوات.",
     "افتح تمارين متعددة من المكتبة؛ تحقق من التحميل السليم للصور وبقاء التمرير سلساً."),
    ("LearnDialog", "feature/learn/LearnScreen.kt", "LearnScreen",
     "إضافة عنصر تعلّم (العنوان والدقائق).",
     "أضف عنصراً ثم أكمله؛ تحقق من نقله للمنجز وعكسه في StatsScreen."),
    ("LearnPathSheet", "feature/learn/LearnPathsUi.kt", "LearnScreen",
     "استعراض مسار تعلّم جاهز (حزمة دروس).",
     "اختر مساراً؛ شغّل درساً داخل الـWebView المعزول؛ تأكد من تسجيل الإتمام."),
    ("LearningPlanViewerDialog", "feature/learn/LearningTools.kt", "LearnScreen",
     "عارض خطة التعلّم المرفوعة من الخادم (معاينة HTML معزولة).",
     "افتح خطة من الخادم؛ اختبر التايمر وتسجيل الإتمام؛ جرّب رابطاً خارجياً (يجب أن يُفتح في المتصفح لا داخل الإطار)."),
    ("BookDialog", "feature/library/LibraryScreen.kt", "LibraryScreen",
     "إضافة كتاب (العنوان وعدد الصفحات).",
     "أضف كتاباً وحدّث تقدّم القراءة؛ تحقق من ظهور النسبة في بطاقة الكتاب."),
    ("EditDialog", "feature/profile/ProfileScreen.kt", "ProfileScreen",
     "تعديل الملف الشخصي (الاسم، العمر، الهدف، الفريق).",
     "عدّل الاسم ثم ارجع للرئيسية؛ يجب أن يتحدّث الحرف/الصورة في الشريط العلوي فوراً."),
    ("UsageDetailDialog", "feature/device/UsageInsights.kt", "DeviceUsageScreen",
     "تفاصيل استخدام تطبيق معيّن ليوم معيّن.",
     "من الرسم البياني اضغط عمود يوم؛ تحقق من الأرقام المطابقة لإحصاءات النظام."),
    ("UsageLimitEditorDialog", "feature/device/UsageLimitDialogs.kt", "DeviceUsageScreen",
     "تحرير حد استخدام تطبيق (دقائق/يوم).",
     "ضع حداً 5 دقائق لتطبيق؛ تجاوزه؛ تحقق من التنبيه والحجب إن كان مفعّلاً."),
    ("InternalFeatureEditorDialog", "feature/device/UsageLimitDialogs.kt", "DeviceUsageScreen",
     "تحرير حدود الميزات الداخلية (الماء/النوم/اللعبة...).",
     "غيّر هدف الماء؛ تأكد من تطبيقه في WaterScreen مباشرة."),
    ("AccountDialog", "feature/accounts/AccountDialogs.kt", "AccountsScreen",
     "إضافة/تبديل حساب على الجهاز (بريد + كلمة مرور).",
     "أضف حساباً ثانياً ثم انتقل بين الحسابين؛ يجب أن تبقى بيانات كل حساب معزولة (accounts.json/state.json)."),
    ("ConfirmDialog", "feature/... (عدة شاشات)", "generic",
     "حوار التأكيد الموحّد للعمليات الخطرة (حذف/تصفير/إلغاء اشتراك).",
     "جرّب حذف محفظة/مهمة/مذكرة؛ يجب أن يطلب التأكيد دائماً قبل الحذف النهائي."),
    ("RelationDialog", "feature/contacts/ContactsScreen.kt", "ContactsScreen",
     "ربط جهة اتصال بحساب/ميزة.",
     "اربط جهة ثم أزل الربط؛ تحقق من بقاء بيانات جهة الاتصال سليمة."),
    ("SearchSheet", "feature/gitbook (BookKit)", "GitBookScreen",
     "بحث فوري داخل صفحات كتاب Git (مستودعات/ملفات/التزامات).",
     "ابحث باسم ملف جزئي؛ يجب أن تُفلتر النتائج فوراً مع تمييز النص المطابق."),
    ("DetailSheet", "feature/gitbook (BookKit)", "GitBookScreen",
     "تفاصيل عنصر من قوائم Git (diff/التزام/فرع).",
     "افتح تفاصيل diff لملف؛ تأكد من عرض LTR صحيح للكود داخل MonoBlock."),
    ("HitSheet", "feature/gitbook/SecurityScanner", "GitQualityScreen",
     "تفاصيل نتيجة فحص الأمان (سر مكشوف/ملف حساس).",
     "شغّل الفحص على مستودع فيه ملف .env مصطنع؛ يجب أن يظهر التحذير مع المسار."),
    ("Lifecycle confirm dialogs", "feature/cleaner, device, tasks, money (AlertDialog)", "multi",
     "حوارات تأكيد داخلية: مسح ذاكرة التخزين المؤقت، مسح سجل الظل، حذف كل المهام، تفريغ محفظة.",
     "افتح كل حوار تأكيد وألغِ مرة ثم أعد ونفّذ؛ يجب ألا يبقى أثر للعملية الملغاة."),
]


# ---------------------------------------------------------------------------
# 3) التقييم والنقد الصارم
# ---------------------------------------------------------------------------

EVALUATION = {
    "overall": 6.2,
    "dimensions": [
        {"name": "الفكرة والمنتج", "score": 7.5, "comment":
            "سوبر-أب حقيقي: مهام + مال + عادات + أدوات جهاز + كتاب Git + لوحة أم وخادم PHP في منظومة واحدة. الطموح استثنائي والندرة واضحة (لا أحد يجمع كتاب Git داخل تطبيق عادات). لكن النطاق مشتت: 60+ شاشة و32 كتاباً في إصدار 0.25 — المنتج لا يعرف بعد ما هو «جوهره» الذي لا يمكن الاستغناء عنه."},
        {"name": "التصميم والواجهة", "score": 7.0, "comment":
            "نظام تصميم V3 متماسك فعلاً (24 مكوّناً موحّداً)، RTL أصلي، خطوط Cairo، استعارة «الكتب السحرية» مميزة وقابلة للتمييز. لكن: ازدحام شبكة الأدوات، اكتشاف الميزات الصعبة، غياب بحث الإعدادات، وتدرّجات/حشوات غير متسقة بين الشاشات القديمة والجديدة."},
        {"name": "جودة الكود", "score": 5.5, "comment":
            "الشيفرة تُبنى وتُنشر وتنجح CI — وهذا إنجاز حقيقي. لكن Store.kt وحده 2,668 سطراً (God Class بالمعنى الحرفي)، الشبكة HttpURLConnection خام بدون طبقة عميل موحدة، نسبة الاختبارات ~4% من الشيفرة، شاشتان ميتتان (device/notiflog)، وrelease بلا R8/تصغير."},
        {"name": "القابلية للتوسع", "score": 5.0, "comment":
            "لا حقن تبعيات، لا طبقة مستودعات، ملف state.json واحد لكل شيء، وخادم PHP مسطّح. إضافة ميزة جديدة اليوم تعني لمس 3-4 ملفات عملاقة. سلسلة فشل البناء الأخيرة (3 التزامات) أثبتت هشاشة اقتران التوليدات المولّدة بوسم الإصدار."},
    ],
}

CRITIQUE = {
    "opinion":
        "الرأي الصارم: هذا ليس «تطبيقاً ناقصاً» بل «منتج مبكر مفرط الطموح». القوة التنفيذية واضحة (نظام تصميم، أمن، CI/CD، توثيق) لكن الاستراتيجية ضعيفة: كل فكرة تُنفّذ ولا شيء يُحذف. النتيجة: كود يعمل لكنه يصعب السيطرة عليه، وتجربة مستخدم غنية لكنها مرهقة. قبل أي ميزة جديدة، يحتاج التطبيق إلى: (1) تفكيك Store وبناء طبقة بيانات، (2) حذف/دمج الشاشات الميتة والمكررة، (3) سياسة Play Store للصلاحيات الحساسة، (4) رفع التغطية إلى 30%+ على المنطق الحسابي والمزامنة. البديل الأسوأ: الاستمرار في التوسع حتى يصبح كل تعديل مستحيلاً.",
    "strengths": [
        "خط CI/CD ناضج: 3 سير عمل (Android validation، Server/panel validation، release) مع فحوص أمان ولوحة وتكامل MySQL وتوقيع — نادر في مشاريع الأفراد.",
        "نظام تصميم V3 حقيقي: 24 مكوّناً موحّداً، موبايل-first، RTL أصلي، خطوط Cairo مرخّصة (OFL) — لا واجهات «عشوائية».",
        "أمان أصلي لا زخرفي: AES-GCM على AndroidKeyStore للخزنة والرموز، TOTP، بصمة، رفض http:// في الإنتاج، حوار عزل دروس التعلم مع اختبار تسريب حقيقي (panel_browser_test).",
        "ميزات نادرة في السوق: كتاب Git كامل (13 صفحة، .rmpatch، حسابات GitHub متعددة)، حاجب تطبيقات، قارئ SMS للمعاملات المالية، ودجات منزلية، متعدد الحسابات والعملات.",
        "انضباط توثيقي ممتاز: CHANGELOG مفصل، handover_state، RULES، BUILD_LOCAL — ومصادر البيانات مولّدة من الكود (build_panel_data) بدل النسخ اليدوية.",
        "البنية التحتية للإصدارات مصممة جيداً: سياسة وسوم v*، توقيع مرحلي، إرفاق حزمة اللوحة تلقائياً، فحص مطابقة التوقيع مع آخر إصدار.",
    ],
    "gaps": [
        {"area": "بنية الكود", "points": [
            "Store.kt (2,668 سطراً) يجمع الحالة + التخزين + منطق الأعمال + التواريخ — أي تعديل يخاطر بكل شيء، وuntestable عملياً.",
            "لا Dependency Injection ولا Repository pattern؛ Api object ثابت (@Volatile vars) يصعب اختباره أو محاكاته.",
            "الشبكة HttpURLConnection خام مع تحليل JSON يدوي في 584 سطراً — الهشاشة تتراكم مع كل endpoint جديد.",
            "37,799 سطراً إنتاج مقابل 1,529 سطراً اختبارات (~4%)، ولا اختبارات UI سوى 5 ملفات androidTest.",
        ]},
        {"area": "الأمان والخصوصية", "points": [
            "state.json يُخزَّن نصاً صاراً على الجهاز (كل المهام/المال/المذكرات) — الخزنة فقط مشفرة.",
            "استرجاع كلمة المرور يُكتب في storage/mail_outbox/outbox.log بدل إرساله — تدفّق مكسور يعمل «كأنه يعمل».",
            "مفتاح توقيع اختبار ci/test-signing.p12 داخل المستودع — مقبول كخطة طوارئ لكنه يصبح خطراً إن نُسي في إنتاج.",
            "صلاحيات سياسة Google Play خطرة: Accessibility (حجب)، NotificationListener، READ_SMS، UsageAccess، تثبيت APK مباشر (UpdaterScreen) — كلها أسباب رفض شائعة.",
        ]},
        {"area": "الأداء", "points": [
            "كل البيانات في الذاكرة كـmutableStateOf داخل كائن واحد — قوائم كبيرة (إشعارات/معاملات) تعني إعادة تركيب واسعة.",
            "لا Baseline Profiles ولا benchmark module؛ أول تشغيل لكل شاشة Compose ثقيلة غير محسّن.",
            "الصور (webp/png) بلا تحميل كسول منظم خارج Coil (RemoteImage مخصص للساعة فقط).",
        ]},
        {"area": "المنطق والموثوقية", "points": [
            "شاشتان ميتتان مسجّلتان بلا أي navigate(): Routes.DEVICE و Routes.NOTIFLOG — كود وصيانة بلا قيمة.",
            "سلسلة فشل البناء (3 التزامات متتالية) كشفت اقتراناً هشاً: رقم الإصدار → ملفات مولّدة → git diff — تم تثبيت الجذر (توليد حرفي) لكن العملية كلها تحتاج أتمتة كاملة.",
            "لا معالجة أخطاء موحدة للشبكة/الخلفية؛ retry يدوي في CI فقط، والمزامنة تفشل بصمت في التطبيق.",
            "لا نظام Feature Flags — كل ميزة تُشحن دائماً لكل المستخدمين.",
        ]},
        {"area": "تجربة المستخدم", "points": [
            "60+ شاشة و32 كتاباً سحرياً — المستخدم الجديد يضيع؛ لا بحث عام في الإعدادات ولا مسار إعداد موصى به.",
            "الترجمة الإنجليزية (values-en) غير مكتملة — النصف مفتاحات ناقصة تظهر كأرقام/رموز.",
            "لا تقارير أعطال (Crashlytics أو بديل محترم للخصوصية) — تشخيص مشاكل الأجهزة الفعلية أعمى.",
            "Accessibility: أغلب الأيقونات contentDescription=null — قارئات الشاشة تجربة مكسورة.",
        ]},
    ],
}

# ---------------------------------------------------------------------------
# 4) المتطلبات (حقيقية — من README/CHANGELOG/handover_state)
# ---------------------------------------------------------------------------

REQUIREMENTS = [
    {"id": "R01", "cat": "التوقيع والإصدار", "title": "إنشاء أسرار GitHub Secrets للتوقيع الإنتاجي (4 أسرار)",
     "why": "بدونها يُوقَّع APK بمفتاح الاختبار المضمّن ci/test-signing.p12 (عام وليس سرياً) — لا يصلح لتوزيع إنتاجي.",
     "steps": [
         {"text": "أنشئ Keystore إنتاجي محلياً (مرة واحدة، واحتفظ به خارج المستودع):", "code": "keytool -genkeypair -v -keystore yd-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ydkey"},
         {"text": "حوّله إلى base64 سطر واحد:", "code": "base64 -w0 yd-release.jks"},
         {"text": "من GitHub → Settings → Secrets and variables → Actions → New repository secret أضف: KEYSTORE_B64 (الناتج base64)، KEYSTORE_PASSWORD، KEY_ALIAS (مثال: ydkey)، KEY_PASSWORD."},
         {"text": "تحقق: ادفع وسم v0.25.7-test.1 ثم تأكد من عدم ظهور تحذير 'test key' في سجل release.yml."},
     ]},
    {"id": "R02", "cat": "الخادم", "title": "ربط مزوّد SMTP حقيقي لاسترجاع كلمة المرور",
     "why": "auth_forgot() حالياً يكتب الرمز في storage/mail_outbox/outbox.log فقط — المستخدم لن يصله رمز أبداً.",
     "steps": [
         {"text": "اختر مزوّداً (Brevo/SendGrid/Mailgun) وأنشئ SMTP credentials."},
         {"text": "في server/src/auth.php: استبدل كتابة outbox.log بـ mail() أو PHPMailer عبر SMTP."},
         {"text": "اختبر end-to-end: POST /api/auth.php?action=forgot ببريد حقيقي ثم التحقق من وصول الرمز خلال دقيقة."},
     ]},
    {"id": "R03", "cat": "الاستضافة", "title": "رفع حزمة لوحة الأم إلى الاستضافة الفعلية",
     "why": "docs/mother-panel/y-dimensions-mother-panel.zip لا يزال محلياً؛ اللوحة الحقيقية غير مفعّلة.",
     "steps": [
         {"text": "اطلب من لوحة الأم المجلد المخصص {mother_panel.apps_dir} — لا تستخرج في public_html/ الجذر أبداً.", "code": "unzip y-dimensions-mother-panel.zip -d <allocated-folder>/"},
         {"text": "انسخ config/config.example.php إلى config/config.php واملأ db/base_url/license_secret/admin_token/allowed_origins بقيم حقيقية."},
         {"text": "طبّق الترحيلات 002..009 فقط بعد نسخة احتياطية — لا تستورد 001_init.sql كما هي (ينشئ users!)."},
         {"text": "تحقق: GET app_public_url/ → {\"ok\":true}، و panel_url?p=releases → جدول الإصدارات."},
     ]},
    {"id": "R04", "cat": "الاستضافة", "title": "تحديد apiBaseUrl الافتراضي داخل APK",
     "why": "config/environments.json يحدد العنوان المدمج؛ المستخدمون الحاليون يضبطونه يدوياً من شاشة الحساب.",
     "steps": [
         {"text": "عدّل config/environments.json → apiBaseUrl إلى مجلد public الفعلي.", "code": "python3 server/tools/build_panel_data.py && python3 server/tools/build_mother_panel_zip.py"},
         {"text": "أعد بناء APK — الأجهزة المثبتة تُحدَّث عبر شاشة الحساب دون بناء."},
     ]},
    {"id": "R05", "cat": "الاختبار", "title": "جهاز فعلي واحد على الأقل (API 34+) لاختبار يدوي كامل",
     "why": "المحاكي لا يختبر: الإشعارات المستمرة، البصمة، الصوت، الحجب (Accessibility)، الإصدارات المثبتة، الانتقال بين الحسابات.",
     "steps": [
         {"text": "مرّر قائمة handover_state «التحقق والقيود» كسكربت اختبار يدوي (20 دقيقة)."},
         {"text": "سجّل النتائج في صفحة «خريطة الواجهات» من موقع الخطة التفاعلي."},
     ]},
    {"id": "R06", "cat": "سياسة المتاجر", "title": "مراجعة صلاحيات Google Play الخطرة قبل النشر",
     "why": "Accessibility + READ_SMS + NotificationListener + UsageAccess + تثبيت APK مباشر = أسباب رفض متكررة.",
     "steps": [
         {"text": "جهّز Justification Declarations لكل إذن حساس (نموذج Data Safety + نموذج الأذونات)."},
         {"text": "فكّر في مسارين: نسخة Play بلا SMS/Accessibility (ميزات مقيدة) + نسخة مباشرة من الموقع بكامل الميزات."},
     ]},
    {"id": "R07", "cat": "الجودة", "title": "رفع تغطية الاختبارات إلى 30% على المنطق الحسابي والمزامنة",
     "why": "الحالي ~4%؛ MoneyMath و Store هما أكثر نقطتي انفجار في المشروع.",
     "steps": [
         {"text": "ابدأ بـ MoneyMathTest/Store: كل دوال التحويل بين العملات والرصيد.", "code": "./gradlew testDebugUnitTest"},
         {"text": "أضف اختبارات تكامل مزامنة (mock server) لتدفّق login→sync→conflict."},
     ]},
    {"id": "R08", "cat": "الإصدار", "title": "إطلاق v0.25.7 من التزام أخضر",
     "why": "v0.25.5 فشل ومُوسوم على التزام مكسور؛ v0.25.6 أصلح البيانات لكنه قبل إصلاح انحراف ZIP.",
     "steps": [
         {"text": "تأكد من خضري CI (Android + Server) على التزام الإصدار.", "code": "git tag v0.25.7 && git push origin v0.25.7"},
         {"text": "تحقق من الأصول: APK موقّع + y-dimensions-mother-panel.zip مرفق تلقائياً."},
     ]},
    {"id": "R09", "cat": "الأصول", "title": "صور المتجر: Feature Graphic + لقطات شاشة",
     "why": "لا توجد أصول متجر إطلاقاً؛ ui-map.json يحتوي mockup HTML لكل الشاشة يمكن تحويلها للقطات.",
     "steps": [
         {"text": "ولّد لقطات من mockups ui-map (1080×1920) لـ6 شاشات جوهرية."},
         {"text": "Feature graphic 1024×500 بأسلوب «الكتب السحرية»."},
     ]},
    {"id": "R10", "cat": "الاستضافة", "title": "نطاق + HTTPS للخادم (لوحة الأم)",
     "why": "التطبيق يرفض http:// في الإنتاج (Api.validBase) — بلا HTTPS لا يمكن للأجهزة الاتصال.",
     "steps": [
         {"text": "فعّل Let's Encrypt من لوحة الاستضافة؛ اختبر: curl -I https://<domain>/public/ → 200."},
         {"text": "حدّث allowed_origins في config.php بالدومين الفعلي."},
     ]},
    {"id": "R11", "cat": "الأمان", "title": "تدوير رمز المشرف (admin_token) بعد النشر",
     "why": "الرمز الحالي تدريبي؛ اللوحة تُغلق عند غيابه لكن أي تسريب = تحكم كامل.",
     "steps": [
         {"text": "ولّد رمزاً 32+ حرفاً عشوائياً ثم حدّث config.php و GitHub secret إن لزم.", "code": "openssl rand -hex 24"},
         {"text": "إذا كانت الاستضافة تمنع opcache_invalidate فأعد تشغيل PHP workers بعد التدوير."},
     ]},
    {"id": "R12", "cat": "البيانات", "title": "استراتيجية نسخ احتياطي مجدولة لقاعدة البيانات",
     "why": "الترحيلات (002..009) تشترط نسخة احتياطية أولاً — ولا يوجد cron للنسخ حتى الآن.",
     "steps": [
         {"text": "فعّل نسخ الاستضافة اليومي أو أضف cron mysqldump مع رفع إلى مساحة منفصلة.", "code": "mysqldump --single-transaction dbname | gzip > backup-$(date +%F).sql.gz"},
     ]},
    {"id": "R13", "cat": "الأداء", "title": "توليد Baseline Profile للإطلاق",
     "why": "أول تشغيل لكل شاشة Compose ثقيلة غير محسّن (لا baseline-prof.txt).",
     "steps": [
         {"text": "أضف androidx.benchmark:benchmark-macro-junit4 واكتب BaselineProfileGenerator."},
         {"text": "الهدف: تقليل زمن أول إطار للرئيسية تحت 500ms على جهاز متوسط."},
     ]},
    {"id": "R14", "cat": "المراقبة", "title": "تقرير أعطال محترم للخصوصية (أو Sentry self-hosted)",
     "why": "حالياً لا يُعرف سبب أي انهيار على الأجهزة الفعلية.",
     "steps": [
         {"text": "الخيار المحافظ: Firebase Crashlytics (مع إفصاح Data Safety)، أو Sentry بخادم خاص."},
         {"text": "لا تجمع: نصوص المذكرات/المال/الخزنة — علّم الحقول الحساسة بـ@Redact."},
     ]},
    {"id": "R15", "cat": "الترجمة", "title": "إكمال values-en/strings.xml",
     "why": "الترجمة الحالية ناقصة؛ المستخدم الإنجليزي يرى مفاتيح خاماً في مواضع عديدة.",
     "steps": [
         {"text": "قارن المفاتيح: أخرج الفارغ بين values وvalues-en وأكملها.", "code": "python3 - <<'EOF'\nimport xml.etree.ElementTree as ET\nar={i.get('name') for i in ET.parse('app/src/main/res/values/strings.xml').getroot()}\nen={i.get('name') for i in ET.parse('app/src/main/res/values-en/strings.xml').getroot()}\nprint(sorted(ar-en))\nEOF"},
     ]},
    {"id": "R16", "cat": "الاختبار", "title": "اختبار الاسترجاع من نسخة احتياطية (Backup/Restore drill)",
     "why": "BackupManager موجود لكن لم يُختبر على بيانات حقيقية كبيرة.",
     "steps": [
         {"text": "خذ نسخة من مستودع حقيقي، أعد الاستعادة إلى مجلد جديد، وقارن الملفات بالـchecksums.sha256."},
     ]},
    {"id": "R17", "cat": "البنية", "title": "تفكيك Store.kt إلى وحدات حسب النطاق",
     "why": "2,668 سطراً = أعلى مخاطر صيانة في المشروع.",
     "steps": [
         {"text": "أنشئ domain/usecase/: TasksRepo, MoneyRepo, HabitsRepo — كل وحدة مع interface قابل للاختبار."},
         {"text": "انقل التخزين إلى مخزن مفتاح/قيمة مشفّر (EncryptedSharedPreferences) تدريجياً."},
     ]},
    {"id": "R18", "cat": "الأمان", "title": "تشفير state.json (أو تقسيمه) على الجهاز",
     "why": "كل بيانات المستخدم الحساسة نص صار في filesDir.",
     "steps": [
         {"text": "استخدم نفس مسار VaultCrypto (AES-GCM/Keystore) لملف الحالة أو EncryptedFile."},
     ]},
    {"id": "R19", "cat": "الاستضافة", "title": "تفعيل HTTPS + HSTS + نسخة PHP 8.3 على الخادم",
     "why": "سير العمل يختبر على PHP 8.3؛ الاستضافة قد تشغّل أقدم.",
     "steps": [
         {"text": "php -v على الاستضافة؛ يجب أن يكون 8.3+ ليطابق بيئة الاختبارات."},
     ]},
    {"id": "R20", "cat": "التوثيق", "title": "تحديث handover_state.md بعد كل إصدار",
     "why": "الوثيقة هي عقد التسليم بين الجلسات — اتساقها يمنع فقدان السياق.",
     "steps": [
         {"text": "حدّث قسم «النسخة الحالية» و«التحقق والقيود» يدوياً ضمن قائمة الإصدار."},
     ]},
    {"id": "R21", "cat": "الأداء", "title": "قياس حجم APK وضبط minify/R8",
     "why": "isMinifyEnabled=false حالياً — APK أكبر وأبطأ وأسهل للهندسة العكسية.",
     "steps": [
         {"text": "فعّل R8 تدريجياً مع قواعد ProGuard للمكتبات الانعكاسية (Keystore/JSON).", "code": "./gradlew assembleRelease && ls -lh app/build/outputs/apk/release/"},
     ]},
    {"id": "R22", "cat": "الاختبار", "title": "اختبار بيئة الترقية (Upgrade path) من 0.25.4 → الأحدث",
     "why": "تعدد ملفات الحالة (state.json/accounts.json/device_settings) يخاطر بتلف الترقية.",
     "steps": [
         {"text": "ثبّت 0.25.4، أدخل بيانات، ثم حدّث للأحدث وتحقق من: الحسابات، المحافظ، المذكرات، القفل."},
     ]},
]

# ---------------------------------------------------------------------------
# 5) أسئلة الاستكشاف
# ---------------------------------------------------------------------------

QUESTIONS = [
    {"id": "Q01", "group": "التخيّل المستقبلي", "text": "بعد سنة من اليوم، ما هي الميزة الواحدة التي تريد أن يقول عنها مستخدم «هذا التطبيق غيّر روتيني»؟", "hint": "مثال: أن يحوّل رسائل المصاريف تلقائياً إلى ميزانية جاهزة."},
    {"id": "Q02", "group": "التخيّل المستقبلي", "text": "هل ترى التطبيق أداة شخصية لك وحدك، أم منتجاً ستوزّعه على آخرين (متجر/اشتراكات)؟ وكيف يغيّر ذلك أولوياتك؟", "hint": ""},
    {"id": "Q03", "group": "التخيّل المستقبلي", "text": "أي «كتاب سحري» تتمنى أن يضاف للشبكة الحالية (32 كتاباً) ولماذا؟", "hint": "فكر في فجوة حقيقية في يومك."},
    {"id": "Q04", "group": "التخيّل المستقبلي", "text": "ما الذي تتمنى أن «يفكر فيه» التطبيق نيابة عنك دون أن تطلب (اقتراحات تلقائية ذكية)؟", "hint": ""},
    {"id": "Q05", "group": "التخيّل المستقبلي", "text": "هل تريد لوحة تحكم أم أقوى (تقارير/تنبيهات) أم تكتفي بها للمراقبة فقط؟", "hint": ""},
    {"id": "Q06", "group": "التخيّل المستقبلي", "text": "لو اضطررت لحذف نصف الشاشات الحالية (60+)، ما هي الـ5 شاشات التي ستنجو بالتأكيد؟", "hint": "إجابة هذا السؤال تحدد جوهر المنتج."},
    {"id": "Q07", "group": "أدواتي وروتيني", "text": "ما التطبيقات الخمسة التي تفتحها كل يوم قبل هذا التطبيق؟ (تقويم، بنك، مهام، تواصل...)", "hint": ""},
    {"id": "Q08", "group": "أدواتي وروتيني", "text": "كيف تبدأ يومك عادةً؟ ما أول 30 دقيقة؟ وكيف ينتهي يومك؟", "hint": ""},
    {"id": "Q09", "group": "أدواتي وروتيني", "text": "أين تسجّل مصاريفك اليومية حالياً؟ (تطبيق بنكي، ورقي، لا شيء) وما أكثر شيء يزعجك في طريقة التسجيل؟", "hint": ""},
    {"id": "Q10", "group": "أدواتي وروتيني", "text": "هل تستخدم قوائم مهام/تقويم مشتركة مع أشخاص آخرين (عائلة/عمل)؟ هل تريد مشاركة داخل التطبيق؟", "hint": ""},
    {"id": "Q11", "group": "أدواتي وروتيني", "text": "كم ساعة تقريباً تعمل على: الجوال، الحاسوب، الأجهزة الذكية الأخرى؟ وأيها يستحق مراقبة أفضل؟", "hint": ""},
    {"id": "Q12", "group": "أدواتي وروتيني", "text": "هل لديك عادات دينية/صحية (أذكار، ماء، نوم، رياضة) تتبعها بتطبيق آخر الآن؟ ما الذي ينقصك فيه؟", "hint": ""},
    {"id": "Q13", "group": "تحدياتي اليومية", "text": "ما أكثر مهمة يومية تؤجّلها باستمرار؟ ولماذا برأيك؟", "hint": ""},
    {"id": "Q14", "group": "تحدياتي اليومية", "text": "ما أكبر فوضى رقمية تواجهك؟ (ملفات مبعثرة، صور، إشعارات، كلمات مرور...)", "hint": ""},
    {"id": "Q15", "group": "تحدياتي اليومية", "text": "هل سبق وأن أوقعتك رسالة بنكية/فاتورة في حساب خاطئ؟ كيف تتعامل مع المال متعدد العملات عملياً؟", "hint": ""},
    {"id": "Q16", "group": "تحدياتي اليومية", "text": "ما أكثر شيء يستهلك وقتك على الجوال دون أن تشعر؟ (مقاطع قصيرة، تصفح...)", "hint": "الميزة الحالية: shorts/blocker — هل تخدمك فعلاً؟"},
    {"id": "Q17", "group": "تحدياتي اليومية", "text": "عند انشغالك، ما الذي «ينسى» تماماً من خطتك اليومية؟ (ماء، أذكار، دواء، اتصال...)", "hint": ""},
    {"id": "Q18", "group": "تحدياتي اليومية", "text": "هل تشعر أن التنبيهات تساعدك أم ترهقك؟ كم إشعاراً تصلك تقريباً يومياً؟", "hint": ""},
    {"id": "Q19", "group": "تفاصيل تخصّني", "text": "ما ساعات نشاطك الذروة؟ (صباحاً/مساءً/ليلاً) — لنضبط بها التذكيرات الذكية.", "hint": ""},
    {"id": "Q20", "group": "تفاصيل تخصّني", "text": "هل تفضل التقارير: يومية قصيرة، أسبوعية مركّزة، أم شهرية شاملة؟", "hint": ""},
    {"id": "Q21", "group": "تفاصيل تخصّني", "text": "ما اللغات التي تستخدمها يومياً؟ هل تحتاج واجهة ثنائية (عربي/إنجليزي) بتبديل سريع؟", "hint": ""},
    {"id": "Q22", "group": "تفاصيل تخصّني", "text": "هل لديك أجهزة ذكية أخرى (ساعة، مكبر صوت، تلفاز) تريد ربطها بالتطبيق؟", "hint": ""},
    {"id": "Q23", "group": "تفاصيل تخصّني", "text": "ما ميزانيتك الشهرية التقريبية للبرامج/الاشتراكات؟ وهل تقبل نموذج اشتراك لاحقاً؟", "hint": ""},
    {"id": "Q24", "group": "تفاصيل تخصّني", "text": "ما الشيء الذي يدفعك للتخلي عن تطبيق نهائياً؟ (إعلانات، بطء، تعقيد، خصوصية...)", "hint": ""},
]

# ---------------------------------------------------------------------------
# 6) بنك الـ150 فكرة — كلها مبنية على ملاحظات الكود الفعلية
# ---------------------------------------------------------------------------

IDEAS_RAW = {
    "واجهة المستخدم وتجربة الاستخدام": [
        "شريط بحث عام في الإعدادات (SettingsScreen بلا بحث اليوم — يصعب الوصول لـ20+ خيار).",
        "مسار إعداد أول (Setup checklist) بعد التسجيل: أذونات → هدف يومي → أول مهمة → أول محفظة.",
        "دمج الشاشتين الميتتين: نقل «سجل الإشعارات» كتبويب داخل DeviceNotificationsScreen بدل شاشة منفصلة ميتة.",
        "تحويل Routes.DEVICE الميت إلى مدخل «أدوات الجهاز» حقيقي من ToolsTab أو إزالة تسجيله من NavGraph.",
        "وضع «المبتدئ/المحترف» يخفي الشاشات المتقدمة (Git/Devmode/Tests) عن المستخدم العادي.",
        "إشعارات ذكية بملخص الصباح (المهام المتبقية + الماء + أولوية اليوم) بدل الإشعارات المنفصلة.",
        "شاشة «اليوم» (TodayTab) كقائمة مهام مركّزة بزر واحد لكل إجراء (أقل نقرات).",
        "Widgets أكبر للشاشة الرئيسية: بطاقة مهام اليوم + بطاقة رصيد المحفظة معاً (WidgetCatalog يدعم ذلك).",
        "تحسين اكتشاف الكتب السحرية: فهرس أبجدي + تمييز آخر استخدام + ترتيب ذكي (الأكثر استخداماً أولاً).",
        "بحث داخل TodayTab/StatsTab (البحث موجود في ToolsTab فقط).",
        "Dark/Light حقيقي مستقل عن مزج الألوان الحالي (Theme.kt/Skin.kt) مع معاينة فورية.",
        "دعم Material You (Dynamic Color) على Android 12+ مع بقاء السِكنز المخصصة.",
        "شاشة إنجازات/شارات للسلسلات (streaks) — البنية موجودة (faithFullDays) لكن بلا تمثيل بصري.",
        "شريط تقدّم عام «اكتمال الملف الشخصي» يحفّز إدخال البيانات الناقصة.",
        "لقطات توضيحية داخل التطبيق (coach marks) لأول استخدام كل كتاب سحري.",
        "استبدال أشرطة التبويب السفلية بتبويب «أنا» موحد (الحساب/المسار/الإحصاءات مبعثرة اليوم بين ACCOUNT/PATH/STATS).",
        "عرض «الميزانية المتبقية لهذا الشهر» مباشرة في رأس MoneyScreen (الموجود حالياً في MoneyPro).",
        "إعادة تصميم AuthGateScreen كصفحة خطوات (wizard) بدل نموذج واحد مزدحم.",
        "دعم اللقطات السريعة: ضغط مطوّل على أيقونة التطبيق → إضافة مهمة/مصروف (App Shortcuts).",
        "تقليل الحشوة البصرية في V3Hero/StatTile (الكثافة العالية ترفع الإجهاد المعرفي).",
        "«وضع القراءة» للمذكرات والكتب (مسافة أسطر/خط أوسع) في JournalEditorScreen.",
        "تأكيد بصري فوري (haptic + sound) عند كل حفظ ناجح — SoundFx موجود لكن غير موصول بكل الأحداث.",
    ],
    "ميزات جديدة": [
        "استيراد تلقائي للمعاملات من إشعارات البنك (NotificationCollectorService موجود — يُبنى عليه تدفّق تلقائي للمال).",
        "ميزانيات بالظرف (envelope budgeting) داخل MoneyProScreen.",
        "تكرار المهام الذكي (كل يوم عمل، كل يومين بعد الإنجاز...) — التكرار الحالي بسيط.",
        "وضع «تخطيط الأسبوع» (weekly planning session) يجمع المهام والعادات في شاشة واحدة.",
        "دفتر ديون تشاركي (مشاركة دين مع جهة اتصال عبر رابط).",
        "تقارير PDF شهرية للمال/العادات (قابلة للمشاركة).",
        "أرشفة تلقائية للمهام المكتملة بعد 30 يوماً (تقليل الازدحام).",
        "محرك قواعد إشعارات متقدم (if-then): «إذا وصل إشعار بنك X فسجّل مصروفاً تلقائياً» — القواعد موجودة جزئياً (matchingNotificationRule).",
        "تكامل التقويم (Calendar Provider) لعرض المواعيد في TodayTab.",
        "وضع الطوارئ: بطاقة معلومات طبية/اتصالات مهمة على الشاشة القفل.",
        "سلاسل عادات مرئية (habit chains) تربط الماء+النوم+الرياضة في شريط واحد.",
        "لعبة «الغزوات» مع أصدقاء حقيقيين (Raids موجودة لكن بلا دعوات/محادثة).",
        "متجر سمات حقيقية (SkinScreen حالياً اختيار لون فقط).",
        "مساعد صوتي بسيط: «سجّل مصروف 5 ريال» عبر RecognizerIntent.",
        "قراءة الفواتير (OCR) من الكاميرا إلى عملية مالية.",
        "وضع السيارة/السفر: تعليق التذكيرات تلقائياً حسب الموقع/الاتصال.",
        "نسخ احتياطي كامل مشفّر لجميع بيانات التطبيق (لا Git فقط) مع استعادة كاملة.",
        "سجل نشاط كامل (audit log) لكل تعديل مالي/مذكرة للرجوع.",
        "وضع «إنجاز جماعي» للعائلة: أهداف ماء/رياضة مشتركة.",
        "تصدير المذكرات كـ EPUB/Markdown منظم.",
        "محرك اقتراحات أهداف أسبوعية بناءً على تاريخ الإنجاز (StatsScreen يملك البيانات).",
        "شاشة «خلاصة السنة» (Year in Review) مع رسوم بيانية.",
        "دعم Samsung Watch/Wear OS حقيقي (WatchScreen موجود للساعة المخصصة فقط).",
        "بطاقات مشاركة (Share cards) للإنجازات على شبكات التواصل.",
    ],
    "الأداء": [
        "تفكيك state.json: قراءة/كتابة جزئية لكل نطاق (المال وحده قد يتجاوز مئات KB).",
        "تأجيل تحميل عناصر Git book (lazy) — الصفحات الـ13 تُبنى كلها في gitState.",
        "Baseline Profiles للشاشات الثقلية (Home/Money/Git book) — قياس أول إطار <500ms.",
        "استبدال القوائم غير المحدودة بـpagination (سجل الإشعارات/المعاملات).",
        "ضغط الصور المدخلة (MediaVault) وإنشاء thumbnails بدل فتح الأصول الأصلية.",
        "Memoization لحسابات الرصيد اليومية (moneyToday تُحسب في كل إعادة تركيب).",
        "نقل تحليل JSON من主线 إلى Dispatchers.IO بشكل موحد (Api.kt يفعلها جزئياً).",
        "تقليل recomposition: تحويل Store fields إلى StateFlow مجزّأة بدل mutableStateOf عملاقة.",
        "تفعيل R8 minify + resource shrinking (معطّل حالياً).",
        "ProGuard rules + measurement عبر APK Analyzer قبل كل إصدار.",
        "Cache محلي لبيانات اللوحة (forum/shop/rewards) مع invalidation ذكي.",
        "إعادة استخدام الاتصالات (HttpURLConnection جديد لكل طلب — استخدم connection pooling عبر OkHttp).",
        "قياس startup time في DevmodeScreen كأداة داخلية دائمة.",
        "WebP تلقائي لكل الصور المستقبلية (بعض الأصول PNG).",
    ],
    "الذكاء الاصطناعي": [
        "مساعد «نور» حقيقي: LLM عبر API مع ذاكرة سياق من مهام/عادات المستخدم (Onboarding يقدّم الشخصية).",
        "اقتراح تلقائي لأولويات المهام بناءً على وقت الإنجاز التاريخي.",
        "تلخيص يومي تلقائي من المذكرات (يحتاج خصوصية: معالجة على الجهاز أولاً).",
        "تصنيف تلقائي للمعاملات المالية من النص (WalletTxParser قاعدة جيدة).",
        "كشف الشذوذ في الإنفاق («إنفاقك اليوم أعلى 30% من متوسطك»).",
        "توليد خطط تعلّم مخصّصة (LearnScreen + LearningPrompt قابلان للربط بـLLM).",
        "مساعد إعدادات: «أريد النوم مبكراً» → يقترح تعديل التنبيهات تلقائياً.",
        "توليد تمارين مخصّصة حسب التجهيز المتاح (WorkoutPlans).",
        "إجابات على أسئلة الكتاب من محتوى المستخدم (RAG على المذكرات/الكتب).",
        "تنبؤ أسبوعي بالإنجاز («احتمال إكمال خطتك 62%») لتعديل الأهداف.",
        "صياغة تلقائية لرسائل المنتدى/الديون المهذبة.",
        "مساعد اختبار ذاتي: يقترح اختبارات يدوية جديدة بناءً على آخر تغييرات الكود.",
        "ترجمة فورية للمذكرات ثنائية اللغة.",
        "«ذكاء البطارية»: جدولة المهام الثقيلة/التحديثات في أوقات الشحن.",
    ],
    "الأتمتة": [
        "أتمتة الإصدارات: سكربت واحد يرفع versionName + يولّد panel data + zip + وسم (حلّت مشكلة 3 فشلات).",
        "GitHub Action لاختبار Lighthouse على لوحة التحكم مع كل PR.",
        "مزامنة ليلية تلقائية (WorkManager) مع تقرير صباحي بالفشل/النجاح.",
        "قواعد أتمتة المهام: «المهمة المتأخرة 3 أيام تُرفع أولويتها تلقائياً».",
        "تنظيف تلقائي للإشعارات القديمة (cleanup موجود جزئياً — يُفعَّل افتراضياً).",
        "تصدير بيانات أسبوعي تلقائي إلى مجلد المستخدم (SAF).",
        "إغلاق تلقائي للمهام المتكررة المنجزة عند منتصف الليل.",
        "جدولة نسخ احتياطي من الخادم (cron على الاستضافة) مع إشعار بالنتيجة.",
        "توليد تقرير CI أسبوعي يُرسل للبريد (نجاح/فشل/زمن البناء).",
        "أتمتة الرد على استفسارات المنتدى الشائعة (مقترحات جاهزة للمشرف).",
        "تحديث تلقائي لأسعار العملات (money متعدد العملات يحتاج أسعاراً — API مجاني).",
        "تفعيل/تعطيل الإشعارات حسب وضع التركيز في النظام (Do Not Disturb access).",
        "روبوت استيراد من تطبيقات أخرى (CSV من تطبيقات المهام الشهيرة).",
        "إغلاق حلقة التذاكر: كل فشل مزامنة يفتح بطاقة تشخيص تلقائياً.",
    ],
    "الأمان والخصوصية": [
        "تشفير state.json كامل (VaultCrypto أثبت النمط — وسّعه لكل البيانات).",
        "قفل بالبصمة للخزنة موجود — أضفه للمذكرات/المال اختيارياً.",
        "مصادقة ثنائية حقيقية للحساب (TOTP مبني في core/security/Totp — فعّله للخادم).",
        "إخفاء المبالغ في الشاشة الرئيسية (privacy mode) — سريع للنظرة العامة.",
        "مراجعة أذونات دورية داخل التطبيق (شاشة تعرض ما مُنح ولماذا).",
        "عزل بيانات الحسابات المتعددة تشفيراً (الآن ملفات منفصلة بلا تشفير).",
        "إشعار عند تسجيل دخول من جهاز جديد (DevicesScreen يملك البيانات).",
        "سجل جلسات نشطة مع إمكانية الإنهاء عن بعد.",
        "Auto-lock تلقائي بعد خلفية X دقائق (AppLockGate موجود — أضف مؤقّت إعدادي).",
        "منع لقطات الشاشة للخزنة (FLAG_SECURE).",
        "تدوير رموز API تلقائياً (appToken/deviceUid).",
        "سياسة احتفاظ بالبيانات: حذف تلقائي للمذكرات القديمة (> سنة) اختيارياً.",
        "فحص SSL pinning لنطاق الخادم (منع MITM على الشبكات العامة).",
        "«وضع الضيف» مؤقت يخفي البيانات الحساسة دون تسجيل خروج.",
        "تقرير خصوصية داخل التطبيق يشرح كل إذن بلغة بسيطة (RightsScreen قابل للتوسعة).",
        "أمان النسخ الاحتياطية: تشفير Zip + كلمة مرور (BackupManager).",
    ],
    "المزامنة والخادم": [
        "Offline-first حقيقي: طابور عمليات (outbox) مع إعادة المحاولة عند العودة — sync.php ينتظر ذلك.",
        "حل تعارضات مزامنة واضح (last-write-wins اليوم مخفي — اعرض التعارض للمستخدم).",
        "ضغط payload المزامنة (gzip) — بعض الحمولات نصوص طويلة.",
        "WebSocket/SSE للتحديثات الفورية (المنتدى/ال raids).",
        "شريط حالة اتصال دائم (متصل/آخر مزامنة/فشل) في شاشة الحساب.",
        "بوابة /api/v1 موحّدة (gateway موجود جزئياً) — ألغِ التفرعات if (gateway) المتناثرة في Api.kt.",
        "إعادة كتابة auth.php مع rate-limiting أقوى (login_throttle جديد — وسّعه لكل endpoints).",
        "دعم المرفقات في المنتدى (صور مضغوطة).",
        "نسخ احتياطي سحابي اختياري (Supabase/WebDAV) لمن لا يملك خادم Y-Dimensions.",
        "تقرير صحة الخادم من التطبيق (DiagnosticsScreen → diagnostics.php).",
        "دعم عدة بيئات (staging/production) في config/environments.json مع تبديل سهل.",
        "إشعارات push حقيقية (FCM أو ntfy self-hosted) بدل الاستعلام الدوري.",
        "API عام موثّق (OpenAPI) للوحة الأم — PanelApiPage يوثّقه يدوياً اليوم.",
        "اختبار حمل بسيط للـsync (k6) ضمن CI الشهري.",
    ],
    "بنية الكود والجودة": [
        "تفكيك Store.kt (2,668 سطراً) إلى TasksRepo/MoneyRepo/HabitsRepo + use-cases قابلة للاختبار.",
        "إدخال حقن التبعيات (Hilt أو manual DI) لفصل Api/Store عن Composables.",
        "استبدال HttpURLConnection بـOkHttp/Retrofit + Moshi (أو kotlinx.serialization).",
        "توحيد معالجة الأخطاء: Result<T> sealed class بدل exceptions المتفرقة.",
        "رفع التغطية: اختبارات MoneyMath/Store أولًا (خط النار المالي).",
        "Detekt + ktlint في CI (الشيفرة 38k سطراً بلا فاحص أسلوب).",
        "توثيق KDoc للواجهات العامة (الأسماء وحدها لا تكفي بعد 6 أشهر).",
        "حذف الكود الميت: SnapshotBackend legacy، المسارات غير المستعملة، الـimports الميتة (git history يظهر جولات حذف سابقة).",
        "فصل module للميزات (feature:gitbook كـandroid library مستقل).",
        "مخطط قاعدة بيانات للمستقبل: Room للبيانات العلائقية (المهام/المعاملات) بدل JSON.",
        "استخدام kotlinx-datetime بدل java.time المتداخل يدوياً في Store.",
        "واجهات Repository قابلة للمحاكاة لاختبارات التكامل (لا اختبارات UI حقيقية اليوم).",
        "سياسة إصدارات semantic + changelog generated من Conventional Commits.",
        "اختبارات screenshot (Paparazzi) لحماية نظام V3 من الانهيار البصري.",
        "عقد API موحد بين التطبيق والخادم (JSON Schema tests في الطرفين).",
        "مراجعة أداء دورية (Macrobenchmark) ضمن دورة الإصدار.",
    ],
    "النمو والانتشار": [
        "صفحة هبوط بسيطة للمنتج (README فقط اليوم).",
        "فيديو تعريفي 60 ثانية من mockups ui-map.",
        "نموذج انتظار (waitlist) لجمع أول 100 مستخدم مهتم.",
        "حزمة Play Store: Data Safety + privacy policy (لا يوجد نص قانوني جاهز).",
        "برنامج إحالة (invite a friend) داخل اللعبة/المكافآت.",
        "دعم اللغات: التركية/الإندونيسية (جماهير المحتملة للتطبيقات الإنتاجية).",
        "تفعيل Firebase App Distribution لنسخ تجريبية سريعة.",
        "استطلاع رأي داخل التطبيق بعد 7 أيام استخدام.",
        "شراكات محتوى: خطط تعلّم جاهزة من مصادر مفتوحة (learn/).",
        "مدونة تقنية توثّق رحلة البناء (SEO + ثقة).",
    ],
    "إمكانية الوصول": [
        "contentDescription لكل الأيقونات (حالياً null في أغلب الشاشات).",
        "دعم قارئ الشاشة TalkBack: ترتيب التركيز ومنطق RTL في MagicBookCard.",
        "أحجام خط ديناميكية (Font Scale) دون كسر التخطيط — اختبر على 200%.",
        "تباين ألوان أعلى في النغمات الثانوية (Theme.kt) وفق WCAG AA.",
        "أوضاع مبسطة (Simple mode): عناصر أكبر ونصوص أوضح لكبار السن.",
        "اختصارات TalkBack مخصصة للإجراءات السريعة (إضافة مهمة/ماء).",
    ],
}


def build_ideas():
    out = []
    i = 1
    for cat, items in IDEAS_RAW.items():
        for text in items:
            out.append({"id": f"I{i:03d}", "cat": cat, "text": text})
            i += 1
    return out


# ---------------------------------------------------------------------------
# 7) موديول اللوحة الأم / الـBackend
# ---------------------------------------------------------------------------

ADMIN_MODULES = {
    "tables": [
        {"id": "T01", "name": "users", "src": "migrations/001_init.sql", "desc": "الجدول الموحد لكل التطبيقات — أي تغيير يجب أن يتوافق مع قاعدة لوحة الأم (لا جدول مستخدمين خاص)."},
        {"id": "T02", "name": "admin/developer_accounts", "src": "migrations/002_admin.sql", "desc": "المشرفون والمطورون وصلاحياتهم (devmode tests تعتمد عليه)."},
        {"id": "T03", "name": "devices", "src": "migrations/003_devices.sql", "desc": "الأجهزة المرتبطة بالحسابات (deviceUid + آخر ظهور + سحب الوصول)."},
        {"id": "T04", "name": "devmode/tests", "src": "migrations/004_devmode.sql", "desc": "نتائج اختبارات المطور اليدوية المرفوعة من التطبيق."},
        {"id": "T05", "name": "journal", "src": "migrations/005_journal.sql", "desc": "المذكرات المزامنة (JournalSync)."},
        {"id": "T06", "name": "learning plans", "src": "migrations/006_learning.sql", "desc": "الخطط التعليمية المرفوعة (learning.php upload/ready)."},
        {"id": "T07", "name": "reward_tasks", "src": "migrations/007_reward_tasks.sql", "desc": "مهام المكافآت والمطالبات (rewards.php list/claim)."},
        {"id": "T08", "name": "money currencies", "src": "migrations/008_money_currencies.sql", "desc": "عملة وملاحظة ومصدر السجل المالي (يجب أن يعكس عملات المحافظ: YER/SAR/USD...)."},
        {"id": "T09", "name": "login_throttle + password_resets", "src": "migrations/009_security.sql", "desc": "تحصين الدخول واسترجاع كلمة المرور (SHA-256، 30 دقيقة، مرة واحدة)."},
    ],
    "endpoints": [
        {"id": "E01", "name": "auth.php (register/login/forgot/logout)", "desc": "المصادقة الأساسية + استرجاع كلمة المرور (SMTP ناقص)."},
        {"id": "E02", "name": "sync.php", "desc": "مزامنة الحالة الكاملة (state.json) — أكبر نقطة تكامل."},
        {"id": "E03", "name": "forum.php", "desc": "المنتدى (threads/posts/new)."},
        {"id": "E04", "name": "shop.php", "desc": "المتجر (list/buy)."},
        {"id": "E05", "name": "rewards.php", "desc": "المكافآت (list/claim/send_code/verify_email)."},
        {"id": "E06", "name": "raids.php", "desc": "الغزوات (info/checkin)."},
        {"id": "E07", "name": "license.php", "desc": "تفعيل التراخيص."},
        {"id": "E08", "name": "vault.php", "desc": "خزنة الخادم (GET/POST/DELETE client items)."},
        {"id": "E09", "name": "devices.php", "desc": "الأجهزة (list/revoke)."},
        {"id": "E10", "name": "content.php", "desc": "مانيفست المحتوى الديناميكي (manifest)."},
        {"id": "E11", "name": "devmode.php", "desc": "حالة المطور والاختبارات (verify developer_accounts)."},
        {"id": "E12", "name": "diagnostics.php", "desc": "مطابقة التشخيص (match)."},
        {"id": "E13", "name": "learning.php", "desc": "رفع/جاهزية خطط التعلم."},
        {"id": "E14", "name": "announcements.php", "desc": "الإعلانات."},
        {"id": "E15", "name": "requirements.php", "desc": "متطلبات التطبيقات."},
        {"id": "E16", "name": "gateway /api/v1/*", "desc": "بوابة لوحة الأم (X-App-Token): auth/sync/forum/shop/devices/licenses/status/devmode."},
    ],
    "features": [
        {"id": "F01", "name": "لوحة التحكم 18 تبويباً", "desc": "server/public/panel/index.php — أي شاشة جديدة في التطبيق تحتاج تبويب/عمود مقابل."},
        {"id": "F02", "name": "releases.json", "desc": "مصدره config/releases.json (لا تعدّل المولَّد مباشرة — سبب فشل سابق)."},
        {"id": "F03", "name": "حزمة الأم-لوحة ZIP", "desc": "docs/mother-panel/y-dimensions-mother-panel.zip — توليد حرفي (ZIP_STORED) منذ إصلاح الانحراف."},
        {"id": "F04", "name": "لوحة y-dimensions التابعة", "desc": "server/public/boards/y-dimensions/ + MAP.json — تُثبَّت بـ mother_panel.install.map."},
        {"id": "F05", "name": "بيئات التشغيل", "desc": "config/environments.json (apiBaseUrl) ينعكس على APK و panel/data."},
        {"id": "F06", "name": "اختبارات اللوحة", "desc": "panel_security_test.php + panel_browser_test.cjs + panel_integration_test.py — أي تغيير API يجب أن يحدّثها."},
    ],
}


# ---------------------------------------------------------------------------
# 8) تجميع data.js
# ---------------------------------------------------------------------------

def main():
    screens = build_screens_block()
    ideas = build_ideas()
    assert len(ideas) == 150, f"expected 150 ideas, got {len(ideas)}"
    data = {
        "meta": {
            "app": "Y- Dimensions",
            "version": "0.25.6 (versionCode 32)",
            "builtFrom": "ui-map.json (92 شاشة) + تحليل الشيفرة الفعلي (37,799 سطراً Kotlin)",
            "generatedAt": "2026-12-05",
        },
        "evaluation": EVALUATION,
        "critique": CRITIQUE,
        "screens": screens,
        "popups": [
            {"id": f"P{i:02d}", "n": i, "name": n, "file": f, "host": h, "role": r, "testGuide": [t]}
            for i, (n, f, h, r, t) in enumerate(POPUPS, 1)
        ],
        "requirements": REQUIREMENTS,
        "questions": QUESTIONS,
        "ideas": ideas,
        "ideaCategories": list(IDEAS_RAW.keys()),
        "adminModules": ADMIN_MODULES,
    }
    OUT.write_text(
        "// بيانات موقع الخطة التفاعلي — مولّدة آلياً من tools/build_data.py (لا تعدّل يدوياً)\n"
        "window.YD_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")
    print(f"screens={len(screens)} popups={len(POPUPS)} ideas={len(ideas)} "
          f"requirements={len(REQUIREMENTS)} questions={len(QUESTIONS)}")


if __name__ == "__main__":
    main()
