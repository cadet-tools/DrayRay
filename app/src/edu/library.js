// Aktivitāšu bibliotēka: skolotāja aktivitātes, to pārbaude, glabāšana pārlūkā, meklēšana, imports un eksports.
// Šeit nav ekrāna; to zīmē libraryView.js un editor.js.
import { t, getLang } from '../i18n.js';
import { APP_VERSION } from '../version.js';
import { TASK_IDS } from './tasks.js';
import { QUESTIONS, parseOwn } from './questions.js';

const KEY = 'dryray_library_v1';
const BROKEN_KEY = 'dryray_library_v1_bojats';
const FORMAT = 'dryray-activities';
const FORMAT_VERSION = 1;
const OLD_FORMAT = 'dray' + 'ray-activities'; // 0.19.0 un vecāku versiju eksporta faili

export const LIMITS = { activities: 300, questions: 200, title: 80, about: 300, category: 40, ask: 300, answer: 120, why: 400, rounds: 20, timeMin: 5, timeMax: 600, file: 4000000 };
export const CATEGORIES = ['math', 'science', 'language', 'social', 'tech', 'attention', 'general'];

// Seši programmas uzdevumi ir demonstrācijas aktivitātes: tos nevar mainīt vai izdzēst, bet var dublēt.
const DEMO_CATEGORY = { add: 'math', coord: 'math', mean: 'math', react: 'attention', quiz: 'general', memory: 'attention' };
export const DEMOS = TASK_IDS.map((task) => ({ id: `demo-${task}`, demo: true, task, category: DEMO_CATEGORY[task] }));

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const line = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const int = (v, lo, hi, other) => (Number.isInteger(v) && v >= lo && v <= hi ? v : other);
const newId = () => `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/* ---------- Pārbaude ---------- */
// Jautājums ar 2–4 dažādām atbildēm; correct ir pareizās atbildes kārtas numurs.
export function cleanQuestion(raw) {
  const q = obj(raw);
  const ask = line(q.ask, LIMITS.ask);
  const list = Array.isArray(q.answers) ? q.answers.map((a) => line(a, LIMITS.answer)) : [];
  const right = Number.isInteger(q.correct) ? list[q.correct] : '';
  const answers = list.filter(Boolean);
  if (!ask || !right || answers.length < 2 || answers.length > 4 || new Set(answers).size !== answers.length) return null;
  return { ask, answers, correct: answers.indexOf(right), why: line(q.why, LIMITS.why) };
}

// Der gan pārlūkā glabātajam, gan svešam failam: nederīgu aktivitāti atmet, liekus laukus izlaiž.
export function cleanActivity(raw) {
  const a = obj(raw);
  const title = line(a.title, LIMITS.title);
  if (!title || !TASK_IDS.includes(a.task)) return null;
  const out = {
    id: typeof a.id === 'string' && /^a-[a-z0-9-]{3,60}$/.test(a.id) ? a.id : newId(),
    title, about: line(a.about, LIMITS.about), task: a.task,
    category: line(a.category, LIMITS.category) || 'general',
    level: int(a.level, 1, 3, 1),
    time: a.time === 0 ? 0 : int(a.time, LIMITS.timeMin, LIMITS.timeMax, 0),
    rounds: int(a.rounds, 1, LIMITS.rounds, 5),
    updated: int(a.updated, 0, 1e14, 0)
  };
  if (a.task === 'quiz') {
    out.questions = (Array.isArray(a.questions) ? a.questions : []).slice(0, LIMITS.questions).map(cleanQuestion).filter(Boolean);
    if (!out.questions.length) return null;
  }
  return out;
}

// Uzdevumam „Atbilžu lauki” pareizā atbilde vienmēr ir pirmā.
export const playItems = (a) => a.questions?.map((q) => ({ ask: q.ask, answers: [q.answers[q.correct], ...q.answers.filter((_, i) => i !== q.correct)], why: q.why }));
const fromItems = (items) => items.map((q) => ({ ask: q.ask, answers: q.answers, correct: 0, why: q.why }));

export const titleOf = (a) => (a.demo ? t(`task.${a.task}`) : a.title);
export const aboutOf = (a) => (a.demo ? t(`about.${a.task}`) : a.about);
export const categoryName = (c) => (CATEGORIES.includes(c) ? t(`cat.${c}`) : c);

/* ---------- Jauna aktivitāte un kopija (melnraksti, vēl nav saglabāti) ---------- */
export const blank = () => ({ id: newId(), title: '', about: '', task: 'quiz', category: 'general', level: 1, time: 0, rounds: 5, updated: 0, questions: [] });

export function copyOf(a, level = 1) {
  const copy = { ...blank(), ...structuredClone(a), id: newId(), title: t('lib.copyOf', { title: titleOf(a) }).slice(0, LIMITS.title), about: aboutOf(a), updated: 0 };
  delete copy.demo;
  if (a.demo) {
    copy.level = level;
    // Gatavie jautājumi pašreizējā valodā, lai tos var uzreiz labot.
    const pick = (v) => (Array.isArray(v) ? v[getLang() === 'lv' ? 0 : 1] : v);
    if (a.task === 'quiz') copy.questions = fromItems(QUESTIONS[level].map((q) => ({ ask: pick(q.ask), answers: q.answers.map(pick), why: pick(q.why) })));
  }
  return copy;
}

/* ---------- Meklēšana ---------- */
// Meklē bez garumzīmēm un lielajiem burtiem: „dalas” atrod „Daļas”.
export const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function search(list, { text = '', category = '', level = 0 } = {}) {
  const words = plain(text).split(/\s+/).filter(Boolean);
  return list.filter((a) => {
    if (category && a.category !== category) return false;
    if (level && !a.demo && a.level !== level) return false; // demonstrācijas aktivitātēm ir visi līmeņi
    if (!words.length) return true;
    const all = plain([titleOf(a), aboutOf(a), categoryName(a.category), t(`task.${a.task}`), ...(a.questions || []).flatMap((q) => [q.ask, ...q.answers])].join(' '));
    return words.every((w) => all.includes(w));
  });
}

/* ---------- Glabāšana ---------- */
export class Library {
  constructor() {
    this.listeners = new Set();
    this.items = this._read();
    // Cita cilne mainījusi bibliotēku.
    window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { this.items = this._read(); this._changed(); } });
  }

  onChange(fn) { this.listeners.add(fn); }
  _changed() { this.listeners.forEach((fn) => fn()); }

  _read() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      if (!raw) return [];
      const list = JSON.parse(raw).activities;
      const good = list.map(cleanActivity).filter(Boolean);
      // Nesalasāmo nepārraksta, bet noliek malā.
      if (good.length < list.length) localStorage.setItem(BROKEN_KEY, raw);
      return good;
    } catch (_) {
      try { if (raw) localStorage.setItem(BROKEN_KEY, raw); } catch (_) { /* nav vietas */ }
      return [];
    }
  }

  // Maina pēdējo saglabāto stāvokli, nevis savu kopiju, lai divas cilnes nepārraksta viena otru.
  // false: pārlūks neļauj saglabāt; tad nekas nav mainīts.
  _update(change) {
    const next = change(this._read());
    try { localStorage.setItem(KEY, JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, activities: next })); } catch (_) { return false; }
    this.items = next;
    this._changed();
    return true;
  }

  // Jaunākās savas aktivitātes vispirms.
  get own() { return this.items.slice().sort((a, b) => b.updated - a.updated); }
  get full() { return this.items.length >= LIMITS.activities; }
  get(id) { return this.items.find((a) => a.id === id) || DEMOS.find((a) => a.id === id) || null; }

  put(activity) {
    const clean = cleanActivity({ ...activity, updated: Date.now() });
    if (!clean) return false;
    return this._update((list) => (list.some((a) => a.id === clean.id) ? list.map((a) => (a.id === clean.id ? clean : a)) : [...list, clean]));
  }

  remove(id) { return this._update((list) => list.filter((a) => a.id !== id)); }

  exportText(ids = null) {
    const activities = this.own.filter((a) => !ids || ids.includes(a.id));
    return JSON.stringify({ format: FORMAT, version: FORMAT_VERSION, app: APP_VERSION, activities }, null, 2);
  }

  // Imports nekad nepārraksta esošo: tādu pašu izlaiž, mainītu pievieno kā atsevišķu.
  // Atgriež { added, same, bad } vai { error }.
  importText(text, fileName = '') {
    const body = String(text).replace(/^\uFEFF/, '');
    let list;
    if (/^\s*[{[]/.test(body)) {
      let data;
      try { data = JSON.parse(body); } catch (_) { return { error: 'lib.importBroken' }; }
      if (![FORMAT, OLD_FORMAT].includes(data?.format) || !Array.isArray(data.activities)) return { error: 'lib.importForeign' };
      if (!(data.version <= FORMAT_VERSION)) return { error: 'lib.importNewer' };
      list = data.activities;
    } else {
      // Teksta vai Excel rindas: viens fails kļūst par vienu aktivitāti.
      const { items, badLines } = parseOwn(body, LIMITS.file);
      if (!items.length) return { error: 'lib.importNoQuestions' };
      const title = line(fileName.replace(/\.[^.]*$/, ''), LIMITS.title) || t('lib.myQuestions');
      if (this.full) return { error: 'lib.full' };
      const a = cleanActivity({ ...blank(), title, questions: fromItems(items) });
      if (!a) return { error: 'lib.importNoQuestions' };
      return this.put(a) ? { added: 1, same: 0, bad: badLines.length + items.length - a.questions.length } : { error: 'lib.saveFailed' };
    }
    const result = { added: 0, same: 0, bad: 0 };
    const key = (a) => JSON.stringify({ ...a, id: 0, updated: 0 });
    const ok = this._update((old) => {
      const next = old.slice(), known = new Set(old.map(key)), ids = new Set(old.map((a) => a.id));
      for (const raw of list) {
        const a = cleanActivity(raw);
        if (!a || next.length >= LIMITS.activities) { result.bad += 1; continue; }
        if (known.has(key(a))) { result.same += 1; continue; }
        if (ids.has(a.id)) a.id = newId();
        known.add(key(a)); ids.add(a.id);
        next.push({ ...a, updated: Date.now() });
        result.added += 1;
        if (a.questions) result.bad += raw.questions.length - a.questions.length;
      }
      return next;
    });
    return ok ? result : { error: 'lib.saveFailed' };
  }

  // 0.16.0 teksta lauks „Savi jautājumi” kļūst par aktivitāti.
  adoptOwn(text) {
    const { items } = parseOwn(text);
    if (!items.length) return null;
    const a = { ...blank(), title: t('lib.myQuestions'), questions: fromItems(items) };
    return this.put(a) ? a.id : null;
  }
}

export const fileNameFor = (name) => `${plain(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'dryray'}.dryray.json`;

export function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
