// Ceļveža vadīšana pa īstajām pogām: gredzens ap elementu un maza kartīte blakus.
// Programma paliek lietojama: pogas nospiež pats lietotājs, un ceļvedis iet līdzi.
import { getLang, onLang, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { currentRoute } from '../shell/shell.js';
import { loadSaved } from '../storage.js';
import { SCENARIOS } from './content.js';

const DONE_KEY = 'dryray.celvedis', TOUR_KEY = 'dryray.celvedis.tour';
const LOOK = 5;        // cik soļus uz priekšu ceļvedis pamana, ja lietotājs steidzas
const PATIENCE = 1400; // pēc cik ms atzīst, ka elementa nav
export const onPhone = () => document.documentElement.classList.contains('phone');
export const pick = (pair) => pair[getLang() === 'en' ? 1 : 0];

const read = (store, key) => { try { return JSON.parse(store.getItem(key) || 'null'); } catch (_) { return null; } };
const write = (store, key, value) => { try { if (value === null) store.removeItem(key); else store.setItem(key, JSON.stringify(value)); } catch (_) { /* bez saglabāšanas ceļvedis strādā līdz pārlādei */ } };

// Telefonā vadītāja vides nav.
export const available = () => SCENARIOS.filter((x) => !(onPhone() && x.role === 'instructor'));
export const doneList = () => { const done = read(localStorage, DONE_KEY)?.done; return Array.isArray(done) ? done : []; };
const finish = (id) => write(localStorage, DONE_KEY, { done: [...new Set([...doneList(), id])] });

let go = null;
let tour = null; // { id, step, lead, hide } — lead: vispirms jāpārslēdz vide
let view = null, mark = null, timer = 0, was = '', since = 0, shown = null;

const role = () => (onPhone() ? 'solo' : loadSaved().role);
const scenario = () => tour && SCENARIOS.find((x) => x.id === tour.id);

// Ja scenārijs ir citai videi, priekšā pieliek vides maiņu.
function stepsOf(x) {
  if (!tour.lead) return x.steps;
  const name = tour.lead === 'instructor' ? ['Vadītājs', 'Leader'] : ['Individuāli', 'Individual'];
  return [
    { at: '*', target: '#roleLink', act: 'click', do: ['Nospied uz vides nosaukuma augšā.', 'Press the mode name at the top.'], why: ['Šis scenārijs notiek citā vidē.', 'This scenario takes place in the other mode.'], miss: ['Vidi maina sākumlapā. Spied „Uz sākumu”.', 'The mode is changed on the start screen. Press “To start”.'] },
    { at: 'kas', target: `#setup [data-role="${tour.lead}"]`, act: 'click', do: [`Izvēlies „${name[0]}”.`, `Choose “${name[1]}”.`], why: ['Vidi vari mainīt jebkurā brīdī.', 'You can change the mode at any time.'] },
    ...x.steps
  ];
}

const save = () => write(sessionStorage, TOUR_KEY, tour);
const fresh = () => { since = Date.now(); shown = null; was = ''; };

export function startTour(id) {
  const x = SCENARIOS.find((y) => y.id === id);
  if (!x) return;
  const now = role();
  tour = { id, step: 0, lead: x.role && now !== x.role ? x.role : null };
  save(); fresh();
  // Ceļu sāk vietā, kur ir pirmais solis. Ja vide vēl nav izvēlēta, izvēles ekrāns ir sākumā.
  const first = stepsOf(x)[0];
  if (!now) go('');
  else if (first.at !== '*') go(first.at);
  else if (!document.querySelector(first.target)?.checkVisibility()) go('');
  run();
}

export function endTour() {
  tour = null; save();
  clearInterval(timer); timer = 0;
  view?.remove(); view = null; mark = null;
}

function setStep(n) {
  const x = scenario();
  tour.step = Math.max(0, Math.min(stepsOf(x).length, n));
  save(); fresh();
  if (tour.step === stepsOf(x).length) finish(x.id);
  tick();
}

// Redzams elements; ja atvērts modāls logs, der tikai tas, kas ir tajā.
const modal = () => [...document.querySelectorAll('dialog[open]')].filter((d) => d.matches(':modal')).at(-1);
const visible = (e) => e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true });
function find(step) {
  const top = modal();
  for (const css of step.target.split(' || ')) {
    const e = [...document.querySelectorAll(css)].find((x) => !x.closest('.tour') && visible(x) && (!top || top.contains(x)));
    if (e) return e;
  }
  return null;
}

