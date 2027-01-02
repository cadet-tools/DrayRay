// Ceļvedis: katru scenāriju iziet kā lietotājs, spiežot īstās izceltās pogas. Imitēta kamera.
// Lietojums: node celvedis.cjs <ports>   (VERBOSE=1 rāda katru soli)
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port] = process.argv.slice(2);
const base = `http://127.0.0.1:${port}/`;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} celvedis | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// Gredzens redzams, kartīte ekrānā un neaizsedz gredzena vidu (tur lietotājs spiež).
const look = (p) => p.evaluate(() => {
  const ring = document.querySelector('.tour-ring'), c = document.querySelector('.tour-card').getBoundingClientRect();
  const r = ring.getBoundingClientRect();
  const x = (r.left + r.right) / 2, y = (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2;
  return {
    ring: !ring.hidden, x, y,
    card: c.left >= 0 && c.top >= 0 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1,
    free: ring.hidden || !document.elementFromPoint(x, y)?.closest('.tour'),
    wide: document.documentElement.scrollWidth <= innerWidth + 1,
    text: document.querySelector('.tour-do').textContent
  };
});

// Gaida, līdz kartīte rāda n. soli un ir izlēmusi, vai elements ir redzams.
const at = async (p, n) => {
  await p.waitForFunction((n) => { const c = document.querySelector('.tour-card'); return c?.dataset.step === String(n) && c.dataset.mode !== 'wait'; }, n);
  await p.waitForTimeout(300);
  return p.getAttribute('.tour-card', 'data-mode');
};

async function open(b, { vp, role, lang, extra = {} }) {
  const c = await L.ctx(b, vp, extra);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '#/celvedis');
  await p.waitForSelector('#boot', { state: 'detached' });
  await L.lang(p, lang);
  if (role && !extra.isMobile) {
    await p.evaluate(() => { location.hash = '#/kas'; });
    await p.click(`#setup [data-role=${role}]`);
  }
  await p.evaluate(() => { location.hash = '#/celvedis'; });
  await p.waitForSelector('.tour-blocks');
  return { c, p, errs };
}

