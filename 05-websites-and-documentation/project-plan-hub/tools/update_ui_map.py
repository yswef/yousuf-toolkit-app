#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""يحدّث ui-map.json: الشاشات/النوافذ الجديدة، معاينات التمارين، وأوصاف الشاشات المعدّلة."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
UI_MAP = ROOT / "05-websites-and-documentation/project-plan-hub/ui-map.json"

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


EXERCISE_MOTION_CSS = """
.row .txt{flex:1;min-width:0}.row .txt b{display:block;font-size:14px}.row .txt span{display:block;font-size:11px;color:#5E5A6E}
.meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:#5E5A6E;padding:3px 0}
.btn{border:0;border-radius:14px;padding:10px 14px;background:#6C4CF1;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.btn.block{width:100%;display:block}.btn.outline{background:transparent;border:1px solid #857F96;color:#1B1A24}.btn:disabled{opacity:.5;cursor:not-allowed}
.field{display:grid;gap:6px}.field label{font-size:12px;color:#5E5A6E}.field input{border:1px solid #857F96;border-radius:12px;padding:12px;background:#fff;color:inherit;font:inherit}
.card .bar{background:#E8E3F2;margin-top:6px}.card .bar i{background:#6C4CF1}
.chip{border:1px solid #857F96;border-radius:999px;padding:7px 12px;background:transparent;color:#1B1A24;font:inherit;font-size:12px;white-space:nowrap}.chip.on{background:#E9E3FF;border-color:#6C4CF1}
.motion-card{background:#fff;border:1px solid #DDD7EA;border-radius:18px;padding:12px;display:grid;gap:8px}
.motion-stage{height:142px;border-radius:14px;background:linear-gradient(135deg,#E9E3FF,#D5F3EF);display:grid;place-items:center;position:relative;overflow:hidden}
.motion-stage:before{content:'';position:absolute;width:130px;height:130px;border-radius:50%;background:rgba(108,76,241,.10)}
.pose{position:absolute;width:210px;height:132px;color:#6C4CF1;opacity:0;animation-duration:1.8s;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.pose line{stroke:currentColor;stroke-width:7;stroke-linecap:round;fill:none}.pose circle{fill:currentColor}
.pose--one{animation-name:poseOne}.pose--two{animation-name:poseTwo;color:#8B4BD1}
@keyframes poseOne{0%,44%{opacity:1}50%,100%{opacity:0}}
@keyframes poseTwo{0%,44%{opacity:0}50%,94%{opacity:1}100%{opacity:0}}
.motion-caption{font-size:11px;color:#5E5A6E;line-height:1.5}
.motion-control{border:0;border-radius:999px;padding:7px 12px;background:#E9E3FF;color:#241A52;font:inherit;font-size:12px;font-weight:700}
.exercise-row{display:flex;align-items:flex-start;gap:10px;padding:12px;border-bottom:1px solid #E4DEEF;background:transparent}
.exercise-row input{accent-color:#6C4CF1;width:18px;height:18px;margin-top:3px;flex:none}
.exercise-copy{display:grid;gap:3px;flex:1;min-width:0}.exercise-copy b{font-size:13px}.exercise-copy span{font-size:11px;color:#5E5A6E;line-height:1.4}
.motion-active{outline:2px solid #6C4CF1;background:#fff}
"""


def page_with_motion(title, subtitle, body_html):
    return page(title, subtitle, body_html).replace("</style></head>", EXERCISE_MOTION_CSS + "</style></head>")


WORKOUTS_HTML = page_with_motion(
    "التمارين",
    "تمرين اليوم · الخطط الجاهزة · مكتبة التمارين",
    """
<div class='card'><div class='meta'><span>اليوم</span><span class='pill'>خطة مناسبة لهدفك</span></div><b>كامل الجسم في المنزل (بلا أدوات)</b><p style='margin:6px 0 0;font-size:12px;color:#5E5A6E'>ثلاث جولات سريعة تشغّل كل العضلات الكبيرة.</p><button class='btn block' style='margin-top:12px' data-goto='WorkoutPlanSheet'>عرض الخطة والحركات</button></div>
<div class='card'><b style='font-size:14px'>خطط جاهزة</b><div class='group' style='margin-top:8px'>
<div class='row' data-goto='WorkoutPlanSheet'><span class='ic'>🏠</span><div class='txt'><b>كامل الجسم في المنزل</b><span>7 تمارين · بلا أدوات · 25 دقيقة</span></div><span class='pill'>عرض</span></div>
<div class='row' data-goto='WorkoutPlanSheet'><span class='ic'>🔥</span><div class='txt'><b>كارديو HIIT قصير</b><span>6 تمارين · 20 دقيقة</span></div><span class='pill'>عرض</span></div>
<div class='row' data-goto='WorkoutPlanSheet'><span class='ic'>🧘</span><div class='txt'><b>تمدد الصباح</b><span>5 تمارين · 8 دقائق</span></div><span class='pill'>عرض</span></div>
</div></div>
<div class='card' data-goto='ExerciseLibraryScreen' style='cursor:pointer'><div class='meta'><span>📚 مكتبة التمارين</span><span class='pill'>876 تمريناً</span></div><p style='margin:6px 0 0;font-size:12px;color:#5E5A6E'>بحث وفلترة، وصورة حركة متحركة أو رسم متجهي يعمل دون اتصال.</p><button class='btn outline block' style='margin-top:10px' data-goto='ExerciseLibraryScreen'>فتح المكتبة</button></div>
""",
)

