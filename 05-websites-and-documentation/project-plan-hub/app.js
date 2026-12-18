/* خطة Y- Dimensions التفاعلية — منطق الواجهة (localStorage + توليد البرومتات) */
"use strict";

const D = window.YD_DATA;
const LS_KEY = "yd_plan_hub_v1";

/* ================== الحالة ================== */
let S = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* تجاهل ملفات تالفة */ }
  return { notes: {}, checks: {}, answers: {}, ideas: {}, reqs: {}, admin: {}, apps: {}, askNotes: [], warnings: [], closedAlerts: {}, stateOpen: false, adminNotes: "" };
}
function save() { localStorage.setItem(LS_KEY, JSON.stringify(S)); }
function saveField(k, v) { S[k] = v; save(); }

function exportData() {
  const text = JSON.stringify({ app: "yd-plan-hub", version: 1, data: S }, null, 2);
  const name = `yd-plan-export-${new Date().toISOString().slice(0, 10)}.json`;
  const a = document.createElement("a");
  if (window.URL && URL.createObjectURL) {
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  } else {
    a.href = "data:application/json;charset=utf-8," + encodeURIComponent(text);
  }
  a.download = name;
  a.click();
  toast("تم تصدير البيانات ⬇");
}
function importData(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(r.result);
      S = parsed.data || parsed;
      save(); renderAll();
      toast("تم الاستيراد بنجاح ⬆");
    } catch (e) { alert("ملف غير صالح: " + e.message); }
  };
  r.readAsText(f);
}
function resetData() {
  S = { notes: {}, checks: {}, answers: {}, ideas: {}, reqs: {}, admin: {}, apps: {}, askNotes: [], warnings: [], closedAlerts: {}, stateOpen: false, adminNotes: "" };
  save(); renderAll();
  toast("تمت إعادة التعيين ♻");
}

/* ================== أدوات ================== */
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1900);
}
function copyText(text) {
  if (!text) return toast("لا يوجد نص للنسخ");
  (navigator.clipboard?.writeText(text) || Promise.reject())
    .then(() => toast("تم النسخ 📋"))
    .catch(() => {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove(); toast("تم النسخ 📋");
    });
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
/* زر (!) لشرح الحقل: بدل الشرح الطويل المعروض دائماً، ملاحظة تظهر عند الضغط */
function hintHtml(text, label) {
  if (!text) return "";
  return `<span class="hint-wrap"><button class="hint-btn" onclick="this.parentElement.classList.toggle('open')" title="شرح الحقل">!</button><b class="hint-label">${esc(label || "شرح الحقل")}</b><span class="hint-pop">${esc(text)}</span></span>`;
}
function debounce(fn, ms) {
  let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); };
}

/* ================== التنقل ================== */
document.querySelectorAll("#nav button").forEach(b => {
  b.addEventListener("click", () => {
    document.querySelectorAll("#nav button").forEach(x => x.classList.remove("active"));
    document.querySelectorAll(".page").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    document.getElementById("page-" + b.dataset.page).classList.add("active");
    window.scrollTo({ top: 0 });
  });
});

/* ================== 1) التقييم ================== */
function renderEval() {
  const ev = D.evaluation, cr = D.critique;
  const dims = ev.dimensions.map(d => `
    <div class="dim-row">
      <div class="line1"><span>${esc(d.name)}</span><span class="val">${d.score} / 10</span></div>
      <div class="bar"><i style="width:${d.score * 10}%"></i></div>
      <div class="small" style="margin-top:6px">${esc(d.comment)}</div>
    </div>`).join("");
  const strengths = cr.strengths.map(s => `<li>${esc(s)}</li>`).join("");
  const gaps = cr.gaps.map(g => `
    <div class="gap-block">
      <h4>${esc(g.area)}</h4>
      <ul class="dots">${g.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    </div>`).join("");
  document.getElementById("page-eval").innerHTML = `
    <div class="score-hero">
      <div class="big">${ev.overall}<span> / 10</span></div>
      <div>
        <div style="font-size:13px; font-weight:800">التقييم العام الصارم</div>
        <div class="small" style="margin-top:4px">${esc(D.meta.app)} · ${esc(D.meta.version)}</div>
        <div class="small">المصدر: ${esc(D.meta.builtFrom)}</div>
      </div>
    </div>
    <div class="card">
      <h2>📊 تفصيل التقييم</h2>
      ${dims}
    </div>
    <div class="card">
      <h2>⚖️ الرأي العام الصارم</h2>
      <div class="muted">${esc(cr.opinion)}</div>
      <div class="strength-block">
        <h4>✅ نقاط القوة الحقيقية الموجودة فعلاً في الكود</h4>
        <ul class="dots">${strengths}</ul>
      </div>
      <h3>🔴 النواقص الجوهرية</h3>
      ${gaps}
    </div>`;
}

/* ================== 2) خريطة الواجهات ================== */
const KINDS = [
  { id: "all", label: "الكل" },
  { id: "screen", label: "واجهات" },
  { id: "tab", label: "تبويبات" },
  { id: "popup", label: "نوافذ منبثقة" },
  { id: "panel", label: "لوحة التحكم" },
];
let screenFilter = "all";

function renderScreenFilters() {
  document.getElementById("screen-filters").innerHTML = KINDS.map(k =>
    `<button class="f-chip ${k.id === screenFilter ? "on" : ""}" onclick="setScreenFilter('${k.id}')">${k.label}</button>`
  ).join("");
}
function setScreenFilter(id) { screenFilter = id; renderScreenFilters(); renderScreens(); }

// حالة تنقّل التفاصيل (السابق/التالي داخل النافذة)
let detailList = [];
let detailIdx = 0;

function renderScreens() {
  const q = (document.getElementById("screen-search").value || "").trim().toLowerCase();
  const all = [...D.screens, ...D.popups.map(p => ({ ...p, kind: "popup", elements: [] }))];
  const filtered = all.filter(s => {
    if (screenFilter !== "all" && s.kind !== screenFilter) return false;
    if (!q) return true;
    const hay = [s.name, s.role, ...(s.elements || []).map(e => e.name + " " + e.note + " " + (e.goto || ""))].join(" ").toLowerCase();
    return hay.includes(q);
  });
  detailList = filtered.map(s => s.name);
  document.getElementById("screens-count").textContent = `عدد البطاقات: ${filtered.length} — مرتبة تنازلياً حسب الأولوية (1 = الأهم)`;
  const list = document.getElementById("screens-list");
  list.innerHTML = filtered.map(s => {
    const note = S.notes[s.name] || "";
    const kindLabel = { screen: "واجهة", tab: "تبويب", popup: "منبثقة", panel: "لوحة" }[s.kind] || s.kind;
    return `
    <button class="s-card" onclick="openDetail('${s.name}')">
      <div class="num">${s.n}</div>
      <div class="body">
        <div class="t">${esc(s.name)} <code>${esc(s.device || "")}</code>
          <span class="tag ${s.kind === "panel" ? "info" : s.kind === "popup" ? "gold" : ""}">${kindLabel}</span>
          ${note ? '<span class="note-dot">● ملاحظة محفوظة</span>' : ""}
        </div>
        <div class="d">${esc(s.role)}</div>
      </div>
    </button>`;
  }).join("") || `<div class="card muted">لا نتائج مطابقة.</div>`;
}

function openDetail(name) {
  const s = [...D.screens, ...D.popups].find(x => x.name === name);
  if (!s) return;
  // قائمة التنقّل: كل البطاقات الظاهرة حالياً (السابق/التالي)
  if (!detailList.includes(name)) detailList = [name];
  detailIdx = detailList.indexOf(name);
  updateDetailNav();
  document.getElementById("detail-title").innerHTML =
    `#${s.n} ${esc(s.name)} <span class="tag">${({ screen: "واجهة", tab: "تبويب", popup: "نافذة منبثقة", panel: "لوحة تحكم" }[s.kind])}</span>`;
  const els = (s.elements || []).map((e, idx) => `
    <button class="el-row" onclick="showElementCard('${esc(name)}', ${idx})">
      <span class="en">${idx + 1}. ${esc(e.name)}</span>
      <span class="et">${esc(e.type)}</span>
      ${e.goto ? `<span class="goto">→ ${esc(e.goto)}</span>` : ""}
      <div class="enote">${esc(e.note)}</div>
    </button>`).join("") || `<div class="small">— عناصر تفصيلية متوفرة في ui-map لهذه الوحدة (انظر ملف المصادر).</div>`;
  const steps = (s.testGuide || []).map(t => `<li>${esc(t)}</li>`).join("");
  // معاينة حية من ui-map مع نقاط ساخنة قابلة للنقر — تُثبَّت ديناميكياً فوق العناصر الحقيقية
  const preview = s.html ? `
    <h3 style="margin-top:0">🖼️ معاينة الواجهة (حية)
      <button class="chip-btn" style="margin-right:8px" onclick="openPreviewTab('${esc(name)}')">⛶ فتح كامل</button>
    </h3>
    <div class="preview-wrap">
      <div class="phone-frame">
        <iframe class="preview-frame" id="preview-frame" sandbox="allow-scripts allow-same-origin" srcdoc="${esc(s.html)}"></iframe>
        <div class="hotspot-layer" id="hotspot-layer"></div>
      </div>
      <div class="el-card" id="el-card"><div class="small muted">اضغط أي زر مرقّم فوق العناصر لعرض وظيفته.</div></div>
    </div>` : "";
  document.getElementById("detail-body").innerHTML = `
    ${preview}
    <h3 ${s.html ? "" : 'style="margin-top:0"'}>🎯 وظيفة الوجهة</h3>
    <div class="muted">${esc(s.role)}</div>
    ${s.file ? `<div class="small" style="margin-top:6px">الملف: <code style="direction:ltr">${esc(s.file)}</code> — المُستضيف: ${esc(s.host)}</div>` : ""}
    <h3>🔘 العناصر والأزرار ووظائفها</h3>
    ${els}
    <h3>🧪 دليل الاختبار والترابط</h3>
    <ol class="step-list">${steps}</ol>
    <h3>📝 ملاحظاتي وتعديلاتي <span class="saved-flash" id="note-flash">✓ محفوظ</span></h3>
    <textarea class="note" id="detail-note" placeholder="اكتب ملاحظاتك هنا… تُحفظ تلقائياً">${esc(S.notes[name] || "")}</textarea>
    <button class="ghost-btn" onclick="copyText(document.getElementById('detail-note').value)">📋 نسخ الملاحظات</button>`;
  const ta = document.getElementById("detail-note");
  ta.addEventListener("input", debounce(() => {
    S.notes[name] = ta.value; save();
    const f = document.getElementById("note-flash");
    f.classList.add("show"); setTimeout(() => f.classList.remove("show"), 1200);
    renderScreens();
  }, 350));
  const frame = document.getElementById("preview-frame");
  if (frame) {
    // تهيئة واحدة فقط (نقاط + تمرير/تحجيم + نقر داخل المعاينة). نستدعيها من
    // حدث "load" ومن مؤقّت احتياطي 600ms معاً لأن iframe من نوع srcdoc يملك
    // مستنداً مؤقتاً فارغاً قبل استبداله بالمستند الحقيقي — فحص جاهزية فوري
    // كان يربط الأحداث بالمستند الفارغ الخطأ، لذلك نتحقق هنا أن جسم المستند
    // يحوي محتوى فعلي قبل الربط، ونعيد المحاولة من المؤقّت إن لم يكن جاهزاً بعد.
    let wired = false;
    const wireFrame = () => {
      layoutHotspots(name);
      if (wired) return;
      let doc2 = null;
      try { doc2 = frame.contentDocument; } catch (err) { return; }
      if (!doc2 || !doc2.body || !doc2.body.firstElementChild) return;
      wired = true;
      const relayout = () => layoutHotspots(name);
      try {
        const win = frame.contentWindow;
        win.addEventListener("scroll", relayout, { passive: true });
        win.addEventListener("resize", relayout);
      } catch (err) { /* تجاهل إن تعذّر الوصول */ }
      // اجعل المعاينة قابلة للنقر فعلياً: الضغط على أي عنصر بداخلها (زر، تبويب،
      // بطاقة...) يفتح شاشته المستهدفة داخل هذه الأداة نفسها، بدل أن تبقى
      // المعاينة صورة ثابتة لا تستجيب للنقر.
      try {
        doc2.addEventListener("click", (ev) => {
          const el = ev.target.closest("[data-goto]");
          if (!el) return;
          const target = el.getAttribute("data-goto");
          if (!target || target === "back") return;
          const exists = [...D.screens, ...D.popups].some(x => x.name === target);
          if (!exists) return;
          ev.preventDefault();
          openDetail(target);
        });
      } catch (err) { /* تجاهل إن تعذّر الوصول */ }
    };
    frame.addEventListener("load", wireFrame);
    // أمان: إن لم ينطلق الحدث، أو انطلق على المستند المؤقت الفارغ
    setTimeout(wireFrame, 600);
  }
  document.getElementById("detail-modal").classList.add("open");
}

