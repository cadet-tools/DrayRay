// Klausīšanās (K-10, 0.80.0): lietotājs saka „Uguni!” vai „Stop!”, un programma izdara to pašu, ko poga.
// Skaņu apstrādā tikai šajā ierīcē un neieraksta; glabājas vien iemācīto vārdu izrunas pazīmes (skaitļi).
import { onLang, put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { toast } from '../ui.js';
import { spokeWithin } from '../voice.js';
import { Ear, distance, limits, recognise } from './match.js';

const KEY = 'dryray_voice_v1';
const TIMES = 3;          // cik reižu katru vārdu pasaka priekšā
const ALIKE = 2.6;        // paraugi, kas atšķiras vairāk, nav viens un tas pats vārds
const APART = 2.6;        // „Uguni” un „Stop” paraugiem jāatšķiras vismaz tik
const ORDER = ['fire', 'stop'];
const SAY = { fire: 'listen.say.fire', stop: 'listen.say.stop' }, HEARD = { fire: 'listen.heard.fire', stop: 'listen.heard.stop' };

const validWord = (w) => Array.isArray(w) && w.length >= 5 && w.length <= 200 && w.every((f) => Array.isArray(f) && f.length === 13 && f.every(Number.isFinite));
export function cleanWords(raw) {
  const ok = ORDER.every((k) => Array.isArray(raw?.[k]) && raw[k].length === TIMES && raw[k].every(validWord));
  return ok ? { fire: raw.fire, stop: raw.stop } : null;
}
function load() { try { return cleanWords(JSON.parse(localStorage.getItem(KEY))); } catch (_) { return null; } }

let on = false, words = null, limit = null, teaching = null, trying = false, problem = '', heardKey = '';
let store = () => {}, active = () => false, act = () => false;
let mic = null, starting = false, gen = 0;
const views = [];

const supported = () => !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);
const wanted = () => !document.hidden && (!!teaching || trying || (on && !!words && active()));

async function start() {
  if (mic || starting) return;
  starting = true;
  const mine = ++gen;
  let stream = null, ctx = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await ctx.audioWorklet.addModule(new URL('./tap.js', import.meta.url));
    if (ctx.state === 'suspended') await ctx.resume();
    const ear = new Ear(ctx.sampleRate, heard), tap = new AudioWorkletNode(ctx, 'dryray-tap', { numberOfOutputs: 0 });
    tap.port.onmessage = (e) => { if (mic?.ctx === ctx) ear.feed(e.data); };
    ctx.createMediaStreamSource(stream).connect(tap);
    mic = { stream, ctx, ear };
    stream.getAudioTracks()[0].addEventListener('ended', () => { if (mic?.stream === stream) { stop(); fail('listen.lost'); } });
    problem = '';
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
}
// Kļūdas gadījumā izslēdz, lai pārlūks neprasa atļauju atkal un atkal.
function fail(key) {
  problem = key; teaching = null; trying = false;
  if (on) { on = false; store('listen', false); }
  if (active()) toast(key, 'bad');
  update();
}
function follow() {
  if (wanted()) start(); else if (mic) { stop(); update(); }
}

function heard(sample) {
  if (teaching) { teach(sample); return; }
  if (!words) return;
  const { word } = recognise(sample, words, limit);
  // Pašas programmas „Uguni!” sēriju nesāk; „Stop!” klausās vienmēr.
  if (!word || (word === 'fire' && spokeWithin(sample.length * 10 + 400))) return;
  if (trying) { heardKey = HEARD[word]; update(); return; }
  if (act(word)) toast(HEARD[word], word === 'fire' ? 'ok' : 'warn');
}

