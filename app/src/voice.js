// Balss komandas (K-10): programma izsauc komandas ar lietotāja paša ierakstu (listen/own.js) vai, ja tā nav, ar ierīces teksta runu. Pēc izvēles, sākumā izslēgtas.
// Starta un beigu signāls paliek pīkstiens: runa kavējas, tāpēc ar to laiku nemēra un pie starta to apklusina.
// Pats izvēlas tikai ierīcē esošu balsi. Tiešsaistes balsi var izvēlēties lietotājs; tai nosūta tikai šīs komandas, nekad vārdus vai rezultātus.
import { getLang, onLang, put, putRaw, textTable } from './i18n.js';
import { h } from './shell/dom.js';
import { clipBuffer, hasClip } from './listen/clips.js';

const KEYS = { ready: 'voice.ready', stop: 'voice.stop', pause: 'voice.pause', fire: 'voice.fire', done: 'voice.done' };
const KEY_LIST = Object.keys(KEYS);
const LANGS = ['lv', 'en'];
const synth = () => window.speechSynthesis;
const langOf = (v) => String(v.lang || '').slice(0, 2).toLowerCase();

let lastSpoke = -Infinity, playing = null;
// Vai programma pati runā vai ir runājusi pēdējās ms.
export const spokeWithin = (ms) => !!playing || !!synth()?.speaking || performance.now() - lastSpoke < ms;


let on = false, chosen = '', store = () => {};
const views = [];

// Abu programmas valodu balsis: vispirms saskarnes valoda, tajā vispirms ierīces balsis.
export function voices() {
  const lang = getLang();
  return (synth()?.getVoices() || []).filter((v) => LANGS.includes(langOf(v)))
    .sort((a, b) => (langOf(b) === lang) - (langOf(a) === lang) || !!b.localService - !!a.localService || a.name.localeCompare(b.name));
}
// Izvēlētā balss; bez izvēles ierīces balss saskarnes valodā; ja tādas nav, null un skan tikai signāli.
export function voiceNow() {
  const all = voices();
  return (chosen && all.find((v) => v.voiceURI === chosen)) || all.find((v) => v.localService && langOf(v) === getLang()) || null;
}

export function quiet() {
  if (playing) { const p = playing; playing = null; lastSpoke = performance.now(); try { p.stop(); } catch (_) { /* jau beidzies */ } }
  try { synth()?.cancel(); } catch (_) { /* pārlūks bez runas */ }
}

// Paša ieraksts skan caur programmas skaņas izeju (out), tāpēc skaļums ir kā signāliem.
function playClip(command, out) {
  if (!out?.ctx || !hasClip(command)) return false;
  try {
    quiet();
    const source = out.ctx.createBufferSource();
    source.buffer = clipBuffer(out.ctx, command);
    source.connect(out.master);
    source.onended = () => { if (playing === source) { playing = null; lastSpoke = performance.now(); } };
    source.start();
    playing = source; lastSpoke = performance.now();
    return true;
  } catch (_) { playing = null; return false; }
}

export function speak(command, volume = 1, out = null) {
  if (!on || !KEYS[command]) return false;
  if (playClip(command, out)) return true;
  const voice = voiceNow();
  if (!voice) return false;
  try {
    quiet(); // jaunākā komanda ir svarīgāka par iepriekšējo
    const u = new window.SpeechSynthesisUtterance(textTable()[KEYS[command]][LANGS.indexOf(langOf(voice))]);
    u.voice = voice;
    u.lang = voice.lang;
    u.volume = volume;
    lastSpoke = performance.now();
    u.onend = u.onerror = () => { lastSpoke = performance.now(); };
    synth().speak(u);
    return true;
  } catch (_) { return false; }
}

export function updateVoice() {
  const all = voices(), now = voiceNow();
  for (const v of views) {
    put(v.label, on ? 'voice.on' : 'voice.off');
    v.toggle.setAttribute('aria-pressed', String(on));
    v.more.classList.toggle('hidden', !on);
    const auto = h('option', { value: '' });
    put(auto, 'voice.auto');
    v.select.replaceChildren(auto, ...all.map((x) => {
      const o = h('option', { value: x.voiceURI });
      if (x.localService) putRaw(o, `${x.name} (${langOf(x).toUpperCase()})`);
      else put(o, 'voice.online', { name: `${x.name} (${langOf(x).toUpperCase()})` });
      return o;
    }));
    v.select.value = all.some((x) => x.voiceURI === chosen) ? chosen : '';
    v.test.disabled = !now && !hasClip('ready');
    const missing = KEY_LIST.every(hasClip) ? '' : !synth() ? 'voice.unsupported' : on && !now ? 'voice.none' : '';
    put(v.status, missing || 'voice.hint');
    v.status.classList.toggle('warn', !!missing);
  }
}

// Viens un tas pats slēdzis iestatījumu lapā un treniņa panelī.
export function initVoice({ saved, save, click, say }) {
  on = saved.voice === true;
  chosen = saved.voiceName || '';
  store = save;
  for (const [i, box] of [...document.querySelectorAll('[data-voice]')].entries()) {
    const label = h('span'), toggle = h('button', { type: 'button', 'data-do': 'voice' }, label);
    const select = h('select', { id: `voicePick${i}` }), pick = h('label', { for: `voicePick${i}` });
    const test = h('button', { type: 'button', 'data-do': 'voice-test' }), status = h('p', { class: 'hint', role: 'status' });
    put(pick, 'voice.pick');
    put(test, 'voice.test');
    const more = h('div', { class: 'voice-more hidden' }, pick, select, test);
    toggle.addEventListener('click', () => { click(); on = !on; if (!on) quiet(); store('voice', on); updateVoice(); });
    select.addEventListener('change', () => { chosen = select.value; store('voiceName', chosen); updateVoice(); });
    test.addEventListener('click', () => say('ready'));
    box.append(toggle, more, status);
    views.push({ label, toggle, more, select, test, status });
  }
  synth()?.addEventListener?.('voiceschanged', updateVoice);
  onLang(updateVoice);
  updateVoice();
}
