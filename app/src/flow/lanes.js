// Vadītāja treniņa logi nodarbībā: kas ir pozīcijā, kad sēriju sākt nedrīkst un ko rāda uz mērķa.
import { h } from '../shell/dom.js';
import { put, putRaw } from '../i18n.js';
import { toast } from '../ui.js';
import { loadPeople } from '../data/people.js';
import { addManual, currentLesson, eligible, isGone, laneNames, loadQueue, queueActions } from './lesson.js';
import { MAX_SERIES } from './queue.js';
import { button, text } from './connectUi.js';

// null: sēriju drīkst sākt. Testa poga darbojas vienmēr.
export function laneBlock(i) {
  if (!currentLesson() || !loadPeople().options.register) return null;
  const lane = loadQueue()?.lanes[i];
  if (!lane) return { kind: 'free' };
  if (!loadPeople().list.find((p) => p.id === lane.id)?.manual && isGone(lane.id)) return { kind: 'gone', lane };
  return lane.stage === 'ready' ? null : { kind: lane.stage, lane };
}

// Brīvā pozīcijā dalībnieku pievieno ar roku, neizejot no treniņa.
function askManual(index, size) {
  const input = (key, id) => {
    const i = h('input', { type: 'text', id, maxlength: 40, autocomplete: 'off' });
    return [h('label', { class: 'field' }, text(key, 'span'), i), i];
  };
  const [nameRow, name] = input('reg.name', 'laneName');
  const [surnameRow, surname] = input('reg.surname', 'laneSurname');
  const error = text('reg.needName', 'p', { class: 'field-error hidden', role: 'alert' });
  const close = () => { dlg.close(); dlg.remove(); };
  const form = h('form', { novalidate: true }, text('lane.addTitle', 'h2'), nameRow, surnameRow, error,
    h('div', { class: 'dialog-actions' }, button('common.cancel', close), text('lane.addOk', 'button', { type: 'submit', class: 'go' })));
  const dlg = h('dialog', { class: 'dialog p-dlg lane-dlg' }, form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!addManual({ name: name.value, surname: surname.value }, index, size)) { error.classList.remove('hidden'); return; }
    close();
  });
  dlg.addEventListener('cancel', close);
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
  name.focus();
}

// „Turpināt”: vadītājs norāda, cik sērijas un piegājienus dalībnieks turpina.
export function askContinue(id, name) {
  const count = (key, field, value) => {
    const input = h('input', { type: 'number', id: field, min: 0, max: MAX_SERIES, inputmode: 'numeric' });
    input.value = String(value);
    return [h('label', { class: 'field' }, text(key, 'span'), input), input];
  };
  const [seriesRow, series] = count('lane.moreSeries', 'moreSeries', 1);
  const [passesRow, passes] = count('lane.morePasses', 'morePasses', 0);
  const error = text('lane.moreNone', 'p', { class: 'field-error hidden', role: 'alert' });
  const close = () => { dlg.close(); dlg.remove(); };
  const who = h('p', { class: 'p-extra' });
  putRaw(who, name);
  const form = h('form', { novalidate: true }, text('lane.moreTitle', 'h2'), who, seriesRow, passesRow, error,
    h('div', { class: 'dialog-actions' }, button('common.cancel', close), text('lane.more', 'button', { type: 'submit', class: 'go' })));
  const dlg = h('dialog', { class: 'dialog p-dlg lane-dlg' }, form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = (input) => Math.max(0, Math.min(MAX_SERIES, Math.floor(Number(input.value) || 0)));
    const more = { series: n(series), passes: n(passes) };
    if (!more.series && !more.passes) { error.classList.remove('hidden'); return; }
    queueActions.more(id, more);
    close();
  });
  dlg.addEventListener('cancel', close);
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
  series.focus();
}

const NOTE = { called: 'lane.called', waiting: 'lane.waiting', leave: 'lane.leave', gone: 'lane.gone', free: 'queue.free' };

// Noņemšanu apstiprina ar otru spiedienu.
export function dropButton(id) {
  const b = button('lane.drop', () => {
    if (b.dataset.sure) { queueActions.drop(id); return; }
    b.dataset.sure = '1';
    b.classList.add('danger');
    put(b, 'lane.dropSure');
  });
  return b;
}

// Josla uz mērķa: brīva, aicināts, gaida atļauju, pozīcijā, atstāj pozīciju vai atvienojies.
function draw(shooter, block, name, size) {
  const node = shooter.root.querySelector('.lane-note');
  const inPlace = !block && !!name && shooter.state === 'ready';
  const show = !!block || inPlace;
  const id = inPlace ? loadQueue()?.lanes[shooter.index - 1]?.id : null;
  const key = show ? [block?.kind || 'in', id, name, document.documentElement.lang].join('|') : '';
  if (node.dataset.key === key) return;
  node.dataset.key = key;
  node.className = `lane-note${show ? '' : ' hidden'} ${block?.kind || 'in'}`;
  if (!show) { node.replaceChildren(); return; }
  const title = h('b');
  const parts = [title];
  if (!block) {
    put(title, 'lane.in', { name });
    if (id) parts.push(dropButton(id));
  } else {
    put(title, NOTE[block.kind]);
    if (name && block.kind !== 'free') { const who = h('span'); putRaw(who, name); parts.push(who); }
    if (block.kind === 'free') parts.push(button('lane.add', () => askManual(shooter.index - 1, size)));
    if (block.kind === 'waiting' || block.kind === 'called') parts.push(button(block.kind === 'waiting' ? 'reg.allow' : 'reg.inPlace', () => queueActions.allow(block.lane.id), 'go'));
    if (block.kind === 'leave') parts.push(button('lane.more', () => askContinue(block.lane.id, name)), button('reg.free', () => queueActions.leave(block.lane.id), 'go'), dropButton(block.lane.id));
    // Atvienojies: vadītājs var negaidīt un aicināt nākamo (atvienotais nostājas rindas beigās).
    if (block.kind === 'gone') parts.push(button('reg.skip', () => queueActions.skip(block.lane.id)));
  }
  node.replaceChildren(...parts);
}

export function watchLanes({ getSession, state, ensureDraw }) {
  setInterval(() => {
    const session = getSession();
    const training = !!session && !session.setup.solo && !!session.setup.blockedBy;
    // Kameru skats atvērts bez dalībniekiem: rinda sākas, tiklīdz kāds ir gatavs.
    if (training && currentLesson() && !loadQueue() && eligible().length) ensureDraw();
    const queue = currentLesson() ? loadQueue() : null;
    const names = queue ? laneNames() : [];
    names.forEach((n, i) => { state.names[i] = n; });
    if (!training) return;
    let changed = false;
    session.shooters.forEach((s, i) => {
      const block = laneBlock(i);
      const name = names[i] || '';
      // Dalībnieks pozīcijā vairs nav (atvienojies, atstāj, izslēgts): atskaiti atceļ, sēriju aptur.
      if (block && s.isCountdown) { s.stopEarly(); changed = true; }
      else if (block && s.isLive) { s.halt(); toast(block.kind === 'gone' ? 'toast.gone' : 'toast.left', 'warn', { name: s.name || name }); changed = true; }
      if (queue && s.name !== name) {
        // Apturēto sēriju vispirms saglabā iepriekšējam dalībniekam.
        if (s.halted) s.finishHalted();
        if (!s.isActive) { s.restart(); s.rename(name); }
      }
      draw(s, block, name, session.shooters.length);
      const kind = block?.kind || '';
      if (s.blockKind !== kind) { s.blockKind = kind; changed = true; s.render(); }
    });
    if (changed) session.refreshStatus();
  }, 300);
}
