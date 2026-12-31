// Balss komandas (K-10) ar IMITĒTU kameru un imitētu runas dzini: ko un kad saka; īstu balsi tas nepārbauda.
// Lietojums: node balss.cjs <ports> <grupa>: iestatijumi serija dalibnieki signals
const path = require('path');
const fs = require('fs');
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const LV = { name: 'Lāsma', lang: 'lv-LV', localService: true, voiceURI: 'lv-local' }, EN = { name: 'Anna', lang: 'en-GB', localService: true, voiceURI: 'en-local' };
const NET = { name: 'Everita', lang: 'lv-LV', localService: false, voiceURI: 'lv-net' }, DE = { name: 'Hans', lang: 'de-DE', localService: true, voiceURI: 'de' };

async function open(b, { voices = [LV, EN], on = true, name, lang = 'lv', width = 1366, height = 768, role = 'solo', route = '', speech = true, muted = false, sheets = 1 } = {}) {
  const c = await L.ctx(b, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
  await c.addInitScript(([list, set, l, who, has]) => {
    if (!localStorage.getItem('dryray_lang')) {
      localStorage.setItem('dryray_lang', l);
      localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: who, setup: {}, ui: set }));
    }
    window.__said = [];
    const synth = Object.assign(new EventTarget(), { getVoices: () => window.__voices || list, speak: (u) => window.__said.push({ text: u.text, voice: u.voice.voiceURI, volume: u.volume, at: performance.now() }), cancel: () => window.__said.push({ cancel: true, at: performance.now() }) });
    Object.defineProperty(window, 'speechSynthesis', { value: has ? synth : undefined, configurable: true });
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  }, [voices, { voice: on, voiceName: name, muted }, lang, role, speech]);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' && /Nav teksta/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/#/${route}`);
  await p.waitForSelector('#intro', { state: 'detached' });
  if (sheets) await p.evaluate(([u, n]) => window.__sim.load(u, n === 1 ? [{ x: 420, y: 20, w: 400 }] : [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), [L.sheets.slice(0, sheets), sheets]);
  return p;
}
const said = (p) => p.evaluate(() => window.__said.filter((x) => x.text).map((x) => x.text));
const clear = (p) => p.evaluate(() => { window.__said.length = 0; });
const heard = (p, text) => p.waitForFunction((x) => window.__said.some((s) => s.text === x), text, { timeout: 15000 }).then(() => true, () => false);
const shot = (p, k = 0, dx = 0) => p.evaluate(([n, x]) => window.__sim.shot(n, 105 + x, 148.5), [k, dx]);
const noErrors = (p) => ok('nav JS kļūdu un trūkstošu tekstu', !p.errs.length, p.errs);
const page = '.settings-page [data-voice]';
const cv = (p) => p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });

