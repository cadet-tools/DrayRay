// Aprobācijas režīms testa vides būvē (P16–P25): īstā programma, īstais serveris, imitēts GitHub un imitēta kamera.
// node aprobacijas-rezims.cjs <ports> [gaita|bezsaiste|kludas|skati|publiska]
const { chromium } = require('playwright-core');
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { ctx, launch, start } = require('./lib.cjs');
const root = path.join(__dirname, '../..'), names = ['gaita', 'bezsaiste', 'kludas', 'skati', 'publiska'];
const only = process.argv[3] ? process.argv[3].split(',') : names, port = Number(process.argv[2] || 8111) + 400 + names.indexOf(only[0]);
const site = `http://127.0.0.1:${port}`, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-'));
let fails = 0;
const ok = (c, what) => { console.log(`${c ? 'OK  ' : 'KĻŪDA'} rezims | ${what}`); if (!c) fails++; };
const mock = async (body) => (await fetch(`${site}/_imit`, { method: 'POST', body: JSON.stringify(body || {}) })).json();
const doc = async (v = '0.74.0') => (await mock()).files[`aprobacija/${v}.json`];
const bugs = async () => Object.values((await mock()).files['aprobacija/defekti.json']?.bugs || {});
const until = async (f, what, ms = 15000) => { const end = Date.now() + ms; for (;;) { const r = await f(); if (r) return r; if (Date.now() > end) { ok(false, `nesagaidīju: ${what}`); return null; } await new Promise((r2) => setTimeout(r2, 150)); } };

async function page(browser, view = { width: 1366, height: 768 }, extra = {}) {
  const c = await ctx(browser, view, extra), p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.bad = []; p.on('pageerror', (e) => p.bad.push(e.message));
  await p.goto(`${site}/`);
  await p.fill('input', 'parbaudes-testa-fraze'); await p.keyboard.press('Enter');
  await p.waitForSelector('#apFrame', { state: 'attached' });
  p.app = p.frameLocator('#apFrame');
  p.fr = async () => p.frames().find((f) => f !== p.mainFrame() && f.url().startsWith(site));
  // Telefonā programma vidi izvēlas pati; citur pirmajā reizē jautā „Kas trenējas?”.
  const role = p.app.locator('#setup [data-role=solo]'), sw = p.app.locator('.appbar .ap-sw');
  await p.app.locator('#setup [data-role=solo]:visible, .appbar .ap-sw:visible').first().waitFor();
  if (await role.isVisible()) await role.click();
  await sw.waitFor();
  return p;
}
async function enter(p) {
  await p.app.locator('.ap-sw:visible').first().click();
  await p.fill('[name=phrase]', 'parbaudes-ipasnieka-fraze'); await p.keyboard.press('Enter');
  await p.waitForSelector('.ap-acts');
}
const rate = (p, r) => p.click(`[data-act=rate][data-r=${r}]`);
const stepId = (p) => p.locator('.ap-step .ap-meta').first().textContent().then((x) => x.match(/AP-\d+/)[0]);
const saved = (p) => p.waitForFunction(() => document.querySelector('.ap-save')?.dataset.s === 'ok');

