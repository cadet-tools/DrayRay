// Klausīšanās (K-10): lietotājs saka savu vārdu sākšanai vai apturēšanai, un programma izdara to pašu, ko poga.
// Vārds var būt jebkurā valodā: to atpazīst pēc paša lietotāja paraugiem. Skaņu apstrādā tikai šajā ierīcē un klausoties neieraksta;
// glabājas vien iemācīto vārdu izrunas pazīmes (skaitļi). Savas balss ieraksts programmas komandām: own.js.
import { onLang, put, putRaw, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { toast } from '../ui.js';
import { spokeWithin } from '../voice.js';
import { Recorder } from './clips.js';
import { Ear, distance, limits, recognise } from './match.js';

const KEY = 'dryray_voice_v2', OLD_KEY = 'dryray_voice_v1'; // v1 paraugi jaunajai salīdzināšanai neder
const NEAR = 3, AWAY = 2; // paraugi pie mikrofona un no treniņa vietas
const WALK = 10;          // sekundes, lai aizietu uz treniņa vietu
const MOST = 8;           // tik paraugu vārdam, kad tos papildina izmēģinot
const ALIKE = 0.45;       // paraugi, kas atšķiras vairāk, nav viens un tas pats vārds
const APART = 0.28;       // abu komandu vārdiem jāatšķiras vismaz tik
const WEAK = 4;           // tik reižu pār fonu ir par klusu, lai vārdu droši pazītu
const ORDER = ['fire', 'stop'];
const SAY = { fire: 'listen.say.fire', stop: 'listen.say.stop' }, HEARD = { fire: 'listen.heard.fire', stop: 'listen.heard.stop' };
const ONE = { fire: 'listen.one.fire', stop: 'listen.one.stop' }, ADD = { fire: 'listen.add.fire', stop: 'listen.add.stop' };

const validRow = (f) => Array.isArray(f) && f.length === 24 && f.every(Number.isFinite);
const validWord = (w) => Array.isArray(w?.f) && w.f.length >= 5 && w.f.length <= 200 && w.f.every(validRow) && validRow(w.n);
export function cleanWords(raw) {
  const ok = ORDER.every((k) => Array.isArray(raw?.[k]) && raw[k].length >= NEAR && raw[k].length <= MOST && raw[k].every(validWord));
  return ok ? { fire: raw.fire, stop: raw.stop } : null;
}
function load() { try { return cleanWords(JSON.parse(localStorage.getItem(KEY))); } catch (_) { return null; } }
function old() { try { return !!localStorage.getItem(OLD_KEY); } catch (_) { return false; } }

let on = false, words = null, limit = null, stale = false, teaching = null, trying = false, problem = '', heardKey = '', missed = null;
let store = () => {}, active = () => false, act = () => false, tone = () => {};
let mic = null, starting = false, gen = 0, deaf = 0, device = '', devices = [], strength = '', recording = null, lastMiss = -Infinity;
const views = [], meters = [];
addEventListener('dryray:owner', () => { words = load(); limit = words && limits(words); });

export const micSupported = () => !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);
const wanted = () => !document.hidden && (!!recording || !!teaching || trying || (on && !!words && active()));

async function start() {
  if (mic || starting) return;
  starting = true;
  const mine = ++gen;
  let stream = null, ctx = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(device ? { deviceId: { ideal: device } } : {}) }, video: false });
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await ctx.audioWorklet.addModule(new URL('./tap.js', import.meta.url));
    if (ctx.state === 'suspended') await ctx.resume();
    const ear = new Ear(ctx.sampleRate, heard), tap = new AudioWorkletNode(ctx, 'dryray-tap', { numberOfOutputs: 0 });
    tap.port.onmessage = (e) => { if (mic?.ctx === ctx) sound(e.data); };
    ctx.createMediaStreamSource(stream).connect(tap);
    mic = { stream, ctx, ear };
    stream.getAudioTracks()[0].addEventListener('ended', () => { if (mic?.stream === stream) { stop(); fail('listen.lost'); } });
    problem = ''; strength = '';
    listDevices();
    if (mine !== gen || !wanted()) stop();
  } catch (e) {
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close().catch(() => {});
    fail(e?.name === 'NotAllowedError' ? 'listen.denied' : 'listen.noMic');
  } finally { starting = false; update(); }
}
function stop() {
  const m = mic;
  mic = null; gen += 1;
  m?.stream.getTracks().forEach((t) => t.stop());
  m?.ctx.close().catch(() => {});
  for (const x of meters) x.level(0, 0);
}
// Kļūdas gadījumā izslēdz, lai pārlūks neprasa atļauju atkal un atkal.
function fail(key) {
  problem = key; teaching = null; trying = false;
  const r = recording;
  recording = null; r?.fail(key);
  if (on) { on = false; store('listen', false); }
  if (active()) toast(key, 'bad');
  update();
}
function follow() {
  if (wanted()) start(); else if (mic) { stop(); update(); }
}
async function listDevices() {
  try { devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId && d.label); } catch (_) { devices = []; }
  update();
}

