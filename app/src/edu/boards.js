// Uzdevumu laukumi. Katrs laukums pieņem pieskārienu, peli un tastatūru un ziņo vērtību ar onInput(value).
//   el             laukuma elements
//   draw(view)     pārzīmē; view = { input, open, done, ok, hint }
//   focus()        fokuss uz to daļu, ar kuru atbild
import { t } from '../i18n.js';
import { TASKS, SHAPES, ringAt, pointText, spread } from './tasks.js';

const PATHS = {
  circle: '<circle cx="50" cy="50" r="34"/>',
  triangle: '<path d="M50 14 88 82H12z"/>',
  square: '<path d="M18 18h64v64H18z"/>',
  diamond: '<path d="M50 8 82 50 50 92 18 50z"/>',
  star: '<path d="M50 8 62 38 94 40 69 60 78 92 50 74 22 92 31 60 6 40 38 38z"/>',
  plus: '<path d="M37 12h26v25h25v26H63v25H37V63H12V37h25z"/>',
  hexagon: '<path d="M28 14h44l22 36-22 36H28L6 50z"/>',
  ring: '<path fill-rule="evenodd" d="M50 12a38 38 0 1 0 0 76 38 38 0 0 0 0-76zm0 20a18 18 0 1 1 0 36 18 18 0 0 1 0-36z"/>',
  arrow: '<path d="M50 8 88 48H64v42H36V48H12z"/>'
};
export const shapeSvg = (name) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true">${PATHS[name]}</svg>`;

const node = (tag, cls, html = '') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; return n; };
const button = (cls, html = '') => { const b = node('button', cls, html); b.type = 'button'; return b; };
const f = (v) => v.toFixed(1);

/* ---------- Laukumi, kuros atbilde ir vieta ---------- */
// Pieskāriens rāda krustiņu, velkot to var precizēt, atlaižot vieta tiek pieņemta.
// Otru pirkstu vai plaukstu uz tāfeles ignorē, kamēr pirmais nav pacelts.
function pointBoard({ backdrop, toScreen, toValue, move, start, onInput, onMove, onUndo, marks }) {
  const el = node('div', 'edu-canvas', `<svg viewBox="0 0 1000 1000" tabindex="0" role="application">${backdrop}<g data-marks></g><g data-cursor></g></svg>`);
  const svg = el.firstChild;
  const cursorG = svg.querySelector('[data-cursor]');
  let cursor = start, active = null, open = false;

  const showCursor = (visible) => {
    if (!visible) { cursorG.innerHTML = ''; return; }
    const [x, y] = toScreen(cursor);
    cursorG.innerHTML = `<g class="edu-cursor" transform="translate(${f(x)} ${f(y)})"><circle r="30"/><path d="M-54 0h38M16 0h38M0-54v38M0 16v38"/></g>`;
  };
  const place = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    cursor = toValue(p.x, p.y);
    showCursor(true);
  };
  svg.addEventListener('pointerdown', (e) => {
    if (!open || active !== null || e.button > 0) return;
    active = e.pointerId;
    try { svg.setPointerCapture(active); } catch (_) { /* pieskāriens jau beidzies */ }
    place(e);
  });
  svg.addEventListener('pointermove', (e) => { if (e.pointerId === active) place(e); });
  const end = (e) => {
    if (e.pointerId !== active) return;
    active = null;
    showCursor(false);
    if (e.type === 'pointerup' && open) { place(e); showCursor(false); onInput(cursor); }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('keydown', (e) => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d) { cursor = move(cursor, d); showCursor(true); onMove(cursor); }
    else if (e.key === 'Enter' || e.key === ' ') { if (!e.repeat) onInput(cursor); }
    else if (e.key === 'Backspace') onUndo();
    else return;
    e.preventDefault();
  });
  svg.addEventListener('blur', () => showCursor(false));
  return {
    el,
    focus: () => svg.focus({ preventScroll: true }),
    draw(view) {
      open = view.open;
      if (!open) { active = null; showCursor(false); }
      svg.setAttribute('aria-label', t('edu.boardPoint'));
      svg.querySelector('[data-marks]').innerHTML = marks(view);
    }
  };
}

const dot = (x, y, label, cls = '') => `<g class="edu-dot ${cls}" transform="translate(${f(x)} ${f(y)})"><circle r="27"/><text dy=".35em">${label}</text></g>`;

