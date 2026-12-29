// „Ko gribi izdarīt?”: atrod scenārijus pēc brīva teksta. Viss notiek pārlūkā, tekstu nekur nesūta.
const STOP = new Set('un ar par no uz pie vai lai ka ko kas kur kad es man mans gribu vajag varu var ir būt kā the a an of to and or for in on at is i my you it want need can how do with'.split(' ').map(fold));
function fold(v) { return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
// Galotni nogriež, lai „mērķus” atrastu „mērķi”.
const stem = (w) => (w.length < 5 ? w : w.replace(/(ajiem|ajam|ajai|iem|ais|as|es|is|us|am|em|im|um|ai|ei|os|a|e|i|u|s|o|t)$/, ''));
const tokens = (text) => fold(text).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
const near = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

export function match(scenarios, text) {
  const asked = [...new Set(tokens(text))];
  const books = scenarios.map((x) => tokens([...x.title, ...x.goal, x.words, x.wordsEn].join(' ')));
  // Retāks vārds sver vairāk.
  const weight = asked.map((w) => Math.log((books.length + 1) / (books.filter((b) => b.some((v) => near(w, v))).length || books.length + 1)));
  return scenarios.map((x, i) => [x, asked.reduce((sum, w, n) => sum + (books[i].some((v) => near(w, v)) ? weight[n] : 0), 0)])
    .filter(([, score]) => score > 0.5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([x]) => x);
}
