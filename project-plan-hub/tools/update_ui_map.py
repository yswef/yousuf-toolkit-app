#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""يحدّث ui-map.json: شاشات جديدة (الإنجازات/سجل النشاط) + وصف الشاشات المعدّلة."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UI_MAP = ROOT / "ui-map.json"

BASE_CSS = """
*{box-sizing:border-box}
body{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}
*{ -webkit-font-smoothing:antialiased }
.phone{max-width:412px;margin:0 auto;min-height:100vh;background:#FBF9FF;position:relative;padding-bottom:78px}
.topbar{display:flex;align-items:center;gap:12px;padding:14px 16px 8px;background:transparent}
.avatar{width:40px;height:40px;border-radius:50%;background:#E9E3FF;color:#241A52;display:grid;place-items:center;font-weight:700}
.topbar-title{flex:1}.topbar-title h1{margin:0;font-size:19px;font-weight:700}
.topbar-title p{margin:2px 0 0;font-size:11px;color:#5E5A6E}
.iconbtn{width:40px;height:40px;border-radius:50%;border:0;background:transparent;color:#1B1A24;font-size:18px;cursor:pointer}
.body{padding:8px 16px 24px;display:grid;gap:14px}
.card{background:#FFFFFF;border-radius:18px;padding:16px;box-shadow:0 10px 26px rgba(38,27,80,.06);border:1px solid #DDD7EA}
.group{background:#F3EFFA;border-radius:24px;overflow:hidden}
.row{display:flex;align-items:center;gap:12px;padding:14px 16px;min-height:60px}
.row+.row{border-top:1px solid #E4DEEF}
.row .ic{width:40px;height:40px;border-radius:50%;background:#E9E3FF;display:grid;place-items:center;flex:none}
.row .t{flex:1}.row .t b{display:block;font-size:14px}.row .t span{font-size:11px;color:#5E5A6E}
.hero{background:linear-gradient(135deg,#6C4CF1,#8B6CFF);border-radius:28px;padding:20px;color:#fff}
.hero h2{margin:0 0 6px;font-size:17px}
.hero p{margin:0;font-size:12px;opacity:.92}
.bar{height:8px;border-radius:99px;background:rgba(255,255,255,.28);margin-top:12px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:99px;background:#FFD54F}
.medal{width:52px;height:52px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:22px}
.pill{display:inline-block;padding:6px 12px;border-radius:99px;font-size:11px;font-weight:700}
"""


def page(title, subtitle, body_html):
    return (
        '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1"><title>'
        + title
        + "</title><style>"
        + BASE_CSS
        + "</style></head><body><div class='phone'>"
        + "<div class='topbar'><button class='iconbtn'>›</button><div class='topbar-title'><h1>"
        + title
        + "</h1><p>"
        + subtitle
        + "</p></div></div><div class='body'>"
        + body_html
        + "</div></div></body></html>"
    )


ACHIEVEMENTS_HTML = page(
    "الإنجازات والشارات",
    "كل سلسلة تبدأ بخطوة واحدة",
    """
<div class='hero'><h2>فتحت 3 من 7 شارات</h2><p>استمر لفتح الشارات الذهبية — بياناتك الحقيقية هي مصدر كل شارة.</p>
<div class='bar'><i style='width:43%'></i></div></div>
<div class='group'>
<div class='row'><div class='medal' style='background:linear-gradient(135deg,#FFD54F,#FFA000)'>🏆</div><div class='t'><b>سلسلة النشاط</b><span>أيام متتالية بنشاط واحد على الأقل — 7 أيام</span></div><span class='pill' style='background:#FFF3D6;color:#8A6100'>فضية</span></div>
<div class='row'><div class='medal' style='background:linear-gradient(135deg,#FFD54F,#FFA000)'>💧</div><div class='t'><b>بطل الماء</b><span>أيام بلغت فيها هدف الماء — 12 يوماً</span></div><span class='pill' style='background:#FFF3D6;color:#8A6100'>فضية</span></div>
<div class='row'><div class='medal' style='background:linear-gradient(135deg,#D8A06A,#B46A3C)'>🌙</div><div class='t'><b>سلسلة الإيمان</b><span>أيام صلاة كاملة — 4 أيام</span></div><span class='pill' style='background:#F6E7D8;color:#7A4415'>برونزية</span></div>
<div class='row'><div class='medal' style='background:linear-gradient(135deg,#DDD8E6,#BDB8C9)'>🔒</div><div class='t'><b>منجز المهام</b><span>مهام مكتملة — 8 من 10</span></div><span class='pill' style='background:#ECEAF3;color:#5E5A6E'>مقفلة</span></div>
</div>""",
)

