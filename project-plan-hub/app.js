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
  return { notes: {}, checks: {}, answers: {}, ideas: {}, reqs: {}, admin: {}, stateOpen: false, adminNotes: "" };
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
  S = { notes: {}, checks: {}, answers: {}, ideas: {}, reqs: {}, admin: {}, stateOpen: false, adminNotes: "" };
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

function renderScreens() {
  const q = (document.getElementById("screen-search").value || "").trim().toLowerCase();
  const all = [...D.screens, ...D.popups.map(p => ({ ...p, kind: "popup", elements: [] }))];
  const filtered = all.filter(s => {
    if (screenFilter !== "all" && s.kind !== screenFilter) return false;
    if (!q) return true;
    const hay = [s.name, s.role, ...(s.elements || []).map(e => e.name + " " + e.note + " " + (e.goto || ""))].join(" ").toLowerCase();
    return hay.includes(q);
  });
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
  document.getElementById("detail-title").innerHTML =
    `#${s.n} ${esc(s.name)} <span class="tag">${({ screen: "واجهة", tab: "تبويب", popup: "نافذة منبثقة", panel: "لوحة تحكم" }[s.kind])}</span>`;
  const els = (s.elements || []).map(e => `
    <div class="el-row">
      <span class="en">${esc(e.name)}</span>
      <span class="et">${esc(e.type)}</span>
      ${e.goto ? `<span class="goto">→ ${esc(e.goto)}</span>` : ""}
      <div class="enote">${esc(e.note)}</div>
    </div>`).join("") || `<div class="small">— عناصر تفصيلية متوفرة في ui-map لهذه الوحدة (انظر ملف المصادر).</div>`;
  const steps = (s.testGuide || []).map(t => `<li>${esc(t)}</li>`).join("");
  document.getElementById("detail-body").innerHTML = `
    <h3 style="margin-top:0">🎯 وظيفة الوجهة</h3>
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
  document.getElementById("detail-modal").classList.add("open");
}
function closeDetail() { document.getElementById("detail-modal").classList.remove("open"); }

/* ================== 3) المتطلبات ================== */
let reqFilter = "all";
function renderReqFilters() {
  const cats = ["all", ...new Set(D.requirements.map(r => r.cat))];
  document.getElementById("req-filters").innerHTML = cats.map(c =>
    `<button class="f-chip ${c === reqFilter ? "on" : ""}" onclick="setReqFilter('${c}')">${c === "all" ? "الكل" : esc(c)}</button>`
  ).join("");
}
function setReqFilter(c) { reqFilter = c; renderReqFilters(); renderReqs(); }

function renderReqs() {
  const done = D.requirements.filter(r => S.reqs[r.id]).length;
  const pct = Math.round(done / D.requirements.length * 100);
  document.getElementById("req-pct").textContent = `${done} / ${D.requirements.length} (${pct}%)`;
  document.getElementById("req-bar").style.width = pct + "%";
  const items = D.requirements.filter(r => reqFilter === "all" || r.cat === reqFilter);
  document.getElementById("reqs-list").innerHTML = items.map(r => {
    const on = !!S.reqs[r.id];
    const steps = r.steps.map(st => `
      <li>${esc(st.text)}</li>
      ${st.code ? `<div class="code-box">${esc(st.code)}<button class="copy-btn" onclick="copyText(this.parentElement.firstChild.textContent)">نسخ</button></div>` : ""}`
    ).join("");
    return `
    <div class="req ${on ? "done" : ""}" id="req-${r.id}">
      <div class="req-head">
        <button class="req-check ${on ? "on" : ""}" onclick="toggleReq('${r.id}', event)">${on ? "✓" : ""}</button>
        <button class="req-title" onclick="document.getElementById('req-${r.id}').classList.toggle('open')" style="text-align:right">
          <span class="tag">${esc(r.cat)}</span> ${esc(r.title)}
        </button>
      </div>
      <div class="req-body">
        <div class="muted">${esc(r.why)}</div>
        <h3>خطوات التنفيذ خطوة بخطوة</h3>
        <ol class="step-list">${steps}</ol>
      </div>
    </div>`;
  }).join("");
}
function toggleReq(id, ev) {
  ev.stopPropagation();
  S.reqs[id] = !S.reqs[id]; save(); renderReqs();
  toast(S.reqs[id] ? "تم الإنجاز ✓" : "أُلغي التحديد");
}

/* ================== 4) الاستكشاف ================== */
function renderAsk() {
  const groups = {};
  D.questions.forEach(q => { (groups[q.group] = groups[q.group] || []).push(q); });
  let answered = 0;
  const html = Object.entries(groups).map(([g, qs]) => `
    <div class="q-group-title">${esc(g)}</div>
    ${qs.map(q => {
      const v = S.answers[q.id] || "";
      if (v.trim()) answered++;
      return `
      <div class="q-item">
        <div class="qt">${esc(q.text)}</div>
        ${q.hint ? `<div class="qh">💡 ${esc(q.hint)}</div>` : ""}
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
function renderIdeaFilters() {
  const cats = ["all", ...D.ideaCategories];
  document.getElementById("idea-filters").innerHTML = cats.map(c =>
    `<button class="f-chip ${c === ideaFilter ? "on" : ""}" onclick="setIdeaFilter('${c}')">${c === "all" ? "الكل" : esc(c)}</button>`
  ).join("");
}
function setIdeaFilter(c) { ideaFilter = c; renderIdeaFilters(); renderIdeas(); }

function renderIdeas() {
  const q = (document.getElementById("idea-search").value || "").trim().toLowerCase();
  const picked = D.ideas.filter(i => S.ideas[i.id]?.done).length;
  document.getElementById("ideas-picked").textContent = picked;
  const items = D.ideas.filter(i => {
    if (ideaFilter !== "all" && i.cat !== ideaFilter) return false;
    if (!q) return true;
    return (i.text + " " + (S.ideas[i.id]?.note || "")).toLowerCase().includes(q);
  });
  document.getElementById("ideas-shown").textContent = items.length;
  document.getElementById("ideas-list").innerHTML = items.map(i => {
    const st = S.ideas[i.id] || {};
    return `
    <div class="idea ${st.done ? "checked" : ""} ${st.open ? "note-open" : ""}" id="idea-${i.id}">
      <button class="ic-check" onclick="toggleIdea('${i.id}')">${st.done ? "✓" : ""}</button>
      <div class="ibody">
        <div class="itext">${esc(i.text)}</div>
        <div class="icat"><span class="tag">${esc(i.cat)}</span><span class="small">${i.id}</span></div>
        <button class="i-note-btn" onclick="toggleIdeaNote('${i.id}')">✏️ تعديل / ملاحظة</button>
        <textarea class="note i-note" placeholder="عدّل الاقتراح أو اكتب كيفية تطبيقه…" oninput="saveIdeaNote('${i.id}', this.value)">${esc(st.note || "")}</textarea>
      </div>
    </div>`;
  }).join("") || `<div class="card muted">لا نتائج.</div>`;
}
function toggleIdea(id) {
  S.ideas[id] = { ...(S.ideas[id] || {}), done: !(S.ideas[id]?.done) };
  save(); renderIdeas();
}
function toggleIdeaNote(id) {
  const st = S.ideas[id] = { ...(S.ideas[id] || {}), open: !(S.ideas[id]?.open) };
  save(); renderIdeas();
}
const saveIdeaNote = debounce((id, v) => {
  S.ideas[id] = { ...(S.ideas[id] || {}), note: v }; save();
}, 350);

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
  L.push("");
  L.push("## ثانياً: ملاحظاتي على الواجهات (مُلزمة للتنفيذ)");
  if (notesEntries.length) {
    notesEntries.forEach(([k, v]) => L.push(`- ${k}: ${v.trim()}`));
  } else {
    L.push("- (لا ملاحظات مسجلة)");
  }
  L.push("");
  L.push("## ثالثاً: سياقي الشخصي (من صفحة الاستكشاف)");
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
    L.push("طبّق التعديلات والميزات أعلاه على التطبيق بالكامل، وبالإضافة إلى ذلك حدّث موقع الخطة التفاعلي (project-plan-hub/) نفسه:");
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
  L.push("- سجّل تغييراتك في CHANGELOG.md بأسلوب المستودع، وحدّث handover_state.md.");
  L.push("- التزم بقواعد docs/dev/RULES.md (users موحّدة، لا حساسات في المستودع).");

  const out = L.join("\n");
  document.getElementById("master-out").value = out;
  document.getElementById("master-stats").textContent =
    `تم التوليد: ${out.length} حرفاً · ${pickedIdeas.length} فكرة مختارة · ${notesEntries.length} ملاحظة واجهات · ${answers.length} إجابة`;
  toast("تم توليد البرومت الشامل ✨");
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
    "2. حدّث/أضف نقاط API في server/public/api/* لتطابق عقد التطبيق (JSON request/response كما في core/net/Api.kt).",
    "3. حدّث البوابة /api/v1/* بنفس العقد إن كانت لوحة الأم تستعمل X-App-Token.",
    "4. حدّث panel_integration_test.py وpanel_security_test.py وpanel_browser_test.cjs لتشمل التغييرات الجديدة.",
    "5. شغّل build_panel_data.py وbuild_mother_panel_zip.py بعد أي تغيير في config/ — والتزم بالتوليد الحرفي (ZIP_STORED).",
    "6. لا تكسر التوافق مع النسخة القديمة من التطبيق قبل إصدار مطابق.",
  ].join("\n");

  const panelPrompt = [
    "# برومت تحديث لوحة التحكم الأم — الجزء 2: واجهة اللوحة والإدارة",
    "",
    "حدّث لوحة التحكم (server/public/panel/) لتعكس تغييرات تطبيق الجوال التالية:",
    "",
    ...(changed.length ? changed.map(m => `- ${m.name}: ${m.desc}`) : ["- (لم تُحدد عناصر بعد)"]),
    ...(extra ? ["", "## تفاصيل إضافية:", extra] : []),
    "",
    "## المطلوب:",
    "1. أضف/حدّث الأعمدة والجداول في تبويبات اللوحة الـ18 (PanelUsers/Devices/Releases/...): أي حقل جديد في التطبيق يجب أن يظهر للإدارة.",
    "2. حافظ على: RTL، فئات الألوان الحالية، البحث في الجداول، عزل YD_PANEL_PREVIEW، وإغلاق اللوحة عند غياب admin_token.",
    "3. حدّث server/public/panel/data/* عبر الأدوات المولّدة (لا تعدّل الملفات المولّدة يدوياً — releases.json مصدره config/releases.json).",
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

/* ================== التشغيل ================== */
function renderAll() {
  renderEval();
  renderScreenFilters(); renderScreens();
  renderReqFilters(); renderReqs();
  renderAsk();
  renderIdeaFilters(); renderIdeas();
  renderToggle();
  renderAdmin();
  const ta = document.getElementById("admin-notes");
  ta.value = S.adminNotes || "";
}
document.getElementById("meta-line").textContent =
  `${D.meta.app} · ${D.meta.version} · ${D.meta.builtFrom}`;
renderAll();
