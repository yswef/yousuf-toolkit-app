const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
// التشغيل: npm install jsdom --no-save ثم: node 05-websites-and-documentation/project-plan-hub/tools/test_wild_page.cjs
const dir = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://plan.local/' });
const { window } = dom;
window.scrollTo = () => {}; // jsdom has no layout engine; UI scroll is outside this test.
window.Element.prototype.scrollIntoView = () => {};
window.prompt = () => 'test evidence: verified in this test run';
window.eval(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'));
window.eval(fs.readFileSync(path.join(dir, 'app.js'), 'utf8').replace('"use strict";', '')); // jsdom: declarations must become window properties for inline onclick
const doc = window.document;
const click = sel => doc.querySelector(sel).dispatchEvent(new window.Event('click', { bubbles: true }));
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };

(async () => {
  // 0) معاينات حركات التمارين مولّدة ومتصلة بخريطة الشاشات.
  const screenByName = Object.fromEntries(window.YD_DATA.screens.map(screen => [screen.name, screen]));
  check('workout screen links to the plan-sheet preview', screenByName.WorkoutsScreen.html.includes("data-goto='WorkoutPlanSheet'") && screenByName.WorkoutsScreen.html.includes("data-goto='ExerciseLibraryScreen'"));
  check('plan-sheet preview includes the movement and playback control', screenByName.WorkoutPlanSheet.html.includes('حركة التمرين') && screenByName.WorkoutPlanSheet.html.includes('إيقاف مؤقت') && screenByName.WorkoutPlanSheet.html.includes('الوضعية 1 من 2'));
  check('plan-sheet preview includes all 7 plan exercises', (screenByName.WorkoutPlanSheet.html.match(/class='exercise-row/g) || []).length === 7);
  check('library preview documents the offline halo fallback', screenByName.ExerciseLibraryScreen.html.includes('Kettlebell Halo') && screenByName.ExerciseLibraryScreen.html.includes('الرسم المتجهي يعمل دون إنترنت'));
  const moneyScreen = screenByName.MoneyScreen;
  const popupByName = Object.fromEntries(window.YD_DATA.popups.map(popup => [popup.name, popup]));
  check('MoneyScreen preview routes overflow tools through the menu and MoneyToolsHost dialogs, not MoneyProScreen', !!moneyScreen && !screenByName.MoneyProScreen && !moneyScreen.html.includes('MoneyProScreen') && moneyScreen.html.includes('data-goto="MoneyToolsMenuDialog"') && moneyScreen.html.includes('MoneyToolsHost') && moneyScreen.elements.some(element => element.name === 'MoneyToolsMenuButton' && element.goto === 'MoneyToolsMenuDialog') && !!popupByName.MoneyToolsMenuDialog && !!popupByName.MoneyToolDialog && !!popupByName.MoneySettingsDialog);
  check('MoneyTools menu preserves all nine current tools and money settings', ['المشتريات المرغوبة','المصروفات المتكررة','أهداف الادخار','مصارفة العملة','التحويل بين المحافظ','الميزانية','أسعار المنتجات','خطط الوجبات','محوّل الوحدات','إعدادات نطاق الأرصدة'].every(tool => popupByName.MoneyToolsMenuDialog?.role.includes(tool)));
  check('generated plan data reflects 95 mapped screens', window.YD_DATA.meta.builtFrom.includes('95 شاشة') && window.YD_DATA.screens.length === 95);
  check('GitHub Pages root uses the deployed sibling store path', doc.querySelector('[data-store-link]')?.getAttribute('href') === 'ui-store/index.html' && window.projectPlanStoreHref('/') === 'ui-store/index.html');
  check('repository preview keeps the sibling store path from project-plan-hub', window.projectPlanStoreHref('/workspace/project-plan-hub/index.html') === '../ui-store/index.html');
  const topActions = [...doc.querySelectorAll('.top-actions button')];
  const importIndex = topActions.findIndex(button => button.textContent.includes('استيراد'));
  const promptIndex = topActions.findIndex(button => button.getAttribute('onclick') === 'copyReauditPrompt()');
  check('strict audit copy button is adjacent to JSON import/export controls', importIndex >= 0 && promptIndex === importIndex + 1);
  check('strict audit copy is also available beside image ZIP extraction', doc.querySelector('#page-shots [onclick="exportSiteZip()"]')?.nextElementSibling?.getAttribute('onclick') === 'copyReauditPrompt()');
  const strictPrompt = window.buildReauditPrompt();
  check('strict audit prompt requires file-by-file review, product critique, 30 ideas, and reference checks', strictPrompt.includes('ملفاً ملفاً وميزةً ميزةً') && strictPrompt.includes('انتقد فكرة المنتج نفسها') && strictPrompt.includes('30 اقتراح') && strictPrompt.includes('مرجع إيموجي المذكرات'));
  check('strict audit prompt includes website updates and no-release/no-publish boundaries', strictPrompt.includes('تحديث موقع الخطة بعد التحقق') && strictPrompt.includes('لا تنشئ إصداراً أو tag أو PR'));

  // 1) القائمة تطابق بيانات الأفكار المستقبلية + النطاقات موثقة
  const wildById = Object.fromEntries(window.YD_DATA.wildIdeas.map(idea => [idea.id, idea]));
  check('wild list count matches generated ideas', doc.querySelectorAll('#wild-list .idea').length === window.YD_DATA.wildIdeas.length);
  check('future ideas include iPhone, desktop OSes, converter, games, automation and device specs', ['W04','W05','W06','W07','W08','W09','W10','W11'].every(id => !!wildById[id]));
  check('separate iPhone and desktop projects are not marked in-app', ['W04','W05','W06','W07'].every(id => wildById[id].scope === 'separate_app'));
  check('reference-dependent device-spec app keeps its host and merge scope undecided', wildById.W11.scope === 'scope_pending');
  check('wild nav button exists', !!doc.querySelector('#nav button[data-page="wild"]'));

  // 1b) متطلبات مفتوحة فقط، وبكل عنصر فائدة ومصطلحات وطريقة تحقق
  check('completed requirements are absent and partially complete R33 remains open', !['R08','R20','R27','R37','R39'].some(id => doc.getElementById(`req-${id}`)) && !!doc.getElementById('req-R33'));
  check('all active requirements have verification guidance (36)', window.YD_DATA.requirements.length === 36 && window.YD_DATA.requirements.every(r => r.why && r.benefit && r.terms?.length && r.steps?.length && r.verify));
  const r33 = window.YD_DATA.requirements.find(r => r.id === 'R33');
  check('R33 keeps the existing monthly PDF and meal-cost storage as facts while limiting acceptance to budget rollover and warnings', !!r33 && r33.why.includes('MonthlyReport.kt') && r33.why.includes('ExtraRecord') && r33.why.includes('ledger') && r33.why.includes('خارج نطاق R33') && r33.steps.every(s => !s.text.includes('ledger') && !s.text.includes('الوجبة')) && !r33.verify.includes('الوجبة'));
  check('R40 remains open until Android verification', !!doc.getElementById('req-R40') && window.YD_DATA.requirements.some(r => r.id === 'R40' && r.dependency));
  check('Noor diacritized scripts remain available outside the active requirements list', window.YD_DATA.audioLibrary.noorPhrases.length === 7 && doc.getElementById('audio-library').textContent.includes('مَرْحَباً!'));

  // 1c) التنبيه الأحمر يظهر، ويغلق فقط مع تسجيل الدليل
  const warningButton = doc.getElementById('warning-alert');
  const initialWarningCount = window.YD_DATA.reviewAlerts.filter(a => a.severity === 'warning').length;
  check('red warning indicator is visible for open review alerts', warningButton.hidden === false && Number(doc.getElementById('warning-count').textContent) === initialWarningCount);
  check('confirmed budget rollover gap is surfaced with code evidence', window.YD_DATA.reviewAlerts.some(a => a.id === 'review-budget-rollover' && a.source.includes('Store.kt') && a.message.includes('R33')));
  window.closeReviewAlert('review-version-drift');
  check('closing a static alert records evidence and updates count', Number(doc.getElementById('warning-count').textContent) === initialWarningCount - 1 && doc.getElementById('warnings-list').textContent.includes('test evidence: verified in this test run'));
  window.reopenReviewAlert('review-version-drift');
  check('reopened static alert returns to the red count', Number(doc.getElementById('warning-count').textContent) === initialWarningCount);

  // 2) فتح أول فكرة → طاولة العمل
  click('#wild-list .idea .big-btn');
  check('detail view open', doc.getElementById('wild-detail-view').style.display === 'block');
  const promptVal = doc.getElementById('wild-d-prompt').value;
  check('initial prompt: app + feature + 100+ ask', promptVal.includes('Y- Dimensions') && promptVal.includes('مراقب استهلاك باقات الراوتر') && promptVal.includes('فوق 100 اقتراح'));
  check('suggestion groups rendered', doc.querySelectorAll('#wild-sug-groups .card').length >= 6);
  check('suggestions == 101 (W01)', doc.querySelectorAll('#wild-sug-groups .idea').length === 101);
  check('questions rendered (12)', doc.querySelectorAll('#wild-questions .card').length === 12);

  // 3) اختيار اقتراحين
  doc.querySelectorAll('#wild-sug-groups .ic-check')[0].dispatchEvent(new window.Event('click', { bubbles: true }));
  doc.querySelectorAll('#wild-sug-groups .ic-check')[5].dispatchEvent(new window.Event('click', { bubbles: true }));
  check('picked counter = 2', doc.getElementById('wild-picked').textContent === '2');

  // 4) الإجابة على سؤال (input event + debounce 350ms)
  const ta = doc.getElementById('wild-questions').querySelectorAll('textarea')[0];
  ta.value = 'الراوتر يدعم SNMP';
  ta.dispatchEvent(new window.Event('input', { bubbles: true }));
  await new Promise(r => setTimeout(r, 500));

  // 5) توليد برومبت الإضافة
  click('.card .big-btn[onclick="generateWildPrompt()"]');
  const out = doc.getElementById('wild-out').value;
  check('generated prompt: feature + picked specs', out.includes('مراقب استهلاك باقات الراوتر') && out.includes('[جمع البيانات ودقة القياس]'));
  check('generated prompt: answer included', out.includes('الراوتر يدعم SNMP'));
  check('generated prompt: requested scope is explicit', out.includes('قرار النطاق الملزم') && out.includes('ميزة داخل Y-Dimensions فقط'));

  // النطاق يمنع دمج التطبيقات المستقبلية أو تقليد مرجع غير موجود
  window.openWildIdea('W04');
  window.generateWildPrompt();
  const desktopPrompt = doc.getElementById('wild-out').value;
  check('separate iPhone prompt forbids implicit integration', desktopPrompt.includes('مشروع مستقل عن Y-Dimensions') && desktopPrompt.includes('ليست موافقة على الدمج'));
  window.openWildIdea('W11');
  window.generateWildPrompt();
  const deviceSpecPrompt = doc.getElementById('wild-out').value;
  check('device-spec prompt pauses until reference and scope are confirmed', deviceSpecPrompt.includes('لا تنفذ ولا تدمج قبل حسمها') && deviceSpecPrompt.includes('مكان الاستضافة غير محسوم'));

  // 6) الرجوع + إضافة فكرة مخصصة
  click('#wild-detail-view .ghost-btn');
  check('back to list', doc.getElementById('wild-list-view').style.display === 'block');
  doc.getElementById('wild-new-name').value = 'فكرة اختبارية للنسيان';
  doc.getElementById('wild-new-field').value = 'اختبار';
  doc.getElementById('wild-new-desc').value = 'وصف تجريبي';
  click('.big-btn[onclick="addWildIdea()"]');
  check('custom idea added after all generated ideas', doc.querySelectorAll('#wild-list .idea').length === window.YD_DATA.wildIdeas.length + 1);
  check('custom idea has delete button', [...doc.querySelectorAll('#wild-list .chip-btn')].some(b => b.textContent.includes('حذف')));

  // 7) فتح الفكرة المخصصة → برومبت مبدئي مولّد
  const cards = doc.querySelectorAll('#wild-list .idea');
  const last = cards[cards.length - 1];
  last.querySelector('.big-btn').dispatchEvent(new window.Event('click', { bubbles: true }));
  const cp = doc.getElementById('wild-d-prompt').value;
  check('custom idea prompt composed', cp.includes('فكرة اختبارية للنسيان') && cp.includes('Y- Dimensions'));

  console.log(`WILD PAGE: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
