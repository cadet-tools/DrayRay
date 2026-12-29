// Ceļveža progress šajā pārlūkā. Glabā tikai izietos soļus.
const KEY = 'dryray.celvedis';

let memory = null; // ja pārlūks neļauj saglabāt, progress paliek līdz lapas aizvēršanai

function read() {
  if (memory) return memory;
  try {
    const done = JSON.parse(localStorage.getItem(KEY) || 'null')?.done;
    return Array.isArray(done) ? done.filter((x) => typeof x === 'string') : [];
  } catch (_) { return []; }
}

export const doneSteps = (steps) => { const done = read(); return steps.filter((s) => done.includes(s.id)).length; };
export const firstOpen = (steps) => { const done = read(); return Math.max(0, steps.findIndex((s) => !done.includes(s.id))); };

export function markDone(id) {
  const done = [...new Set([...read(), id])];
  try { localStorage.setItem(KEY, JSON.stringify({ done })); memory = null; } catch (_) { memory = done; }
}
