// Scenārija skatā: saglabātās sērijas, kas izšautas ar šo scenāriju. Tikai lasa kopīgo rezultātu krātuvi.
import { getLang, put, t } from '../i18n.js';
import { listResults } from '../results.js';
import { h } from '../shell/dom.js';
import { secondsText } from '../drills/traseView.js';

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const day = (time) => new Date(time).toLocaleDateString(getLang(), { day: '2-digit', month: '2-digit', year: 'numeric' });

export function scenarioResults(s) {
  const list = listResults().filter((r) => r.scenarioId === s.id).sort((a, b) => a.time - b.time);
  const box = h('section', { class: 'sc-block sc-results' }, tx('h3', 'sc.res.title'));
  if (!list.length) { box.append(tx('p', 'sc.res.none', { class: 'note' })); return box; }
  // Trasē labākais ir īsākais laiks kopā ar sodu.
  const time = (r) => r.mix?.course?.final ?? null;
  const best = list.reduce((b, r) => (time(r) !== null || time(b) !== null ? (time(r) ?? Infinity) < (time(b) ?? Infinity) : r.total > b.total) ? r : b), last = list[list.length - 1];
  const older = list.filter((r) => r.scenarioRev !== s.rev).length;
  const shown = (r) => `${time(r) === null ? r.total : secondsText(time(r))} (${day(r.time)})`;
  const fact = (key, value) => [tx('dt', key), h('dd', {}, value)];
  const go = (route, key) => tx('a', key, { class: 'btn-link', href: `#/${route}`, 'data-route': route });
  box.append(h('dl', {}, ...fact('sc.res.series', String(list.length)), ...fact('sc.res.best', shown(best)), ...fact('sc.res.last', shown(last))));
  if (older) box.append(h('p', { class: 'note' }, t('sc.res.older', { n: older })));
  box.append(h('div', { class: 'sc-actions' }, ...[list.some((r) => !r.name && !r.groupName) && go('progress', 'sc.res.solo'), list.some((r) => r.group) && go('rezultati', 'sc.res.leader')].filter(Boolean)));
  return box;
}
