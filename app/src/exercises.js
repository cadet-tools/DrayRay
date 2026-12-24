// Vingrinājumi kā dati. Jaunu veidu (ātrums, signāls, dueļi) pievieno šeit, kad tas strādā (posms 05).
// shots: šāvienu skaits sērijā; null = lietotāja ievadīts (1–100); Infinity = bez ierobežojuma.
// wip: vēl nav izveidots, rāda ar žetonu „Izstrādē” un nevar sākt. group: filtrs sarakstā.
// Attāluma izvēle (metros): tikai pieraksta pie rezultāta, punktus nemaina.
export const DISTANCES = [3, 5, 7, 10, 15, 25];

export const EXERCISES = [
  { id: 'p5', shots: 5, group: 'precision', icon: 'target', scored: true },
  { id: 'p10', shots: 10, group: 'precision', icon: 'target', scored: true },
  { id: 'p3', shots: 3, group: 'precision', icon: 'target', scored: true },
  { id: 'custom', shots: null, group: 'precision', icon: 'target', scored: true },
  { id: 'free', shots: Infinity, group: '', icon: 'aim', scored: false },
  { id: 'grouping', wip: true, group: 'precision', icon: 'dots' },
  { id: 'exam', wip: true, group: 'precision', icon: 'check' },
  { id: 'signal', wip: true, group: 'speed', icon: 'sound' },
  { id: 'timed', wip: true, group: 'speed', icon: 'clock' },
  { id: 'duel', wip: true, group: 'duo', icon: 'duel' }
];

export const exercise = (id) => EXERCISES.find((e) => e.id === id && !e.wip) || EXERCISES[0];

// Sērijas garums; „savs skaits” ņem lietotāja ievadīto.
export const shotsFor = (ex, custom) => (ex.shots === null ? custom : ex.shots);

// Vingrinājums, kas atbilst šāvienu skaitam (piemēram, pēc maiņas treniņa iestatījumos).
export const byShots = (n) => EXERCISES.find((e) => e.shots === n && !e.wip)?.id || 'custom';