function sound(chunk) {
  if (performance.now() < deaf) return; // pašas programmas atbildes signāls
  const r = recording;
  if (r) { r.take ||= new Recorder(mic.ctx.sampleRate, (x) => { recording = null; r.done(x); follow(); update(); }); r.take.feed(chunk); }
  if (!mic) return; // ieraksts pabeigts
  mic.ear.feed(chunk);
  if (mic) for (const x of meters) x.level(mic.ear.level, mic.ear.threshold);
}
// Īss signāls: no treniņa vietas ekrānu var neredzēt. Kamēr tas skan, neklausās.
function answer(good) { tone(good); deaf = performance.now() + 450; }

// Savas balss ieraksts (own.js). done(skaņa 16 kHz), fail(iemesls).
export function record(done, failed) { teaching = null; trying = false; problem = ''; recording = { done, fail: failed }; update(); follow(); }
export function cancelRecord() { recording = null; update(); follow(); }

// Skaņas stiprums kā tiešsaistes sapulču mikrofona pārbaudē; svītra rāda, no kurienes programma runu dzird.
export function meter() {
  const bar = h('i'), mark = h('b'), el = h('div', { class: 'mic-meter', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100 }, bar, mark);
  const part = (x) => Math.round(Math.max(0, Math.min(1, (20 * Math.log10(Math.max(x, 1e-5)) + 60) / 54)) * 100);
  let shown = 0;
  const name = () => el.setAttribute('aria-label', t('listen.level'));
  onLang(name); name();
  meters.push({ level(now, from) {
    shown = Math.max(part(now), shown - 3);
    bar.style.width = `${shown}%`; mark.style.left = `${part(from)}%`;
    el.setAttribute('aria-valuenow', shown);
    el.toggleAttribute('data-loud', now > 0 && shown >= part(from));
  } });
  return el;
}

function heard(sample, info) {
  if (recording) return;
  const { floor, whole } = info;
  strength = floor > 0.03 ? 'listen.noisy' : sample.rms < WEAK * floor || sample.rms < 0.004 ? 'listen.weak' : sample.rms > 0.5 ? 'listen.loud' : 'listen.good';
  if (teaching) { if (whole && !teaching.walk) teach(sample); update(); return; }
  if (!words) { update(); return; }
  const { word, d } = recognise(sample, words, whole ? limit : { fire: -1, stop: -1, part: limit.stop }, info.parts());
  // Pašas programmas „Uguni!” sēriju nesāk; „Stop!” klausās vienmēr.
  if (word === 'fire' && spokeWithin(sample.f.length * 10 + 400)) return;
  if (trying) {
    heardKey = word ? HEARD[word] : 'listen.miss';
    missed = word || !whole ? null : sample;
    answer(!!word); update();
    return;
  }
  if (word) { if (act(word)) toast(HEARD[word], word === 'fire' ? 'ok' : 'warn'); return; }
  // Tikai gandrīz pareizs vārds: parastu sarunu nekomentē.
  if (whole && ORDER.some((k) => d[k] < 1.2 * limit[k]) && !spokeWithin(1500) && performance.now() - lastMiss > 8000) { lastMiss = performance.now(); toast('listen.miss', 'warn'); }
}

