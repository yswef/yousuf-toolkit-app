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
    "ToolsTab", "QuickAddSheet", "TasksScreen", "MoneyScreen", "MoneyProScreen", "WaterScreen",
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
    "MoneyScreen": "المال: الميزانية المتبقية للشهر في الرأس (من ميزانيات MoneyPro)، وضع الخصوصية (إخفاء المبالغ)، تحرير كامل للحركات مع سجل نشاط، ومشاركة الديون كنص — قسم المال (MoneyScreen + MoneyProScreen) واجهة واحدة.",
    "AchievementsScreen": "الإنجازات والشارات (جديدة 0.26.0): ميداليات برونزية/فضية/ذهبية للسلاسل الحقيقية (نشاط/ماء/إيمان/مهام/مذكرات/رياضة/مال) مع تقدّم كل شارة + زر مشاركة كل شارة كنص. الكود: feature/rewards/AchievementsScreen.kt.",
    "MoneyProScreen": "المال الاحترافي: تبويب «ميزانيات الظرف» بنظام ظرف حقيقي — رصيد يُرحَّل تلقائياً للشهر القادم (applyBudgetRolloverIfNeeded)، شريط ألوان (أخضر/برتقالي/أحمر) ونسبة استهلاك لكل ظرف وتحذير عند 80%، + قائمة الأمنيات والمدفوعات الدورية. الكود: feature/moneypro/MoneyProScreen.kt.",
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
    ("Money tools menu", "feature/money/MoneyScreen.kt + MoneyTools.kt", "money",
     "قائمة (⋮) «أدوات المال»: أمنيات، متكرر، ادخار، عملات، تحويل، وإعدادات المال (نطاق الأرصدة) — حل محل شاشة MoneyPro.",
     "افتح كل أداة وأضف عنصراً ثم احذفه؛ اختبر التحويل بين محافظتين بعملتين مختلفتين وتأكد من إظهار حالة النجاح/النقص."),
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
    {"id": "R01", "cat": "التوقيع والإصدار", "title": "إنشاء أسرار GitHub Secrets للتوقيع الإنتاجي (4 أسرار)", "done": True,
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
    {"id": "R08", "cat": "الإصدار", "title": "إطلاق v0.25.7 من التزام أخضر (والمتابعة v0.25.8/v0.26.0)", "done": True,
     "why": "✅ نُفِّذ: v0.25.7 ثم v0.25.8 نشرا من التزامات خضراء بنظام الترقية التلقائية (build-config + التاغ).",
     "steps": [
         {"text": "✅ v0.25.7 نُشر من التزام أخضر، ثم v0.25.8 (versionCode 34) بنظام الإصدار التلقائي."},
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
    {"id": "R21", "cat": "الأداء", "title": "قياس حجم APK وضبط minify/R8", "done": True,
     "why": "✅ فُعِّل في 0.26.0: isMinifyEnabled + isShrinkResources مع proguard-rules.pro (حماية JavascriptInterface + أسماء ملفات الأعطال). المتبقي: قياس APK Analyzer قبل كل إصدار.",
     "steps": [
         {"text": "✅ فُعِّل R8 مع proguard-android-optimize.txt و proguard-rules.pro.", "code": "./gradlew assembleRelease && ls -lh app/build/outputs/apk/release/"},
         {"text": "المتبقي: قِس الحجم قبل/بعد عبر APK Analyzer وسجّله في CHANGELOG."},
     ]},
    {"id": "R22", "cat": "الاختبار", "title": "اختبار بيئة الترقية (Upgrade path) من 0.25.4 → الأحدث",
     "why": "تعدد ملفات الحالة (state.json/accounts.json/device_settings) يخاطر بتلف الترقية.",
     "steps": [
         {"text": "ثبّت 0.25.4، أدخل بيانات، ثم حدّث للأحدث وتحقق من: الحسابات، المحافظ، المذكرات، القفل."},
     ]},
    {"id": "R23", "cat": "الموارد والصوتيات", "title": "أصوات مؤذنين (أذان) للمنبّه/الإنذار",
     "why": "طلبك: إضافة أصوات مؤذنين كخيار للتنبيهات. ✅ رفعت 12 تسجيلاً للمؤذّن محمد المرهبي في assts/adhan/محمد المرهبي/ (الأسماء موحّدة أذان 01..12) — المتبقي ربطها بالتطبيق.",
     "steps": [
         {"text": "✅ الملفات متوفرة ومفصولة عن الأذكار: assts/adhan/محمد المرهبي/أذان 01..12.m4a (انظر assts/README.md)."},
         {"text": "انقل نسخة مضغوطة إلى app/src/main/res/raw/ أو حمّلها عند الطلب من مجلد assts — ووثّق المصدر في الملف."},
         {"text": "أضف أسماء الأصوات في strings.xml ومنتقي النغمة في AlarmScreen (بيانات SoundsCatalog)."},
         {"text": "اختبر التشغيل: المنبّه → النغمة → معاينة الأذان، مع التأكد من عدم انقطاعه عند قفل الشاشة (WakeLock)."},
     ]},
    {"id": "R24", "cat": "الموارد والصوتيات", "title": "استبدال المؤثرات الصوتية المزعجة بأصوات مريحة (بديل اختياري)",
     "why": "المؤثرات الحالية (sfx_tap/success/error...) كانت صاخبة ومزعجة — استُبدلت في هذه الجولة بأصوات هادئة من نفس الأسماء؛ يمكنك اعتمادها أو طلب بديل آخر.",
     "steps": [
         {"text": "المؤثرات التسعة الحالية مولّدة بترددات منخفضة وذروة صوتية ≤ 30% (نفس ملفات R.raw.sfx_*)."},
         {"text": "إن رغبت أسلوباً آخر (أجراس/طبيعة) اذكر التفضيل في ملاحظاتك ويُعاد التوليد بنفس الأسماء بلا تغيير كود."},
         {"text": "اختبر على الجهاز: الأصوات في إعدادات الصوت (SoundFx) عند كل حدث حفظ/إنجاز."},
     ]},
    {"id": "R25", "cat": "الموارد والصوتيات", "title": "مكتبة الأذكار الكاملة (باقي الأذكار) — مفصولة عن الأذان",
     "why": "طلبك: فصل الأذان عن الأذكار وإكمال باقي الأذكار. ✅ الصباح والمساء متوفران (مشاري العفاسي) في assts/adhkar/{الصباح,المساء}/ — المطلوب بقية الأقسام الصوتية.",
     "steps": [
         {"text": "✅ المتوفر: أذكار الصباح + أذكار المساء (assts/adhkar/ — منفصلة عن assts/adhan/)."},
         {"text": "المطلوب إضافة: بعد الصلاة، النوم، الاستيقاظ، المنزل (دخول/خروج)، السفر، الطعام، الهم والحزن، المريض، المسجد، سيد الاستغفار والتكبيرات.", "code": "assts/adhkar/بعد الصلاة/  assts/adhkar/النوم/  assts/adhkar/الاستيقاظ/\nassts/adhkar/المنزل/  assts/adhkar/السفر/  assts/adhkar/الطعام/ …"},
         {"text": "ادمجها في شاشة الأذكار (feature/adhkar) مع مشغّل صوتي وتكرار عدّاد لكل ذكر."},
         {"text": "اختبر: التشغيل في الخلفية + الاستمرار عند قفل الشاشة + الحفظ بين الجلسات."},
     ]},
    {"id": "R26", "cat": "الموارد والصوتيات", "title": "أصوات القرّاء والمؤذّنين — فارس عباد أولاً ثم البقية",
     "why": "طلبك: إضافة باقي أصوات المقرئين وخصوصاً فارس عباد. كل قارئ في مجلد مستقل باسمه داخل assts/ — بصيغ موحدة وحقوق واضحة.",
     "steps": [
         {"text": "⭐ الأولوية القصوى: تسجيلات فارس عباد (تلاوات + أذكار) — مجلد assts/adhkar/فارس عباد/ و assts/adhan/فارس عباد/ عند توفّر أذانه."},
         {"text": "باقي القائمة: عبدالباسط عبدالصمد، سعد الغامدي، ماهر المعيقلي، ياسر الدوسري، خالد الجليل، ناصر القطامي، عبدالرحمن السديس، سعد الحميد، عبدالله عواد الجهني.", "code": "assts/adhkar/<اسم القارئ>/<الذكر>.mp3"},
         {"text": "اختر المصدر بحقوق واضحة (تسجيل شخصي أو مفتوح الترخيص) ووثّقه في assts/README.md."},
         {"text": "اختبر في التطبيق: التبديل بين القرّاء أثناء التشغيل دون انقطاع."},
     ]},
    {"id": "R27", "cat": "البيانات", "title": "استرداد المذكرات من تصدير MyDiary",
     "why": "طلبك: طريقة للاسترداد من تطبيق مذكراتك القديم. ✅ نُفّذ في هذه الجولة: MyDiaryImporter.kt يحلّل ملف التصدير النصي (تواريخ عربية/هندية + عنوان اختياري + نص) وزر «📥 استرداد» في شاشة المذكرات.",
     "steps": [
         {"text": "✅ المحلل MyDiaryImporter يفصل العنوان عن النص ويستخرج المزاج من سؤال «شعورك اليوم» ويستورد الأقدم أولاً مع تخطّي المكرر."},
         {"text": "من المذكرات → 📥 استرداد → اختر ملف MyDiary_all_*.txt → تظهر رسالة بعدد المستورد والمكرر."},
         {"text": "اختبر بملفك الحقيقي: MyDiary_all_1796683812768.txt (9 مذكرات من 2022 إلى 2027)."},
     ]},
    {"id": "R28", "cat": "الواجهات", "title": "توحيد واجهات التطبيق مع معاينات الخطة (نظام V3)",
     "why": "اكتشافك: معاينات موقع الخطة أجمل بكثير من واجهات التطبيق الحقيقية. نظام V3 (core/design/V3.kt) مبني على نفس لغة المعاينات (V3Hero/V3Row/V3HabitTile/V3Group…) — المطلوب ترحيل بقية الشاشات إليه شاشة بشاشة. أُضيف في 0.26.0: كل ثيم يغيّر زوايا وأشكال الواجهات (ThemeStyle → Shapes) ليصبح كل ثيم تجربة مختلفة.",
     "steps": [
         {"text": "✅ هذه الجولة: أُعيد بناء الأذكار بالكامل بأسلوب المعاينة + بطاقة الأذكار في الرئيسية (صباح/مساء)."},
         {"text": "✅ متابعة: شاشة الماء بأسلوب V3 + شاشة اليوم (قائمة مركّزة + أشكال الثيم) + الإعدادات + المال + شاشتا الإنجازات وسجل النشاط بالأسلوب V3 مباشرة."},
         {"text": "المتبقي حسب الأولوية: TasksScreen، WalletsScreen، النوم، ثم شاشات الأدوات الثانوية."},
         {"text": "القاعدة: كل شاشة مرحّلة تستبدل Card/Row الخام بمكوّنات V3 (V3Group/V3Row/V3SectionHeader) بنفس ألوان المعاينة (#6C4CF1 أساسي، خلفية فاتحة، بطاقات مستديرة 16-18dp)."},
         {"text": "التحقق من كل شاشة: مقارنة معاينتها في هذا الموقع مع لقطة من التطبيق — الفارق البصري يجب أن يختفي."},
     ]},

    {"id": "R30", "cat": "البنية", "title": "تفكيك state.json إلى نطاقات + تشفير كامل (VaultCrypto لكل البيانات)",
     "why": "طلبك: نسخة احتياطية كاملة مشفّرة بامتداد خاص بالتطبيق + تفكيك ملف الحالة (المال وحده قد يتجاوز مئات KB) + تشفير state.json كامل. البنية: ملف استخراج بصيغة خاصة (ydbackup) مشفّر AES-GCM مع استعادة كاملة.",
     "steps": [
         {"text": "افصل state.json إلى state.money.json / state.tasks.json / state.journal.json مع تحميل جزئي لكل نطاق."},
         {"text": "وسّع نمط VaultCrypto ليغطي كل ملفات الحالة (لا الخزنة فقط)."},
         {"text": "صيغة النسخ الاحتياطي: ملف .ydbackup مشفّر بكلمة مرور (PBKDF2 + AES-GCM) + توقيع داخلي لكشف العبث."},
     ]},

    {"id": "R31", "cat": "المزامنة", "title": "Offline-first حقيقي: طابور outbox + حل تعارضات ظاهر + شريط حالة اتصال",
     "why": "sync.php ينتظر طابور عمليات مع إعادة محاولة عند العودة؛ التعارضات اليوم last-write-wins مخفية؛ ولا يوجد شريط حالة اتصال (متصل/آخر مزامنة/فشل).",
     "steps": [
         {"text": "طابور outbox على الجهاز: كل تعديل يُسجَّل ويُرسل عند توفّر الشبكة مع إعادة محاولة."},
         {"text": "اعرض التعارض للمستخدم بدل الحذف الصامت (Diff + اختيار النسخة)."},
         {"text": "شريط حالة اتصال دائم في شاشة الحساب + ضغط gzip للمزامنة."},
     ]},

    {"id": "R32", "cat": "الأتمتة", "title": "الإشعارات الذكية: ملخص صباحي + تذكير الماء + قواعد if-then للإشعارات",
     "why": "طلبك: إشعار صباحي واحد (المهام المتبقية + الماء + أولوية اليوم) بدل الإشعارات المنفصلة، وتذكير ماء عند الانقطاع الطويل، وقواعد «إذا وصل إشعار بنك X فسجّل مصروفاً» (matchingNotificationRule موجود جزئياً).",
     "steps": [
         {"text": "ملخص صباحي مجدول بـWorkManager في وقت نشاطك (بعد الفجر/الصباح)."},
         {"text": "تذكير ماء تلقائي عند انقطاع العدّاد (ساعتان مثلاً)."},
         {"text": "محرك قواعد if-then كامل فوق NotificationCollectorService + WalletTxParser."},
     ]},

    {"id": "R33", "cat": "المال", "title": "ميزانيات بالظرف + تقارير PDF شهرية + دفتر وصفات مرتبط بالمال",
     "why": "طلبك من قسم المال الأولوية القصوى: ميزانيات الظرف داخل MoneyPro، تقارير PDF شهرية للعادات والمال قابلة للمشاركة، ودفتر وصفات/وجبات مرتبط بسجل المال والسعرات.",
     "steps": [
         {"text": "ميزانيات الظرف (envelope): ظرف لكل فئة بمبلغ ينتقل منه، وتنبيه عند الاقتراب."},
         {"text": "تقرير PDF شهري (المال + العادات + النوم) قابل للمشاركة عبر SAF."},
         {"text": "دفتر وصفات: وجبة بسعرات ومكوّنات تُسجَّل كمصروف اختيارياً."},
     ]},

    {"id": "R34", "cat": "الخصوصية", "title": "Auto-lock مؤقّت + قفل بيومتري للنسخ + إشعار جهاز جديد + وضع ضيف",
     "why": "طلبك أمان: AppLockGate موجود لكن بلا مؤقّت خلفية، والنسخ الاحتياطي غير محمي بيومترياً، ولا إشعار بجهاز جديد (بيانات DevicesScreen كافية).",
     "steps": [
         {"text": "مؤقّت Auto-lock قابل للضبط (1/5/15 دقيقة خلفية)."},
         {"text": "قفل بيومتري قبل تفعيل النسخ الاحتياطي + إعادة تشفير عند تغيير الرمز."},
         {"text": "إشعار عند تسجيل دخول من جهاز جديد + وضع ضيف يخفي البيانات الحساسة."},
     ]},

    {"id": "R35", "cat": "البيانات", "title": "تصدير المذكرات EPUB/Markdown/نص + تقارير تشخيصية شاملة",
     "why": "طلبك: تصدير المذكرات بصيغ منظمة (EPUB/Markdown/نص)، والتقارير التشخيصية الكاملة (نفسية/دينية/مالية) بنسبة وصول للنجاح — بناء على بيانات المزاج والصلاة والمال.",
     "steps": [
         {"text": "مصدّر EPUB/Markdown/نصي للمذكرات مع الصور والخلفيات."},
         {"text": "تقرير تشخيصي شامل أسبوعي/شهري بنسبة موحّدة للنجاح."},
         {"text": "بطاقات مشاركة (Share cards) للإنجازات بتصميم يحمل شعار التطبيق."},
     ]},

    {"id": "R36", "cat": "الاختبار", "title": "اختبارات MoneyMath/Store + Baseline Profiles + قياس أول إطار",
     "why": "خط النار المالي (MoneyMath) وStore بلا تغطية كافية، والشاشات الثقيلة (Home/Money/Git book) بلا Baseline Profiles.",
     "steps": [
         {"text": "اختبارات MoneyMath (تحويلات العملات/الأرصدة) و Store (toggle/archive/audit).", "code": "./gradlew testDebugUnitTest"},
         {"text": "Baseline Profile module للشاشات الثقيلة + قياس أول إطار <500ms."},
     ]},

    {"id": "R37", "cat": "الواجهات", "title": "جمل «نور» الصوتية بالحركات — برومبت توليد لكل جملة",
     "why": "طلبك: كل جملة تُقال صوتياً (درجاً) تُكتب بالحركات في كتلة كود قابلة للنسخ لإرسالها لأي موديل توليد صوتي، حتى لا ينطق الذكاء الاصطناعي الحركات خاطئة. في التطبيق تُعرض الجمل عادية بلا حركات.",
     "steps": [
         {"text": "الجملة الأولى — «مرحباً! أنا نور، رفيقتك في رحلتك اليومية.» (انسخها كما هي للنموذج الصوتي):", "code": "مَرْحَباً! أَنَا نُور، رَفِيقَتُكَ فِي رِحْلَتِكَ الْيَوْمِيَّةِ."},
         {"text": "الجملة الثانية — «هيا نخطط ليومك بخطوات صغيرة تدوم.»", "code": "هَيَّا نُخَطِّطْ لِيَوْمِكَ بِخُطُوَاتٍ صَغِيرَةٍ تَدُوم."},
         {"text": "الجملة الثالثة — «تذكر: الانتكاس ليس فشلاً، العودة هي النجاح.»", "code": "تَذَكَّرْ: الِانْتِكَاسُ لَيْسَ فَشْلاً، الْعَوْدَةُ هِيَ النَّجَاح."},
         {"text": "الجملة الرابعة — «كل مهمة صغيرة تكمل لوحة يومك الجميلة.»", "code": "كُلُّ مُهِمَّةٍ صَغِيرَةٍ تُكَمِّلُ لَوْحَةَ يَوْمِكَ الْجَمِيلَة."},
         {"text": "الجملة الخامسة — «اشرب كوب ماء الآن، جسدك يشكرك.»", "code": "اشْرَبْ كَوْبَ مَاءٍ الآنَ، جَسَدُكَ يَشْكُرُك."},
         {"text": "الجملة السادسة — «صلاة في وقتها تفتح لك أبواب البركة.»", "code": "صَلَاةٌ فِي وَقْتِهَا تَفْتَحُ لَكَ أَبْوَابَ الْبَرَكَة."},
         {"text": "الجملة السابعة — «أنا هنا كل صباح أذكّرك بأولويتك الأولى.»", "code": "أَنَا هُنَا كُلَّ صَبَاحٍ أُذَكِّرُكَ بِأَوْلَوِيَّتِكَ الْأُولَى."},
         {"text": "قاعدة الإنتاج: الجملة تُقرأ للنموذج كما هي مع طلب نبرة دافئة وإيقاع طبيعي، ولا تُحذف الحركات من النص المرسل."},
     ]},

    {"id": "R38", "cat": "الواجهات", "title": "مراجعة الواجهات الثانية — الملاحظات المُلزمة (هيدر موحّد + إعادة تصميم الشاشات)",
     "why": "ملاحظاتك المُلزمة: واجهات التطبيق يجب أن تشبه معاينات الموقع تماماً مع ملاحظاتك الجديدة. هذه خطة المراجعة الثانية بشاشة بشاشة.",
     "steps": [
         {"text": "✅ الهيدر الموحّد (كل الصفحات): أفاتار→البروفايل، المستوى وXP، الحيوية (تعبئة +20 كل 30 دقيقة)، النقاط ◆ مع شراء، شارة PRO/FREE، المتجر، الإعدادات."},
         {"text": "✅ الرئيسية: بطاقة بطل حُذفت → بطاقة المؤشرات (دوائر جوانب الحياة + كلمة الجودة + عبارة يومية)، وبلاطة الطاقة → بلاطة الإحصائيات."},
         {"text": "✅ حاسبة العمر الكاملة (سنوات/شهور/أيام + إجماليات + عيد ميلاد + برج + كواكب + فرق تاريخين)."},
         {"text": "✅ التسجيل: صورة + اسم + جنس + ميلاد بثلاثة حقول (عمر تلقائي) + جنسية (تلقائي/يدوي) + طول/وزن اختياري + هدف + تفعيل."},
         {"text": "المتبقي حسب ملاحظاتك: شاشة الدخول ثلاثية الأبعاد + حسابات، المهام (قائمة/تقويم/عادات/بومودورو/ايزنهاور + تصفية + تحديد متعدد)، المال (تبويبان + إدماج MoneyPro)، الماء بالتر، الإعدادات (حذف الألوان/الحركة + إشعارات + تقارير)، المذكرات (قوالب + إحصاءات مزاج + تصدير)، الصلاة (منسية/متأخرة + أذان)، التمارين (خطة توليد)، النوم (قفل الشاشة)، الجدار (استهلاك التطبيقات)، الخزنة (تحذير + استرجاع الرمز)."},
     ]},

    {"id": "R39", "cat": "التطبيق", "title": "حاسبة العمر الكاملة (كل ميزات التطبيقات المشابهة)",
     "why": "طلبك: كل ميزات تطبيق حاسبة العمر. نُفِّذت في شاشة واحدة (feature/agecalc/AgeCalculatorScreen.kt) وتُربط ببيانات الميلاد من التسجيل.",
     "steps": [
         {"text": "✅ العمر الدقيق (سنة/شهر/يوم) + إجماليات (شهور/أسابيع/أيام/ساعات)."},
         {"text": "✅ يوم الولادة + البرج + العد التنازلي لعيد الميلاد القادم (مع مفاجأة في يومه)."},
         {"text": "✅ العمر على الكواكب (عطارد/الزهرة/المريخ/المشتري/زحل) + حاسبة الفرق بين تاريخين."},
         {"text": "✅ حقول يوم/شهر/سنة منفصلة (بطريقة سهلة) + القراءة من تاريخ ميلاد الملف الشخصي."},
     ]},

    {"id": "R29", "cat": "الكتب والقراءة", "title": "جلب كتب PDF للقراءة + نظام أرشفة وبحث متعدد المعايير",
     "why": "طلبك: نظام كامل لكتب PDF — جلب وقراءة، قائمة فئات كبيرة شاملة (روايات، كتب دينية، علم نفس…) لكل فئة معناها وفئاتها الفرعية، زر في الإعدادات يستخرج ملف MD بالفئات كاملة، وتحت الزر قالب بيانات JSON لكل كتاب، ونظام بحث متعدد المعايير، وطلب الكتب الناقصة مع التوصيات.",
     "steps": [
         {"text": "✅ هذه الجولة: شجرة الفئات الكاملة — 26 فئة رئيسية بمعانيها + 264 فئة فرعية (روايات ← حب/رعب/إثارة…، دينية ← تفسير/حديث/فقه…، علم نفس ← تطوير ذات/قلق…) + قالب بيانات JSON لكل كتاب (29 حقلاً رئيسياً مع حقول المؤلف المتداخلة) + زر «استخراج ملف فئات الكتب (MD)» في إعدادات موقع الخطة مع بطاقة القالب تحته (تصحيحك: المكان إعدادات الموقع لا التطبيق)."},
         {"text": "زر إعدادات موقع الخطة: «📚 استخراج ملف فئات الكتب (MD)» يُنشئ ملفاً فيه كل الفئات الكبيرة وتحت كل واحدة فئاتها الفرعية، وفي نهايته قالب بيانات JSON — وتحت الزر مباشرة بطاقة «قالب بيانات الكتاب» مع زر نسخ."},
         {"text": "جلب الكتب PDF من مصادر مفتوحة/مكتبات رقمية مع توثيق المصدر وحقوق النشر، وحفظها في مكتبة الكتب داخل الأدوات (قراءة PDF + استمرارية القراءة)."},
         {"text": "نظام الأرشفة الكامل: كل كتاب يُسجَّل ببيانات القالب: اسم الكتاب، فئته، تصنيفاته، تاريخ الإصدار، اسم المؤلف، الوصف، التقييم، عدد النسخ المباعة، عدد الصفحات، توفر جزء ثاني، كتب المؤلف الأخرى، بيانات المؤلف، الكتب المشابهة، كلمات البحث المفتاحية (+ اللغة، الناشر، ISBN، حالة القراءة، تقييمي الشخصي، ملاحظاتي…)."},
         {"text": "بحث متعدد المعايير: فئة + أكثر من تصنيف معاً + تاريخ إصدار محدد + تقييم + مؤلف + عدد صفحات + حالة القراءة — معايير تُدمج بحرية (و/أو) وتُحفظ كعمليات بحث مفضلة."},
         {"text": "ميزة طلب كتاب ناقص: قائمة طلبات بأولوية وحالة (مطلوب/تم جلبه) + توصيات واقتراحات كتب مشابهة بناءً على القراءات والتقييمات وكلمات البحث."},
     ]},
]

# ---------------------------------------------------------------------------
# 4-ب) مكتبة الصوتيات — فصل الأذان عن الأذكار + خطة القرّاء
# ---------------------------------------------------------------------------

AUDIO_LIBRARY = {
    "adhan": [
        {"name": "محمد المرهبي", "files": 12, "done": True,
         "path": "assts/adhan/محمد المرهبي/أذان 01..12.m4a", "note": "12 تسجيلاً — الأسماء موحّدة بعد التنظيف"},
    ],
    "adhanPlanned": [
        "فارس عباد", "سعد الغامدي", "ماهر المعيقلي", "ياسر الدوسري", "خالد الجليل",
        "ناصر القطامي", "سعد الحميد", "عبدالله عواد الجهني",
    ],
    "adhkar": [
        {"name": "أذكار الصباح", "done": True, "path": "assts/adhkar/الصباح/", "reciter": "مشاري العفاسي"},
        {"name": "أذكار المساء", "done": True, "path": "assts/adhkar/المساء/", "reciter": "مشاري العفاسي HD"},
        {"name": "أذكار بعد الصلاة", "done": False, "path": "assts/adhkar/بعد الصلاة/"},
        {"name": "أذكار النوم", "done": False, "path": "assts/adhkar/النوم/"},
        {"name": "أذكار الاستيقاظ", "done": False, "path": "assts/adhkar/الاستيقاظ/"},
        {"name": "أذكار المنزل (دخول/خروج)", "done": False, "path": "assts/adhkar/المنزل/"},
        {"name": "أذكار السفر", "done": False, "path": "assts/adhkar/السفر/"},
        {"name": "أذكار الطعام", "done": False, "path": "assts/adhkar/الطعام/"},
        {"name": "أذكار الهم والحزن", "done": False, "path": "assts/adhkar/الهم والحزن/"},
        {"name": "أذكار المريض", "done": False, "path": "assts/adhkar/المريض/"},
        {"name": "أذكار المسجد", "done": False, "path": "assts/adhkar/المسجد/"},
        {"name": "سيد الاستغفار والتكبيرات", "done": False, "path": "assts/adhkar/متنوعة/"},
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
    {"id": "Q33", "group": "واجهات جديدة", "text": "مؤقت البومودورو: ما مدد العمل/الراحة المفضلة (25/5 كلاسيكي أم تختارها؟) وهل يحتسب ضمن وقت التركيز في الإحصاءات؟", "hint": ""},
    {"id": "Q34", "group": "واجهات جديدة", "text": "الماء بالتر: اذكر أحجام العبوات التي تستخدمها فعلاً (قارورة 330/500/750 مل، لتر، جالون…) لأضيفها كأنواع أساسية.", "hint": "من ملاحظاتك: اضافة نوع جديد بعدد لترات محدد."},
    {"id": "Q35", "group": "واجهات جديدة", "text": "أسباب التأخير الشرعية للصلاة: ما القائمة التي تريدها؟ (سفر، مرض، نوم، نسيان، عمل…).", "hint": "من ملاحظاتك: مع اختيار السبب الشرعي وتسجيل ملاحظة."},
    {"id": "Q36", "group": "واجهات جديدة", "text": "أيقونات المزاج (الإيموجي): هل نستخدم نفس أيقونات تطبيق المذكرة أم أقرب منها؟ وضّح التوزيع: مجاني/بالنقاط/مع PRO.", "hint": "سألتَ صراحة: هل نضعهم نفسهم أم أجد غيرهم مشابهين؟"},
    {"id": "Q37", "group": "واجهات جديدة", "text": "الخطة التدريبية: كم يوم تمرين في الأسبوع (3/4/5) وكم مدة الجلسة؟ وهل تريد أيام راحة ثابتة أم مرنة؟", "hint": "من ملاحظاتك: يوم ظهر/صدر/أفخاذ/راحة."},
    {"id": "Q38", "group": "واجهات جديدة", "text": "الكتب من لوحة الأم: هل يُحمَّل الكتاب عند فتحه فقط (توفير مساحة) أم تحميل مسبق للكتب المفضلة؟", "hint": "من ملاحظتك: الكتب تنضاف للوحة الأم وتُنزَّل من التطبيق كي لا يكبر حجمه."},
    {"id": "Q39", "group": "واجهات جديدة", "text": "قفل الشاشة وقت النوم: تأكيد آلية الإيقاف — «ضغط الزر 5 مرات = حالة طارئة تستوجب إيقاف المؤقت»؟ وهل القفل يمنع كل التطبيقات أم يذكّر فقط؟", "hint": "من ملاحظاتك على شاشة النوم."},
    {"id": "Q40", "group": "واجهات جديدة", "text": "جدار الحماية (منع التطبيقات عن النت): هل يعمل عبر VPN محلي (يطلب تفعيل مرة واحدة) — وهل تريد استثناءات للتطبيقات النسخ الاحتياطي؟", "hint": "من ملاحظاتك: مثل GlassWire مع الاستهلاك والايقونات."},
    {"id": "Q41", "group": "إنجازات الميزات", "text": "إنجازات «المال»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة (نص كل سطر إنجاز).", "hint": "صفحة إنجازات لكل ميزة — أنت تضيفها وأنا أبنيها."},
    {"id": "Q42", "group": "إنجازات الميزات", "text": "إنجازات «المهام»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q43", "group": "إنجازات الميزات", "text": "إنجازات «المذكرات»: أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q44", "group": "إنجازات الميزات", "text": "إنجازات «الصحة» (ماء/نوم/رياضة): أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
    {"id": "Q45", "group": "إنجازات الميزات", "text": "إنجازات «الإيمان» (صلاة/أذكار): أضف هنا الأوسمة والإنجازات التي تريدها لهذه الميزة.", "hint": ""},
]

# ---------------------------------------------------------------------------
# 5-ب) اقتراحات مولّدة من إجابات الاستكشاف الفعلية
# ---------------------------------------------------------------------------

ANSWER_INSIGHTS = [
    {"id": "AI01", "from": "ملاحظات الواجهات", "title": "هيدر واحد يجمع كل شيء",
     "text": "ملاحظتك للرئيسية أصبحت قانوناً لكل الصفحات: أفاتار→البروفايل، النقاط ◆ بزر شراء، شارة PRO/FREE بجانب الإعدادات، رمز المتجر، وXP/المستوى — الهيدر الموحّد AppHeader نُفِّذ ويُبنى عليه الباقي."},
    {"id": "AI02", "from": "ملاحظات الواجهات", "title": "اقتصاد الحيوية والنقاط",
     "text": "الطاقة تتعبّى +20 كل نص ساعة مجاناً حتى السعة، والنقاط تشتري تعبئة كاملة (50) أو توسعة خزان دائمة (300) — وباقات نقاط بالدولار/الريال عبر جيب وكريمي مع تفعيل بالدعم (فلسفتك: بلا إعلانات مزعجة)."},
    {"id": "AI03", "from": "ملاحظات الواجهات", "title": "الكتب تُحمَّل لا تُدمج",
     "text": "استراتيجيتك للكتب: تُضاف إلى لوحة الأم ثم يُنزّلها التطبيق عند الحاجة — يحافظ على حجم APK صغيراً ويسمح بمكتبة ضخمة. الخطوة التالية: تدفق التحميل داخل التطبيق مع تخزين مؤقت وحذف ذكي."},
    {"id": "AI04", "from": "ملاحظات الواجهات", "title": "الصلاة بواقعية",
     "text": "تسجيل الصلاة يجب أن يفهم الوقت: ما فات وقته يُسجَّل «منسية»، والمتأخر يُسجَّل بتأخير مع سبب شرعي وملاحظة، ولا يُقبل تسجيل صلاة قبل دخول وقتها — مع أذان بصوتيات المؤذّنين وإشعار صامت للصلاة السابقة."},
    {"id": "AI05", "from": "ملاحظات الواجهات", "title": "نور تتكلم بالحركات",
     "text": "جمل نور الصوتية تُكتب بالحركات في كتلة كود قابلة للنسخ (المتطلب R37) لتُرسل لأي موديل توليد صوتي بنبرة دافئة — وفي التطبيق تظهر عادية."},
    {"id": "AI06", "from": "ملاحظات الواجهات", "title": "الإعدادات: نظافة وتخصيص",
     "text": "حذف الألوان والحركة (كل ثيم له ألوانه والحركة كاملة)، إبقاء الوضع الداكن + اللغة بجانبه، الاختبارات والمقدمة للإدمن فقط، وقسم تقارير كامل — الإعدادات صفحة القرار وستُعاد جولتها بالكامل."},
]

# ---------------------------------------------------------------------------
# 6) بنك الـ150 فكرة — كلها مبنية على ملاحظات الكود الفعلية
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
        {"id": "F01", "name": "لوحة التحكم 18 تبويباً", "desc": "server/public/panel/index.php — أي شاشة جديدة في التطبيق تحتاج تبويب/عمود مقابل."},
        {"id": "F02", "name": "releases.json", "desc": "مصدره config/releases.json (لا تعدّل المولَّد مباشرة — سبب فشل سابق)."},
        {"id": "F03", "name": "حزمة الأم-لوحة ZIP", "desc": "docs/mother-panel/y-dimensions-mother-panel.zip — توليد حرفي (ZIP_STORED) منذ إصلاح الانحراف."},
        {"id": "F04", "name": "لوحة y-dimensions التابعة", "desc": "server/public/boards/y-dimensions/ + MAP.json — تُثبَّت بـ mother_panel.install.map."},
        {"id": "F05", "name": "بيئات التشغيل", "desc": "config/environments.json (apiBaseUrl) ينعكس على APK و panel/data."},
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
]


# ---------------------------------------------------------------------------
# 8) تجميع data.js
# ---------------------------------------------------------------------------

def wild_prompt(w):
    """البرومت المبدئي لكل فكرة شاطحة: يعرّف الموديل بالتطبيق والميزة ويطلب المخرجات الثلاثة."""
    return (
        "أنت مساعد تطوير برمجي خبير. مهمتك بناء مخرجات متكاملة لميزة جديدة في تطبيق «Y- Dimensions».\n\n"
        "◆ عن التطبيق:\n" + APP_BRIEF + "\n\n"
        f"◆ الميزة المقترحة: «{w['name']}» ({w['field']}).\n"
        f"◆ وصف صاحب التطبيق لها: {w['desc']}\n\n"
        "◆ أنشئ المخرجات التالية بالعربية الواضحة:\n"
        "1) قسم «اقتراحات تطوير الفكرة»: فوق 100 اقتراح مرقّم (رقم + عنوان قصير + شرح واضح)، "
        "مرتّبة في مجموعات (النواة التقنية، تجربة المستخدم، الذكاء، التكاملات، الأمان، الأداء، التوسع…)، "
        "بنفس أسلوب قوائم بنك الأفكار، وكل اقتراح مستقل قابل للاختيار.\n"
        "2) قسم «أسئلة واستفسارات»: 12 سؤالاً دقيقة توضّح الجوانب الغامضة من الفكرة.\n"
        "3) قسم «برومت إضافة الميزة»: برومبت جاهز يطلب فقط إضافة هذه الميزة إلى التطبيق دون أي شيء آخر، "
        "مراعياً قواعد المشروع: لا بيانات وهمية، واجهة سريعة نظيفة تُستخدم بيد واحدة، أزرار مرتّبة ومركزة، "
        "وكل شيء مبني على تحليل الكود الفعلي.\n"
    )


def main():
    screens = build_screens_block()
    ideas = build_ideas()
    assert len(ideas) == 300, f"expected 300 ideas, got {len(ideas)}"
    wild_ideas = [
        {
            "id": w["id"],
            "name": w["name"],
            "field": w["field"],
            "desc": w["desc"],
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
            "builtFrom": "ui-map.json (94 شاشة بمعاينات HTML حية) + تحليل الشيفرة الفعلي (38,000+ سطراً Kotlin)",
            "generatedAt": "2026-12-11",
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
        "// بيانات موقع الخطة التفاعلي — مولّدة آلياً من tools/build_data.py (لا تعدّل يدوياً)\n"
        "window.YD_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")
    print(f"screens={len(screens)} popups={len(POPUPS)} ideas={len(ideas)} "
          f"requirements={len(REQUIREMENTS)} questions={len(QUESTIONS)} insights={len(ANSWER_INSIGHTS)}")


if __name__ == "__main__":
    main()
