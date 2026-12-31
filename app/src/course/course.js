// Interaktīvā apmācība pirms pozīcijas: drošības likumi, precīzas šaušanas pamati, komandas šautuvē un
// kļūdu atpazīšana. Viens mezgls ar savu stāvokli, tāpēc ekrāna pārzīmēšana soli nepazaudē.
import { icon } from '../dom.js';
import { put, putAttr } from '../i18n.js';
import { h } from '../shell/dom.js';
import { toast } from '../ui.js';
import * as art from './art.js';

const line = (tag, key, params, attrs = {}) => { const n = h(tag, attrs); put(n, key, params); return n; };
const drawing = (svg, cls = '') => { const n = h('div', { class: `course-art ${cls}`.trim() }); n.innerHTML = svg; return n; };
const fill = (svg, cls = '') => drawing(svg, `fill ${cls}`);
const kicker = (key, params) => line('p', key, params, { class: 'course-kicker' });
const title = (key) => line('h2', key);
const card = (...nodes) => h('div', { class: 'course-card' }, ...nodes);
const count = (i) => Array.from({ length: i }, (_, k) => k + 1);

// Vingrinājuma paziņojums: redzams tikai jaunākais, lai tie nekrājas virs zīmējuma.
function notify(key, kind) {
  document.querySelectorAll('#toasts .toast[data-key^="course."]').forEach((n) => n.remove());
  toast(key, kind);
}

// Pogu grupa ar atbildi: pareizo iezīmē zaļu, nepareizo sarkanu.
function choice(options, correct, note, cls = '') {
  const result = h('p', { class: 'course-result', role: 'status' });
  const buttons = options.map((content, i) => {
    const image = content[0].matches('img') ? content.shift() : null;
    const b = h('button', { type: 'button', class: 'course-option', 'data-ok': i === correct ? '1' : null }, ...content);
    b.addEventListener('click', () => {
      buttons.forEach((x) => (x.querySelector('.course-option') || x).classList.remove('right', 'wrong'));
      b.classList.add(i === correct ? 'right' : 'wrong');
      put(result, note(i));
      if (i === correct) { b.closest('.course-options').dataset.done = '1'; b.dispatchEvent(new CustomEvent('course-done', { bubbles: true })); }
    });
    return image ? h('div', { class: 'lesson-choice' }, image, b) : b;
  });
  return [h('div', { class: `course-options ${cls}`.trim(), 'data-need': '1' }, ...buttons), result];
}

const law = (n, picture) => () => [kicker('course.law.of', { n }), h('div', { class: 'course-law' }, h('span', { class: 'course-big', 'aria-hidden': 'true' }, String(n)), title(`course.law.${n}`)), picture()];
const photo = (name, key) => {
  const img = h('img', { class: 'lesson-photo', src: './assets/course/' + name + '.png', alt: '' });
  if (key) putAttr(img, 'alt', key);
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  putAttr(img, 'aria-label', 'course.enlarge');
  img.onclick = () => {
    const close = h('button', { type: 'button', autofocus: true }, '×');
    putAttr(close, 'aria-label', 'common.close');
    const full = h('img', { src: img.src, alt: img.alt });
    const dialog = h('dialog', { class: 'lesson-zoom' }, close, h('div', {}, full));
    putAttr(dialog, 'aria-label', 'course.enlarge');
    const pane = full.parentElement;
    const body = img.closest('.course-body');
    const pageY = window.scrollY, contentY = body.scrollTop;
    // Keep pinch gestures inside the viewer, without changing browser zoom on the course.
    let pinch = null;
    const distance = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const scaleTo = value => {
      const zoom = Math.min(3, Math.max(1, value));
      const x = (pane.scrollLeft + pane.clientWidth / 2) / full.clientWidth;
      const y = (pane.scrollTop + pane.clientHeight / 2) / full.clientHeight;
      full.style.width = full.style.height = zoom * 100 + '%';
      full.classList.toggle('native-size', zoom > 1);
      pane.scrollLeft = x * full.clientWidth - pane.clientWidth / 2;
      pane.scrollTop = y * full.clientHeight - pane.clientHeight / 2;
    };
    full.onclick = () => scaleTo(full.classList.contains('native-size') ? 1 : 2);
    pane.addEventListener('touchstart', event => {
      if (event.touches.length !== 2) return;
      event.preventDefault();
      pinch = full.clientWidth / pane.clientWidth / Math.max(1, distance(event.touches));
    }, { passive: false });
    pane.addEventListener('touchmove', event => {
      if (pinch === null || event.touches.length !== 2) return;
      event.preventDefault();
      scaleTo(distance(event.touches) * pinch);
    }, { passive: false });
    pane.ontouchend = pane.ontouchcancel = () => { pinch = null; };
    close.onclick = () => dialog.close();
    dialog.onclose = () => {
      dialog.remove();
      if (!img.isConnected) return;
      img.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (!img.isConnected) return;
        window.scrollTo({ left: 0, top: pageY, behavior: 'instant' });
        body.dispatchEvent(new Event('lesson-resize', { bubbles: true }));
        body.scrollTop = contentY;
      });
    };
    (img.closest('dialog') || document.fullscreenElement || document.body).append(dialog);
    dialog.showModal();
  };
  img.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      img.click();
    }
  };
  return img;
};