function keep(next) {
  words = next; limit = limits(words); stale = false;
  try { localStorage.setItem(KEY, JSON.stringify(words)); localStorage.removeItem(OLD_KEY); } catch (_) { /* krātuve pilna: der līdz pārlādei */ }
}
// Solis: kurš vārds un kurā vietā. Pēc tuvajiem paraugiem vārds jau der, vietas paraugi to papildina.
function teach(sample) {
  const now = teaching, { word, away } = now.steps[0], list = now.got[word], other = now.got[word === 'fire' ? 'stop' : 'fire'];
  now.note = '';
  const own = list.length ? Math.min(...list.map((x) => distance(x, sample))) : 0;
  if (own > ALIKE) {
    now.note = 'listen.differs';
    // Ja pirmais paraugs bija troksnis, pēc divām neveiksmēm vārdu sāk no jauna.
    if (++now.miss >= 2 && !away && list.length === 1) { now.got[word] = [sample]; now.miss = 0; }
  } else if (other.length && Math.min(...other.map((x) => distance(x, sample))) < Math.max(APART, own)) now.note = 'listen.same';
  else {
    list.push(sample); now.miss = 0; now.steps.shift();
    const next = now.steps[0];
    if (!away && (!next || next.away)) {
      keep({ fire: now.got.fire, stop: now.got.stop });
      if (!on) { on = true; store('listen', true); }
      if (next) { now.walk = WALK; }
    } else if (away) keep({ fire: now.got.fire, stop: now.got.stop });
    if (!next) { teaching = null; trying = true; heardKey = ''; missed = null; }
  }
  answer(!now.note);
}
function learn(list) {
  problem = ''; heardKey = ''; missed = null; trying = false; recording = null;
  const got = { fire: [], stop: [] };
  for (const k of ORDER) if (!list.includes(k)) got[k] = words[k];
  const steps = [false, true].flatMap((away) => list.flatMap((word) => Array.from({ length: away ? AWAY : NEAR }, (_, i) => ({ word, away, n: i + 1, of: away ? AWAY : NEAR }))));
  teaching = { got, miss: 0, note: '', walk: 0, steps, total: steps.length };
}
function halt() { teaching = null; trying = false; missed = null; }

function update() {
  for (const v of views) {
    const busy = !!teaching || trying, step = teaching?.steps[0], supported = micSupported();
    put(v.label, on ? 'listen.on' : 'listen.off');
    v.toggle.setAttribute('aria-pressed', String(on));
    for (const b of [v.toggle, v.learn, v.tryBtn, ...v.one]) b.disabled = !supported;
    put(v.learn, busy ? 'listen.finish' : words ? 'listen.again' : 'listen.teach');
    put(v.tryBtn, words ? 'listen.test' : 'listen.testMic');
    v.tryBtn.classList.toggle('hidden', busy);
    v.ones.classList.toggle('hidden', !words || busy);
    const bad = !supported ? 'listen.unsupported' : problem;
    v.big.classList.toggle('hidden', !busy);
    if (step) {
      if (!mic) put(v.big, 'listen.wait'); else if (teaching.walk) put(v.big, 'listen.walk', { n: teaching.walk }); else put(v.big, SAY[step.word], { n: step.n, of: step.of });
    } else if (trying) put(v.big, heardKey || (words ? 'listen.try' : 'listen.tryMic'));
    v.big.classList.toggle('warn', trying && heardKey === 'listen.miss');
    v.dots.classList.toggle('hidden', !step);
    if (step) v.dots.replaceChildren(...Array.from({ length: teaching.total }, (_, i) => h('i', { 'data-on': i < teaching.total - teaching.steps.length })));
    v.level.classList.toggle('hidden', !busy);
    v.strength.classList.toggle('hidden', !busy || !strength);
    if (strength) put(v.strength, strength);
    v.strength.classList.toggle('warn', strength !== 'listen.good');
    v.pick.classList.toggle('hidden', !busy || devices.length < 2);
    const auto = h('option', { value: '' });
    put(auto, 'listen.micAuto');
    if (document.activeElement !== v.select) {
      v.select.replaceChildren(auto, ...devices.filter((x) => x.deviceId !== 'default').map((x) => { const o = h('option', { value: x.deviceId }); putRaw(o, x.label); return o; }));
      v.select.value = devices.some((x) => x.deviceId === device) ? device : '';
    }
    v.fix.classList.toggle('hidden', !trying || !missed);
    put(v.status, bad || teaching?.note || (step ? (step.away ? 'listen.awayHint' : 'listen.teachHint') : trying ? (words ? 'listen.tryHint' : 'listen.micHint') : stale ? 'listen.stale' : 'listen.hint'));
    v.status.classList.toggle('warn', !!bad || !!teaching?.note || (stale && !busy));
  }
}