const G = {
  async iestatijumi(b) {
    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 390, 844]]) {
      const p = await open(b, { on: null, lang, width, height, route: 'iestatijumi', voices: [DE, NET, EN, LV], sheets: 0 });
      ok(`${lang}: sākumā izslēgta`, await p.getAttribute(`${page} [data-do=voice]`, 'aria-pressed') === 'false' && !(await p.isVisible(`${page} .voice-more>select`)));
      await p.click(`${page} [data-do=voice]`);
      const list = await p.$$eval(`${page} .voice-more>select option`, (o) => o.map((x) => x.textContent));
      ok(`${lang}: izvēlē tikai LV un EN balsis, savas valodas pirmās, tiešsaistes ar norādi`, list.length === 4 && (lang === 'lv' ? /Lāsma/.test(list[1]) && /Everita.*internetu/.test(list[2]) : /Anna/.test(list[1]) && /needs internet/.test(list[3])), list);
      await p.click(`${page} [data-do=voice-test]`);
      ok(`${lang}: „Noklausīties” ar ierīces balsi`, (await said(p)).join() === (lang === 'lv' ? 'Sagatavoties!' : 'Stand by!') && await p.evaluate(() => window.__said.at(-1).voice) === (lang === 'lv' ? 'lv-local' : 'en-local'));
      ok(`${lang}: nekas neiziet ārpus lapas`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
      await p.locator(page).scrollIntoViewIfNeeded();
      await p.screenshot({ path: path.join(__dirname, `shots/balss-${lang}.png`) });
      await p.selectOption(`${page} .voice-more>select`, 'en-local');
      await p.reload(); await p.waitForSelector('#intro', { state: 'detached' });
      ok(`${lang}: izvēle paliek pēc pārlādes`, await p.getAttribute(`${page} [data-do=voice]`, 'aria-pressed') === 'true' && await p.inputValue(`${page} .voice-more>select`) === 'en-local');
      await p.click(`${page} [data-do=voice-test]`);
      ok(`${lang}: komandas valoda ir balss valoda`, (await said(p)).join() === 'Stand by!');
      noErrors(p);
      await p.context().close();
    }
    const n = await open(b, { route: 'iestatijumi', voices: [EN, NET], sheets: 0 });
    ok('bez latviešu balss to pasaka un tiešsaistes balsi pats neizvēlas', /nav latviešu balss/.test(await n.textContent(`${page}>.hint`)) && await n.isDisabled(`${page} [data-do=voice-test]`));
    await n.evaluate((v) => { window.__voices = [v]; window.speechSynthesis.dispatchEvent(new Event('voiceschanged')); }, LV);
    ok('balsis, kas ielādējas vēlāk, pamana', await n.isEnabled(`${page} [data-do=voice-test]`));
    const u = await open(b, { route: 'iestatijumi', speech: false, on: false, sheets: 0 });
    await u.click(`${page} [data-do=voice]`);
    ok('pārlūkā bez runas piedāvā ierakstīt savu balsi', await u.isVisible(`${page} [data-do=own-rec-fire]`) && /nav savas balss/.test(await u.textContent(`${page}>.hint`)));
    noErrors(u);
  },
  async serija(b) {
    const run = async (opt) => {
      const p = await open(b, opt);
      await cv(p);
      await p.click('#trainBtn'); await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk');
      await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 30000 });
      await clear(p);
      await p.click('#soloStart');
      await p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && !document.querySelector('#trainPause').disabled);
      return p;
    };
    const p = await run({});
    const first = await p.evaluate(() => window.__said);
    ok('pirms atskaites „Sagatavoties”, pie starta signāla balss apklust', first.filter((x) => x.text).map((x) => x.text).join() === 'Sagatavoties!' && first.at(-1).cancel, first);
    ok('pēc signāla „Uguni”', await heard(p, 'Uguni!'), await said(p));
    ok('skaļums kā signāliem', first.find((x) => x.text).volume === 0.9, first);
    await p.click('#trainPause'); await p.click('#trainPause');
    ok('pauze un turpināt', (await said(p)).slice(2).join() === 'Pauze.,Uguni!', await said(p));
    await p.waitForTimeout(400);
    for (let i = 0; i < 5; i++) await shot(p);
    ok('beigās „Šaušana pabeigta”', await heard(p, 'Šaušana pabeigta.'), await said(p));
    noErrors(p);
    await p.context().close();
    const s = await run({});
    await s.click('#trainStop');
    ok('apturot „Stop”', await heard(s, 'Stop!'), await said(s));
    await s.context().close();
    for (const [name, opt] of [['izslēgta balss', { on: false }], ['izslēgta skaņa', { muted: true }], ['nav balss', { voices: [NET] }]]) {
      const q = await run(opt);
      ok(`${name}: treniņš sākas un neko nesaka`, !(await said(q)).length, await said(q));
      noErrors(q);
      await q.context().close();
    }
  },
  async dalibnieki(b) {
    const p = await open(b, { sheets: 2 });
    await cv(p);
    await p.click('#trainBtn'); await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk');
    await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 30000 });
    await p.click('#soloTogether [data-n="2"]');
    await p.waitForFunction(() => document.querySelectorAll('.shooter').length === 2 && [...document.querySelectorAll('.phase')].every((x) => x.textContent === 'Gatavs'));
    await clear(p);
    await p.click('#startAllBtn'); await p.waitForTimeout(3900);
    ok('vienam startam viena komanda', (await said(p)).join() === 'Sagatavoties!,Uguni!', await said(p));
    for (let i = 0; i < 5; i++) await shot(p, 0, i * 12);
    await p.waitForTimeout(2200);
    ok('kamēr otrs šauj, beigas neizsauc', (await said(p)).length === 2, await said(p));
    for (let i = 0; i < 5; i++) await shot(p, 1, i * 12);
    ok('kad beidz visi, izsauc vienu reizi', await heard(p, 'Šaušana pabeigta.') && (await said(p)).length === 3, await said(p));
    noErrors(p);
  },
  async signals(b) {
    const p = await open(b, {});
    await cv(p);
    await p.evaluate(() => { Math.random = () => 0; location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=signal]');
    if (await p.$('.drill-dialog')) await p.click('.drill-dialog button[value=ok]');
    await p.click('#safetyOk');
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await clear(p);
    await p.click('#drillStart');
    await p.waitForFunction(() => document.querySelector('.drill-message')?.dataset.phase === 'go');
    const log = await p.evaluate(() => window.__said);
    ok('„Uz signālu”: komanda vismaz 1,5 s pirms signāla, pie signāla klusums', log.filter((x) => x.text).map((x) => x.text).join() === 'Sagatavoties!' && log.at(-1).cancel && log.at(-1).at - log.find((x) => x.text).at > 1500, log);
    await p.click('#drillStop');
    ok('apturot „Stop”', await heard(p, 'Stop!'), await said(p));
    noErrors(p);
  }
};
(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.split('\n').slice(0, 4).join(' ')}`); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
