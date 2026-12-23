// Aktivitātes redaktors: nosaukums, kategorija, grūtība, laiks un jautājumi ar atbildēm.
import { el, markChoice, onChoice } from '../dom.js';
import { t, put, putRaw, putAttr, onLang } from '../i18n.js';
import { audio } from '../audio.js';
import { confirmAction, toast } from '../ui.js';
import { TASKS, TASK_IDS } from './tasks.js';
import { CATEGORIES, LIMITS, blank, cleanQuestion, categoryName, plain } from './library.js';
import { fillCategories } from './libraryView.js';
import { parseOwn, OWN_MAX } from './questions.js';

const NEW_CATEGORY = '+';
const SLOTS = 4;
const emptyQuestion = () => ({ ask: '', answers: ['', '', '', ''], correct: 0, why: '' });
const toSlots = (q) => ({ ...q, answers: Array.from({ length: SLOTS }, (_, i) => q.answers[i] || '') });
const isEmpty = (q) => !q.ask.trim() && !q.why.trim() && q.answers.every((a) => !a.trim());

export class Editor {
  // done(id): aizver redaktoru; id ir saglabātā aktivitāte.
  constructor({ library, done }) {
    Object.assign(this, { library, done, draft: null, isNew: false, clean: '' });
    const click = (id, fn) => el(id).addEventListener('click', () => { audio.click(); fn(); });
    const field = (id, key) => el(id).addEventListener('input', () => { this.draft[key] = el(id).value; el(id).removeAttribute('aria-invalid'); this._errors(); });
    field('edTitle', 'title');
    field('edAbout', 'about');
    el('edTitle').maxLength = LIMITS.title;
    el('edAbout').maxLength = LIMITS.about;
    el('edNewCategory').maxLength = LIMITS.category;
    el('edTask').addEventListener('change', () => { this.draft.task = el('edTask').value; this._render(); });
    el('edCategory').addEventListener('change', () => {
      const add = el('edCategory').value === NEW_CATEGORY;
      this.draft.category = add ? '' : el('edCategory').value;
      el('edNewCategoryRow').classList.toggle('hidden', !add);
      if (add) el('edNewCategory').focus();
    });
    el('edNewCategory').addEventListener('input', () => { this.draft.category = el('edNewCategory').value; });
    onChoice('edLevel', 'n', (v) => { audio.click(); this.draft.level = Number(v); this._hints(); });
    for (const [id, key] of [['edTime', 'time'], ['edRounds', 'rounds']]) {
      el(id).addEventListener('input', () => { const n = el(id); this.draft[key] = n.validity.badInput || (!n.value && key === 'rounds') ? NaN : Number(n.value); el(id).removeAttribute('aria-invalid'); this._errors(); });
    }
    click('edAdd', () => this._add([emptyQuestion()], true));
    click('edPasteBtn', () => this._paste());
    el('edPaste').maxLength = OWN_MAX;
    click('edSave', () => this.save());
    onLang(() => { if (this.draft) this._render(); });
  }

  get busy() { return !!this.draft && this._state() !== this.clean; }
  // Tukšas jautājumu kartītes nav izmaiņas.
  _state() { return JSON.stringify({ ...this.draft, questions: this.draft.questions.filter((q) => !isEmpty(q)) }); }

  open(activity, isNew) {
    const base = structuredClone(activity || blank());
    this.draft = { ...blank(), ...base, questions: (base.questions || []).map(toSlots) };
    this.isNew = isNew;
    // Kopija vēl nav saglabāta, tāpēc tā ir izmaiņa; tukša jauna aktivitāte nav.
    this.clean = activity && isNew ? '' : this._state();
    if (!this.draft.questions.length) this.draft.questions.push(emptyQuestion());
    this.openAt = isNew && !activity ? 0 : -1;
    el('edPaste').value = '';
    el('edNewCategory').value = '';
    this._render();
  }

  async leave() {
    if (this.busy && !(await confirmAction({ title: 'ed.leaveTitle', text: 'ed.leaveText', ok: 'ed.leaveOk' }))) return false;
    this.draft = null;
    return true;
  }

  /* ---------- Ekrāns ---------- */
  _render() {
    const d = this.draft, quiz = d.task === 'quiz', timed = TASKS[d.task].timed !== false;
    put(el('edHeading'), this.isNew ? 'ed.new' : 'ed.edit');
    el('edTitle').value = d.title;
    el('edAbout').value = d.about;
    el('edTask').replaceChildren(...['quiz', ...TASK_IDS.filter((x) => x !== 'quiz')].map((x) => new Option(t(`task.${x}`), x)));
    el('edTask').value = d.task;
    el('edTask').disabled = !this.isNew; // saglabātai aktivitātei veidu nemaina, lai jautājumi nepazūd
    const select = el('edCategory');
    fillCategories(select, this.library, []);
    if (d.category && ![...select.options].some((o) => o.value === d.category)) select.add(new Option(categoryName(d.category), d.category));
    select.add(new Option(t('ed.newCategory'), NEW_CATEGORY));
    const typing = !d.category || (el('edNewCategory').value && el('edNewCategory').value === d.category);
    select.value = typing ? NEW_CATEGORY : d.category;
    el('edNewCategoryRow').classList.toggle('hidden', !typing);
    markChoice(el('edLevel'), 'n', d.level);
    el('edTime').value = d.time ? d.time : '';
    el('edTime').disabled = !timed;
    el('edRounds').value = Number.isNaN(d.rounds) ? '' : d.rounds;
    this._hints();
    el('edQuestionsBox').classList.toggle('hidden', !quiz);
    this._questions();
    this._errors();
  }

