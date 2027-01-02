// Aprobācijas datu glabāšana ierīcē un sūtīšana serverim. Serveris (control/aprobacija.mjs) ir vienīgais patiesības avots,
// to pašu lasa DRYRAY CONTROL. Ierīcē ir kopija un rinda ar vēl nenosūtīto; GitHub atslēgas pārlūkā nav.
const API = './aprobacija/', DB = 'dryray-aprobacija';
let db;
const open = () => db ??= new Promise((ok, no) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('outbox', { keyPath: 'n', autoIncrement: true }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function tx(store, mode, work) {
  const base = await open();
  return new Promise((ok, no) => { const x = base.transaction(store, mode), r = work(x.objectStore(store)); x.oncomplete = () => ok(r && r.result); x.onerror = x.onabort = () => no(x.error); });
}
export const get = (k) => tx('kv', 'readonly', (s) => s.get(k));
export const set = (k, v) => tx('kv', 'readwrite', (s) => { s.put(v, k); });
export const uid = () => [...crypto.getRandomValues(new Uint8Array(9))].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 16);

export const state = { docs: {}, bugs: {}, archive: null, queue: [], owner: null, ready: true, status: 'ok', at: '' };
let changed = () => {};
export const onChange = (f) => { changed = f; };
// Ja ierīces krātuve ir pilna vai liegta, ieraksts paliek atmiņā un to sūta tāpat.
const mem = [];
const queue = async () => { state.queue = [...await tx('outbox', 'readonly', (s) => s.getAll()).catch(() => []), ...mem]; };

async function call(path, body) {
  const r = await fetch(API + path, { cache: 'no-store', signal: AbortSignal.timeout(body?.images || body?.check?.images?.length || body?.bug?.images?.length ? 90000 : 25000), ...(body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) });
  const data = r.status === 204 ? {} : await r.json().catch(() => null);
  if (!r.ok || !data) throw Object.assign(new Error('api'), { status: r.ok ? 502 : r.status, data: data || {} });
  return data;
}
export async function load() {
  const kept = await get('data').catch(() => null);
  if (kept) Object.assign(state, kept);
  await queue().catch(() => {});
}
const keep = () => set('data', { docs: state.docs, bugs: state.bugs, archive: state.archive, at: state.at }).catch(() => {});
let signs = 0;
export async function who() {
  // Ja pa to laiku pieslēdzās, novēlota atbilde „nav pieslēdzies” to neatceļ.
  const at = signs;
  try { const r = await call('es'); if (at !== signs) return state.owner; state.owner = r.owner; state.ready = r.ready; } catch { if (state.owner === null) state.owner = undefined; }
  return state.owner;
}
export async function login(phrase) {
  try { await call('ieeja', { phrase }); } catch (e) { return { 403: 'in.wrong', 429: 'in.wait', 503: 'in.none' }[e.status] || 'in.net'; }
  signs++; state.owner = true;
  return '';
}
export async function logout() { try { await call('iziet', {}); } catch { return false; } state.owner = false; return true; }
export async function pull() {
  if (!state.owner) return false;
  try {
    const r = await call('viss');
    Object.assign(state, { docs: r.docs, bugs: r.bugs, archive: r.archive || null, at: new Date().toISOString() });
    await keep(); changed();
    return true;
  } catch (e) { if (e.status === 403) state.owner = false; return false; }
}

// Ierakstu vispirms droši noliek rindā (ierīcē) un tikai tad sūta. `op` ļauj serverim atpazīt atkārtotu sūtījumu.
export async function add(kind, body) {
  const q = { kind, body, at: new Date().toISOString() };
  state.status = 'now'; changed();
  try { await tx('outbox', 'readwrite', (s) => { s.add(q); }); } catch { mem.push({ ...q, n: -1 - mem.length - Date.now() }); }
  await queue(); changed(); await send();
}
// Logu aizverot, uz atbildi vairs negaida; ja neizdodas, trūkst tikai atzīmes, ka sesija pabeigta.
export const last = (body) => { try { fetch(`${API}dati`, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {}); } catch { /* aizveras */ } };
// Rezultāts, ko redz uzreiz: serverī saglabātais un virsū vēl nenosūtītais.
export function view() {
  if (!state.queue.length) return { docs: state.docs, bugs: state.bugs, archive: state.archive };
  const docs = structuredClone(state.docs), bugs = structuredClone(state.bugs);
  for (const q of state.queue) {
    if (q.kind === 'check') {
      const { ver, check } = q.body, doc = docs[ver] ??= { ver, checks: {} }, { history = [], ...old } = doc.checks[check.id] || {};
      doc.checks[check.id] = { result: check.result, comment: check.comment, images: old.images || [], local: check.images || [], at: q.at, waiting: true, history: old.at ? [...history, old] : history };
    } else if (q.kind === 'bug') bugs[`~${q.n}`] = { ...q.body.bug, id: '…', images: [], st: 'open', at: q.at, waiting: true };
    else if (q.kind === 'bugState' && bugs[q.body.id]) bugs[q.body.id].st = q.body.st;
    if (q.body.tech) { const doc = docs[q.body.ver] ??= { ver: q.body.ver, checks: {} }; for (const x of q.body.tech) (doc.tech ??= {})[x.id] = { ...x, at: q.at }; }
  }
  return { docs, bugs, archive: state.archive };
}

let busy = false, again = 0, timer;
const drop = async (n) => { const i = mem.findIndex((q) => q.n === n); if (i >= 0) mem.splice(i, 1); else await tx('outbox', 'readwrite', (s) => { s.delete(n); }); };
const put = async (q) => { if (q.n > 0) await tx('outbox', 'readwrite', (s) => { s.put(q); }); };
async function one(q) {
  const { ver } = q.body;
  if (q.kind === 'check') {
    // „@”: šī paša punkta iepriekšējais ieraksts vēl bija rindā, tāpēc bāze ir tas, ko serveris tikko apstiprināja.
    const check = { ...q.body.check };
    if (check.base === '@') check.base = state.docs[ver]?.checks?.[check.id]?.at || '';
    state.docs[ver] = await call('dati', { ...q.body, check });
  } else if (q.kind === 'session') state.docs[ver] = await call('dati', q.body);
  else state.bugs = (await call('defekti', q.body)).bugs;
}
export async function send() {
  clearTimeout(timer);
  if (busy) return;
  busy = true;
  const work = async () => {
    await queue();
    for (const q of [...state.queue]) {
      if (q.conflict || q.bad) continue;
      if (state.owner === false) { state.status = 'login'; return; }
      state.status = 'now'; changed();
      try { await one(q); await drop(q.n); again = 0; } catch (e) {
        if (e.status === 409 && e.data.current) {
          if (q.kind === 'bugState') { await drop(q.n); await pull(); continue; }
          q.conflict = e.data.current; await put(q); continue;
        }
        if (e.status === 403 && e.data.error === 'owner') { state.owner = false; state.status = 'login'; return; }
        if ([400, 404, 413].includes(e.status)) { q.bad = e.status; await put(q); continue; }
        // Nav tīkla vai serveris uz brīdi nav pieejams: ieraksts paliek un mēģina vēlreiz.
        state.status = 'wait'; again = Math.min(again + 1, 6);
        timer = setTimeout(send, 2500 * 2 ** again);
        return;
      }
      await keep(); await queue();
    }
    await queue();
    state.status = state.queue.some((q) => q.conflict) ? 'conflict' : state.queue.some((q) => q.bad) ? 'error' : state.queue.length ? 'wait' : 'ok';
  };
  // Divās cilnēs vienlaikus sūta tikai viena.
  try { await (navigator.locks ? navigator.locks.request(DB, work) : work()); } catch { state.status = 'error'; } finally { busy = false; await queue().catch(() => {}); changed(); }
  if (state.status === 'ok' && state.queue.length) send();
}
// Pirms loga aizvēršanas: gaida, līdz viss nosūtīts, bet ne ilgāk par norādīto laiku.
export async function settle(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end && (busy || state.queue.length) && ['ok', 'now'].includes(state.status)) await new Promise((r) => setTimeout(r, 60));
}
export async function resolve(n, mine) {
  const q = state.queue.find((x) => x.n === n);
  if (!q) return;
  if (mine) { state.docs[q.body.ver].checks[q.body.check.id] = q.conflict; q.body.check.base = q.conflict.at; q.body.check.op = uid(); delete q.conflict; await put(q); }
  else { (state.docs[q.body.ver] ??= { ver: q.body.ver, checks: {} }).checks[q.body.check.id] = q.conflict; await drop(n); await keep(); }
  await queue(); changed(); send();
}
export async function retry() { for (const q of state.queue) if (q.bad) { delete q.bad; await put(q); } again = 0; await who(); send(); }
export const baseOf = (ver, id) => state.queue.some((q) => q.kind === 'check' && q.body.ver === ver && q.body.check.id === id) ? '@' : state.docs[ver]?.checks?.[id]?.at || '';
addEventListener('online', () => { again = 0; send(); });