// Cik obligāto lauku vēl nav atzīmēts (solis `all`).
const left = (q) => (q?.act === 'all' ? document.querySelectorAll(`${q.all} input:not(:checked)`).length : 0);

// Lietotājs nospieda vai mainīja: ja tas ir šis vai kāds no nākamajiem soļiem, iet tālāk.
function acted(event, kind) {
  const x = scenario();
  if (!x || !(event.target instanceof Element) || event.target.closest('.tour')) return;
  const steps = stepsOf(x);
  for (let i = tour.step; i < Math.min(steps.length, tour.step + LOOK); i++) {
    const q = steps[i];
    if (q.act === 'all') {
      const mine = event.type === 'change' && event.target.closest(q.all);
      if (mine) { tour.step = left(q) ? i : i + 1; save(); fresh(); return; }
      // Neatzīmētus obligātos laukus nepārlec.
      if (left(q)) return;
      continue;
    }
    if (q.act !== kind) continue;
    const e = find(q);
    if (e && (e.contains(event.target) || e.control === event.target)) {
      // Vispirms programma apstrādā pašu darbību, tad ceļvedis meklē nākamo.
      tour.step = i + 1; save(); fresh();
      if (tour.step === steps.length) finish(x.id);
      return;
    }
  }
}

function mount() {
  // Modāls logs pārējo lapu bloķē, tāpēc ceļvedis pārceļas tajā.
  const home = modal() || document.body;
  if (!view) {
    view = h('div', { class: 'tour', popover: 'manual' }, h('div', { class: 'tour-ring', hidden: true, 'aria-hidden': 'true' }), h('section', { class: 'tour-card', role: 'region' }));
  }
  if (view.parentElement !== home) { home.append(view); was = ''; }
  if (!view.matches(':popover-open')) view.showPopover();
}

function tick() {
  const x = scenario();
  if (!x) { endTour(); return; }
  mount();
  const q = stepsOf(x)[tour.step];
  const here = q && (q.at === '*' || q.at === currentRoute());
  mark = here ? find(q) : null;
  const mode = !q ? 'end' : mark ? (mark.disabled ? 'off' : 'ok') : Date.now() - since < PATIENCE ? 'wait' : !here ? 'away' : modal() ? 'dialog' : 'lost';
  const key = [tour.id, tour.step, mode, getLang(), !!tour.hide, left(q)].join();
  if (key !== was) { was = key; card(x, q, mode); }
  if (mark && !tour.hide && shown !== mark) {
    shown = mark;
    const r = mark.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 70) mark.scrollIntoView({ block: r.height > innerHeight - 200 ? 'start' : 'center', inline: 'nearest', behavior: 'instant' });
  }
  lay();
}

