// Pamatkursa nodarbības kā dati (posms 08). Teksti: content/lessons.js; ekrāns: course/basic.js.
// steps, quiz: apmācības soļu grupa (course.js STEP_SETS). ex: vingrinājums; shots: cits šāvienu skaits; series: cik sēriju.
export const LESSONS = [
  { id: 'safety', steps: 'law', quiz: 'quiz', ex: 'free', shots: 3, series: 1 },
  { id: 'stance', steps: 'stance', ex: 'p5', series: 1 },
  { id: 'grip', ex: 'p5', series: 1 },
  { id: 'aim', steps: 'aim', ex: 'grouping', series: 1 },
  { id: 'breath', steps: 'breath', ex: 'grouping', series: 1 },
  { id: 'trigger', steps: 'trigger', ex: 'p5', series: 2 },
  { id: 'series', steps: 'errors', ex: 'timed', series: 1 },
  { id: 'test', ex: 'p10', series: 1 }
];

// Ieskaites sliekšņi pa nodarbībām: vingrinājuma vērtība (punkti: vismaz, izkliede mm: ne vairāk).
// Ieslēdz tikai pēc 11. posma fiziskajām pārbaudēm; skaitļus nosaka īpašnieks, tāpēc te to vēl nav.
export const PASS = { on: false, marks: {} };

export function passes(id, measure, value, pass = PASS) {
  const mark = pass.marks[id];
  if (!pass.on || mark === undefined) return true;
  return value !== null && (measure === 'points' ? value >= mark : value <= mark);
}
