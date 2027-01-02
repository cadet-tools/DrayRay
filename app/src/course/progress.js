// Pamatkursa progress šajā pārlūkā: kas izlasīts, atzīmēts un izšauts. Rezultātus glabā vēsture (results.js), ne šis.
import { loadPrivacy } from '../data/profile.js';
import { mergeLessons } from '../data/model.js';
import { LESSONS } from './lessons.js';

const KEY = 'dryray_course_v1';
// Ja rezultātu glabāšana izslēgta vai krātuve nestrādā, progress ir tikai līdz lapas aizvēršanai.
let memory = null;

const clean = (x) => ({
  read: x?.read === true,
  quiz: x?.quiz === true,
  checks: Array.isArray(x?.checks) ? [...new Set(x.checks.filter((n) => Number.isInteger(n) && n >= 0 && n < 20))] : [],
  series: Number.isInteger(x?.series) && x.series > 0 ? x.series : 0,
  done: Number.isFinite(x?.done) && x.done > 0 ? x.done : 0
});

function load() {
  if (memory) return memory;
  try { return JSON.parse(localStorage.getItem(KEY) || 'null')?.lessons || {}; } catch (_) { return {}; }
}

export const lessonState = (id) => clean(load()[id]);

// parts: kas nodarbībā jāizdara. checks: paškontroles punktu skaits.
export const parts = (lesson, s, checks) => ({
  read: s.read,
  checks: s.checks.length >= checks,
  task: s.series >= lesson.series && (!lesson.quiz || s.quiz)
});

// Papildina nodarbības stāvokli; atdod to. Reiz pabeigta nodarbība paliek pabeigta.
export function update(lesson, patch, checks, now = Date.now()) {
  const next = clean({ ...lessonState(lesson.id), ...patch });
  if (!next.done && Object.values(parts(lesson, next, checks)).every(Boolean)) next.done = now;
  const lessons = { ...load(), [lesson.id]: next };
  memory = lessons;
  if (loadPrivacy().keepResults) {
    try { localStorage.setItem(KEY, JSON.stringify({ lessons })); memory = null; } catch (_) { /* paliek atmiņā */ }
  }
  globalThis.dispatchEvent?.(new Event('dryray:data')); // sync/sync.js
  return next;
}

export const courseLessons = () => load();
// Progress no citām ierīcēm; notikumu neizsauc.
export function mergeCourse(other) {
  const lessons = mergeLessons(load(), other);
  if (!Object.keys(lessons).length) return;
  try { localStorage.setItem(KEY, JSON.stringify({ lessons })); memory = null; } catch (_) { memory = lessons; }
}

export const doneCount = () => LESSONS.filter((l) => lessonState(l.id).done).length;
// Pirmā nepabeigtā nodarbība (no 0) vai -1, ja kurss iziets.
export const nextLesson = () => LESSONS.findIndex((l) => !lessonState(l.id).done);
export const started = () => LESSONS.some((l) => { const s = lessonState(l.id); return s.read || s.quiz || s.checks.length || s.series; });
