// Balss komandas (K-10): programma izsauc komandas ar ierīces teksta runu. Pēc izvēles, sākumā izslēgtas.
// Starta un beigu signāls paliek pīkstiens: runa kavējas, tāpēc ar to laiku nemēra un pie starta to apklusina.
// Pats izvēlas tikai ierīcē esošu balsi. Tiešsaistes balsi var izvēlēties lietotājs; tai nosūta tikai šīs komandas, nekad vārdus vai rezultātus.
import { getLang, onLang, put, putRaw, textTable } from './i18n.js';
import { h } from './shell/dom.js';

const KEYS = { ready: 'voice.ready', stop: 'voice.stop', pause: 'voice.pause', fire: 'voice.fire', done: 'voice.done' };
const LANGS = ['lv', 'en'];
const synth = () => window.speechSynthesis;
const langOf = (v) => String(v.lang || '').slice(0, 2).toLowerCase();

let lastSpoke = -Infinity;
// Vai programma pati runā vai ir runājusi pēdējās ms.
export const spokeWithin = (ms) => !!synth()?.speaking || performance.now() - lastSpoke < ms;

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

export function quiet() { try { synth()?.cancel(); } catch (_) { /* pārlūks bez runas */ } }

export function speak(command, volume = 1) {
  if (!on || !KEYS[command]) return false;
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

function update() {
  const all = voices(), now = voiceNow();
  for (const v of views) {
    put(v.label, on ? 'voice.on' : 'voice.off');
    v.toggle.setAttribute('aria-pressed', String(on));
    v.toggle.disabled = !synth();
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
    v.test.disabled = !now;
    const missing = !synth() ? 'voice.unsupported' : on && !now ? 'voice.none' : '';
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
    toggle.addEventListener('click', () => { click(); on = !on; if (!on) quiet(); store('voice', on); update(); });
    select.addEventListener('change', () => { chosen = select.value; store('voiceName', chosen); update(); });
    test.addEventListener('click', () => say('ready'));
    box.append(toggle, more, status);
    views.push({ label, toggle, more, select, test, status });
  }
  synth()?.addEventListener?.('voiceschanged', update);
  onLang(update);
  update();
}
