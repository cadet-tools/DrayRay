// Lapa „Pamatkurss”: 8 nodarbību saraksts un viena nodarbība (skaidrojums, paškontrole, vingrinājums, ieskaite).
import { audio } from '../audio.js';
import LESSON_TEXTS, { DRAFT } from '../content/lessons.js';
import { exercise } from '../exercises.js';
import { exerciseName } from '../flow/home.js';
import { measureOf, valueOf } from '../flow/progress.js';
import { getLang, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { toast } from '../ui.js';
import { STEP_SETS, courseView } from './course.js';
import { LESSONS, PASS, passes } from './lessons.js';
import { doneCount, lessonState, nextLesson, parts, started, update } from './progress.js';

const TOTAL = LESSONS.length;
const textOf = (id) => Object.fromEntries(LESSON_TEXTS[id][getLang()]);
const checksIn = (id) => textOf(id).checks.length;
const save = (lesson, patch) => {
  const before = lessonState(lesson.id).done;
  const s = update(lesson, patch, checksIn(lesson.id));
  if (s.done && !before) toast('crs.toastDone', 'ok', { n: LESSONS.indexOf(lesson) + 1 });
  return s;
};

export const courseShort = () => {
  const next = nextLesson();
  return next < 0 ? t('crs.allDone') : t('crs.nth', { n: next + 1, of: TOTAL });
};
export const courseTile = () => (started() ? { value: String(doneCount()), of: TOTAL } : null);

let resume = null; // nodarbība, no kuras sākts vingrinājums: pēc tā atveras tā pati

const taskText = (l) => (l.ex === 'free' ? t('crs.free', { n: l.shots })
  : l.series > 1 ? t('crs.times', { n: l.series, name: exerciseName(exercise(l.ex), exercise(l.ex).shots) }) : exerciseName(exercise(l.ex), exercise(l.ex).shots));

// Uzdevums palaišanai (app.js).
function lessonTask(lesson) {
  return {
    ex: lesson.ex, shots: lesson.shots || null, route: 'pamatkurss', back: 'crs.back',
    tag: () => `course:${lesson.id}`,
    done(record) {
      if (record && !passes(lesson.id, measureOf(lesson.ex), valueOf(record))) { toast('crs.toastMark', 'warn'); return; }
      const s = lessonState(lesson.id);
      const next = save(lesson, { series: s.series + 1 });
      if (!next.done || s.done) toast('crs.toastSeries', 'ok', { n: Math.min(next.series, lesson.series), of: lesson.series });
    }
  };
}

export function basicCourseView(start) {
  const box = h('div', { class: 'basic' });
  // Atvērtā nodarbība ir pārlūka vēsturē, lai „Atpakaļ” ved uz sarakstu.
  if (resume !== null) { history.replaceState({ ...history.state, lesson: resume }, ''); resume = null; }
  let at = Number.isInteger(history.state?.lesson) && LESSONS[history.state.lesson] ? history.state.lesson : null;

  const open = (n) => {
    audio.click();
    history[at === null ? 'pushState' : 'replaceState'](n === null ? null : { lesson: n }, '');
    at = n;
    draw(true);
  };
  const button = (key, fn, attrs = {}, params) => { const b = h('button', { type: 'button', ...attrs }, t(key, params)); b.addEventListener('click', fn); return b; };
  const mark = (ok) => h('span', { class: 'basic-mark', 'data-ok': ok ? '1' : null }, t(ok ? 'crs.done' : 'crs.todo'));

  const list = () => {
    const next = nextLesson();
    return [
      DRAFT ? h('p', { class: 'note' }, t('crs.draft')) : null,
      h('p', { class: 'basic-sum' }, t('crs.sum', { n: doneCount(), of: TOTAL })),
      h('ol', { class: 'basic-list' }, ...LESSONS.map((l, i) => {
        const text = textOf(l.id), s = lessonState(l.id);
        const b = h('button', { type: 'button', 'data-lesson': l.id, class: i === next ? 'next-one' : null },
          h('span', { class: 'basic-no', 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, text.title), h('span', { class: 'basic-task' }, taskText(l)),
          s.done ? mark(true) : i === next ? h('span', { class: 'basic-mark' }, t('crs.next')) : null);
        b.addEventListener('click', () => open(i));
        return h('li', {}, b);
      }))
    ];
  };

  // Apmācības soļi nodarbības vietā; pabeidzot atgriežas nodarbībā.
  const study = (lesson, set, patch) => {
    const finish = () => { save(lesson, patch); draw(true); };
    const node = courseView({ steps: STEP_SETS[set], onDone: finish, doneKey: 'crs.stepsDone' });
    box.replaceChildren(button('crs.back', () => { audio.click(); draw(true); }, { class: 'basic-back' }), node);
    queueMicrotask(() => node.resume());
  };

  const lessonPage = (n) => {
    const l = LESSONS[n], text = textOf(l.id), s = lessonState(l.id), p = parts(l, s, text.checks.length);
    const checks = h('ul', { class: 'basic-checks' }, ...text.checks.map((x, i) => {
      const input = h('input', { type: 'checkbox', checked: s.checks.includes(i) });
      input.addEventListener('change', () => {
        audio.click();
        const now = lessonState(l.id).checks.filter((k) => k !== i);
        save(l, { checks: input.checked ? [...now, i] : now });
        draw(false, i);
      });
      return h('li', {}, h('label', {}, input, h('span', {}, x)));
    }));
    const section = (no, key, ok, ...nodes) => h('section', { 'data-part': key.slice(4) }, h('h3', {}, `${no}. ${t(key)}`, ' ', ok === null ? h('span', { class: 'wip' }, t('common.wip')) : mark(ok)), ...nodes);
    const read = () => { audio.click(); save(l, { read: true }); draw(false); };
    return [
      h('div', { class: 'row' }, button('crs.all', () => open(null), { class: 'basic-back' })),
      h('div', { class: 'basic-head' }, h('p', { class: 'hint' }, t('crs.nth', { n: n + 1, of: TOTAL })), h('h2', { tabindex: -1 }, text.title), h('p', {}, text.goal)),
      DRAFT ? h('p', { class: 'note' }, t('crs.draft')) : null,
      h('div', { class: 'basic-parts' },
        section(1, 'crs.read', s.read, h('ul', {}, ...text.points.map((x) => h('li', {}, x))),
          h('div', { class: 'row' }, l.steps ? button('crs.pictures', () => { audio.click(); study(l, l.steps, { read: true }); }, { 'data-do': 'steps' }) : null,
            s.read ? null : button('crs.readDone', read, { 'data-do': 'read' }))),
        section(2, 'crs.checks', p.checks, checks),
        section(3, 'crs.task', p.task,
          l.quiz ? h('p', {}, t(s.quiz ? 'crs.quizDone' : 'crs.quizAsk')) : null,
          l.quiz ? h('div', { class: 'row' }, button('crs.quiz', () => { audio.click(); study(l, l.quiz, { quiz: true }); }, { 'data-do': 'quiz' })) : null,
          h('p', {}, h('b', {}, taskText(l)), ` · ${t('crs.series', { n: Math.min(s.series, l.series), of: l.series })}`),
          l.ex === 'free' ? null : h('p', { class: 'hint' }, t(`ex.${l.ex}About`)),
          h('div', { class: 'row' }, button(p.task ? 'crs.again' : 'crs.start', () => { audio.click(); resume = n; start(lessonTask(l)); }, { class: p.task ? null : 'go', 'data-do': 'start' }))),
        section(4, 'crs.test', PASS.on ? !!s.done : null, h('p', {}, t(PASS.on ? 'crs.testOn' : 'crs.testOff')))),
      s.done ? h('p', { class: 'basic-done' }, t('crs.lessonDone')) : null,
      h('div', { class: 'row' }, n > 0 ? button('crs.prev', () => open(n - 1)) : null, n < TOTAL - 1 ? button('crs.nextLesson', () => open(n + 1), { class: s.done ? 'go' : null }) : null)
    ];
  };

  const draw = (top, focus = null) => {
    box.replaceChildren(...(at === null ? list() : lessonPage(at)).filter(Boolean));
    if (focus !== null) box.querySelectorAll('.basic-checks input')[focus]?.focus();
    if (top) { window.scrollTo(0, 0); box.querySelector('.basic-head h2')?.focus({ preventScroll: true }); }
  };
  draw(false);
  return [box];
}
