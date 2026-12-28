// Vadītāja paziņojumi: zvaniņš labajā pusē visos ekrānos, logs ar darbībām un viss saraksts ar atzīmēšanu.
import { h } from '../shell/dom.js';
import { put, putAttr, putRaw } from '../i18n.js';
import { fullName, loadPeople } from '../data/people.js';
import { approve, currentLesson, loadQueue, onPresence, queueActions, reject } from './lesson.js';
import { icon } from '../dom.js';
import { button, text } from './connectUi.js';

// Kas gaida vadītāju: { id, key (teksts), allow, refuse }
export function waitingItems() {
  if (!currentLesson()) return [];
  const { options, list } = loadPeople();
  const by = new Map(list.map((p) => [p.id, p]));
  const items = [];
  if (options.approval) for (const p of list.filter((x) => !x.approved && !x.past && !x.again)) items.push({ kind: 'join', id: p.id, key: 'note.join', yes: 'reg.approve', allow: () => approve(p.id), refuse: () => reject(p.id) });
  for (const p of list.filter((x) => x.again && !x.past && !x.left)) items.push({ kind: 'again', id: p.id, key: 'note.again', yes: 'reg.approve', allow: () => approve(p.id), refuse: () => reject(p.id) });
  (loadQueue()?.lanes || []).forEach((l, i) => {
    const p = l && by.get(l.id);
    if (!p) return;
    if (l.stage === 'waiting') items.push({ kind: 'position', id: l.id, key: 'note.position', n: i + 1, yes: 'reg.allow', allow: () => queueActions.allow(l.id), refuse: () => queueActions.refuse(l.id) });
    if (l.stage === 'leave' && p.manual) items.push({ kind: 'leave', id: l.id, key: 'note.leave', n: i + 1, yes: 'reg.free', allow: () => queueActions.leave(l.id) });
  });
  return items.map((item) => ({ ...item, name: fullName(by.get(item.id)) }));
}

// Kāds pievienojies vai aizgājis: īss paziņojums ar animētu ikonu, pats pazūd pēc 5 s; nekas nav jāapstiprina.
const PRESENCE_MS = 5000;
function showPresence(kind, name) {
  let area = document.querySelector('.presence');
  if (!area) { area = h('div', { class: 'presence', role: 'status', 'aria-live': 'polite', popover: 'manual' }); document.body.append(area); }
  const mark = h('i', { 'aria-hidden': 'true' });
  mark.innerHTML = icon('user');
  const who = h('b');
  putRaw(who, name);
  const what = h('span');
  put(what, { joined: 'note.joined', left: 'note.left', lost: 'note.lost' }[kind]);
  const node = h('div', { class: `presence-item ${kind === 'lost' ? 'left' : kind}` }, mark, h('div', {}, who, what));
  area.append(node);
  // Virsējā slānī, lai redzams arī virs atvērta loga.
  if (area.showPopover) { if (area.matches(':popover-open')) area.hidePopover(); area.showPopover(); }
  while (area.children.length > 3) area.firstChild.remove();
  setTimeout(() => { node.remove(); if (!area.children.length && area.matches?.(':popover-open')) area.hidePopover(); }, PRESENCE_MS);
}

