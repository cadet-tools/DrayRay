// Viena dalībnieka pārskats pēc vingrinājuma: grafiskais mērķis ar trāpījumiem, atskaņošana, analīze un šāvienu tabula.
// Tikai rāda jau saskaitītos šāvienus.
import { aimedShots } from '../analysis/aim.js';
import { analysisButton } from '../analysis/view.js';
import { analyseGroup, MIN_SHOTS } from '../analysis/group.js';
import { audio } from '../audio.js';
import { TARGET_CONFIG } from '../config.js';
import { hasTargets, targetTable } from '../flow/targetSplit.js';
import { replayPanel } from '../flow/replay.js';
import { hoverOrTap, targetSvg } from '../flow/targetSvg.js';
import { num, t } from '../i18n.js';
import { groupStats } from '../scoring.js';
import { h } from '../shell/dom.js';
import { sheetById } from '../targets/catalog.js';

const seconds = (s) => `${num(s, 2)} s`;
const fact = (key, value) => h('div', {}, h('dt', {}, t(key)), h('dd', {}, value));

// shots: [{ u, v, score, time, target?, trace? }]; laiks ir starplaiks vai, kārtu uzdevumos, laiks kopš signāla.
export function reviewView({ drill, plan, shots, name = '', remember = true }) {
  const svg = targetSvg(TARGET_CONFIG, t('drill.targetLabel', { name: name || t('drill.you') }), drill.sheet ? sheetById(drill.sheet) : null).zoomable();
  const target = h('div', { class: 'drill-target' }, svg);
  const title = name ? h('h3', {}, name) : null;
  if (!shots.length) return [title, target, h('div', { class: 'drill-info' }, h('p', { class: 'hint' }, t('drill.noShots')))].filter(Boolean);

  const many = hasTargets(shots) && new Set(shots.map((s) => s.target)).size > 1;
  let rows = [];
  const highlight = (i) => rows.forEach((row, n) => row.classList.toggle('hi', n === i));
  const both = (i) => { if (svg.classList.contains('playing')) return; svg.highlight(i); highlight(i); };
  rows = shots.map((s, i) => {
    const row = h('tr', {}, h('td', {}, `${i + 1}.`), many ? h('td', {}, String(s.target || '—')) : null, h('td', {}, String(s.score)), h('td', {}, seconds(s.time || 0)));
    hoverOrTap(row, i, both);
    return row;
  });
  svg.setShots(shots, { traces: true, connect: true, onHover: both });

  const replay = h('button', { type: 'button', class: 'drill-replay' }, t('solo.replay'));
  const tools = h('div', { class: 'drill-tools' });
  let info = null;
  replay.addEventListener('click', () => {
    audio.click();
    const panel = replayPanel(svg, shots, { onShot: highlight, onClose: () => { info.classList.remove('replaying'); tools.hidden = false; replay.focus({ preventScroll: true }); } });
    info.classList.add('replaying');
    tools.hidden = true;
    tools.before(panel.node);
  });

  const aimed = aimedShots(drill, shots, plan);
  const group = aimed && shots.length > 1 ? analyseGroup(aimed.shots, TARGET_CONFIG) : null;
  const analyse = aimed ? analysisButton(aimed.shots, { remember, aimed: aimed.aimed }) : null;
  const times = shots.filter((s) => s.score > 0 && s.time > 0).map((s) => s.time);
  const hits = shots.filter((s) => s.score > 0).length;
  const why = analyse ? null : aimed ? t('drill.fewShots', { n: MIN_SHOTS }) : t('drill.noGroup');
  const facts = h('dl', { class: 'drill-facts' },
    fact('drill.accuracy', `${hits}/${shots.length} · ${num((hits / shots.length) * 100, 0)} %`),
    times.length ? fact('drill.fastest', seconds(Math.min(...times))) : null,
    times.length ? fact('drill.average', seconds(times.reduce((a, b) => a + b, 0) / times.length)) : null,
    group ? fact('drill.groupSize', `${num(groupStats(aimed.shots, TARGET_CONFIG.calibrationWidthCm).mm, 0)} mm`) : null);
  const table = h('table', { class: 'result-table drill-shots' },
    h('thead', {}, h('tr', {}, ...['score.shot', ...(many ? ['hist.target'] : []), 'score.points', 'score.time'].map((k) => h('th', { scope: 'col' }, t(k))))), h('tbody', {}, ...rows));
  tools.append(...[replay, analyse].filter(Boolean));
  info = h('div', { class: 'drill-info' },
    tools,
    h('h4', {}, t('drill.analysis')), facts, why ? h('p', { class: 'hint' }, why) : null,
    table, many ? targetTable(shots) : null);
  return [title, target, info].filter(Boolean);
}
