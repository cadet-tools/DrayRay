// Vingrinājumu saraksts. Precizitātes sērijas ir šeit; pārējo veidu un dueļu dati ir drills/catalog.js.
// shots: šāvienu skaits sērijā; null = lietotāja ievadīts (1–100); Infinity = bez ierobežojuma.
// drill: norisi vada drills/run.js. group: filtrs sarakstā.
// Attāluma izvēle (metros): tikai pieraksta pie rezultāta, punktus nemaina.
import { DRILLS } from './drills/catalog.js';
import { textTable } from './i18n.js';

const iconOf = (d) => (d.duel ? 'duel' : d.rule === 'grupesana' ? 'dots' : d.pass ? 'check' : d.rounds ? 'sound' : d.rule === 'atrums' || d.rule === 'jaukts' || d.id === 'timed' ? 'clock' : 'target');
// Nosaukumi un apraksti nāk no vingrinājuma datiem, lai tie nebūtu divās vietās.
for (const d of DRILLS) Object.assign(textTable(), { [`ex.${d.id}`]: [d.name.lv, d.name.en], [`ex.${d.id}About`]: [d.description.lv, d.description.en] });

export const DISTANCES = [3, 5, 7, 10, 15, 25];

export const EXERCISES = [
  { id: 'p5', shots: 5, group: 'precision', icon: 'target', scored: true },
  { id: 'p10', shots: 10, group: 'precision', icon: 'target', scored: true },
  { id: 'p3', shots: 3, group: 'precision', icon: 'target', scored: true },
  { id: 'custom', shots: null, group: 'precision', icon: 'target', scored: true },
  { id: 'free', shots: Infinity, group: '', icon: 'aim', scored: false },
  // Posma 05 vingrinājumi un dueļi: dati ir drills/catalog.js, šeit tikai kartīte sarakstam.
  ...DRILLS.map((d) => ({ id: d.id, shots: d.shots, group: d.group, icon: iconOf(d), scored: true, drill: true }))
];

// Studio saliktais jauktais vingrinājums (drills/mix.js): sarakstā tā nav, jo sastāvs ir scenārijā.
const MIX = { id: 'mix', shots: null, group: '', icon: 'target', scored: true, drill: true };

export const exercise = (id) => (id === MIX.id ? MIX : EXERCISES.find((e) => e.id === id) || EXERCISES[0]);

// Sērijas garums; „savs skaits” ņem lietotāja ievadīto.
export const shotsFor = (ex, custom) => (ex.shots === null ? custom : ex.shots);

// Vingrinājums, kas atbilst šāvienu skaitam (piemēram, pēc maiņas treniņa iestatījumos).
export const byShots = (n) => EXERCISES.find((e) => e.shots === n && !e.drill)?.id || 'custom';