export function startNotices() {
  onPresence(showPresence);
  const badge = h('b', { class: 'bell-count' });
  const bell = h('button', { type: 'button', id: 'bellBtn', class: 'icon bell hidden' });
  bell.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#ic-bell"/></svg>';
  bell.append(badge);
  putAttr(bell, 'aria-label', 'note.title');
  putAttr(bell, 'title', 'note.title');
  const body = h('div', { id: 'bellBody' });
  // Apakšā viena pogu rinda: viss saraksts un aizvēršana.
  const more = button('note.all', () => { all = true; tick(true); });
  more.id = 'bellAll';
  const close = button('common.close', () => dlg.close(), 'bell-close');
  const dlg = h('dialog', { id: 'bellDlg', class: 'dialog bell-dlg' }, text('note.title', 'h2'), body, h('div', { class: 'bell-foot' }, more, close));
  document.body.append(dlg);
  // Spiediens ārpus loga to aizver (paša loga malā spiežot, ne).
  dlg.addEventListener('pointerdown', (e) => {
    const r = dlg.getBoundingClientRect();
    if (e.target === dlg && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dlg.addEventListener('click', () => dlg.close(), { once: true });
  });

  let all = false, drawn = '';
  const picked = new Set();
  const item = (it) => {
    const label = h('span');
    put(label, it.key, { n: it.n || 0 });
    const who = h('b');
    putRaw(who, it.name);
    const act = (fn) => () => { fn(); picked.delete(`${it.kind}:${it.id}`); tick(true); };
    const yes = button(it.yes, act(it.allow), 'go');
    yes.dataset.act = 'allow';
    const no = it.refuse ? button('reg.reject', act(it.refuse), 'danger') : null;
    if (no) no.dataset.act = 'reject';
    let box = null;
    if (all) {
      box = h('input', { type: 'checkbox' });
      box.checked = picked.has(`${it.kind}:${it.id}`);
      box.addEventListener('change', () => { if (box.checked) picked.add(`${it.kind}:${it.id}`); else picked.delete(`${it.kind}:${it.id}`); tick(true); });
    }
    return h('li', { 'data-kind': it.kind }, box, h('div', { class: 'reg-who' }, who, label), h('div', { class: 'rot-acts' }, yes, no));
  };
  const render = (items) => {
    more.classList.toggle('hidden', all || !items.length);
    if (!items.length) { body.replaceChildren(text('note.none', 'p', { class: 'hint' })); return; }
    const nodes = [];
    if (!all) {
      nodes.push(h('ul', { class: 'bell-list' }, ...items.slice(0, 3).map(item)));
    } else {
      const chosen = items.filter((it) => picked.has(`${it.kind}:${it.id}`));
      const every = h('input', { type: 'checkbox', id: 'bellEvery' });
      every.checked = chosen.length === items.length;
      every.addEventListener('change', () => { items.forEach((it) => (every.checked ? picked.add(`${it.kind}:${it.id}`) : picked.delete(`${it.kind}:${it.id}`))); tick(true); });
      const run = (key, fn, cls, id) => {
        const b = button(key, () => { chosen.forEach(fn); picked.clear(); tick(true); }, cls);
        b.id = id;
        b.disabled = !chosen.length;
        return b;
      };
      nodes.push(h('label', { class: 'reg-check' }, every, text('note.selectAll', 'span')), h('ul', { class: 'bell-list' }, ...items.map(item)),
        h('div', { class: 'group-row' }, run('note.approveSel', (it) => it.allow(), 'go', 'bellYes'), run('note.rejectSel', (it) => it.refuse?.(), 'danger', 'bellNo')));
    }
    body.replaceChildren(...nodes);
  };

  const tick = (force = false) => {
    // Zvaniņš sēž redzamās galvenes labajā pusē (sagatavošanas vai treniņa ekrāns).
    const host = [document.querySelector('.appbar-end'), document.getElementById('backBtn')?.parentElement].find((n) => n?.offsetParent);
    if (host && bell.parentElement !== host) host.prepend(bell);
    bell.classList.toggle('hidden', !currentLesson());
    const items = waitingItems();
    badge.textContent = items.length ? String(items.length) : '';
    bell.classList.toggle('new', !!items.length);
    const key = [document.documentElement.lang, all, ...items.map((i) => `${i.kind}:${i.id}:${i.name}`), ...picked].join();
    if (dlg.open && (force || key !== drawn)) { drawn = key; render(items); }
  };
  bell.addEventListener('click', () => { all = false; picked.clear(); dlg.showModal(); tick(true); });
  setInterval(tick, 500);
}