AUDIT_HTML = page(
    "سجل النشاط",
    "كل تعديل مالي أو مذكرة موثّق",
    """
<div class='card'><b style='font-size:13px'>آخر النشاطات</b></div>
<div class='group'>
<div class='row'><div class='ic'>💰</div><div class='t'><b>المال · إضافة</b><span>قهوة: 1500 YER — اليوم 09:12</span></div></div>
<div class='row'><div class='ic'>✏️</div><div class='t'><b>المال · تعديل</b><span>الراتب: 2000 → 2200 SAR — أمس 21:40</span></div></div>
<div class='row'><div class='ic'>📓</div><div class='t'><b>المذكرات · إضافة</b><span>يوم جديد — أمس 18:02</span></div></div>
<div class='row'><div class='ic'>🗑️</div><div class='t'><b>المال · حذف</b><span>نقلة مكررة: 500 YER — قبل يومين</span></div></div>
</div>""",
)

DESCRIPTION_UPDATES = {
    "JournalScreen": "المذكرات بثلاثة تبويبات: القائمة (إيموجي+تاريخ+عنوان+مقتطف مع بحث وحذف بالسحب)، الإحصاءات (عدّاد أيام+مشاركة صورة، ذكريات اليوم، تنوير يومي+قوالب أسئلة، أعمدة مزاج 7/30/90/الكل مع حلقة استقرار، أفضل يوم، أسبوع النار/الثلج، إنجازات)، والإعدادات (سؤال لماذا، قفل برمز التطبيق، مزاج افتراضي، تذكير نسخ احتياطي، تصدير TXT مجاني/PDF وباقة كاملة للمشتركين بالفترات).",
    "FaithScreen": "الإيمان ببوّابتَي: «اليوم» (مواقيت فلكية لكل صلاة + مدينة قابلة للتغيير، تسجيل في الوقت فقط، السابقة فائتة والقادمة مغلقة) و«الإدخال المتأخر» (لكل فائتة سبب: متأخرة بعذر/مؤجلة/فاتت مع ملاحظة) + إشعار أذان لكل صلاة وإشعار صامت للفائت يفتح التبويب مباشرة.",
    "WaterScreen": "الماء بالتر: حلقة عدّاد (لتر) + حاويات (كوب 250/زجاجة 500/جالون 1900 + مخصصة قابلة للحذف) + أسبوع بالأعمدة + إعدادات (هدف يدوي بحد أدنى آمن 1000 مل أو تلقائي من العمر/الجنس، تذكيرات بفترة متفاوتة 30/60/90/120، إدارة الحاويات المخصصة).",
    "MoneyScreen": "المال ب.TabControl (الإحصاءات/الإدارة): الإحصاءات = بطاقتان دائريتان قابلتان للقلب (مصروفات/إيرادات) مع رسم دائري للتصنيفات وفلترة يوم/أسبوع/شهر/سنة؛ الإدارة = الدليل والمحافظ والميزانيات والديون. قائمة (⋮) تعرض أدوات المال (أمنيات/متكرر/ادخار/عملات/تحويل — من MoneyPro المحذوفة) + إعدادات نطاق الأرصدة (كل المحافظ/الافتراضية فقط).",
    "TasksScreen": "المهام المدمجة: قائمة بالبطاقات/السحب + بحث + شرائح التصفية + تبويب المكتملة. القائمة (⋮) تعرض: كل المهام، تقويم الشهر بنقاط المهام، العادات (مع مخصص)، بومودورو، مصفوفة أيزنهاور، تحديد متعدد (إكمال/حذف جماعي)، وإعدادات المهام (إظهار المكتملة/الترتيب/حذف المكتملة). زر التصفية: تصنيف (شخصي/عمل/تعليم) + تاريخ (اليوم/أمس/الأسبوع/مخصص). مهمة متقدمة (TasksPro) مدمجة هنا وحُذفت شاشتها.",
    "SettingsScreen": "الإعدادات مع بحث عام فوري في كل الخيارات، ووضع عرض (مبتدئ يخفي Git/Devmode/Tests — محترف يعرضها)، وترتيب التبويبات الأربعة الرئيسية (الرئيسية ثابتة دائماً)، ووضع الخصوصية (إخفاء المبالغ)، ورابط سجل النشاط، مع أقسام المظهر والخصوصية والبيانات المعتادة.",
    "HomeScreen": "الرئيسية بأربعة تبويبات قابلة لإعادة الترتيب من الإعدادات (اليوم/المهام/المال/الأدوات — الرئيسية ثابتة أولاً). تبويب «اليوم» قائمة مهام مركّزة: زر تنفيذ دائري لكل مهمة، سحب للتأجيل إلى الغد، سحب للحذف مع تراجع، بحث فوري، بطاقة «ماذا اليوم؟» صباحاً، بطاقة إعداد الحساب الأول، واحتفال مصغّر عند اكتمال هدف اليوم.",
    "TodayTab": "قائمة مهام مركّزة بأقل عدد نقرات: زر تنفيذ واحد لكل مهمة (دائرة V3CheckCircle)، سحب من البداية للتأجيل إلى الغد، سحب من النهاية للحذف مع Snackbar تراجع، بحث في مهام اليوم، بطاقة «ماذا اليوم؟» الاقتراحية صباحاً، بطاقة مسار الإعداد الأول (أذونات/هدف/مهمة/محفظة)، ورابط الإنجازات والشارات.",
    "MoneyScreen": "المال مع الميزانية المتبقية لهذا الشهر مباشرة في الرأس (من ميزانيات MoneyPro)، ووضع الخصوصية (إخفاء المبالغ بنقاط) بزر سريع، وتحرير كامل للحركات المالية (المبلغ/النوع/الفئة/العملة/الملاحظة) مع سجل نشاط، ومشاركة الديون كنص، والوصول إلى الأدوات الاحترافية — قسم المال كله (MoneyScreen + MoneyProScreen) واجهة واحدة.",
    "AuthGateScreen": "بوابة دخول بفورم مركزي صغير «ثلاثي الأبعاد» (بطاقة بظل عميق): حقلان فقط (البريد + كلمة المرور) والخادم والرمز مخفيان في الكود. تحت الفورم مربعات أيقونات: دخول / حساب جديد / تبديل الحساب (تظهر مع حسابات محفوظة)، واختيار حساب محفوظ يطلب رمز القفل أو البصمة قبل الدخول. زر الدعم الفني في ركن الأعلى.",
    "DeviceNotificationsScreen": "إشعارات الجهاز في تبويبين: «الإشعارات» (التقاط وتصنيف الإشعارات) و«السجل» (سجل الإشعارات الكامل بعد دمجه هنا — لم تعد شاشة مستقلة).",
    "NotiflogScreen": "ندمجت هذه الشاشة كتبويب «السجل» داخل DeviceNotificationsScreen — لم تعد شاشة مستقلة ميتة، والمسار أُزيل من NavGraph.",
    "JournalEditorScreen": "محرر المذكرات بشريط أدوات سفلي ثابت (تنسيق/رسم/صورة/تسجيل/ملصقات/خلفية/خطوط/ألوان + حفظ) فوق سطح مرفوع، ووضع القراءة (مسافات أسطر أوسع وخط أكبر) يُطبَّق فوراً على المحرر، مع خلفيات أنمي مولّدة (مكتب الغروب/سطح النجوم).",
    "ToolsTab": "شبكة الكتب السحرية مع بحث فوري، ومجموعة «أدوات الجهاز» تبدأ بمدخل حقيقي «أدوات الجهاز» (Routes.DEVICE)، ووضع المبتدئ يخفي كتب Git/وضع المطور/الاختبارات عن المستخدم العادي.",
    "StatsTab": "الإحصاءات اليومية مع بحث شامل يمتد إلى المهام والحركات المالية والمذكرات (نتائج مرقّمة)، إلى جانب حلقة الإنجاز ونشاط الأسبوع والعادات، وزر «تقرير الشهر PDF».",
    "HomeScreen": "الرئيسية بالهيدر الموحّد الجديد (أفاتار→البروفايل، المستوى وXP، الحيوية ⚡ بالتعبئة التلقائية +20/نصف ساعة، النقاط ◆ مع زر شراء، شارة PRO/FREE، المتجر، الإعدادات). جسم الصفحة: بطاقة المؤشرات (دوائر لجوانب الحياة المالية/التنظيمية/الصحية/الإيمان/التطوير + كلمة جودة الحياة + عبارة تحفيزية يومية) + بطاقة «ماذا اليوم؟» + قائمة اليوم المركّزة + بلاطة الإحصائيات. الأربعة تبويبات قابلة لإعادة الترتيب.",
    "TodayTab": "قائمة مهام مركّزة: زر تنفيذ دائري، سحب للتأجيل/الحذف مع تراجع، بحث فوري، بطاقة «ماذا اليوم؟»، وفوقها بطاقة المؤشرات الدائرية لجوانب الحياة (حُذفت بطاقة البطل، وبلاطة الطاقة استُبدلت ببلاطة الإحصائيات).",
    "RegisterScreen": "تسجيل بثلاث خطوات: 1) صورة + اسم 2) الجنس + تاريخ الميلاد بثلاثة حقول (عمر يُحسب تلقائياً) + الجنسية (تحديد تلقائي بالموقع أو يدوي) 3) طول/وزن اختياريان (بعلامة استفهام «لا أعرف») + هدف + ملاحظة + مفتاح تفعيل اختياري.",
    "AgeCalculatorScreen": "حاسبة العمر الكاملة: حقول يوم/شهر/سنة، العمر الدقيق (سنة/شهر/يوم) + إجماليات (شهور/أسابيع/أيام/ساعات)، يوم الولادة والبرج، العد التنازلي لعيد الميلاد، العمر على الكواكب، وحاسبة الفرق بين تاريخين.",
    "ShopScreen": "المتجر: عناصر لوحة الأم (شراء بالنقاط عبر الخادم) + باقات نقاط (بالدولار/الريال عبر جيب/كريمي) + طرق الدفع الحقيقية + تعبئة الحيوية وتوسعة الخزان بالنقاط + حالة الاشتراك FREE/PRO.",
}