WORKOUT_PLAN_SHEET_HTML = page_with_motion(
    "خطة التمرين",
    "معاينة الحركة داخل تفاصيل الخطة",
    """
<div class='card'><b>كامل الجسم في المنزل (بلا أدوات)</b><p style='margin:5px 0 8px;font-size:12px;color:#5E5A6E'>ثلاث جولات سريعة تشغّل كل العضلات الكبيرة.</p><div class='bar'><i style='width:0%'></i></div><div class='meta'><span>الإنجاز</span><span>0 من 7</span></div></div>
<div class='group'>
<div class='exercise-row motion-active'><input type='checkbox' aria-label='إكمال الإحماء'><div class='exercise-copy'><b>إحماء: مشي في المكان + دوران الكتفين</b><span>3 دقائق · ابدأ ببطء ثم زد الإيقاع.</span><button class='motion-control'>المعاينة الحالية</button></div></div>
<div class='motion-card'>
  <div class='meta'><b>حركة التمرين · مشي</b><button class='motion-control' aria-label='إيقاف مؤقت'>Ⅱ إيقاف مؤقت</button></div>
  <div class='motion-stage' role='img' aria-label='عرض متحرك لوضعيتي المشي'>
    <svg class='pose pose--one' viewBox='0 0 200 140' aria-hidden='true'><circle cx='100' cy='20' r='10'/><line x1='100' y1='31' x2='100' y2='72'/><line x1='100' y1='43' x2='75' y2='57'/><line x1='75' y1='57' x2='70' y2='74'/><line x1='100' y1='43' x2='126' y2='56'/><line x1='126' y1='56' x2='131' y2='71'/><line x1='100' y1='72' x2='86' y2='100'/><line x1='86' y1='100' x2='78' y2='129'/><line x1='100' y1='72' x2='113' y2='100'/><line x1='113' y1='100' x2='123' y2='129'/></svg>
    <svg class='pose pose--two' viewBox='0 0 200 140' aria-hidden='true'><circle cx='100' cy='20' r='10'/><line x1='100' y1='31' x2='100' y2='72'/><line x1='100' y1='43' x2='75' y2='56'/><line x1='75' y1='56' x2='72' y2='70'/><line x1='100' y1='43' x2='126' y2='58'/><line x1='126' y1='58' x2='132' y2='74'/><line x1='100' y1='72' x2='88' y2='101'/><line x1='88' y1='101' x2='98' y2='129'/><line x1='100' y1='72' x2='115' y2='98'/><line x1='115' y1='98' x2='107' y2='128'/></svg>
  </div>
  <div class='meta'><span class='motion-caption'>صورتا الحركة الأصليتان عند توفر الشبكة؛ رسم متجهي محلي عند غيابهما.</span><span class='pill'>الوضعية 1 من 2</span></div>
</div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال السكوات'><div class='exercise-copy'><b>سكوات (قرفصاء)</b><span>3 × 12 · الركبتان باتجاه القدمين والظهر مستقيم.</span><button class='motion-control'>عرض الحركة</button></div></div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال الضغط'><div class='exercise-copy'><b>ضغط (على الركبتين للمبتدئ)</b><span>3 × 8 · الجسم خط مستقيم ونزول بتحكم.</span><button class='motion-control'>عرض الحركة</button></div></div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال الطعنات'><div class='exercise-copy'><b>طعنات (لانج) بالتبادل</b><span>3 × 10 لكل رجل · الركبة الأمامية لا تتجاوز أصابع القدم.</span><button class='motion-control'>عرض الحركة</button></div></div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال البلانك'><div class='exercise-copy'><b>بلانك</b><span>3 × 30 ثانية · شدّ البطن ولا ترفع الحوض.</span><button class='motion-control'>عرض الحركة</button></div></div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال جسر الحوض'><div class='exercise-copy'><b>جسر الحوض</b><span>3 × 15 · اضغط بالكعبين وشدّ الأرداف أعلى الحركة.</span><button class='motion-control'>عرض الحركة</button></div></div>
<div class='exercise-row'><input type='checkbox' aria-label='إكمال التمدد الختامي'><div class='exercise-copy'><b>تمدد ختامي</b><span>4 دقائق · تنفس بعمق وثبّت كل وضعية.</span><button class='motion-control'>عرض الحركة</button></div></div>
</div>
<button class='btn block' disabled aria-disabled='true'>إنهاء الخطة · أكمل الحركات أولاً</button>
""",
)