/* Mērķis ar gredzeniem 1–10 */
const R = 470;
function target(p, opts) {
  let rings = '';
  for (let ring = 1; ring <= 10; ring++) {
    const r = R * (11 - ring) / 10;
    rings += `<circle cx="500" cy="500" r="${f(r)}" class="${ring >= 7 ? 'ring-in' : 'ring-out'}"/>`;
  }
  if (p.banned) {
    // Aizliegtais gredzens: svītrojums un ✕, ne tikai krāsa.
    const r = R * (10.5 - p.banned) / 10;
    rings += `<circle cx="500" cy="500" r="${f(r)}" class="ring-ban" stroke-width="${R / 10}"/>`;
  }
  for (let ring = 1; ring <= 10; ring++) {
    const y = ring === 10 ? 500 : 500 - R * (10.5 - ring) / 10;
    rings += `<text x="500" y="${f(y)}" dy=".35em" class="ring-no${ring >= 7 ? ' in' : ''}">${ring === p.banned ? '✕' : ring}${p.double && ring >= 7 && ring < 10 ? '×2' : ''}</text>`;
  }
  if (p.double) rings += '<text x="500" y="536" class="ring-no in small">×2</text>';
  return pointBoard({
    ...opts,
    backdrop: rings,
    start: { x: 0, y: 0 },
    toScreen: (c) => [500 + c.x * R, 500 - c.y * R],
    toValue: (x, y) => ({ x: (x - 500) / R, y: (500 - y) / R }),
    // Viens bultiņas nospiediens ir viens gredzens.
    move(c, [dx, dy]) {
      const n = { x: Math.round((c.x + dx * 0.1) * 10) / 10, y: Math.round((c.y + dy * 0.1) * 10) / 10 };
      return Math.hypot(n.x, n.y) < 1 ? n : c;
    },
    onInput: (c) => opts.onInput({ x: c.x, y: c.y, ring: ringAt(c.x, c.y) }),
    onMove: (c) => opts.say(t('edu.ringNo', { ring: ringAt(c.x, c.y) })),
    marks: (view) => view.input.map((s, i) => dot(500 + s.x * R, 500 - s.y * R, i + 1)).join('')
  });
}

/* Koordinātu tīkls vai skaitļu ass */
function grid(p, opts) {
  const { min, max } = p, line = !!p.line;
  const k = 860 / (max - min);
  const X = (v) => 70 + (v - min) * k, Y = (v) => (line ? 500 : 930 - (v - min) * k);
  const zeroX = X(0), zeroY = Y(0);
  let lines = '', labels = '';
  const sign = (v) => String(v).replace('-', '−');
  for (let v = min; v <= max; v++) {
    if (line) lines += `<path class="grid-tick" d="M${f(X(v))} 470v60"/>`;
    else lines += `<path class="grid-line" d="M${f(X(v))} 70V930M70 ${f(Y(v))}H930"/>`;
    labels += `<text class="grid-no" x="${f(X(v))}" y="${f(line ? 590 : zeroY + 40)}">${v === 0 && min < 0 ? '' : sign(v)}</text>`;
    if (!line && v !== 0) labels += `<text class="grid-no left" x="${f(zeroX - 12)}" y="${f(Y(v))}" dy=".35em">${sign(v)}</text>`;
  }
  const axes = line ? '<path class="grid-axis" d="M40 500H960"/>'
    : `<path class="grid-axis" d="M40 ${f(zeroY)}H970M${f(zeroX)} 960V30"/><text class="grid-name" x="978" y="${f(zeroY - 18)}">x</text><text class="grid-name" x="${f(zeroX + 26)}" y="44">y</text>`;
  const clamp = (v) => Math.max(min, Math.min(max, v));
  const mid = Math.round((min + max) / 2);
  const cross = (c, cls, sym) => dot(X(c.x), Y(c.y), sym, cls);
  return pointBoard({
    ...opts,
    backdrop: lines + axes + labels,
    start: { x: mid, y: line ? 0 : mid },
    toScreen: (c) => [X(c.x), Y(c.y)],
    toValue: (x, y) => ({ x: clamp(Math.round((x - 70) / k + min)), y: line ? 0 : clamp(Math.round((930 - y) / k + min)) }),
    move: (c, [dx, dy]) => ({ x: clamp(c.x + dx), y: line ? 0 : clamp(c.y + dy) }),
    onMove: (c) => opts.say(line ? sign(c.x) : pointText(c)),
    marks(view) {
      let out = '';
      if (p.start && (view.hint || view.done)) out += dot(X(p.start.x), Y(p.start.y), '', 'given');
      if (p.points) {
        if (view.done) out += p.points.map((q) => `<path class="grid-guide" d="M${f(X(q.x))} ${f(Y(q.y))}L${f(X(p.goal.x))} ${f(Y(p.goal.y))}"/>`).join('');
        out += p.points.map((q) => dot(X(q.x), Y(q.y), '', 'given')).join('');
      } else if (view.done && p.start) {
        out += `<path class="grid-guide" d="M${f(X(p.start.x))} ${f(Y(p.start.y))}H${f(X(p.goal.x))}V${f(Y(p.goal.y))}"/>`;
      } else if (view.done) {
        out += `<path class="grid-guide" d="M${f(X(p.goal.x))} ${f(zeroY)}V${f(Y(p.goal.y))}H${f(zeroX)}"/>`;
      } else if (view.hint && !p.start) {
        out += `<path class="grid-guide" d="M${f(X(p.goal.x))} 70V930"/>`;
      }
      const mine = view.input[0];
      if (mine && !(view.done && view.ok)) out += cross(mine, view.done ? 'wrong' : '', view.done ? '✕' : '●');
      if (view.done) out += cross(p.goal, 'right', '✓');
      return out;
    }
  });
}