// Keep markers relative to the actual image, including when its height limits the width.
const points = {
  standing: [[71,31],[46,19],[56,30],[46,43],[61,43],[55,14],[46,89]],
  kneeling: [[69,39],[42,26],[54,41],[43,55],[62,47],[54,21],[46,91]],
  prone: [[79,72],[56,63],[69,73],[58,85],[73,89],[66,57],[35,76]]
};
function frame(name) {
  const inner = h('div', { class: 'lesson-frame' }, photo(name));
  return h('div', { class: 'lesson-stage' }, inner);
}

function quiz() {
  return [kicker('course.quiz.kicker'), title('course.quiz.title'), ...[[1, false], [2, false], [3, false]].map(([n, may]) => card(
    line('p', `course.quiz.${n}`),
    ...choice([[line('span', 'course.may')], [line('span', 'course.mayNot')]], may ? 0 : 1, (i) => (i === (may ? 0 : 1) ? 'course.right' : 'course.wrong'), 'two')))];
}

function stance(name) {
  return () => {
    const seen = new Set();
    const picture = frame(name);
    points[name].forEach(([x, y], i) => {
      const pin = h('button', { type: 'button', class: 'lesson-pin', 'data-point': i,
        style: 'left:' + x + '%;top:' + y + '%' }, String(i + 1));
      putAttr(pin, 'aria-label', `course.point.${i + 1}`);
      picture.firstChild.append(pin);
    });
    picture.dataset.need = '1';
    const about = h('p', { class: 'course-result', role: 'status' });
    put(about, 'course.stance.tap');
    const items = count(7).map((n) => {
      const b = h('button', { type: 'button', class: 'course-item' }, h('b', {}, String(n)), line('span', `course.point.${n}`));
      b.addEventListener('click', () => show(n - 1));
      return b;
    });
    function show(i) {
      seen.add(i);
      if (seen.size === items.length) { picture.dataset.done = '1'; picture.dispatchEvent(new CustomEvent('course-done', { bubbles: true })); }
      items.forEach((b, k) => { b.classList.toggle('seen', seen.has(k)); b.setAttribute('aria-pressed', String(k === i)); });
      picture.querySelectorAll('[data-point]').forEach((g) => {
        const k = Number(g.dataset.point);
        g.classList.toggle('seen', seen.has(k));
        g.classList.toggle('now', k === i);
      });
      put(about, `course.about.${i + 1}`);
    }
    picture.addEventListener('click', (e) => { const g = e.target.closest('[data-point]'); if (g) show(Number(g.dataset.point)); });
    return [kicker('course.pbp', { n: 1 }), title(`course.stance.${name}`), picture, h('div', { class: 'course-grid' }, ...items), about, line('p', 'course.stance.note', {}, { class: 'hint' })];
  };
}

function aiming() {
  const options = ['A', 'B', 'C'].map(letter => [photo(letter), h('b', {}, letter)]);
  return [kicker('course.pbp', { n: 2 }), title('course.aim.title'),
    ...choice(options, 1, i => `course.aim.${i}`, 'three')];
}

