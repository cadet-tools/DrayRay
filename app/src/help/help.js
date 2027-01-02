// „?” skaidrojumi pie izvēlēm. Pogu pieliek pie virsraksta vai nosaukuma pēc tā teksta atslēgas (data-i18n),
// tāpēc ekrānu kods nav jāmaina: jaunam skaidrojumam pietiek ar rindu šeit un tekstu i18n.js.
import { putAttr, put } from '../i18n.js';

// nosaukuma atslēga → skaidrojuma atslēga
export const TIPS = {
  'shots.count': 'tip.shots', 'dist.label': 'tip.distance', 'prep.laneCount': 'tip.lanes',
  'mode.question': 'tip.mode', 'cams.type': 'tip.camType', 'cams.count': 'tip.camCount',
  'equip.sheets': 'tip.sheets', 'setup.roster': 'tip.roster', 'shooters.names': 'tip.names', 'grp.title': 'tip.groups',
  'res.title': 'tip.screen', 'res.optNames': 'tip.screenNames', 'res.optResults': 'tip.screenResults', 'res.optCall': 'tip.screenCall',
  'reg.title': 'tip.signup', 'reg.seriesCount': 'tip.series', 'reg.passCount': 'tip.passes', 'reg.turnMode': 'tip.turnMode',
  'reg.fieldsTitle': 'tip.fields', 'reg.keep': 'tip.keep', 'reg.profile': 'tip.profile',
  'reg.optRegister': 'tip.optRegister', 'reg.optPresence': 'tip.optPresence', 'reg.optApproval': 'tip.optApproval',
  'reg.optConfirm': 'tip.optConfirm', 'reg.optTraining': 'tip.optTraining', 'reg.optLive': 'tip.optLive',
  'reg.optResults': 'tip.optResults', 'reg.optAfterSeries': 'tip.optAfterSeries', 'reg.optFullscreen': 'tip.optFullscreen',
  'reg.optAwake': 'tip.optAwake',
  'set.guides': 'tip.guides', 'set.around': 'tip.around', 'set.masks': 'tip.masks', 'set.turn': 'tip.turn', 'set.ctlHits': 'tip.ctlHits', 'feed.label': 'tip.feed',
  'solo.together': 'tip.together', 'set.autocalib': 'tip.autocalib', 'set.exposure': 'tip.exposure',
  'set.irChannel': 'tip.irChannel', 'set.threshold': 'tip.threshold', 'set.lockout': 'tip.lockout',
  'set.contrast': 'tip.contrast', 'set.color': 'tip.color', 'set.redBoost': 'tip.redBoost',
  'set.brightZone': 'tip.brightZone', 'set.maxSpot': 'tip.maxSpot',
  'win.target': 'tip.target', 'win.camera': 'tip.camera', 'win.detection': 'tip.detection', 'win.motion': 'tip.motion',
  'win.multi': 'tip.multi', 'win.laser': 'tip.laser', 'zoom.title': 'tip.zoom',
  'edu.groupCount': 'tip.eduGroups', 'edu.roundCount': 'tip.eduRounds', 'edu.levelAsk': 'tip.eduLevel', 'edu.timeAsk': 'tip.eduTime'
};
// Tikai nosaukumiem. Pogās, saitēs un sarakstu terminos „?” neliek.
const HOSTS = new Set(['H2', 'H3', 'H4', 'SPAN', 'LABEL', 'B', 'STRONG']);
const HOVER_MS = 250, LEAVE_MS = 200;

const pop = document.createElement('div');
pop.id = 'tipPop';
pop.className = 'tip-pop';
pop.setAttribute('popover', 'manual');
pop.setAttribute('role', 'tooltip');

let owner = null;   // poga, kuras skaidrojums redzams
let pinned = false; // atvērts ar klikšķi: paliek, līdz aizver
let timer = 0;
let labels = 0;

const isOpen = () => !!owner && pop.isConnected && pop.matches(':popover-open');

function close() {
  clearTimeout(timer);
  if (isOpen()) pop.hidePopover();
  owner?.setAttribute('aria-expanded', 'false');
  owner?.removeAttribute('aria-describedby');
  owner = null;
  pinned = false;
}

function place() {
  const r = owner.getBoundingClientRect();
  const gap = 8, w = pop.offsetWidth, h = pop.offsetHeight;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  pop.style.left = `${Math.max(gap, Math.min(r.left + r.width / 2 - w / 2, vw - w - gap))}px`;
  const below = r.bottom + gap;
  pop.style.top = `${below + h <= vh - gap || r.top - gap - h < gap ? below : r.top - gap - h}px`;
}

function open(btn, pin) {
  clearTimeout(timer);
  if (owner === btn && isOpen()) { pinned ||= pin; return; }
  close();
  owner = btn;
  pinned = pin;
  // Blakus pogai: tā paliek tajā pašā logā vai panelī, un klikšķis uz skaidrojuma to neaizver.
  (btn.closest('dialog, aside, [popover]') || document.body).append(pop);
  put(pop, btn.dataset.tip);
  pop.showPopover();
  btn.setAttribute('aria-expanded', 'true');
  btn.setAttribute('aria-describedby', pop.id);
  place();
}

const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };

function button(tip) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tip-btn';
  btn.dataset.tip = tip;
  btn.setAttribute('aria-expanded', 'false');
  putAttr(btn, 'aria-label', 'tip.open');
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (owner === btn && pinned) close(); else open(btn, true);
  });
  btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') later(() => open(btn, false), HOVER_MS); });
  btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(() => { if (!pinned) close(); }, LEAVE_MS); });
  return btn;
}

function attach(node) {
  const tip = TIPS[node.dataset.i18n];
  if (!tip || !HOSTS.has(node.tagName) || node.querySelector(':scope > .tip-btn')) return;
  // Nosaukums <label> iekšā pirms lauka: bez „for” par lauka pogu kļūtu „?”.
  const label = node.closest('label');
  if (label && !label.htmlFor) {
    const field = label.querySelector('input, select, textarea');
    if (field) { field.id ||= `tipField${++labels}`; label.htmlFor = field.id; }
  }
  node.append(button(tip));
}

function scan() {
  document.querySelectorAll('[data-i18n]').forEach(attach);
  if (owner && !owner.isConnected) close();
}

let queued = false;
const schedule = () => {
  if (queued) return;
  queued = true;
  queueMicrotask(() => { queued = false; scan(); });
};

pop.addEventListener('pointerenter', () => clearTimeout(timer));
pop.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) later(close, LEAVE_MS); });
document.addEventListener('pointerdown', (e) => { if (owner && e.target !== owner && !pop.contains(e.target)) close(); }, true);
// Esc aizver tikai skaidrojumu, nevis arī logu vai paneli zem tā.
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !isOpen()) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  close();
}, true);
window.addEventListener('scroll', (e) => { if (owner && e.target !== pop) close(); }, true);
window.addEventListener('resize', close);
window.addEventListener('hashchange', close);

// put() pārraksta nosaukuma tekstu un noņem pogu, un daļu ekrānu zīmē vēlāk: tāpēc vēro izmaiņas.
new MutationObserver((list) => {
  if (list.some((m) => TIPS[m.target.dataset?.i18n] || [...m.addedNodes].some((n) => n.nodeType === 1 && n !== pop && n.className !== 'tip-btn'))) schedule();
}).observe(document.body, { childList: true, subtree: true });
scan();
