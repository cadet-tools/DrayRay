// Interaktīvā apmācība pirms pozīcijas: drošības likumi, precīzas šaušanas pamati, komandas šautuvē un
// kļūdu atpazīšana. Viens mezgls ar savu stāvokli, tāpēc ekrāna pārzīmēšana soli nepazaudē.
import { analyseGroup } from '../analysis/group.js';
import { TARGET_CONFIG } from '../config.js';
import { icon } from '../dom.js';
import { put, putAttr } from '../i18n.js';
import { h } from '../shell/dom.js';
import * as art from './art.js';

const line = (tag, key, params, attrs = {}) => { const n = h(tag, attrs); put(n, key, params); return n; };
const drawing = (svg, cls = '') => { const n = h('div', { class: `course-art ${cls}`.trim() }); n.innerHTML = svg; return n; };
const fill = (svg, cls = '') => drawing(svg, `fill ${cls}`);
const kicker = (key, params) => line('p', key, params, { class: 'course-kicker' });
const title = (key) => line('h2', key);
const card = (...nodes) => h('div', { class: 'course-card' }, ...nodes);
const count = (i) => Array.from({ length: i }, (_, k) => k + 1);

// Pogu grupa ar atbildi: pareizo iezīmē zaļu, nepareizo sarkanu.
function choice(options, correct, note, cls = '') {
  const result = h('p', { class: 'course-result', role: 'status' });
  const buttons = options.map((content, i) => {
    const b = h('button', { type: 'button', class: 'course-option', 'data-ok': i === correct ? '1' : null }, ...content);
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.classList.remove('right', 'wrong'));
      b.classList.add(i === correct ? 'right' : 'wrong');
      put(result, note(i));
      if (i === correct) { b.parentElement.dataset.done = '1'; b.dispatchEvent(new CustomEvent('course-done', { bubbles: true })); }
    });
    return b;
  });
  return [h('div', { class: `course-options ${cls}`.trim(), 'data-need': '1' }, ...buttons), result];
}

const law = (n, picture) => () => [kicker('course.law.of', { n }), h('div', { class: 'course-law' }, h('span', { class: 'course-big', 'aria-hidden': 'true' }, String(n)), title(`course.law.${n}`)), picture()];
const symbol = (name) => () => fill(icon(name), 'symbol');

function quiz() {
  return [kicker('course.quiz.kicker'), title('course.quiz.title'), ...[[1, false], [2, false], [3, false]].map(([n, may]) => card(
    line('p', `course.quiz.${n}`),
    ...choice([[line('span', 'course.may')], [line('span', 'course.mayNot')]], may ? 0 : 1, (i) => (i === (may ? 0 : 1) ? 'course.right' : 'course.wrong'), 'two')))];
}

function stance(name) {
  return () => {
    const seen = new Set();
    const picture = fill(art[name]());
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
  const options = [[-22, 0, 'A'], [0, 0, 'B'], [0, 20, 'C']].map(([x, y, letter]) => [drawing(art.sights(x, y), 'bare'), h('b', {}, letter)]);
  return [kicker('course.pbp', { n: 2 }), title('course.aim.title'), ...choice(options, 1, (i) => `course.aim.${i}`, 'three'),
    card(line('p', 'course.aim.focus'), h('p', { class: 'course-legend' }, line('span', 'course.aim.front'), line('span', 'course.aim.rear'), line('span', 'course.aim.target')))];
}

// Dominējošās acs pārbaude kā animācija: abas acis, aizver kreiso, aizver labo. Piemērā dominē labā acs.
const EYE_PHASES = ['both', 'left', 'right'];
function eye() {
  const view = fill(art.eyeView(), 'eye-view');
  const top = drawing(art.eyeTop(), 'eye-top');
  const scene = h('div', { class: 'eye-scene', 'data-closed': 'both', 'data-need': '1' }, view, top);
  const note = h('p', { class: 'course-result', role: 'status' });
  const seen = new Set();
  let timer = 0, auto = true;
  const set = (closed) => {
    scene.dataset.closed = closed;
    put(note, `course.eye.see.${closed}`);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.eye === closed)));
  };
  const buttons = EYE_PHASES.map((k) => {
    const b = line('button', `course.eye.btn.${k}`, {}, { type: 'button', 'data-eye': k });
    b.addEventListener('click', () => {
      auto = false;
      clearInterval(timer);
      set(k);
      if (k !== 'both') seen.add(k);
      if (seen.size === 2) { scene.dataset.done = '1'; scene.dispatchEvent(new CustomEvent('course-done', { bubbles: true })); }
    });
    return b;
  });
  set('both');
  const nodes = [kicker('course.pbp', { n: 2 }), title('course.eye.title'), line('p', 'course.eye.how'), scene,
    h('div', { class: 'eye-buttons', role: 'group' }, ...buttons), note, line('p', 'course.eye.rule', {}, { class: 'strong' })];
  nodes.start = () => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    let i = 0;
    timer = setInterval(() => { if (!scene.isConnected || !auto) { clearInterval(timer); return; } i = (i + 1) % EYE_PHASES.length; set(EYE_PHASES[i]); }, 2200);
  };
  return nodes;
}