async function walk(p, name, id) {
  await p.click(`#infoBody [data-start="${id}"]`);
  await p.waitForSelector('.tour-card');
  const problems = [], modes = [];
  for (let n = 0; n < 30; n++) {
    let mode;
    try { mode = await at(p, n); } catch (e) {
      problems.push({ n, stuck: await p.evaluate(() => document.querySelector('.tour-card')?.outerHTML) });
      break;
    }
    // Drošības apstiprinājums kļūst aktīvs pēc īsas animācijas.
    if (mode === 'off') mode = await p.waitForSelector('.tour-card[data-mode=ok]', { timeout: 6000 }).then(() => 'ok', () => 'off');
    modes.push(mode);
    if (mode === 'end') break;
    const s = await look(p);
    if (process.env.VERBOSE) console.log(name, id, n, mode, s.ring, s.text);
    if (!s.card || !s.free || !s.wide) problems.push({ n, mode, ...s });
    if (!['ok', 'off', 'lost'].includes(mode)) problems.push({ n, mode, text: s.text });
    if (process.env.SHOTS) await p.screenshot({ path: `${__dirname}/shots/celvedis-${name}-${id}-${n}.png` });
    // Kartītes pogām un tekstam jābūt salasāmiem arī logu un izvēlnes iekšā.
    if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: axe });
    const faint = await p.evaluate(async () => (await window.axe.run('.tour-card', { runOnly: ['color-contrast'] })).violations.flatMap((v) => v.nodes.map((x) => x.html)));
    if (faint.length) problems.push({ n, faint });
    const act = await p.evaluate(async ([id, n]) => {
      const x = (await import('./src/tour/content.js')).SCENARIOS.find((s) => s.id === id);
      // Ja priekšā ir vides maiņa, soļu numuri ir nobīdīti par diviem.
      const lead = Number(document.querySelector('.tour-head small').textContent.split('/').pop()) - x.steps.length;
      return n < lead ? 'click' : x.steps[n - lead].act;
    }, [id, n]);
    const skip = () => p.click('.tour-card [data-tour=next]');
    if (mode !== 'ok' || act === 'see') await skip();
    else if (act === 'all') {
      // Obligātie lauki: tālāk drīkst tikai tad, kad atzīmēti visi.
      const boxes = await p.$$('#safetyChecks input');
      for (const [i, box] of boxes.entries()) {
        const held = await p.isDisabled('.tour-card [data-tour=next]') && Number(await p.getAttribute('.tour-card', 'data-step')) === n;
        const said = await p.textContent('.tour-note');
        if (!held || !said.includes(String(boxes.length - i))) problems.push({ n, i, held, said });
        if (i === 1) { await p.click('#prepSteps [data-step=list]'); await p.waitForTimeout(400); if (Number(await p.getAttribute('.tour-card', 'data-step')) !== n) problems.push({ n, jumped: true }); await p.click('#prepSteps [data-step=safety]'); await p.waitForTimeout(400); }
        await box.check(); await p.waitForTimeout(350);
      }
    } else if (act === 'click') await p.mouse.click(s.x, s.y);
    else {
      // Izvēle: maina izcelto sarakstu vai nospiež tā, kas ir gredzena vidū.
      const value = await p.evaluate(([x, y]) => {
        const e = document.elementFromPoint(x, y);
        const select = e.closest('select') || e.querySelector('select');
        if (!select) return null;
        select.id ||= 'tourTestSelect';
        return { id: select.id, value: select.options[select.options.length - 1].value };
      }, [s.x, s.y]);
      if (value) await p.selectOption(`#${value.id}`, value.value);
      else await p.mouse.click(s.x, s.y);
      await p.waitForTimeout(350);
      if (Number(await p.getAttribute('.tour-card', 'data-step')) === n) await skip();
    }
  }
  const lost = modes.filter((m) => m === 'lost').length;
  ok(`${name}: „${id}” iziets līdz galam`, modes.at(-1) === 'end' && !problems.length, { modes, problems });
  ok(`${name}: „${id}” nepazaudē vietu`, lost <= 1, { modes });
  if (modes.at(-1) === 'end') await p.click('.tour-card [data-tour=other]');
  else await p.click('.tour-card [data-tour=close]');
}

async function full(b, cfg) {
  const { name } = cfg;
  const { c, p, errs } = await open(b, cfg);
  const ids = await p.$$eval('#infoBody .tour-blocks [data-start]', (l) => l.map((e) => e.dataset.start));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok(`${name}: scenāriji pieejami`, ids.length >= (cfg.extra ? 7 : 10), ids);
  ok(`${name}: sākumā 0%`, (await p.textContent('.tour-total>b')) === '0%');
  ok(`${name}: bez horizontālas ritināšanas`, await wide());
  await p.addScriptTag({ content: axe });
  const found = await p.evaluate(async () => (await window.axe.run('#info')).violations.map((v) => v.id));
  ok(`${name}: pieejamība`, !found.length, found);
  await p.screenshot({ path: `${__dirname}/shots/celvedis-${name}.png`, fullPage: true });
  for (const id of process.env.ONLY ? [process.env.ONLY] : ids) {
    // Katru scenāriju sāk ar svaigu lapu, lai iepriekšējā izvēles neietekmē.
    await p.goto(base + '#/celvedis');
    await p.reload();
    await p.waitForSelector('.tour-blocks');
    await walk(p, name, id);
  }
  await p.goto(base + '#/celvedis');
  await p.reload();
  await p.waitForSelector('.tour-blocks');
  ok(`${name}: pēc visiem 100%`, (await p.textContent('.tour-total>b')) === '100%', await p.textContent('.tour-total>b'));
  ok(`${name}: nav JS kļūdu`, !errs.length, errs);
  await c.close();
}

