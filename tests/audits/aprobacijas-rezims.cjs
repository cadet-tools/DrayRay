// Aprobācijas režīms testa vides būvē (P16–P25): īstā programma, īstais serveris, imitēts GitHub un imitēta kamera.
// node aprobacijas-rezims.cjs <ports> [gaita|bezsaiste|kludas|skati|publiska|logi|komentari]
const { chromium } = require('playwright-core');
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { ctx, launch, start } = require('./lib.cjs');
const root = path.join(__dirname, '../..'), names = ['gaita', 'bezsaiste', 'kludas', 'skati', 'publiska', 'logi', 'komentari'];
const only = process.argv[3] ? process.argv[3].split(',') : names, port = Number(process.argv[2] || 8111) + 400 + names.indexOf(only[0]);
const site = `http://127.0.0.1:${port}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-'));
let fails = 0;
const ok = (c, what) => { console.log(`${c ? 'OK  ' : 'KĻŪDA'} rezims | ${what}`); if (!c) fails++; };
const mock = async (body) => (await fetch(`${site}/_imit`, { method: 'POST', body: JSON.stringify(body || {}) })).json();
// Pārbaudāmā versija ir tā, kas programmā; citādi tests kristu pie katras jaunas versijas.
const VER = require('fs').readFileSync(require('path').join(__dirname, '../../app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
const NEXT = VER.replace(/^(\d+)\.(\d+)\..*/, (_, a, b) => `${a}.${Number(b) + 1}.0`);
const doc = async (v = VER) => (await mock()).files[`aprobacija/${v}.json`];
const bugs = async () => Object.values((await mock()).files['aprobacija/defekti.json']?.bugs || {});
const until = async (f, what, ms = 15000) => { const end = Date.now() + ms; for (;;) { const r = await f(); if (r) return r; if (Date.now() > end) { ok(false, `nesagaidīju: ${what}`); return null; } await new Promise((r2) => setTimeout(r2, 150)); } };

async function page(browser, view = { width: 1366, height: 768 }, extra = {}) {
  const c = await ctx(browser, view, extra), p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.bad = []; p.on('pageerror', (e) => p.bad.push(e.message));
  await p.goto(`${site}/`);
  await p.fill('input', 'parbaudes-testa-fraze'); await p.keyboard.press('Enter');
  // Telefonā programma vidi izvēlas pati; citur pirmajā reizē jautā „Kas trenējas?”.
  const role = p.locator('#setup [data-role=solo]'), sw = p.locator('.appbar .ap-sw');
  await p.locator('#setup [data-role=solo]:visible, .appbar .ap-sw:visible').first().waitFor();
  if (await role.isVisible()) await role.click();
  await sw.waitFor();
  return p;
}
// Slēdzis programmas logā atver paneli otrā logā. Panelim `app` ir programmas logs.
async function panel(a) {
  const [p] = await Promise.all([a.context().waitForEvent('page'), a.locator('.ap-sw:visible').first().click()]);
  p.setDefaultTimeout(20000); p.app = a; p.bad = a.bad; p.on('pageerror', (e) => p.bad.push(`panelis: ${e.message}`));
  return p;
}
async function enter(a) {
  const p = await panel(a);
  await p.fill('[name=phrase]', 'parbaudes-ipasnieka-fraze'); await p.keyboard.press('Enter');
  await p.waitForSelector('.ap-acts');
  return p;
}
const on = (a, v) => a.waitForFunction((x) => [...document.querySelectorAll('.ap-sw')].every((e) => e.getAttribute('aria-checked') === x), String(v));
const rate = (p, r) => p.click(`[data-act=rate][data-r=${r}]`);
const stepId = (p) => p.locator('.ap-step .ap-meta').first().textContent().then((x) => x.match(/AP-\d+/)[0]);
const saved = (p) => p.waitForFunction(() => document.querySelector('.ap-save')?.dataset.s === 'ok');

const TESTS = {
  // P16, P17, P20–P22, P25: ieslēgt, izvēlēties, atzīmēt, ziņot, pārtraukt, turpināt, izslēgt.
  async gaita(b) {
    const a = await page(b);
    await on(a, false); let p = await panel(a);
    await p.fill('[name=phrase]', 'parbaudes-testa-fraze'); await p.keyboard.press('Enter');
    await p.waitForFunction(() => document.querySelector('[role=alert]')?.textContent.includes('nav pareiza'));
    ok(!(await p.locator('.ap-acts').count()), 'testa vides frāze aprobāciju neatver');
    await p.fill('[name=phrase]', 'parbaudes-ipasnieka-fraze'); await p.keyboard.press('Enter');
    await p.waitForSelector('.ap-acts');
    ok(await stepId(p) === 'AP-76', 'sāk no pirmā soļa');
    await a.locator('#guideBtn').click();
    await p.waitForFunction(() => document.querySelector('.ap-tech').textContent.includes('Tehniskais kritērijs izpildīts'));
    ok(true, 'programma pati konstatē, ka ceļveža logs atvērās');
    ok(await p.locator('#apPanel [data-act=rate]').first().isEnabled(), 'panelis otrā logā lietojams arī, kad programmā atvērts dialogs');
    await a.evaluate(() => document.querySelector('#guideDlg').close());
    await rate(p, 'ok');
    await p.waitForFunction(() => document.querySelector('.ap-meta').textContent.includes('AP-77'));
    await saved(p);
    const d = await doc();
    ok(d.checks['AP-76'].result === 'ok' && d.tech['AP-76'].state === 'pass', 'apstiprinājums un tehniskais stāvoklis saglabāti atsevišķi');
    ok(!d.checks['AP-77'] && !(d.tech['AP-77']), 'nākamais solis nav atzīmēts pats');
    await rate(p, 'fail');
    ok(await p.locator('.ap-note.bad').count() === 1 && await stepId(p) === 'AP-77', '„Nedarbojas” prasa paskaidrojumu');
    await p.fill('#apComment', 'Meklēšana neatrod');
    await rate(p, 'fail'); await saved(p);
    ok(!(await bugs()).length, 'jau reģistrētu defektu (B-06) nedublē');
    await p.click('[data-v=all]'); ok((await p.locator('#apPage').textContent()).includes('Parādījās atkārtoti 1'), 'B-06 pārskatā ir kā atkārtojies'); await p.click('[data-v=order]');
    await p.click('[data-act=more]'); await rate(p, 'later'); await saved(p);
    ok((await doc()).checks['AP-78'].result === 'later', 'soli var atlikt');
    await p.click('[data-act=prev]'); ok(await stepId(p) === 'AP-78', '„Atpakaļ” strādā'); await p.click('[data-act=next]');
    // Iesākts komentārs un vieta pārdzīvo izslēgšanu un pārlādi.
    await p.fill('#apComment', 'Iesākts teksts');
    await Promise.all([p.waitForEvent('close'), a.locator('.appbar .ap-sw').click()]); await on(a, false);
    await a.reload(); await a.waitForSelector('.appbar .ap-sw'); p = await panel(a); await p.waitForSelector('#apComment');
    ok(await stepId(p) === 'AP-79' && await p.inputValue('#apComment') === 'Iesākts teksts', 'turpina no tās pašas vietas ar iesākto tekstu');
    // Problēma ar attēlu, kas bloķē soli.
    await p.click('[data-act=report]'); await p.fill('#apWhat', 'Teksts par sīku');
    await p.setInputFiles('#apPanel input[type=file]', path.join(root, 'app/assets/dr-mark.png'));
    await p.waitForSelector('.ap-pics img'); await p.check('#apBlocks'); await p.click('[data-act=repSave]');
    await p.click('[data-act=repGo]'); await saved(p);
    const r = (await bugs()).find((x) => x.title === 'Teksts par sīku');
    ok(r && r.images.length === 1 && r.blocks && r.ver === VER && r.check === 'AP-79' && r.section && r.dev, 'ziņotajai problēmai ir attēls, versija, solis, sadaļa un ierīce');
    ok((await doc()).checks['AP-79'].result === 'blocked', 'bloķēts solis atzīmēts');
    // Sadaļa seko programmai.
    await p.click('[data-v=here]'); await p.app.evaluate(() => { location.hash = '#/studio'; });
    await p.waitForFunction(() => document.querySelector('.ap-step').textContent.includes('Studio'));
    ok((await p.locator('.ap-row').count()) >= 4, 'rāda atvērtās sadaļas pārbaudes'); await p.locator('.ap-row').first().click(); await p.click('[data-act=next]');
    await p.click('[data-v=all]');
    ok((await p.locator('#apPage .ap-list').first().locator('li').count()) === 12 && (await p.locator('#apPage').textContent()).includes('Izstrādes posmi'), 'pārskatā moduļi un posmi');
    await p.click('[data-act=module][data-id=nodarbiba]'); ok((await stepId(p)) === 'AP-25', 'moduli var izvēlēties');
    await p.fill('#apComment', 'Vārds apgriezts'); await rate(p, 'fail'); await saved(p);
    ok((await bugs()).some((x) => x.check === 'AP-25' && x.req === '06-09' && !x.auto && x.note === 'Vārds apgriezts'), 'neizdevies solis kļūst par defektu ar prasību un soli');
    await p.click('[data-act=prev]');
    // Sesija ar vietu turpināšanai citā ierīcē.
    await p.click('[data-act=off]');
    await until(async () => Object.values((await doc()).sessions).some((s) => s.end && s.step === 'AP-25' && Object.values(s.events).length), 'sesija saglabāta');
    await on(a, false); ok(p.isClosed(), 'izslēdzot panelis aizveras, programmas logs paliek');
    const q = await enter(await page(b)), mark = await q.app.evaluate(() => (window.__same = Math.random()));
    ok(await stepId(q) === 'AP-25', 'citā ierīcē turpina no pēdējās vietas');
    // Atkārtota atvēršana tajā pašā ierīcē: iesāktais komentārs un vieta paliek, programma nepārlādējas.
    await q.fill('#apComment', 'Iesākts'); await q.click('[data-act=next]'); const at = await stepId(q); await q.click('[data-act=report]'); await q.fill('#apWhat', 'Pusē'); await q.close({ runBeforeUnload: false });
    await on(q.app, false);
    const w = await panel(q.app); ok(await w.locator('#apWhat').inputValue() === 'Pusē', 'pēc loga aizvēršanas iesāktā problēma ir saglabāta');
    await w.click('[data-act=repCancel]'); ok(await stepId(w) === at, 'atkārtoti atverot, tas pats solis'); await w.click('[data-act=prev]');
    ok(await w.locator('#apComment').inputValue() === 'Iesākts', 'iesāktais komentārs ir saglabāts');
    // Slēdzis programmā izslēdz režīmu un aizver redzamu paneli.
    await Promise.all([w.waitForEvent('close'), q.app.locator('.ap-sw:visible').click()]); await on(q.app, false); ok(true, 'slēdzis programmā aizver paneli');
    ok(await q.app.evaluate(() => window.__same) === mark, 'programma pa visu laiku nav pārlādēta');
    ok(!p.bad.length && !q.bad.length, 'bez kļūdām ' + p.bad.concat(q.bad).join('; '));
  },
  // Divi logi (divi monitori) un telefons ar divām cilnēm: notikumi, statuss, progress un komandas abos virzienos.
  async logi(b) {
    const a = await page(b), p = await enter(a), t0 = Date.now();
    await a.evaluate(() => { location.hash = '#/studio'; });
    await p.click('[data-v=here]'); await p.waitForFunction(() => document.querySelector('.ap-step').textContent.includes('Studio'));
    ok(Date.now() - t0 < 5000, `otrs logs sadaļas maiņu saņem uzreiz (${Date.now() - t0} ms)`);
    await p.click('[data-v=order]'); await a.locator('#guideBtn').click();
    await p.waitForFunction(() => document.querySelector('.ap-tech').textContent.includes('Tehniskais kritērijs izpildīts'));
    await until(async () => (await doc())?.tech?.['AP-76']?.state === 'pass', 'tehniskais rezultāts saglabāts bez pogas');
    ok(!(await doc()).checks?.['AP-76'], 'tehniski konstatētais nav īpašnieka apstiprinājums');
    ok((await p.locator('.ap-tech').textContent()).includes('Vajag tavu vērtējumu') && await p.locator('.ap-state').first().textContent() === 'Nav pārbaudīts', 'panelis prasa īpašnieka vērtējumu');
    await p.click('[data-v=all]'); ok(/1\/\d+\s*Tehniski/.test(await p.locator('.ap-sum').textContent()) && /4\/\d+\s*Aprob/.test(await p.locator('.ap-sum').textContent()), 'progress: tehniski 1, apstiprināti joprojām 4');
    await a.evaluate(() => document.querySelector('#guideDlg').close());
    // Panelis pasaka programmai, kuru sadaļu atvērt.
    await p.click('[data-act=module][data-id=studio]').catch(() => {}); await p.waitForSelector('.ap-acts');
    await a.evaluate(() => { location.hash = '#/'; }); await p.waitForFunction(() => document.querySelector('[data-act=place]'));
    const to = await p.locator('[data-act=place]').getAttribute('data-to'); await p.click('[data-act=place]');
    await a.waitForFunction((x) => location.hash === `#/${x}`, to); ok(a.context().pages().length === 2, '„Atvērt sadaļu” darbojas esošajā programmas logā');
    await p.click('[data-act=app]'); await p.waitForTimeout(300); ok(a.context().pages().length === 2, '„Uz DRYRAY” neatver lieku logu');
    // Panelis aizklāts vai telefonā citā cilnē: slēdzis uz to pāriet, nevis izslēdz režīmu.
    await p.evaluate(() => { const k = 'aprobacija.panelis'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), visible: false })); });
    await a.locator('.ap-sw:visible').click(); await a.waitForTimeout(400);
    ok(!p.isClosed() && a.context().pages().length === 2 && await a.locator('.ap-sw:visible').getAttribute('aria-checked') === 'true', 'slēdzis pāriet uz jau atvērto paneli');
    // Kamēr panelis guļ (telefona fona cilne), notikumi sagaida.
    await p.evaluate(() => { window.__left = Object.keys(localStorage).filter((k) => k.startsWith('aprobacija.n.')).length; }); ok(await p.evaluate(() => window.__left) === 0, 'nolasītie notikumi ir izdzēsti');
    await a.evaluate(() => localStorage.setItem('aprobacija.n.1.000000.x', JSON.stringify({ type: 'met', step: 'AP-77', i: 0 })));
    await p.waitForFunction(() => !Object.keys(localStorage).some((k) => k.startsWith('aprobacija.n.')));
    await a.reload(); await p.waitForFunction(() => document.querySelector('.ap-note')?.textContent.includes('pārlādējās'));
    ok(await a.locator('.ap-sw:visible').getAttribute('aria-checked') === 'true', 'pēc programmas pārlādes režīms turpinās un panelis to parāda');
    // Paneļa pārlāde neizslēdz režīmu; aizvērts programmas logs tiek paziņots un atverams.
    await p.reload(); await p.waitForSelector('.ap-acts,.ap-all'); await on(a, true);
    await a.close(); await p.waitForFunction(() => /DRYRAY logs nav atvērts/.test(document.body.textContent)); ok(true, 'aizvērtu programmas logu panelis paziņo');
    const [n] = await Promise.all([p.context().waitForEvent('page'), p.click('.ap-note [data-act=app]')]); await n.waitForSelector('.ap-sw', { state: 'attached' });
    await p.waitForFunction(() => !/DRYRAY logs nav atvērts/.test(document.body.textContent)); await on(n, true); ok(true, 'panelis atver programmu un savienojas no jauna');
    ok(!p.bad.length, 'bez kļūdām ' + p.bad.join('; '));
  },
  // Komentārs bez vērtējuma: nosūtās pats, soli neapstiprina un ir redzams citā ierīcē.
  async komentari(b) {
    const p = await enter(await page(b)), id = await stepId(p);
    await p.fill('#apComment', 'Ceļvedī par daudz teksta');
    await until(async () => (await doc())?.notes?.[id]?.text === 'Ceļvedī par daudz teksta', 'komentārs bez vērtējuma nosūtīts pats');
    ok(!(await doc()).checks?.[id] && await p.locator('.ap-state').first().textContent() === 'Nav pārbaudīts', 'komentārs vien soli neapstiprina');
    await p.click('[data-act=next]'); const two = await stepId(p); await p.fill('#apComment', 'Otrs'); await p.click('[data-act=prev]');
    await until(async () => (await doc()).notes[two]?.text === 'Otrs', 'pārejot uz citu soli, nosūta uzreiz');
    await p.click('[data-act=report]'); await p.fill('#apWhat', 'Iesākts ziņojums'); await p.close({ runBeforeUnload: false });
    await until(async () => (await doc()).notes.zinojums?.text === 'Iesākts ziņojums', 'aizverot logu, iesāktais ziņojums nosūtīts');
    const q = await enter(await page(b)); 
    while (await stepId(q) !== id) await q.click('[data-act=next]');
    ok(await q.locator('#apComment').inputValue() === 'Ceļvedī par daudz teksta', 'citā ierīcē komentārs ir redzams');
    await rate(q, 'ok'); await saved(q); const d = await doc();
    ok(d.checks[id].comment === 'Ceļvedī par daudz teksta' && !d.notes[id].text, 'ar vērtējumu komentārs nonāk rezultātā un nedublējas');
    ok(!p.bad.length && !q.bad.length, 'bez kļūdām ' + p.bad.concat(q.bad).join('; '));
  },
  // P22: nekas nepazūd, neizliekas par saglabātu, nedublējas un nepārraksta jaunāku.
  async bezsaiste(b) {
    // Jauno versiju imitē ar page.route, kas pakalpojuma strādnieka (sw.js) pieprasījumus neredz.
    const p = await enter(await page(b, undefined, { serviceWorkers: 'block' }));
    await mock({ down: true });
    await rate(p, 'ok');
    await p.waitForFunction(() => document.querySelector('.ap-save').dataset.s === 'wait');
    ok(true, 'kļūmes laikā rāda „Gaida sinhronizāciju”');
    await rate(p, 'ok'); await p.click('[data-act=prev]'); await p.fill('#apComment', 'Otrreiz'); await rate(p, 'fail');
    ok(!(await doc()), 'serverī vēl nekā nav');
    await p.reload(); await p.waitForSelector('.ap-acts');
    ok(await p.locator('.ap-save').textContent().then((x) => /Gaida|Saglabā$/.test(x)), 'pēc pārlādes rinda ir saglabāta');
    await mock({ down: false }); await p.click('[data-act=retry]').catch(() => {}); await saved(p);
    const d = await doc(), log = (await mock()).log.filter((x) => /AP-7/.test(x));
    ok(d.checks['AP-76'].result === 'ok' && d.checks['AP-77'].result === 'fail' && d.checks['AP-77'].history.length === 1 && log.length === 3, `nosūta visu pa vienai reizei (${log.length})`);
    // Konflikts ar citu ierīci.
    const q = await enter(await page(b));
    const same = await stepId(q);
    ok(same === 'AP-78', `citā ierīcē sāk no nākamā soļa (${same})`);
    await p.click('[data-act=next]'); while (await stepId(p) !== same) await p.click('[data-act=next]');
    await q.fill('#apComment', 'No otras ierīces'); await rate(q, 'fail'); await saved(q);
    await rate(p, 'ok'); await p.waitForSelector('[data-act=mine]');
    ok((await doc()).checks[same].comment === 'No otras ierīces', 'jaunāku ierakstu nepārraksta klusi');
    await p.click('[data-act=mine]'); await saved(p);
    const x = (await doc()).checks[same];
    ok(x.result === 'ok' && x.history.some((h) => h.comment === 'No otras ierīces'), 'pēc izvēles abi ieraksti ir saglabāti');
    // Panelis pārzīmējas, kamēr poga ir nospiesta: spiediens nepazūd.
    const held = await stepId(p), box = await p.locator('[data-act=next]').boundingBox();
    await p.mouse.move(box.x + 9, box.y + 9); await p.mouse.down();
    await p.app.evaluate(() => { location.hash = '#/studio'; }); await p.waitForTimeout(700);
    await p.mouse.up(); await p.waitForTimeout(300);
    ok(await stepId(p) !== held, 'poga nostrādā arī tad, ja pa to laiku mainās panelis'); await p.click('[data-act=prev]');
    // Pārlūks bez tīkla.
    await p.context().setOffline(true); await rate(p, 'ok'); await p.waitForFunction(() => document.querySelector('.ap-save').dataset.s === 'wait');
    await p.context().setOffline(false); await saved(p); ok(true, 'pēc savienojuma atjaunošanās nosūta pats');
    // Izrakstīts vidū: ieraksts gaida, līdz pieslēdzas.
    await p.context().clearCookies({ name: 'dryray_owner' }); const out = await stepId(p); await rate(p, 'ok'); await p.waitForSelector('[name=phrase]');
    await p.fill('[name=phrase]', 'parbaudes-ipasnieka-fraze'); await p.keyboard.press('Enter'); await p.waitForSelector('.ap-acts'); await saved(p);
    ok((await doc()).checks[out]?.result === 'ok', 'pēc atkārtotas pieslēgšanās ieraksts nosūtīts');
    // Jauna testa versija sesijas laikā: brīdina, nepārlādē.
    await p.route('**/index.html', (r) => r.fulfill({ contentType: 'text/html', body: `<div id="testBadge" data-commit="jauns12">TESTA VIDE · ${NEXT}</div>` }));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
    await p.waitForSelector('[data-act=update]'); ok((await p.locator('.ap-note').first().textContent()).includes(NEXT), 'par jaunu versiju brīdina un pats nepārlādē');
  },
  // P18, P19: objektīvi notikumi un kļūdas, bez slepeniem datiem.
  async kludas(b) {
    const p = await enter(await page(b)), f = p.app;
    await f.evaluate(() => { for (let i = 0; i < 3; i++) setTimeout(() => { throw new Error('Pārbaudes kļūda https://x.lv/a?atslega=SLEPENS123 „Jānis Bērziņš” janis@x.lv'); }, 0); });
    const x = await until(async () => (await bugs()).find((d) => d.auto && d.kind === 'error'), 'automātisks defekts');
    ok(x && x.check === 'AP-76' && x.ver === VER && x.req && x.section && x.dev, 'defektam ir solis, prasība, versija, sadaļa, ierīce');
    ok(!/SLEPENS|Bērziņš|janis@/.test(JSON.stringify(await mock())), 'diagnostikā nav adrešu parametru, vārdu un e-pasta');
    await f.evaluate(() => { const i = new Image(); i.src = './nav-tada.png'; document.body.append(i); });
    await until(async () => (await bugs()).some((d) => d.kind === 'resource'), 'neielādēts fails');
    ok((await p.locator('.ap-tech').textContent()).includes('Tehniskā pārbaude neizdevās'), 'solim redzama neizdevusies tehniskā pārbaude');
    ok(await p.locator('.ap-state').first().textContent() === 'Nav pārbaudīts', 'automātiska kļūda nemaina īpašnieka rezultātu');
    await p.click('[data-act=off]'); await on(f, false);
    await until(async () => (await bugs()).find((d) => d.auto && d.kind === 'error').count === 3, 'atkārtojumi saskaitīti');
    ok((await bugs()).filter((d) => d.kind === 'error').length === 1, 'atkārtota kļūda nav dublēta');
    await until(() => p.isClosed(), 'panelis pēc nosūtīšanas aizveras');
    const n = (await mock()).log.length;
    await f.evaluate(() => setTimeout(() => { throw new Error('Izslēgtā režīmā'); }, 0)); await f.waitForTimeout(900);
    ok((await mock()).log.length === n, 'izslēgtā režīmā neko nereģistrē');
    // Defekts pēc labojuma parādās atkal.
    const files = (await mock()).files['aprobacija/defekti.json']; files.bugs[x.id].st = 'fixed'; await mock({ put: ['aprobacija/defekti.json', files] });
    const q = await enter(await page(b));
    await q.app.evaluate(() => setTimeout(() => { throw new Error('Pārbaudes kļūda https://x.lv/a „X” a@b.lv'); }, 0));
    await until(async () => (await bugs()).find((d) => d.id === x.id).st === 'again', 'novērsts defekts atzīmēts kā atkārtojies');
    // Aprobācijas skats nemaina ievades lauku saturu un to nesūta.
    await q.app.evaluate(() => { location.hash = '#/iestatijumi'; });
    ok(!q.bad.filter((m) => !/Pārbaudes kļūda/.test(m)).length, 'panelim pašam kļūdu nav');
  },
  // Izkārtojums trijos platumos un abās valodās; treniņš ar atvērtu paneli.
  async skati(b) {
    const out = process.env.ATTELI;
    for (const [name, view, extra] of [['dators', { width: 1366, height: 768 }, {}], ['plansete', { width: 820, height: 1180 }, { hasTouch: true }], ['telefons', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }]]) {
      const a = await page(b, view, extra);
      // DRYRAY dizains: ar slēdzi un bez tā (kā publiskajā vidē) visi pārējie elementi ir tajā pašā vietā un izmērā; joslas pogām drīkst mainīties tikai vieta.
      const same = async (what) => {
        const r = await a.evaluate(() => {
          const map = () => [...document.body.querySelectorAll('*')].filter((x) => !x.closest('.ap-sw,svg') && !x.matches('.appbar-end,#app .actions,#app .actions *:has(.ap-sw)') && x.getClientRects().length).map((x) => { const q = x.getBoundingClientRect(), inBar = x.closest('.appbar,#app .actions,#app header'); return [x.tagName, x.id, inBar ? '' : Math.round(q.x), inBar ? '' : Math.round(q.y), Math.round(q.width), Math.round(q.height)].join(); });
          const with1 = map(), sw = [...document.querySelectorAll('.ap-sw')], css = document.getElementById('apSwitchCss');
          sw.forEach((x) => { x.style.setProperty('display', 'none', 'important'); }); css.disabled = true;
          const without = map(); sw.forEach((x) => x.style.removeProperty('display')); css.disabled = false;
          return { n: with1.length, diff: with1.length === without.length ? with1.map((x, i) => x === without[i] ? '' : `${x} ≠ ${without[i]}`).filter(Boolean) : ['skaits'], w: innerWidth };
        });
        ok(r.n > 20 && !r.diff.length && r.w === view.width, `${name}: ${what}, DRYRAY izkārtojums nemainīts (${r.n} elementi) ${r.diff.slice(0, 4).join(' | ')}`);
      };
      const p = await enter(a);
      if (name !== 'telefons') await p.setViewportSize(name === 'dators' ? { width: 460, height: 720 } : view);
      const fit = async (what) => {
        const r = await p.evaluate(() => { const v = [...document.querySelectorAll('#apPanel button,#apPanel select')].filter((x) => x.offsetParent && !x.closest('[hidden]')); const cut = v.filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow !== 'ellipsis' && x.tagName === 'BUTTON'); return { wide: document.documentElement.scrollWidth > innerWidth, cut: cut.map((x) => x.textContent) }; });
        const inner = await a.evaluate(() => { const e = document.documentElement, sw = [...document.querySelectorAll('.ap-sw')].find((x) => x.offsetParent), a = sw?.getBoundingClientRect(); return { wide: e.scrollWidth > innerWidth + 1, sw: !!a && a.left >= 0 && a.right <= innerWidth && a.height >= 32 }; });
        ok(!r.wide && !r.cut.length && !inner.wide, `${name}: ${what} ietilpst ${r.cut.join('|')}`); ok(inner.sw, `${name}: ${what}, slēdzis redzams`);
        if (out) { await p.screenshot({ path: `${out}/${name}-${what}.png` }); if (what === 'solis' || what === 'trenins') await a.screenshot({ path: `${out}/${name}-${what}-riks.png` }); }
      };
      await fit('solis'); await same('sākums');
      await p.click('[data-act=more]'); await fit('citi'); await p.click('[data-act=more]');
      await p.click('[data-act=report]'); await fit('zinot'); await p.click('[data-act=repCancel]');
      await p.click('[data-v=here]'); await fit('sadala');
      await p.click('[data-v=all]'); await fit('parskats'); 
      if (name === 'dators') { await p.setViewportSize({ width: 1600, height: 900 }); await fit('parskats-plats'); await p.setViewportSize({ width: 460, height: 720 }); }
      await a.evaluate(() => document.querySelector('[data-lang-set=en]').click());
      await p.waitForFunction(() => document.documentElement.lang === 'en'); await p.click('[data-v=order]'); await fit('en');
      ok(!/[āčēģīķļņšūž]/i.test(await p.locator('#apPanel .ap-step').evaluate((e) => [...e.querySelectorAll('h2,h3,p,button,.ap-tech')].map((x) => x.textContent).join(' '))), `${name}: angliski nav latviešu teksta`);
      await p.click('[data-v=all]'); await fit('en-parskats');
      if (name === 'dators') {
        const f = a;
        await f.evaluate(() => { location.hash = '#/kas'; }); await f.click('#setup [data-role=instructor]').catch(() => {});
        await start(f); await f.waitForSelector('#app:not(.hidden)'); await p.click('[data-v=here]');
        await p.waitForFunction(() => document.querySelector('.ap-step').textContent.includes('Training')); await fit('trenins'); await same('treniņš');
        const cam = await f.evaluate(() => [...document.querySelectorAll('#app video')].some((v) => v.srcObject) || !!document.querySelector('#shooterGrid canvas'));
        await a.locator('#app .ap-sw').click(); await on(a, false);
        ok(cam && await f.evaluate(() => !document.querySelector('#app').classList.contains('hidden')), 'izslēdzot režīmu treniņš turpinās');
      }
      ok(!p.bad.length, `${name}: bez kļūdām ${p.bad.join('; ')}`);
      await p.context().close();
    }
    // Dalībnieka telefons ar pievienošanās saiti režīmu nesaņem.
    const c = await ctx(b, { width: 390, height: 844 }), g = await c.newPage();
    await g.goto(`${site}/`); await g.fill('input', 'parbaudes-testa-fraze'); await g.keyboard.press('Enter'); await g.waitForSelector('#appbar', { state: 'attached' });
    await g.goto('about:blank'); await g.goto(`${site}/#/savienot/d/abc`); await g.waitForSelector('#appbar', { state: 'attached' }); await g.waitForTimeout(800);
    ok(!(await g.locator('.ap-sw').count()), 'dalībnieka saitei slēdža nav');
  },
  // P16, P24: publiskajā būvē nav nekā no aprobācijas.
  async publiska() {
    const pub = path.join(dir, 'pub'); execFileSync('node', [path.join(root, 'cloudflare/build-test.cjs'), pub, '--publiska']);
    ok(!fs.existsSync(path.join(pub, 'aprobacija')) && !/aprobacija\//.test(fs.readFileSync(path.join(pub, 'index.html'), 'utf8')), 'publiskajā būvē aprobācijas režīma nav');
    const all = spawnSync('grep', ['-rlE', 'APROBACIJA_TOKEN|OWNER_PHRASE|github_pat_|ghp_[A-Za-z0-9]{20}', path.join(dir, 'site')], { encoding: 'utf8' }).stdout.trim();
    ok(!all, 'klienta failos nav atslēgu ' + all);
// Vienīgā atšķirība: testa būvē ir testa servera adrese (10. posms), publiskajā tās nav.
const norm = (d) => spawnSync('diff', ['-rq', '--exclude=config.js', path.join(d, 'src'), path.join(pub, 'src')], { encoding: 'utf8' }).stdout.trim();
    ok(!norm(path.join(dir, 'site')), 'programmas kods testa un publiskajā būvē ir viens un tas pats');
    const config = (d) => fs.readFileSync(path.join(d, 'src/access/config.js'), 'utf8');
    ok(!/https?:/.test(config(pub)) && /dryray-api-test\./.test(config(path.join(dir, 'site'))) && /LICENCE_PUBLIC_KEY = ''/.test(config(pub)) && /LICENCE_PUBLIC_KEY = 'MII/.test(config(path.join(dir, 'site'))) && /LICENCE_ENFORCE = false/.test(config(pub)) && /LICENCE_ENFORCE = true/.test(built) && !/dryray-api/.test(fs.readFileSync(path.join(pub, 'sw.js'), 'utf8')), 'licenču serveris ir tikai testa būvē');
  }
};
let built = '';
(async () => {
  execFileSync('node', [path.join(root, 'cloudflare/build-test.cjs'), path.join(dir, 'site')]);
  // Šīs pārbaudes ir par aprobācijas režīmu, un tajās sāk treniņu bez Google konta: piekļuves kontroli šeit izslēdz.
  // To pašu pārbauda licences-serveris.cjs; ka testa būvē tā ir ieslēgta, redz grupā „publiska”.
  const configFile = path.join(dir, 'site/src/access/config.js');
  built = fs.readFileSync(configFile, 'utf8');
  fs.writeFileSync(configFile, built.replace('LICENCE_ENFORCE = true', 'LICENCE_ENFORCE = false'));
  const srv = spawn('node', [path.join(__dirname, 'aprobacijas-serveris.mjs'), port, path.join(dir, 'site')], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((r) => srv.stdout.once('data', r));
  const b = await launch();
  for (const n of only) { console.log(n); try { await TESTS[n](b); } catch (e) { ok(false, e.message.split('\n').slice(0, 4).join(' ')); } }
  await b.close(); srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `NEIZTURĒTS: ${fails}` : 'Izturēts'); process.exit(fails ? 1 : 0);
})();