EXERCISE_LIBRARY_HTML = page_with_motion(
    "مكتبة التمارين",
    "876 تمريناً · صور مصدرية أو رسوم متجهة محلية",
    """
<div class='field'><label>البحث</label><input value='kettlebell halo' aria-label='ابحث عن تمرين'></div>
<div style='display:flex;gap:6px;overflow:auto'><button class='chip on'>كل العضلات</button><button class='chip'>الأداة</button><button class='chip'>المستوى</button></div>
<div class='meta'><span>نتيجة مطابقة</span><span>1 من 876</span></div>
<div class='card' style='padding:10px'><div class='row' style='padding:4px'><span class='ic'>🏋️</span><div class='txt'><b>Kettlebell Halo</b><span>الكتف · كيتل بيل · متوسط</span></div><span class='pill'>التفاصيل</span></div></div>
<div class='card' style='border-radius:24px;border-bottom-left-radius:0;border-bottom-right-radius:0;margin-top:6px'>
  <b style='font-size:16px'>Kettlebell Halo</b>
  <div class='meta'><span>قوة · كيتل بيل</span><span>لا توجد صور مصدرية لهذا التمرين</span></div>
  <div class='motion-card' style='margin-top:8px'>
    <div class='meta'><b>حركة خاصة بالهالو</b><button class='motion-control' aria-label='إيقاف مؤقت'>Ⅱ إيقاف مؤقت</button></div>
    <div class='motion-stage' role='img' aria-label='رسم متحرك محلي لحركة الكيتل بيل حول الرأس'>
      <svg class='pose pose--one' viewBox='0 0 200 140' aria-hidden='true'><circle cx='100' cy='25' r='10'/><line x1='100' y1='36' x2='100' y2='78'/><line x1='100' y1='49' x2='75' y2='57'/><line x1='75' y1='57' x2='55' y2='40'/><line x1='100' y1='49' x2='125' y2='57'/><line x1='125' y1='57' x2='145' y2='40'/><line x1='100' y1='78' x2='85' y2='103'/><line x1='85' y1='103' x2='80' y2='130'/><line x1='100' y1='78' x2='115' y2='103'/><line x1='115' y1='103' x2='120' y2='130'/><circle cx='55' cy='40' r='5'/><circle cx='145' cy='40' r='5'/></svg>
      <svg class='pose pose--two' viewBox='0 0 200 140' aria-hidden='true'><circle cx='100' cy='25' r='10'/><line x1='100' y1='36' x2='100' y2='78'/><line x1='100' y1='49' x2='75' y2='56'/><line x1='75' y1='56' x2='90' y2='15'/><line x1='100' y1='49' x2='125' y2='56'/><line x1='125' y1='56' x2='110' y2='15'/><line x1='100' y1='78' x2='85' y2='103'/><line x1='85' y1='103' x2='80' y2='130'/><line x1='100' y1='78' x2='115' y2='103'/><line x1='115' y1='103' x2='120' y2='130'/><circle cx='90' cy='15' r='5'/><circle cx='110' cy='15' r='5'/></svg>
    </div>
    <span class='motion-caption'>الرسم المتجهي يعمل دون إنترنت؛ الحركة تختلف حسب اسم التمرين ومعداته.</span>
  </div>
  <b style='display:block;margin-top:12px'>طريقة الأداء</b><p style='font-size:12px;line-height:1.6;color:#5E5A6E'>اتبع خطوات التمرين من مكتبة البيانات، وأوقف الحركة إذا شعرت بألم.</p>
</div>
""",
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
    "WorkoutsScreen": "التمارين: تبويب اليوم + الخطط الجاهزة + مكتبة 876 تمريناً؛ فتح الخطة يعرض معاينة حركة خاصة بالتمرين المحدد (إطارات مكتبية عند توفر الصور، ورسم متجهي أوفلاين عند غيابها) مع تشغيل/إيقاف واختيار حركة من القائمة.",
    "JournalScreen": "المذكرات بثلاثة تبويبات: القائمة (إيموجي+تاريخ+عنوان+مقتطف مع بحث وحذف بالسحب)، الإحصاءات (عدّاد أيام+مشاركة صورة، ذكريات اليوم، تنوير يومي+قوالب أسئلة، أعمدة مزاج 7/30/90/الكل مع حلقة استقرار، أفضل يوم، أسبوع النار/الثلج، إنجازات)، والإعدادات (سؤال لماذا، قفل برمز التطبيق، مزاج افتراضي، تذكير نسخ احتياطي، تصدير TXT مجاني/PDF وباقة كاملة للمشتركين بالفترات).",
    "FaithScreen": "الإيمان ببوّابتَي: «اليوم» (مواقيت فلكية لكل صلاة + مدينة قابلة للتغيير، تسجيل في الوقت فقط، السابقة فائتة والقادمة مغلقة) و«الإدخال المتأخر» (لكل فائتة سبب: متأخرة بعذر/مؤجلة/فاتت مع ملاحظة) + إشعار أذان لكل صلاة وإشعار صامت للفائت يفتح التبويب مباشرة.",
    "WaterScreen": "الماء بالتر: حلقة عدّاد (لتر) + حاويات (كوب 250/زجاجة 500/جالون 1900 + مخصصة قابلة للحذف) + أسبوع بالأعمدة + إعدادات (هدف يدوي بحد أدنى آمن 1000 مل أو تلقائي من العمر/الجنس، تذكيرات بفترة متفاوتة 30/60/90/120، إدارة الحاويات المخصصة).",
    "TasksScreen": "المهام المدمجة: قائمة بالبطاقات/السحب + بحث + شرائح التصفية + تبويب المكتملة. القائمة (⋮) تعرض: كل المهام، تقويم الشهر بنقاط المهام، العادات (مع مخصص)، بومودورو، مصفوفة أيزنهاور، تحديد متعدد (إكمال/حذف جماعي)، وإعدادات المهام (إظهار المكتملة/الترتيب/حذف المكتملة). زر التصفية: تصنيف (شخصي/عمل/تعليم) + تاريخ (اليوم/أمس/الأسبوع/مخصص). مهمة متقدمة (TasksPro) مدمجة هنا وحُذفت شاشتها.",
    "SettingsScreen": "الإعدادات مع بحث عام فوري في كل الخيارات، ووضع عرض (مبتدئ يخفي Git/Devmode/Tests — محترف يعرضها)، وترتيب التبويبات الأربعة الرئيسية (الرئيسية ثابتة دائماً)، ووضع الخصوصية (إخفاء المبالغ)، ورابط سجل النشاط، مع أقسام المظهر والخصوصية والبيانات المعتادة.",
    "HomeScreen": "الرئيسية بأربعة تبويبات قابلة لإعادة الترتيب من الإعدادات (اليوم/المهام/المال/الأدوات — الرئيسية ثابتة أولاً). تبويب «اليوم» قائمة مهام مركّزة: زر تنفيذ دائري لكل مهمة، سحب للتأجيل إلى الغد، سحب للحذف مع تراجع، بحث فوري، بطاقة «ماذا اليوم؟» صباحاً، بطاقة إعداد الحساب الأول، واحتفال مصغّر عند اكتمال هدف اليوم.",
    "TodayTab": "قائمة مهام مركّزة بأقل عدد نقرات: زر تنفيذ واحد لكل مهمة (دائرة V3CheckCircle)، سحب من البداية للتأجيل إلى الغد، سحب من النهاية للحذف مع Snackbar تراجع، بحث في مهام اليوم، بطاقة «ماذا اليوم؟» الاقتراحية صباحاً، بطاقة مسار الإعداد الأول (أذونات/هدف/مهمة/محفظة)، ورابط الإنجازات والشارات.",
    "MoneyScreen": "شاشة المال بملخص الرصيد والمتبقي من ميزانيات الفئات (إذا وُجدت)، وإحصاءات/إدارة للحركات والمحافظ والديون والخصوصية. قائمة (⋮) «أدوات المال» تفتح AlertDialog من MoneyScreen؛ اختيار المشتريات المرغوبة أو المصروفات المتكررة أو الادخار أو مصارفة العملة أو التحويل بين المحافظ أو الميزانية أو أسعار المنتجات أو خطط الوجبات أو محوّل الوحدات يفتح أداة داخل MoneyToolsHost كحوار يغطي الشاشة، وإعدادات نطاق الأرصدة خيار في القائمة. لا يوجد مسار مستقل باسم MoneyProScreen. الميزانية تعرض حد الفئة ومصروف الشهر الحالي فقط؛ ترحيل الرصيد والتحذير عند الاقتراب ما زالا غير متحققين (R33). تكلفة خطة الوجبة تحفظ حالياً في ExtraRecord ولا تُضاف إلى ledger؛ هذه ملاحظة سلوك خارج نطاق R33.",
    "AuthGateScreen": "بوابة دخول بفورم مركزي صغير «ثلاثي الأبعاد» (بطاقة بظل عميق): حقلان فقط (البريد + كلمة المرور) والخادم والرمز مخفيان في الكود. تحت الفورم مربعات أيقونات: دخول / حساب جديد / تبديل الحساب (تظهر مع حسابات محفوظة)، واختيار حساب محفوظ يطلب رمز القفل أو البصمة قبل الدخول. زر الدعم الفني في ركن الأعلى.",
    "DeviceNotificationsScreen": "إشعارات الجهاز في تبويبين: «الإشعارات» (التقاط وتصنيف الإشعارات) و«السجل» (سجل الإشعارات الكامل بعد دمجه هنا — لم تعد شاشة مستقلة).",
    "NotiflogScreen": "ندمجت هذه الشاشة كتبويب «السجل» داخل DeviceNotificationsScreen — لم تعد شاشة مستقلة ميتة، والمسار أُزيل من NavGraph.",
    "JournalEditorScreen": "محرر المذكرات بشريط أدوات سفلي ثابت (تنسيق/رسم/صورة/تسجيل/ملصقات/خلفية/خطوط/ألوان + حفظ) فوق سطح مرفوع، ووضع القراءة (مسافات أسطر أوسع وخط أكبر) يُطبَّق فوراً على المحرر، مع خلفيات أنمي مولّدة (مكتب الغروب/سطح النجوم).",
    "ToolsTab": "شبكة الكتب السحرية مع بحث فوري، ومجموعة «أدوات الجهاز» تبدأ بمدخل حقيقي «أدوات الجهاز» (Routes.DEVICE)، ووضع المبتدئ يخفي كتب Git/وضع المطور/الاختبارات عن المستخدم العادي. مجموعة المال تفتح المحافظ؛ أدوات المال الإضافية تُفتح من قائمة (⋮) داخل MoneyScreen لا من مسار MoneyProScreen مستقل.",
    "StatsTab": "الإحصاءات اليومية مع بحث شامل يمتد إلى المهام والحركات المالية والمذكرات (نتائج مرقّمة)، إلى جانب حلقة الإنجاز ونشاط الأسبوع والعادات، وزر «تقرير الشهر PDF».",
    "HomeScreen": "الرئيسية بالهيدر الموحّد الجديد (أفاتار→البروفايل، المستوى وXP، الحيوية ⚡ بالتعبئة التلقائية +20/نصف ساعة، النقاط ◆ مع زر شراء، شارة PRO/FREE، المتجر، الإعدادات). جسم الصفحة: بطاقة المؤشرات (دوائر لجوانب الحياة المالية/التنظيمية/الصحية/الإيمان/التطوير + كلمة جودة الحياة + عبارة تحفيزية يومية) + بطاقة «ماذا اليوم؟» + قائمة اليوم المركّزة + بلاطة الإحصائيات. الأربعة تبويبات قابلة لإعادة الترتيب.",
    "TodayTab": "قائمة مهام مركّزة: زر تنفيذ دائري، سحب للتأجيل/الحذف مع تراجع، بحث فوري، بطاقة «ماذا اليوم؟»، وفوقها بطاقة المؤشرات الدائرية لجوانب الحياة (حُذفت بطاقة البطل، وبلاطة الطاقة استُبدلت ببلاطة الإحصائيات).",
    "RegisterScreen": "تسجيل بثلاث خطوات: 1) صورة + اسم 2) الجنس + تاريخ الميلاد بثلاثة حقول (عمر يُحسب تلقائياً) + الجنسية (تحديد تلقائي بالموقع أو يدوي) 3) طول/وزن اختياريان (بعلامة استفهام «لا أعرف») + هدف + ملاحظة + مفتاح تفعيل اختياري.",
    "AgeCalculatorScreen": "حاسبة العمر الكاملة: حقول يوم/شهر/سنة، العمر الدقيق (سنة/شهر/يوم) + إجماليات (شهور/أسابيع/أيام/ساعات)، يوم الولادة والبرج، العد التنازلي لعيد الميلاد، العمر على الكواكب، وحاسبة الفرق بين تاريخين.",
    "ShopScreen": "المتجر: عناصر لوحة الأم (شراء بالنقاط عبر الخادم) + باقات نقاط (بالدولار/الريال عبر جيب/كريمي) + طرق الدفع الحقيقية + تعبئة الحيوية وتوسعة الخزان بالنقاط + حالة الاشتراك FREE/PRO.",
}

