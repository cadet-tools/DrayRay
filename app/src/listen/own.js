// Savas balss ieraksti piecām komandām, ko saka programma: katrai komandai „Ierakstīt”, „Noklausīties” un „Dzēst”.
import { onLang, put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { CLIP_KEYS, hasClip, setClip } from './clips.js';
import { cancelRecord, meter, micSupported, record } from './mic.js';

export function initOwnVoice({ click, say, changed }) {
  if (!micSupported()) return;
  let busy = '', problem = '', fresh = '';
  const views = [];
  const update = () => {
    for (const v of views) {
      for (const r of v.rows) {
        const own = hasClip(r.key), now = busy === r.key;
        put(r.state, own ? 'own.yes' : 'own.no');
        r.state.toggleAttribute('data-ok', own);
        put(r.rec, now ? 'listen.finish' : own ? 'own.redo' : 'own.rec');
        r.del.classList.toggle('hidden', !own || now);
        r.play.classList.toggle('hidden', !own || now);
      }
      v.level.classList.toggle('hidden', !busy);
      put(v.status, problem || (busy ? 'own.speak' : fresh ? 'own.saved' : 'own.hint'));
      v.status.classList.toggle('warn', !!problem);
      v.status.classList.toggle('own-now', !!busy && !problem);
    }
  };
  const done = (key, samples) => {
    busy = '';
    if (setClip(key, samples)) { fresh = key; changed(); say(key); } else problem = 'toast.noStorage';
    update();
  };
  for (const box of document.querySelectorAll('[data-voice] .voice-more')) {
    const status = h('p', { class: 'hint', role: 'status' }), level = meter(), title = h('b');
    put(title, 'own.title');
    const rows = CLIP_KEYS.map((key) => {
      const name = h('span'), state = h('small');
      put(name, `voice.${key}`);
      const [rec, play, del] = ['rec', 'play', 'del'].map((what) => h('button', { type: 'button', 'data-do': `own-${what}-${key}` }));
      put(play, 'voice.test'); put(del, 'own.del');
      rec.addEventListener('click', () => {
        click(); problem = fresh = '';
        if (busy === key) { busy = ''; cancelRecord(); } else {
          busy = key;
          // Klikšķa skaņu neieraksta.
          setTimeout(() => { if (busy === key) record((x) => done(key, x), (why) => { busy = ''; problem = why; update(); }); }, 200);
        }
        update();
      });
      play.addEventListener('click', () => { if (!busy) say(key); });
      del.addEventListener('click', () => { click(); fresh = ''; setClip(key, null); changed(); update(); });
      return { key, state, rec, play, del, row: h('li', {}, h('div', {}, name, state), h('div', { class: 'own-do' }, rec, play, del)) };
    });
    box.append(h('div', { class: 'own-voice' }, title, status, level, h('ul', {}, ...rows.map((r) => r.row))));
    views.push({ rows, status, level });
  }
  onLang(update);
  update();
}