// Elpošana: punkts iet pa līkni, pauzē lēnāk; jānospiež, kad tas ir sarkanajā posmā.
function breathing() {
  const picture = fill(art.breath(), 'breath');
  const result = h('p', { class: 'course-result', role: 'status' });
  const fire = line('button', 'course.breath.fire', {}, { type: 'button', class: 'course-do' });
  const dot = picture.querySelector('.b-dot'), path = picture.querySelector('.b-wave');
  let x = 0, last = 0, tries = 0, hits = 0, running = false;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const at = (want) => {
    let lo = 0, hi = path.getTotalLength();
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (path.getPointAtLength(mid).x < want) lo = mid; else hi = mid; }
    return path.getPointAtLength(lo);
  };
  const paused = () => x >= 196 && x <= 262;
  const frame = (now) => {
    if (!dot.isConnected) { running = false; return; }
    x += ((now - last) / 1000) * (paused() ? 34 : 62);
    last = now;
    if (x > 356) x = 4;
    const p = at(x);
    dot.setAttribute('transform', `translate(${p.x - 229} ${p.y - art.BREATH_PAUSE_Y})`);
    requestAnimationFrame(frame);
  };
  const start = () => {
    if (running || still) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };
  fire.addEventListener('click', () => {
    if (!running) { start(); return; }
    tries += 1;
    if (paused()) hits += 1;
    put(result, paused() ? 'course.breath.hit' : 'course.breath.miss', { n: hits, of: tries });
  });
  const legend = h('div', { class: 'course-grid' }, ...count(4).map((n) => h('p', { class: 'course-item' }, h('b', { class: 'ring' }, String(n)), line('span', `course.breath.${n}`))));
  const nodes = [kicker('course.pbp', { n: 3 }), title('course.breath.title'), picture,
    h('p', { class: 'course-legend' }, line('span', 'course.breath.easy', {}, { class: 'easy' }), line('span', 'course.breath.max', {}, { class: 'max' })),
    legend, fire, result];
  nodes.start = start;
  return nodes;
}

function pause() {
  return [kicker('course.pbp', { n: 3 }), title('course.breath.whyTitle'), fill(art.breath(), 'breath'), card(line('p', 'course.breath.why'), line('p', 'course.breath.comfort', {}, { class: 'strong' }))];
}

function placement() {
  const options = ['tip', 'pad', 'deep'].map((at) => [drawing(art.finger(at), 'bare'), h('span', {}, line('b', `course.finger.${at}`), line('small', `course.finger.${at}Note`))]);
  return [kicker('course.pbp', { n: 4 }), title('course.finger.title'), ...choice(options, 1, (i) => (i === 1 ? 'course.right' : 'course.wrong'), 'rows'), line('p', 'course.finger.lever', {}, { class: 'hint' })];
}