// محددات احتياطية: مطابقة نوع العنصر إلى فئة CSS في المعاينة
const TYPE_SEL = {
  Avatar: ".avatar", IconButton: ".iconbtn", BackButton: ".backbtn", TopAppBar: ".topbar",
  FloatingActionButton: ".fab", NavigationBarItem: ".bottomnav button", V3HabitTile: ".tile",
  SectionHeader: ".sec", V3Row: ".row", Card: ".card", Button: ".btn", Chip: ".chip",
  Book: ".book", Pill: ".pill", Stat: ".stat", Field: ".field", Tab: ".pill", ListItem: ".row",
};

/**
 * يثبّت الأزرار المرقمة فوق عناصرها بالضبط:
 * 1) مطابقة مباشرة عبر data-goto داخل المعاينة (شامل زر الرجوع "back").
 * 2) مطابقة عبر نوع العنصر (الحدوث رقم k).
 * 3) احتياطي: الإحداثيات من البيانات (معكوسة في المصدر للاتجاه RTL).
 */
function layoutHotspots(name) {
  const s = [...D.screens, ...D.popups].find(x => x.name === name);
  const frame = document.getElementById("preview-frame");
  const layer = document.getElementById("hotspot-layer");
  if (!s || !frame || !layer) return;
  const doc = frame.contentDocument;
  const els = s.elements || [];
  const typeCount = {};
  layer.innerHTML = els.map((e, idx) => {
    if (e.x == null && e.y == null) return "";
    let left = Number(e.x) || 50;   // البيانات معكوسة في المصدر (صحيحة للاتجاه RTL)
    let top = Number(e.y) || 50;
    if (doc) {
      let node = null;
      const g = e.goto || (e.type === "BackButton" ? "back" : "");
      if (g) {
        try { node = doc.querySelector('[data-goto="' + g.replace(/"/g, '\\"') + '"]'); } catch (err) { node = null; }
      }
      if (!node && TYPE_SEL[e.type]) {
        const k = (typeCount[e.type] = (typeCount[e.type] || 0) + 1) - 1;
        const found = doc.querySelectorAll(TYPE_SEL[e.type]);
        node = found[k] || null;
      }
      if (node && node.getBoundingClientRect) {
        // r صادرة من getBoundingClientRect() على عقدة داخل iframe، لذا إحداثياتها
        // أصلاً نسبةً لأعلى يسار الـ iframe نفسه (0,0) — لا تُطرح منها fr.left/fr.top
        // (موضع الإطار داخل الصفحة الأم)، وإلا تتولّد نسب خاطئة تماماً (سالبة أو ضخمة).
        const frW = frame.clientWidth || frame.getBoundingClientRect().width;
        const frH = frame.clientHeight || frame.getBoundingClientRect().height;
        const r = node.getBoundingClientRect();
        if ((r.width > 0 || r.height > 0) && frW > 0 && frH > 0) {
          left = ((r.left + r.width / 2) / frW) * 100;
          top = ((r.top + r.height / 2) / frH) * 100;
        }
      }
    }
    return `<button class="hotspot" style="left:${left.toFixed(1)}%; top:${top.toFixed(1)}%"
      onclick="showElementCard('${esc(name)}', ${idx})" title="${esc(e.name)}">${idx + 1}</button>`;
  }).join("");
}
function showElementCard(screenName, idx) {
  const s = [...D.screens, ...D.popups].find(x => x.name === screenName);
  const e = (s?.elements || [])[idx];
  const card = document.getElementById("el-card");
  if (!e || !card) return;
  card.innerHTML = `
    <div class="ec-name">${idx + 1}. ${esc(e.name)} <span class="tag">${esc(e.type)}</span></div>
    <div class="ec-note">${esc(e.note)}</div>
    ${e.goto ? `<div class="ec-goto">→ ينتقل إلى: <b>${esc(e.goto)}</b></div>` : ""}`;
  card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
  // نبض النقطة المطابقة
  const hot = document.querySelector(`#hotspot-layer .hotspot[title="${(e.name || "").replace(/"/g, '\\"')}"]`);
  if (hot) { hot.classList.remove("pulse"); void hot.offsetWidth; hot.classList.add("pulse"); }
}
function openPreviewTab(name) {
  const s = [...D.screens, ...D.popups].find(x => x.name === name);
  if (!s || !s.html) return;
  const blob = new Blob([s.html], { type: "text/html" });
  window.open(URL.createObjectURL(blob), "_blank");
}
function closeDetail() { document.getElementById("detail-modal").classList.remove("open"); }

function updateDetailNav() {
  const prev = document.getElementById("detail-prev");
  const next = document.getElementById("detail-next");
  if (!prev || !next) return;
  prev.style.visibility = detailList.length > 1 ? "visible" : "hidden";
  next.style.visibility = detailList.length > 1 ? "visible" : "hidden";
}
function stepDetail(dir) {
  if (detailList.length < 2) return;
  detailIdx = (detailIdx + dir + detailList.length) % detailList.length;
  openDetail(detailList[detailIdx]);
}
// أسهم لوحة المفاتيح: يمين = السابق، يسار = التالي (اتجاه RTL)
document.addEventListener("keydown", (e) => {
  const modal = document.getElementById("detail-modal");
  if (!modal || !modal.classList.contains("open")) return;
  if (e.key === "Escape") closeDetail();
  if (e.key === "ArrowLeft") stepDetail(1);
  if (e.key === "ArrowRight") stepDetail(-1);
});
// زر العودة للأعلى
window.addEventListener("scroll", () => {
  const b = document.getElementById("to-top");
  if (b) b.classList.toggle("show", window.scrollY > 420);
}, { passive: true });

/* ================== 3) المتطلبات ================== */
// 🎧 مكتبة الصوتيات — الأذان منفصل عن الأذكار + خطة القرّاء
function renderAudioLibrary() {
  const box = document.getElementById("audio-library");
  if (!box || !D.audioLibrary) return;
  const A = D.audioLibrary;
  const adhkar = A.adhkar.map(a => `
    <div class="audio-item ${a.done ? "done" : ""}">
      <span class="ai-ic">${a.done ? "✅" : "⬜"}</span>
      <div><b>${esc(a.name)}</b>
        <div class="small muted">${a.reciter ? esc(a.reciter) + " — " : ""}<code style="direction:ltr">${esc(a.path)}</code></div>
      </div>
    </div>`).join("");
  const reciters = A.reciters.map(r => `
    <div class="audio-item ${r.done ? "done" : ""}">
      <span class="ai-ic">${r.done ? "✅" : "⬜"}</span>
      <div><b>${esc(r.name)}</b> <span class="tag ${r.priority ? "gold" : ""}">${esc(r.priority || r.kind)}</span>
        ${r.priority ? `<div class="small muted">${esc(r.kind)}</div>` : ""}
      </div>
    </div>`).join("");
  const noorPhrases = (A.noorPhrases || []).map((p, i) => `
    <div class="audio-item">
      <span class="ai-ic">${i + 1}</span>
      <div style="flex:1;min-width:0"><b>${esc(p.title)}</b>
        <div class="small muted">${esc(p.text)}</div>
        <div class="code-box"><code dir="auto">${esc(p.tashkeel)}</code><button class="copy-btn" onclick="copyText(this.parentElement.querySelector('code').textContent)">نسخ التشكيل</button></div>
      </div>
    </div>`).join("");
  box.innerHTML = `
  <div class="card">
    <h2 style="margin-top:0">🎧 مكتبة الصوتيات — الأذان منفصل عن الأذكار</h2>
    <div class="muted">الملفات مرتّبة في <code style="direction:ltr">01-mobile-app/Android/Y-Dimensions/assets-source/</code>: مجلد للأذان ومجلد للأذكار (انظر <code style="direction:ltr">01-mobile-app/Android/Y-Dimensions/assets-source/README.md</code>). الغامق = متوفر.</div>
    <h3>🕌 الأذان (المؤذّنون)</h3>
    ${A.adhan.map(a => `<div class="audio-item done"><span class="ai-ic">✅</span><div><b>${esc(a.name)}</b> — ${esc(a.note)}<div class="small muted"><code style="direction:ltr">${esc(a.path)}</code></div></div></div>`).join("")}
    <div class="muted small">⬜ مخطط إضافتهم: ${A.adhanPlanned.map(esc).join("، ")}</div>
    <h3>📿 الأذكار (الأقسام)</h3>
    ${adhkar}
    <h3>🎙️ القرّاء والمؤذّنون</h3>
    ${reciters}
    <div class="muted small" style="margin-top:8px">⭐ طلبك الخاص: <b>فارس عباد</b> أولاً — ثم بقية القائمة. كل تفصيلة في المتطلبات R23–R26.</div>
    <h3>🗣️ عبارات نور — نصوص بالتشكيل قابلة للنسخ</h3>
    <div class="muted small">هذه نصوص جاهزة لمولّد صوت خارجي؛ لا تعني أن تسجيلات صوت نور أُنتجت أو أُدمجت في التطبيق.</div>
    ${noorPhrases}
  </div>`;
}

let reqFilter = "all";
function renderReqFilters() {
  const cats = ["all", ...new Set(D.requirements.map(r => r.cat))];
  document.getElementById("req-filters").innerHTML = cats.map(c =>
    `<button class="f-chip ${c === reqFilter ? "on" : ""}" onclick="setReqFilter('${c}')">${c === "all" ? "الكل" : esc(c)}</button>`
  ).join("");
}
function setReqFilter(c) { reqFilter = c; renderReqFilters(); renderReqs(); }

function renderReqs() {
  const done = D.requirements.filter(r => S.reqs[r.id] || r.done).length;
  const pct = Math.round(done / D.requirements.length * 100);
  document.getElementById("req-pct").textContent = `${done} / ${D.requirements.length} (${pct}%)`;
  document.getElementById("req-bar").style.width = pct + "%";
  const items = D.requirements.filter(r => reqFilter === "all" || r.cat === reqFilter);
  document.getElementById("reqs-list").innerHTML = items.map(r => {
    const on = !!S.reqs[r.id] || !!r.done;
    const steps = r.steps.map(st => `
      <li>${esc(st.text)}</li>
      ${st.code ? `<div class="code-box">${esc(st.code)}<button class="copy-btn" onclick="copyText(this.parentElement.firstChild.textContent)">نسخ</button></div>` : ""}`
    ).join("");
    const terms = (r.terms || []).map(t => `<div><b>${esc(t.term)}</b> — ${esc(t.meaning)}</div>`).join("");
    const stateLabel = r.state === "needs-external-input" ? "بانتظار اعتماد أو بيئة خارجية" : "مفتوح";
    return `
    <div class="req ${on ? "done" : ""}" id="req-${r.id}">
      <div class="req-head">
        <button class="req-check ${on ? "on" : ""}" onclick="toggleReq('${r.id}', event)">${on ? "✓" : ""}</button>
        <button class="req-title" onclick="document.getElementById('req-${r.id}').classList.toggle('open')" style="text-align:right">
          <span class="tag">${esc(r.cat)}</span> ${esc(r.title)}
        </button>
        <span class="req-state ${r.state === "needs-external-input" ? "waiting" : ""}">${stateLabel}</span>
      </div>
      <div class="req-body">
        <div class="req-explain"><b>الوضع الحالي وسبب الحاجة</b>${esc(r.why)}</div>
        <div class="req-benefit"><b>الفائدة المتوقعة</b><br>${esc(r.benefit)}</div>
        <div class="req-terms"><b>مصطلحات مبسّطة</b>${terms}</div>
        <h3>خطوات التنفيذ خطوة بخطوة</h3>
        <ol class="step-list">${steps}</ol>
        <div class="req-verify"><b>طريقة التحقق والنتيجة المتوقعة</b>${esc(r.verify)}</div>
        ${r.dependency ? `<div class="req-dependency"><b>اعتماد أو عائق خارجي</b>${esc(r.dependency)}</div>` : ""}
      </div>
    </div>`;
  }).join("");
}
function toggleReq(id, ev) {
  ev.stopPropagation();
  S.reqs[id] = !S.reqs[id]; save(); renderReqs();
  toast(S.reqs[id] ? "تم الإنجاز ✓" : "أُلغي التحديد");
}

/* ================== الملاحظات والتنبيهات ================== */
function openReviewWarnings() {
  if (!Array.isArray(S.warnings)) S.warnings = [];
  if (!S.closedAlerts || typeof S.closedAlerts !== "object") S.closedAlerts = {};
  const staticItems = (D.reviewAlerts || []).map(a => ({
    ...a,
    sourceType: "static",
    resolved: !!S.closedAlerts[a.id],
    resolution: S.closedAlerts[a.id]?.evidence || ""
  }));
  const localItems = S.warnings.map(a => ({
    ...a,
    sourceType: "local",
    isWarning: (a.type || "warning") === "warning",
    resolved: !!a.resolved
  }));
  return [...staticItems, ...localItems];
}
function renderWarnings() {
  const box = document.getElementById("warnings-list");
  const items = openReviewWarnings();
  const openCount = items.filter(a => a.isWarning !== false && !a.resolved).length;
  const button = document.getElementById("warning-alert");
  const count = document.getElementById("warning-count");
  if (button) button.hidden = openCount === 0;
  if (count) count.textContent = openCount;
  if (!box) return;
  box.innerHTML = items.map(a => {
    const type = a.isWarning === false || a.type === "note" ? "ملاحظة" : (a.resolved ? "أُغلق بعد التحقق" : "تنبيه مفتوح");
    const cls = a.isWarning === false || a.type === "note" ? "is-note" : "is-warning";
    const resolution = a.resolution ? `<div class="warning-entry-source">دليل الإغلاق: ${esc(a.resolution)}</div>` : "";
    const source = a.source ? `<div class="warning-entry-source">المصدر: <code dir="auto">${esc(a.source)}</code></div>` : "";
    let actions = "";
    if (a.sourceType === "static") {
      actions = a.resolved
        ? `<button onclick="reopenReviewAlert('${esc(a.id)}')">إعادة فتح التنبيه</button>`
        : `<button onclick="closeReviewAlert('${esc(a.id)}')">✓ إغلاق مع تسجيل الدليل</button>`;
    } else {
      actions = a.isWarning === false || a.type === "note"
        ? ""
        : (a.resolved
          ? `<button onclick="reopenWarning('${esc(a.id)}')">إعادة فتح</button>`
          : `<button onclick="resolveWarning('${esc(a.id)}')">✓ تسجيل المعالجة</button>`);
      actions += `<button onclick="deleteWarning('${esc(a.id)}')">حذف</button>`;
    }
    return `<div class="warning-entry ${cls} ${a.resolved ? "is-resolved" : ""}">
      <div class="warning-entry-head"><span class="tag ${a.resolved ? "" : (a.isWarning === false || a.type === "note" ? "info" : "danger")}">${type}</span><span class="warning-entry-title">${esc(a.title)}</span></div>
      <div class="warning-entry-body">${esc(a.detail || a.message || "")}</div>${source}${resolution}
      ${a.createdAt ? `<div class="warning-entry-source">أُضيف: ${esc(new Date(a.createdAt).toLocaleString())}</div>` : ""}
      ${actions ? `<div class="warning-entry-actions">${actions}</div>` : ""}
    </div>`;
  }).join("") || `<div class="muted small">لا توجد ملاحظات أو تنبيهات محفوظة.</div>`;
}
function addWarning() {
  const title = (document.getElementById("warning-title").value || "").trim();
  const detail = (document.getElementById("warning-detail").value || "").trim();
  const source = (document.getElementById("warning-source").value || "").trim();
  if (!title || !detail) return toast("أضف عنواناً وشرحاً قبل الحفظ ⚠");
  if (!Array.isArray(S.warnings)) S.warnings = [];
  S.warnings.push({
    id: "N" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type: document.getElementById("warning-kind").value === "note" ? "note" : "warning",
    title, detail, source, createdAt: new Date().toISOString(), resolved: false
  });
  save();
  document.getElementById("warning-title").value = "";
  document.getElementById("warning-detail").value = "";
  document.getElementById("warning-source").value = "";
  renderWarnings();
  toast("أُضيفت الملاحظة إلى سجل المراجعة");
}
function closeReviewAlert(id) {
  const evidence = (prompt("اكتب مسار الملف أو دليل التحقق الذي يثبت معالجة التنبيه:") || "").trim();
  if (!evidence) return toast("لا يُغلق التنبيه قبل تسجيل دليل المعالجة 🔴");
  S.closedAlerts = S.closedAlerts || {};
  S.closedAlerts[id] = { evidence, at: new Date().toISOString() };
  save(); renderWarnings();
}
function reopenReviewAlert(id) {
  if (S.closedAlerts) delete S.closedAlerts[id];
  save(); renderWarnings();
}
function resolveWarning(id) {
  const item = (S.warnings || []).find(a => a.id === id);
  if (!item) return;
  const evidence = (prompt("اكتب دليل المعالجة أو الملف الذي تحققت منه:") || "").trim();
  if (!evidence) return toast("لا يُغلق التنبيه قبل تسجيل دليل المعالجة 🔴");
  item.resolved = true;
  item.resolution = evidence;
  item.resolvedAt = new Date().toISOString();
  save(); renderWarnings();
}
function reopenWarning(id) {
  const item = (S.warnings || []).find(a => a.id === id);
  if (!item) return;
  item.resolved = false;
  item.resolution = "";
  save(); renderWarnings();
}
function deleteWarning(id) {
  if (!confirm("حذف هذه الملاحظة من بيانات الخطة؟")) return;
  S.warnings = (S.warnings || []).filter(a => a.id !== id);
  save(); renderWarnings();
}
function showWarnings() {
  const navButton = document.querySelector('#nav button[data-page="settings"]');
  if (navButton) navButton.click();
  renderWarnings();
  document.getElementById("warnings-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ================== 4) الاستكشاف ================== */
/* ملاحظاتي قبل الأسئلة — قسم مستقل فوق الأسئلة، تُدمج في البرومت قبل الإجابات */
function renderAskNotes() {
  const box = document.getElementById("ask-notes");
  if (!box) return;
  if (!Array.isArray(S.askNotes)) S.askNotes = [];
  if (S.askNotes.length === 0) S.askNotes = [""];
  box.innerHTML = S.askNotes.map((n, i) => `
    <div class="q-item" style="margin-bottom:8px">
      <div class="qt" style="display:flex; justify-content:space-between; align-items:center">
        <span>ملاحظة ${i + 1}</span>
        <button class="i-note-btn" onclick="removeAskNote(${i})">🗑 حذف</button>
      </div>
      <textarea class="note" placeholder="اكتب ملاحظتك هنا… تُحفظ تلقائياً" oninput="saveAskNote(${i}, this.value)">${esc(n || "")}</textarea>
    </div>`).join("");
}
function addAskNote() {
  if (!Array.isArray(S.askNotes)) S.askNotes = [];
  S.askNotes.push("");
  save(); renderAskNotes();
}
function removeAskNote(i) {
  if (!Array.isArray(S.askNotes)) return;
  S.askNotes.splice(i, 1);
  save(); renderAskNotes();
}
// حفظ بمؤقّت مستقل لكل ملاحظة (debounce مشترك كان يُسقط التحرير السريع من ملاحظتين)
const askNoteTimers = {};
function saveAskNote(i, v) {
  if (!Array.isArray(S.askNotes)) S.askNotes = [];
  S.askNotes[i] = v;
  clearTimeout(askNoteTimers[i]);
  askNoteTimers[i] = setTimeout(save, 350);
}

function renderAsk() {
  const groups = {};
  D.questions.forEach(q => { (groups[q.group] = groups[q.group] || []).push(q); });
  let answered = 0;
  const insights = (D.answerInsights || []).map(i => `
    <div class="q-item" style="border-right:4px solid #6C4CF1">
      <div class="qt">💡 ${esc(i.title)}</div>
      <div class="muted small">مصدر: ${esc(i.from)}</div>
      <div style="font-size:13px;line-height:1.8;margin-top:6px">${esc(i.text)}</div>
    </div>`).join("");
  const insightsBlock = insights ? `
    <div class="q-group-title">💡 اقتراحات مبنية على إجاباتك الفعلية</div>
    ${insights}` : "";
  const html = insightsBlock + Object.entries(groups).map(([g, qs]) => `
    <div class="q-group-title">${esc(g)}</div>
    ${qs.map(q => {
      const v = S.answers[q.id] || "";
      if (v.trim()) answered++;
      return `
      <div class="q-item">
        <div class="qt">${esc(q.text)}</div>
        ${hintHtml(q.hint, "ملاحظة")}
        <textarea class="note" data-q="${q.id}" placeholder="إجابتك…">${esc(v)}</textarea>
      </div>`;
    }).join("")}`).join("");
  document.getElementById("ask-list").innerHTML = html;
  document.getElementById("ask-pct").textContent = `${answered} / ${D.questions.length}`;
  document.getElementById("ask-bar").style.width = Math.round(answered / D.questions.length * 100) + "%";
  document.querySelectorAll("#ask-list textarea").forEach(ta => {
    ta.addEventListener("input", debounce(() => {
      S.answers[ta.dataset.q] = ta.value; save();
      const done = Object.values(S.answers).filter(v => v && v.trim()).length;
      document.getElementById("ask-pct").textContent = `${done} / ${D.questions.length}`;
      document.getElementById("ask-bar").style.width = Math.round(done / D.questions.length * 100) + "%";
    }, 350));
  });
}

/* ================== 5) الأفكار ================== */
let ideaFilter = "all";
let showHiddenIdeas = false;
const IDEA_STATES = [
  { id: "all", label: "الكل" },
  { id: "picked", label: "المختارة" },
  { id: "deferred", label: "المؤجلة" },
  { id: "hidden", label: "المخفية" },
];
function renderIdeaFilters() {
  const chips = [
    ...IDEA_STATES.map(s => `<button class="f-chip ${s.id === ideaFilter ? "on" : ""}" onclick="setIdeaFilter('${s.id}')">${s.label}</button>`),
    ...D.ideaCategories.map(c => `<button class="f-chip ${c === ideaFilter ? "on" : ""}" onclick="setIdeaFilter('${esc(c)}')">${esc(c)}</button>`),
  ];
  document.getElementById("idea-filters").innerHTML = chips.join("");
}
function setIdeaFilter(c) { ideaFilter = c; renderIdeaFilters(); renderIdeas(); }
function toggleShowHidden() {
  showHiddenIdeas = !showHiddenIdeas;
  document.getElementById("toggle-hidden-btn").textContent = showHiddenIdeas ? "🙈 إخفاء المخفي" : "👁 إظهار المخفي";
  renderIdeas();
}

function renderIdeas() {
  const q = (document.getElementById("idea-search").value || "").trim().toLowerCase();
  const states = Object.values(S.ideas);
  const picked = D.ideas.filter(i => S.ideas[i.id]?.done).length;
  const hidden = D.ideas.filter(i => S.ideas[i.id]?.hidden).length;
  const deferred = D.ideas.filter(i => S.ideas[i.id]?.deferred).length;
  document.getElementById("ideas-picked").textContent = picked;
  document.getElementById("ideas-total-title").textContent = D.ideas.length;
  document.getElementById("ideas-total-count").textContent = D.ideas.length;
  document.getElementById("ideas-visible-count").textContent = D.ideas.length;
  document.getElementById("ideas-hidden").textContent = hidden;
  document.getElementById("ideas-deferred").textContent = deferred;
  const items = D.ideas.filter(i => {
    const st = S.ideas[i.id] || {};
    if (ideaFilter === "picked" && !st.done) return false;
    if (ideaFilter === "deferred" && !st.deferred) return false;
    if (ideaFilter === "hidden" && !st.hidden) return false;
    if (ideaFilter !== "all" && ideaFilter !== "picked" && ideaFilter !== "deferred" && ideaFilter !== "hidden" && i.cat !== ideaFilter) return false;
    if (st.hidden && !showHiddenIdeas && ideaFilter !== "hidden") return false;
    if (!q) return true;
    return (i.text + " " + (i.desc || "") + " " + (S.ideas[i.id]?.note || "")).toLowerCase().includes(q);
  });
  document.getElementById("ideas-shown").textContent = items.length;
  document.getElementById("ideas-list").innerHTML = items.map(i => {
    const st = S.ideas[i.id] || {};
    return `
    <div class="idea ${st.done ? "checked" : ""} ${st.deferred ? "deferred" : ""} ${st.hidden ? "is-hidden" : ""} ${st.open ? "note-open" : ""}" id="idea-${i.id}">
      <button class="ic-check" onclick="toggleIdea('${i.id}')">${st.done ? "✓" : ""}</button>
      <div class="ibody">
        <div class="itext">${esc(i.text)}</div>
        <div class="idesc">${esc(i.desc || "")}</div>
        <div class="icat"><span class="tag">${esc(i.cat)}</span><span class="small">${i.id}</span>${st.deferred ? '<span class="tag gold">مؤجل</span>' : ""}${st.hidden ? '<span class="tag info">مخفي</span>' : ""}</div>
        <div class="idea-actions">
          <button class="i-note-btn" onclick="toggleIdeaNote('${i.id}')">✏️ تعديل / ملاحظة</button>
          <button class="i-note-btn" onclick="deferIdea('${i.id}')">${st.deferred ? "↩️ إرجاع من المؤجل" : "⏸️ تأجيل"}</button>
          <button class="i-note-btn" onclick="hideIdeaNow('${i.id}')">🙈 إخفاء</button>
        </div>
        <textarea class="note i-note" placeholder="عدّل الاقتراح أو اكتب كيفية تطبيقه…" oninput="saveIdeaNote('${i.id}', this.value)">${esc(st.note || "")}</textarea>
      </div>
    </div>`;
  }).join("") || `<div class="card muted">لا نتائج.</div>`;
}
function toggleIdea(id) {
  const nowDone = !(S.ideas[id]?.done);
  S.ideas[id] = { ...(S.ideas[id] || {}), done: nowDone };
  save(); renderIdeas();
  if (nowDone) {
    // الفكرة المختارة تختفي تلقائياً بعد 5 ثوانٍ (قابلة للإظهار من «إظهار المخفي»)
    clearTimeout(window._ideaHideTimers?.[id]);
    window._ideaHideTimers = window._ideaHideTimers || {};
    window._ideaHideTimers[id] = setTimeout(() => {
      if (S.ideas[id]?.done) {
        S.ideas[id].hidden = true;
        save(); renderIdeas();
        toast("اختفت الفكرة بعد 5 ثوانٍ — أظهرها من «إظهار المخفي» عند الحاجة");
      }
    }, 5000);
  }
}
function deferIdea(id) {
  S.ideas[id] = { ...(S.ideas[id] || {}), deferred: !(S.ideas[id]?.deferred) };
  save(); renderIdeas();
}
function hideIdeaNow(id) {
  S.ideas[id] = { ...(S.ideas[id] || {}), hidden: true };
  save(); renderIdeas();
  toast("أُخفيت الفكرة — من زر «إظهار المخفي» يمكنك استعادتها");
}
function toggleIdeaNote(id) {
  const st = S.ideas[id] = { ...(S.ideas[id] || {}), open: !(S.ideas[id]?.open) };
  save(); renderIdeas();
}
// حفظ بمؤقّت مستقل لكل فكرة (يمنع فقد التحرير السريع بين بطاقتين)
const ideaNoteTimers = {};
function saveIdeaNote(id, v) {
  S.ideas[id] = { ...(S.ideas[id] || {}), note: v };
  clearTimeout(ideaNoteTimers[id]);
  ideaNoteTimers[id] = setTimeout(save, 350);
}

/* ================== 6) الإعدادات والبرومت الشامل ================== */
function toggleState() {
  S.stateOpen = !S.stateOpen; save(); renderToggle();
}
function renderToggle() {
  const t = document.getElementById("state-toggle");
  t.classList.toggle("on", !!S.stateOpen);
  document.getElementById("toggle-desc").textContent = S.stateOpen
    ? "مفتوح — اكتملت الفكرة والتخطيط (إنهاء وتلميع نهائي فقط)"
    : "مغلق — الفكرة لم تكتمل بعد (تُطبَّق التعديلات + يُحدَّث موقع الخطة)";
}

function generateMaster() {
  const notesEntries = Object.entries(S.notes).filter(([, v]) => v && v.trim());
  const answers = Object.entries(S.answers).filter(([, v]) => v && v.trim());
  const pickedIdeas = D.ideas.filter(i => S.ideas[i.id]?.done);
  const reqDone = D.requirements.filter(r => S.reqs[r.id]);
  const reqOpen = D.requirements.filter(r => !S.reqs[r.id]);

  const L = [];
  L.push(`# برومت تنفيذ شامل — تطبيق Y- Dimensions (${D.meta.version})`);
  L.push("");
  L.push("أنت مهندس برمجيات خبير مسؤول عن تطبيق Android (Kotlin + Jetpack Compose) وخادم PHP مرفق. طبّق التالي بدقة ودون اختصار:");
  L.push("");
  L.push("## أولاً: التعديلات والميزات المختارة");
  if (pickedIdeas.length) {
    pickedIdeas.forEach(i => {
      const note = S.ideas[i.id]?.note?.trim();
      L.push(`- [${i.cat}] ${i.text}${note ? ` — ملاحظة التنفيذ: ${note}` : ""}`);
    });
  } else {
    L.push("- (لم تُختر اقتراحات بعد — راجع صفحة بنك الأفكار)");
  }
  const deferredIdeas = D.ideas.filter(i => S.ideas[i.id]?.deferred);
  if (deferredIdeas.length) {
    L.push("");
    L.push("### اقتراحات مؤجلة (أعد النظر فيها لاحقاً):");
    deferredIdeas.forEach(i => L.push(`- [${i.cat}] ${i.text}`));
  }
  const appNotes = Object.entries(S.apps || {}).filter(([, v]) => (v?.experience || v?.comparison || "").trim());
  if (appNotes.length) {
    L.push("");
    L.push("### ملاحظاتي على التطبيقات المرجعية:");
    appNotes.forEach(([id, v]) => {
      const a = D.apps.find(x => x.id === id);
      if (v.experience?.trim()) L.push(`- ${a ? a.name : id} — تجربتي: ${v.experience.trim()}`);
      if (v.comparison?.trim()) L.push(`- ${a ? a.name : id} — مقارنتي بنا: ${v.comparison.trim()}`);
    });
  }
  L.push("");
  L.push("## ثانياً: ملاحظاتي على الواجهات (مُلزمة للتنفيذ)");
  if (notesEntries.length) {
    notesEntries.forEach(([k, v]) => L.push(`- ${k}: ${v.trim()}`));
  } else {
    L.push("- (لا ملاحظات مسجلة)");
  }
  L.push("");
  L.push("## ثالثاً: سياقي الشخصي (من صفحة الاستكشاف)");
  const preNotes = (S.askNotes || []).filter(v => v && v.trim());
  if (preNotes.length) {
    L.push("");
    L.push("### ملاحظاتي قبل الأسئلة (صيغتها أصلية وسابقة للإجابات — التزم بها):");
    preNotes.forEach((n, i) => L.push(`${i + 1}. ${n.trim()}`));
  }
  L.push("");
  L.push("### الإجابات:");
  answers.forEach(([id, v]) => {
    const q = D.questions.find(x => x.id === id);
    L.push(`- ${q ? q.text : id}\n  → ${v.trim()}`);
  });
  L.push("");
  L.push("## رابعاً: حالة المتطلبات");
  L.push(`- المنجزة (${reqDone.length}): ${reqDone.map(r => r.id).join(", ") || "لا شيء"}`);
  L.push(`- غير المنجزة (${reqOpen.length}): ${reqOpen.map(r => `${r.id} ${r.title}`).join(" | ") || "لا شيء"}`);
  L.push("");
  if (S.stateOpen) {
    L.push("## خامساً: حالة المشروع = مكتمل (المفتاح مفتوح)");
    L.push("طبّق التعديلات والميزات أعلاه على التطبيق، ثم أغلق مرحلة التخطيط نهائياً وركز على:");
    L.push("- الإنتاجية والتلميع النهائي (Production Polish): أداء، أمان، ترجمة مكتملة، اختبارات يدوية على جهاز فعلي.");
    L.push("- لا تقترح ميزات جديدة ولا أسئلة استكشافية، ولا تعدّل موقع الخطة التفاعلي إلا لتحديث حالة الإنجاز.");
    L.push("- جهّز حزمة إصدار نهائية (APK موقّع + حزمة لوحة الأم) وكل سكربتات النشر.");
  } else {
    L.push("## خامساً: حالة المشروع = مفتوح (المفتاح مغلق)");
    L.push("طبّق التعديلات والميزات أعلاه على التطبيق بالكامل، وبالإضافة إلى ذلك حدّث موقع الخطة التفاعلي (05-websites-and-documentation/project-plan-hub/) نفسه:");
    L.push("- أضف الواجهات/النوافذ الجديدة إلى خريطة الواجهات (بيانات ui-map + tools/build_data.py).");
    L.push("- حدّث بيانات الواجهات القديمة التي عُدّلت، ودليل اختبارها.");
    L.push("- ولّد اقتراحات جديدة بناءً على إجاباتي في صفحة الاستكشاف.");
    L.push("- اطرح أسئلة استكشافية جديدة لمواصلة التحسين.");
    L.push("- حدّث قائمة المتطلبات (أضف/احذف حسب الواقع).");
  }
  L.push("");
  L.push("## قواعد إلزامية");
  L.push("- لا تستخدم بيانات وهمية؛ كل شيء مبني على تحليل الكود الفعلي.");
  L.push("- حافظ على: بناء CI أخضر (testDebugUnitTest + assembleRelease + فحوص الخادم).");
  L.push("- سجّل تغييراتك في CHANGELOG.md بأسلوب المستودع، وحدّث 05-websites-and-documentation/docs/dev/handover_state.md.");
  L.push("- التزم بقواعد 05-websites-and-documentation/docs/dev/RULES.md (users موحّدة، لا حساسات في المستودع).");

  const out = L.join("\n");
  document.getElementById("master-out").value = out;
  document.getElementById("master-stats").textContent =
    `تم التوليد: ${out.length} حرفاً · ${pickedIdeas.length} فكرة مختارة · ${notesEntries.length} ملاحظة واجهات · ${answers.length} إجابة`;
  toast("تم توليد البرومت الشامل ✨");
}

/* ================== برومت إعادة التقييم الصارمة ================== */
function buildReauditPrompt() {
  const screenNotes = Object.entries(S.notes || {}).filter(([, value]) => value && value.trim());
  const answers = Object.entries(S.answers || {}).filter(([, value]) => value && value.trim());
  const askNotes = (S.askNotes || []).filter(value => value && value.trim());
  const appNotes = Object.entries(S.apps || {}).filter(([, value]) => (value?.experience || value?.comparison || "").trim());
  const selectedIdeas = D.ideas.filter(i => S.ideas?.[i.id]?.done || S.ideas?.[i.id]?.deferred || S.ideas?.[i.id]?.note?.trim());
  const customWild = (S.wild?.custom || []).map(i => `- ${i.name} [${i.field || "فكرة خاصة"}]: ${i.desc || ""}`);
  const savedShots = typeof loadShots === "function" ? loadShots() : [];
  const screenshotNotes = savedShots.map(i => `- الصورة ${i.n}: ${i.note || "لا توجد ملاحظة"}`).join("\n");
  const openItems = openReviewWarnings();
  const screenMap = D.screens.map(s => `- ${s.name} | ${s.kind || "واجهة"} | ${s.file || "ملف غير مسجل"} | ${s.role || ""}`).join("\n");
  const popupMap = D.popups.map(p => `- ${p.name} | ${p.file || "ملف غير مسجل"} | ${p.role || ""}`).join("\n");
  const requirementMap = D.requirements.map(r => `- ${S.reqs?.[r.id] || r.done ? "موسوم منجز" : "مفتوح"}: ${r.id} ${r.title}`).join("\n");
  const appRefs = D.apps.map(a => `- ${a.name} (${a.kind}): ${a.ideas}`).join("\n");
  const userNotes = screenNotes.map(([name, value]) => `- ${name}: ${value.trim()}`).join("\n");
  const personalNotes = askNotes.map((value, i) => `${i + 1}. ${value.trim()}`).join("\n");
  const answersText = answers.map(([id, value]) => {
    const q = D.questions.find(item => item.id === id);
    return `- ${q?.text || id}\n  الإجابة: ${value.trim()}`;
  }).join("\n");
  const appReviewText = appNotes.map(([id, value]) => {
    const app = D.apps.find(item => item.id === id);
    return `- ${app?.name || id}: التجربة=${value.experience || "—"}؛ المقارنة=${value.comparison || "—"}`;
  }).join("\n");
  const ideaText = selectedIdeas.map(i => {
    const state = S.ideas[i.id] || {};
    return `- [${i.cat}] ${i.text} | مختارة=${!!state.done}؛ مؤجلة=${!!state.deferred}${state.note ? `؛ الملاحظة=${state.note}` : ""}`;
  }).join("\n");
  const alertsText = openItems.map(a => `- ${a.resolved ? "مغلق بدليل" : "مفتوح"}: ${a.title} — ${a.detail || a.message || ""}${a.source ? ` (المصدر: ${a.source})` : ""}${a.resolution ? ` (دليل الإغلاق: ${a.resolution})` : ""}`).join("\n");

  return [
    `# برومت إعادة تقييم مستقل وصارم — ${D.meta.app} (${D.meta.version})`,
    "",
    "أنت مراجع برمجيات ومنتج مستقل ومحترف. نفّذ تدقيقاً حقيقياً لمستودع العمل الحالي، ملفاً ملفاً وميزةً ميزةً. لا تعتمد على هذا البرومت أو README أو سجل التغييرات بوصفها دليلاً كافياً: افتح الملفات، تتبّع الاستدعاءات والواجهات والبيانات والاختبارات، وقارن الادعاءات بالكود القابل للتشغيل.",
    "",
    "## منهج إلزامي للأدلة",
    "1. ابدأ بحالة Git والفرع والملفات المعدلة/المولدة. لا تتخلّص من تغييرات موجودة، ولا تشغّل أدوات حذف مثل `done`.",
    "2. افحص المستودع ملفاً ملفاً وميزةً ميزةً: شجرة الملفات ومصادر Android/Compose وPHP/API والترحيلات وموقع الخطة واللوحة والوثائق والاختبارات؛ اربط كل نتيجة بمسار ملف/دليل أو اختبار محدد.",
    "3. تتبّع كل ميزة من مدخل الواجهة إلى المنطق والتخزين وAPI/الصلاحيات والاختبار؛ لا تعتبر وجود شاشة أو اسم وظيفة دليلاً على اكتمالها.",
    "4. صنّف كل ادعاء: متحقق من الكود والاختبار، موجود جزئياً، غير موجود، أو غير قابل للتحقق. اذكر مستوى الخطر (حرج/عالٍ/متوسط/منخفض) والأثر وطريقة إعادة الإنتاج.",
    "5. شغّل الاختبارات الممكنة وسجّل الأمر والنتيجة حرفياً. إن تعذر اختبار بسبب JDK/جهاز/اعتماد/مرجع مفقود، صرّح بذلك ولا تكتب أن البناء نجح.",
    "6. انتقد فكرة المنتج نفسها: من المستخدم المستهدف؟ ما المشكلة الأساسية؟ ما القيمة التي لا يقدمها بديل أبسط؟ أين التشتت، عبء الصيانة، الخصوصية، نموذج الدعم، وأولويات الإطلاق؟ قدّم بدائل واقعية، لا مجاملة تسويقية.",
    "7. افحص المراجع والملفات المرفوعة فعلياً. لا تخترع اسم تطبيق مرجعي أو ميزة أو طراز جهاز. مرجع إيموجي المذكرات ومرجع تطبيق مواصفات الجهاز غير موجودين في مساحة الرفع المفحوصة: لا تدّع تقليدهما ولا تدمج تطبيق المواصفات داخل Y-Dimensions حتى يظهر المرجع ويُحسم نطاق الاستضافة.",
    "8. افحص الخصوصية والأمان والإتاحة والأداء وقابلية الاستعادة والتوافق والترخيص والتحديث، إضافة إلى الوظائف؛ لا تكتفِ بمراجعة الألوان أو أسماء الملفات.",
    "",
    "## تحديث موقع الخطة بعد التحقق",
    "- حدّث مصدر المتطلبات ثم البيانات المولّدة: احذف المتطلبات التي ثبت اكتمالها، وأبقِ الجزئي بصياغة ما ينقص فقط. لكل متطلب مفتوح اكتب الوضع الحالي، الفائدة، شرح المصطلحات بلغة بسيطة، خطوات قصيرة، ودليل تحقق.",
    "- نظّف بنك الأفكار: احذف المنفّذ بالكامل والمكرر، واكتب 30 اقتراح تطوير/تحسين جديدة وفريدة على الأقل في هذه الجولة؛ لكل اقتراح فائدة ونطاق/مخاطر، ولا تحتسب الأفكار المنفّذة ضمن الثلاثين.",
    "- زامن خريطة الواجهات مع Compose واللوحة، وأرفق لقطة فعلية من التطبيق إن أمكن؛ وإلا وسمها بوضوح «معاينة HTML تقريبية».",
    "- سجّل الملاحظات ومصادر التطبيقات المرجعية التي تحقق منها فقط، وأضف التحذيرات بمسارات دليلها. أبقِ النقطة الحمراء ظاهرة حتى تسجيل دليل معالجة.",
    "- زامن لوحة التطبيق الأم وملفاتها محلياً بلا طلب مراجعة إضافية: `python3 02-application-control-panel/Y-Dimensions/tools/build_panel_data.py` ثم `python3 02-application-control-panel/Y-Dimensions/tools/build_mother_panel_zip.py`. تحقق من تطابق المرايا بايتاً ببايت، ولا تنشر إلى الاستضافة.",
    "- حدّث README وCHANGELOG وhandover_state عند تغير الحقيقة، ثم أعد توليد ملفات الموقع واختبره.",
    "- لا تنشئ إصداراً أو tag أو PR ولا تغيّر إعداد إنتاج أو سرّاً ضمن هذا التدقيق.",
    "",
    "## بيانات المراجعة المحفوظة في موقع الخطة",
    `- بيانات البناء الموصوفة: ${D.meta.builtFrom}`,
    `- صفحات الخريطة (${D.screens.length}):\n${screenMap}`,
    `- النوافذ المنبثقة (${D.popups.length}):\n${popupMap}`,
    `- حالة المتطلبات المسجلة محلياً:\n${requirementMap}`,
    `- التطبيقات المرجعية المسجلة (تحقق منها ولا تفترض صحتها):\n${appRefs}`,
    `- خبرتي ومقارناتي المسجلة:\n${appReviewText || "لا توجد ملاحظات تطبيقات محفوظة."}`,
    `- ملاحظات الواجهات:\n${userNotes || "لا توجد ملاحظات واجهات محفوظة."}`,
    `- ملاحظات ما قبل الأسئلة:\n${personalNotes || "لا توجد ملاحظات تمهيدية محفوظة."}`,
    `- إجابات الاستكشاف:\n${answersText || "لا توجد إجابات محفوظة."}`,
    `- أفكار مختارة/مؤجلة/عليها ملاحظات:\n${ideaText || "لا توجد أفكار موسومة أو ملاحظات محفوظة."}`,
    `- أفكار شاطحة أضافها المستخدم:\n${customWild.join("\n") || "لا توجد أفكار مخصصة محفوظة."}`,
    `- تنبيهات وملاحظات الخطة:\n${alertsText || "لا توجد تنبيهات مفتوحة."}`,
    `- صور المراجعة المضافة وأوصافها (لا تُرفق بايتات الصور داخل البرومت):\n${screenshotNotes || "لا توجد صور وملاحظات محفوظة في هذا المتصفح."}`,
    "",
    "## شكل المخرج المطلوب",
    "أ) ملخص تنفيذي صريح من صفحة واحدة، ثم خريطة تدقيق لكل مجموعة ملفات وميزة مع الحالة والدليل والاختبار.",
    "ب) قائمة أعلى المخاطر مرتبة بالأولوية مع خطوات معالجة صغيرة، والاعتماد/القرار المطلوب من صاحب التطبيق فقط عند وجود غموض حقيقي.",
    "ج) قائمة تحديثات موقع الخطة: المتطلبات التي أزيلت أو أُعيدت صياغتها، 30 فكرة جديدة مرقمة، المراجع التي ثبتت، الملاحظات والتحذيرات.",
    "د) مصفوفة ما اختُبر وما لم يُختبر، وحالة النسخة والمرايا. لا تدّع موافقة صاحب التطبيق أو نشر إصدار.",
    "",
    "تنبيه خصوصية: هذا النص يحتوي ملاحظات الخطة التي أدخلها المستخدم وأسماء ملفات/شاشات. لا تُضمّن كلمات مرور أو مفاتيح أو محتوى قواعد بيانات، ولا ترسله إلى خدمة خارجية دون مراجعة المستخدم له."
  ].join("\n");
}
function generateReauditPrompt() {
  const output = buildReauditPrompt();
  document.getElementById("reaudit-prompt-out").value = output;
  document.getElementById("reaudit-stats").textContent = `تم التوليد: ${output.length.toLocaleString()} حرفاً · ${D.screens.length} واجهة في الخريطة · ${D.requirements.length} متطلباً · ${openReviewWarnings().filter(a => !a.resolved).length} تنبيه/ملاحظة للمراجعة`;
  toast("تم توليد برومت التدقيق الصارم ✨");
  return output;
}
function copyReauditPrompt() {
  copyText(generateReauditPrompt());
}

/* ================== 7) لوحة الأم ================== */
function renderAdmin() {
  const groups = [
    ["tables", "🗄️ جداول قاعدة البيانات (migrations)"],
    ["endpoints", "🔌 نقاط الـAPI"],
    ["features", "📦 عقد اللوحة والنشر"],
  ];
  document.getElementById("admin-sections").innerHTML = groups.map(([k, title]) => `
    <div class="card">
      <h3 style="margin-top:0">${title}</h3>
      ${D.adminModules[k].map(m => `
        <div class="admin-mod ${S.admin[m.id] ? "checked" : ""}" id="am-${m.id}" onclick="toggleAdmin('${m.id}')">
          <button class="ic-check">${S.admin[m.id] ? "✓" : ""}</button>
          <div>
            <div class="mname">${esc(m.name)}</div>
            <div class="mdesc">${esc(m.desc)}${m.src ? ` <span class="small" style="direction:ltr">(${esc(m.src)})</span>` : ""}</div>
          </div>
        </div>`).join("")}
    </div>`).join("");
  updateAdminBar();
}
function toggleAdmin(id) {
  S.admin[id] = !S.admin[id]; save(); renderAdmin();
}
function updateAdminBar() {
  const n = Object.values(S.admin).filter(Boolean).length;
  const total = D.adminModules.tables.length + D.adminModules.endpoints.length + D.adminModules.features.length;
  document.getElementById("admin-count").textContent = `${n} / ${total}`;
  document.getElementById("admin-bar").style.width = Math.round(n / total * 100) + "%";
}

function generateAdmin() {
  const changed = [
    ...D.adminModules.tables.filter(m => S.admin[m.id]),
    ...D.adminModules.endpoints.filter(m => S.admin[m.id]),
    ...D.adminModules.features.filter(m => S.admin[m.id]),
  ];
  const extra = (document.getElementById("admin-notes").value || "").trim();
  const wrap = document.getElementById("admin-prompts");

  const schemaPrompt = [
    "# برومت تحديث لوحة التحكم الأم — الجزء 1: قاعدة البيانات والـAPI",
    "",
    "المطلوب منك كنموذج «لوحة التحكم الأم / السيرفر»: مزامنة الـBackend مع تطبيق الجوال Y- Dimensions (Kotlin) بعد التغييرات التالية.",
    "",
    "## عناصر تغيّرت في تطبيق الجوال:",
    ...(changed.length ? changed.map(m => `- ${m.name}: ${m.desc}${m.src ? ` (المصدر: ${m.src})` : ""}`) : ["- (لم تُحدد عناصر بعد — وسّم العناصر أعلاه)"]),
    ...(extra ? ["", "## تفاصيل إضافية من المطوّر:", extra] : []),
    "",
    "## المطلوب تنفيذه على الخادم:",
    "1. حدّث مخطط قاعدة البيانات (ترحيلات SQL جديدة مرقّمة تسلسلياً بعد 009_security.sql) مع الحفاظ على قاعدة واحدة وجدول users موحّد.",
    "2. حدّث/أضف نقاط API في 02-application-control-panel/Y-Dimensions/public/api/* لتطابق عقد التطبيق (JSON request/response كما في 01-mobile-app/Android/Y-Dimensions/app/src/main/kotlin/core/net/Api.kt).",
    "3. حدّث البوابة /api/v1/* بنفس العقد إن كانت لوحة الأم تستعمل X-App-Token.",
    "4. حدّث panel_integration_test.py وpanel_security_test.py وpanel_browser_test.cjs لتشمل التغييرات الجديدة.",
    "5. شغّل build_panel_data.py وbuild_mother_panel_zip.py بعد أي تغيير في 06-shared-components/config/ — والتزم بالتوليد الحرفي (ZIP_STORED).",
    "6. لا تكسر التوافق مع النسخة القديمة من التطبيق قبل إصدار مطابق.",
  ].join("\n");

  const panelPrompt = [
    "# برومت تحديث لوحة التحكم الأم — الجزء 2: واجهة اللوحة والإدارة",
    "",
    "حدّث لوحة التحكم (02-application-control-panel/Y-Dimensions/public/panel/) لتعكس تغييرات تطبيق الجوال التالية:",
    "",
    ...(changed.length ? changed.map(m => `- ${m.name}: ${m.desc}`) : ["- (لم تُحدد عناصر بعد)"]),
    ...(extra ? ["", "## تفاصيل إضافية:", extra] : []),
    "",
    "## المطلوب:",
    "1. أضف/حدّث الأعمدة والجداول في تبويبات اللوحة الـ18 (PanelUsers/Devices/Releases/...): أي حقل جديد في التطبيق يجب أن يظهر للإدارة.",
    "2. حافظ على: RTL، فئات الألوان الحالية، البحث في الجداول، عزل YD_PANEL_PREVIEW، وإغلاق اللوحة عند غياب admin_token.",
    "3. حدّث 02-application-control-panel/Y-Dimensions/public/panel/data/* عبر الأدوات المولّدة (لا تعدّل الملفات المولّدة يدوياً — releases.json مصدره 06-shared-components/config/releases.json).",
    "4. حدّث mother-panel.json وعقد الحزمة إن تغيّرت المسارات المعادة.",
    "5. انشر تغييراتك مع: CHANGELOG + نتيجة فحص Chromium (panel_browser_test.cjs) في بيئة YD_PANEL_PREVIEW=1.",
    "6. اختبر التكامل: تسجيل/دخول، استرجاع كلمة المرور (إن وُجد SMTP)، الأجهزة، التراخيص، المزامنة.",
  ].join("\n");

  wrap.innerHTML = [
    ["🗄 تحديث الـBackend (Schema/API)", schemaPrompt],
    ["🖥️ تحديث واجهة اللوحة", panelPrompt],
  ].map(([t, p], idx) => `
    <div class="card" style="background:var(--card2)">
      <h3 style="margin-top:0">${t}</h3>
      <button class="chip-btn accent" onclick="copyText(document.getElementById('ap-${idx}').value)">📋 نسخ البرومت</button>
      <textarea id="ap-${idx}" class="prompt-out" style="min-height:200px; margin-top:8px">${esc(p)}</textarea>
    </div>`).join("");
  toast("تم توليد برومتي التحديث 🛠️");
}

/* ================== 8) المتجر: الثيمات الـ15 ================== */
function renderThemes() {
  const card = (t) => `
    <div class="theme-card ${t.premium ? "premium" : ""}" onclick="openThemeDetail('${t.id}')">
      <div class="theme-swatch" style="background:linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]} 55%, ${t.colors[2]})">
        <span class="theme-badge ${t.premium ? "gold" : ""}">${t.premium ? "مميز · عند التفعيل" : "مجاني"}</span>
      </div>
      <div class="theme-meta">
        <b>${esc(t.name)}</b>
        <div class="small">${esc(t.desc)}</div>
        <div class="small muted">أسلوب العرض: ${esc(t.style)}</div>
      </div>
    </div>`;
  document.getElementById("themes-list").innerHTML = `
    <div class="q-group-title">المجانية (عادية) — 5</div>
    <div class="theme-grid">${D.themes.filter(t => !t.premium).map(card).join("")}</div>
    <div class="q-group-title">المميزة — 10 ثيمات بأساليب أنمي شهيرة (عند التفعيل)</div>
    <div class="theme-grid">${D.themes.filter(t => t.premium).map(card).join("")}</div>`;
}
function openThemeDetail(id) {
  const t = D.themes.find(x => x.id === id);
  if (!t) return;
  document.getElementById("detail-title").innerHTML = `🎨 ${esc(t.name)} <span class="tag ${t.premium ? "gold" : ""}">${t.premium ? "مميز" : "مجاني"}</span>`;
  document.getElementById("detail-body").innerHTML = `
    <div class="theme-swatch big" style="background:linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]} 55%, ${t.colors[2]})"></div>
    <h3>${esc(t.desc)}</h3>
    <div class="muted">كل ثيم يغيّر كامل واجهة التطبيق (ألوان Material مُشتقة من الثيم) + تدرّج بأسلوب مختلف (${esc(t.style)}). الألوان: <code style="direction:ltr">${t.colors.join(" / ")}</code></div>
    ${t.premium ? '<div class="muted" style="margin-top:8px">يُفعَّل هذا الثيم عند تفعيل النسخة المتقدمة (ترخيص) من قائمة الإعدادات.</div>' : '<div class="muted" style="margin-top:8px">متاح مباشرة لجميع المستخدمين.</div>'}
    <h3>📱 في التطبيق</h3>
    <div class="muted">صفحة الثيمات داخل التطبيق: الإعدادات → المظهر (15 بطاقة بنفس هذا العرض: تدرّج + اسم + وصف + شارة). كما يظهر في واجهة المتجر (ui-store).</div>`;
  document.getElementById("detail-modal").classList.add("open");
}
function projectPlanStoreHref(pathname = window.location.pathname) {
  const path = pathname.replace(/\/+$/, "");
  return /(?:^|\/)project-plan-hub(?:\/index\.html)?$/.test(path)
    ? "../ui-store/index.html"
    : "ui-store/index.html";
}
function configureStoreLink() {
  const href = projectPlanStoreHref();
  document.querySelectorAll("[data-store-link]").forEach(link => { link.href = href; });
}
function openStore() {
  window.open(projectPlanStoreHref(), "_blank");
}

/* ================== 9) التطبيقات المرجعية ================== */
function renderApps() {
  document.getElementById("apps-list").innerHTML = D.apps.map(a => {
    const st = S.apps[a.id] || {};
    return `
    <div class="req open" id="app-${a.id}">
      <div class="req-head">
        <div class="req-title" style="cursor:default">
          <span class="tag info">${esc(a.kind)}</span> <b>${esc(a.name)}</b>
        </div>
      </div>
      <div class="req-body">
        <div class="muted"><b>الأفكار المأخوذة منه:</b> ${esc(a.ideas)}</div>
        <div style="margin-top:8px">${hintHtml(a.why, "لماذا هو مرجعنا؟")}</div>
        <div class="idea-actions" style="margin-top:10px">
          <button class="i-note-btn" onclick="toggleAppNote('${a.id}')">📝 إضافة ملاحظة</button>
        </div>
        ${st.open ? `
          <div class="q-item" style="margin-top:8px">
            <div class="qt">تجربتي للبرنامج</div>
            <textarea class="note" placeholder="ما تجربتك الفعلية مع هذا التطبيق؟…" oninput="saveAppField('${a.id}','experience',this.value)">${esc(st.experience || "")}</textarea>
          </div>
          <div class="q-item">
            <div class="qt">مقارنتي بالتطبيق الخاص بنا</div>
            <textarea class="note" placeholder="أين نتفوق؟ وما الذي نأخذه منه؟ وما الفجوة؟…" oninput="saveAppField('${a.id}','comparison',this.value)">${esc(st.comparison || "")}</textarea>
          </div>` : ""}
      </div>
    </div>`;
  }).join("");
}
function toggleAppNote(id) {
  S.apps[id] = { ...(S.apps[id] || {}), open: !(S.apps[id]?.open) };
  save(); renderApps();
}
// حفظ بمؤقّت مستقل لكل حقل (تجربتي/مقارنتي)
const appFieldTimers = {};
function saveAppField(id, field, v) {
  S.apps[id] = { ...(S.apps[id] || {}), [field]: v };
  clearTimeout(appFieldTimers[id + "|" + field]);
  appFieldTimers[id + "|" + field] = setTimeout(save, 350);
}

/* ================== التشغيل ================== */
function renderAll() {
  renderEval();
  renderScreenFilters(); renderScreens();
  renderThemes();
  renderApps();
  renderReqFilters(); renderReqs(); renderWarnings();
  renderAudioLibrary();
  renderAskNotes();
  renderAsk();
  renderIdeaFilters(); renderIdeas();
  renderToggle();
  renderShots();
  renderWildList();
  renderAdmin();
  const ta = document.getElementById("admin-notes");
  ta.value = S.adminNotes || "";
}

/* ================== 10) الصور والملاحظات المرقّمة + استخراج ZIP ================== */
const SHOTS_KEY = "yd_plan_shots_v1";
function loadShots() { try { return JSON.parse(localStorage.getItem(SHOTS_KEY)) || []; } catch (e) { return []; } }
function saveShots(list) { try { localStorage.setItem(SHOTS_KEY, JSON.stringify(list)); } catch (e) { toast("المساحة ممتلئة — استخرج البيانات ثم احذف بعض الصور ⚠"); } }
function pad3(n) { return String(n).padStart(3, "0"); }

function renderShots() {
  const box = document.getElementById("shots-list");
  if (!box) return;
  const list = loadShots();
  box.innerHTML = list.map(s => `
    <div class="shot-card">
      <div class="shot-head">
        <div class="shot-num">${s.n}</div>
        <button class="i-note-btn" onclick="delShot('${s.id}')">🗑 حذف</button>
      </div>
      <img class="shot-img" src="${s.dataUrl}" alt="${s.n}" onclick="window.open(this.src)">
      <textarea class="note" placeholder="ملاحظة الصورة ${s.n}… تُحفظ تلقائياً" oninput="saveShotNote('${s.id}', this.value)">${esc(s.note || "")}</textarea>
    </div>`).join("") || `<div class="card muted">لا صور بعد — أضف أول صورة من الزر بالأعلى.</div>`;
}

function fileToDownscaledDataURL(file, maxW = 1000, quality = 0.68) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxW / (img.width || maxW));
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round((img.width || maxW) * scale));
        cv.height = Math.max(1, Math.round((img.height || maxW) * scale));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL("image/jpeg", quality));
      } catch (e) { reject(e); }
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

async function addShotFiles(files) {
  const list = loadShots();
  let added = 0;
  for (const f of [...files]) {
    try {
      const dataUrl = await fileToDownscaledDataURL(f);
      list.push({ id: "sh" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), n: pad3(list.length + 1), note: "", dataUrl, at: Date.now() });
      added++;
    } catch (e) { /* ملف غير صالح */ }
  }
  saveShots(list);
  renderShots();
  const input = document.getElementById("shots-file");
  if (input) input.value = "";
  toast(added ? `أُضيفت ${added} صورة — أرقامها ${pad3(list.length - added + 1)}..${pad3(list.length)} 📷` : "لم يُقرأ أي ملف صورة ⚠");
}

