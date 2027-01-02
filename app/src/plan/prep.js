// Sagatavošanas pirmais solis: „Viens vingrinājums” vai „Uzdevums” (vairāki vingrinājumi pēc kārtas), katram savs skats.
import { el, markChoice } from '../dom.js';
import { onLang, put, putAttr, t } from '../i18n.js';
import { audio } from '../audio.js';
import { toast } from '../ui.js';
import { h } from '../shell/dom.js';
import { drill as drillById } from '../drills/catalog.js';
import { drillOptions } from '../drills/view.js';
import { isMix, isTrase, library } from '../scenarios/store.js';
import { linkOf } from '../scenarios/link.js';
import { STEPS_MAX, TASK_NAME, TEMPOS, aboutStep, cleanStep, countText, kindOf, pickSheets, sheetText, stepName, tasks } from './model.js';

const tx = (tag, key, params, attrs = {}) => { const n = h(tag, attrs); put(n, key, params); return n; };
const tapped = (node, fn) => { node.addEventListener('click', () => { audio.click(); fn(); }); return node; };

// Dialogs ar virsrakstu, saturu un „Aizvērt”.
function dialog(title, cls, ...body) {
  const close = () => { dlg.close(); };
  const dlg = h('dialog', { class: `dialog plan-dlg ${cls}`, 'aria-labelledby': 'planDlgTitle' }, tx('h2', title, null, { id: 'planDlgTitle' }), ...body,
    h('div', { class: 'dialog-actions' }, tapped(tx('button', 'common.close', null, { type: 'button' }), close)));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  return { dlg, close };
}

