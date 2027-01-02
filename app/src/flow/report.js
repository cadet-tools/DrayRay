// Pārskats PDF failam (09-03): balta A4 lapa, ko pārlūks izdrukā vai saglabā kā PDF. Neko nesūta un neglabā.
// Pārlūka paša PDF, nevis bibliotēka: latviešu burti, druka un teksta meklēšana strādā bez papildu fontiem.
import { TARGET_CONFIG } from '../config.js';
import { t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { targetSvg } from './targetSvg.js';

const table = (head, rows) => h('table', {}, h('thead', {}, h('tr', {}, ...head.map((x) => h('th', { scope: 'col' }, x)))),
  h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((x) => h('td', {}, x))))));

// facts: [[nosaukums, vērtība]]; people: { head, rows } vai null; best: [{ name, lines, shots, sheet }]; series: { head, rows }
export function printReport({ title, period, filters, facts, people, best, series, file }) {
  document.getElementById('report')?.remove();
  const box = h('section', { id: 'report', 'aria-hidden': 'true' },
    h('header', {}, h('b', {}, 'DRYRAY'), h('span', {}, 'CADET.LV')),
    h('h1', {}, title), h('p', {}, period), filters ? h('p', {}, filters) : null,
    h('dl', {}, ...facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    ...(people ? [h('h2', {}, t('hist.people')), table(people.head, people.rows)] : []),
    h('h2', {}, t('hist.best')),
    h('div', { class: 'report-targets' }, ...best.map((x) => {
      const svg = targetSvg(TARGET_CONFIG, '', x.sheet);
      svg.setShots(x.shots, { connect: true });
      return h('figure', {}, svg, h('figcaption', {}, h('b', {}, x.name), ...x.lines.map((l) => h('span', {}, l))));
    })),
    h('h2', {}, t('hist.all')), table(series.head, series.rows),
    h('p', { class: 'report-note' }, t('rep.note')));
  document.body.append(box);
  const page = document.title;
  const done = () => {
    window.removeEventListener('afterprint', done);
    document.title = page;
    delete document.documentElement.dataset.report;
    box.remove();
  };
  window.addEventListener('afterprint', done);
  document.title = file; // pārlūks to piedāvā kā PDF faila nosaukumu
  document.documentElement.dataset.report = '1';
  window.print();
}
