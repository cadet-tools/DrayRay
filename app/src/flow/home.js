// Sākumlapu dzīvie paraksti, vingrinājumu kartītes un sadaļas „Izstrādē” (maketi 08, 09, 15, 32).
import { el, icon, markChoice, onChoice } from '../dom.js';
import { put, putRaw, t } from '../i18n.js';
import { audio } from '../audio.js';
import { EXERCISES, exercise } from '../exercises.js';
import { readShotCount } from '../menu.js';
import { weekSummary } from '../results.js';
import { h } from '../shell/dom.js';

export const WIP_ROUTES = ['izaicinajums', 'pamatkurss'];

export const exerciseName = (ex, shots) => t(`ex.${ex.id}`, { n: shots });

export class Home {
  constructor({ state, onPick }) {
    this.state = state;
    this.onPick = onPick; // (ex, šāvienu skaits vai undefined)
    this.filter = 'all';
    onChoice('exFilter', 'f', (f) => { audio.click(); this.filter = f; this.renderExercises(); });
  }

  render({ safetyDone, role }) {
    const s = this.state;
    const ex = exercise(s.exercise);
    putRaw(el('trainSub'), exerciseName(ex, s.shotCount));
    putRaw(el('instrExercise'), exerciseName(ex, s.shotCount));
    put(el('safetySub'), safetyDone ? 'home.confirmed' : 'home.toConfirm');
    el('safetyHex').classList.toggle('pending', !safetyDone);
    put(el('instrPeople'), 'home.positions', { n: s.shooterCount });
    putRaw(el('instrCams'), `${t('home.cameras', { n: s.cameraCount })} · ${t(s.cameraProfile === 'ir' ? 'cams.irShort' : 'cams.webShort')}`);
    this.renderStatus(role, safetyDone);
  }

  renderStatus(role, safetyDone) {
    const node = el('footStatus');
    node.className = 'status';
    node.textContent = '';
    if (role === 'instructor') {
      node.classList.add(safetyDone ? 'ok' : 'warn');
      node.textContent = t(safetyDone ? 'home.safetyOk' : 'home.safetyNo');
    } else if (role === 'solo') {
      const week = weekSummary();
      if (week.sessions) node.textContent = `${t('home.week')}: ${t('home.sessions', { n: week.sessions })}, ${t('home.shots', { n: week.shots })}`;
    }
  }

  // Vingrinājumu kartītes; lieto gan sadaļā „Vingrinājumi”, gan nodarbības 1. solī.
  cards(list, { selected, instructor }) {
    this.instructor = instructor;
    return EXERCISES
      .filter((ex) => (list === 'all' || ex.group === list) && !(instructor && ex.id === 'free'))
      .map((ex) => this._card(ex, selected));
  }

  _card(ex, selected) {
    const n = ex.id === 'custom' ? this.state.shotCount : ex.shots;
    const head = h('span', { class: 'ex-icon' });
    head.innerHTML = icon(ex.icon);
    // Nodarbībā (vadītāja vidē) jaunie veidi vēl nav pieejami.
    const wip = ex.drill && this.instructor;
    const parts = [head,
      wip ? h('span', { class: 'wip' }, t('common.wip')) : null,
      h('b', {}, ex.id === 'custom' ? t('ex.customTitle') : t(`ex.${ex.id}`, { n })),
      h('span', { class: 'ex-about' }, t(`ex.${ex.id}About`, { n }))];
    let card;
    if (ex.id === 'custom') {
      const input = h('input', { type: 'number', min: 1, max: 100, inputmode: 'numeric', 'aria-label': t('common.otherCount'), placeholder: '1–100' });
      const error = h('p', { class: 'field-error hidden', role: 'alert' }, t('shots.invalid'));
      const use = h('button', { type: 'button' }, t('ex.choose'));
      const apply = () => {
        audio.click();
        const value = readShotCount(input, error);
        if (value) this.onPick(ex, value);
      };
      use.addEventListener('click', apply);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
      card = h('div', { class: 'ex-card', 'data-ex': ex.id }, ...parts, h('div', { class: 'custom-row' }, input, use), error);
    } else {
      card = h('button', { type: 'button', class: 'ex-card', 'data-ex': ex.id, disabled: !!wip }, ...parts);
      card.addEventListener('click', () => { audio.click(); this.onPick(ex); });
    }
    if (selected === ex.id) card.classList.add('selected');
    return h('li', {}, card);
  }

  renderExercises(instructor = this.instructor) {
    this.instructor = instructor;
    markChoice(el('exFilter'), 'f', this.filter);
    el('exList').replaceChildren(...this.cards(this.filter, { instructor }));
  }

  renderWip(route) {
    put(el('wipTitle'), `wip.${route}`);
    put(el('wipText'), `wip.${route}Text`);
  }
}
