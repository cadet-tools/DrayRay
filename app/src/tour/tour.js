// Ceļveža gaita: atver soļa sadaļu, aptumšo pārējo un izceļ vienu elementu.
// Modāls <dialog>: kamēr ceļvedis ir atvērts, programmā neko nevar nejauši nospiest.
import { put } from '../i18n.js';
import { h } from '../shell/dom.js';
import { markDone } from './progress.js';

const GAP = 10, PAD = 4;
let go = null;   // programmas pāreja uz adresi (app.js)
let run = null;  // { steps, at, dlg, hole, card }

export function initTour(navigate) {
  go = navigate;
  window.addEventListener('popstate', () => end());
  window.addEventListener('resize', () => place());
  window.addEventListener('scroll', () => place(), true);
}

function end() {
  if (!run) return;
  const { dlg } = run;
  run = null;
  dlg.close();
  dlg.remove();
}

async function leave() {
  end();
  await go('celvedis');
}

function place() {
  if (!run?.card.isConnected) return;
  const { hole, card, target } = run;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const r = target?.getBoundingClientRect();
  hole.classList.toggle('none', !r?.width);
  if (!r?.width) {
    card.style.left = `${Math.max(GAP, (vw - card.offsetWidth) / 2)}px`;
    card.style.top = `${Math.max(GAP, (vh - card.offsetHeight) / 2)}px`;
    return;
  }
  const left = Math.max(PAD, r.left - PAD), top = Math.max(PAD, r.top - PAD);
  const right = Math.min(vw - PAD, r.right + PAD), bottom = Math.min(vh - PAD, r.bottom + PAD);
  Object.assign(hole.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${Math.max(0, bottom - top)}px` });
  card.style.width = '';
  let w = card.offsetWidth, ht = card.offsetHeight;
  // Zem elementa, virs tā vai blakus; ja elements aizņem gandrīz visu ekrānu, pie apakšējās malas.
  let x = r.left + r.width / 2 - w / 2, y = bottom + GAP;
  if (y + ht > vh - GAP) {
    if (top - GAP - ht >= GAP) y = top - GAP - ht;
    else {
      y = vh - GAP - ht;
      const side = vw - right - 2 * GAP;
      if (side >= 280) {
        w = Math.min(w, side);
        card.style.width = `${w}px`;
        ht = card.offsetHeight;
        x = right + GAP;
        y = Math.min(top, vh - GAP - ht);
      }
    }
  }
  card.style.left = `${Math.max(GAP, Math.min(x, vw - w - GAP))}px`;
  card.style.top = `${Math.max(GAP, y)}px`;
}

function button(key, act, cls) {
  const b = h('button', { type: 'button', ...(cls && { class: cls }) });
  put(b, key);
  b.addEventListener('click', act);
  return b;
}

async function show(at) {
  const me = run;
  me.at = at;
  const step = me.steps[at];
  const last = at === me.steps.length - 1;
  me.dlg.close();
  await go(step.route);
  if (run !== me) return;
  const title = h('h2', { id: 'tourTitle' }), text = h('p', { id: 'tourText' }), count = h('p', { class: 'tour-count' });
  put(title, `tour.s.${step.key}`);
  put(text, `tour.s.${step.key}Text`);
  put(count, 'tour.count', { n: at + 1, all: me.steps.length });
  const next = button(last ? 'tour.finish' : 'tour.next', async () => {
    markDone(step.id);
    if (last) await leave(); else await show(at + 1);
  }, 'go');
  const back = button('tour.back', () => show(at - 1));
  back.disabled = at === 0;
  me.card.replaceChildren(count, title, text, h('div', { class: 'tour-actions' }, back, next, button('tour.close', leave, 'plain')));
  me.target = document.querySelector(step.target);
  me.target?.scrollIntoView({ block: 'center', inline: 'nearest' });
  me.dlg.showModal();
  place();
  next.focus({ preventScroll: true });
}

export async function startTour(steps, from = 0) {
  end();
  const hole = h('div', { class: 'tour-hole', 'aria-hidden': 'true' });
  const card = h('div', { class: 'tour-card' });
  const dlg = h('dialog', { class: 'tour', id: 'tourDlg', 'aria-labelledby': 'tourTitle', 'aria-describedby': 'tourText' }, hole, card);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  document.body.append(dlg);
  run = { steps, at: from, dlg, hole, card, target: null };
  await show(from);
}