MONEY_SCREEN_HTML = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>المال</title><style>
*{box-sizing:border-box}body{margin:0;background:#FBF9FF;color:#1B1A24;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;direction:rtl}.phone{max-width:412px;min-height:100vh;margin:auto;padding:0 16px 82px;background:#FBF9FF}.topbar{display:flex;align-items:center;gap:10px;padding:14px 0}.title{flex:1}.title h1{margin:0;font-size:20px}.title p{margin:3px 0 0;color:#5E5A6E;font-size:12px}.iconbtn{width:42px;height:42px;border:0;border-radius:50%;background:#EEE9F7;color:#241A52;font-size:23px;cursor:pointer}.body{display:grid;gap:12px}.card{padding:15px;border:1px solid #DDD7EA;border-radius:18px;background:#fff;box-shadow:0 8px 20px rgba(38,27,80,.05)}.summary{background:linear-gradient(135deg,#6C4CF1,#8B6CFF);color:#fff;border:0}.summary small{display:block;opacity:.85}.summary strong{display:block;font-size:26px;margin:5px 0}.summary span{font-size:12px}.tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.tabs button,.tool-grid button{border:1px solid #DDD7EA;border-radius:12px;padding:10px;background:#F3EFFA;color:#241A52;font:inherit;font-weight:650;cursor:pointer}.tabs button:first-child{background:#E9E3FF;border-color:#6C4CF1}.group{overflow:hidden;border-radius:16px;background:#F3EFFA}.row{display:flex;align-items:center;gap:10px;padding:12px;border-bottom:1px solid #DDD7EA}.row:last-child{border:0}.ic{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#E9E3FF}.txt{flex:1}.txt b{display:block;font-size:14px}.txt small{color:#5E5A6E}.amount{font-weight:700;color:#C03943}.tool-flow{border-color:#B8A8F3}.tool-flow h2{font-size:15px;margin:0 0 5px}.muted{color:#5E5A6E;font-size:12px;line-height:1.55;margin:5px 0 10px}.tool-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.tool-grid button{background:#fff;font-size:12px;padding:9px}.flow-note{margin-top:10px;padding:10px;border-radius:12px;background:#FFF3E6;color:#704100;font-size:11px;line-height:1.55}.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(412px,100%);display:grid;grid-template-columns:repeat(4,1fr);padding:8px 5px 10px;background:#F3EFFA;border-top:1px solid #DDD7EA}.nav span{text-align:center;color:#5E5A6E;font-size:11px}.nav span:nth-child(3){color:#6C4CF1;font-weight:700}
</style></head><body><div class="phone"><header class="topbar"><div class="title"><h1>المال</h1><p>الإحصاءات · الإدارة · المحافظ والدفتر</p></div><button class="iconbtn" aria-label="أدوات المال" data-goto="MoneyToolsMenuDialog">⋮</button></header><main class="body"><section class="card summary"><small>ملخص الرصيد · أرقام معاينة</small><strong>128,400</strong><span>إيراد +24,000 · مصروف −9,800</span></section><div class="tabs"><button>الإحصاءات</button><button>الإدارة</button></div><section class="card"><b>حركات الدفتر</b><div class="group" style="margin-top:10px"><div class="row"><span class="ic">🍽</span><div class="txt"><b>مطعم</b><small>طعام · اليوم 12:30</small></div><span class="amount">−2,400</span></div><div class="row"><span class="ic">💼</span><div class="txt"><b>راتب</b><small>دخل · أمس</small></div><b style="color:#126c52">+24,000</b></div><div class="row"><span class="ic">🚕</span><div class="txt"><b>مواصلات</b><small>نقل · أمس</small></div><span class="amount">−800</span></div></div></section><section class="card"><b>ملخص الميزانية</b><p class="muted">المتبقي محسوب من حدود الفئات ومصروف الشهر الحالي عند وجود ميزانيات.</p><div class="group"><div class="row"><span class="ic">🍜</span><div class="txt"><b>الطعام</b><small>ميزانية فئة · استهلاك الشهر الحالي</small></div><span>38%</span></div></div></section><section class="card tool-flow"><h2>مسار أدوات المال · قائمة (⋮)</h2><p class="muted">من MoneyScreen افتح قائمة «أدوات المال»، ثم اختر أداة؛ يعرضها MoneyToolsHost في حوار يغطي الشاشة، وليس عبر مسار مستقل.</p><div class="tool-grid"><button data-goto="MoneyToolDialog">المشتريات المرغوبة</button><button data-goto="MoneyToolDialog">المصروفات المتكررة</button><button data-goto="MoneyToolDialog">أهداف الادخار</button><button data-goto="MoneyToolDialog">مصارفة العملة</button><button data-goto="MoneyToolDialog">تحويل بين المحافظ</button><button data-goto="MoneyToolDialog">الميزانية</button><button data-goto="MoneyToolDialog">أسعار المنتجات</button><button data-goto="MoneyToolDialog">خطط الوجبات</button><button data-goto="MoneyToolDialog">محوّل الوحدات</button><button data-goto="MoneySettingsDialog">إعدادات نطاق الأرصدة</button></div><div class="flow-note">تنبيه توثيقي: ترحيل ميزانية الظرف وتحذير الاقتراب غير متحققين بعد (R33). تكلفة خطة الوجبة تحفظ حالياً كـExtraRecord ولا تُسجّل في ledger؛ هذه الملاحظة خارج نطاق R33.</div></section></main><nav class="nav"><span>اليوم</span><span>المهام</span><span>المال</span><span>الأدوات</span></nav></div></body></html>"""

HTML_UPDATES = {"WorkoutsScreen": WORKOUTS_HTML, "MoneyScreen": MONEY_SCREEN_HTML}

ELEMENT_UPDATES = {
    "MoneyScreen": [
        {"name": "MoneyToolsMenuButton", "type": "IconButton", "x": 93, "y": 5, "note": "يفتح AlertDialog «أدوات المال»؛ اختيار أداة يفتح MoneyToolsHost داخل حوار يغطي الشاشة، ولا يوجد مسار MoneyProScreen منفصل.", "goto": "MoneyToolsMenuDialog"},
        {"name": "MoneyToolsHostDialog", "type": "Dialog", "x": 50, "y": 52, "note": "بعد اختيار إحدى الأدوات التسع من القائمة، يعرض MoneyToolsHost الواجهة المختارة داخل حوار ملء الشاشة.", "goto": "MoneyToolDialog"},
        {"name": "MoneySettingsDialog", "type": "AlertDialog", "x": 50, "y": 70, "note": "عنصر إعدادات نطاق الأرصدة في قائمة أدوات المال يفتح حواراً مستقلاً لاستخدام كل المحافظ أو الافتراضية فقط.", "goto": "MoneySettingsDialog"},
        {"name": "MoneyWalletsButton", "type": "V3QuickAction", "x": 88, "y": 34, "note": "يفتح إدارة المحافظ.", "goto": "WalletsScreen"},
        {"name": "MoneyBalanceCard", "type": "Card", "x": 50, "y": 17, "note": "ملخص الرصيد؛ يظهر المتبقي من حدود الميزانيات ومصروف الشهر الحالي إذا وُجدت ميزانيات.", "goto": ""},
        {"name": "MoneyTabRow", "type": "TabRow", "x": 50, "y": 28, "note": "التبديل بين الإحصاءات والإدارة.", "goto": ""},
        {"name": "MoneyLedgerList", "type": "LazyColumn", "x": 50, "y": 46, "note": "قائمة العمليات المالية؛ الضغط على عملية يتيح تعديلها.", "goto": ""},
        {"name": "MoneyBudgetSummary", "type": "Card", "x": 50, "y": 66, "note": "ميزانيات الفئات ومصروف الشهر الحالي؛ لا تعرض ترحيلاً أو تحذير اقتراب بعد.", "goto": ""},
    ],
    "WorkoutsScreen": [
        {"name": "BackButton", "type": "IconButton", "x": 8, "y": 5, "note": "زر الرجوع إلى الشاشة السابقة.", "goto": "back"},
        {"name": "AddWorkoutButton", "type": "IconButton", "x": 90, "y": 5, "note": "إضافة سجل تمرين يدوي.", "goto": ""},
        {"name": "WorkoutTodayCard", "type": "Card", "x": 50, "y": 22, "note": "خطة اليوم من التدوير حسب الهدف مع زر فتح تفاصيلها.", "goto": "WorkoutPlanSheet"},
        {"name": "WorkoutPlansList", "type": "LazyColumn", "x": 50, "y": 55, "note": "خطط التمارين الجاهزة؛ اختيار بطاقة يفتح ورقة التفاصيل ومعاينة الحركة.", "goto": "WorkoutPlanSheet"},
        {"name": "ExerciseLibraryEntry", "type": "Card", "x": 50, "y": 84, "note": "فتح مكتبة الـ876 تمريناً.", "goto": "ExerciseLibraryScreen"},
    ]
}

ELEMENT_NOTE_UPDATES = {
    "ToolsTab": {
        "ToolGroupCardMoney": "مجموعة المال: فتح المحافظ؛ للوصول إلى الأدوات الإضافية افتح MoneyScreen ثم قائمة (⋮) «أدوات المال».",
    }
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
    {
        "name": "WorkoutPlanSheet",
        "device": "mobile",
        "description": "ورقة خطة التمرين (ModalBottomSheet): تقدم حقيقي حسب الحركات المؤشرة، معاينة متحركة خاصة بكل تمرين مع تحكم تشغيل/إيقاف، واختيار تمرين يعرض حركته داخل صفه. الصور الأصلية تُحمّل عند توفرها ويعمل الرسم المتجهي دون اتصال.",
        "html": WORKOUT_PLAN_SHEET_HTML,
        "elements": [
            {"name": "WorkoutPlanHeader", "type": "Card", "x": 50, "y": 16, "note": "عنوان الخطة وملخصها وتقدم 0 من 7 في الحالة الأولية.", "goto": ""},
            {"name": "ExerciseMotionPreview", "type": "AnimatedContent", "x": 50, "y": 45, "note": "صورتا الحركة المرتبطتان بالتمرين المحدد مع رسم متجهي احتياطي محلي.", "goto": ""},
            {"name": "MotionPlaybackControl", "type": "TextButton", "x": 83, "y": 45, "note": "إيقاف/استئناف تبديل الوضعيتين في المعاينة.", "goto": ""},
            {"name": "ExerciseSelection", "type": "Column", "x": 50, "y": 70, "note": "زر عرض الحركة لكل تمرين؛ تظهر المعاينة أسفل التمرين المختار.", "goto": ""},
        ],
    },
    {
        "name": "ExerciseLibraryScreen",
        "device": "mobile",
        "description": "مكتبة محلية تضم 876 تمريناً مع بحث ومرشحات العضلة/الأداة/المستوى. لكل تمرين fallback متجهي غير عام يعمل دون اتصال؛ 873 تمريناً تملك إطارين أصليين متحركين عند توفر الشبكة، والثلاثة بلا صور لها رسوم مخصصة.",
        "html": EXERCISE_LIBRARY_HTML,
        "elements": [
            {"name": "ExerciseSearch", "type": "OutlinedTextField", "x": 50, "y": 18, "note": "بحث فوري باسم التمرين.", "goto": ""},
            {"name": "ExerciseFilters", "type": "LazyRow", "x": 50, "y": 31, "note": "تصفية العضلة والمعدات والمستوى.", "goto": ""},
            {"name": "ExerciseLibraryList", "type": "LazyColumn", "x": 50, "y": 48, "note": "القائمة الحقيقية من exercises.json (876 سجلاً).", "goto": ""},
            {"name": "ExerciseDetailMotion", "type": "AnimatedContent", "x": 50, "y": 75, "note": "حركة خاصة بالتمرين: إطارات مصدرية أو fallback متجهي يعمل بلا شبكة.", "goto": ""},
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
    for name, html in HTML_UPDATES.items():
        if name in by_name:
            by_name[name]["html"] = html
    for name, elements in ELEMENT_UPDATES.items():
        if name in by_name:
            by_name[name]["elements"] = elements
    for screen_name, note_updates in ELEMENT_NOTE_UPDATES.items():
        if screen_name not in by_name:
            continue
        for element in by_name[screen_name].get("elements", []):
            if element.get("name") in note_updates:
                element["note"] = note_updates[element["name"]]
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