function card(x, q, mode) {
  const box = view.querySelector('.tour-card');
  const total = stepsOf(x).length;
  const button = (key, act, cls, name) => {
    const b = h('button', { type: 'button', class: cls, 'data-tour': name }, t(key));
    b.addEventListener('click', (e) => { e.stopPropagation(); act(); });
    return b;
  };
  box.setAttribute('aria-label', t('nav.celvedis'));
  box.dataset.mode = mode;
  box.dataset.step = String(tour.step);
  box.classList.toggle('tucked', !!tour.hide);
  if (tour.hide) {
    box.replaceChildren(button('tour.unhide', () => { delete tour.hide; save(); fresh(); tick(); }, '', 'unhide'));
    return;
  }
  const close = h('button', { type: 'button', class: 'icon plain', 'data-tour': 'close', 'aria-label': t('tour.close') }, '×');
  close.addEventListener('click', (e) => { e.stopPropagation(); endTour(); });
  const head = h('div', { class: 'tour-head' }, h('small', {}, `${pick(x.title)}${q ? ` · ${tour.step + 1}/${total}` : ''}`),
    button('tour.hide', () => { tour.hide = true; save(); fresh(); tick(); }, 'plain', 'hide'), close);
  const bar = h('progress', { max: total, value: tour.step, 'aria-hidden': 'true' });
  const back = button('tour.back', () => setStep(tour.step - 1), '', 'back');
  back.disabled = !tour.step;
  if (!q) {
    box.replaceChildren(head, bar, h('p', { class: 'tour-do', role: 'status' }, `${t('tour.ready')} ${pick(x.goal)}`),
      h('div', { class: 'tour-actions' }, back,
        button('tour.other', () => { endTour(); go('celvedis'); }, '', 'other'), button('tour.finish', endTour, 'go', 'finish')));
    return;
  }
  const press = q.act === 'click', todo = left(q);
  const note = q.act === 'all' ? (todo ? t('tour.left', { n: todo }) : t('tour.allDone')) : mode === 'away' ? t('tour.away') : mode === 'dialog' ? t('tour.dialog') : mode === 'lost' ? (q.miss ? pick(q.miss) : t('tour.lost'))
    : mode === 'off' ? t('tour.off') : mode === 'ok' && press ? t('tour.press') : mode === 'ok' && q.act === 'fill' ? t('tour.change') : '';
  const next = button(press && mode !== 'lost' && mode !== 'dialog' ? 'tour.skip' : 'tour.next', () => setStep(tour.step + 1), press ? '' : 'go', 'next');
  next.disabled = todo > 0;
  box.replaceChildren(head, bar, h('p', { class: 'tour-do', role: 'status' }, pick(q.do)), h('p', {}, pick(q.why)),
    ...(note ? [h('p', { class: 'tour-note' }, note)] : []),
    h('div', { class: 'tour-actions' }, back, next, ...(mode === 'away' ? [button('tour.openPage', () => { fresh(); go(q.at); }, 'go', 'open')] : [])));
}

function lay() {
  if (!view?.isConnected) return;
  const ring = view.querySelector('.tour-ring'), box = view.querySelector('.tour-card');
  const r = mark?.isConnected ? mark.getBoundingClientRect() : null;
  const W = document.documentElement.clientWidth, H = innerHeight, gap = 16;
  ring.hidden = !!tour?.hide || !r || r.bottom < 0 || r.top > H;
  if (!ring.hidden) {
    const x = Math.max(2, r.left - 5), y = Math.max(2, r.top - 5);
    Object.assign(ring.style, { left: `${x}px`, top: `${y}px`, width: `${Math.min(W - 2, r.right + 5) - x}px`, height: `${Math.min(H - 2, r.bottom + 5) - y}px` });
  }
  const w = box.offsetWidth, ht = box.offsetHeight;
  let x = W - w - 12, y = H - ht - 12;
  if (!tour?.hide && W <= 700) {
    // Šaurā ekrānā kartīte ir apakšā, bet augšā, ja elements ir apakšējā pusē.
    x = (W - w) / 2;
    if (r && (r.top + r.bottom) / 2 > H / 2) y = 8;
  } else if (!tour?.hide && !ring.hidden) {
    const mid = Math.min(Math.max(r.left + r.width / 2 - w / 2, 12), W - w - 12), side = Math.min(Math.max(r.top, 72), H - ht - 12);
    if (r.right + gap + w < W) [x, y] = [r.right + gap, side];
    else if (r.bottom + gap + ht < H) [x, y] = [mid, r.bottom + gap];
    else if (r.top - gap - ht > 0) [x, y] = [mid, r.top - gap - ht];
    else if (r.left - gap - w > 0) [x, y] = [r.left - gap - w, side];
  }
  Object.assign(box.style, { left: `${x}px`, top: `${Math.max(8, Math.min(y, H - ht - 8))}px` });
}

function run() {
  if (!timer) timer = setInterval(tick, 250);
  tick();
}

export function initTour(navigate) {
  go = navigate;
  document.addEventListener('click', (e) => acted(e, 'click'), true);
  // Izvēļu pogu grupā (piemēram, pozīciju skaits) klikšķis ir maiņa.
  document.addEventListener('click', (e) => { if (e.target.closest?.('button')) acted(e, 'fill'); }, true);
  document.addEventListener('change', (e) => acted(e, 'fill'), true);
  addEventListener('scroll', () => tour && lay(), true);
  addEventListener('resize', () => tour && lay());
  onLang(() => tour && tick());
  tour = read(sessionStorage, TOUR_KEY);
  if (tour && !scenario()) tour = null;
  if (tour) { fresh(); run(); }
}