NEW_SCREENS = [
    {
        "name": "AgeCalculatorScreen",
        "device": "mobile",
        "description": "حاسبة العمر الكاملة: حقول يوم/شهر/سنة، العمر الدقيق (سنة/شهر/يوم) + إجماليات (شهور/أسابيع/أيام/ساعات)، يوم الولادة والبرج، العد التنازلي لعيد الميلاد، العمر على الكواكب، وحاسبة الفرق بين تاريخين.",
        "html": page(
            "حاسبة العمر 🎂",
            "عمرك الكامل، تاريخ ميلادك، وتواريخك المهمة",
            """
<div class='group'>
<div class='row'><div class='ic'>📅</div><div class='t'><b>تاريخ الميلاد</b><span>يوم | شهر | سنة — بثلاثة حقول سهلة</span></div><span class='pill' style='background:#EDE7FF;color:#4B2FAF'>احسب</span></div>
<div class='row'><div class='ic'>🎂</div><div class='t'><b>عمرك الآن</b><span>24 سنة و 3 شهور و 12 يوماً · وُلدت يوم السبت · برج الدلو</span></div></div>
<div class='row'><div class='ic'>⏳</div><div class='t'><b>عيد ميلادك القادم</b><span>باقي 84 يوماً (2027-03-05)</span></div></div>
<div class='row'><div class='ic'>🪐</div><div class='t'><b>عمرك على الكواكب</b><span>عطارد 100.2 · المريخ 12.8 · المشتري 2.0</span></div></div>
<div class='row'><div class='ic'>↔️</div><div class='t'><b>الفرق بين تاريخين</b><span>أدخل تاريخاً آخر واحسب الفرق</span></div></div>
</div>""",
        ),
        "elements": [
            {"name": "BackButton", "type": "IconButton", "x": 8, "y": 5, "note": "زر الرجوع (popBackStack).", "goto": "back"},
            {"name": "BirthFields", "type": "OutlinedTextField", "x": 50, "y": 25, "note": "ثلاثة حقول: يوم/شهر/سنة.", "goto": ""},
            {"name": "AgeResults", "type": "V3Group", "x": 50, "y": 55, "note": "نتائج العمر والميلاد والكواكب.", "goto": ""},
        ],
    },
    {
        "name": "ShopScreen",
        "device": "mobile",
        "description": "المتجر: عناصر لوحة الأم (شراء بالنقاط عبر الخادم) + باقات نقاط (بالدولار/الريال عبر جيب/كريمي) + طرق الدفع الحقيقية + تعبئة الحيوية وتوسعة الخزان بالنقاط + حالة الاشتراك FREE/PRO.",
        "html": page(
            "المتجر والنقاط",
            "◆ 1240 نقطة · ⚡ 80/100 · المستوى 7",
            """
<div class='group'>
<div class='row'><div class='ic'>💎</div><div class='t'><b>550 نقطة</b><span>$5 ≈ 2650 ريال يمني · +10%</span></div><span class='pill' style='background:#EDE7FF;color:#4B2FAF'>شراء</span></div>
<div class='row'><div class='ic'>⚡</div><div class='t'><b>تعبئة كاملة</b><span>50 نقطة — الحيوية للحد الأقصى</span></div><span class='pill' style='background:#EDE7FF;color:#4B2FAF'>شراء</span></div>
<div class='row'><div class='ic'>🔋</div><div class='t'><b>توسعة الخزان +10</b><span>300 نقطة — دائمة</span></div><span class='pill' style='background:#EDE7FF;color:#4B2FAF'>ترقية</span></div>
<div class='row'><div class='ic'>🏦</div><div class='t'><b>طرق الدفع</b><span>جيب 784609423 · كريمي يمني/دولار/سعودي</span></div></div>
<div class='row'><div class='ic'>⭐</div><div class='t'><b>PRO / FREE</b><span>المزامنة السحابية والتصدير PDF مع PRO</span></div></div>
</div>""",
        ),
        "elements": [
            {"name": "BackButton", "type": "IconButton", "x": 8, "y": 5, "note": "زر الرجوع (popBackStack).", "goto": "back"},
            {"name": "ServerItems", "type": "LazyColumn", "x": 50, "y": 35, "note": "عناصر لوحة الأم المشتراة بالنقاط.", "goto": ""},
            {"name": "PointsPacks", "type": "V3Group", "x": 50, "y": 60, "note": "باقات النقاط وطرق الدفع والطاقة.", "goto": ""},
        ],
    },
    {
        "name": "AchievementsScreen",
        "device": "mobile",
        "description": "شاشة الإنجازات والشارات: بطاقات ميداليات (برونزية/فضية/ذهبية) للسلاسل الحقيقية — سلسلة النشاط، الماء، الإيمان، المهام، المذكرات، الرياضة، المال — مع شريط تقدّم لكل شارة ومستويات مقفلة. تُفتح من شاشة اليوم.",
        "html": ACHIEVEMENTS_HTML,
        "elements": [
            {"name": "BackButton", "type": "IconButton", "x": 8, "y": 5, "note": "زر الرجوع (popBackStack).", "goto": "back"},
            {"name": "AchievementsHero", "type": "V3Hero", "x": 50, "y": 18, "note": "ملخص الشارات المفتوحة وشريط التقدّم العام.", "goto": ""},
            {"name": "BadgeList", "type": "V3Group", "x": 50, "y": 55, "note": "صفوف الشارات مع الميدالية والتقدّم ومستوى التميّز.", "goto": ""},
        ],
    },
    {
        "name": "AuditLogScreen",
        "device": "mobile",
        "description": "سجل النشاط الكامل: كل تعديل مالي أو مذكرة (إضافة/تعديل/حذف) مع التفاصيل والوقت، للرجوع إلى أي تغيير. يُفتح من الإعدادات أو من قسم المال.",
        "html": AUDIT_HTML,
        "elements": [
            {"name": "BackButton", "type": "IconButton", "x": 8, "y": 5, "note": "زر الرجوع (popBackStack).", "goto": "back"},
            {"name": "AuditList", "type": "V3Group", "x": 50, "y": 45, "note": "قائمة قيود النشاط مرتّبة من الأحدث (آخر 500 قيد).", "goto": ""},
        ],
    },
]


def main():
    data = json.loads(UI_MAP.read_text(encoding="utf-8"))
    screens = data["screens"]
    by_name = {s["name"]: s for s in screens}
    for name, desc in DESCRIPTION_UPDATES.items():
        if name in by_name:
            by_name[name]["description"] = desc
    for entry in NEW_SCREENS:
        if entry["name"] in by_name:
            by_name[entry["name"]].update(entry)
        else:
            screens.append(entry)
    UI_MAP.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print("screens:", len(screens))


if __name__ == "__main__":
    main()
# Developer signature: Yousuf Alhamzi — Y- Dimensions — yswefalhmzy@gmail.com