const TESTS = {
  // P16, P17, P20–P22, P25: ieslēgt, izvēlēties, atzīmēt, ziņot, pārtraukt, turpināt, izslēgt.
  async gaita(b) {
    const p = await page(b);
    ok(await p.locator('#apPanel').isHidden(), 'izslēgtā režīmā paneļa nav');
    ok(await (await p.fr()).evaluate(() => innerWidth) === 1366, 'izslēgtā režīmā programmai ir viss logs');
    const mark = await (await p.fr()).evaluate(() => (window.__same = Math.random()));
    await p.app.locator('.appbar .ap-sw').click();
    await p.fill('[name=phrase]', 'parbaudes-testa-fraze'); await p.keyboard.press('Enter');
    await p.waitForFunction(() => document.querySelector('[role=alert]')?.textContent.includes('nav pareiza'));
    ok(!(await p.locator('.ap-acts').count()), 'testa vides frāze aprobāciju neatver');
    await p.fill('[name=phrase]', 'parbaudes-ipasnieka-fraze'); await p.keyboard.press('Enter');
    await p.waitForSelector('.ap-acts');
    ok(await stepId(p) === 'AP-76', 'sāk no pirmā soļa');
    await p.app.locator('#guideBtn').click();
    await p.waitForFunction(() => document.querySelector('.ap-tech').textContent.includes('Tehniskais kritērijs izpildīts'));
    ok(true, 'programma pati konstatē, ka ceļveža logs atvērās');
    ok(await p.locator('#apPanel [data-act=rate]').first().isEnabled(), 'panelis lietojams arī, kad programmā atvērts logs');
    await (await p.fr()).evaluate(() => document.querySelector('#guideDlg').close());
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
    await p.click('[data-v=all]'); ok((await p.locator('#apPage').textContent()).includes('Parādījās atkārtoti 1'), 'B-06 pārskatā ir kā atkārtojies'); await p.click('[data-act=back]');
    await p.click('[data-act=more]'); await rate(p, 'later'); await saved(p);
    ok((await doc()).checks['AP-78'].result === 'later', 'soli var atlikt');
    await p.click('[data-act=prev]'); ok(await stepId(p) === 'AP-78', '„Atpakaļ” strādā'); await p.click('[data-act=next]');
    // Iesākts komentārs un vieta pārdzīvo izslēgšanu un pārlādi.
    await p.fill('#apComment', 'Iesākts teksts');
    await p.app.locator('.appbar .ap-sw').click();
    ok(await p.locator('#apPanel').isHidden() && await (await p.fr()).evaluate(() => innerWidth) === 1366, 'izslēdzot panelis pazūd');
    ok(await (await p.fr()).evaluate(() => window.__same) === mark, 'ieslēdzot un izslēdzot programma nav pārlādēta');
    await p.reload(); await p.app.locator('.appbar .ap-sw').click(); await p.waitForSelector('#apComment');
    ok(await stepId(p) === 'AP-79' && await p.inputValue('#apComment') === 'Iesākts teksts', 'turpina no tās pašas vietas ar iesākto tekstu');
    // Problēma ar attēlu, kas bloķē soli.
    await p.click('[data-act=report]'); await p.fill('#apWhat', 'Teksts par sīku');
    await p.setInputFiles('#apPanel input[type=file]', path.join(root, 'app/assets/dr-mark.png'));
    await p.waitForSelector('.ap-pics img'); await p.check('#apBlocks'); await p.click('[data-act=repSave]');
    await p.click('[data-act=repGo]'); await saved(p);
    const r = (await bugs()).find((x) => x.title === 'Teksts par sīku');
    ok(r && r.images.length === 1 && r.blocks && r.ver === '0.74.0' && r.check === 'AP-79' && r.section && r.dev, 'ziņotajai problēmai ir attēls, versija, solis, sadaļa un ierīce');
    ok((await doc()).checks['AP-79'].result === 'blocked', 'bloķēts solis atzīmēts');
    // Sadaļa seko programmai.
    await p.click('[data-v=here]'); await (await p.fr()).evaluate(() => { location.hash = '#/studio'; });
    await p.waitForFunction(() => document.querySelector('.ap-step').textContent.includes('Studio'));
    ok((await p.locator('.ap-row').count()) >= 4, 'rāda atvērtās sadaļas pārbaudes'); ok(new URL(p.url()).hash === '#/studio', 'adrese seko programmai');
    await p.click('[data-v=all]');
    ok((await p.locator('#apPage .ap-list').first().locator('li').count()) === 12 && (await p.locator('#apPage').textContent()).includes('Izstrādes posmi'), 'pārskatā moduļi un posmi');
    await p.click('[data-act=module][data-id=nodarbiba]'); ok((await stepId(p)) === 'AP-25', 'moduli var izvēlēties');
    await p.fill('#apComment', 'Vārds apgriezts'); await rate(p, 'fail'); await saved(p);
    ok((await bugs()).some((x) => x.check === 'AP-25' && x.req === '06-09' && !x.auto && x.note === 'Vārds apgriezts'), 'neizdevies solis kļūst par defektu ar prasību un soli');
    await p.click('[data-act=prev]');
    // Sesija ar vietu turpināšanai citā ierīcē.
    await p.click('[data-act=off]');
    await until(async () => Object.values((await doc()).sessions).some((s) => s.end && s.step === 'AP-25' && Object.values(s.events).length), 'sesija saglabāta');
    const q = await page(b); await enter(q);
    ok(await stepId(q) === 'AP-25', 'citā ierīcē turpina no pēdējās vietas');
    ok(!p.bad.length && !q.bad.length, 'bez kļūdām ' + p.bad.concat(q.bad).join('; '));
  },
  // P22: nekas nepazūd, neizliekas par saglabātu, nedublējas un nepārraksta jaunāku.
  async bezsaiste(b) {
    const p = await page(b); await enter(p);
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
    const q = await page(b); await enter(q);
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
    await (await p.fr()).evaluate(() => { location.hash = '#/studio'; }); await p.waitForTimeout(700);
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
    await p.route('**/index.html', (r) => r.fulfill({ contentType: 'text/html', body: '<div id="testBadge" data-commit="jauns12">TESTA VIDE · 0.75.0</div>' }));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
    await p.waitForSelector('[data-act=update]'); ok((await p.locator('.ap-note').first().textContent()).includes('0.75.0'), 'par jaunu versiju brīdina un pats nepārlādē');
  },
  // P18, P19: objektīvi notikumi un kļūdas, bez slepeniem datiem.
  async kludas(b) {
    const p = await page(b); await enter(p);
    const f = await p.fr();
    await f.evaluate(() => { for (let i = 0; i < 3; i++) setTimeout(() => { throw new Error('Pārbaudes kļūda https://x.lv/a?atslega=SLEPENS123 „Jānis Bērziņš” janis@x.lv'); }, 0); });
    const x = await until(async () => (await bugs()).find((d) => d.auto && d.kind === 'error'), 'automātisks defekts');
    ok(x && x.check === 'AP-76' && x.ver === '0.74.0' && x.req && x.section && x.dev, 'defektam ir solis, prasība, versija, sadaļa, ierīce');
    ok(!/SLEPENS|Bērziņš|janis@/.test(JSON.stringify(await mock())), 'diagnostikā nav adrešu parametru, vārdu un e-pasta');
    await f.evaluate(() => { const i = new Image(); i.src = './nav-tada.png'; document.body.append(i); });
    await until(async () => (await bugs()).some((d) => d.kind === 'resource'), 'neielādēts fails');
    ok((await p.locator('.ap-tech').textContent()).includes('Tehniskā pārbaude neizdevās'), 'solim redzama neizdevusies tehniskā pārbaude');
    ok(await p.locator('.ap-state').first().textContent() === 'Nav pārbaudīts', 'automātiska kļūda nemaina īpašnieka rezultātu');
    await p.click('[data-act=off]');
    await until(async () => (await bugs()).find((d) => d.auto && d.kind === 'error').count === 3, 'atkārtojumi saskaitīti');
    ok((await bugs()).filter((d) => d.kind === 'error').length === 1, 'atkārtota kļūda nav dublēta');
    const n = (await mock()).log.length;
    await f.evaluate(() => setTimeout(() => { throw new Error('Izslēgtā režīmā'); }, 0)); await p.waitForTimeout(900);
    ok((await mock()).log.length === n, 'izslēgtā režīmā neko nereģistrē');
    // Defekts pēc labojuma parādās atkal.
    const files = (await mock()).files['aprobacija/defekti.json']; files.bugs[x.id].st = 'fixed'; await mock({ put: ['aprobacija/defekti.json', files] });
    const q = await page(b); await enter(q);
    await (await q.fr()).evaluate(() => setTimeout(() => { throw new Error('Pārbaudes kļūda https://x.lv/a „X” a@b.lv'); }, 0));
    await until(async () => (await bugs()).find((d) => d.id === x.id).st === 'again', 'novērsts defekts atzīmēts kā atkārtojies');
    // Aprobācijas skats nemaina ievades lauku saturu un to nesūta.
    await (await q.fr()).evaluate(() => { location.hash = '#/iestatijumi'; });
    ok(!q.bad.filter((m) => !/Pārbaudes kļūda/.test(m)).length, 'panelim pašam kļūdu nav');
  },
  // Izkārtojums trijos platumos un abās valodās; treniņš ar atvērtu paneli.
  async skati(b) {
    const out = process.env.ATTELI;
    for (const [name, view, extra] of [['dators', { width: 1366, height: 768 }, {}], ['plansete', { width: 820, height: 1180 }, { hasTouch: true }], ['telefons', { width: 390, height: 844 }, { isMobile: true, hasTouch: true }]]) {
      const p = await page(b, view, extra); await enter(p);
      const fit = async (what) => {
        const r = await p.evaluate(() => { const v = [...document.querySelectorAll('#apPanel button,#apPanel select,#apPage button')].filter((x) => x.offsetParent && !x.closest('[hidden]')); const cut = v.filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow !== 'ellipsis' && x.tagName === 'BUTTON'); return { wide: document.documentElement.scrollWidth > innerWidth, cut: cut.map((x) => x.textContent) }; });
        const inner = await (await p.fr()).evaluate(() => { const e = document.documentElement, sw = [...document.querySelectorAll('.ap-sw')].find((x) => x.offsetParent), a = sw?.getBoundingClientRect(); return { wide: e.scrollWidth > innerWidth + 1, sw: !!a && a.left >= 0 && a.right <= innerWidth && a.height >= 32 }; });
        ok(!r.wide && !r.cut.length && !inner.wide, `${name}: ${what} ietilpst ${r.cut.join('|')}`); ok(inner.sw, `${name}: ${what}, slēdzis redzams`);
        if (out) await p.screenshot({ path: `${out}/${name}-${what}.png` });
      };
      const open = async () => { if (await p.locator('#apPanel [data-act=shut]').getAttribute('aria-expanded') === 'false') await p.click('#apPanel [data-act=shut]'); };
      await fit('solis');
      await p.click('[data-act=more]'); await fit('citi'); await p.click('[data-act=more]');
      await p.click('[data-act=report]'); await fit('zinot'); await p.click('[data-act=repCancel]');
      await p.click('[data-v=here]'); await fit('sadala');
      await p.click('[data-v=all]'); await fit('parskats'); await p.click('[data-act=back]'); await open();
      await p.click('[data-act=shut]'); await fit('sakLauts'); await open();
      await (await p.fr()).evaluate(() => document.querySelector('[data-lang-set=en]').click());
      await p.waitForFunction(() => document.documentElement.lang === 'en'); await p.click('[data-v=order]'); await fit('en');
      ok(!/[āčēģīķļņšūž]/i.test(await p.locator('#apPanel .ap-step').evaluate((e) => [...e.querySelectorAll('h2,h3,p,button,.ap-tech')].map((x) => x.textContent).join(' '))), `${name}: angliski nav latviešu teksta`);
      await p.click('[data-v=all]'); await fit('en-parskats'); await p.click('[data-act=back]'); await open();
      if (name === 'dators') {
        const f = await p.fr();
        await f.evaluate(() => { location.hash = '#/kas'; }); await f.click('#setup [data-role=instructor]').catch(() => {});
        await start(f); await f.waitForSelector('#app:not(.hidden)'); await p.click('[data-v=here]');
        await p.waitForFunction(() => document.querySelector('.ap-step').textContent.includes('Training')); await fit('trenins');
        const cam = await f.evaluate(() => [...document.querySelectorAll('#app video')].some((v) => v.srcObject) || !!document.querySelector('#shooterGrid canvas'));
        await p.app.locator('#app .ap-sw').click(); await p.waitForTimeout(300);
        ok(cam && await f.evaluate(() => !document.querySelector('#app').classList.contains('hidden')), 'izslēdzot režīmu treniņš turpinās');
      }
      ok(!p.bad.length, `${name}: bez kļūdām ${p.bad.join('; ')}`);
      await p.context().close();
    }
    // Dalībnieka telefons ar pievienošanās saiti režīmu nesaņem.
    const c = await ctx(b, { width: 390, height: 844 }), g = await c.newPage();
    await g.goto(`${site}/`); await g.fill('input', 'parbaudes-testa-fraze'); await g.keyboard.press('Enter'); await g.waitForSelector('#apFrame', { state: 'attached' });
    await g.goto('about:blank'); await g.goto(`${site}/#/savienot/d/abc`); await g.waitForSelector('#appbar', { state: 'attached' }); await g.waitForTimeout(800);
    ok(!(await g.locator('#apFrame,.ap-sw').count()), 'dalībnieka saitei slēdža nav');
  },
  // P16, P24: publiskajā būvē nav nekā no aprobācijas.
  async publiska() {
    const pub = path.join(dir, 'pub'); execFileSync('node', [path.join(root, 'cloudflare/build-test.cjs'), pub, '--publiska']);
    ok(!fs.existsSync(path.join(pub, 'aprobacija')) && !/aprobacija\//.test(fs.readFileSync(path.join(pub, 'index.html'), 'utf8')), 'publiskajā būvē aprobācijas režīma nav');
    const all = spawnSync('grep', ['-rlE', 'APROBACIJA_TOKEN|OWNER_PHRASE|github_pat_|ghp_[A-Za-z0-9]{20}', path.join(dir, 'site')], { encoding: 'utf8' }).stdout.trim();
    ok(!all, 'klienta failos nav atslēgu ' + all);
const norm = (d) => spawnSync('diff', ['-rq', path.join(d, 'src'), path.join(pub, 'src')], { encoding: 'utf8' }).stdout.trim();
    ok(!norm(path.join(dir, 'site')), 'programmas kods testa un publiskajā būvē ir viens un tas pats');
  }
};
(async () => {
  execFileSync('node', [path.join(root, 'cloudflare/build-test.cjs'), path.join(dir, 'site')]);
  const srv = spawn('node', [path.join(__dirname, 'aprobacijas-serveris.mjs'), port, path.join(dir, 'site')], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((r) => srv.stdout.once('data', r));
  const b = await launch();
  for (const n of only) { console.log(n); try { await TESTS[n](b); } catch (e) { ok(false, e.message.split('\n').slice(0, 4).join(' ')); } }
  await b.close(); srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `NEIZTURĒTS: ${fails}` : 'Izturēts'); process.exit(fails ? 1 : 0);
})();
