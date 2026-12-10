const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
// التشغيل: npm install jsdom --no-save ثم: node project-plan-hub/tools/test_wild_page.cjs
const dir = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://plan.local/' });
const { window } = dom;
window.eval(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'));
window.eval(fs.readFileSync(path.join(dir, 'app.js'), 'utf8').replace('"use strict";', '')); // jsdom: declarations must become window properties for inline onclick
const doc = window.document;
const click = sel => doc.querySelector(sel).dispatchEvent(new window.Event('click', { bubbles: true }));
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };

(async () => {
  // 1) القائمة تعرض الأفكار الثلاث + زر التنقل
  check('wild list shows 3 ideas', doc.querySelectorAll('#wild-list .idea').length === 3);
  check('wild nav button exists', !!doc.querySelector('#nav button[data-page="wild"]'));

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
  check('generated prompt: feature-only request', out.includes('إضافة الميزة التالية فقط'));

  // 6) الرجوع + إضافة فكرة مخصصة
  click('#wild-detail-view .ghost-btn');
  check('back to list', doc.getElementById('wild-list-view').style.display === 'block');
  doc.getElementById('wild-new-name').value = 'فكرة اختبارية للنسيان';
  doc.getElementById('wild-new-field').value = 'اختبار';
  doc.getElementById('wild-new-desc').value = 'وصف تجريبي';
  click('.big-btn[onclick="addWildIdea()"]');
  check('custom idea added (4 total)', doc.querySelectorAll('#wild-list .idea').length === 4);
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
