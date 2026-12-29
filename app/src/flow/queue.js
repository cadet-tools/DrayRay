// Pozīciju rinda (docs/uzdevumi/03_nodarbibas_gaita.md): dalībnieki nejaušā secībā; atbrīvotā pozīcijā aicina nākamo.
// Glabā tikai šis pārlūks. Soļi pozīcijā: called (ej uz pozīciju) → waiting (gaida atļauju) → ready (šauj) → leave (atstāj).
const KEY = 'dryray_queue_v1';
export const MAX_SERIES = 10;
const STAGES = ['called', 'waiting', 'ready', 'leave'];

export function loadQueue() {
  try {
    const q = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (q) { q.moved ||= {}; q.more ||= {}; }
    return q && q.size >= 1 && q.size <= 4 && Array.isArray(q.queue) && Array.isArray(q.lanes) && q.lanes.every((l) => !l || STAGES.includes(l.stage)) ? q : null;
  } catch (_) { return null; }
}
const save = (q) => { try { if (q) localStorage.setItem(KEY, JSON.stringify(q)); else localStorage.removeItem(KEY); } catch (_) { /* krātuve pilna */ } };
export const clearQueue = () => save(null);

// Vadītājs dalībniekam var atļaut vēl sērijas pozīcijā (lane.of) un vēl piegājienus (q.more[id]).
const passesOf = (q, id) => q.passes + (q.more?.[id] || 0);
const seriesOf = (q, lane) => lane.of || q.series;
const random = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
// noPhone: dalībniekam bez telefona nav, kas nospiež „Esmu pozīcijā”.
function fill(q, noPhone) {
  q.lanes = q.lanes.map((lane) => {
    if (lane || !q.queue.length) return lane;
    const id = q.queue.shift();
    delete q.moved[id];
    return { id, stage: noPhone(id) ? 'ready' : 'called', series: 0 };
  });
  return q;
}
function change(fn, noPhone) {
  const q = loadQueue();
  if (!q) return;
  fn(q);
  save(fill(q, noPhone));
}