/* ---------- Laukumi, kuros atbilde ir poga ---------- */
function buttonBoard(cls, count, make, { onInput }, paint) {
  const el = node('div', cls);
  el.setAttribute('role', 'group');
  const buttons = Array.from({ length: count }, (_, i) => {
    const b = button('edu-key', make(i));
    b.dataset.i = i;
    b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') !== 'true') onInput(i); });
    el.append(b);
    return b;
  });
  return {
    el, buttons,
    focus: () => (buttons.find((b) => b.getAttribute('aria-disabled') !== 'true') || buttons[0]).focus({ preventScroll: true }),
    draw(view) {
      el.setAttribute('aria-label', t('edu.boardButtons'));
      buttons.forEach((b, i) => { b.setAttribute('aria-disabled', String(!view.open)); paint(b, i, view); });
    }
  };
}
const mark = (b, kind) => {
  b.dataset.mark = kind;
  let m = b.querySelector('.edu-mark');
  if (!m) { m = node('span', 'edu-mark'); b.append(m); }
  m.textContent = kind === 'right' ? '✓' : kind === 'wrong' ? '✕' : '';
};

/* Atbilžu lauki A–D */
function fields(p, opts) {
  return buttonBoard('edu-fields', p.options.length, (i) => `<b class="edu-letter">${'ABCD'[i]}</b><span class="edu-answer"></span>`, opts, (b, i, view) => {
    b.querySelector('.edu-answer').textContent = TASKS.quiz.option(p, i);
    const mine = view.input[0] === i;
    b.classList.toggle('on', mine && !view.done);
    b.setAttribute('aria-pressed', String(mine));
    const dropped = view.hint && !view.done && TASKS.quiz.dropped(p).includes(i);
    b.classList.toggle('dropped', dropped);
    if (dropped) b.setAttribute('aria-disabled', 'true');
    mark(b, !view.done ? '' : p.options[i] === 0 ? 'right' : mine ? 'wrong' : '');
  });
}

/* Divas punktu grupas A un B */
function pair(p, opts) {
  const pic = (i) => {
    const c = (q, r, cls) => `<circle class="${cls}" cx="${f(100 + q.x * 92)}" cy="${f(100 - q.y * 92)}" r="${r}"/>`;
    const rings = [92, 64, 36].map((r) => `<circle class="pair-ring" cx="100" cy="100" r="${r}"/>`).join('');
    return `<b class="edu-letter">${'AB'[i]}</b><svg viewBox="0 0 200 200" aria-hidden="true">${rings}<path class="pair-ring" d="M94 100h12M100 94v12"/>${p.groups[i].map((q) => c(q, 7, 'pair-dot')).join('')}<g data-mean></g></svg><span class="sr-only"></span>`;
  };
  return buttonBoard('edu-pair', 2, pic, opts, (b, i, view) => {
    const g = p.groups[i], mine = view.input[0] === i;
    // Ekrāna lasītājam punktu vietas vārdos, bez gatavas atbildes.
    b.querySelector('.sr-only').textContent = g.map((q) => pointText({ x: Math.round(q.x * 10), y: Math.round(q.y * 10) })).join(', ');
    b.classList.toggle('on', mine && !view.done);
    b.setAttribute('aria-pressed', String(mine));
    if (view.done || view.hint) {
      const mx = 100 + 92 * g.reduce((a, q) => a + q.x, 0) / 5, my = 100 - 92 * g.reduce((a, q) => a + q.y, 0) / 5;
      b.querySelector('[data-mean]').innerHTML = `<circle class="pair-spread" cx="${f(mx)}" cy="${f(my)}" r="${f(spread(g) * 92)}"/><path class="pair-mean" d="M${f(mx - 9)} ${f(my)}h18M${f(mx)} ${f(my - 9)}v18"/>`;
    }
    mark(b, !view.done ? '' : p.goal === i ? 'right' : mine ? 'wrong' : '');
  });
}

