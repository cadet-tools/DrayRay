// Šāvienu kopsavilkums pa mērķiem: vēsturei un dalībnieka telefonam. Rindu summa vienmēr sakrīt ar kopsummu.
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';

export const hasTargets = (shots) => shots.some((s) => s.target);

export function targetSplit(shots) {
  const by = new Map();
  for (const s of shots) {
    const key = s.target || 0;
    const row = by.get(key) || { target: key, shots: 0, points: 0 };
    row.shots += 1;
    row.points += s.score;
    by.set(key, row);
  }
  // Šāvienus bez mērķa numura rāda atsevišķi un nevienam mērķim nepieskaita.
  return [...by.values()].sort((a, b) => (a.target || Infinity) - (b.target || Infinity));
}

export function targetTable(shots) {
  const line = (label, n, points) => h('tr', {}, h('th', { scope: 'row' }, label), h('td', {}, String(n)), h('td', {}, String(points)), h('td', {}, num(points / n, 1)));
  return h('div', { class: 'target-split' }, h('table', { class: 'result-table' },
    h('thead', {}, h('tr', {}, ...['hist.target', 'hist.tileShots', 'score.total', 'score.avg'].map((k) => h('th', { scope: 'col' }, t(k))))),
    h('tbody', {}, ...targetSplit(shots).map((r) => line(r.target ? String(r.target) : t('hist.noTarget'), r.shots, r.points))),
    h('tfoot', {}, line(t('hist.total'), shots.length, shots.reduce((sum, s) => sum + s.score, 0)))));
}