// state.plan maina šeit; onChange saglabā un pārzīmē pārējo sagatavošanu. cards(list, onPick): vingrinājumu kartītes.
export function planPrep({ state, saved, store, cards, onChange }) {
  const plan = () => (state.plan ||= { on: false, pace: TEMPOS[0], name: '', steps: [] });
  const change = (fn) => { fn(plan()); onChange(); draw(); };

  const add = (raw) => {
    const step = cleanStep(raw);
    if (!step) { toast('plan.cannot', 'warn'); return; }
    change((p) => { p.steps.push(step); });
  };

  async function pick(ex, shots) {
    const d = ex.drill ? drillById(ex.id) : null;
    const options = d ? await drillOptions(d, saved.drills, { positions: state.shooterCount }) : null;
    if (d && !options) return;
    if (options?.minScore) { saved.drills = { ...saved.drills, minScore: options.minScore }; store(); }
    add({ ex: ex.id, shots, minScore: options?.minScore || undefined });
  }

  function addExercise(duels) {
    const list = h('ul', { class: 'ex-cards' });
    const { close } = dialog(duels ? 'plan.addDuelTitle' : 'plan.addOneTitle', 'plan-cards', list);
    list.append(...cards(duels ? 'duo' : 'all', (ex, n) => { close(); pick(ex, n); }).filter((li) => duels || !li.dataset.duo));
  }

  // Jauktie vingrinājumi un trases ir Studio; šeit tos tikai ņem.
  function addScenario(course) {
    const found = library.list().filter((s) => isMix(s) && isTrase(s) === course && linkOf(s)?.mix.parts.length > 1);
    const rows = found.map((s) => {
      const step = cleanStep({ ex: s.exercise, link: linkOf(s) });
      return h('li', {}, tapped(h('button', { type: 'button' }, h('b', {}, stepName(step)), h('small', {}, `${aboutStep(step)} · ${sheetText(pickSheets([step])[0])}`)), () => { close(); add(step); }));
    });
    const { close } = dialog(course ? 'plan.addCourseTitle' : 'plan.addMixTitle', '', rows.length ? h('ul', { class: 'plan-pickrows' }, ...rows) : tx('p', course ? 'plan.noCourse' : 'plan.noMix'),
      tapped(tx('a', 'plan.openStudio', null, { class: 'btn-link', href: '#/studio', 'data-route': 'studio' }), () => close()));
  }

  // Saglabāt ar nosaukumu un atvērt agrāk saglabāto.
  function saveDialog() {
    const name = h('input', { type: 'text', id: 'planName', maxlength: TASK_NAME, autocomplete: 'off', value: plan().name || '' });
    const error = tx('p', 'plan.needName', null, { class: 'field-error hidden', role: 'alert' });
    const list = h('ul', { class: 'plan-saved' });
    const save = () => {
      const title = name.value.trim();
      error.classList.toggle('hidden', !!title);
      if (!title) { name.focus(); return; }
      const same = tasks.list().find((x) => x.name === title);
      if (!tasks.put({ ...(same ? { id: same.id } : {}), name: title, pace: plan().pace, steps: plan().steps })) { toast('plan.notSaved', 'bad'); return; }
      change((p) => { p.name = title; });
      toast('plan.saved', 'ok', { name: title });
      close();
    };
    const drawList = () => {
      const all = tasks.list();
      list.replaceChildren(...all.map((x) => h('li', {}, h('div', {}, h('b', {}, x.name), h('small', {}, countText(x.steps.length))),
        tapped(tx('button', 'plan.open', null, { type: 'button' }), () => { change((p) => { p.name = x.name; p.pace = x.pace; p.steps = structuredClone(x.steps); }); close(); }),
        (() => {
          const b = tx('button', 'plan.delete', null, { type: 'button' });
          return tapped(b, () => { if (!b.dataset.sure) { b.dataset.sure = '1'; b.classList.add('danger'); put(b, 'grp.deleteSure'); return; } tasks.remove(x.id); drawList(); draw(); });
        })())));
      head.classList.toggle('hidden', !all.length);
    };
    const head = tx('h3', 'plan.savedTitle');
    const form = h('form', { class: 'plan-save', novalidate: true }, h('label', { class: 'field' }, tx('span', 'plan.name'), name), tx('button', 'plan.saveOk', null, { type: 'submit', class: 'go' }), error);
    form.addEventListener('submit', (e) => { e.preventDefault(); audio.click(); save(); });
    form.classList.toggle('hidden', !plan().steps.length);
    const { close } = dialog(plan().steps.length ? 'plan.save' : 'plan.savedTitle', '', form, head, list);
    if (!plan().steps.length) head.classList.add('sr-only');
    drawList();
  }

  function row(step, i, n, sheets) {
    const move = (by) => change(({ steps }) => { [steps[i], steps[i + by]] = [steps[i + by], steps[i]]; });
    const tool = (sign, key, off, fn) => {
      const b = tapped(h('button', { type: 'button', disabled: off || null }, sign), fn);
      putAttr(b, 'aria-label', key, { name: stepName(step) });
      putAttr(b, 'title', key, { name: stepName(step) });
      return b;
    };
    return h('li', { 'data-k': step.k }, h('i', {}, String(i + 1)),
      h('div', { class: 'plan-what' }, h('b', {}, stepName(step)), h('small', {}, `${aboutStep(step)} · ${sheetText(sheets)}`)),
      tx('em', `plan.kind.${kindOf(step)}`),
      h('div', { class: 'plan-tools' }, tool('↑', 'plan.up', !i, () => move(-1)), tool('↓', 'plan.down', i === n - 1, () => move(1)), tool('✕', 'plan.remove', false, () => change(({ steps }) => { steps.splice(i, 1); }))));
  }

  const pace = h('div', { class: 'choices', role: 'group' }, ...TEMPOS.map((v) => tapped(tx('button', `plan.pace.${v}`, null, { type: 'button', 'data-v': v }), () => change((p) => { p.pace = v; }))));
  putAttr(pace, 'aria-label', 'plan.pace');
  const list = h('ol', { class: 'plan-list' });
  const empty = tx('p', 'plan.empty', null, { class: 'hint' });
  const adders = [['plan.addOne', () => addExercise(false)], ['plan.addDuel', () => addExercise(true)], ['plan.addMix', () => addScenario(false)], ['plan.addCourse', () => addScenario(true)]].map(([key, fn]) => tapped(tx('button', key, null, { type: 'button' }), fn));
  const save = tapped(tx('button', 'plan.save', null, { type: 'button', id: 'planSave' }), saveDialog);
  el('planView').replaceChildren(list, empty, h('div', { class: 'plan-add' }, ...adders, save),
    h('div', { class: 'plan-opts' }, tx('span', 'plan.pace'), pace, h('p', { class: 'hint', id: 'planHint' })), tx('p', 'plan.full', { n: STEPS_MAX }, { class: 'hint', id: 'planFull' }));

  for (const b of el('planPick').querySelectorAll('button')) tapped(b, () => change((p) => { p.on = b.dataset.v === 'task'; }));

  function draw() {
    const p = plan(), n = p.steps.length;
    markChoice(el('planPick'), 'v', p.on ? 'task' : 'one');
    el('planPick').parentNode.classList.toggle('planned', p.on);
    el('planView').classList.toggle('hidden', !p.on);
    if (!p.on) return;
    const sheets = pickSheets(p.steps);
    list.replaceChildren(...p.steps.map((s, i) => row(s, i, n, sheets[i])));
    empty.classList.toggle('hidden', n > 0);
    adders.forEach((b) => { b.disabled = n >= STEPS_MAX; });
    el('planFull').classList.toggle('hidden', n < STEPS_MAX);
    put(save, n ? 'plan.save' : 'plan.openSaved');
    save.disabled = !n && !tasks.list().length;
    markChoice(pace, 'v', p.pace);
    put(el('planHint'), `plan.paceHint.${p.pace}`);
  }
  onLang(draw);
  draw();
  return { draw };
}
