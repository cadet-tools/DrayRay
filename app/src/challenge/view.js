// Lapa „Dienas izaicinājums”: šodienas uzdevums, ieskaitītais mēģinājums un salīdzinājums ar paša agrākajiem.
import { audio } from '../audio.js';
import { loadPrivacy } from '../data/profile.js';
import { exercise } from '../exercises.js';
import { exerciseName } from '../flow/home.js';
import { valueText } from '../flow/valueText.js';
import { getLang, t } from '../i18n.js';
import { listResults } from '../results.js';
import { h, link } from '../shell/dom.js';
import { toast } from '../ui.js';
import { better, dayState, tagOf } from './daily.js';

const EARLIER = 10;
const locale = () => (getLang() === 'lv' ? 'lv-LV' : 'en-GB');
const dayText = (key, options = { day: 'numeric', month: 'long', year: 'numeric' }) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(locale(), options); };
const shown = (x, measure) => (x.value === null ? t('day.unfinished') : valueText(measure, x.value));

export const dailyState = () => dayState(listResults());
export const challengeName = (id) => { const ex = exercise(id); return exerciseName(ex, ex.shots); };
export const dailyShort = () => { const s = dailyState(); return s.today ? t('day.doneShort', { v: shown(s.today, s.measure) }) : challengeName(s.ex); };

// Uzdevums palaišanai (app.js). Diena un tas, vai mēģinājums vēl ieskaitāms, noskaidrojas sērijas beigās.
export function dailyTask() {
  const at = new Date();
  let counted = false;
  return {
    ex: dailyState().ex, route: 'izaicinajums', back: 'day.back',
    tag() { counted = loadPrivacy().keepResults && !dayState(listResults(), at).today; return counted ? tagOf(at) : ''; },
    done() { toast(counted ? 'day.toastCounted' : loadPrivacy().keepResults ? 'day.toastExtra' : 'day.toastOff', counted ? 'ok' : 'warn'); }
  };
}

function compare(s) {
  if (s.today.value === null || !s.last) return null;
  const { measure, last } = s;
  const diff = Math.abs(s.today.value - last.value);
  const day = dayText(last.day, { day: '2-digit', month: '2-digit' });
  const text = valueText(measure, diff);
  if (text === valueText(measure, 0)) return h('p', {}, t('day.same', { day }));
  const up = better(measure, s.today.value, last.value);
  return h('p', { class: up ? 'day-up' : null }, t(up ? 'day.up' : 'day.down', { d: text, day }));
}

export function challengeView(start) {
  const s = dailyState();
  const go = h('button', { type: 'button', class: s.today ? null : 'go', id: 'dayStart' }, t(s.today ? 'day.extra' : 'day.start'));
  go.addEventListener('click', () => { audio.click(); start(dailyTask()); });
  const card = h('section', { class: 'day-card', 'data-done': s.today ? '1' : null },
    h('p', { class: 'hint' }, new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })),
    h('h2', {}, challengeName(s.ex)),
    h('p', {}, t(`ex.${s.ex}About`)),
    ...(s.today
      ? [h('p', { class: 'day-result' }, h('span', {}, t('day.counted')), h('b', {}, shown(s.today, s.measure))), compare(s)]
      : [h('p', {}, t('day.rule'))]),
    h('div', { class: 'row' }, go));
  const table = s.earlier.length ? h('table', { class: 'result-table day-earlier' },
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('day.colDay')), h('th', { scope: 'col' }, t('day.colResult')))),
    h('tbody', {}, ...s.earlier.slice(-EARLIER).reverse().map((x) => h('tr', { class: x === s.best ? 'hi' : null },
      h('td', { 'data-label': t('day.colDay') }, dayText(x.day)),
      h('td', { 'data-label': t('day.colResult') }, shown(x, s.measure), x === s.best ? ` · ${t('day.best')}` : ''))))) : null;
  return [
    loadPrivacy().keepResults ? null : h('p', { class: 'status warn' }, t('day.off'), ' ', link('#/konts-privatums', {}, t('nav.kontsPrivatums'))),
    card,
    h('h2', {}, t('day.earlier')),
    table || h('p', { class: 'hint' }, t('day.none')),
    link('#/progress', { class: 'btn-link' }, t('home.progress'))
  ];
}