// Lauks „Ko gribi izdarīt?”, mazais logs „?”, paslēpšana un atjaunošana pēc pārlādes.
async function extras(b, cfg) {
  const { name, lang } = cfg;
  const { c, p, errs } = await open(b, cfg);
  const found = async (text) => { await p.fill('#tourAsk', text); return p.$$eval('#infoBody .found [data-start]', (l) => l.map((e) => e.dataset.start)); };
  for (const [lv, en, id] of [['gribu izdrukāt mērķus', 'print targets', 'print'], ['pieslēgt telefonu', 'connect my phone', 'phone'], ['nestrādā', 'not working', 'help']]) {
    const text = lang === 'en' ? en : lv;
    const got = await found(text);
    ok(`${name}: „${text}” atrod scenāriju`, got.includes(id), got);
  }
  ok(`${name}: nezināmam tekstam pasaka, ka neatrada`, !(await found('qqqq zzzz')).length && (await p.isVisible('.tour-answer p')));
  await p.fill('#tourAsk', '');
  ok(`${name}: tukšā laukā piemēri`, (await p.$$('.tour-examples button')).length === 3);

  await p.click('#guideBtn');
  ok(`${name}: „?” atver logu ar lauku`, await p.isVisible('#guideDlg #tourAskDlg'));
  await p.screenshot({ path: `${__dirname}/shots/celvedis-${name}-logs.png` });
  await p.click('#guideDlg [data-start=tour]');
  await at(p, 0);
  await p.click('.tour-card [data-tour=next]');
  await at(p, 1);
  await p.reload();
  ok(`${name}: pēc pārlādes turpina to pašu soli`, (await at(p, 1)) !== 'end');
  await p.click('.tour-card [data-tour=hide]');
  ok(`${name}: paslēptu atstāj tikai pogu`, (await p.isHidden('.tour-ring')) && (await p.isVisible('.tour-card [data-tour=unhide]')));
  await p.click('.tour-card [data-tour=unhide]');
  await p.click('.tour-card [data-tour=back]');
  await at(p, 0);
  await p.click('.tour-card [data-tour=close]');
  ok(`${name}: aizvērts paliek aizvērts`, !(await p.$('.tour')));
  await p.reload();
  await p.waitForSelector('#boot', { state: 'detached' });
  ok(`${name}: pēc pārlādes neatgriežas`, !(await p.$('.tour')));
  ok(`${name}: nav JS kļūdu`, !errs.length, errs);
  await c.close();
}

// Visos tekstos ir abas valodas.
async function texts(b) {
  const { c, p } = await open(b, { vp: { width: 1366, height: 768 }, lang: 'lv' });
  const missing = await p.evaluate(async () => {
    const { SCENARIOS, BLOCKS } = await import('./src/tour/content.js');
    const pairs = [...BLOCKS.map((x) => x[1]), ...SCENARIOS.flatMap((x) => [x.title, x.goal, ...x.steps.flatMap((s) => [s.do, s.why, ...(s.miss ? [s.miss] : [])])])];
    return pairs.filter((x) => x.length !== 2 || !x[0] || !x[1] || (x[0] === x[1] && !/^DRYRAY/.test(x[0])));
  });
  ok('teksti latviski un angliski', !missing.length, missing);
  await c.close();
}

(async () => {
  const b = await L.launch();
  const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  try {
    await texts(b);
    await extras(b, { name: 'dators-meklet', vp: { width: 1366, height: 768 }, role: 'solo', lang: 'lv' });
    await extras(b, { name: 'telefons-meklet', vp: { width: 320, height: 568 }, role: 'solo', lang: 'en', extra: phone });
    await full(b, { name: 'dators-pats', vp: { width: 1366, height: 768 }, role: 'solo', lang: 'lv' });
    await full(b, { name: 'dators-vaditajs', vp: { width: 1366, height: 768 }, role: 'instructor', lang: 'en' });
    await full(b, { name: 'telefons', vp: { width: 390, height: 844 }, role: 'solo', lang: 'lv', extra: phone });
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
