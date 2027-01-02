// Sākumlapu dzīvie paraksti un vingrinājumu kartītes (maketi 08, 09, 15).
import { el, icon, markChoice, onChoice } from '../dom.js';
import { put, putRaw, t } from '../i18n.js';
import { audio } from '../audio.js';
import { EXERCISES, exercise } from '../exercises.js';
import { readShotCount } from '../menu.js';
import { h } from '../shell/dom.js';
import { drill } from '../drills/catalog.js';
import { sheetById } from '../targets/catalog.js';
import { sheetsFor } from '../targets/fits.js';
import { sheetImage } from '../targets/picture.js';
import { countText } from '../plan/model.js';
import { sheetNames } from '../targets/sheetWatch.js';

export const exerciseName = (ex, shots) => t(`ex.${ex.id}`, { n: shots });

export class Home {
  constructor({ state, onPick }) {
    this.state = state;
    this.onPick = onPick; // (ex, šāvienu skaits vai undefined)
    this.filter = 'all';
    onChoice('exFilter', 'f', (f) => { audio.click(); this.filter = f; this.renderExercises(); });
  }

  render({ safetyDone, daily, course }) {
    putRaw(el('dailySub'), daily);
    putRaw(el('courseSub'), course);
    const s = this.state;
    const ex = exercise(s.exercise);
    putRaw(el('trainSub'), exerciseName(ex, s.shotCount));
    putRaw(el('instrExercise'), s.plan?.on ? `${t('plan.task')}: ${countText(s.plan.steps.length)}` : exerciseName(ex, s.shotCount));
    put(el('safetySub'), safetyDone ? 'home.confirmed' : 'home.toConfirm');
    el('safetyHex').classList.toggle('pending', !safetyDone);
    put(el('instrPeople'), 'home.positions', { n: s.shooterCount });
    putRaw(el('instrCams'), `${t('home.cameras', { n: s.cameraCount })} · ${t(s.cameraProfile === 'ir' ? 'cams.irShort' : 'cams.webShort')}`);
  }

  // Vingrinājumu kartītes; lieto gan sadaļā „Vingrinājumi”, gan nodarbības 1. solī.
  // onPick: cits saņēmējs (uzdevuma pievienošanas logs, plan/prep.js).
  cards(list, { selected, instructor, onPick = this.onPick }) {
    this.instructor = instructor;
    return EXERCISES
      .filter((ex) => (list === 'all' || ex.group === list) && !(instructor && ex.id === 'free'))
      .map((ex) => this._card(ex, selected, onPick));
  }

  _card(ex, selected, onPick) {
    const n = ex.id === 'custom' ? this.state.shotCount : ex.shots;
    const head = h('span', { class: 'ex-icon' });
    head.innerHTML = icon(ex.icon);
    // Kādu lapu vajag: attēls un nosaukums; brīvajam treniņam der jebkura.
    const sheets = sheetsFor(ex.id), d = drill(ex.id), count = (d?.targets.count || 1) * (d?.duel ? 2 : 1);
    const picture = sheets && h('img', { class: 'ex-sheet', src: sheetImage(sheetById(sheets[0])).src, alt: '' });
    const parts = [h('span', { class: 'ex-top' }, head, picture),
      h('b', {}, ex.id === 'custom' ? t('ex.customTitle') : t(`ex.${ex.id}`, { n })),
      h('span', { class: 'ex-about' }, t(`ex.${ex.id}About`, { n })),
      h('span', { class: 'ex-needs' }, sheets ? t('drill.sheetName', { name: `${count > 1 ? `${count} × ` : ''}${sheetNames(sheets)}` }) : t('sheet.any'))];
    let card;
    if (ex.id === 'custom') {
      const input = h('input', { type: 'number', min: 1, max: 100, inputmode: 'numeric', 'aria-label': t('common.otherCount'), placeholder: '1–100' });
      const error = h('p', { class: 'field-error hidden', role: 'alert' }, t('shots.invalid'));
      const use = h('button', { type: 'button' }, t('ex.choose'));
      const apply = () => {
        audio.click();
        const value = readShotCount(input, error);
        if (value) onPick(ex, value);
      };
      use.addEventListener('click', apply);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
      card = h('div', { class: 'ex-card', 'data-ex': ex.id }, ...parts, h('div', { class: 'custom-row' }, input, use), error);
    } else {
      card = h('button', { type: 'button', class: 'ex-card', 'data-ex': ex.id }, ...parts);
      card.addEventListener('click', () => { audio.click(); onPick(ex); });
    }
    if (selected === ex.id) card.classList.add('selected');
    return h('li', { 'data-duo': d?.duel ? '1' : null }, card);
  }

  renderExercises(instructor = this.instructor) {
    this.instructor = instructor;
    markChoice(el('exFilter'), 'f', this.filter);
    el('exList').replaceChildren(...this.cards(this.filter, { instructor }));
  }
}
