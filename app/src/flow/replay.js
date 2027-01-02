// Atskaņošana pēc sērijas: „Šāviena brīdis” (šāvieni pa vienam, targetSvg play) vai „Šāviena laika josla” (īstajā laikā).
// Tikai rāda ierakstīto: šāviena vietu, laiku un kustību līdz 1,2 s pēc tā. Ceļa pirms šāviena nav: lāzers tad nedeg.
import { audio } from '../audio.js';
import { TARGET_CONFIG } from '../config.js';
import { num, t } from '../i18n.js';
import { h } from '../shell/dom.js';

export const TAIL = 1.2;   // tik ilgi pēc šāviena uztver kustību (shooter.js TRACE_CAPTURE_MS)
const LEAD = 0.6;          // poga un zīme atver brīdi nedaudz pirms šāviena
const STILL_MM = 2;
const RATES = { 0.5: 1, 1: 2, 2: 0.5 };
const MODE_KEY = 'dryray_replay_mode';
const savedMode = () => { try { return localStorage.getItem(MODE_KEY) === 'moment' ? 'moment' : 'line'; } catch (_) { return 'line'; } };

// Šāvienu brīži sekundēs kopš starta. time ir laiks kopš iepriekšējā šāviena.
export function moments(shots) {
  let sum = 0;
  return shots.map((s) => (sum += Math.max(0, s.time || 0)));
}

// Kustība no trāpījuma līdz pēdējam redzētajam punktam: mm un virziena atslēgas; null, ja kustība nav ierakstīta.
export function drift(shot, config = TARGET_CONFIG) {
  const last = shot.trace?.length > 1 ? shot.trace[shot.trace.length - 1] : null;
  if (!last) return null;
  const x = (last.u - shot.u) * config.calibrationWidthCm * 10, y = (last.v - shot.v) * config.calibrationWidthCm * 10;
  const mm = Math.hypot(x, y);
  if (mm < STILL_MM) return { mm, to: [] };
  const wide = (v) => Math.abs(v) > mm * 0.38;
  return { mm, to: [wide(x) ? (x > 0 ? 'right' : 'left') : '', wide(y) ? (y > 0 ? 'down' : 'up') : ''].filter(Boolean) };
}
const driftText = (d) => (!d ? t('replay.afterNone') : !d.to.length ? t('replay.still') : t('replay.after', { mm: num(d.mm, 0), to: d.to.map((k) => t(`replay.${k}`)).join(' ') }));