function slides(total, render, cls) {
  let index = 1;
  const panel = h('div', { class: 'lesson-slides ' + cls, 'data-need': '1' });
  const prev = line('button', 'course.cmd.prev', {}, { type: 'button' });
  const next = line('button', 'course.slide.next', {}, { type: 'button' });
  const status = h('span', { role: 'status' });
  function update() {
    panel.replaceChildren(...render(index));
    status.textContent = index + ' / ' + total;
    prev.disabled = index === 1;
    next.disabled = index === total;
    if (next.disabled) {
      panel.dataset.done = '1';
      panel.dispatchEvent(new CustomEvent('course-done', { bubbles: true }));
    }
  }
  prev.onclick = () => { index--; update(); };
  next.onclick = () => { index++; update(); };
  update();
  return [panel, h('div', { class: 'course-pair slide-nav' }, prev, status, next)];
}

function eye() {
  return [kicker('course.pbp', { n: 2 }), title('course.eye.title'), line('p', 'course.eye.how'),
    ...slides(3, i => [line('strong', `course.slide.${i}`), photo('eye' + i), photo('top' + i)], 'eye-cards'),
    line('p', 'course.eye.rule', {}, { class: 'strong' })];
}

// Elpošana: punkts iet pa līkni, pauzē lēnāk. „Šaut” drīkst nospiest vienreiz katrā ciklā (ciklu nosaka
// bumbiņa); ārpus pauzes diagramma uz mirkli kļūst sarkana. Katru reizi paziņojums ar skaidrojumu.
const PAUSE_FROM = 196, PAUSE_TO = 262, FLASH_MS = 1200;
function breathing() {
  const picture = fill(art.breath(), 'breath');
  const result = h('p', { class: 'course-result', role: 'status' });
  const fire = line('button', 'course.breath.fire', {}, { type: 'button', class: 'course-do' });
  const dot = picture.querySelector('.b-dot'), path = picture.querySelector('.b-wave');
  let x = 0, last = 0, tries = 0, hits = 0, running = false, flash = 0;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const at = (want) => {
    let lo = 0, hi = path.getTotalLength();
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (path.getPointAtLength(mid).x < want) lo = mid; else hi = mid; }
    return path.getPointAtLength(lo);
  };
  const paused = () => x >= PAUSE_FROM && x <= PAUSE_TO;
  const frame = (now) => {
    if (!dot.isConnected) { running = false; return; }
    x += (Math.max(0, now - last) / 1000) * (paused() ? 34 : 62);
    last = now;
    if (x > 356) { x = 4; fire.disabled = false; picture.classList.remove('hit'); }
    const p = at(x);
    dot.setAttribute('transform', `translate(${p.x - 229} ${p.y - art.BREATH_PAUSE_Y})`);
    picture.dataset.zone = paused() ? 'pause' : x < PAUSE_FROM ? 'early' : 'late';
    requestAnimationFrame(frame);
  };
  // Ar samazinātu kustību bumbiņa nesāk pati, bet sāk pēc paša nospiediena.
  const start = (asked = false) => {
    if (running || (still && !asked)) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };
  fire.addEventListener('click', () => {
    if (!running) { start(true); return; }
    const ok = paused(), zone = ok ? 'hit' : x < PAUSE_FROM ? 'early' : 'late';
    tries += 1;
    if (ok) hits += 1;
    fire.disabled = true;
    clearTimeout(flash);
    picture.classList.remove('hit', 'miss');
    picture.classList.add(ok ? 'hit' : 'miss');
    if (!ok) flash = setTimeout(() => picture.classList.remove('miss'), FLASH_MS);
    put(result, ok ? 'course.breath.hit' : 'course.breath.miss', { n: hits, of: tries });
    notify(`course.breath.note.${zone}`, ok ? 'ok' : 'bad');
  });
  const legend = h('div', { class: 'course-grid' }, ...count(4).map((n) => h('p', { class: 'course-item' }, h('b', { class: 'ring' }, String(n)), line('span', `course.breath.${n}`))));
  const nodes = [kicker('course.pbp', { n: 3 }), title('course.breath.title'), picture,
    h('p', { class: 'course-legend' }, line('span', 'course.breath.easy', {}, { class: 'easy' }), line('span', 'course.breath.max', {}, { class: 'max' })),
    legend, fire, result];
  nodes.start = () => start();
  return nodes;
}

