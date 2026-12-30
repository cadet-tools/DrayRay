// Pārbauda izvietoto paneli: bez frāzes neko nerāda; ar frāzi atveras visas sadaļas datorā un telefonā; ja glabātuve
// ir pieslēgta, izdara pilnu saglabāšanas un nolasīšanas ciklu ar testa datiem (versija 0.0.0, ne īstajām).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const site = process.argv[2];
const must = (ok, what) => { if (!ok) throw new Error(what); };
// Pilns cikls caur īsto saskarni un īsto serveri. Testa versiju 0.0.0 pievieno tikai pārlūkā; īstos rezultātus neaiztiek.
async function cycle(browser, page) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../progress/data.json'), 'utf8'));
  data.updated = '2999-01-01T00:00:00Z';
  data.approvals.unshift({ id: 'A0', ver: '0.0.0', deployed: '', items: [], fixes: '', retests: '', how: 'Automātiskā pārbaude', decision: '', bugs: [], links: [], table: '', checks: [{ id: 'AP-00', t: 'Paneļa automātiskā pārbaude', result: 'none', note: '' }] });
  data.releases.unshift({ v: '0.0.0', date: '2999-01-01', summary: 'Testa dati', agent: 'CI', checks: '', env: '', approbation: 'Nav pārbaudīts', published: false });
  await page.context().route((url) => url.pathname.endsWith('/data.json'), (route) => route.fulfill({ json: data }));
  const pass = (text) => console.log('  izturēts: ' + text);
  const form = page.locator('form[data-key="0.0.0|AP-00"]'), card = page.locator('#approve .card').filter({ has: page.locator('form[data-key="0.0.0|AP-00"]') });
  const said = (start) => page.waitForFunction((t) => document.querySelector('form[data-key="0.0.0|AP-00"] .said').textContent.startsWith(t), start, { timeout: 60000 });
  const open = async (view) => { await page.goto(site + '/#' + view); await page.reload(); };
  const done = (label) => page.waitForFunction((t) => document.querySelector('#approve .card .done')?.textContent === t, label, { timeout: 60000 });

  await open('aprobacija');
  await form.waitFor({ timeout: 60000 });
  // Piezīmes no sarunas: sadaļa redzama, punkts atveras ar veidlapu (neko nesaglabā).
  const note = page.locator('#approve details[data-fold^="PZ-"]').first();
  await note.locator('summary').click();
  await note.locator('form select').waitFor({ timeout: 60000 });
  await note.locator('summary').click();
  pass('piezīmes no sarunas redzamas un atzīmējamas');
  if (await card.locator('.done').textContent() === 'Atsākt aprobāciju') { await card.locator('.done').click(); await done('Aprobācija pabeigta'); }
  const comment = 'Testa komentārs ' + new Date().toISOString();
  const png = Buffer.from((await page.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 40, height: 30 }); const x = c.getContext('2d'); x.fillStyle = '#e10600'; x.fillRect(0, 0, 40, 30); return c.toDataURL(); })).split(',')[1], 'base64');
  await form.locator('select').selectOption('fail');
  await form.locator('textarea').fill(comment);
  await form.locator('input[type=file]').setInputFiles({ name: 'ekranuznemums.png', mimeType: 'image/png', buffer: png });
  await form.locator('img[alt="Vēl nesaglabāts attēls"]').waitFor();
  // Kļūdas atzīmēšana: uzvelk bultiņu, un attēls mainās.
  const image = form.locator('img[alt="Vēl nesaglabāts attēls"]');
  const before = await image.getAttribute('src');
  await form.locator('button[data-mark]').click();
  const canvas = page.locator('#zimet canvas');
  await canvas.waitFor();
  const at = await canvas.boundingBox();
  await page.mouse.move(at.x + at.width * 0.2, at.y + at.height * 0.2); await page.mouse.down();
  await page.mouse.move(at.x + at.width * 0.8, at.y + at.height * 0.7); await page.mouse.up();
  await page.click('#zimet [data-do=save]');
  await page.waitForFunction((old) => { const i = document.querySelector('form[data-key="0.0.0|AP-00"] img[alt="Vēl nesaglabāts attēls"]'); return !document.querySelector('#zimet') && i && i.getAttribute('src') !== old; }, before);
  pass('uz attēla var atzīmēt kļūdu');
  await card.locator('.done').click();
  must((await card.locator('.done + .said').textContent()).includes('Vispirms saglabā'), 'pabeidz ar nesaglabātām izmaiņām');
  pass('ar nesaglabātām izmaiņām aprobāciju pabeigt nevar');
  await form.locator('button:not([type])').click();
  await said('Saglabāts');
  pass('rezultāts, komentārs un attēls saglabāts');

  await open('aprobacija');
  await form.waitFor({ timeout: 60000 });
  must(await form.locator('textarea').inputValue() === comment && await form.locator('select').inputValue() === 'fail', 'pēc pārlādes dati atšķiras');
  const href = await form.locator('.shots a').last().getAttribute('href');
  const opened = await page.context().request.get(new URL(href, site + '/x/').href);
  must(opened.ok() && opened.headers()['content-type'] === 'image/jpeg' && (await opened.body()).length > 100, 'attēls neatveras');
  pass('pēc pārlādes dati un ekrānuzņēmums atveras');

  await card.locator('.decision').selectOption('fix');
  await card.locator('.done').click(); await done('Atsākt aprobāciju');
  await open('parbaudes');
  await page.waitForFunction(() => { const t = document.querySelector('#tests .card')?.textContent || ''; return t.includes('nedarbojas: 1') && t.includes('pabeigtu'); }, null, { timeout: 60000 });
  await open('versijas');
  await page.waitForFunction(() => (document.querySelector('#releases .card')?.textContent || '').includes('nedarbojas: 1'), null, { timeout: 60000 });
  pass('pabeigta aprobācija un rezultāts redzams pārbaužu un versiju kopsavilkumā');
  await open('aprobacija');
  await done('Atsākt aprobāciju');
  await card.locator('.done').click(); await done('Aprobācija pabeigta');
  pass('aprobāciju var atsākt');

  // Aizsardzība: bez frāzes, no citas vietnes un no novecojuša stāvokļa neko nevar.
  const body = { ver: '0.0.0', check: { id: 'AP-00', base: '', result: 'ok', comment: 'novecojis' } };
  for (const url of ['/aprobacija/dati?ver=0.0.0', '/' + href.replace('../', '')]) must((await fetch(site + url)).status === 401, 'bez frāzes atveras ' + url);
  must((await fetch(site + '/aprobacija/dati', { method: 'POST', headers: { 'content-type': 'application/json', origin: site }, body: JSON.stringify(body) })).status === 401, 'bez frāzes var rakstīt');
  const post = (origin) => page.context().request.post(site + '/aprobacija/dati', { headers: { origin }, data: body });
  must((await post('https://example.com')).status() === 403, 'var rakstīt no citas vietnes');
  must((await post(site)).status() === 409, 'novecojis stāvoklis pārraksta jaunāku');
  const kept = (await (await page.context().request.get(site + '/aprobacija/dati?ver=0.0.0')).json()).checks['AP-00'];
  must(kept.comment === comment && kept.result === 'fail', 'aizsardzības pārbaudes mainīja datus');
  pass('bez frāzes 401, no citas vietnes 403, novecojis ieraksts 409, dati nemainīti');
}

