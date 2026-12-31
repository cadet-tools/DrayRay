// Mērķu bibliotēka, drukas lapas un vadības lapa ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node lapas.cjs <ports> <grupa>: katalogs, druka, biblioteka, vadiba
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
const url = (path) => `http://127.0.0.1:${port}/${path}`;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };

async function page(b, vp, lang) {
  const c = await L.ctx(b, vp);
  if (lang) await c.addInitScript((l) => localStorage.setItem('dryray_lang', l), lang);
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  return p;
}
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const SHEETS = 10; // ar vadības lapu
const ZONED = 7;   // lapas, kuru zonu punktus programma vēl neskaita

const G = {
  async katalogs(b) {
    const p = await page(b);
    await p.goto(url('targets/generator.html')); await p.waitForSelector('.sheet');
    const info = await p.evaluate(async () => {
      const { SHEETS } = await import('../src/targets/catalog.js');
      const A = 273 / 186;
      const pts = (z) => (z.shape === 'poly' ? z.points : z.shape === 'rect' ? [[z.x, z.y], [z.x + z.w, z.y + z.h]] : [[z.cx - z.r, z.cy - z.r], [z.cx + z.r, z.cy + z.r]]);
      return {
        ids: SHEETS.map((s) => s.id),
        outside: SHEETS.flatMap((s) => s.zones.filter((z) => pts(z).some(([u, v]) => !(u >= 0 && u <= 1 && v >= 0 && v <= A))).map((z) => `${s.id}/${z.id}`)),
        doubled: SHEETS.filter((s) => new Set(s.zones.map((z) => z.id)).size !== s.zones.length).map((s) => s.id),
        unnamed: SHEETS.filter((s) => ![s.name, s.about].every((x) => x.lv && x.en)).map((s) => s.id),
        zoned: SHEETS.filter((s) => s.scoring === 'zones').length,
        noShoot: SHEETS.find((s) => s.id === 'hostage').zones.filter((z) => z.noShoot && z.score === 0).length
      };
    });
    ok('lapu nosaukumi neatkārtojas', info.ids.length === SHEETS && new Set(info.ids).size === SHEETS, info.ids);
    ok('visas zonas ir mērķa rāmī', !info.outside.length, info.outside);
    ok('zonu nosaukumi lapā neatkārtojas; teksti abās valodās', !info.doubled.length && !info.unnamed.length, info);
    ok('ķīlniekam aizliegtās zonas dod 0', info.noShoot === 2 && info.zoned === ZONED, info);
    noErrors(p);
  },

  async druka(b) {
    const p = await page(b);
    await p.goto(url('targets/generator.html')); await p.waitForSelector('.sheet');
    const sheets = await p.$$eval('#sheetPick option', (o) => o.map((x) => x.value));
    for (const id of sheets) {
      await p.selectOption('#sheetPick', id);
      const codes = await p.$$eval('.sheet', (e) => e.map((s) => s.querySelectorAll('.mwrap svg').length).join());
      ok(`${id}: stūru kodi un veida kods`, codes === (id === 'control' ? '4' : '5,5,5,5'), codes);
    }
    // Uz lapām nedrīkst būt sarkanā: web kameras režīmā to uztvertu kā lāzera punktu.
    // Ekrāna subpikseļu gludināšana (CI Chrome) burtu malās dod krāsainas svītras, kuru drukā nav:
    // atsevišķs slānis liek gludināt pelēktoņos.
    await p.addStyleTag({ content: '.bar{display:none}.sheet{will-change:transform}' });
    for (const id of sheets) {
      await p.selectOption('#sheetPick', id, { force: true });
      await p.waitForTimeout(150);
      const png = (await (await p.$('.sheet')).screenshot()).toString('base64');
      const red = await p.evaluate(async (data) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + data; await im.decode();
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i] - d[i + 1] > 30 && d[i] - d[i + 2] > 30) n++;
        return n;
      }, png);
      ok(`${id}: lapā nav sarkanu laukumu`, red === 0, String(red));
    }
    await p.goto(url('targets/generator.html?t=hostage&n=2')); await p.waitForSelector('.sheet');
    ok('adrese izvēlas mērķi un lapu skaitu', (await p.$$('.sheet')).length === 2 && await p.$eval('#sheetPick', (e) => e.value) === 'hostage');
    const pdf = await p.pdf({ preferCSSPageSize: true, printBackground: true });
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
    ok('drukā tieši 2 lappuses', pages === 2, String(pages));
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(300); // lapas mērogu pielāgo pēc loga maiņas
    ok('telefonā bez horizontālas ritināšanas', await wide(p));
    noErrors(p);
  },

  async biblioteka(b) {
    for (const [width, height, lang] of [[1366, 768, 'lv'], [390, 844, 'en']]) {
      const p = await page(b, { width, height }, lang);
      await p.goto(url('#/merki')); await L.enter(p);
      await p.evaluate(() => { location.hash = '#/merki'; }); await p.waitForSelector('.lib-card');
      ok(`${width}: mērķu kartītes`, (await p.$$('.lib-card')).length === SHEETS);
      ok(`${width}: komplekts pa 4; vadības lapa 1`, await p.$$eval('.lib-card .lib-print', (e) => e.map((a) => new URL(a.href).searchParams.get('n')).join()) === '4,4,4,4,4,4,4,4,4,1');
      ok(`${width}: zonu lapām ir paskaidrojums, „Izstrādē” vairs nav`, (await p.$$('.lib-card .wip')).length === 0 && (await p.$$('.lib-card .lib-note')).length === ZONED + 1);
      await p.click('.lib-copies [data-v="2"]');
      ok(`${width}: lapu skaitu var mainīt`, /n=2/.test(await p.$eval('.lib-card .lib-print', (a) => a.href)));
      await p.selectOption('#libExercise', 'speed');
      ok(`${width}: ātrumam iesaka siluetu ar gredzeniem`, /t=silhouette-rings/.test(await p.$eval('.lib-exercise .lib-print', (a) => a.href)));
      await p.selectOption('#libSheet', 'shapes');
      ok(`${width}: ieteikto var nomainīt`, /t=shapes/.test(await p.$eval('.lib-exercise .lib-print', (a) => a.href)));
      await p.selectOption('#libExercise', 'sequence');
      ok(`${width}: brīdina, ja lapu par maz`, await p.isVisible('.lib-exercise .lib-note.bad'));
      ok(`${width}: bez horizontālas ritināšanas`, await wide(p));
      if (lang === 'en') ok('EN bez latviešu teksta', !/[āčēģīķļņšūž]/i.test(await p.$eval('#info', (e) => e.innerText)));
      await p.screenshot({ path: `${__dirname}/shots/merki-${width}.png` });
      noErrors(p);
    }
  },

  // Grupas treniņš: mērķis un vadības lapa vienā kadrā; sāk, aptur un notīra ar imitētu punktu.
  async vadiba(b) {
    const gen = await page(b, { width: 1000, height: 1400 });
    await gen.goto(url('targets/generator.html?t=control')); await gen.waitForSelector('.sheet');
    await gen.addStyleTag({ content: '.bar{display:none}' });
    const control = 'data:image/png;base64,' + (await (await gen.$('.sheet')).screenshot()).toString('base64');
    const p = await page(b);
    await p.goto(url('#/iestatijumi')); await L.enter(p);
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(([t, u]) => window.__sim.load([t, u], [{ x: 200, y: 60, w: 400 }, { x: 760, y: 120, w: 340 }]), [L.sheets[0], control]);
    await p.evaluate(() => document.querySelector('#aroundSet [data-around=on]').click());
    await p.evaluate(() => document.querySelector('#shooterChooser [data-n="1"]').click());
    await L.start(p);
    const phase = (re) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('.phase')?.textContent || ''), re, { timeout: 15000 });
    const busy = () => p.$eval('#stopAllBtn', (e) => !e.disabled);
    await phase('^Gatavs');
    await p.waitForTimeout(1500);
    ok('vadības lapa redzama dalībnieka loga lodziņā', await p.isVisible('.shooter .control-inset'));
    const caption = () => p.$eval('.shooter .control-inset b', (e) => e.textContent);
    ok('lodziņā rakstīts, kura lapa un ko tā vada', await caption() === 'Universālā · Visi', await caption());
    ok('otras lapas nav, un norādes nav', !(await p.isVisible('.shooter .control-inset small')));
    const at = () => p.$eval('.shooter .control-inset', (e) => ({ x: e.offsetLeft, y: e.offsetTop }));
    const from = await at(), box = await (await p.$('.shooter .control-inset')).boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
    await p.mouse.move(box.x - 90, box.y + box.height / 2 + 80, { steps: 5 }); await p.mouse.up();
    const to = await at();
    ok('lodziņu var pārbīdīt', to.x < from.x - 40 && to.y > from.y + 40, JSON.stringify([from, to]));
    // Lodziņš sniedzas līdz loga malām: uzraksts pie pašas augšas, apakša pie apakšas.
    const gaps = () => p.evaluate(() => { const v = document.querySelector('.shooter .view-target').getBoundingClientRect(), i = document.querySelector('.shooter .control-inset').getBoundingClientRect(), t = document.querySelector('.shooter .control-inset b').getBoundingClientRect(); return { top: t.top - v.top, left: i.left - v.left, right: v.right - i.right, bottom: v.bottom - i.bottom }; });
    const drag = async (dx, dy) => { const q = await (await p.$('.shooter .control-inset')).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.mouse.move(q.x + q.width / 2 + dx, q.y + q.height / 2 + dy, { steps: 6 }); await p.mouse.up(); };
    await drag(-1500, -900); const nw = await gaps();
    await drag(1500, 900); const se = await gaps();
    ok('lodziņu var aizvilkt līdz visām loga malām', Math.abs(nw.top) <= 2 && Math.abs(nw.left) <= 2 && Math.abs(se.right) <= 2 && Math.abs(se.bottom) <= 2, [nw, se]);
    await drag(-200, -120);
    const width = () => p.$eval('.shooter .control-inset', (e) => e.offsetWidth);
    const first = await width();
    ok('lodziņš sākumā ir divreiz lielāks nekā agrāk', first >= 190, String(first));
    const corner = await (await p.$('.shooter .control-inset i[data-c=sw]')).boundingBox();
    await p.mouse.move(corner.x + 14, corner.y + 14); await p.mouse.down();
    await p.mouse.move(corner.x - 56, corner.y + 104, { steps: 5 }); await p.mouse.up();
    const wider = await width();
    ok('lodziņa izmēru maina ar stūra rokturi', wider > first + 40, `${first} -> ${wider}`);
    const stored = await p.evaluate(() => Object.values(localStorage).find((v) => v.includes('windowControl')) || '');
    ok('lodziņa vieta un izmērs saglabājas', new RegExp(`"w":${wider}\\b`).test(stored), stored.slice(0, 300));
    // Lielajā skatā lapa ir iekrāsota tāpat kā lodziņā, un maza lapa kadrā nepazūd zem kodu cipariem.
    const big = (k, rgb) => p.$eval('.shooter .view-target > canvas, .shooter canvas.view', (c, [k, [r, g, b]]) => {
      const s = window.__sim, f = Math.min(c.width / 1280, c.height / 720), x0 = (c.width - 1280 * f) / 2, y0 = (c.height - 720 * f) / 2;
      const q = s.pos[k], w = q.w * f, h = w * 297 / 210;
      const d = c.getContext('2d').getImageData(x0 + q.x * f - w * 0.2, y0 + q.y * f - w * 0.2, w * 1.4, h + w * 0.4).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 12) n++;
      return n / (w * h);
    }, [k, rgb]);
    const seen = [await big(1, [53, 196, 134]), await big(1, [255, 210, 31])];
    ok('lielajā skatā vadības lapas pogas ir iekrāsotas', seen[0] > 0.03 && seen[1] > 0.03, seen);
    const places = await p.evaluate(() => { const old = window.__sim.pos; window.__sim.pos = [{ x: 300, y: 60, w: 165 }, { x: 760, y: 60, w: 165 }]; return old; });
    await p.waitForTimeout(3500);
    const digits = [await big(0, [255, 176, 32]), await big(1, [255, 176, 32])];
    ok('mazas lapas kodu cipari pielāgojas tās izmēram', digits.every((n) => n > 0.002 && n < 0.05), digits);
    await p.evaluate((old) => { window.__sim.pos = old; }, places);
    await p.waitForTimeout(3500);
    // Lodziņa krāsu daļa: vai redzams konkrētais tonis (zonu kontūras un kodi).
    const has = (rgb) => p.$eval('.shooter .control-inset canvas', (c, [r, g, b]) => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 12) n++;
      return n;
    }, rgb);
    const GREEN = [53, 196, 134], RED = [255, 68, 56], YELLOW = [255, 210, 31], CODES = [255, 176, 32];
    ok('pirms sērijas: sākt zaļš, notīrīt dzeltens', await has(GREEN) > 200 && await has(YELLOW) > 200 && await has(RED) < 50, [await has(GREEN), await has(YELLOW), await has(RED)]);
    const codes = await has(CODES);
    await p.evaluate(() => { const g = document.querySelector('#guidesBtn'); g.click(); });
    await p.waitForTimeout(300);
    const off = await has(CODES);
    ok('stūru kodus lodziņā slēdz kopējais slēdzis', codes > 100 && off < codes / 4, `${codes} -> ${off}`);
    await p.evaluate(() => document.querySelector('#guidesBtn').click());
    // Sarkanā maska: tumšākā skatā tās nav, pārgaismotā (lampa uz lapas) ir.
    const reddish = () => p.$eval('.shooter .control-inset canvas', (c) => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] - d[i + 1] > 35 && d[i] - d[i + 2] > 10 && Math.abs(d[i + 1] - d[i + 2]) < 60) n++;
      return n / (d.length / 4);
    });
    const calm = await reddish();
    await p.evaluate(() => { const a = window.__sim.mm(1, 25, 75), z = window.__sim.mm(1, 185, 230); window.__sim.lamp = { x: a.x, y: a.y, w: z.x - a.x, h: z.y - a.y }; });
    await p.waitForTimeout(1200);
    const lit = await reddish();
    await p.screenshot({ path: `${__dirname}/shots/vadibas-maska.png` });
    ok('pārgaismota lapa lodziņā kļūst sarkana', lit > calm * 2 && lit > 0.2, `${calm} -> ${lit}`);
    await p.evaluate(() => { window.__sim.lamp = null; });
    await p.waitForTimeout(3500);
    // Poga nostrādā ar diviem trāpījumiem pēc kārtas.
    const press = (mx, my) => p.evaluate(async ([x, y]) => { for (let i = 0; i < 2; i++) { await window.__sim.shot(1, x, y, 200); await new Promise((r) => setTimeout(r, 250)); } }, [mx, my]);
    const counts = () => p.evaluate(() => { // cipari, ko starts parāda dalībnieka logā
      window.__phases = [];
      clearInterval(window.__phaseTimer);
      window.__phaseTimer = setInterval(() => { const x = document.querySelector('.phase').textContent; if (window.__phases.at(-1) !== x) window.__phases.push(x); }, 50);
    });
    await counts();
    await p.evaluate(() => { document.querySelector('#toasts').replaceChildren(); return window.__sim.shot(1, 62, 150, 200); });
    await p.waitForFunction(() => /vēlreiz/.test(document.querySelector('#toasts').textContent), null, { timeout: 3000 });
    ok('pēc pirmā trāpījuma prasa otru un neko nesāk', !(await busy()));
    await p.screenshot({ path: `${__dirname}/shots/vadibas-vel-1.png` });
    await p.waitForTimeout(3600);
    ok('bez otrā trāpījuma nekas nenotiek', !(await busy()));
    await press(62, 150);
    await phase('Šauj');
    ok('šāviens pa „SĀKT” sāk sēriju', true);
    const bySheet = (await p.evaluate(() => window.__phases)).join('|');
    ok('pirms sērijas ir starta atskaite', /Atskaite/.test(bySheet), bySheet);
    await p.waitForTimeout(200);
    ok('sērijas laikā poga ir sarkana (apturēt)', await has(RED) > 200 && await has(GREEN) < 50, [await has(RED), await has(GREEN)]);
    await p.screenshot({ path: `${__dirname}/shots/vadibas-lodzins.png` });
    await p.waitForTimeout(700);
    await p.evaluate(() => window.__sim.shot(0, 105, 148.5));
    await p.waitForTimeout(2800);
    await press(148, 150);
    ok('„NOTĪRĪT” sērijas laikā sēriju nedzēš', await busy());
    await p.waitForTimeout(2800);
    await press(62, 150);
    // Kopš 0.53.0 tāpat kā poga: pirmais aptur, otrs pabeidz apturēto.
    await phase('Pauze');
    ok('šāviens pa „APTURĒT” aptur sēriju', true);
    await p.waitForTimeout(2800);
    await press(62, 150);
    await p.waitForFunction(() => document.querySelector('#stopAllBtn').disabled, null, { timeout: 8000 });
    ok('otrs šāviens pabeidz apturēto', true);
    await p.waitForTimeout(2800);
    await press(148, 150);
    await phase('^Gatavs');
    ok('šāviens pa „NOTĪRĪT” notīra', true);
    // Ar „tvert ap mērķi” šāviens pa vadības lapu dalībniekam neskaitās, blakus tai skaitās.
    await p.click('#startAllBtn');
    await phase('Šauj');
    const text = () => p.$eval('.shooter .phase', (e) => e.textContent);
    await p.waitForTimeout(1500);
    const before = await text();
    await p.evaluate(() => window.__sim.shot(1, 105, 280, 200, 5, '#ff2a2a'));
    const onSheet = await text();
    ok('šāviens pa vadības lapu dalībniekam neskaitās', onSheet === before, `${before} -> ${onSheet}`);
    await p.evaluate(() => window.__sim.shot(0, -60, 150, 200, 5, '#ff2a2a'));
    await p.waitForTimeout(600);
    ok('šāviens garām blakus mērķim skaitās', (await text()) !== before, await text());
    await p.screenshot({ path: `${__dirname}/shots/merki-vadiba.png` });
    // Iestatījums „1 trāpījums”: sākumā 2; pārslēdz sērijas laikā, un poga nostrādā ar pirmo.
    const hitsOn = (n) => p.evaluate((x) => ['ctlHitsSet', 'ctlHitsSolo'].every((id) => document.querySelector(`#${id} [data-hits="${x}"]`).getAttribute('aria-pressed') === 'true'), n);
    ok('trāpījumu skaits sākumā ir 2', await hitsOn(2));
    ok('pie trāpījumu skaita ir jautājuma zīme', await p.locator('#ctlHitsSet').evaluate((n) => { let x = n.previousElementSibling; while (x && x.tagName !== 'H3') x = x.previousElementSibling; return !!x?.querySelector('.tip-btn'); }));
    await p.evaluate(() => document.querySelector('#ctlHitsSet [data-hits="1"]').click());
    ok('izvēle „1 trāpījums” redzama abās vietās un saglabāta', await hitsOn(1) && await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).ui.controlHits === 1));
    await p.waitForTimeout(2800);
    await p.evaluate(() => { document.querySelector('#toasts').replaceChildren(); return window.__sim.shot(1, 62, 150, 200); });
    await phase('Pauze');
    ok('ar 1 trāpījumu poga nostrādā uzreiz un otru neprasa', !/vēlreiz/.test(await p.textContent('#toasts')));
    await p.goto(url('targets/generator.html?t=control')); await p.waitForSelector('.sheet');
    const paper = await p.textContent('.sheet');
    ok('drukas lapā ir izvēlētais skaits', /TRĀPI 1×/.test(paper) && /vienreiz/.test(paper) && !/2×/.test(paper), paper);
    await p.screenshot({ path: `${__dirname}/shots/vadibas-druka-1.png` });
    noErrors(p);

    const one = await page(b, { width: 1000, height: 1400 });
    await one.goto(url('targets/generator.html?c=2')); await one.waitForSelector('.sheet');
    await one.addStyleTag({ content: '.bar{display:none}' });
    const own = 'data:image/png;base64,' + (await (await one.$('.sheet')).screenshot()).toString('base64');
    const q = await page(b);
    await q.goto(url('#/iestatijumi')); await L.enter(q);
    await q.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await q.evaluate(([x, y, z]) => window.__sim.load([x, y, z], [{ x: 40, y: 80, w: 320 }, { x: 420, y: 80, w: 320 }, { x: 860, y: 120, w: 320 }]), [L.sheets[0], L.sheets[1], own]);
    await q.evaluate(() => document.querySelector('#shooterChooser [data-n="2"]').click());
    await L.start(q);
    const phases = () => q.$$eval('.shooter .phase', (all) => all.map((e) => e.textContent));
    await q.waitForFunction(() => [...document.querySelectorAll('.shooter .phase')].every((e) => e.textContent.startsWith('Gatavs')), null, { timeout: 20000 });
    await q.waitForTimeout(1500);
    const shown = await q.$$eval('.shooter', (all) => all.map((e) => e.querySelector('.control-inset:not(.hidden)') !== null));
    ok('2. dalībnieka lapas lodziņš tikai viņa logā', !shown[0] && shown[1], shown);
    ok('2. lapas uzraksts nosauc dalībnieku', await q.$eval('.shooter:nth-child(2) .control-inset b', (e) => e.textContent) === 'Lapa 2 · Dalībnieks 2');
    await q.evaluate(async () => { for (let i = 0; i < 2; i++) { await window.__sim.shot(2, 62, 150, 200); await new Promise((r) => setTimeout(r, 250)); } });
    await q.waitForFunction(() => document.querySelectorAll('.shooter .phase')[1].textContent.startsWith('Šauj'), null, { timeout: 15000 });
    ok('2. dalībnieka lapa sāk tikai viņa sēriju', (await phases())[0].startsWith('Gatavs'), await phases());
    noErrors(q);

    const r = await page(b);
    await r.goto(url('#/iestatijumi')); await L.enter(r);
    await r.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await r.evaluate(([x, y, z]) => window.__sim.load([x, y, z], [{ x: 40, y: 80, w: 320 }, { x: 420, y: 80, w: 320 }, { x: 860, y: 120, w: 320 }]), [L.sheets[1], control, own]);
    await r.evaluate(() => document.querySelector('#shooterChooser [data-n="2"]').click());
    await L.start(r);
    await r.waitForSelector('.shooter:nth-child(2) .control-inset small:not(:empty)', { timeout: 20000 });
    const both = await r.$$eval('.shooter:nth-child(2) .control-inset :is(b,small)', (e) => e.map((x) => x.textContent));
    ok('divas lapas: rāda savu un nosauc otru', both.join('|') === 'Lapa 2 · Dalībnieks 2|Arī: Universālā · Visi', both);
    await r.screenshot({ path: `${__dirname}/shots/vadibas-divas.png` });
    noErrors(r);

    // Vingrinājums: starts no lapas un ar pogu ir viens un tas pats, ar atskaiti. Šauj viens, tāpēc der arī cita dalībnieka lapa.
    const three = await page(b, { width: 1000, height: 1400 });
    await three.goto(url('targets/generator.html?c=3')); await three.waitForSelector('.sheet');
    await three.addStyleTag({ content: '.bar{display:none}' });
    const other = 'data:image/png;base64,' + (await (await three.$('.sheet')).screenshot()).toString('base64');
    const c = await L.ctx(b, { width: 1366, height: 768 });
    await c.addInitScript(() => localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {} })));
    const d = await c.newPage();
    d.errs = [];
    d.on('pageerror', (e) => d.errs.push(e.message));
    await d.goto(url('#/vingrinajumi')); await d.waitForSelector('#intro', { state: 'detached' });
    await d.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await d.evaluate(([x, y]) => window.__sim.load([x, y], [{ x: 60, y: 80, w: 380 }, { x: 600, y: 80, w: 380 }]), [L.sheets[0], other]);
    await d.click('#exList [data-ex=grouping]'); await d.click('#safetyOk');
    await d.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await d.waitForSelector('.control-inset:not(.hidden)', { timeout: 20000 });
    await d.evaluate(() => {
      window.__steps = [];
      new MutationObserver(() => { const x = document.querySelector('.drill-message').dataset.phase; if (window.__steps.at(-1) !== x) window.__steps.push(x); }).observe(document.querySelector('.drill-message'), { attributes: true });
    });
    const steps = async (act) => {
      await d.waitForTimeout(3000);
      await d.evaluate(() => { window.__steps.length = 0; });
      const from = Date.now();
      await act();
      await d.waitForFunction(() => window.__steps.includes('go'), null, { timeout: 15000 });
      const out = await d.evaluate(() => window.__steps.join('>')), ms = Date.now() - from;
      await d.click('#drillStop');
      return { out, ms };
    };
    const byButton = await steps(() => d.click('#drillStart'));
    const bySheetDrill = await steps(() => d.evaluate(async () => { await window.__sim.shot(1, 62, 150, 200); await new Promise((r) => setTimeout(r, 250)); await window.__sim.shot(1, 62, 150, 200); }));
    ok('viens dalībnieks: der jebkura vadības lapa', await d.$eval('.control-inset b', (e) => e.textContent) === 'Lapa 3 · Visi');
    ok('vingrinājumu ar pogu sāk ar atskaiti', byButton.out === 'count>go' && byButton.ms > 2800, byButton);
    ok('vingrinājumu no vadības lapas sāk ar to pašu atskaiti', bySheetDrill.out === byButton.out && bySheetDrill.ms > 2800, bySheetDrill);
    // Mērķis aizvākts: lapa pasaka iemeslu un neko nesāk.
    await d.evaluate(() => { window.__sim.pos = [{ x: 3000, y: 80, w: 380 }, { x: 600, y: 80, w: 380 }]; });
    await d.waitForFunction(() => document.querySelector('#drillStart').disabled, null, { timeout: 15000 });
    await d.waitForTimeout(3000);
    await d.evaluate(() => { document.querySelector('#toasts').replaceChildren(); window.__sim.shot(1, 62, 150, 200); });
    await d.waitForFunction(() => /Parādi kamerai/.test(document.querySelector('#toasts').textContent), null, { timeout: 5000 });
    ok('ja sākt nevar, lapa pasaka iemeslu', !/sākt\./.test(await d.$eval('#toasts', (e) => e.textContent)));
    noErrors(d);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | ${e.message}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