function delShot(id) {
  if (!confirm("حذف الصورة وملاحظتها؟")) return;
  const list = loadShots().filter(s => s.id !== id);
  list.forEach((s, i) => { s.n = pad3(i + 1); });
  saveShots(list);
  renderShots();
  toast("حُذفت الصورة 🗑");
}

function saveShotNote(id, v) {
  const list = loadShots();
  const s = list.find(x => x.id === id);
  if (s) { s.note = v; saveShots(list); }
}

/* ZIP بسيط (STORE) بلا مكتبات خارجية — يعمل مباشرة من الملف */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function dataUrlToBytes(dataUrl) {
  const b64 = dataUrl.split(",")[1] || "";
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function zipStore(files) {
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = typeof f.data === "string" ? enc.encode(f.data) : f.data;
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true); local.setUint16(8, 0, true);
    local.setUint16(10, dosTime, true); local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true); local.setUint16(28, 0, true);
    chunks.push(new Uint8Array(local.buffer), nameBytes, data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true); cd.setUint16(10, 0, true);
    cd.setUint16(12, dosTime, true); cd.setUint16(14, dosDate, true);
    cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true);
    cd.setUint16(28, nameBytes.length, true);
    cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
  eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, new Uint8Array(eocd.buffer)], { type: "application/zip" });
}

