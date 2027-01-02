// Klausīšanās „Uguni!” un „Stop!” (K-10, 0.80.0) ar IMITĒTU mikrofonu, kamerā arī imitācija: vārdi ir sintezētas skaņas ar vārdu izrunas gaitu.
// Ar cilvēka balsi, īstu mikrofonu un šautuves troksni tas NAV pārbaudīts.
// Lietojums: node klausisanas.cjs <ports> <grupa>: macisana savaBalss serija dalibnieki signals
const path = require('path');
const fs = require('fs');
const L = require('./lib.cjs');
const [port, grp] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// Lapā: mikrofons, kurā „runā” window.__speak(vārds, { rate, pitch, gain, noise }).
function fakeMic() {
  const camera = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__mics = { asked: 0, open: 0, deny: false };
  let out = null;
  const rnd = Math.random; // pārbaudes vēlāk aizstāj Math.random
  navigator.mediaDevices.getUserMedia = async (c) => {
    if (!c.audio) return camera(c);
    window.__mics.asked++;
    if (window.__mics.deny) throw new DOMException('no', 'NotAllowedError');
    const ctx = new AudioContext(), dest = ctx.createMediaStreamDestination();
    out = { ctx, dest };
    const track = dest.stream.getAudioTracks()[0], end = track.stop.bind(track);
    window.__mics.open++;
    track.stop = () => { window.__mics.open--; end(); };
    window.__micTrack = track;
    const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (rnd() - 0.5) * 0.002;
    n.buffer = b; n.loop = true; n.connect(dest); n.start();
    return dest.stream;
  };
  // Daļas: [ilgums s, skaļums, balss (1) vai šņākoņa (0), formanti].
  const WORDS = {
    fire: [[0.13, 0.8, 1, 320, 750], [0.05, 0.12, 1, 250, 700], [0.14, 0.8, 1, 330, 800], [0.07, 0.4, 1, 280, 1500], [0.16, 0.7, 1, 300, 2250]],
    stop: [[0.13, 0.35, 0, 4200, 5000], [0.05, 0, 0, 500, 900], [0.17, 1, 1, 560, 900], [0.07, 0, 0, 500, 900], [0.04, 0.3, 0, 900, 1800]],
    other: [[0.12, 0.8, 1, 700, 1200], [0.08, 0.4, 0, 3000, 4000], [0.18, 0.8, 1, 480, 1900], [0.1, 0.35, 0, 4500, 5200]],
    click: [[0.02, 1, 0, 2500, 4000]],
    beep: [[0.45, 0.8, 2, 880, 880]]
  };
  window.__speak = (word, { rate = 1, pitch = 120, gain = 0.5, noise = 0 } = {}) => new Promise((done) => {
    const { ctx, dest } = out, fs = ctx.sampleRate, parts = WORDS[word], total = parts.reduce((a, p) => a + p[0] / rate, 0);
    const buf = ctx.createBuffer(1, Math.ceil((total + 0.1) * fs), fs), d = buf.getChannelData(0);
    let at = 0, phase = 0; const st = [[0, 0], [0, 0]]; let amp = 0;
    for (const [sec, vol, kind, f1, f2] of parts) {
      const n = Math.round(sec / rate * fs);
      for (let i = 0; i < n; i++) {
        amp += (vol - amp) * 0.004;
        phase += (kind === 2 ? f1 : pitch * (1 - 0.1 * i / n)) / fs;
        if (kind === 2) { d[at++] = Math.sin(2 * Math.PI * phase) * amp * gain * 0.5; continue; }
        const x = kind ? ((phase % 1) < 0.06 ? 1 : -0.06) : (rnd() - 0.5);
        let y = 0;
        [f1, f2].forEach((f, k) => { const r = Math.exp(-Math.PI * (kind ? 90 : 900) / fs), w = 2 * Math.PI * f / fs, s = x + 2 * r * Math.cos(w) * st[k][0] - r * r * st[k][1]; st[k][1] = st[k][0]; st[k][0] = s; y += s * (1 - r); });
        d[at++] = y * amp * gain;
      }
    }
    for (let i = 0; i < d.length; i++) d[i] += (rnd() - 0.5) * noise;
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(dest); s.onended = () => setTimeout(done, 800); s.start();
  });
}
async function open(b, { lang = 'lv', width = 1366, height = 768, route = '', sheets = 1, words, ui = {} } = {}) {
  const c = await L.ctx(b, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
  await c.addInitScript(([l, w, u]) => {
    if (localStorage.getItem('dryray_lang')) return;
    localStorage.setItem('dryray_lang', l);
    localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: 'solo', setup: {}, ui: u }));
    if (w) localStorage.setItem('dryray_voice_v2', w);
  }, [lang, words, { ...(words ? { listen: true } : {}), ...ui }]);
  await c.addInitScript(fakeMic);
  const p = await c.newPage();
  p.setDefaultTimeout(20000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' && /Nav teksta/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/#/${route}`);
  await p.waitForSelector('#intro', { state: 'detached' });
  if (sheets) {
    await p.evaluate(([u, n]) => window.__sim.load(u, n === 1 ? [{ x: 420, y: 20, w: 400 }] : [{ x: 160, y: 60, w: 400 }, { x: 720, y: 60, w: 400 }]), [L.sheets.slice(0, sheets), sheets]);
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  }
  return p;
}
const box = '.settings-page [data-voice]';
const speak = (p, word, opt) => p.evaluate(([w, o]) => window.__speak(w, o), [word, opt]);
const mics = (p) => p.evaluate(() => window.__mics);
const micOn = (p) => p.waitForFunction(() => window.__mics.open === 1).then(() => p.waitForTimeout(500));
const big = (p) => p.textContent(`${box} .listen-say`);
const saw = (p, sel, re) => p.waitForFunction(([s, r]) => [...document.querySelectorAll(s)].some((e) => new RegExp(r).test(e.textContent)), [sel, re], { timeout: 6000 }).then(() => true, () => false);
const noErrors = (p) => ok('nav JS kļūdu un trūkstošu tekstu', !p.errs.length, p.errs);
const SAY = [{ rate: 0.95 }, { rate: 1.1, pitch: 130 }, { rate: 1, pitch: 112 }];
async function learn(p) {
  await p.click(`${box} [data-do=listen-teach]`);
  await micOn(p);
  for (const w of ['fire', 'stop']) for (const o of SAY) await speak(p, w, o);
  await p.waitForFunction(() => localStorage.getItem('dryray_voice_v2'));
  await p.click(`${box} [data-do=listen-teach]`);
}
let kept;
async function taught(b) {
  if (kept) return kept;
  const p = await open(b, { route: 'iestatijumi', sheets: 0 });
  await learn(p);
  kept = await p.evaluate(() => localStorage.getItem('dryray_voice_v2'));
  await p.context().close();
  return kept;
}
async function solo(b, opt) {
  const p = await open(b, { words: await taught(b), ...opt });
  await p.click('#trainBtn'); await p.waitForSelector('#safetyDlg[open]');
  await p.waitForTimeout(700);
  ok('pirms drošības apstiprinājuma mikrofons izslēgts', !(await mics(p)).asked);
  await p.click('#safetyOk');
  await p.waitForFunction(() => !document.querySelector('#soloStart').disabled, null, { timeout: 30000 });
  await micOn(p);
  return p;
}
const training = (p) => p.waitForFunction(() => document.querySelector('#app').dataset.view === 'train' && !document.querySelector('#trainPause').disabled, null, { timeout: 9000 }).then(() => true, () => false);

