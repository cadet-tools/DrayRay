// Projektora spēles pārskats: skatuve ar plāksnēm un katra šāviena vieta, atskaņošana un īsa analīze.
// Zīmē tikai vadības lapā; projicēto attēlu nemaina.
import { audio } from '../audio.js';
import { num, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { PLATE_R, STAGE, plateX, plateY } from './game.js';

const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};
const seconds = (ms) => `${num(ms / 1000, 2)} s`;
const STEP_MS = 700;

// shots: [{ x, y, at, player, hit }]; at ir ms kopš starta. names: spēlētāju vārdi.
export function gameReview(state, names) {
  const { shots } = state;
  if (!shots.length) return [];
  const svg = node('svg', { viewBox: `0 0 ${STAGE.w} ${STAGE.h}`, class: 'proj-stage', role: 'img', 'aria-label': t('proj.stageLabel') });
  svg.append(node('rect', { width: STAGE.w, height: STAGE.h, class: 'ps-back' }), node('rect', { x: STAGE.w / 2 - 17, y: 110, width: 34, height: STAGE.h - 160, class: 'ps-post' }));
  for (const p of state.plates) {
    // Divatā plāksnes pārlec no puses uz pusi, tāpēc rāda abas vietas.
    for (const side of state.players === 2 ? [0, 1] : [p.side]) svg.append(node('circle', { cx: plateX(side), cy: plateY(p.row), r: PLATE_R, class: `ps-plate p${state.players === 2 ? side : 0}` }));
  }
  const dots = shots.map((s, i) => {
    const g = node('g', { class: `ps-shot p${s.player}${s.hit ? '' : ' miss'}` });
    g.append(node('circle', { cx: s.x, cy: s.y, r: 24 }), node('text', { x: s.x, y: s.y }, i + 1));
    svg.append(g);
    return g;
  });
  const rows = shots.map((s, i) => h('tr', {}, h('td', {}, `${i + 1}.`), state.players === 2 ? h('td', {}, names[s.player]) : null, h('td', {}, t(s.hit ? 'proj.hit' : 'proj.miss')), h('td', {}, seconds(s.at))));
  const mark = (at) => { rows.forEach((r, i) => r.classList.toggle('hi', i === at)); dots.forEach((d, i) => d.classList.toggle('hi', i === at)); };
  let run = 0;
  const replay = h('button', { type: 'button', 'data-proj': 'replay' });
  put(replay, 'solo.replay');
  replay.addEventListener('click', () => {
    audio.click();
    const me = ++run;
    dots.forEach((d) => { d.style.display = 'none'; });
    const step = (i) => {
      if (me !== run) return;
      if (i >= dots.length) { mark(-1); return; }
      dots[i].style.display = '';
      mark(i);
      setTimeout(() => step(i + 1), STEP_MS);
    };
    step(0);
  });
  const facts = names.slice(0, state.players).map((name, player) => {
    const own = shots.filter((s) => s.player === player);
    const hits = own.filter((s) => s.hit);
    const gaps = hits.slice(1).map((s, i) => s.at - hits[i].at);
    if (!own.length) return null;
    return h('p', {}, state.players === 2 ? h('b', {}, `${name}: `) : null, [
      `${t('proj.missed')}: ${own.length - hits.length}`,
      hits.length ? `${t('proj.firstHit')}: ${seconds(hits[0].at)}` : '',
      gaps.length ? `${t('proj.gap')}: ${seconds(gaps.reduce((a, b) => a + b, 0) / gaps.length)}` : ''
    ].filter(Boolean).join(' · '));
  });
  return [svg, h('div', { class: 'proj-row' }, replay), h('h4', {}, t('drill.analysis')), ...facts.filter(Boolean),
    h('table', { class: 'result-table proj-shots' },
      h('thead', {}, h('tr', {}, ...['score.shot', ...(state.players === 2 ? ['proj.colShooter'] : []), 'proj.result', 'score.time'].map((k) => h('th', { scope: 'col' }, t(k))))), h('tbody', {}, ...rows))];
}