function pause() {
  return [kicker('course.pbp', { n: 3 }), title('course.breath.whyTitle'), fill(art.breath(), 'breath'), card(line('p', 'course.breath.why'), line('p', 'course.breath.comfort', {}, { class: 'strong' }))];
}

function placement() {
  const options = ['tip', 'pad', 'deep'].map((at) => [photo(at), h('span', {}, line('b', `course.finger.${at}`), line('small', `course.finger.${at}Note`))]);
  return [kicker('course.pbp', { n: 4 }), title('course.finger.title'), ...choice(options, 1, (i) => (i === 1 ? 'course.right' : 'course.wrong'), 'rows'), line('p', 'course.finger.lever', {}, { class: 'hint' })];
}

// Mēlīte, ko var kustināt: izspiež brīvgājienu (1), tad lēni un vienmērīgi spiež šāviena fāzi (2), līdz šāviens.
// Pēc šāviena atlaiž tikai līdz 2. fāzes sākumam un spiež vēlreiz; uzdevums izpildīts, kad tā izdarīts nākamais
// šāviens. Mēlīte pati neatgriežas: lietotājs to kustina ar pirkstu uz zīmējuma vai ar slīdni.
const BREAK = 100, WALL = 35;
const RESET = WALL + 10;   // līdz šejienei atlaiž, lai varētu spiest nākamo šāvienu
const LOOSE = WALL - 5;    // zem šī: atlaists līdz galam
const PRESS_MS = 900;      // ātrāk par šo no 2. fāzes sākuma līdz šāvienam ir rāviens
const SPAN_MS = 150, JUMP = 22, HASTY = 12; // kustība 2. fāzē pēdējās 150 ms: rāviens / brīdinājums
function press() {
  const picture = frame('press');
  picture.querySelector('img').draggable = false; // citādi peles vilkšana sāk attēla pārvilkšanu
  for (const stage of ['one', 'two']) picture.firstChild.append(h('i', { class: 'phase-ring ' + stage }));
  const range = h('input', { type: 'range', min: '0', max: String(BREAK), value: '0', class: 'trg-range', 'data-need': '1' });
  putAttr(range, 'aria-label', 'course.press.slider');
  const result = h('div', { class: 'course-result', role: 'status' });
  const area = h('div', { class: 'trg-area' }, picture);
  let value = 0, wallAt = 0, spent = false, streak = 0, moves = [];
  const phase = (name) => {
    if (area.dataset.phase === name) return;
    area.dataset.phase = name;
    result.replaceChildren();
    if (name !== 'idle') result.append(line('span', `course.press.${name}`));
  };
  // Cik mēlīte pēdējās SPAN_MS pavirzījusies pa 2. fāzi (brīvgājienu drīkst izspiest ātri).
  const speed = (now, from, to) => {
    moves = moves.filter((m) => now - m.at <= SPAN_MS);
    moves.push({ at: now, by: Math.max(0, to - Math.max(from, WALL)) });
    return moves.reduce((sum, m) => sum + m.by, 0);
  };
  const move = (to) => {
    const v = Math.max(0, Math.min(BREAK, to)), from = value, now = performance.now();
    if (v === from) return;
    value = v;
    range.value = String(v);
    if (v < LOOSE) {
      if (streak && from >= LOOSE) { streak = 0; notify('course.press.note.far', 'warn'); }
      spent = false; wallAt = 0; moves = [];
      phase(v === 0 ? 'idle' : 'slack');
      return;
    }
    if (spent) {
      if (v <= RESET && v < from) {
        spent = false; wallAt = 0; moves = [];
        phase('reset');
        if (streak) notify('course.press.note.reset', 'ok');
      }
      return;
    }
    if (v < WALL) { wallAt = 0; phase('slack'); return; }
    // Atpakaļ 2. fāzē nav spiediens: laiku sāk skaitīt no nākamās kustības uz priekšu.
    if (v < from) { wallAt = 0; moves = []; if (area.dataset.phase !== 'reset') phase('wall'); return; }
    if (!wallAt) wallAt = now;
    const fast = speed(now, from, v);
    if (fast > JUMP || (v === BREAK && now - wallAt < PRESS_MS)) {
      spent = true; streak = 0;
      phase('jerk');
      notify('course.press.note.jerk', 'bad');
      return;
    }
    if (v < BREAK) { phase(fast > HASTY ? 'hasty' : 'wall'); return; }
    spent = true;
    streak += 1;
    phase('shot');
    notify(streak === 1 ? 'course.press.note.shot' : 'course.press.note.again', 'ok');
    if (streak < 2) return;
    range.dataset.done = '1';
    range.dispatchEvent(new CustomEvent('course-done', { bubbles: true }));
  };
  range.addEventListener('input', () => move(Number(range.value)));
  let from = null, dragged = false;
  area.addEventListener('click', e => {
    if (dragged && e.detail) e.stopPropagation();
  }, true);
  area.addEventListener('pointerdown', (e) => { dragged = false; from = { x: e.clientX, v: value }; e.target.setPointerCapture(e.pointerId); });
  area.addEventListener('pointermove', (e) => { if (from && Math.abs(e.clientX - from.x) > 4) dragged = true; if (from && dragged) move(from.v + ((e.clientX - from.x) / (area.clientWidth * 0.5)) * BREAK); });
  for (const type of ['pointerup', 'pointercancel']) area.addEventListener(type, () => { from = null; });
  phase('idle');
  return [kicker('course.pbp', { n: 4 }), title('course.press.title'), line('p', 'course.press.text'), area, range,
    h('p', { class: 'course-legend trg-legend' }, line('span', 'course.press.slack'), line('span', 'course.press.fire')), result];
}