function exportSiteZip() {
  const list = loadShots();
  const folder = "images-and-notes";
  const files = [];
  const notesJson = [];
  for (const s of list) {
    const ext = s.dataUrl.startsWith("data:image/png") ? "png" : "jpg";
    files.push({ name: `${folder}/${s.n}.${ext}`, data: dataUrlToBytes(s.dataUrl) });
    notesJson.push({ n: s.n, file: `${s.n}.${ext}`, note: s.note || "", at: s.at });
  }
  files.push({ name: `${folder}/notes.json`, data: JSON.stringify(notesJson, null, 2) });
  files.push({
    name: `${folder}/notes.txt`,
    data: notesJson.map(x => `[${x.n}] ${x.note || "—"}\n    (${x.file})`).join("\n") + "\n"
  });
  files.push({
    name: "site-data.json",
    data: JSON.stringify({
      app: "yd-plan-hub",
      exportedAt: new Date().toISOString(),
      meta: D.meta,
      counts: {
        screens: D.screens.length, popups: D.popups.length, ideas: D.ideas.length,
        requirements: D.requirements.length, questions: D.questions.length, themes: D.themes.length
      },
      state: S,
      images: notesJson
    }, null, 2)
  });
  files.push({
    name: "README.txt",
    data: "تصدير موقع خطة Y- Dimensions\n\n" +
      "images-and-notes/  ← مجلد واحد يحوي كل الصور المرقّمة (001…) وكل الملاحظات (notes.txt و notes.json).\n" +
      "site-data.json     ← كل بيانات الموقع: ملاحظاتي، إجاباتي، الأفكار، المتطلبات، الملاحظات التمهيدية، حالة كل شيء.\n"
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(zipStore(files));
  a.download = `yd-plan-export-${new Date().toISOString().slice(0, 10)}.zip`;
  a.click();
  toast("تم استخراج كل البيانات في ملف ZIP ⬇");
}
/* ================== 11) الأفكار الشاطحة والمستقبلية ================== */
function wildState() { S.wild = S.wild || { picked: {}, qnotes: {}, custom: [], open: null }; return S.wild; }
function allWildIdeas() {
  const w = wildState();
  return [...D.wildIdeas, ...(w.custom || [])];
}
function getWildIdea(id) { return allWildIdeas().find(x => x.id === id); }

function renderWildList() {
  const w = wildState();
  const q = (document.getElementById("wild-search").value || "").trim().toLowerCase();
  const all = allWildIdeas();
  const list = all.filter(i => !q || (i.name + " " + (i.field || "") + " " + (i.desc || "")).toLowerCase().includes(q));
  document.getElementById("wild-count").textContent = all.length;
  const totalPicked = Object.values(w.picked || {}).reduce((a, o) => a + Object.values(o).filter(Boolean).length, 0);
  document.getElementById("wild-picked-total").textContent = totalPicked;
  const isCustom = id => (w.custom || []).some(c => c.id === id);
  document.getElementById("wild-list").innerHTML = list.map(i => `
    <div class="idea" id="wild-${esc(i.id)}">
      <button class="ic-check" style="visibility:hidden"></button>
      <div class="ibody">
        <div class="itext"><b>${esc(i.name)}</b></div>
        <div class="icat"><span class="tag">${esc(i.field || "فكرة خاصة")}</span><span class="small">${esc(i.id)}${isCustom(i.id) ? " · مُضافة" : ""}</span></div>
        <div class="muted small" style="margin-top:4px">${esc(i.desc || "")}</div>
        <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap">
          <button class="big-btn" style="padding:8px 18px" onclick="openWildIdea('${esc(i.id)}')">🚀 فتح طاولة العمل</button>
          ${isCustom(i.id) ? `<button class="chip-btn" onclick="delWildIdea('${esc(i.id)}')">🗑 حذف</button>` : ""}
        </div>
      </div>
    </div>`).join("") || `<div class="card muted">لا نتائج.</div>`;
}

function openWildIdea(id) {
  const w = wildState(); w.open = id; save();
  document.getElementById("wild-list-view").style.display = "none";
  document.getElementById("wild-detail-view").style.display = "block";
  renderWildDetail();
  window.scrollTo({ top: 0 });
}
function closeWildIdea() {
  const w = wildState(); w.open = null; save();
  document.getElementById("wild-detail-view").style.display = "none";
  document.getElementById("wild-list-view").style.display = "block";
  renderWildList();
  window.scrollTo({ top: 0 });
}

function wildScopeText(idea) {
  return {
    in_app_feature: "ميزة داخل Y-Dimensions فقط؛ لا تنشئ تطبيقاً مستقلاً.",
    separate_app: "مشروع مستقل عن Y-Dimensions؛ لا تدمجه ولا تشارك الحساب أو البيانات قبل قرار صريح.",
    scope_pending: "مكان الاستضافة غير محسوم؛ اعرض الخيارات وأسئلة القرار ولا تكتب خطة دمج أو كوداً قبل حسمه.",
    standalone_pending_confirmation: "الافتراض المبدئي تطبيق مستقل؛ لا تصمم تقليداً للمرجع ولا تدمجه قبل ظهور المرجع وموافقة صاحب التطبيق."
  }[idea.scope] || "لا تفترض مكان الاستضافة؛ اذكر الخيارات والقرار المطلوب قبل أي دمج.";
}

function wildInitialPrompt(idea) {
  if (idea.prompt) return idea.prompt;
  return "أنت مساعد تطوير برمجي خبير. حلّل المفهوم ونطاقه قبل أي كود.\n\n"
    + "◆ عن التطبيق الحالي:\n" + (D.appBrief || "") + "\n\n"
    + `◆ المفهوم: «${idea.name}» (${idea.field || "فكرة خاصة"}).\n`
    + `◆ وصف صاحب التطبيق لها: ${idea.desc || ""}\n`
    + `◆ حدود النطاق: ${wildScopeText(idea)}\n\n`
    + "◆ أنشئ المخرجات التالية بالعربية الواضحة:\n"
    + "1) فوق 100 اقتراح تطوير فريد ومرقّم في مجموعات، بلا تكرار أو افتراض دمج.\n"
    + "2) اثنا عشر سؤالاً دقيقة تكشف القيود والقرارات الغامضة.\n"
    + "3) برومت تنفيذ يطلب المفهوم والنطاق المحددين فقط، مع الأمان والإتاحة والاختبارات. لا تخترع مرجعاً أو نتيجة اختبار.\n";
}

function renderWildDetail() {
  const w = wildState();
  const idea = getWildIdea(w.open);
  if (!idea) return closeWildIdea();
  document.getElementById("wild-d-title").textContent = "🚀 " + idea.name;
  document.getElementById("wild-d-field").textContent = idea.field || "";
  document.getElementById("wild-d-desc").textContent = idea.desc || "";
  document.getElementById("wild-d-prompt").value = wildInitialPrompt(idea);

  const q = (document.getElementById("wild-sug-search").value || "").trim().toLowerCase();
  const pickedMap = w.picked[idea.id] || {};
  const total = (idea.groups || []).reduce((a, g) => a + g.items.length, 0);
  document.getElementById("wild-picked").textContent = Object.values(pickedMap).filter(Boolean).length;
  document.getElementById("wild-total").textContent = total;
  const groups = (idea.groups || []).map((g, gi) => ({
    g: g.g,
    items: g.items
      .map((it, ii) => ({ t: it.t, d: it.d, key: gi + "-" + ii }))
      .filter(it => !q || (it.t + " " + it.d).toLowerCase().includes(q))
  })).filter(g => g.items.length);
  document.getElementById("wild-sug-groups").innerHTML = groups.map(g => `
    <div class="card">
      <h3>${esc(g.g)}</h3>
      ${g.items.map(it => `
        <div class="idea ${pickedMap[it.key] ? "checked" : ""}">
          <button class="ic-check" onclick="toggleWildPick('${esc(idea.id)}','${it.key}')">${pickedMap[it.key] ? "✓" : ""}</button>
          <div class="ibody">
            <div class="itext">${esc(it.t)}</div>
            <div class="muted small" style="margin-top:3px">${esc(it.d)}</div>
          </div>
        </div>`).join("")}
    </div>`).join("") || `<div class="card muted">${total ? "لا نتائج في البحث." : "لا اقتراحات بعد — استخدم البرومت المبدئي في القسم الأول ليولّدها لك أي موديل."}</div>`;

  const qs = idea.questions || [];
  document.getElementById("wild-questions").innerHTML = qs.map((qq, qi) => `
    <div class="card">
      <div class="itext"><b>${qi + 1}.</b> ${esc(qq)}</div>
      <textarea class="note" style="margin-top:8px" placeholder="إجابتك أو ملاحظتك… (تُحفظ تلقائياً)" oninput="saveWildQNote('${esc(idea.id)}', ${qi}, this.value)">${esc((w.qnotes[idea.id] || {})[qi] || "")}</textarea>
    </div>`).join("") || `<div class="card muted">لا أسئلة محددة — أضف سؤالاتك في بطاقة التوليد.</div>`;
}

function toggleWildPick(ideaId, key) {
  const w = wildState();
  w.picked[ideaId] = w.picked[ideaId] || {};
  w.picked[ideaId][key] = !w.picked[ideaId][key];
  save(); renderWildDetail();
}
function wildPickAll(state) {
  const w = wildState();
  const idea = getWildIdea(w.open);
  if (!idea) return;
  w.picked[idea.id] = w.picked[idea.id] || {};
  (idea.groups || []).forEach((g, gi) => g.items.forEach((it, ii) => {
    w.picked[idea.id][gi + "-" + ii] = state;
  }));
  save(); renderWildDetail();
}
function saveWildQNote(ideaId, qi, v) {
  clearTimeout(saveWildQNote._t);
  saveWildQNote._t = setTimeout(() => {
    const w = wildState();
    w.qnotes[ideaId] = w.qnotes[ideaId] || {};
    w.qnotes[ideaId][qi] = v; save();
  }, 350);
}
function addWildIdea() {
  const w = wildState();
  const name = (document.getElementById("wild-new-name").value || "").trim();
  const field = (document.getElementById("wild-new-field").value || "").trim();
  const desc = (document.getElementById("wild-new-desc").value || "").trim();
  if (!name) return toast("اكتب اسم الفكرة أولاً ⚠");
  w.custom = w.custom || [];
  const id = "C" + String(w.custom.length + 1).padStart(2, "0") + "-" + Date.now().toString(36).slice(-3);
  w.custom.push({ id, name, field: field || "فكرة خاصة", desc });
  save();
  document.getElementById("wild-new-name").value = "";
  document.getElementById("wild-new-field").value = "";
  document.getElementById("wild-new-desc").value = "";
  renderWildList();
  toast("أُضيفت الفكرة — لن تُنسى 🚀");
}
function delWildIdea(id) {
  if (!confirm("حذف هذه الفكرة المضافة؟")) return;
  const w = wildState();
  w.custom = (w.custom || []).filter(c => c.id !== id);
  save(); renderWildList();
  toast("حُذفت الفكرة 🗑");
}

function generateWildPrompt() {
  const w = wildState();
  const idea = getWildIdea(w.open);
  if (!idea) return toast("افتح فكرة أولاً ⚠");
  const pickedMap = w.picked[idea.id] || {};
  const pickedList = [];
  (idea.groups || []).forEach((g, gi) => g.items.forEach((it, ii) => {
    if (pickedMap[gi + "-" + ii]) pickedList.push(`- [${g.g}] ${it.t}: ${it.d}`);
  }));
  const answers = (idea.questions || []).map((qq, qi) => {
    const a = ((w.qnotes[idea.id] || {})[qi] || "").trim();
    return a ? `س${qi + 1}: ${qq}\nج${qi + 1}: ${a}` : null;
  }).filter(Boolean);
  const scope = wildScopeText(idea);
  const out = `أنت مهندس برمجيات ومراجع نطاق مستقل. حلّل المشروع المقترح قبل كتابة خطة أو كود.

◆ خلفية Y-Dimensions (للسياق فقط، وليست موافقة على الدمج):
${D.appBrief || ""}

◆ المفهوم: «${idea.name}» — ${idea.desc || ""}
◆ قرار النطاق الملزم: ${scope}

◆ المطلوب:
${idea.scope === "scope_pending" || idea.scope === "standalone_pending_confirmation" ? "- ابدأ بتلخيص القرارات والمراجع الناقصة. لا تنفذ ولا تدمج قبل حسمها.\n" : "- اقترح خطة تنفيذ للمفهوم المحدد ضمن النطاق أعلاه فقط.\n"}
◆ المواصفات المختارة من صاحب التطبيق:
${pickedList.join("\n") || "- لا توجد مواصفات مختارة بعد."}

◆ إجابات صاحب التطبيق على الأسئلة:
${answers.join("\n\n") || "- لا توجد إجابات بعد."}

◆ قواعد إلزامية:
- لا بيانات وهمية أو مراجع أو نتائج اختبار مختلقة.
- لا تشارك حساباً أو بيانات أو صلاحيات بين المشاريع دون قرار صريح.
- استخدم واجهة واضحة وسريعة ومتاحة، واطلب الحد الأدنى من الصلاحيات.
- لا تدّع اختباراً لم يُشغّل، وسجّل الملفات والاختبارات المقترحة.
- حدّث CHANGELOG وموقع الخطة فقط بعد تنفيذ تغييرات فعلية.

◆ المخرجات: قرار نطاق، أسئلة ناقصة، خطة ملفات واختبارات، ثم كود فقط إذا كان التنفيذ مصرحاً ضمن النطاق المحسوم.`;
  document.getElementById("wild-out").value = out;
  document.getElementById("wild-out-stats").textContent =
    `تم التوليد: ${pickedList.length} مواصفة مختارة + ${answers.length} إجابة.`;
  toast("تم توليد برومبت إضافة الميزة ✨");
}

/* ================== 12) فئات كتب PDF — الاستخراج والقالب (إعدادات الموقع) ================== */
function downloadText(text, name, mime) {
  const a = document.createElement("a");
  if (window.URL && URL.createObjectURL) {
    a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain;charset=utf-8" }));
  } else {
    a.href = "data:" + (mime || "text/plain") + ";charset=utf-8," + encodeURIComponent(text);
  }
  a.download = name;
  a.click();
}
function exportBookMd() {
  if (!D.bookMd) return toast("لا توجد بيانات فئات ⚠");
  downloadText(D.bookMd, "book-categories.md", "text/markdown");
  toast("تم استخراج ملف الفئات ⬇");
}
function exportBookJson() {
  const tpl = JSON.stringify(D.bookJsonTemplate || {}, null, 2);
  downloadText(tpl, "book-template.json", "application/json");
  toast("تم استخراج قالب البيانات ⬇");
}

document.getElementById("meta-line").textContent =
  `${D.meta.app} · ${D.meta.version} · ${D.meta.builtFrom}`;
configureStoreLink();
renderAll();
document.getElementById("book-template-out").value =
  JSON.stringify(D.bookJsonTemplate || {}, null, 2);