(async () => {
  const closed = await fetch(site + '/data.json');
  must(closed.status === 401, 'bez frāzes jābūt 401, ir ' + closed.status);
  must((await fetch(site + '/aprobacija/dati?ver=0.0.0')).status === 401, 'aprobācija atvērta bez frāzes');
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(site + '/');
  await page.fill('input', process.env.TEST_PHRASE.trim());
  await page.keyboard.press('Enter');
  await page.waitForSelector('#home a.go', { timeout: 30000 });
  must(await page.locator('#home a.go').count() === 8, 'sākuma ekrānā nav astoņu pogu');
  await page.waitForFunction(() => document.querySelector('#home .build').textContent.includes('būve'), null, { timeout: 30000 }).catch(() => must(false, 'nav redzama paneļa versija'));
  console.log(await page.locator('#home .build').textContent());
  for (const size of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    for (const view of ['progress', 'darbi', 'aprobacija', 'defekti', 'versijas', 'lemumi', 'parbaudes', 'atjaunosana']) {
      await page.click(`a.go[href="#${view}"]`);
      await page.waitForSelector('#app:visible details.sec:visible');
      must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${view} ${size.width}: lapa platāka par ekrānu`);
      await page.click('#back');
      await page.waitForSelector('#home:visible');
    }
  }
  // Skats: tēma, lielākais teksts, kontrasts un atstarpes darbojas, saglabājas un lapa neiziet ārpus ekrāna.
  await page.click('#skats > summary');
  for (const [name, value] of [['theme', 'light'], ['size', '150'], ['contrast', 'high'], ['space', 'wide']]) await page.selectOption(`#skats select[name=${name}]`, value);
  await page.reload();
  await page.waitForSelector('#home a.go');
  must(await page.evaluate(() => { const r = document.documentElement; return r.dataset.theme === 'light' && r.style.fontSize === '150%' && r.dataset.contrast === 'high' && r.dataset.space === 'wide'; }), 'skata iestatījumi nesaglabājas');
  for (const width of [390, 320, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    for (const view of ['', 'progress', 'darbi', 'aprobacija', 'defekti', 'versijas', 'lemumi', 'parbaudes', 'atjaunosana']) {
      await page.goto(site + '/#' + view);
      await page.waitForTimeout(500);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      must(over <= 1, `${view || 'sākums'} ${width} ar lielu tekstu: platāka par ${over} px`);
    }
  }
  await page.goto(site + '/');
  await page.click('#skats > summary');
  await page.click('#skats button');
  await page.selectOption('#skats select[name=theme]', 'system');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');

  const storage = await page.evaluate(async () => (await fetch('aprobacija/dati?ver=0.0.0', { cache: 'no-store' })).status);
  must(storage === 200 || (storage === 503 && !process.env.APROBACIJA_TOKEN), 'aprobācijas glabātuve atbild ' + storage);
  // Rakstīt drīkst tikai īpašnieks: bez viņa frāzes serverim jāatsaka.
  const state = await page.evaluate(async () => (await fetch('aprobacija/es', { cache: 'no-store' })).json().catch(() => ({})));
  const phrase = (process.env.OWNER_PHRASE || '').trim();
  if (storage === 200) {
    const guest = await page.context().request.post(site + '/aprobacija/dati', { headers: { origin: site }, data: { ver: '0.0.0', check: { id: 'AP-00', base: '', result: 'ok', comment: '' } } });
    must(guest.status() === 403, 'ar testa frāzi vien var rakstīt: ' + guest.status());
    if (state.ready && phrase) {
      const entered = await page.context().request.post(site + '/aprobacija/ieeja', { headers: { origin: site }, data: { phrase } });
      must(entered.status() === 204, 'īpašnieka ieeja atbild ' + entered.status());
      await cycle(browser, page);
    }
  }
  must(!errors.length, errors.join('; '));
  await browser.close();
  console.log('Panelis pārbaudīts: ' + site);
  console.log(storage === 200 && !(state.ready && phrase) ? 'Aprobācijas saglabāšana NAV pieslēgta: trūkst GitHub secret APROBACIJA_PHRASE (vismaz 12 zīmes, atšķirīga no testa frāzes).' : storage === 200 ? 'Aprobācijas glabātuve: pilns cikls ar testa versiju 0.0.0 izturēts.' : 'Aprobācijas glabātuve NAV pieslēgta: trūkst GitHub secret APROBACIJA_GITHUB_TOKEN.');
})().catch((e) => { console.error(e.message); process.exit(1); });