function teach(sample) {
  const { got } = teaching, word = ORDER[got.fire.length < TIMES ? 0 : 1], list = got[word];
  teaching.note = '';
  if (list.length && Math.min(...list.map((x) => distance(x, sample))) > ALIKE) {
    teaching.note = 'listen.differs';
    // Ja pirmais paraugs bija troksnis, pēc divām neveiksmēm vārdu sāk no jauna.
    if (++teaching.miss >= 2) { got[word] = [sample]; teaching.miss = 0; }
  } else if (word === 'stop' && Math.min(...got.fire.map((x) => distance(x, sample))) < APART) teaching.note = 'listen.same';
  else { list.push(sample); teaching.miss = 0; }
  if (got.stop.length === TIMES) {
    words = got; limit = limits(words);
    try { localStorage.setItem(KEY, JSON.stringify(words)); } catch (_) { /* krātuve pilna: der līdz pārlādei */ }
    teaching = null; trying = true; heardKey = '';
    on = true; store('listen', true);
  }
  update();
}

function update() {
  for (const v of views) {
    put(v.label, on ? 'listen.on' : 'listen.off');
    v.toggle.setAttribute('aria-pressed', String(on));
    v.toggle.disabled = !supported();
    put(v.learn, teaching || trying ? 'listen.finish' : words ? 'listen.again' : 'listen.teach');
    v.learn.disabled = !supported();
    v.tryBtn.classList.toggle('hidden', !words || !!teaching || trying);
    const bad = !supported() ? 'listen.unsupported' : problem;
    v.big.classList.toggle('hidden', !teaching && !trying);
    if (teaching) {
      const k = teaching.got.fire.length < TIMES ? 'fire' : 'stop';
      put(v.big, mic ? SAY[k] : 'listen.wait', { n: teaching.got[k].length + 1, of: TIMES });
    } else if (trying) put(v.big, heardKey || 'listen.try');
    put(v.status, bad || (teaching && teaching.note) || (teaching ? 'listen.teachHint' : trying ? 'listen.tryHint' : 'listen.hint'));
    v.status.classList.toggle('warn', !!bad || !!teaching?.note);
  }
}

// command(word): izpilda darbību un atgriež true, ja kaut kas notika. isActive(): vai atvērts treniņš.
export function initListening({ saved, save, click, command, isActive }) {
  words = load(); limit = words && limits(words);
  on = saved.listen === true && !!words;
  store = save; act = command; active = isActive;
  const learnNow = () => { problem = ''; heardKey = ''; teaching = { got: { fire: [], stop: [] }, miss: 0, note: '' }; };
  for (const box of document.querySelectorAll('[data-voice]')) {
    const label = h('span'), toggle = h('button', { type: 'button', 'data-do': 'listen' }, label);
    const big = h('p', { class: 'listen-say hidden', role: 'status' }), status = h('p', { class: 'hint', role: 'status' });
    const learn = h('button', { type: 'button', 'data-do': 'listen-teach' }), tryBtn = h('button', { type: 'button', 'data-do': 'listen-try' });
    put(tryBtn, 'listen.test');
    toggle.addEventListener('click', () => {
      click(); problem = '';
      if (!on && !words) learnNow(); else { on = !on; store('listen', on); if (!on) { teaching = null; trying = false; } }
      update(); follow();
    });
    learn.addEventListener('click', () => { click(); if (teaching || trying) { teaching = null; trying = false; } else learnNow(); update(); follow(); });
    tryBtn.addEventListener('click', () => { click(); problem = ''; trying = true; heardKey = ''; update(); follow(); });
    const part = h('div', { class: 'voice-listen' }, toggle, big, learn, tryBtn, status);
    box.append(part);
    views.push({ label, toggle, big, learn, tryBtn, status, part });
  }
  document.addEventListener('visibilitychange', follow);
  // Aizejot no iestatījumiem, mācīšanu un izmēģināšanu beidz; mikrofons ieslēgts tikai tad, kad vajag.
  setInterval(() => {
    if ((teaching || trying) && !views.some((v) => v.part.getClientRects().length)) { teaching = null; trying = false; update(); }
    follow();
  }, 500);
  onLang(update);
  update();
}