// command(word): izpilda darbību un atgriež true, ja kaut kas notika. isActive(): vai atvērts treniņš. signal(labi): īss atbildes signāls.
export function initListening({ saved, save, click, command, isActive, signal }) {
  words = load(); limit = words && limits(words);
  stale = !words && old();
  on = saved.listen === true && !!words;
  device = saved.listenMic || '';
  store = save; act = command; active = isActive; tone = signal;
  const press = (b, fn) => b.addEventListener('click', () => { click(); deaf = performance.now() + 150; fn(); update(); follow(); });
  for (const [i, box] of [...document.querySelectorAll('[data-voice]')].entries()) {
    const label = h('span'), toggle = h('button', { type: 'button', 'data-do': 'listen' }, label);
    const big = h('p', { class: 'listen-say hidden', role: 'status' }), status = h('p', { class: 'hint', role: 'status' }), power = h('p', { class: 'hint hidden', role: 'status', 'data-do': 'listen-strength' });
    const dots = h('div', { class: 'listen-dots hidden', 'aria-hidden': 'true' }), level = meter();
    const learnBtn = h('button', { type: 'button', 'data-do': 'listen-teach' }), tryBtn = h('button', { type: 'button', 'data-do': 'listen-try' });
    const select = h('select', { id: `listenMic${i}` }), pickLabel = h('label', { for: `listenMic${i}` }), pick = h('div', { class: 'listen-pick hidden' }, pickLabel, select);
    put(pickLabel, 'listen.mic');
    const pair = (name, keys, fn) => ORDER.map((word) => { const b = h('button', { type: 'button', 'data-do': `${name}-${word}` }); put(b, keys[word]); press(b, () => fn(word)); return b; });
    const one = pair('listen-one', ONE, (word) => learn([word]));
    const ones = h('div', { class: 'listen-pair hidden' }, ...one);
    const fixText = h('p');
    put(fixText, 'listen.fix');
    const fix = h('div', { class: 'listen-pair hidden', 'data-do': 'listen-fix' }, fixText, ...pair('listen-add', ADD, (word) => {
      if (!missed) return;
      const list = [...words[word], missed];
      if (list.length > MOST) list.splice(NEAR, 1); // pirmie paraugi paliek
      keep({ ...words, [word]: list });
      missed = null; heardKey = 'listen.added';
    }));
    press(toggle, () => {
      problem = '';
      if (!on && !words) learn(ORDER); else { on = !on; store('listen', on); if (!on) halt(); }
    });
    press(learnBtn, () => { if (teaching || trying) halt(); else learn(ORDER); });
    press(tryBtn, () => { problem = ''; recording = null; trying = true; heardKey = ''; missed = null; strength = ''; });
    select.addEventListener('change', () => { device = select.value; store('listenMic', device); select.blur(); stop(); follow(); });
    const part = h('div', { class: 'voice-listen' }, toggle, big, dots, level, power, fix, pick, learnBtn, tryBtn, ones, status);
    box.append(part);
    views.push({ label, toggle, big, dots, level, strength: power, fix, pick, select, learn: learnBtn, tryBtn, ones, one, status, part });
  }
  document.addEventListener('visibilitychange', follow);
  // Aizejot no iestatījumiem, mācīšanu, izmēģināšanu un ierakstu beidz; mikrofons ieslēgts tikai tad, kad vajag.
  setInterval(() => {
    if ((teaching || trying || recording) && !views.some((v) => v.part.getClientRects().length)) { const r = recording; recording = null; halt(); r?.fail(''); update(); }
    if (stale && saved.listen === true && active()) { saved.listen = false; toast('listen.stale', 'warn'); }
    follow();
  }, 500);
  setInterval(() => {
    if (!teaching?.walk || !mic) return;
    teaching.walk -= 1;
    if (!teaching.walk) answer(true);
    update();
  }, 1000);
  onLang(update);
  update();
}