const G = {
  async macisana(b) {
    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 390, 844]]) {
      const p = await open(b, { lang, width, height, route: 'iestatijumi', sheets: 0 });
      ok(`${lang}: sākumā izslēgta un mikrofonu neprasa`, await p.getAttribute(`${box} [data-do=listen]`, 'aria-pressed') === 'false' && !(await mics(p)).asked);
      await p.click(`${box} [data-do=listen]`);
      await micOn(p);
      ok(`${lang}: pirmā ieslēgšana sāk mācīšanu`, (await big(p)) === (lang === 'lv' ? 'Saki savu vārdu SĀKŠANAI (1 no 3)' : 'Say your word for START (1 of 3)'), await big(p));
      await p.locator(`${box} .listen-say`).scrollIntoViewIfNeeded();
      fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
      await p.screenshot({ path: path.join(__dirname, `shots/klausisanas-${lang}.png`) });
      await speak(p, 'click');
      ok(`${lang}: klikšķi neskaita`, /1/.test(await big(p)));
      await speak(p, 'fire', SAY[0]);
      ok(`${lang}: paraugs pieņemts`, /\(2 /.test(await big(p)), await big(p));
      await speak(p, 'other');
      ok(`${lang}: citu vārdu neņem un to pasaka`, /\(2 /.test(await big(p)) && await saw(p, `${box} .hint.warn`, 'citādi|different'));
      await speak(p, 'fire', SAY[1]); await speak(p, 'fire', SAY[2]);
      ok(`${lang}: tad „Stop!”`, /(APTURĒŠANAI|STOP).*\(1 /.test(await big(p)), await big(p));
      await speak(p, 'fire', SAY[0]);
      ok(`${lang}: „Uguni!” par „Stop!” nepieņem`, /(APTURĒŠANAI|STOP).*\(1 /.test(await big(p)) && await saw(p, `${box} .hint.warn`, 'otras komandas|other command'));
      for (const o of SAY) await speak(p, 'stop', o);
      ok(`${lang}: tad laiks aiziet uz treniņa vietu`, await saw(p, `${box} .listen-say`, 'treniņa vietu|training place'), await big(p));
      ok(`${lang}: vārdi jau saglabāti`, await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_voice_v2')).stop.length) === 3);
      await p.waitForFunction((s) => /1 (no|of) 2/.test(document.querySelector(s).textContent), `${box} .listen-say`, { timeout: 15000 });
      await p.waitForTimeout(500);
      for (const w of ['fire', 'stop']) for (const o of [{ gain: 0.08 }, { gain: 0.06, rate: 1.05 }]) await speak(p, w, o);
      ok(`${lang}: paraugi no treniņa vietas pievienoti`, await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('dryray_voice_v2')); return `${w.fire.length},${w.stop.length}`; }) === '5,5', await big(p));
      ok(`${lang}: iemācīts un ieslēgts`, await p.getAttribute(`${box} [data-do=listen]`, 'aria-pressed') === 'true');
      for (const [w, re] of [['fire', 'Dzirdēju: sākt|Heard: start'], ['stop', 'Dzirdēju: apturēt|Heard: stop']]) { await speak(p, w, { rate: 1.05, gain: 0.3 }); ok(`${lang}: izmēģinājumā dzird ${w}`, await saw(p, `${box} .listen-say`, re), await big(p)); }
      await speak(p, 'fire', { gain: 0.05 });
      ok(`${lang}: dzird arī desmit reižu klusāk`, await saw(p, `${box} .listen-say`, 'Dzirdēju: sākt|Heard: start'), await big(p));
      await p.evaluate(() => window.__speak('stop', { rate: 0.8 })); // josla kustas runas laikā
      await speak(p, 'other');
      ok(`${lang}: citu vārdu nepazīst, to pasaka un piedāvā pievienot`, await saw(p, `${box} .listen-say`, 'Nesapratu|Not recognised') && await p.isVisible(`${box} [data-do=listen-add-fire]`), await big(p));
      ok(`${lang}: skaņas stipruma josla un vērtējums redzami`, await p.isVisible(`${box} .voice-listen .mic-meter`) && await saw(p, `${box} [data-do=listen-strength]`, 'Skaņa ir laba|sound is good'), await p.textContent(`${box} [data-do=listen-strength]`));
      const bar = p.evaluate((s) => new Promise((done) => { let most = 0; const t = setInterval(() => { most = Math.max(most, +document.querySelector(s).getAttribute('aria-valuenow')); }, 30); setTimeout(() => { clearInterval(t); done(most); }, 1500); }), `${box} .voice-listen .mic-meter`);
      await speak(p, 'other');
      ok(`${lang}: josla runas laikā paceļas`, await bar > 40, await bar);
      await p.screenshot({ path: path.join(__dirname, `shots/klausisanas-izmeginat-${lang}.png`) });
      await p.click(`${box} [data-do=listen-add-fire]`); await p.waitForTimeout(500);
      ok(`${lang}: neatpazīto pievieno paraugiem`, await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_voice_v2')).fire.length) === 6);
      await speak(p, 'other');
      ok(`${lang}: pēc tam to pazīst`, await saw(p, `${box} .listen-say`, 'Dzirdēju: sākt|Heard: start'), await big(p));
      await p.click(`${box} [data-do=listen-teach]`);
      await p.waitForFunction(() => window.__mics.open === 0);
      await p.click(`${box} [data-do=listen-one-stop]`); await micOn(p);
      ok(`${lang}: vienu komandu māca atsevišķi`, /(APTURĒŠANAI|STOP).*\(1 /.test(await big(p)), await big(p));
      await p.click(`${box} [data-do=listen-teach]`); await p.waitForFunction(() => window.__mics.open === 0);
      ok(`${lang}: pēc „Beigt” mikrofons izslēgts`, true);
      ok(`${lang}: nekas neiziet ārpus lapas`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const size = await p.evaluate(() => localStorage.getItem('dryray_voice_v2').length);
      ok(`${lang}: glabājas tikai izrunas pazīmes, ne skaņa`, size < 200000, size);
      await p.reload(); await p.waitForSelector('#intro', { state: 'detached' }); await p.waitForTimeout(900);
      ok(`${lang}: pēc pārlādes ieslēgta, bet bez treniņa mikrofonu neprasa`, await p.getAttribute(`${box} [data-do=listen]`, 'aria-pressed') === 'true' && !(await mics(p)).asked);
      noErrors(p);
      await p.context().close();
    }
    const d = await open(b, { route: 'iestatijumi', sheets: 0 });
    await d.evaluate(() => { window.__mics.deny = true; });
    await d.click(`${box} [data-do=listen]`);
    ok('liegts mikrofons: pasaka un neprasa atkārtoti', await saw(d, `${box} .hint.warn`, 'nav atļauts') && (await d.waitForTimeout(1500), (await mics(d)).asked === 1), await mics(d));
    noErrors(d);
    const v = await open(b, { route: 'iestatijumi', sheets: 0, ui: { listen: true } });
    await v.evaluate(() => localStorage.setItem('dryray_voice_v1', '{}')); await v.reload(); await v.waitForSelector('#intro', { state: 'detached' });
    ok('agrāk iemācītajam pasaka, ka jāiemāca no jauna', await saw(v, `${box} .hint.warn`, 'no jauna'));
    await v.click(`${box} [data-do=listen-try]`); await micOn(v);
    ok('mikrofonu var pārbaudīt arī bez iemācītiem vārdiem', await v.isVisible(`${box} .voice-listen .mic-meter`));
    noErrors(v);
  },
  async savaBalss(b) {
    for (const [lang, width, height] of [['lv', 1366, 768], ['en', 390, 844]]) {
      const p = await open(b, { lang, width, height, route: 'iestatijumi', sheets: 0, ui: { voice: true } });
      const own = `${box} .own-voice`, keys = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('dryray_voice_clips_v1') || '{}')).join());
      ok(`${lang}: piecas komandas, bez ierakstiem, mikrofonu neprasa`, await p.locator(`${own} li`).count() === 5 && !(await mics(p)).asked && !(await keys()));
      await p.evaluate(() => { window.__played = []; const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer?.sampleRate === 16000) window.__played.push(this.buffer.duration); return s.apply(this, a); }; });
      for (const [k, w] of [['ready', 'other'], ['fire', 'fire']]) {
        await p.click(`${own} [data-do=own-rec-${k}]`); await micOn(p);
        if (k === 'ready') { await p.locator(own).scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(__dirname, `shots/sava-balss-ieraksta-${lang}.png`) }); }
        await speak(p, w);
        ok(`${lang}: ${k} ieraksts beidzas pats un mikrofons izslēdzas`, await p.waitForFunction(() => window.__mics.open === 0, null, { timeout: 4000 }).then(() => true, () => false));
      }
      ok(`${lang}: saglabāts tikai šajā pārlūkā`, await keys() === 'ready,fire', await keys());
      const played = await p.evaluate(() => window.__played);
      ok(`${lang}: uzreiz atskaņo ierakstīto, klusums nogriezts`, played.length === 2 && played.every((x) => x > 0.3 && x < 1.1), played);
      await p.locator(own).scrollIntoViewIfNeeded();
      await p.screenshot({ path: path.join(__dirname, `shots/sava-balss-${lang}.png`) });
      ok(`${lang}: nekas neiziet ārpus lapas`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.click(`${own} [data-do=own-del-fire]`);
      ok(`${lang}: dzēš vienu`, await keys() === 'ready', await keys());
      await p.click(`${own} [data-do=own-rec-stop]`); await micOn(p);
      await p.click(`${own} [data-do=own-rec-stop]`);
      ok(`${lang}: ierakstu var atcelt`, await p.waitForFunction(() => window.__mics.open === 0, null, { timeout: 4000 }).then(() => true, () => false) && await keys() === 'ready');
      noErrors(p);
      await p.context().close();
    }
  },
  async serija(b) {
    const p = await solo(b);
    await speak(p, 'other'); await speak(p, 'click');
    ok('cits vārds un klikšķis sēriju nesāk', await p.evaluate(() => document.querySelector('#app').dataset.view !== 'train'));
    await speak(p, 'fire');
    ok('„Uguni!” sāk sēriju', await training(p));
    await p.waitForTimeout(500);
    await p.evaluate(() => window.__sim.shot(0, 105, 148.5));
    await p.waitForTimeout(400);
    await speak(p, 'fire');
    ok('sērijas laikā „Uguni!” neko nemaina', await p.textContent('#trainPause') === 'Pauze', await p.textContent('#trainPause'));
    await speak(p, 'stop');
    ok('„Stop!” aptur, šāviens paliek', /Turpināt/.test(await p.textContent('#trainPause')), await p.textContent('#trainPause'));
    await speak(p, 'stop');
    ok('otrs „Stop!” apturēto sēriju nepabeidz', /Turpināt/.test(await p.textContent('#trainPause')));
    await p.waitForTimeout(1600);
    await speak(p, 'fire');
    ok('„Uguni!” turpina', await p.textContent('#trainPause') === 'Pauze', await p.textContent('#trainPause'));
    await p.waitForTimeout(500);
    for (let i = 0; i < 4; i++) { await p.evaluate(() => window.__sim.shot(0, 105, 148.5)); await p.waitForTimeout(250); }
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('dryray_results_v1') || '{"list":[]}').list.length === 1);
    ok('sērijā ir visi pieci šāvieni', await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_results_v1')).list[0].shots.length) === 5);
    await p.evaluate(() => window.__micTrack.dispatchEvent(new Event('ended')));
    ok('mikrofonam pazūdot, to pasaka', await saw(p, '#toasts .toast', 'Mikrofons atvienojās'));
    noErrors(p);
    await p.context().close();
    // Programmas pašas balss: kamēr tā runā, „Uguni!” neskaita, „Stop!” skaita.
    const q = await solo(b);
    await q.evaluate(() => { Object.defineProperty(window.speechSynthesis, 'speaking', { get: () => !!window.__talks, configurable: true }); window.__talks = true; });
    await speak(q, 'fire');
    ok('kamēr runā pati programma, „Uguni!” neskaita', await q.evaluate(() => document.querySelector('#app').dataset.view !== 'train'));
    await q.evaluate(() => { window.__talks = false; });
    await speak(q, 'fire'); await training(q);
    await q.evaluate(() => { window.__talks = true; });
    await speak(q, 'stop');
    ok('„Stop!” der arī tad', await q.evaluate(() => document.querySelector('#app').dataset.view !== 'train' || /Turpināt/.test(document.querySelector('#trainPause').textContent)));
    noErrors(q);
    // Komanda īsi pēc citas runas un divreiz pēc kārtas; dzirdēts „sākt”, kad sākt nevar.
    const z = await solo(b);
    await speak(z, 'fire'); await training(z);
    await z.waitForTimeout(500); await z.evaluate(() => window.__sim.shot(0, 105, 148.5)); await z.waitForTimeout(400);
    z.evaluate(() => window.__speak('stop')); await z.waitForTimeout(620); await speak(z, 'stop');
    ok('„Stop, stop!” bez pauzes arī aptur', /Turpināt/.test(await z.textContent('#trainPause')), await z.textContent('#trainPause'));
    noErrors(z);
  },
  async dalibnieki(b) {
    const p = await solo(b, { sheets: 2 });
    await p.click('#soloTogether [data-n="2"]');
    await p.waitForFunction(() => document.querySelectorAll('.shooter').length === 2 && [...document.querySelectorAll('.phase')].every((x) => x.textContent === 'Gatavs'));
    await micOn(p);
    const states = () => p.$$eval('.shooter', (l) => l.map((x) => x.dataset.state).join());
    await speak(p, 'fire');
    ok('„Uguni!” sāk visiem', await p.waitForFunction(() => [...document.querySelectorAll('.shooter')].every((x) => x.dataset.state === 'live'), null, { timeout: 9000 }).then(() => true, () => false), await states());
    await speak(p, 'stop');
    ok('„Stop!” aptur visus', await states() === 'paused,paused', await states());
    await p.waitForTimeout(1500);
    await speak(p, 'fire');
    ok('„Uguni!” visiem turpina', await states() === 'live,live', await states());
    noErrors(p);
  },
  async signals(b) {
    const p = await open(b, { words: await taught(b) });
    await p.evaluate(() => { Math.random = () => 0.5; location.hash = '#/vingrinajumi'; });
    await p.click('#exList [data-ex=signal]');
    if (await p.$('.drill-dialog')) await p.click('.drill-dialog button[value=ok]');
    await p.click('#safetyOk');
    await p.waitForFunction(() => document.querySelector('#drillStart') && !document.querySelector('#drillStart').disabled, null, { timeout: 30000 });
    await micOn(p);
    await speak(p, 'fire');
    const phase = () => p.$eval('.drill-message', (e) => e.dataset.phase);
    ok('vingrinājumu „Uguni!” sāk', ['wait', 'go'].includes(await phase()), await phase());
    await speak(p, 'stop');
    ok('„Stop!” aptur', await phase() === 'ready', await phase());
    noErrors(p);
  }
};
(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.split('\n').slice(0, 4).join(' ')}`); } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})();