// stay: visus piegājienus šauj uzreiz, neatstājot pozīciju.
export function startQueue(ids, size, { series, passes, stay }, noPhone) {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) { const j = random(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  save(fill({ size, series: stay ? series * passes : series, passes: stay ? 1 : passes, queue: order, lanes: Array(size).fill(null), done: {}, moved: {} }, noPhone));
}

// Vēlāk pieņemtie nostājas rindas galā.
export const addToQueue = (ids, noPhone) => change((q) => {
  const known = new Set([...q.queue, ...q.lanes.filter(Boolean).map((l) => l.id)]);
  q.queue.push(...ids.filter((id) => !known.has(id) && !(q.done[id] >= passesOf(q, id))));
}, noPhone);

const laneOf = (q, id) => q.lanes.findIndex((l) => l?.id === id);
const move = (id, from, to, noPhone) => change((q) => { const l = q.lanes[laneOf(q, id)]; if (l && from.includes(l.stage)) l.stage = to; }, noPhone);

// Vadītājs maina sērijas vai piegājienus, kad rinda jau izveidota: secība un jau izdarītais saglabājas.
export const retune = ({ series, passes, stay }, ids, noPhone) => change((q) => {
  q.series = stay ? series * passes : series;
  q.passes = stay ? 1 : passes;
  // Pozīcijā, kur prasītās sērijas jau izšautas, dalībnieks pozīciju atstāj; ja pievienotas, turpina.
  for (const l of q.lanes) {
    if (!l) continue;
    if (l.stage === 'ready' && l.series >= seriesOf(q, l)) l.stage = 'leave';
    else if (l.stage === 'leave' && l.series < seriesOf(q, l)) l.stage = 'ready';
  }
  // Pievienoti piegājieni: kas jau bija beidzis, nostājas rindā no jauna.
  const busy = new Set([...q.queue, ...q.lanes.filter(Boolean).map((l) => l.id)]);
  q.queue.push(...ids.filter((id) => !busy.has(id) && q.done[id] > 0 && q.done[id] < passesOf(q, id)));
  q.queue = q.queue.filter((id) => !(q.done[id] >= passesOf(q, id)));
}, noPhone);

export const inPosition = (id, needsApproval, noPhone) => move(id, ['called'], needsApproval ? 'waiting' : 'ready', noPhone);
export const allowPosition = (id, noPhone) => move(id, ['called', 'waiting'], 'ready', noPhone);
export const refusePosition = (id, noPhone) => move(id, ['waiting'], 'called', noPhone);

export const seriesDone = (id, noPhone) => change((q) => {
  const l = q.lanes[laneOf(q, id)];
  if (l?.stage !== 'ready') return;
  l.series += 1;
  if (l.series >= seriesOf(q, l)) l.stage = 'leave';
}, noPhone);

// „Turpināt”: dalībnieks paliek pozīcijā vēl uz n sērijām; vēl piegājienus šauj, atkal stājoties rindā.
export const extendPosition = (id, { series = 0, passes = 0 }, noPhone) => change((q) => {
  const l = q.lanes[laneOf(q, id)];
  if (!l || !['ready', 'leave'].includes(l.stage)) return;
  if (passes) (q.more ||= {})[id] = (q.more[id] || 0) + passes;
  if (series) { l.of = Math.max(l.series, l.stage === 'ready' ? seriesOf(q, l) : l.series) + series; l.stage = 'ready'; }
}, noPhone);

// Pozīcija atbrīvota pēc piegājiena: ja piegājieni vēl ir, dalībnieks nostājas rindas galā.
export const leavePosition = (id, noPhone) => change((q) => {
  const i = laneOf(q, id);
  if (i < 0) return;
  q.lanes[i] = null;
  q.done[id] = (q.done[id] || 0) + 1;
  if (q.done[id] < passesOf(q, id)) q.queue.push(id);
}, noPhone);

// Neatnāca: pārceļ uz rindas galu.
export const skipPosition = (id, noPhone) => change((q) => {
  const i = laneOf(q, id);
  if (i < 0) return;
  q.lanes[i] = null;
  q.queue.push(id);
  q.moved[id] = true;
}, noPhone);

// Vadītājs maina secību: by = -1 (augstāk) vai 1 (zemāk).
export const reorder = (id, by, noPhone) => change((q) => {
  const i = q.queue.indexOf(id), j = i + by;
  if (i >= 0 && j >= 0 && j < q.queue.length) [q.queue[i], q.queue[j]] = [q.queue[j], q.queue[i]];
}, noPhone);

export const removeFromQueue = (id, noPhone) => change((q) => {
  q.queue = q.queue.filter((x) => x !== id);
  const i = laneOf(q, id);
  if (i >= 0) q.lanes[i] = null;
}, noPhone);

// Vadītājs noņem: tālāk nepiedalās. Telefons redz to pašu, ko visu izpildījis, un var lūgt piedalīties vēlreiz.
const DROPPED = 999; // paliek izpildījis arī tad, ja piegājienu skaitu vēlāk palielina
export const dropFromQueue = (id, noPhone) => change((q) => {
  q.queue = q.queue.filter((x) => x !== id);
  const i = laneOf(q, id);
  if (i >= 0) q.lanes[i] = null;
  q.done[id] = DROPPED;
}, noPhone);

// Piedalās vēlreiz: visu izpildījušais nostājas rindas galā.
export const rejoinQueue = (id, noPhone) => change((q) => {
  if (!(q.done[id] >= passesOf(q, id)) || laneOf(q, id) >= 0 || q.queue.includes(id)) return;
  q.done[id] = 0;
  delete q.more?.[id];
  q.queue.push(id);
}, noPhone);

// Kur dalībnieks ir: pozīcijā, rindā vai visu izpildījis.
export function placeOf(id) {
  const q = loadQueue();
  if (!q) return null;
  const base = { moved: !!q.moved[id], positions: q.size, of: q.series, passes: passesOf(q, id), pass: (q.done[id] || 0) + 1 };
  const i = laneOf(q, id);
  if (i >= 0) return { ...base, kind: 'lane', position: i + 1, stage: q.lanes[i].stage, series: q.lanes[i].series, of: seriesOf(q, q.lanes[i]), ahead: 0 };
  const ahead = q.queue.indexOf(id);
  if (ahead >= 0) return { ...base, kind: 'queue', position: 0, series: 0, ahead };
  return q.done[id] >= passesOf(q, id) ? { ...base, kind: 'complete', position: 0, series: 0, ahead: 0, pass: passesOf(q, id) } : null;
}

// Vadītājs brīvā pozīcijā ieliek dalībnieku ar roku: viņš uzreiz ir pozīcijā.
export function placeManual(id, i, size, { series, passes, stay }, noPhone) {
  if (!loadQueue()) save({ size, series: stay ? series * passes : series, passes: stay ? 1 : passes, queue: [], lanes: Array(size).fill(null), done: {}, moved: {} });
  change((q) => {
    while (q.lanes.length <= i) q.lanes.push(null);
    q.size = q.lanes.length;
    if (!q.lanes[i]) q.lanes[i] = { id, stage: 'ready', series: 0 };
    else q.queue.unshift(id);
  }, noPhone);
}
