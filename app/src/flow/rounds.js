// Vairāku dalībnieku sērijas tabula: katra šāviena punkti un laiks, raunda un sērijas uzvarētājs,
// ātrākais trāpījums. Tikai rāda jau saskaitītos datus.
import { el, icon } from '../dom.js';
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';

// Labākais: vairāk punktu, tad mazāks laiks. Pilnīgi vienādiem uzvarētāja nav.
export function bestOf(list) {
  const sorted = list.filter((x) => x && x.score > 0).sort((a, b) => b.score - a.score || a.time - b.time);
  if (!sorted.length || (sorted[1] && sorted[1].score === sorted[0].score && sorted[1].time === sorted[0].time)) return null;
  return sorted[0];
}

function table(people, scored) {
  const shots = people.flatMap((p) => p.shots);
  const hits = shots.filter((s) => !scored || s.score > 0);
  const fastest = hits.length ? Math.min(...hits.map((s) => s.time || 0)) : null;
  const totals = people.map((p, i) => ({ i, score: p.shots.reduce((s, x) => s + x.score, 0), time: p.shots.reduce((s, x) => s + (x.time || 0), 0) }));
  const winner = scored ? bestOf(totals) : null;
  const rows = Array.from({ length: Math.max(...people.map((p) => p.shots.length)) }, (_, n) => {
    const round = people.map((p) => p.shots[n]);
    const best = scored && round.filter(Boolean).length > 1 ? bestOf(round) : null;
    return h('tr', {}, h('th', { scope: 'row' }, `${n + 1}.`), ...round.map((s) => {
      if (!s) return h('td', {}, '—');
      const fast = hits.includes(s) && (s.time || 0) === fastest;
      const mark = fast ? h('span', { class: 'fastest', title: t('rounds.fastest') }) : null;
      if (mark) mark.innerHTML = `${icon('bolt')}<span class="sr-only">${t('rounds.fastest')}</span>`;
      return h('td', { class: best === s ? 'win' : null }, scored ? h('b', {}, String(s.score)) : null, h('span', {}, `${num(s.time || 0, 2)} s`), mark);
    }));
  });
  return h('table', { class: 'result-table rounds-table' },
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('score.shot')), ...people.map((p, i) => h('th', { scope: 'col', class: winner?.i === i ? 'win' : null }, p.name, winner?.i === i ? h('small', {}, t('rounds.winner')) : null)))),
    h('tbody', {}, ...rows),
    h('tfoot', {}, h('tr', {}, h('th', { scope: 'row' }, t('score.total')), ...totals.map((x) => h('td', { class: winner?.i === x.i ? 'win' : null }, scored ? h('b', {}, String(x.score)) : null, h('span', {}, `${num(x.time, 2)} s`))))));
}

export function watchRounds({ getSession, isScored }) {
  const box = el('rounds');
  const open = el('roundsBtn');
  const show = (on) => box.classList.toggle('open', on);
  open.addEventListener('click', () => show(true));
  el('roundsClose').addEventListener('click', () => show(false));
  let key = '';
  window.addEventListener('resize', () => { key = '-'; });
  const loop = () => {
    requestAnimationFrame(loop);
    const session = getSession();
    const list = session && !session.setup.solo && session.shooters.length > 1 ? session.shooters : [];
    const ready = list.length && !list.some((s) => s.isActive) && list.some((s) => s.state === 'done' && s.shots.length);
    const next = ready ? [document.documentElement.lang, ...list.map((s) => `${s.root.querySelector('.name').textContent}:${s.shots.length}:${s.shots.map((x) => x.score).join()}`)].join('|') : '';
    if (next === key) return;
    key = next;
    const grid = el('shooterGrid');
    grid.style.minHeight = '';
    box.classList.add('hidden');
    // Datorā tabula ir zem logiem: logi saglabā savu augstumu un lapa kļūst ritināma.
    if (ready && !document.documentElement.classList.contains('phone')) grid.style.minHeight = `${grid.offsetHeight}px`;
    box.classList.toggle('hidden', !ready);
    open.classList.toggle('hidden', !ready);
    if (!ready) { show(false); return; }
    el('roundsBody').replaceChildren(table(list.map((s) => ({ name: s.root.querySelector('.name').textContent, shots: s.shots })), isScored()));
  };
  requestAnimationFrame(loop);
}