// svg: targetSvg ar jau uzzīmētiem šāvieniem (setShots). onShot(i): iezīmē rindu tabulā, -1 noņem. onClose: aizvērta atskaņošana.
// points: vai rādīt punktus. Atdod { node, close }.
export function replayPanel(svg, shots, { onShot = () => {}, onClose = () => {}, points = true } = {}) {
  const at = moments(shots), end = at[at.length - 1] + TAIL;
  const pos = (x) => `${(x / end) * 100}%`;
  let mode = savedMode(), rate = 1, now = 0, playing = false, open = true, shown = null;
  const button = (key, fn, attrs = {}) => { const b = h('button', { type: 'button', ...attrs }, t(key)); b.addEventListener('click', () => { audio.click(); fn(); }); return b; };

  const pick = { moment: button('replay.moment', () => setMode('moment')), line: button('replay.line', () => setMode('line')) };
  const title = h('b'), before = h('span'), after = h('span');
  const info = h('div', { class: 'rp-info' }, title, before, after);
  const marks = shots.map((s, i) => {
    const b = h('button', { type: 'button', class: 'rp-mark', 'aria-label': t('replay.shot', { n: i + 1 }) }, String(i + 1));
    b.style.left = pos(at[i]);
    b.addEventListener('click', () => { audio.click(); seek(at[i] - LEAD); });
    return b;
  });
  const tails = shots.map((s, i) => {
    const length = s.trace?.length > 1 ? Math.min(TAIL, s.trace[s.trace.length - 1].t || 0, (at[i + 1] ?? Infinity) - at[i]) : 0;
    const n = h('i', { class: 'rp-tail' });
    n.style.left = pos(at[i]);
    n.style.width = pos(length);
    return n;
  });
  const head = h('i', { class: 'rp-head' });
  const line = h('div', { class: 'rp-line', role: 'group', 'aria-label': t('replay.line') }, h('i', { class: 'rp-base' }), ...tails, ...marks, head);
  const prev = button('replay.prevSign', () => { const i = at.findLastIndex((x) => x - LEAD < now - 0.05); seek(i < 0 ? 0 : at[i] - LEAD); }, { class: 'rp-prev', 'aria-label': t('replay.prev'), title: t('replay.prev') });
  const next = button('replay.nextSign', () => { const i = at.findIndex((x) => x - LEAD > now + 0.05); seek(i < 0 ? end : at[i] - LEAD); }, { class: 'rp-next', 'aria-label': t('replay.next'), title: t('replay.next') });
  const go = button('replay.play', () => { if (mode === 'moment') moment(); else if (playing) { playing = false; draw(); } else play(); }, { class: 'rp-play go' });
  const speed = button('replay.play', () => { rate = RATES[rate]; draw(); }, { class: 'rp-rate' });
  const node = h('div', { class: 'rp-panel', role: 'group', 'aria-label': t('solo.replay') },
    h('div', { class: 'rp-mode' }, pick.moment, pick.line), info, line, h('div', { class: 'rp-keys' }, prev, go, next, speed),
    button('replay.close', () => close(), { class: 'rp-close' }));

  const moment = () => svg.play(shots, (i) => { if (open && mode === 'moment') onShot(i); });
  function setMode(value) {
    mode = value;
    try { localStorage.setItem(MODE_KEY, mode); } catch (_) { /* izvēle paliek tikai šai reizei */ }
    playing = false;
    now = 0;
    svg.stop();
    onShot(-1);
    draw();
    if (mode === 'moment') moment();
  }
  function seek(x) { now = Math.max(0, Math.min(end, x)); draw(); }
  function play() {
    if (now >= end) now = 0;
    playing = true;
    let last = performance.now();
    const step = (time) => {
      if (!playing || !open) return;
      if (!node.isConnected) { playing = false; return; }
      now = Math.min(end, now + (Math.max(0, time - last) / 1000) * rate);
      last = time;
      if (now >= end) playing = false;
      draw();
      if (playing) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    draw();
  }
  const write = (n, text) => { if (n.textContent !== text) n.textContent = text; };
  function draw() {
    for (const [key, b] of Object.entries(pick)) b.setAttribute('aria-pressed', String(key === mode));
    node.dataset.mode = mode;
    if (mode === 'moment') { write(go, t('replay.play')); return; }
    const last = at.findLastIndex((x) => x <= now), since = last < 0 ? 0 : now - at[last], over = now >= end;
    const following = !over && last >= 0 && since <= TAIL;
    // Starp šāvieniem rāda, cik laika pagājis līdz nākamajam.
    const current = over ? -1 : following ? last : last + 1;
    if (over) svg.stop(); else svg.showMoment(shots, last, since, following);
    const mm = shots.map((s) => drift(s)).filter(Boolean).map((d) => d.mm);
    if (over) {
      write(title, points ? `${t('score.points')}: ${shots.reduce((sum, s) => sum + s.score, 0)}` : t('replay.shots', { n: shots.length }));
      write(before, t('replay.avgTime', { s: num(at[at.length - 1] / shots.length, 2) }));
      write(after, mm.length ? t('replay.avgMm', { mm: num(mm.reduce((a, b) => a + b, 0) / mm.length, 0) }) : t('replay.afterNone'));
    } else {
      const s = shots[current];
      write(title, following && points ? `${t('replay.shot', { n: current + 1 })}: ${s.score}` : t('replay.shot', { n: current + 1 }));
      write(before, t('replay.before', { s: num(following ? s.time || 0 : now - (at[current - 1] || 0), 2) }));
      write(after, following ? driftText(drift(s)) : t('replay.afterNone'));
    }
    before.classList.toggle('on', !following);
    after.classList.toggle('on', following || over);
    head.style.left = pos(now);
    marks.forEach((m, i) => m.classList.toggle('on', i === current));
    write(go, t(playing ? 'one.pause' : over || !now ? 'replay.play' : 'one.resume'));
    write(speed, `${rate === 0.5 ? '½' : rate}×`);
    speed.setAttribute('aria-label', t('replay.rate', { n: num(rate, rate === 0.5 ? 1 : 0) }));
    if (shown !== current) { shown = current; onShot(current); }
  }
  function close() {
    if (!open) return;
    open = false;
    playing = false;
    svg.stop();
    onShot(-1);
    node.remove();
    onClose();
  }
  draw();
  if (mode === 'moment') moment(); else play();
  return { node, close };
}