// Komandas un darbības šautuvē: materiāla secība un teksts.
const COMMANDS = 14;
function commands() {
  const box = h('div', { class: 'course-command' });
  const prev = line('button', 'course.cmd.prev', {}, { type: 'button' });
  const next = line('button', 'course.cmd.next', {}, { type: 'button' });
  let n = 1;
  box.dataset.need = '1';
  const faults = () => {
    const text = h('p');
    const tabs = ['a', 'b', 'c'].map((k) => {
      const b = line('button', 'course.fault.name', { k }, { type: 'button' });
      b.addEventListener('click', () => show(k));
      return b;
    });
    const show = (k) => { tabs.forEach((b, i) => b.setAttribute('aria-pressed', String('abc'[i] === k))); put(text, `course.fault.${k}`); };
    show('a');
    return [h('div', { class: 'course-tabs' }, ...tabs), card(text)];
  };
  const draw = () => {
    const nodes = [kicker('course.cmd.of', { n, of: COMMANDS }), line('p', `course.cmd.${n}`, {}, { class: n === 10 ? 'course-shout stop' : 'course-shout' })];
    if (n === 9) nodes.push(line('p', 'course.fault.intro'), ...faults());
    else nodes.push(line('p', `course.cmd.do${n}`, {}, { class: 'course-todo' }));
    if (n === 10) nodes.push(line('p', 'course.cmd.anyone', {}, { class: 'hint' }));
    box.replaceChildren(...nodes);
    box.closest('.course-body')?.scrollTo(0, 0);
    if (n === COMMANDS) { box.dataset.done = '1'; queueMicrotask(() => box.dispatchEvent(new CustomEvent('course-done', { bubbles: true }))); }
    prev.disabled = n === 1;
    next.disabled = n === COMMANDS;
  };
  prev.addEventListener('click', () => { n -= 1; draw(); });
  next.addEventListener('click', () => { n += 1; draw(); });
  draw();
  return [title('course.cmd.title'), box, h('div', { class: 'course-pair' }, prev, next), line('p', 'course.cmd.repeat', {}, { class: 'strong' }), line('p', 'course.cmd.info', {}, { class: 'hint' })];
}

function errors() {
  // Stack captions in one grid cell so the longest translation sets a stable height.
  const captions = count(10).map(i => line('p', `course.example.${i}`));
  return [title('course.err.title'), ...slides(captions.length, i => [
    photo('error' + i), ...captions.map((caption, index) => {
      caption.style.visibility = index === i - 1 ? 'visible' : 'hidden';
      return caption;
    })
  ], 'error-cards'), line('p', 'course.err.note', {}, { class: 'hint' })];
}

