// Ceļvedis: sākuma ekrāns un „Pirmā iepazīšanās” datorā un telefonā, abās vidēs un valodās. Imitēta kamera.
// Lietojums: node celvedis.cjs <ports>
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port] = process.argv.slice(2);
const base = `http://127.0.0.1:${port}/`;
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} celvedis | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// Izceltais elements redzams, un kartīte to neaizsedz pilnībā un neiziet no ekrāna.
const look = (p) => p.evaluate(() => {
  const box = (s) => document.querySelector(s).getBoundingClientRect();
  const hole = box('.tour-hole'), card = box('.tour-card');
  const covered = Math.max(0, Math.min(hole.right, card.right) - Math.max(hole.left, card.left)) * Math.max(0, Math.min(hole.bottom, card.bottom) - Math.max(hole.top, card.top));
  return {
    hole: hole.width > 20 && hole.height > 20 && hole.top < innerHeight && hole.bottom > 0,
    card: card.left >= 0 && card.top >= 0 && card.right <= innerWidth + 1 && card.bottom <= innerHeight + 1,
    free: 1 - covered / (hole.width * hole.height)
  };
});

async function run(b, { name, vp, role, lang, extra = {} }) {
  const c = await L.ctx(b, vp, extra);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '#/celvedis');
  await p.waitForSelector('#boot', { state: 'detached' });
  await L.lang(p, lang);
  if (role) {
    await p.evaluate(() => { location.hash = '#/kas'; });
    if (!extra.isMobile) await p.click(`#setup [data-role=${role}]`);
    await p.evaluate(() => { location.hash = '#/celvedis'; });
  } else {
    ok(`${name}: bez vides piedāvā to izvēlēties`, await p.isVisible('[data-topic=first] a[data-route=kas]'));
    return c.close();
  }
  await p.waitForSelector('.tour-topics');
  ok(`${name}: septiņas tēmas`, (await p.$$('.tour-topic')).length === 7);
  ok(`${name}: sākumā 0%`, (await p.textContent('.tour-total>b')) === '0%');
  ok(`${name}: nepabeigtajām tēmām žetons`, (await p.$$('.tour-topic:not(.first) .wip')).length === 6);
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok(`${name}: bez horizontālas ritināšanas`, await wide());
  await p.addScriptTag({ content: axe });
  const found = await p.evaluate(async () => (await window.axe.run('#info')).violations.map((v) => v.id));
  ok(`${name}: pieejamība`, !found.length, found);
  await p.screenshot({ path: `${__dirname}/shots/celvedis-${name}.png`, fullPage: true });

  // Salīdzina saturu, ne atslēgu secību.
  const results = () => p.evaluate(() => {
    const norm = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(norm) : Object.fromEntries(Object.keys(v).sort().map((k) => [k, norm(v[k])]))) : v);
    const parse = (s) => { try { return norm(JSON.parse(s)); } catch (_) { return s; } };
    return JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== 'dryray.celvedis').sort().map(([k, v]) => [k, parse(v)]));
  });
  const before = await results();
  await p.click('[data-topic=first] button');
  for (let n = 1; n <= 5; n++) {
    await p.waitForSelector('#tourDlg[open]');
    await p.waitForFunction((x) => document.querySelector('.tour-count')?.textContent.includes(` ${x} `), n);
    const s = await look(p);
    ok(`${name}: ${n}. solī elements izcelts un kartīte ekrānā`, s.hole && s.card && s.free > 0.3, s);
    await p.screenshot({ path: `${__dirname}/shots/celvedis-${name}-${n}.png` });
    await p.click('.tour-actions .go');
    if (n === 2) { // Aizver vidū: progress paliek arī pēc pārlādes.
      await p.waitForFunction(() => document.querySelector('.tour-count')?.textContent.includes(' 3 '));
      await p.keyboard.press('Escape');
      await p.waitForSelector('#info[data-route=celvedis]:not(.hidden)');
      await p.reload();
      await p.waitForSelector('.tour-topics');
      ok(`${name}: pēc aizvēršanas un pārlādes 40%`, (await p.textContent('.tour-total>b')) === '40%', await p.textContent('.tour-total>b'));
      await p.click('[data-topic=first] button');
    }
  }
  await p.waitForSelector('#info[data-route=celvedis]:not(.hidden)');
  ok(`${name}: pēc pabeigšanas 100% un „Atkārtot”`, (await p.textContent('.tour-total>b')) === '100%' && !(await p.$('#tourDlg')));
  ok(`${name}: citus datus ceļvedis nemaina`, before === await results(), { before, after: await results() });
  ok(`${name}: nav JS kļūdu`, !errs.length, errs);
  await c.close();
}

(async () => {
  const b = await L.launch();
  try {
    const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
    await run(b, { name: 'bez-vides', vp: { width: 1366, height: 768 }, lang: 'lv' });
    await run(b, { name: 'dators-pats', vp: { width: 1366, height: 768 }, role: 'solo', lang: 'lv' });
    await run(b, { name: 'dators-vaditajs', vp: { width: 1366, height: 768 }, role: 'instructor', lang: 'en' });
    await run(b, { name: 'telefons', vp: { width: 390, height: 844 }, role: 'solo', lang: 'lv', extra: phone });
    await run(b, { name: 'telefons-mazs', vp: { width: 320, height: 568 }, role: 'solo', lang: 'en', extra: phone });
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
