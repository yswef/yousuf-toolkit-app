// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const nodePath = require('node:path');
const { spawnSync } = require('node:child_process');
const { chromium } = require('playwright-core');

const panelUrl = process.env.PANEL_URL || 'http://127.0.0.1:8080/';
const php = process.env.PHP_BIN || 'php';
const executablePath = process.env.CHROME_BIN || undefined;

async function main() {
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote'] });
  const errors = [];
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  desktop.on('pageerror', e => errors.push(e.message));
  await desktop.goto(panelUrl, { waitUntil: 'networkidle' });
  assert.match(await desktop.locator('main').innerText(), /معاينة معزولة/);
  await desktop.locator('#nav-search').fill('التشخيص');
  assert.equal(await desktop.locator('.nav-group a:visible').count(), 1);
  await desktop.locator('#nav-search').fill('');
  await desktop.locator('a[href="?p=books"]').click();
  // Derive the expected count from the shipped catalog so adding a book only
  // requires regenerating the panel data, never editing this assertion.
  const catalog = JSON.parse(
    fs.readFileSync(nodePath.join(__dirname, '..', 'public', 'panel', 'data', 'books.json'), 'utf8')
  );
  assert.equal(await desktop.locator('.book').count(), catalog.count);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  mobile.on('pageerror', e => errors.push(e.message));
  const views = ['home', 'apps', 'books', 'tools', 'users', 'licenses', 'opinions', 'commands', 'fields', 'api', 'requirements', 'content', 'devices', 'releases', 'developers', 'devtests', 'diagnostics', 'learning', 'courses', 'prices', 'app_settings'];
  for (const view of views) {
    const response = await mobile.goto(`${panelUrl}?p=${view}`, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, `view ${view}`);
    const dimensions = await mobile.evaluate(() => ({
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      offenders: [...document.querySelectorAll('body *')].map(element => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName,
          className: element.getAttribute('class') || '',
          left: rect.left,
          right: rect.right,
          width: rect.width,
          scrollWidth: element.scrollWidth,
          text: (element.textContent || '').trim().slice(0, 120),
        };
      }).filter(item => item.right > innerWidth + 1 || item.left < -1 || item.scrollWidth > item.width + 1).slice(0, 12),
    }));
    assert.equal(
      dimensions.scrollWidth <= dimensions.viewport,
      true,
      `horizontal overflow in ${view}: ${JSON.stringify(dimensions)}`,
    );
  }
  await mobile.locator('.nav-disclosure summary').click();
  await mobile.locator('#nav-search').fill('الإصدارات');
  await mobile.locator('a[href="?p=releases"]').click();
  assert.match(await mobile.locator('main h1').innerText(), /الإصدارات/);

  await desktop.goto(`${panelUrl}?p=devtests`, { waitUntil: 'networkidle' });
  const search = desktop.locator('.table-search').first();
  assert.equal(await search.count(), 1);
  const searchedTable = search.locator('xpath=following-sibling::div[contains(@class, "scroll")][1]');
  await search.fill('no-such-test-yd');
  assert.equal(await searchedTable.locator('tbody tr:visible').count(), 0);
  await search.fill('');
  assert.ok(await searchedTable.locator('tbody tr:visible').count() > 0);
  const path = '02-application-control-panel/Y-Dimensions/public/panel/data/devmode_tests.json';
  const before = fs.readFileSync(path, 'utf8');
  const csrf = await desktop.locator('input[name=csrf]').first().getAttribute('value');
  const result = await desktop.evaluate(async token => {
    const body = new URLSearchParams({ csrf: token, dev_action: 'test_toggle', test_index: '0' });
    const response = await fetch('?p=devtests', { method: 'POST', body });
    return response.text();
  }, csrf);
  assert.match(result, /المعاينة للقراءة فقط/);
  assert.equal(fs.readFileSync(path, 'utf8'), before);

  let template = fs.readFileSync('05-websites-and-documentation/docs/learn/course-template.html', 'utf8');
  template = template.replace('{{PLAN_JSON}}', JSON.stringify({ title: 'Test', lessons: [{ title: 'Lesson One', minutes: 15 }] }));
  template = template.replace('</head>', "<script>window.addEventListener('load',function(){try{parent.document.title='hacked'}catch(e){};fetch('/leak').catch(function(){});});</script></head>");
  const phpCode = 'require "02-application-control-panel/Y-Dimensions/src/learning_store.php"; echo learning_sandbox_page(stream_get_contents(STDIN));';
  const wrap = html => {
    const generated = spawnSync(php, ['-r', phpCode], { input: html, encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
    assert.equal(generated.status, 0, generated.stderr);
    return generated.stdout;
  };
  let html = wrap(template);
  const leaks = [];
  const server = http.createServer((request, response) => {
    if (request.url.startsWith('/leak')) { leaks.push(`same origin ${request.url}`); response.end('unexpected'); return; }
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(html);
  });
  const external = http.createServer((request, response) => {
    leaks.push(`external ${request.url}`);
    response.end('unexpected');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  await new Promise(resolve => external.listen(0, '127.0.0.1', resolve));
  const host = `http://127.0.0.1:${server.address().port}`;
  const outside = `http://127.0.0.1:${external.address().port}/leak`;
  try {
    const lesson = await browser.newPage();
    lesson.on('pageerror', e => errors.push(e.message));
    await lesson.goto(host, { waitUntil: 'networkidle' });
    const frame = lesson.frameLocator('iframe');
    assert.equal(await frame.locator('#lesson-list article').count(), 1);
    await frame.locator('#lesson-list button').click();
    assert.match(await frame.locator('#lesson-list article').getAttribute('class'), /done/);
    assert.notEqual(await lesson.title(), 'hacked');
    assert.deepEqual(leaks, []);
    await lesson.close();

    const attacks = {
      image: `new Image().src='${outside}?image'`,
      fetch: `fetch('${outside}?fetch').catch(()=>{})`,
      sameOriginNavigation: `location.href='${host}/leak?same-origin'`,
      externalNavigation: `location.href='${outside}?navigate'`,
      iframe: `let f=document.createElement('iframe');f.src='${outside}?frame';document.body.appendChild(f)`,
      form: `let f=document.createElement('form');f.method='POST';f.action='${outside}?form';document.body.appendChild(f);f.submit()`,
      popup: `try{open('${outside}?popup')}catch(e){}`,
      top: `try{top.location='${outside}?top'}catch(e){}`,
      link: `let a=document.createElement('a');a.id='attack-link';a.href='${outside}?link';a.textContent='click';document.body.appendChild(a)`,
    };
    for (const [name, script] of Object.entries(attacks)) {
      html = wrap(`<!doctype html><html><head></head><body><script>${script}</script></body></html>`);
      const page = await browser.newPage();
      await page.goto(host, { waitUntil: 'load' });
      if (name === 'link') await page.frameLocator('iframe').locator('#attack-link').click();
      await page.waitForTimeout(300);
      assert.deepEqual(leaks, [], `learning sandbox leaked via ${name}`);
      await page.close();
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
    await new Promise(resolve => external.close(resolve));
    await browser.close();
  }
  assert.deepEqual(errors, []);
  console.log('Panel browser checks passed: responsive navigation, search, read-only preview and interactive learning isolation.');
}

main().catch(error => { console.error(error); process.exit(1); });
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
