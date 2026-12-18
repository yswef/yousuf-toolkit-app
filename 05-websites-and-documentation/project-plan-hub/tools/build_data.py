#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""يبني data.js لموقع الخطة التفاعلي من مصادر حقيقية:

1. ui-map.json (الجرد الكامل للواجهات والعناصر — 95 شاشة + 24 مكوّناً).
2. تحليل الكود الفعلي (الشاشات الميتة، God classes، التبعيات، الترحيلات، نقاط API).
3. محتوى تحريري مكتوب يدوياً مبني على فحص المصدر (تقييم، نقد، متطلبات، أسئلة، بنك أفكار قابل للتوسع).

التشغيل: python3 05-websites-and-documentation/project-plan-hub/tools/build_data.py  (يولّد ../data.js)
"""

import json
import re
import sys
from collections import deque
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from book_categories import BOOK_CATEGORIES, BOOK_JSON_TEMPLATE, render_md as render_book_md  # noqa: E402
from requirements_guidance import enrich_requirements  # noqa: E402
from wild_ideas_data import APP_BRIEF, WILD_IDEAS  # noqa: E402
from wild_ideas_extensions import FUTURE_WILD_IDEAS  # noqa: E402

WILD_IDEAS.extend(FUTURE_WILD_IDEAS)

ROOT = Path(__file__).resolve().parents[3]
UI_MAP = ROOT / "05-websites-and-documentation/project-plan-hub/ui-map.json"
OUT = Path(__file__).resolve().parents[1] / "data.js"

# ---------------------------------------------------------------------------
# 1) الشاشات من ui-map.json + مسارات الوصول الفعلية
# ---------------------------------------------------------------------------

# الأهمية: ترتيب يدوي للشاشات الجوهرية ثم تُلحق البقية حسب نوعها.
PRIORITY = [
    "HomeScreen", "AuthGateScreen", "RegisterScreen", "OnboardingScreen", "IntroScreen",
    "ToolsTab", "QuickAddSheet", "TasksScreen", "MoneyScreen", "WaterScreen",
    "SettingsScreen", "AccountScreen", "StatsScreen", "PathScreen", "TodayTab",
    "AchievementsScreen", "AuditLogScreen",
    "VaultScreen", "JournalScreen", "WorkoutsScreen", "FaithScreen", "SleepScreen",
    "TasksProScreen", "WalletsScreen", "DeviceUsageScreen",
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
    "HomeScreen": "الحاوية الأم: 4 تبويبات سفلية قابلة لإعادة الترتيب من الإعدادات (اليوم/المهام/المال/الأدوات — الرئيسية ثابتة أولاً) + زر + للإضافة السريعة + شريط علوي بالحساب والإعدادات. الكود: feature/home/HomeScreen.kt.",
    "AuthGateScreen": "بوابة الدخول المبسّطة (0.26.0): حقلان فقط (اسم المستخدم + كلمة المرور) والتبديل دخول/تسجيل — إعدادات الخادم ورمز التطبيق مدمجة في الكود (store.serverUrl/appToken) ولا تظهر للمستخدم. الكود: feature/auth/AuthGateScreen.kt + core/net/Api.kt.",
    "ToolsTab": "شبكة الكتب السحرية مع بحث فوري وإخفاء حسب المزاج (moodHiddenRoutes)، ومجموعة «أدوات الجهاز» تبدأ بمدخل حقيقي «أدوات الجهاز» (Routes.DEVICE)، ووضع المبتدئ يخفي Git/Devmode/Tests. الكود: feature/home/ToolsTab.kt + Books.kt.",
    "QuickAddSheet": "BottomSheet للإضافة السريعة (مهمة/عملية مالية/ماء/مذكرة) من زر + العائم، مع تأكيد صوتي+اهتزازي (Feedback) عند الحفظ. الكود: feature/home/QuickAdd.kt.",
    "VaultScreen": "خزنة مشفرة AES-GCM عبر AndroidKeyStore (VaultCrypto) مع قفل بصمة/رمز. الكود: feature/vault + core/security.",
    "GitBookScreen": "مركز كتاب Git المستقل (13 صفحة) مع حالة مشتركة GitBookState ودعم .rmpatch وحسابات GitHub متعددة — محجوب في وضع المبتدئ. الكود: feature/gitbook/.",
    "NotiflogScreen": "ندمجت في 0.26.0 كتبويب «السجل» داخل DeviceNotificationsScreen وأُزيل تسجيلها من NavGraph — لم تعد شاشة مستقلة ميتة.",
    "SleepScreen": "النوم: ساعات يدوية + هدف + متوسط أسبوع — أُضيف في 0.25.8 «استشعار جودة النوم» (SleepSenseService: حركة/مقاطعات شاشة/ضجيج اختياري → درجة 0-100 + تسجيل الساعات تلقائياً).",
    "JournalEditorScreen": "محرر المذكرات — شريط أدوات سفلي ثابت (تنسيق/رسم/صورة/تسجيل/ملصقات/خلفية/خطوط/ألوان + حفظ) فوق سطح مرفوع، وضع القراءة (مسافات أوسع وخط أكبر)، وخلفيات بيئات أنمي مولّدة (مكتب الغروب/سطح النجوم).",
    "JournalScreen": "قائمة المذكرات + بحث + تحليل المزاج + مزامنة. أُضيف «📥 استرداد من MyDiary» (MyDiaryImporter.kt): يقرأ ملف التصدير النصي لتطبيق MyDiary (تواريخ عربية/هندية + عنوان اختياري + نص) ويستورد المذكرات الأقدم أولاً بالتوقيت الأصلي مع تخطّي المكرر.",
    "AdhkarScreen": "الأذكار — أُعيد بناؤها بالكامل بأسلوب المعاينة: بطاقتان «أذكار الصباح 🌅 / أذكار المساء 🌙» مستقلتان (تُفتحان مباشرة من الصفحة الرئيسية)، شريط «🎧 استمع» يحوّل نص الذكر إلى صوت عربي (TTS)، «الذكر N من M» بنقاط تقدّم، عدّاد دائري كبير لكل ذكر مع «متابعة»، ومفضلة بالنجوم مع بحث.",
    "SkinScreen": "المظهر: صفحة الثيمات — 15 ثيم (5 مجانية + 10 مميزة تُفعَّل بالترخيص) ببطاقات تدرّج + الرمز الشخصي، وكل ثيم يغيّر زوايا وأشكال الواجهات (ThemeStyle → Shapes).",
    "DeviceScreen": "أداة الجهاز الكاملة بـ6 تبويبات — منذ 0.26.0 أصبح المسار Routes.DEVICE مدخلاً حقيقياً من ToolsTab («أدوات الجهاز»)، والمغلّفات تُستخدم كذلك (Blocker/Firewall/Vault بـ showTabs=false).",
    "MoneyScreen": "الكود: feature/money/MoneyScreen.kt. في الشاشة الكاملة يفتح زر (⋮) حوار قائمة الأدوات؛ بعد الاختيار يعرض MoneyToolsHost واجهة الأداة داخل Dialog يغطي الشاشة (feature/money/MoneyTools.kt)، لا عبر مسار MoneyProScreen مستقل.",
    "AchievementsScreen": "الإنجازات والشارات (جديدة 0.26.0): ميداليات برونزية/فضية/ذهبية للسلاسل الحقيقية (نشاط/ماء/إيمان/مهام/مذكرات/رياضة/مال) مع تقدّم كل شارة + زر مشاركة كل شارة كنص. الكود: feature/rewards/AchievementsScreen.kt.",
    "EmergencyScreen": "بطاقة الطوارئ (جديدة 0.26.1): فصيلة الدم/الحساسية/الأمراض المزمنة/الأدوية/أرقام الطوارئ/ملاحظات — تُحفظ على الجهاز في extras من نوع emergency. الكود: feature/emergency/EmergencyScreen.kt.",
    "StatsTab": "الإحصاءات: تقدّم اليوم + أسبوع النشاط + المال + بحث شامل (مهام/مال/مذكرات) + «تقرير الشهر PDF» (MonthlyReport.kt: مال/عادات/نوم/مهام/مذكرات). الكود: feature/home/StatsTab.kt + feature/reports/MonthlyReport.kt.",
    "AuditLogScreen": "سجل النشاط (جديد 0.26.0): كل تعديل مالي أو مذكرة (إضافة/تعديل/حذف) موثّق بالوقت والتفاصيل (آخر 500 قيد). الكود: feature/settings/AuditLogScreen.kt.",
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
                # المعاينات كلها RTL والبيانات مكتوبة LTR — عكس x يجعل الأزرار المرقمة فوق عناصرها
                "x": 100 - el.get("x", 50),
                "y": el.get("y", 50),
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
            "html": s.get("html", "") or "",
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
            "html": s.get("html", ""),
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
    ("Tasks month calendar", "feature/tasks/TasksScreen.kt (CalendarDialog)", "tasks",
     "تقويم شهر كامل داخل نافذة: نقاط على الأيام ذات المهام، واليوم مميز، وتحته مهام اليوم المحدد مع إكمال مباشر.",
     "افتح المهام ← (⋮) ← تقويم الشهر؛ تنقّل بين الشهرين، اضغط يوماً فيه مهام وتحقق من ظهورها أسفل التقويم مع نقاط على الخلايا."),
    ("Tasks pomodoro dialog", "feature/tasks/TasksScreen.kt (PomodoroDialog)", "tasks",
     "مؤقت بومودورو (عمل/راحة + جولات) يعمل باستمرار حتى بعد إغلاق النافذة (الحالة مرفوعة لشاشة المهام).",
     "ابدأ المؤقت وأغلق النافذة ثم أعد فتحها؛ يجب أن يستمر العدّ. اختبر +5/-5 دقائق والتصفير وتبدّل العمل/الراحة تلقائياً."),
    ("Tasks filter dialog", "feature/tasks/TasksScreen.kt (FilterDialog)", "tasks",
     "تصفية المهام: تصنيف (كل التصنيفات + القيم المستعملة) وتاريخ (الكل/اليوم/أمس/الأسبوع/مخصص بمنتقي تاريخين).",
     "طبّق تصنيفاً وتاريخاً مخصصاً؛ يجب أن تتغير القائمة فوراً وتظهر شرائح مفعّلة قابلة للإزالة بضغطة."),
    ("Tasks multi-select bar", "feature/tasks/TasksScreen.kt (selection mode)", "tasks",
     "وضع التحديد المتعدد: عدّاد + تحديد الكل + إكمال المحددة + حذف المحددة + إغلاق.",
     "فعّل «تحديد متعدد» من (⋮)، حدد 3 مهام، اضغط إكمال ثم أعد مع حذف؛ يجب أن يعملا جماعياً مع بقاء التراجع عند الحذف الفردي فقط."),
    ("Money flip chart cards", "feature/money/MoneyStats.kt", "money",
     "بطاقتان دائريتان في تبويب الإحصاءات: رسم دائري للتصنيفات + مجموع؛ الضغط يقلب البطاقة لقائمة التصنيفات الملوّنة.",
     "بدّل الفترة (يوم/أسبوع/شهر/سنة) واقلب كل بطاقة؛ يجب أن يتغير الرسم والمجموع فوراً ويظهر «لا حركات» للفراغ."),
    ("MoneyToolsMenuDialog", "feature/money/MoneyScreen.kt", "MoneyScreen",
     "حوار AlertDialog يفتحه زر (⋮) في شاشة المال: المشتريات المرغوبة، المصروفات المتكررة، أهداف الادخار، مصارفة العملة، التحويل بين المحافظ، الميزانية، أسعار المنتجات، خطط الوجبات، محوّل الوحدات، وإعدادات نطاق الأرصدة. اختيار أداة يغلق القائمة ثم يمرر مفتاحها إلى MoneyToolsHost؛ لا يوجد مسار MoneyProScreen مستقل.",
     "افتح MoneyScreen ثم (⋮) «أدوات المال»؛ تحقق من ظهور الأدوات التسع وإعدادات نطاق الأرصدة. اختر كل أداة وتأكد من إغلاق قائمة الخيارات وفتح نافذة الأداة؛ اختبر إعدادات النطاق منفصلة ثم أغلق الحوارات."),
    ("MoneyToolDialog", "feature/money/MoneyTools.kt", "MoneyScreen",
     "MoneyToolsHost يفتح حواراً يغطي الشاشة للأداة المختارة: wishlist/recurring/savings/currency/transfer/budget/products/meals/units. أداة الميزانية تعرض حد الفئة ومصروف الشهر الحالي وشريط الاستهلاك فقط؛ الترحيل والتحذير غير متحققين (R33). تكلفة خطة الوجبة تحفظ حالياً كـExtraRecord لا كقيد ledger؛ هذه حقيقة توثيقية خارج نطاق R33.",
     "من MoneyScreen افتح قائمة (⋮)، اختر كل أداة وتحقق من عنوانها ومحتواها وزر الإغلاق. في الميزانية اختبر إضافة/حذف حد فئة، وسجّل أن الترحيل والتحذير ما زالا مفتوحين في R33؛ في خطة الوجبة تحقق من وصف التخزين فقط ولا تعتبر تسجيل ledger جزءاً من معيار القبول."),
    ("MoneySettingsDialog", "feature/money/MoneyScreen.kt", "MoneyScreen",
     "حوار AlertDialog «إعدادات المال» من قائمة أدوات المال؛ يبدّل نطاق الحساب بين كل المحافظ والمحفظة الافتراضية فقط، دون فتح شاشة مستقلة.",
     "افتح MoneyScreen ← (⋮) ← إعدادات نطاق الأرصدة؛ بدّل النطاق، أغلق الحوار ثم تحقق من أن ملخص الرصيد والفلاتر يعكسان الاختيار. لا تخلط هذا الحوار بقائمة الأدوات أو MoneyToolsHost."),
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
            "مفتاح توقيع اختبار 07-development-tools/ci/test-signing.p12 داخل المستودع — مقبول كخطة طوارئ لكنه يصبح خطراً إن نُسي في إنتاج.",
            "صلاحيات سياسة Google Play خطرة: Accessibility (حجب)، NotificationListener، READ_SMS، UsageAccess، تثبيت APK مباشر (UpdaterScreen) — كلها أسباب رفض شائعة.",
        ]},
        {"area": "الأداء", "points": [
            "كل البيانات في الذاكرة كـmutableStateOf داخل كائن واحد — قوائم كبيرة (إشعارات/معاملات) تعني إعادة تركيب واسعة.",
            "لا Baseline Profiles ولا benchmark module؛ أول تشغيل لكل شاشة Compose ثقيلة غير محسّن.",
            "الصور (webp/png) بلا تحميل كسول منظم خارج Coil (RemoteImage مخصص للساعة فقط).",
        ]},
        {"area": "المنطق والموثوقية", "points": [
            "أُصلحت الشاشتان الميتتان في 0.26.0: Routes.DEVICE مدخل حقيقي من ToolsTab، وسجل الإشعارات تبويب داخل DeviceNotificationsScreen.",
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
    {"id": "R01", "cat": "التوقيع والإصدار", "title": "التحقق من توقيع إنتاجي آمن لتحديثات APK",
     "why": "قد يستخدم CI مفتاح الاختبار العام إذا كانت أسرار التوقيع غير موجودة؛ هذا لا يثبت ما إذا كان مفتاح الإنتاج قد أُعدّ بالفعل.",
     "steps": [
         {"text": "افحص إعداد GitHub Secrets دون طباعة القيم. إذا كانت الأسرار الأربعة موجودة، لا تغيّرها؛ وإن نقصت، أنشئ Keystore خارج المستودع."},
         {"text": "أضف KEYSTORE_B64 وKEYSTORE_PASSWORD وKEY_ALIAS وKEY_PASSWORD إلى GitHub Actions Secrets؛ لا تحفظ ملف المفتاح أو كلمة مروره في Git."},
         {"text": "شغّل بناء إصدار تجريبي، وتأكد من غياب تحذير مفتاح الاختبار ومن تطابق شهادة APK مع النسخة السابقة قبل اعتماد الإصدار."},
     ]},
    {"id": "R02", "cat": "الخادم", "title": "ربط مزوّد SMTP حقيقي لاسترجاع كلمة المرور",
     "why": "auth_forgot() حالياً يكتب الرمز في storage/mail_outbox/outbox.log فقط — المستخدم لن يصله رمز أبداً.",
     "steps": [
         {"text": "اختر مزوّداً (Brevo/SendGrid/Mailgun) وأنشئ SMTP credentials."},
         {"text": "في 02-application-control-panel/Y-Dimensions/src/auth.php: استبدل كتابة outbox.log بـ mail() أو PHPMailer عبر SMTP."},
         {"text": "اختبر end-to-end: POST /api/auth.php?action=forgot ببريد حقيقي ثم التحقق من وصول الرمز خلال دقيقة."},
     ]},
    {"id": "R03", "cat": "الاستضافة", "title": "رفع حزمة لوحة الأم إلى الاستضافة الفعلية",
     "why": "05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip لا يزال محلياً؛ اللوحة الحقيقية غير مفعّلة.",
     "steps": [
         {"text": "اطلب من لوحة الأم المجلد المخصص {mother_panel.apps_dir} — لا تستخرج في public_html/ الجذر أبداً.", "code": "unzip y-dimensions-mother-panel.zip -d <allocated-folder>/"},
         {"text": "انسخ 02-application-control-panel/Y-Dimensions/config/config.example.php إلى 02-application-control-panel/Y-Dimensions/config/config.php واملأ db/base_url/license_secret/admin_token/allowed_origins بقيم حقيقية."},
         {"text": "طبّق الترحيلات 002..009 فقط بعد نسخة احتياطية — لا تستورد 001_init.sql كما هي (ينشئ users!)."},
         {"text": "تحقق: GET app_public_url/ → {\"ok\":true}، و panel_url?p=releases → جدول الإصدارات."},
     ]},
    {"id": "R04", "cat": "الاستضافة", "title": "تحديد apiBaseUrl الافتراضي داخل APK",
     "why": "06-shared-components/config/environments.json يحدد العنوان المدمج؛ المستخدمون الحاليون يضبطونه يدوياً من شاشة الحساب.",
     "steps": [
         {"text": "عدّل 06-shared-components/config/environments.json → apiBaseUrl إلى مجلد public الفعلي.", "code": "python3 02-application-control-panel/Y-Dimensions/tools/build_panel_data.py && python3 02-application-control-panel/Y-Dimensions/tools/build_mother_panel_zip.py"},
         {"text": "أعد بناء APK — الأجهزة المثبتة تُحدَّث عبر شاشة الحساب دون بناء."},
     ]},
    {"id": "R05", "cat": "الاختبار", "title": "جهاز فعلي واحد على الأقل (API 34+) لاختبار يدوي كامل",
     "why": "المحاكي لا يختبر: الإشعارات المستمرة، البصمة، الصوت، الحجب (Accessibility)، الإصدارات المثبتة، الانتقال بين الحسابات.",
     "steps": [
         {"text": "مرّر قائمة 05-websites-and-documentation/docs/dev/handover_state.md «التحقق والقيود» كسكربت اختبار يدوي (20 دقيقة)."},
         {"text": "سجّل النتائج في صفحة «خريطة الواجهات» من موقع الخطة التفاعلي."},
     ]},
    {"id": "R06", "cat": "سياسة المتاجر", "title": "مراجعة صلاحيات Google Play الخطرة قبل النشر",
     "why": "Accessibility + READ_SMS + NotificationListener + UsageAccess + تثبيت APK مباشر = أسباب رفض متكررة.",
     "steps": [
         {"text": "جهّز Justification Declarations لكل إذن حساس (نموذج Data Safety + نموذج الأذونات)."},
         {"text": "فكّر في مسارين: نسخة Play بلا SMS/Accessibility (ميزات مقيدة) + نسخة مباشرة من الموقع بكامل الميزات."},
     ]},
    {"id": "R07", "cat": "الجودة", "title": "تغطية مسارات البيانات والمزامنة باختبارات قابلة للتشغيل",
     "why": "توجد اختبارات وحدات للمال وبعض المسارات، لكن لا يوجد قياس تغطية موثق ولا تغطية كافية لترحيل الحالة وتدفق الحساب والمزامنة والتعارضات.",
     "steps": [
         {"text": "أنشئ خريطة للمسارات الحساسة التي لا يغطيها اختبار حالي؛ لا تكرر اختبارات MoneyMathTest الموجودة."},
         {"text": "أضف اختبارات ترحيل وتكامل للمزامنة باستخدام بيانات اصطناعية وخادم اختبار، تشمل انقطاع الشبكة والتعارض وإعادة المحاولة."},
         {"text": "شغّل الاختبارات وقياس التغطية، وسجّل خط الأساس الفعلي قبل اعتماد هدف نسبة جديد."},
     ]},
    {"id": "R09", "cat": "الأصول", "title": "إعداد صور متجر مبنية على التطبيق الفعلي",
     "why": "لا يظهر في الأصول المراجعة حتى الآن دليل على لقطات متجر ملتقطة من تطبيق Android مبني؛ معاينة HTML في ui-map تقريبية وليست لقطة شاشة فعلية.",
     "steps": [
         {"text": "التقط ست لقطات حقيقية من نسخة Android على جهاز/محاكي مدعوم، مع إخفاء أي بيانات شخصية أو حسابات تجريبية."},
         {"text": "أنشئ Feature Graphic بمقاس المتجر بعد اعتماد الهوية، دون تقديم معاينات HTML كصور من التطبيق."},
         {"text": "تحقق من أبعاد الأصول ووضوح النص وسياسات المتجر، وسجّل مصدر كل لقطة وإصدار التطبيق."},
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
    {"id": "R14", "cat": "المراقبة والخصوصية", "title": "قياس أعطال وأداء اختياري يحترم الخصوصية",
     "why": "لا توجد قياسات موثوقة للأعطال على الأجهزة الفعلية، لكن بيانات التطبيق شديدة الحساسية ويجب ألا تُجمع دون اختيار واعٍ.",
     "benefit": "اكتشاف مشكلات الاستقرار والأداء وإصلاحها استناداً إلى دليل، مع إبقاء المستخدم متحكماً في المشاركة.",
     "steps": [
         {"text": "حدّد الحقول المسموح بها (رمز خطأ، إصدار، مدة استجابة) والممنوعة (نصوص المذكرات والمال والخزنة والموقع)."},
         {"text": "قارن Crashlytics وSentry ذاتي الاستضافة من حيث الأمان وسياسة الخصوصية؛ لا تضف SDK حتى تكتمل موافقة اختيارية وإيقاف افتراضي."},
         {"text": "أضف حجباً للبيانات واختباراً يثبت عدم إرسال أي محتوى حساس، ثم حدّث الإفصاح وسياسة الخصوصية."},
     ]},
    {"id": "R15", "cat": "الترجمة", "title": "إكمال values-en/strings.xml",
     "why": "الترجمة الحالية ناقصة؛ المستخدم الإنجليزي يرى مفاتيح خاماً في مواضع عديدة.",
     "steps": [
         {"text": "قارن المفاتيح: أخرج الفارغ بين values وvalues-en وأكملها.", "code": "python3 - <<'EOF'\nimport xml.etree.ElementTree as ET\nar={i.get('name') for i in ET.parse('01-mobile-app/Android/Y-Dimensions/app/src/main/res/values/strings.xml').getroot()}\nen={i.get('name') for i in ET.parse('01-mobile-app/Android/Y-Dimensions/app/src/main/res/values-en/strings.xml').getroot()}\nprint(sorted(ar-en))\nEOF"},
     ]},
    {"id": "R16", "cat": "الاختبار", "title": "اختبار استعادة النسخة الاحتياطية ببيانات اصطناعية",
     "why": "مسار النسخ الاحتياطي موجود، لكن لا يظهر سجل اختبار استعادة موثق يغطي ملفاً كبيراً أو تلفاً/كلمة مرور خاطئة؛ لا حاجة لاستخدام بيانات شخصية حقيقية لإثبات ذلك.",
     "steps": [
         {"text": "أنشئ عينة اختبار اصطناعية، صدّر نسخة، واستعدها إلى تثبيت أو مجلد اختبار نظيف."},
         {"text": "قارن السجلات والملفات ببصمات checksums وتحقق من رفض النسخة التالفة أو كلمة المرور الخاطئة دون إفساد البيانات الحالية."},
     ]},
    {"id": "R17", "cat": "البنية", "title": "تفكيك Store.kt تدريجياً مع حفظ التوافق",
     "why": "Store.kt يجمع بيانات وسلوك نطاقات متعددة؛ حجمه الحالي وحده لا يثبت أين يقع الخطر، لكن التغييرات فيه واسعة الأثر وصعبة الاختبار كوحدة واحدة.",
     "steps": [
         {"text": "ارسم حدود المهام والمال والمذكرات والحساب والمزامنة، وحدد عمليات القراءة والكتابة والاعتماديات قبل النقل."},
         {"text": "انقل نطاقاً واحداً إلى واجهة repository/use case قابلة للاختبار، مع إبقاء واجهات التوافق مؤقتاً."},
         {"text": "أضف اختبار سلوك قبل وبعد النقل، ثم كرر للنطاق التالي فقط بعد نجاح الترحيل وعدم فقد البيانات."},
     ]},
    {"id": "R18", "cat": "الأمان والبنية", "title": "تنفيذ فصل الحالة وتشفير الحقول الحساسة بعد الجرد",
     "why": "بعد جرد R30، تبقى الحاجة إلى تطبيق الخطة المتفق عليها دون فقد البيانات أو وضع مفتاح التشفير بجوارها. وجود خزنة مشفرة لا يحمي بقية حالة التطبيق تلقائياً.",
     "steps": [
         {"text": "اعتمد مخطط الفصل والحماية الناتج من R30 وحدد ترتيب ترحيل النطاقات؛ لا تغيّر كل المخازن دفعة واحدة."},
         {"text": "نفّذ ترحيلاً قابلاً للاستئناف لنطاق واحد مع إبقاء قراءة الصيغة القديمة حتى نجاح التحقق."},
         {"text": "استخدم AES-GCM بمفتاح Android Keystore للحقول التي صنّفها الجرد حساسة، وأضف اختبارات فتح/فشل/استعادة."},
     ]},
    {"id": "R19", "cat": "الاستضافة", "title": "تفعيل HTTPS + HSTS + نسخة PHP 8.3 على الخادم",
     "why": "سير العمل يختبر على PHP 8.3؛ الاستضافة قد تشغّل أقدم.",
     "steps": [
         {"text": "php -v على الاستضافة؛ يجب أن يكون 8.3+ ليطابق بيئة الاختبارات."},
     ]},
    {"id": "R21", "cat": "الأداء", "title": "قياس حجم APK النهائي وتسجيل خط أساس",
     "why": "إعداد R8 وتقليص الموارد موجودان، لكن لا يوجد في بيانات المراجعة الحالية قياس موثق لحجم APK النهائي أو مقارنة بين نسخة debug وrelease.",
     "benefit": "يكشف تضخم الحزمة مبكراً ويجعل أثر الصور والمكتبات قابلاً للمقارنة قبل النشر.",
     "terms": [{"term": "R8", "meaning": "أداة Android لتصغير الشيفرة وتحسينها وإزالة ما لا يستخدم."}, {"term": "APK Analyzer", "meaning": "عارض يقيس حجم الحزمة ويبين الملفات والمكتبات التي تشغل المساحة."}],
     "steps": [
         {"text": "بعد نجاح بناء release، سجّل حجم APK ورقم نسخته في جدول صغير داخل CHANGELOG."},
         {"text": "قارن مع خط الأساس السابق، وحدد أكبر الموارد عند وجود قفزة غير متوقعة."},
         {"text": "لا تعتبر القياس ناجحاً إذا لم يتوفر APK بناء فعلي؛ سجّل تعذر الاختبار وسببه."},
     ]},
    {"id": "R22", "cat": "الاختبار", "title": "اختبار ترقية بيانات المستخدم بين إصدارات التطبيق",
     "why": "قد تتغير صيغة الحالة المحلية أو الحسابات والإعدادات بين الإصدارات؛ نجاح تثبيت APK وحده لا يثبت أن بيانات التطبيق سليمة بعد التحديث.",
     "benefit": "منع فقدان الحسابات والمحافظ والمذكرات والإعدادات عند تحديث المستخدم من إصدار قديم.",
     "terms": [{"term": "Upgrade path", "meaning": "تثبيت إصدار أحدث فوق إصدار أقدم مع إبقاء بيانات التطبيق."}],
     "steps": [
         {"text": "جهّز مجموعة بيانات اختبار اصطناعية متوافقة مع إصدار أقدم، ولا تستخدم بيانات مستخدم حقيقية."},
         {"text": "ثبّت الإصدار القديم وأدخل/استورد بيانات في المهام والمحافظ والمذكرات والحساب، ثم ثبّت الإصدار الحالي فوقه دون مسح بيانات التطبيق."},
         {"text": "قارن السجلات والملفات قبل وبعد، واختبر أن الترحيل المتكرر آمن وأن نسخة احتياطية تعيد البيانات؛ سجّل أي فقد أو استثناء كخلل قابل لإعادة الإنتاج."},
     ]},
    {"id": "R23", "cat": "الصوتيات", "title": "ربط تسجيلات الأذان باختيارات المنبّه واختبارها فعلياً",
     "why": "ملفات الأذان موجودة في مساحة الأصول، لكن وجود الصوت لا يثبت أنه متاح في قائمة الاختيار أو يرنّ من الإشعار عند الموعد.",
     "benefit": "اختيار صوت واضح وموثوق للتنبيه الديني، مع تجنّب رنة افتراضية أو توقف التشغيل عند قفل الشاشة.",
     "terms": [{"term": "قناة إشعار", "meaning": "إعداد Android الذي يحدد صوت الإشعار وسلوكه؛ تغييره قد يتطلب قناة جديدة."}],
     "steps": [
         {"text": "تحقق من ملفات الصوت وحقوق استخدامها وحجمها قبل إدراجها في التطبيق."},
         {"text": "اربط الأسماء بمنتقي الصوت، وتأكد أن اختيار المستخدم يُمرّر إلى الإشعار والمنبّه الحقيقي."},
         {"text": "اختبر على جهاز فعلي مع الشاشة مقفلة، والصوت الصامت، وإعادة التشغيل، وتغيير الصوت بعد ضبط المنبّه."},
     ]},
    {"id": "R24", "cat": "الصوتيات", "title": "اختبار توازن المؤثرات الهادئة على أجهزة فعلية",
     "why": "استُبدلت بعض المؤثرات بنغمات أهدأ، لكن اختلاف مكبرات الأجهزة ومستوى الصوت قد يجعلها غير مسموعة أو مزعجة.",
     "benefit": "تجربة مريحة مع منع ارتفاع الصوت أو خلط مؤثر الخطأ بمؤثر النجاح.",
     "terms": [{"term": "ذروة الصوت", "meaning": "أعلى مستوى لحظي للموجة الصوتية؛ لا يكفي وحده للحكم على ارتفاع الصوت المسموع."}],
     "steps": [
         {"text": "استمع إلى كل مؤثر على سماعة هاتف ومكبره عند مستويات صوت منخفضة ومتوسطة."},
         {"text": "تحقق من أن النغمة اختيارية، قابلة للكتم، ولا تعمل فوق صوت الأذان أو الموسيقى بلا داعٍ."},
         {"text": "سجّل الملف والجهاز والنتيجة؛ عدّل الموجة فقط بعد مقارنة موثقة."},
     ]},
    {"id": "R25", "cat": "الموارد والصوتيات", "title": "استكمال مكتبة الأذكار الصوتية — منفصلة عن الأذان",
     "why": "أذكار الصباح والمساء موجودة كموارد منفصلة عن الأذان، لكن بقية الأقسام الصوتية المطلوبة لا تظهر في المصدر الحالي؛ النص العربي المتاح لا يعني أن التسجيلات الصوتية موجودة أو مرخّصة.",
     "steps": [
         {"text": "أضف التسجيلات ذات الحقوق الواضحة للأقسام المطلوبة: بعد الصلاة، النوم، الاستيقاظ، المنزل، السفر، الطعام، الهم والحزن، المريض، المسجد، وسيد الاستغفار والتكبيرات.", "code": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/بعد الصلاة/  01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/النوم/  01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الاستيقاظ/\n01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/المنزل/  01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/السفر/  01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الطعام/ …"},
         {"text": "ادمجها في شاشة الأذكار (feature/adhkar) مع مشغّل صوتي وتكرار عدّاد لكل ذكر."},
         {"text": "اختبر: التشغيل في الخلفية + الاستمرار عند قفل الشاشة + الحفظ بين الجلسات."},
     ]},
    {"id": "R26", "cat": "الموارد والصوتيات", "title": "أصوات القرّاء والمؤذّنين — فارس عباد أولاً ثم البقية",
     "why": "طلبك: إضافة باقي أصوات المقرئين وخصوصاً فارس عباد. كل قارئ في مجلد مستقل باسمه داخل 01-mobile-app/Android/Y-Dimensions/assets-source/ — بصيغ موحدة وحقوق واضحة.",
     "steps": [
         {"text": "⭐ الأولوية القصوى: تسجيلات فارس عباد (تلاوات + أذكار) — مجلد 01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/فارس عباد/ و 01-mobile-app/Android/Y-Dimensions/assets-source/adhan/فارس عباد/ عند توفّر أذانه."},
         {"text": "باقي القائمة: عبدالباسط عبدالصمد، سعد الغامدي، ماهر المعيقلي، ياسر الدوسري، خالد الجليل، ناصر القطامي، عبدالرحمن السديس، سعد الحميد، عبدالله عواد الجهني.", "code": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/<اسم القارئ>/<الذكر>.mp3"},
         {"text": "اختر المصدر بحقوق واضحة (تسجيل شخصي أو مفتوح الترخيص) ووثّقه في 01-mobile-app/Android/Y-Dimensions/assets-source/README.md."},
         {"text": "اختبر في التطبيق: التبديل بين القرّاء أثناء التشغيل دون انقطاع."},
     ]},
    {"id": "R28", "cat": "الواجهات", "title": "مراجعة اتساق واجهات Android مع لغة V3 والمعاينات",
     "why": "تضمّن التطبيق مكوّنات V3 وثيمات وتجارب تنقل متعددة، لكن وجود هذه المكوّنات لا يثبت أن كل شاشة متسقة بصرياً أو أن المعاينة تعكس السلوك الحالي. يجب تحديد الشاشات المتبقية بالمقارنة مع الكود الفعلي، لا بقائمة قديمة.",
     "steps": [
         {"text": "قارن الشاشات الأساسية واحدةً واحدةً مع مكوّنات V3 الحالية، وسجّل فقط الفروق الظاهرة والملفات التي تثبتها."},
         {"text": "أصلح الشاشة التي يظهر فيها اختلاف مفيد للمستخدم؛ لا تستبدل عناصر أصلية بمكوّنات موحدة بلا سبب تصميمي."},
         {"text": "اختبر العربية RTL والإنجليزية وحالات التحميل/الفراغ/الخطأ على كل مسار متغير."},
         {"text": "تحقق من كل تغيير بلقطة فعلية إن توفرت؛ وإلا أبقِ معاينة HTML موسومة بأنها تقريبية ولا تدّع تطابقاً بصرياً."},
     ]},



    {"id": "R30", "cat": "البيانات والخصوصية", "title": "جرد مخازن البيانات وتصنيف الحقول الحساسة",
     "why": "بيانات المهام والمذكرات والمال والإعدادات تمر عبر أكثر من مخزن ومسار؛ لم يُوثق بعد جدول يحدد مكان كل حقل ومن يقرأه أو يكتبه وما الحماية الحالية.",
     "steps": [
         {"text": "ارسم مخططاً لمخازن التطبيق والخادم والملفات المحلية، واربط كل حقل بعمليات القراءة والكتابة ومسارات المزامنة والنسخ الاحتياطي."},
         {"text": "صنّف الحقول حسب حساسيتها وسبب الاحتفاظ بها، وسجل التشفير والصلاحيات الحالية دون نسخ قيم حقيقية إلى التقرير."},
         {"text": "اكتب خطة مخطط وترحيل واختبار قابلة للمراجعة؛ لا تنفذ تغيير التخزين هنا، بل اجعله مدخلاً لمتطلب R18."},
     ]},
    {"id": "R31", "cat": "المزامنة", "title": "استكمال المزامنة دون اتصال مع معالجة التعارضات",
     "why": "يجب فحص تدفق المزامنة الفعلي قبل وصفه بأنه offline-first؛ المهمة المفتوحة هي التأكد من حفظ التغييرات عند انقطاع الشبكة ومنع ضياع تعديل جهاز عند وصول تعديل آخر.",
     "benefit": "تبقى المهام والمذكرات متاحة عند انقطاع الإنترنت، وتظهر التعارضات للمستخدم بدلاً من الكتابة الصامتة فوق نسخة أحدث.",
     "terms": [{"term": "outbox", "meaning": "قائمة محلية تحفظ العمليات غير المرسلة لإعادة المحاولة لاحقاً."}, {"term": "idempotency", "meaning": "معرّف يمنع تطبيق العملية نفسها مرتين عند إعادة المحاولة."}, {"term": "تعارض", "meaning": "تعديلان مختلفان على السجل نفسه قبل أن يتبادلا التحديث."}],
     "steps": [
         {"text": "ارسم تدفق قراءة/كتابة/مزامنة البيانات الحالي، وحدد ما يعمل فعلاً دون شبكة وما لا يعمل."},
         {"text": "أضف طابوراً دائماً بمعرّف فريد وإعادة محاولة محدودة، مع ترتيب العمليات وتسجيل حالة الفشل."},
         {"text": "أنشئ اختبار جهازين بتعديلات متزامنة، وواجهة تعرض النسختين وخيار الدمج قبل اعتماد حل التعارض."},
     ]},
    {"id": "R32", "cat": "الأتمتة", "title": "التحقق من قواعد الإشعارات وأمان تنفيذها",
     "why": "واجهة القواعد ومطابقة الحزمة/الكلمة وإجراءات الاحتفاظ أو التمييز أو الحذف أو الحفظ للتعلّم موجودة في DeviceScreen وNotificationCollectorService. ما لم يُثبت بعد هو السلوك على جهاز فعلي وحدود الموافقة والخصوصية، ولا تُعدّ ميزة الملخص الصباحي أو تذكير الماء جزءاً من هذا المتطلب لأنها منفّذة.",
     "steps": [
         {"text": "أضف اختبارات للقواعد: تطابق الحزمة والكلمة، عدم التطابق، وأولوية أكثر من قاعدة دون تشغيل إجراء غير مقصود."},
         {"text": "اختبر كل إجراء على جهاز تجريبي مع إذن Notification Access ومجموعة التطبيقات التي اختارها المستخدم فقط."},
         {"text": "تحقق من أن حذف الإشعار أو حفظه للتعلّم واضح وقابل للإيقاف، وأن بيانات الإشعار لا تظهر في سجلات المطور."},
         {"text": "افصل أي تسجيل مالي تلقائي عن قواعد الإشعارات ما لم يعرض مسودة وموافقة قابلة للإلغاء؛ وثّق نتيجة الاختبار والحدود."},
     ]},

    {"id": "R33", "cat": "المال", "title": "استكمال ترحيل ميزانيات الظرف وإظهار تحذير الحد",
     "why": "تقرير PDF الشهري موجود في MonthlyReport.kt ولا يدخل في هذا المتطلب. توجد ميزانيات فئات وخطط وجبات، لكن التدقيق أثبت أن applyBudgetRolloverIfNeeded لا يُستدعى، ويحسب المصروفات من بداية الشهر الحالي بدلاً من الشهر السابق؛ ولا تعرض الواجهة budgetCarry أو تحذير moneypro_envelope_warn. تكلفة خطة الوجبة تحفظ كـExtraRecord ولا تنشئ حركة في ledger؛ هذه حقيقة عن التخزين الحالي وخارج نطاق R33. لذلك يقتصر المتطلب المفتوح على ترحيل الميزانية والتحذير.",
     "steps": [
         {"text": "أعد حساب رصيد الظرف عند الانتقال للشهر اعتماداً على حد الشهر + الرصيد المرحّل السابق − مصروفات الشهر السابق، لكل فئة وعملة؛ لا تحتسب معاملات الشهر الحالي كمصروفات الشهر السابق."},
         {"text": "اربط الحساب بمسار تشغيل موثوق واجعله آمناً عند تكرار الفتح، ثم اعرض الرصيد المرحّل والمتبقي في أداة الميزانية."},
         {"text": "أظهر تحذيراً واضحاً عند الاقتراب من الحد (النسبة الموثقة حالياً 80%) وعند التجاوز، واستخدم مورد الترجمة moneypro_envelope_warn؛ لا ترسل إشعار نظام بلا إذن."},
         {"text": "اكتب اختبارات شهرين متتاليين، عملتين وفئتين، تشغيل الترحيل أكثر من مرة، وحدود 80% و100% والتجاوز؛ تحقق من عدم تكرار الرصيد المرحّل."},
     ]},

    {"id": "R34", "cat": "الخصوصية", "title": "إكمال قفل التطبيق وإشعار الأجهزة الجديدة ووضع الضيف",
     "why": "قفل PIN/النمط والبصمة وإدارة أجهزة الحساب موجودة، لكن لا يظهر مؤقّت خمول قابل للضبط أو تأكيد بيومتري قبل التصدير الاحتياطي أو تنبيه دخول جهاز جديد أو وضع ضيف يخفي البيانات الحساسة.",
     "steps": [
         {"text": "أضف مهلة خمول قابلة للضبط (مثلاً 1/5/15 دقيقة) وأعد القفل عند عودة التطبيق من الخلفية بعد انقضائها."},
         {"text": "اطلب مصادقة حديثة قبل إنشاء/تصدير نسخة احتياطية حساسة، مع مسار بديل واضح عند غياب القياسات الحيوية."},
         {"text": "صمّم تنبيهاً عند تسجيل جهاز جديد ووضع ضيف محدوداً، ثم اختبر أن البيانات الخاصة لا تظهر في معاينة الإشعار أو سجل الدخول."},
     ]},

    {"id": "R35", "cat": "البيانات", "title": "إضافة تصدير EPUB/Markdown وتقارير وصفية مسؤولة",
     "why": "تصدير TXT/PDF وتقارير شهرية موجودة، لكن لا يظهر مصدّر EPUB/Markdown كاملاً للمذكرات ولا تقرير يوضح مصدر وحساب المؤشرات. لا يجوز تسمية ملخص البيانات الخاصة تشخيصاً طبياً أو نفسياً.",
     "steps": [
         {"text": "أضف تصدير Markdown و/أو EPUB يحافظ على التواريخ والعناوين والمزاج والنص العربي واتجاهه، مع خيار تضمين الصور والخلفيات."},
         {"text": "اعرض في التقرير الوصفي تعريف كل مؤشر ومصدره وفترته، واجعل الحقول الحساسة اختيارية قبل المشاركة."},
         {"text": "اختبر ملفاً كبيراً وصغيراً، العربية RTL، الصور المفقودة، إلغاء التصدير، وفتح الناتج في قارئ مستقل."},
     ]},

    {"id": "R36", "cat": "الاختبار", "title": "اختبارات Store والترحيل من مخطط بيانات أقدم",
     "why": "توجد اختبارات منفصلة لبعض المنطق الحسابي، لكن لا يظهر اختبار قابل للتشغيل يثبت أن Store يعيد قراءة حالته أو يرحّل بيانات المخطط القديم دون فقد.",
     "steps": [
         {"text": "اكتب اختبارات Store ببيانات اصطناعية تغطي الحفظ ثم إعادة التحميل، الحقول الافتراضية، والقيم القديمة أو التالفة."},
         {"text": "اختبر ترحيلاً من عينة إصدار أقدم، وتحقق من عدم فقد المهام والمحافظ والمذكرات والإعدادات المحفوظة."},
         {"text": "اختبر الترحيل المكرر وفشل الكتابة أو انقطاعها، ثم شغّل testDebugUnitTest بعد توفر JDK."},
     ]},

    {"id": "R38", "cat": "الواجهات", "title": "مزامنة خريطة المعاينات مع شاشات التطبيق الفعلية",
     "why": "خريطة الواجهات تحتوي معاينات HTML ومراجع ملفات؛ تغيّر Compose أو المسارات قد يجعل وصف الشاشة أو اختبارها قديماً. لا تُعدّ المعاينة مطابقة للتطبيق من دون مقارنة بدليل حقيقي.",
     "benefit": "تساعد المستخدم والمطور على فهم الوظيفة الحقيقية، وتمنع تنفيذ تغيير على شاشة أو مسار لم يعد موجوداً.",
     "terms": [{"term": "معاينة HTML", "meaning": "نموذج تفاعلي تقريبي داخل الموقع، وليس لقطة شاشة من Android."}, {"term": "لقطة فعلية", "meaning": "صورة ملتقطة من التطبيق المبني على جهاز أو محاكي، مع تسجيل الجهاز والإصدار."}],
     "steps": [
         {"text": "قارن كل عنصر في ui-map.json مع route وملف Compose الحالي، وتحقق من الوصول للشاشة من مسار واضح."},
         {"text": "علّم مصدر كل معاينة: HTML تقريبية، لقطة فعلية، أو غير متحقق؛ لا تخلط بينها."},
         {"text": "حدّث دور الشاشة وعناصرها ودليل اختبارها عند تغيّر الكود، والتقط لقطة فعلية عندما تتوفر بيئة اختبار."},
         {"text": "شغّل اختبار روابط ومحتوى الموقع بعد توليد البيانات؛ سجّل أي شاشة لا يمكن فحصها كغير متحقق مع السبب."},
     ]},


    {"id": "R29", "cat": "الكتب والقراءة", "title": "ربط مكتبة PDF بأرشفة وبحث مستمر",
     "why": "شجرة التصنيف وقالب بيانات الكتب في موقع الخطة، وواجهة فتح PDF محلي أو برابط، ومكوّن رفع الكتب في لوحة الأم موجودة. ما لم يظهر بعد هو تدفق مكتبة متكامل يربط مصادر الكتب المرخّصة بالتطبيق، ويحفظ تقدم القراءة والبيانات والبحث والطلبات دون افتراض مصدر أو حقوق تنزيل.",
     "steps": [
         {"text": "حدّد عقد البيانات بين لوحة الأم والتطبيق: عنوان/مؤلف/فئة/تصنيفات/لغة/ناشر/ISBN/حقوق/رابط الملف، مع عدم إدراج حقل لا تتوفر له بيانات موثوقة."},
         {"text": "اربط المكتبة بمصدر PDF مصرح به أو ملفات يرفعها المستخدم، واعرض المصدر والترخيص أو حالة الحقوق غير المعروفة قبل التنزيل."},
         {"text": "احفظ تقدم القراءة لكل كتاب ومكان التخزين، ووفّر البحث والمرشحات التي لها حقول فعلية فقط."},
         {"text": "أضف طلب كتاب مفقود وحالة الطلب دون وعد بجلب كتاب غير متاح قانونياً."},
         {"text": "تحقق من التصدير/الاستعادة والتحميل والإلغاء والملفات الكبيرة، ومن أن سجل القراءة يستمر بعد إعادة فتح التطبيق."},
     ]},

    {"id": "R40", "cat": "التمارين", "title": "التحقق البنائي لحركات مكتبة التمارين والخطط",
     "why": "التنفيذ والاختبارات ومعاينات الموقع موجودة، بما فيها تغطية 876 سجلاً و37 تمريناً في الخطط؛ لكن اختبار Android وGradle لم يُشغّلا في هذه البيئة لغياب Java/JDK، لذلك لا يوجد دليل بناء نهائي بعد.",
     "steps": [
         {"text": "وفّر JDK 17+ وAndroid SDK ثم شغّل `cd 01-mobile-app/Android/Y-Dimensions && ./gradlew testDebugUnitTest assembleDebug` أو تحقق من CI على نفس التغيير."},
         {"text": "سجّل نتيجة ExerciseAnimationTest واسم تشغيل CI؛ لا تعتبر التحليل النحوي أو معاينة HTML بديلاً عن نجاح Gradle."},
         {"text": "عند توفر جهاز/محاكي، اختبر صورة التمرين عند توفر الشبكة وfallback دونها واختيار حركة داخل صفها وإيقاف/استئناف العرض."},
     ]},

    {"id": "R41", "cat": "المراجع وتحديد النطاق", "title": "مراجعة مرجع إيموجي المذكرات ومرجع تطبيق مواصفات الجهاز",
     "why": "رُوجعت كل 35 صورة متاحة في المستودع، ومُسح النص القابل للاستخراج من 6 ملفات PDF فريدة مجموعها 1,282 صفحة؛ النسخ الست داخل مشروع المكتبة مطابقة بايتاً ببايت للملفات المرجعية. لم يظهر مرجع بصري واضح للتطبيقين. ظهرت كلمات عامة فقط في صفحات عن نصائح نفسية وأدوات إنقاذ؛ 921 صفحة في ثلاثة كتب لا تملك نصاً قابلاً للبحث تقريباً ولم تُفحص بصرياً صفحةً صفحة، لذا ليست هذه مراجعة شاملة.",
     "benefit": "تجنّب تقليد تطبيق أو تصميم خاطئ، وإنتاج مواصفات دقيقة مبنية على المرجع الفعلي قبل اختيار مكان التطبيق أو دمجه.",
     "terms": [{"term": "مرجع بصري", "meaning": "لقطة شاشة أو صورة أصلية يُقارن بها التخطيط والألوان والعناصر."}, {"term": "استضافة التطبيق", "meaning": "تحديد هل تطبيق مواصفات الجهاز تطبيق Android مستقل أم ميزة داخل Y-Dimensions أم مشروع آخر."}],
     "steps": [
         {"text": "ارفع صور/لقطات مرجع الإيموجي وصور تطبيق المواصفات في `08-upload-staging/05-websites-and-documentation/references/`، واذكر اسم التطبيق أو رابط متجره إن عُرف."},
         {"text": "راجع كل شاشة فعلية على حدة: المعلومات، ترتيب الأقسام، السلوك، الأذونات، الحالات الفارغة، ولا تستنتج تفاصيل غير ظاهرة."},
         {"text": "اكتب تقرير مقارنة قصيراً مع الصور وأسماء الملفات ودرجة الثقة، ثم أضف التطبيق المرجعي إلى قائمة المراجع فقط بعد التحقق من هويته."},
         {"text": "حدّد صراحةً مكان تطبيق مواصفات الجهاز (مستقل/داخل Y-Dimensions/مشروع منفصل) قبل تنفيذ الدمج أو إنشاء بنية بناء."},
     ]},

]
REQUIREMENTS = enrich_requirements(REQUIREMENTS)

# ---------------------------------------------------------------------------
# 4-ب) مكتبة الصوتيات — فصل الأذان عن الأذكار + خطة القرّاء
# ---------------------------------------------------------------------------

AUDIO_LIBRARY = {
    "adhan": [
        {"name": "محمد المرهبي", "files": 12, "done": True,
         "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhan/محمد المرهبي/أذان 01..12.m4a", "note": "12 تسجيلاً — الأسماء موحّدة بعد التنظيف"},
    ],
    "adhanPlanned": [
        "فارس عباد", "سعد الغامدي", "ماهر المعيقلي", "ياسر الدوسري", "خالد الجليل",
        "ناصر القطامي", "سعد الحميد", "عبدالله عواد الجهني",
    ],
    "noorPhrases": [
        {"title": "التعريف والرفقة", "text": "مرحباً! أنا نور، رفيقتك في رحلتك اليومية.", "tashkeel": "مَرْحَباً! أَنَا نُور، رَفِيقَتُكَ فِي رِحْلَتِكَ الْيَوْمِيَّةِ."},
        {"title": "التخطيط اليومي", "text": "هيا نخطط ليومك بخطوات صغيرة تدوم.", "tashkeel": "هَيَّا نُخَطِّطْ لِيَوْمِكَ بِخُطُوَاتٍ صَغِيرَةٍ تَدُوم."},
        {"title": "العودة بعد الانتكاس", "text": "تذكر: الانتكاس ليس فشلاً، العودة هي النجاح.", "tashkeel": "تَذَكَّرْ: الِانْتِكَاسُ لَيْسَ فَشَلاً، الْعَوْدَةُ هِيَ النَّجَاح."},
        {"title": "إنجازات صغيرة", "text": "كل مهمة صغيرة تكمل لوحة يومك الجميلة.", "tashkeel": "كُلُّ مُهِمَّةٍ صَغِيرَةٍ تُكَمِّلُ لَوْحَةَ يَوْمِكَ الْجَمِيلَة."},
        {"title": "تذكير الماء", "text": "اشرب كوب ماء الآن، جسدك يشكرك.", "tashkeel": "اشْرَبْ كَوْبَ مَاءٍ الآنَ، جَسَدُكَ يَشْكُرُك."},
        {"title": "تذكير الصلاة", "text": "صلاة في وقتها تفتح لك أبواب البركة.", "tashkeel": "صَلَاةٌ فِي وَقْتِهَا تَفْتَحُ لَكَ أَبْوَابَ الْبَرَكَة."},
        {"title": "الأولوية الصباحية", "text": "أنا هنا كل صباح أذكّرك بأولويتك الأولى.", "tashkeel": "أَنَا هُنَا كُلَّ صَبَاحٍ أُذَكِّرُكَ بِأَوْلَوِيَّتِكَ الْأُولَى."},
    ],
    "adhkar": [
        {"name": "أذكار الصباح", "done": True, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الصباح/", "reciter": "مشاري العفاسي"},
        {"name": "أذكار المساء", "done": True, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/المساء/", "reciter": "مشاري العفاسي HD"},
        {"name": "أذكار بعد الصلاة", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/بعد الصلاة/"},
        {"name": "أذكار النوم", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/النوم/"},
        {"name": "أذكار الاستيقاظ", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الاستيقاظ/"},
        {"name": "أذكار المنزل (دخول/خروج)", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/المنزل/"},
        {"name": "أذكار السفر", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/السفر/"},
        {"name": "أذكار الطعام", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الطعام/"},
        {"name": "أذكار الهم والحزن", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/الهم والحزن/"},
        {"name": "أذكار المريض", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/المريض/"},
        {"name": "أذكار المسجد", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/المسجد/"},
        {"name": "سيد الاستغفار والتكبيرات", "done": False, "path": "01-mobile-app/Android/Y-Dimensions/assets-source/adhkar/متنوعة/"},
    ],
    "reciters": [
        {"name": "فارس عباد", "priority": "⭐ أولوية قصوى", "done": False, "kind": "تلاوات + أذكار"},
        {"name": "مشاري العفاسي", "priority": "", "done": True, "kind": "أذكار (متوفر)"},
        {"name": "محمد المرهبي", "priority": "", "done": True, "kind": "أذان (12 تسجيلاً)"},
        {"name": "عبدالباسط عبدالصمد", "priority": "", "done": False, "kind": "تلاوات"},
        {"name": "سعد الغامدي", "priority": "", "done": False, "kind": "أذان + تلاوات"},
        {"name": "ماهر المعيقلي", "priority": "", "done": False, "kind": "أذان + تلاوات"},
        {"name": "ياسر الدوسري", "priority": "", "done": False, "kind": "أذان + تلاوات"},
        {"name": "خالد الجليل", "priority": "", "done": False, "kind": "أذان"},
        {"name": "ناصر القطامي", "priority": "", "done": False, "kind": "أذان + تلاوات"},
        {"name": "عبدالرحمن السديس", "priority": "", "done": False, "kind": "تلاوات"},
        {"name": "سعد الحميد", "priority": "", "done": False, "kind": "أذان"},
        {"name": "عبدالله عواد الجهني", "priority": "", "done": False, "kind": "أذان"},
    ],
}

# ---------------------------------------------------------------------------
# 5) أسئلة الاستكشاف
# ---------------------------------------------------------------------------

QUESTIONS = [
    {"id": "Q25", "group": "التخيّل المستقبلي", "text": "في التقرير التشخيصي الشامل (نسبة وصول الشخص للنجاح): ما الأوزان التي تراها عادلة بين المال والإيمان والصحة والتنظيم؟ وهل تريد شرحاً لكل نسبة تفصيلاً؟", "hint": "بنيتُ هذا السؤال على إجابتك عن التقارير التشخيصية الكاملة."},
    {"id": "Q26", "group": "التخيّل المستقبلي", "text": "مسار الحياة الواقعي: ما أول مجال تريد أن يرسم لك التطبيق فيه مساراً واقعياً قابلاً للانتكاس والعودة؟ (تنظيم/مال/صحة/دين/تطوير)", "hint": "طلبك: مسار غير مثالي كاذب — حدد المجال الأول."},
    {"id": "Q27", "group": "أدواتي وروتيني", "text": "بما أن ذروتك من 10 مساءً حتى الفجر: متى تريد ملخص اليوم — قبل النوم مباشرةً، أم بعد الاستيقاظ؟ ومتى تريد تذكير الماء والأذكار؟", "hint": "سنضبط الإشعارات الذكية على إيقاعك أنت لا على الصباح التقليدي."},
    {"id": "Q28", "group": "أدواتي وروتيني", "text": "كم ساعة تقريباً تبرمج داخل التطبيق نفسه (وضع المطور/Git)؟ وهل تريد ميزة تتبع وقت البرمجة ضمن الإنتاجية؟", "hint": ""},
    {"id": "Q29", "group": "تحدياتي اليومية", "text": "الفوضى الرقمية (15+ بريد وكلمات مرور): هل تريد إدارة كلمات مرور داخل التطبيق (خزنة كلمات مرور مشفّرة) أم تكفي الخزنة الحالية للملاحظات؟", "hint": "الخزنة الحالية AES-GCM — توسعتها لكلمات المرور سهلة."},
    {"id": "Q30", "group": "تفاصيل تخصّني", "text": "طرق الدفع (جيب/كريمي): هل تفضل روابط تبرع مباشرة داخل التطبيق، أم أكواد نقاط تُشحن يدوياً عبر الدعم، أم مشاهدة إعلانات اختيارية لنقاط؟", "hint": "بناءً على إجابتك عن نموذج الدعم دون إعلانات مزعجة."},
    {"id": "Q31", "group": "واجهات جديدة", "text": "مصفوفة ايزنهاور: كيف تُصنَّف المهام تلقائياً؟ (يدوياً عند الإضافة، أم اقتراح تلقائي من تاريخ الاستحقاق والأولوية؟)", "hint": "من ملاحظاتك: المربع ذا حق القائمة/المصفوفة."},
    {"id": "Q32", "group": "واجهات جديدة", "text": "دمج التبويبات: ذكرت أنك ستحدد لاحقاً أي التبويبات تُدمج — اكتب هنا قائمة الدمج (مثال: «النوم مع الصحة»).", "hint": ""},
    {"id": "Q40", "group": "واجهات جديدة", "text": "جدار الحماية (منع التطبيقات عن النت): هل يعمل عبر VPN محلي (يطلب تفعيل مرة واحدة) — وهل تريد استثناءات للتطبيقات النسخ الاحتياطي؟", "hint": "من ملاحظاتك: مثل GlassWire مع الاستهلاك والايقونات."},
    {"id": "Q41", "group": "إنجازات الميزات", "text": "إنجازات «المال»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة (نص كل سطر إنجاز).", "hint": "صفحة إنجازات لكل ميزة — أنت تضيفها وأنا أبنيها."},
    {"id": "Q42", "group": "إنجازات الميزات", "text": "إنجازات «المهام»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q43", "group": "إنجازات الميزات", "text": "إنجازات «المذكرات»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q44", "group": "إنجازات الميزات", "text": "إنجازات «الصحة» (ماء/نوم/رياضة): أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q45", "group": "إنجازات الميزات", "text": "إنجازات «الإيمان» (صلاة/أذكار): أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q46", "group": "تحسينات جديدة", "text": "الويدجت: أي ويدجت تريد أن يظهر أولاً في مُضيف الشاشة الرئيسية؟ وهل تريد ويدجت مركّب (مهام + مال) بحجم كبير؟", "hint": "بعد إصلاح معاينة الويدجت (previewLayout) — القائمة كاملة في الإعدادات الآن."},
    {"id": "Q47", "group": "تحسينات جديدة", "text": "التقرير التشخيصي الشهري: هل يُحفظ فقط على الجهاز، أم يُرفع تلقائياً للوحة الأم (يتطلب R02 SMTP/مزامنة)؟", "hint": "استخراج التقرير صار متاحاً (TXT/PDF) — بقيت آلية التسليم."},
    {"id": "Q48", "group": "تحسينات جديدة", "text": "القفل التلقائي (R34): بعد كم دقيقة خمول يُقفل التطبيق؟ وهل بالبصمة مباشرة أم PIN أولاً؟", "hint": "الخزنة فيها تشفير AES-GCM وقفل PIN — التوسع بالبصمة جاهز (BiometricAuth)."},
    {"id": "Q49", "group": "تحسينات جديدة", "text": "تقسيم Store.kt (R17): هل تريد المضي في التقسيم الكامل (مخاطرة مؤقتة ببعض الأعطال) أم الاستقرار أولاً وإطلاق النسخة؟", "hint": "الدرس الأخير: التمرير المتداخل أسقط شاشة المال — التقسيم يقلل هذه الأعطال لكنه يحتاج جولة اختبار كاملة."},
]

# ---------------------------------------------------------------------------
# 5-ب) اقتراحات مولّدة من إجابات الاستكشاف الفعلية
# ---------------------------------------------------------------------------

ANSWER_INSIGHTS = [
    {"id": "AI03", "from": "ملاحظات الواجهات", "title": "الكتب تُحمَّل لا تُدمج",
     "text": "استراتيجيتك للكتب: تُضاف إلى لوحة الأم ثم يُنزّلها التطبيق عند الحاجة — يحافظ على حجم APK صغيراً ويسمح بمكتبة ضخمة. الخطوة التالية: تدفق التحميل داخل التطبيق مع تخزين مؤقت وحذف ذكي."},
    {"id": "AI05", "from": "ملاحظات الواجهات", "title": "نصوص نور المشكلة جاهزة للنسخ",
     "text": "أُضيفت عبارات نور المشكولة إلى مكتبة الصوتيات في صفحة المتطلبات مع زر نسخ؛ هذه نصوص جاهزة للإرسال إلى مولّد صوت وليست تسجيلاً صوتياً مدمجاً في التطبيق."},
    {"id": "AI07", "from": "فحص الكود — حادثة المال", "title": "التمرير المتداخل يُسقِط الشاشات",
     "text": "سبب انهيار شاشة المال: عمود بـverticalScroll داخل عنصر LazyColumn (ارتفاع لانهائي). القاعدة: لا تمرير عمودي داخل قوائم كسولة — القائمة نفسها تكفي. فحص شامل للشاشات مضمَّن في جولات الفحص القادمة."},
    {"id": "AI08", "from": "فحص الكود — الويدجت", "title": "معاينة الويدجت قانون",
     "text": "غياب previewLayout/previewImage جعل القارئ يعرض أيقونة التطبيق. كل ويدجت جديد يُلزم بـpreviewLayout (نفس التخطيط) + previewImage (رسم متجه) — مُطبَّق على widget_grid وwidget_tile."},
    {"id": "AI09", "from": "مراجعة الأداء", "title": "Store.kt يستحق التقسيم",
     "text": "تجاوز 3,200 سطراً الآن. كل ميزة جديدة تلمسه يرفع احتمال التعارضات — التقسيم حسب النطاق (money/health/journal/prayer) مع اختبارات حفظ/استعادة لكل نطاق هو أكبر استثمار تقليدي متبقي."},
    {"id": "AI10", "from": "بيانات حقيقية", "title": "أوصاف من داخل الملفات",
     "text": "دفعة الكتب الثانية كتبت أوصافها من نصوص PDF الفعلية (مؤلف/صفحات/ناشر) — القاعدة ممتدة: كل وصف كتاب أو إحصاء جديد يجب أن يستخرج من بيانات حقيقية لا من تخمين."},
]

# ---------------------------------------------------------------------------
# 6) بنك الأفكار — كل اقتراح مبني على ملاحظات الكود الفعلية أو نطاق مستقبل موضح
# ---------------------------------------------------------------------------

from ideas_data import IDEAS_RAW


def build_ideas():
    out = []
    i = 1
    for cat, items in IDEAS_RAW.items():
        for text, desc in items:
            out.append({"id": f"I{i:03d}", "cat": cat, "text": text, "desc": desc})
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
        {"id": "F01", "name": "لوحة التحكم 18 تبويباً", "desc": "02-application-control-panel/Y-Dimensions/public/panel/index.php — أي شاشة جديدة في التطبيق تحتاج تبويب/عمود مقابل."},
        {"id": "F02", "name": "releases.json", "desc": "مصدره 06-shared-components/config/releases.json (لا تعدّل المولَّد مباشرة — سبب فشل سابق)."},
        {"id": "F03", "name": "حزمة الأم-لوحة ZIP", "desc": "05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip — توليد حرفي (ZIP_STORED) منذ إصلاح الانحراف."},
        {"id": "F04", "name": "لوحة y-dimensions التابعة", "desc": "02-application-control-panel/Y-Dimensions/public/boards/y-dimensions/ + MAP.json — تُثبَّت بـ mother_panel.install.map."},
        {"id": "F05", "name": "بيئات التشغيل", "desc": "06-shared-components/config/environments.json (apiBaseUrl) ينعكس على APK و panel/data."},
        {"id": "F06", "name": "اختبارات اللوحة", "desc": "panel_security_test.php + panel_browser_test.cjs + panel_integration_test.py — أي تغيير API يجب أن يحدّثها."},
    ],
}


# ---------------------------------------------------------------------------
# 7-ب) الثيمات الـ15 (5 مجانية + 10 مميزة) — عرض المتجر
# ---------------------------------------------------------------------------

THEMES = [
    {"id": "violet", "name": "بنفسجي", "desc": "توهّج بنفسجي ناعم", "style": "GLOW", "premium": False, "colors": ["#6C4CF1", "#B347E0", "#E59BF0"]},
    {"id": "gold", "name": "ذهبي", "desc": "جمر ذهبي دافئ", "style": "EMBER", "premium": False, "colors": ["#9A741F", "#D1872C", "#F0A24D"]},
    {"id": "teal", "name": "فيروزي", "desc": "أمواج محيطية", "style": "OCEAN", "premium": False, "colors": ["#0E8278", "#0EA5E9", "#67C3F2"]},
    {"id": "rose", "name": "وردي", "desc": "بتلات ساكورا", "style": "SAKURA", "premium": False, "colors": ["#AA3E68", "#C2185B", "#E59BF0"]},
    {"id": "midnight", "name": "أزرق الليل", "desc": "سماء كونية هادئة", "style": "COSMIC", "premium": False, "colors": ["#2B3A67", "#4C6FFF", "#6B8CFF"]},
    {"id": "titan", "name": "غارة العمالقة", "desc": "فولاذ ونار ملحمية — بأنمي الخيال الملحمي", "style": "STEEL", "premium": True, "colors": ["#7E3B2F", "#B2452F", "#FF7A5C"]},
    {"id": "ninja", "name": "طريق النينجا", "desc": "نار برتقالية وورق أخضر — بأنمي المغامرات", "style": "FLAME", "premium": True, "colors": ["#E3742B", "#4C8C3F", "#7ED06A"]},
    {"id": "pirate", "name": "قرصان الشبح", "desc": "بحر أزرق وشراع أحمر — بأنمي البحار", "style": "OCEAN", "premium": True, "colors": ["#2C5AA8", "#B23A48", "#FF8A9B"]},
    {"id": "soul", "name": "شفرة الشينيغامي", "desc": "جليد أسود ونصل سماوي — بأنمي الأرواح", "style": "STEEL", "premium": True, "colors": ["#1F2D3D", "#2FA8D4", "#7FE3F2"]},
    {"id": "hunter", "name": "مسار الصياد", "desc": "زمرّد غابات — بأنمي الصيادين", "style": "FOREST", "premium": True, "colors": ["#1D7A54", "#2FBF8E", "#6FE0B0"]},
    {"id": "dragon", "name": "كرة التنين", "desc": "شمس برتقالية ذهبية — بأنمي القتال الأسطوري", "style": "EMBER", "premium": True, "colors": ["#D97714", "#F2A31D", "#FFE08A"]},
    {"id": "demon", "name": "غضب الشياطين", "desc": "قرمزي وليل بنفسجي — بأنمي الشياطين", "style": "FLAME", "premium": True, "colors": ["#8E2247", "#5B2A86", "#B48AFF"]},
    {"id": "alchemy", "name": "فولاذ الخيميائي", "desc": "صدأ وذهب قديم — بأنمي الخيمياء", "style": "EMBER", "premium": True, "colors": ["#8A5A1E", "#C2410C", "#FFA25C"]},
    {"id": "tokyo", "name": "طوكيو الليلية", "desc": "نيون سايبربانك — بأنمي المدن المستقبلية", "style": "NEON", "premium": True, "colors": ["#3D2B8F", "#E040A0", "#7FE8FF"]},
    {"id": "cosmos", "name": "نجم الفضاء", "desc": "ضباب كوني وتوهّج أزرق — بأنمي الفضاء", "style": "COSMIC", "premium": True, "colors": ["#4B2B7E", "#1E88A8", "#63D8E8"]},
]

# ---------------------------------------------------------------------------
# 7-ج) التطبيقات المرجعية — نأخذ منها الأفكار + ملاحظات تجربتك ومقارنتك
# ---------------------------------------------------------------------------

APPS = [
    {"id": "A01", "name": "GlassWire", "kind": "مراقبة بيانات الشبكة", "ideas": "لوحة استهلاك بيانات واضحة بالساعة/اليوم؛ تنبيهات تجاوز الحد؛ كشف التطبيقات المستهلكة.",
     "why": "مرجعك في مقارنة قراءة البيانات الشبكية — التطبيق يوازن قراءته بـqueryDetailsForDevice كما يفعل GlassWire."},
    {"id": "A02", "name": "Notion", "kind": "تنظيم ومذكرات", "ideas": "بلوكات محتوى قابلة للسحب؛ قوالب الصفحات؛ قواعد عرض متعددة لنفس البيانات.",
     "why": "قالب تجربة تحرير المذكرات المتعددة الأدوات (النسخة الحالية تعتمد WebView بنفس المنطق)."},
    {"id": "A03", "name": "Google Keep", "kind": "ملاحظات سريعة", "ideas": "إضافة بنقرة واحدة؛ تلوين الملاحظات؛ تذكيرات موقع/وقت مدمجة.",
     "why": "مرجع السرعة: أي ميزة مذكرة يجب أن تُضاف في أقل من ثانيتين."},
    {"id": "A04", "name": "Sleep Cycle", "kind": "تحليل النوم", "ideas": "تسجيل النوم بضغطة؛ تحليل الحركة بالمستشعر؛ درجة جودة يومية ورسوم بيانية.",
     "why": "المرجع الأساسي لفكرة استشعار النوم المُنفّذة في هذه الجولة (درجة 0-100 + تحليل حركة/مقاطعات)."},
    {"id": "A05", "name": "YNAB", "kind": "ميزانيات", "ideas": "ميزانيات بالظروف (envelope)؛ ميزانية كل ريال له وظيفة؛ تقارير الالتزام الشهري.",
     "why": "مرجع فكرة الميزانيات بالظرف وفلسفة «كل ريال له مهمة»."},
    {"id": "A06", "name": "Habitica", "kind": "عادات باللعبة", "ideas": "تحويل العادات إلى RPG؛ مكافآت/عقوبات؛ غزوات جماعية للعادات.",
     "why": "مرجع نظام النقاط والغزوات الحالي (Raids) — للتعميق الجماعي."},
    {"id": "A07", "name": "TickTick", "kind": "مهام", "ideas": "إضافة سريعة بالصوت؛ عرض التقويم؛ مصفوفة أيزنهاور؛ Pomodoro مدمج.",
     "why": "مرجع كثافة ميزات المهام مع بقاء الواجهة نظيفة — ميزان يجب الحفاظ عليه."},
    {"id": "A08", "name": "Duolingo", "kind": "تعلّم", "ideas": "سلاسل يومية؛ دروس مصغّرة أقل من 5 دقائق؛ مراجعة متباعدة (spaced repetition).",
     "why": "مرجع التعلّم المدمج (LearnScreen/LearningPrompt) وسلاسل الالتزام."},
    {"id": "A09", "name": "حاسبات الزكاة والصدقات", "kind": "مال إسلامي", "ideas": "حاسبة زكاة تلقائية من الدخل/المحفظة؛ تذكير الصدقة الأسبوعية.",
     "why": "مجال قريب من اهتمامات المستخدم (FaithScreen + المال) — أفكار التكامل بينهما."},
    {"id": "A10", "name": "MyFitnessPal", "kind": "صحة ورياضة", "ideas": "قاعدة أطعمة ضخمة؛ ربط التمارين بالسعرات؛ تقارير أسبوعية.",
     "why": "مرجع ربط المال (مصاريف الطعام) بالصحة (السعرات) في فكرة دفتر الوجبات."},
    {"id": "A11", "name": "Bitwarden", "kind": "أمان وكلمات مرور", "ideas": "تشفير zero-knowledge؛ قفل بيومتري؛ مشاركة آمنة؛ تدقيق قوة كلمات المرور.",
     "why": "مرجع معايير الأمان للخزنة (VaultCrypto) والنسخ الاحتياطي المشفّر."},
    {"id": "A12", "name": "Forest", "kind": "تركيز", "ideas": "زر تركيز واحد؛ مكافأة بصرية (شجرة)؛ منع مغادرة التطبيق أثناء الجلسة.",
     "why": "مرجع الأحادية البسيطة: زر واحد = تجربة كاملة — ينطبق على وضع النوم والتركيز."},
    {"id": "A13", "name": "MacroDroid", "kind": "أتمتة الهاتف دون برمجة", "ideas": "بناء قواعد من مشغّل + شروط + أفعال؛ قوالب جاهزة؛ معاينة واختبار قبل تشغيل الأتمتة.",
     "why": "ذكره المستخدم صراحةً كنقطة مقارنة لميزة أتمتة هاتف مرئية وسهلة؛ المطلوب دراسة نمط التفاعل والقيود، لا نسخ الاسم أو افتراض صلاحيات Android."},
]

REVIEW_ALERTS = [
    {"id": "review-reference-assets", "severity": "warning", "title": "مرجعا الإيموجي ومواصفات الجهاز غير موجودين بعد", "message": "فُحصت 35 صورة موجودة في المستودع، ومُسح النص القابل للاستخراج من 6 ملفات PDF فريدة (1,282 صفحة). لم يظهر مرجع بصري للتطبيقين؛ الكلمات العامة التي ظهرت كانت في سياقات غير مرتبطة بواجهة تطبيق. 921 صفحة في ثلاثة كتب ممسوحة/ضعيفة النص لم تُراجع بصرياً صفحةً صفحة، لذا تبقى المراجعة غير شاملة. لا تخمّن التصميم أو اسم التطبيق ولا تدمج تطبيق المواصفات حتى يظهر المرجع ويُحسم نطاقه.", "source": "08-upload-staging/05-websites-and-documentation/references/README.md"},
    {"id": "review-budget-rollover", "severity": "warning", "title": "ترحيل ميزانيات الظرف والتحذير غير موصولين", "message": "CHANGELOG.md يعلن ترحيلاً وتحذيراً عند 80%، لكن applyBudgetRolloverIfNeeded غير مستدعى، ويحسب مصروف الشهر الحالي لا السابق؛ BudgetTool/MoneyScreen لا يقرآن budgetCarry، ومورد moneypro_envelope_warn غير مستخدم. تكلفة خطة الوجبة محفوظة كـExtraRecord ولا تُضاف إلى ledger؛ هذه ملاحظة سلوك خارج نطاق R33. أُعيد R33 إلى المفتوح لنطاق الترحيل والتحذير فقط؛ أغلق التنبيه بعد إصلاح الحساب واختباره على شهرين، وإظهار التحذير عند 80% والتجاوز.", "source": "CHANGELOG.md:172; 01-mobile-app/Android/Y-Dimensions/app/src/main/kotlin/data/local/Store.kt:620-636; 01-mobile-app/Android/Y-Dimensions/app/src/main/kotlin/feature/money/MoneyTools.kt:423-455; 01-mobile-app/Android/Y-Dimensions/app/src/main/kotlin/feature/money/MoneyScreen.kt:191-196; 01-mobile-app/Android/Y-Dimensions/app/src/main/res/values/strings.xml:1201-1202"},
    {"id": "review-version-drift", "severity": "warning", "title": "تعارض تواريخ GitHub يمنع إثبات حالة الإصدار", "message": "المصدر المحلي يضبط 0.29.6/versionCode 2906 على beta، وصُحّح README.md وCHANGELOG.md كي لا يعلنا النشر. لكن GitHub يعرض v0.29.5 كـPre-release بتاريخ 2026-12-16 وv0.29.6 بتاريخ 2026-12-18، ولكل منهما APK وحزمة لوحة أم؛ كما تظهر التاغات البعيدة حتى v0.29.6. هذا وHEAD المحلي ba5fe95 المؤرخ 2026-12-18 يتجاوزان تاريخ المراجعة 2026-12-11. لا يمكن حسم ترتيب الأحداث من الأدلة الحالية؛ لا تعتبرها إصدارات منشورة في تاريخ المراجعة ولا تغيّر النسخة أو tags قبل تأكيد التاريخ/مصدر GitHub. سجلات handover_state.md المؤرخة 2026-12-14 إلى 2026-12-16، ومنها عنوان v0.30.0، ليست دليلاً على نشر سابق.", "source": "01-mobile-app/Android/Y-Dimensions/build-config.json:4-5; README.md:34; CHANGELOG.md:5; 05-websites-and-documentation/docs/dev/handover_state.md:13; gh release view v0.29.5 --json tagName,publishedAt,isPrerelease,assets; gh release view v0.29.6 --json tagName,publishedAt,isPrerelease,assets; git ls-remote --tags origin; git show -s --format=%ci HEAD; 05-websites-and-documentation/docs/dev/RELEASE_VERSIONING.md"},
    {"id": "review-android-build", "severity": "warning", "title": "بناء واختبارات Android غير متحققة محلياً", "message": "لا يظهر Java/JDK في بيئة العمل الحالية، لذلك لم يبدأ Gradle ولم تُثبت نتيجة بناء Android أو unit tests لهذه الجولة. أعد التحقق عند توفر JDK أو راجع تشغيل CI.", "source": "cd 01-mobile-app/Android/Y-Dimensions && ./gradlew testDebugUnitTest assembleDebug"},
]


# ---------------------------------------------------------------------------
# 8) تجميع data.js
# ---------------------------------------------------------------------------

def wild_prompt(w):
    scope_text = {
        "in_app_feature": "فكرة داخل Y-Dimensions؛ افحص توافقها مع المنتج ولا تُنشئ تطبيقاً منفصلاً.",
        "separate_app": "تطبيق/مشروع مستقل عن عميل Android؛ لا تدمجه في Y-Dimensions ولا تشارك الحساب أو البيانات قبل قرار صريح.",
        "scope_pending": "مكان الاستضافة غير محدد؛ اعرض خيارات مستقل/داخل Y-Dimensions واطلب حسمها قبل كتابة خطة دمج.",
        "standalone_pending_confirmation": "الافتراض المبدئي تطبيق مستقل؛ لا تدمجه قبل رؤية المرجع الفعلي وموافقة المستخدم على النطاق.",
    }.get(w.get("scope", "in_app_feature"), "لا تفترض مكان الاستضافة؛ اعرض الخيارات وحدد الاعتماد قبل التنفيذ.")
    return (
        "أنت مساعد تطوير برمجي خبير. حلّل الفكرة وحدّد منتجها ونطاقها قبل اقتراح أي كود.\n\n"
        "◆ عن التطبيق الحالي:\n" + APP_BRIEF + "\n\n"
        f"◆ المفهوم المقترح: «{w['name']}» ({w['field']}).\n"
        f"◆ وصف صاحب التطبيق لها: {w['desc']}\n"
        f"◆ حدود النطاق: {scope_text}\n\n"
        "◆ أنشئ المخرجات التالية بالعربية الواضحة:\n"
        "1) فوق 100 اقتراح تطوير فريد ومرقّم، مجمّع حسب المنتج والتقنية وتجربة الاستخدام والأمان والاختبار والتوسع؛ لا تكرر بنداً ولا تفترض تكاملاً غير مصرح به.\n"
        "2) اثنا عشر سؤالاً دقيقاً تكشف القيود والقرارات الغامضة، وتضع قرار مكان التطبيق ضمنها إذا كان النطاق غير محسوم.\n"
        "3) برومت تنفيذ نهائي يطلب المفهوم المحدد فقط، ويلتزم بالخصوصية والإتاحة، ولا يزعم تطبيقاً أو اختباراً لم يُبنَ فعلياً.\n"
        "لا تخترع مرجعاً أو نتائج اختبار، ولا تطلب أسراراً أو بيانات شخصية.\n"
    )


def main():
    screens = build_screens_block()
    ideas = build_ideas()
    assert len(ideas) >= 300, f"expected at least 300 ideas, got {len(ideas)}"
    wild_ideas = [
        {
            "id": w["id"],
            "name": w["name"],
            "field": w["field"],
            "desc": w["desc"],
            "scope": w.get("scope", "in_app_feature"),
            "prompt": wild_prompt(w),
            "groups": w["groups"],
            "questions": w["questions"],
        }
        for w in WILD_IDEAS
    ]
    data = {
        "meta": {
            "app": "Y- Dimensions",
            "version": "0.26.0 (versionCode 2600) — مولَّد بعد 0.25.8 (34)",
            "builtFrom": "ui-map.json (95 شاشة بمعاينات HTML حية) + تحليل الشيفرة الفعلي (38,000+ سطراً Kotlin)",
            "generatedAt": "2026-12-11",
        },
        "evaluation": EVALUATION,
        "critique": CRITIQUE,
        "reviewAlerts": REVIEW_ALERTS,
        "screens": screens,
        "popups": [
            {"id": f"P{i:02d}", "n": i, "name": n, "file": f, "host": h, "role": r, "testGuide": [t]}
            for i, (n, f, h, r, t) in enumerate(POPUPS, 1)
        ],
        "requirements": REQUIREMENTS,
        "questions": QUESTIONS,
        "answerInsights": ANSWER_INSIGHTS,
        "ideas": ideas,
        "ideaCategories": list(IDEAS_RAW.keys()),
        "themes": THEMES,
        "apps": APPS,
        "audioLibrary": AUDIO_LIBRARY,
        "adminModules": ADMIN_MODULES,
        "wildIdeas": wild_ideas,
        "appBrief": APP_BRIEF,
        "bookCategories": BOOK_CATEGORIES,
        "bookJsonTemplate": BOOK_JSON_TEMPLATE,
        "bookMd": render_book_md(),
    }
    OUT.write_text(
        "// بيانات موقع الخطة التفاعلي — مولّدة آلياً من 05-websites-and-documentation/project-plan-hub/tools/build_data.py (لا تعدّل يدوياً)\n"
        "window.YD_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")
    print(f"screens={len(screens)} popups={len(POPUPS)} ideas={len(ideas)} "
          f"requirements={len(REQUIREMENTS)} questions={len(QUESTIONS)} insights={len(ANSWER_INSIGHTS)}")


if __name__ == "__main__":
    main()