  _hints() {
    const d = this.draft;
    if (d.task === 'quiz') put(el('edLevelHint'), 'ed.levelQuiz'); else put(el('edLevelHint'), `level.${d.task}${d.level}`);
    put(el('edTimeHint'), TASKS[d.task].timed === false ? 'edu.timeNone' : 'ed.timeHint');
  }

  _questions() {
    const list = this.draft.questions;
    el('edList').replaceChildren(...list.map((q, i) => this._card(q, i)));
    put(el('edCount'), 'lib.questions', { n: list.filter((q) => !isEmpty(q)).length });
    el('edAdd').disabled = list.length >= LIMITS.questions;
  }

  _card(q, i) {
    const li = document.createElement('li');
    li.innerHTML = `<details class="q"><summary><span class="q-no">${i + 1}</span><span class="q-title"></span></summary><div class="q-body">
      <label class="ed-field"><span data-i18n="ed.ask"></span><textarea rows="2" maxlength="${LIMITS.ask}"></textarea></label>
      <fieldset class="q-answers"><legend data-i18n="ed.answers"></legend>${q.answers.map((_, k) => `<div class="q-answer"><input type="radio" name="q-${i}" value="${k}"><span aria-hidden="true">${'ABCD'[k]}</span><input type="text" maxlength="${LIMITS.answer}" autocomplete="off"></div>`).join('')}</fieldset>
      <label class="ed-field"><span data-i18n="ed.why"></span><input type="text" data-why maxlength="${LIMITS.why}" autocomplete="off"></label>
      <p class="field-error hidden" role="alert"></p>
      <div class="q-actions"><button type="button" data-q="up" data-i18n="ed.up"></button><button type="button" data-q="down" data-i18n="ed.down"></button><button type="button" data-q="copy" data-i18n="lib.duplicate"></button><button type="button" data-q="remove" data-i18n="lib.remove"></button></div></div></details>`;
    li.querySelectorAll('[data-i18n]').forEach((n) => put(n, n.dataset.i18n));
    const details = li.querySelector('details'), title = li.querySelector('.q-title'), ask = li.querySelector('textarea');
    const showTitle = () => { if (q.ask.trim()) putRaw(title, q.ask); else put(title, 'ed.noAsk'); };
    showTitle();
    details.open = i === this.openAt;
    details.addEventListener('toggle', () => { if (details.open) this.openAt = i; });
    const changed = () => {
      li.querySelector('.field-error').classList.add('hidden');
      li.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
      put(el('edCount'), 'lib.questions', { n: this.draft.questions.filter((x) => !isEmpty(x)).length });
    };
    ask.value = q.ask;
    ask.addEventListener('input', () => { q.ask = ask.value; showTitle(); changed(); });
    li.querySelectorAll('.q-answer').forEach((row, k) => {
      const [radio, input] = row.querySelectorAll('input');
      radio.checked = q.correct === k;
      putAttr(radio, 'aria-label', 'ed.isRight', { a: 'ABCD'[k] });
      putAttr(input, 'aria-label', 'ed.answerNo', { a: 'ABCD'[k] });
      putAttr(input, 'placeholder', k < 2 ? 'ed.answer' : 'ed.answerMaybe');
      input.value = q.answers[k];
      radio.addEventListener('change', () => { q.correct = k; changed(); });
      input.addEventListener('input', () => { q.answers[k] = input.value; changed(); });
    });
    const why = li.querySelector('[data-why]');
    why.value = q.why;
    why.addEventListener('input', () => { q.why = why.value; });

    const list = this.draft.questions;
    const act = (name, fn) => li.querySelector(`[data-q=${name}]`).addEventListener('click', () => { audio.click(); fn(); });
    const move = (to, name) => {
      list.splice(to, 0, ...list.splice(i, 1));
      this.openAt = to;
      this._questions();
      const card = el('edList').children[to], b = card.querySelector(`[data-q=${name}]`);
      (b.disabled ? card.querySelector('summary') : b).focus();
    };
    li.querySelector('[data-q=up]').disabled = i === 0;
    li.querySelector('[data-q=down]').disabled = i === list.length - 1;
    act('up', () => move(i - 1, 'up'));
    act('down', () => move(i + 1, 'down'));
    act('copy', () => { if (list.length < LIMITS.questions) { list.splice(i + 1, 0, structuredClone(q)); this._show(i + 1); } });
    act('remove', async () => {
      if (!isEmpty(q) && !(await confirmAction({ title: 'ed.removeTitle', text: 'ed.removeText', ok: 'lib.remove', params: { n: i + 1 } }))) return;
      list.splice(i, 1);
      if (!list.length) list.push(emptyQuestion());
      this.openAt = -1;
      this._questions();
      el('edList').children[Math.min(i, list.length - 1)].querySelector('summary').focus();
    });
    return li;
  }