const done = () => [fill(icon('check'), 'symbol ok'), title('course.done.title'), line('p', 'course.done.text')];

const STEPS = [
  ...count(4).map(n => law(n, () => photo('law' + n))), quiz,
  stance('standing'), stance('kneeling'), stance('prone'), aiming, eye, breathing, pause, placement, press, commands, errors, done
];

// Soļu grupas pamatkursa nodarbībām (course/lessons.js).
const pickSteps = (from, to = from) => STEPS.slice(from, to + 1);
export const STEP_SETS = { law: pickSteps(0, 3), quiz: pickSteps(4), stance: pickSteps(5, 7), aim: pickSteps(8, 9), breath: pickSteps(10, 11), trigger: pickSteps(12, 13), errors: pickSteps(15) };

// steps: tikai daļa soļu; doneKey: pēdējās pogas teksts. onDone: pēdējā soļa poga. Bez tā (individuālajā profilā) tā sāk no sākuma.
export function courseView({ onDone = null, start = 0, onStep = null, steps = STEPS, doneKey = 'course.done.go' } = {}) {
  const bar = h('div', { class: 'course-bar', 'aria-hidden': 'true' }, ...steps.map(() => h('i')));
  const body = h('div', { class: 'course-body' });
  const back = line('button', 'common.back', {}, { type: 'button', class: 'course-back' });
  const next = h('button', { type: 'button', class: 'go course-next' });
  const node = h('div', { class: 'study' }, bar, body, h('div', { class: 'course-nav' }, back, next));
  let at = Math.min(Math.max(0, start | 0), steps.length - 1);
  let reached = at;                    // tālākais solis: izietos drīkst pāršķirstīt
  // Obligātā apmācībā (ir onDone) „Tālāk” atveras, kad soļa uzdevumi izpildīti.
  const check = () => {
    const open = onDone && at >= reached && !!body.querySelector('[data-need]:not([data-done])');
    next.disabled = open;
    // Skaidrojums pogā pašā, lai solim nevajag papildu rindu.
    const last = at === steps.length - 1;
    put(next, open ? 'course.todo' : last ? (onDone ? doneKey : 'course.done.again') : STEPS.indexOf(steps[at]) < 4 ? 'me.understood' : 'course.next');
  };
  node.addEventListener('course-done', check);
  // Solim jāietilpst ekrānā bez ritināšanas: zīmējumi saraujas paši, garāku tekstu nedaudz samazina.
  const fit = () => {
    if (!node.isConnected || document.querySelector('.lesson-zoom[open]')) return;
    if (!node.closest('.p-body')) node.style.height = `${Math.max(250, window.innerHeight - node.getBoundingClientRect().top - window.scrollY - 8)}px`;
    body.style.zoom = '';
    for (let z = 0.97; body.scrollHeight > body.clientHeight + 1 && z >= 0.78; z -= 0.03) body.style.zoom = String(z);
  };
  node.addEventListener('lesson-resize', fit);
  node.addEventListener('load', () => requestAnimationFrame(fit), true);
  node.addEventListener('click', () => requestAnimationFrame(fit));
  window.addEventListener('resize', fit);
  const show = () => {
    const nodes = steps[at]();
    node.dataset.step = String(at + 1);
    body.replaceChildren(...nodes);
    reached = Math.max(reached, at);
    onStep?.(reached);
    [...bar.children].forEach((i, k) => i.classList.toggle('on', k <= at));
    back.disabled = at === 0;
    check();
    nodes.start?.();
    body.scrollTop = 0;
    requestAnimationFrame(() => {
      fit();
      body.scrollTop = 0;
      if (node.isConnected) node.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  };
  back.addEventListener('click', () => { at -= 1; show(); });
  next.addEventListener('click', () => {
    if (at < steps.length - 1) at += 1;
    else if (onDone) { onDone(); return; } else at = 0;
    show();
  });
  show();
  // Pēc ievietošanas lapā: izmēri zināmi un animācija var sākties.
  node.resume = () => { if (steps[at] === breathing) show(); else requestAnimationFrame(fit); };
  return node;
}