// Mēlīte, ko var kustināt: vispirms izspiež brīvgājienu (1), tad lēni spiež šāviena fāzi (2), līdz šāviens.
// Kustina ar pirkstu uz zīmējuma vai ar slīdni. Atlaista mēlīte atgriežas sākumā.
const BREAK = 100, WALL = 35, SLOW_MS = 700;
function press() {
  const picture = fill(art.trigger(), 'trg');
  const blade = picture.querySelector('.trg-blade');
  const range = h('input', { type: 'range', min: '0', max: String(BREAK), value: '0', class: 'trg-range', 'data-need': '1' });
  putAttr(range, 'aria-label', 'course.press.slider');
  const result = h('p', { class: 'course-result', role: 'status' });
  const area = h('div', { class: 'trg-area' }, picture);
  let wallAt = 0, spent = false;
  const phase = (name) => { if (area.dataset.phase === name) return; area.dataset.phase = name; put(result, `course.press.${name}`); };
  const move = (value) => {
    const v = Math.max(0, Math.min(BREAK, value));
    if (spent && v > 0) return;
    range.value = String(v);
    const { slack, shot } = art.TRIGGER_SWING;
    const dx = v <= WALL ? (v / WALL) * slack : slack + ((v - WALL) / (BREAK - WALL)) * (shot - slack);
    // Augšgals paliek uz ass, apakšgals pārvietojas.
    blade.setAttribute('transform', `translate(250 30) skewX(${Math.atan(dx / 142) * 180 / Math.PI}) translate(-250 -30)`);
    if (v === 0) { wallAt = 0; spent = false; phase('idle'); return; }
    if (v < WALL) { wallAt = 0; phase('slack'); return; }
    if (!wallAt) wallAt = performance.now();
    if (v < BREAK) { phase('wall'); return; }
    spent = true;
    if (performance.now() - wallAt < SLOW_MS) { phase('jerk'); return; }
    phase('shot');
    range.dataset.done = '1';
    range.dispatchEvent(new CustomEvent('course-done', { bubbles: true }));
  };
  const release = () => { spent = false; const keep = area.dataset.phase; move(0); if (['shot', 'jerk'].includes(keep)) { area.dataset.phase = keep; put(result, `course.press.${keep}`); } };
  range.addEventListener('input', () => move(Number(range.value)));
  range.addEventListener('change', release);
  let from = null;
  area.addEventListener('pointerdown', (e) => { from = { x: e.clientX, v: Number(range.value) }; area.setPointerCapture(e.pointerId); spent = false; });
  area.addEventListener('pointermove', (e) => { if (from) move(from.v + ((from.x - e.clientX) / (area.clientWidth * 0.5)) * BREAK); });
  for (const type of ['pointerup', 'pointercancel']) area.addEventListener(type, () => { if (from) { from = null; release(); } });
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
    else if (n !== 13 && n !== 14) nodes.push(line('p', `course.cmd.do${n}`, {}, { class: 'course-todo' }));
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

// Kļūdu atpazīšana: pareizo atbildi nosaka tas pats algoritms, ko lieto rezultātā.
const around = (x, y, rx, ry) => Array.from({ length: 7 }, (_, i) => ({
  u: 0.5 + (x + rx * Math.cos(i * 0.9)) * TARGET_CONFIG.ringStep,
  v: TARGET_CONFIG.targetAspect / 2 + (y + ry * Math.sin(i * 0.9)) * TARGET_CONFIG.ringStep
}));
const CASES = [[[3, 3, 1.4, 1.4], ['palm', 'jerk', 'support']], [[0, 0, 0.5, 4], ['breath', 'cant', 'focus']], [[-3, 3, 1.4, 1.4], ['shoulder', 'palm', 'follow']]];
const plot = (shots) => {
  const at = (s) => `cx="${100 + ((s.u - 0.5) / TARGET_CONFIG.ringStep) * 9}" cy="${100 + ((s.v - TARGET_CONFIG.targetAspect / 2) / TARGET_CONFIG.ringStep) * 9}"`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${[90, 68, 45, 22].map((r) => `<circle cx="100" cy="100" r="${r}" fill="${r === 22 ? '#3a484c' : 'none'}" stroke="#6b7d81" stroke-width="1.2"/>`).join('')}${shots.map((s) => `<circle ${at(s)} r="4.5" fill="#ff3b30" stroke="#fff"/>`).join('')}</svg>`;
};
const errorCase = (k) => () => {
  const [shape, options] = CASES[k];
  const shots = around(...shape);
  const right = options.indexOf(analyseGroup(shots, TARGET_CONFIG).causes[0]);
  return [kicker('course.err.kicker', { n: k + 1 }), title('course.err.title'), fill(plot(shots), 'plot'),
    ...choice(options.map((c) => [line('span', `an.c.${c}`)]), right, (i) => (i === right ? `an.why.${options[i]}` : 'course.wrong')),
    line('p', 'course.err.note', {}, { class: 'hint' })];
};

const done = () => [fill(icon('check'), 'symbol ok'), title('course.done.title'), line('p', 'course.done.text')];

const STEPS = [
  law(1, () => fill(art.carbine())), law(2, symbol('nobody')), law(3, () => fill(art.finger('pad'))), law(4, symbol('aimdown')), quiz,
  stance('standing'), stance('kneeling'), stance('prone'), aiming, eye, breathing, pause, placement, press, commands, errorCase(0), errorCase(1), errorCase(2), done
];

// onDone: pēdējā soļa poga. Bez tā (individuālajā profilā) tā sāk no sākuma.
export function courseView({ onDone = null, start = 0, onStep = null } = {}) {
  const bar = h('div', { class: 'course-bar', 'aria-hidden': 'true' }, ...STEPS.map(() => h('i')));
  const body = h('div', { class: 'course-body' });
  const back = line('button', 'common.back', {}, { type: 'button', class: 'course-back' });
  const next = h('button', { type: 'button', class: 'go course-next' });
  const node = h('div', { class: 'study' }, bar, body, h('div', { class: 'course-nav' }, back, next));
  let at = Math.min(Math.max(0, start | 0), STEPS.length - 1);
  let reached = at;                    // tālākais solis: izietos drīkst pāršķirstīt
  // Obligātā apmācībā (ir onDone) „Tālāk” atveras, kad soļa uzdevumi izpildīti.
  const check = () => {
    const open = onDone && at >= reached && !!body.querySelector('[data-need]:not([data-done])');
    next.disabled = open;
    // Skaidrojums pogā pašā, lai solim nevajag papildu rindu.
    const last = at === STEPS.length - 1;
    put(next, open ? 'course.todo' : last ? (onDone ? 'course.done.go' : 'course.done.again') : at < 4 ? 'me.understood' : 'course.next');
  };
  node.addEventListener('course-done', check);
  // Solim jāietilpst ekrānā bez ritināšanas: zīmējumi saraujas paši, garāku tekstu nedaudz samazina.
  const fit = () => {
    if (!node.isConnected) return;
    if (!node.closest('.p-body')) node.style.height = `${Math.max(250, window.innerHeight - node.getBoundingClientRect().top - window.scrollY - 8)}px`;
    body.style.zoom = '';
    for (let z = 0.97; body.scrollHeight > body.clientHeight + 1 && z >= 0.78; z -= 0.03) body.style.zoom = String(z);
  };
  node.addEventListener('click', () => requestAnimationFrame(fit));
  window.addEventListener('resize', fit);
  const show = () => {
    const nodes = STEPS[at]();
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
    if (at < STEPS.length - 1) at += 1;
    else if (onDone) { onDone(); return; } else at = 0;
    show();
  });
  show();
  // Pēc ievietošanas lapā: izmēri zināmi un animācija var sākties.
  node.resume = () => { if (STEPS[at] === breathing) show(); else requestAnimationFrame(fit); };
  return node;
}