  // Atver vienu jautājumu un aizver pārējos.
  _show(i) {
    this.openAt = i;
    this._questions();
    const card = el('edList').children[i];
    card.querySelector('textarea').focus({ preventScroll: true });
    card.scrollIntoView({ block: 'nearest' });
  }

  _add(list, show) {
    const all = this.draft.questions, room = LIMITS.questions - all.length;
    all.push(...list.slice(0, room));
    if (show && room > 0) this._show(all.length - 1); else this._questions();
    return Math.min(list.length, Math.max(0, room));
  }

  _paste() {
    const { items, badLines } = parseOwn(el('edPaste').value);
    if (!items.length) { toast('lib.importNoQuestions', 'warn'); return; }
    this.draft.questions = this.draft.questions.filter((q) => !isEmpty(q));
    this.openAt = -1;
    const n = this._add(items.map((q) => toSlots({ ...q, correct: 0, why: '' })), false);
    // Laukā paliek tikai nesaprastās rindas, lai tās var izlabot.
    const lines = el('edPaste').value.split(/\r?\n/);
    el('edPaste').value = badLines.map((x) => lines[x - 1]).join('\n');
    if (badLines.length) toast('ed.pastedBad', 'warn', { n, bad: badLines.length }); else toast('ed.pasted', 'ok', { n });
  }

  /* ---------- Saglabāšana ---------- */
  _errors(key = '', params) {
    const box = el('edError');
    box.classList.toggle('hidden', !key);
    if (key) put(box, key, params); else putRaw(box, '');
  }

  _fail(id, key, params) {
    this._errors(key, params);
    el(id).setAttribute('aria-invalid', 'true');
    el(id).focus();
    return false;
  }

  save() {
    const d = this.draft, quiz = d.task === 'quiz', timed = TASKS[d.task].timed !== false;
    if (!d.title.trim()) return this._fail('edTitle', 'ed.needTitle');
    if (timed && d.time !== 0 && !(Number.isInteger(d.time) && d.time >= LIMITS.timeMin && d.time <= LIMITS.timeMax)) return this._fail('edTime', 'ed.badTime', { lo: LIMITS.timeMin, hi: LIMITS.timeMax });
    if (!(Number.isInteger(d.rounds) && d.rounds >= 1 && d.rounds <= LIMITS.rounds)) return this._fail('edRounds', 'ed.badRounds', { hi: LIMITS.rounds });
    // Ar roku ierakstīts „matemātika” ir tā pati programmas kategorija.
    const known = CATEGORIES.find((c) => plain(categoryName(c)) === plain(d.category).trim());
    const out = { ...d, category: known || d.category, time: timed ? d.time : 0 };
    if (quiz) {
      const bad = d.questions.findIndex((q) => !isEmpty(q) && !cleanQuestion(q));
      if (bad >= 0) return this._badQuestion(bad);
      out.questions = d.questions.filter((q) => !isEmpty(q));
      if (!out.questions.length) { this._show(0); this._errors('ed.needQuestion'); return false; }
    } else delete out.questions;
    if (!this.library.put(out)) { this._errors('lib.saveFailed'); toast('lib.saveFailed', 'bad'); return false; }
    toast('ed.saved', 'ok', { title: d.title.trim() });
    this.clean = this._state();
    this.done(d.id);
    return true;
  }

  // Pasaka, kas tieši jautājumam trūkst.
  _badQuestion(i) {
    this._show(i);
    const q = this.draft.questions[i], card = el('edList').children[i];
    const filled = q.answers.map((a) => a.replace(/\s+/g, ' ').trim());
    const inputs = card.querySelectorAll('.q-answer input[type=text]');
    let key, target;
    if (!q.ask.trim()) { key = 'ed.needAsk'; target = card.querySelector('textarea'); }
    else if (filled.filter(Boolean).length < 2) { key = 'ed.needAnswers'; target = inputs[filled.findIndex((a) => !a)]; }
    else if (!filled[q.correct]) { key = 'ed.needRight'; target = inputs[q.correct]; }
    else { key = 'ed.sameAnswers'; target = inputs[filled.findIndex((a, k) => a && filled.indexOf(a) !== k)]; }
    const note = card.querySelector('.field-error');
    put(note, key);
    note.classList.remove('hidden');
    target.setAttribute('aria-invalid', 'true');
    target.focus();
    this._errors('ed.badQuestion', { n: i + 1 });
    return false;
  }
}