/* Simbolu secība */
function memory(p, opts) {
  const board = buttonBoard('edu-memory', p.fields, (i) => shapeSvg(SHAPES[i]), opts, (b, i, view) => {
    b.setAttribute('aria-label', t(`shape.${SHAPES[i]}`));
    const at = view.input.length - 1;
    mark(b, view.done && !view.ok && view.input[at] === i ? 'wrong' : view.done && !view.ok && p.seq[at] === i ? 'right' : '');
  });
  board.el.dataset.n = p.fields;
  const flash = (i, ms) => {
    const b = board.buttons[i];
    b.classList.add('lit');
    setTimeout(() => b.classList.remove('lit'), ms);
  };
  board.flash = flash;
  // Rāda secību; alive() ir false, ja spēle pa to laiku pamesta.
  board.play = async (alive) => {
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    await pause(500);
    for (const i of p.seq) {
      if (!alive()) return;
      flash(i, p.pace * 0.7);
      opts.say(t(`shape.${SHAPES[i]}`));
      await pause(p.pace);
    }
  };
  return board;
}

/* Reakcijas laiks. Mēra no kadra, kurā zīme parādīta, līdz pieskāriena brīdim. */
function react(p, opts) {
  const many = p.level === 3;
  const el = node('div', many ? 'edu-react many' : 'edu-react');
  el.setAttribute('role', 'group');
  const cells = Array.from({ length: many ? 9 : 1 }, (_, i) => {
    const b = button('edu-key', `<span class="react-sign"></span><span class="react-text">${many ? i + 1 : ''}</span>`);
    b.dataset.i = i;
    el.append(b);
    return b;
  });
  let phase = 'idle', shownAt = 0, timers = [], raf = 0;
  const text = (key) => { if (!many) cells[0].querySelector('.react-text').textContent = key ? t(key) : ''; };
  const sign = (i, shape, cls) => {
    cells.forEach((c, j) => {
      c.classList.toggle('go', j === i && cls === 'go');
      c.classList.toggle('decoy', j === i && cls === 'decoy');
      c.querySelector('.react-sign').innerHTML = j === i ? shapeSvg(shape) : '';
    });
  };
  const clear = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
  const hit = (i, at) => {
    if (phase === 'wait') { clear(); phase = 'idle'; sign(-1); text('edu.react.idle'); opts.onEarly(); }
    else if (phase === 'go' && i === p.cell) { phase = 'idle'; opts.onInput(Math.max(1, Math.round(at - shownAt))); }
  };
  el.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-i]'); if (b && e.button <= 0) hit(Number(b.dataset.i), e.timeStamp); });
  el.addEventListener('keydown', (e) => {
    if (e.repeat || (phase !== 'wait' && phase !== 'go')) return;
    const digit = many && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : null;
    if (!many && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); hit(0, e.timeStamp); }
    else if (digit !== null) hit(digit, e.timeStamp);
  });
  return {
    el,
    focus: () => cells[0].focus({ preventScroll: true }),
    cancel() { clear(); if (phase !== 'idle') { phase = 'idle'; sign(-1); return true; } return false; },
    begin() {
      clear();
      phase = 'wait';
      sign(-1);
      text('edu.react.wait');
      let at = 0;
      for (const d of p.decoys) {
        at += d;
        timers.push(setTimeout(() => sign(0, 'triangle', 'decoy'), at), setTimeout(() => sign(-1), at + 500));
        at += 500;
      }
      timers.push(setTimeout(() => {
        raf = requestAnimationFrame((now) => { sign(p.cell, 'circle', 'go'); text('edu.react.go'); shownAt = now; phase = 'go'; });
      }, at + p.wait));
    },
    draw(view) {
      el.setAttribute('aria-label', t('edu.boardButtons'));
      if (many) cells.forEach((c, i) => c.setAttribute('aria-label', String(i + 1)));
      if (view.done) { sign(-1); text('edu.react.idle'); }
      else if (phase === 'idle') text('edu.react.idle');
    }
  };
}

const MAKERS = { target, grid, fields, pair, memory, react };
// opts: { onInput, onEarly, onUndo, say }
export const makeBoard = (kind, problem, opts) => MAKERS[kind](problem, opts);
