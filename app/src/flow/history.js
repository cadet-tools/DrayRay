// Sēriju vēsture („Mans progress” un „Rezultāti”). Rāda tikai šajā ierīcē saglabātās sērijas.
import { TARGET_CONFIG } from '../config.js';
import { exercise } from '../exercises.js';
import { getLang, num, t } from '../i18n.js';
import { loadPrivacy } from '../data/profile.js';
import { clearResults, listResults } from '../results.js';
import { h, link } from '../shell/dom.js';
import { exerciseName } from './home.js';
import { targetSvg } from './targetSvg.js';

const when = (time) => new Date(time).toLocaleString(getLang() === 'lv' ? 'lv-LV' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const name = (r) => (exercise(r.exercise) ? exerciseName(exercise(r.exercise), r.shots.length) : r.exercise);
const points = (r) => `${r.total} / ${r.shots.length * TARGET_CONFIG.rings}`;

function details(r) {
  const who = r.group ? t('hist.participant', { n: r.participant }) : '';
  const summary = h('summary', {}, h('span', { class: 'hist-when' }, when(r.time)), h('span', { class: 'hist-name' }, [name(r), who, r.distance ? `${r.distance} m` : ''].filter(Boolean).join(' · ')), h('b', {}, points(r)));
  const node = h('details', { class: 'hist-item', 'data-id': r.eventId }, summary);
  // Mērķi un tabulu veido tikai tad, kad sēriju atver.
  node.addEventListener('toggle', () => {
    if (!node.open || node.children.length > 1) return;
    const svg = targetSvg(TARGET_CONFIG, '');
    svg.setShots(r.shots, { connect: true });
    const rows = r.shots.map((s, i) => h('tr', {}, h('td', {}, `${i + 1}.`), h('td', {}, String(s.score)), h('td', {}, `${num(s.time || 0, 2)} s`)));
    node.append(h('div', { class: 'hist-body' }, svg,
      h('table', { class: 'result-table' }, h('thead', {}, h('tr', {}, ...['score.shot', 'score.points', 'score.time'].map((k) => h('th', { scope: 'col' }, t(k))))), h('tbody', {}, ...rows))));
  });
  return node;
}

// Labākais rezultāts katram vingrinājumam un šāvienu skaitam, tikai individuālās sērijas.
function records(list) {
  const best = new Map();
  for (const r of list) {
    if (r.group) continue;
    const key = `${r.exercise}|${r.shots.length}`;
    if (!best.has(key) || r.total > best.get(key).total) best.set(key, r);
  }
  return [...best.values()];
}

export function historyView() {
  const list = [...listResults()].reverse();
  const box = h('div', { class: 'history' });
  const draw = () => {
    const items = [...listResults()].reverse();
    const parts = [h('p', { class: 'note' }, t('hist.local')), h('p', { class: 'hint' }, t('hist.unverified'))];
    if (!loadPrivacy().keepResults) parts.push(h('p', { class: 'status warn' }, t('hist.off'), ' ', link('#/konts-privatums', {}, t('nav.kontsPrivatums'))));
    if (!items.length) parts.push(h('p', { class: 'hist-empty' }, t('hist.empty')));
    else {
      parts.push(h('p', { class: 'hist-sum' }, t('hist.sum', { n: items.length, shots: items.reduce((s, r) => s + r.shots.length, 0) })));
      const best = records(items);
      if (best.length) parts.push(h('h2', {}, t('hist.best')), h('ul', { class: 'hist-best' }, ...best.map((r) => h('li', {}, `${name(r)}: `, h('b', {}, points(r)), ` (${when(r.time)})`))));
      const clear = h('button', { type: 'button', class: 'danger', id: 'histClear' }, t('hist.clear'));
      clear.addEventListener('click', () => {
        if (!clear.dataset.sure) { clear.dataset.sure = '1'; clear.textContent = t('hist.clearSure'); return; }
        clearResults();
        draw();
      });
      parts.push(h('h2', {}, t('hist.all')), h('div', { class: 'hist-list' }, ...items.map(details)), clear);
    }
    box.replaceChildren(...parts);
  };
  draw(list);
  return [box];
}
