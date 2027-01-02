// Studio bibliotēku (scenāriji, iestatījumu profili) kopīgā glabāšana pārlūkā: dzēšanas atzīmes un divu ierīču apvienošana.
// Krātuvē: { format, version, [field]: [ieraksti], deleted: [{ id, time }] }. Ierakstam vienmēr ir id, rev un updated.
// Sinhronizācija (posms 04, Google Drive) lieto tikai snapshot() un absorb(); tīkla šeit nav.
import { DELETED_MAX } from '../data/model.js';

const marks = (v) => (Array.isArray(v) ? v : []).filter((x) => x && typeof x.id === 'string' && x.id && Number.isFinite(x.time)).map((x) => ({ id: x.id, time: x.time }));
const stampOf = (x) => Date.parse(x.updated) || 0;

// Kurš no diviem viena ieraksta variantiem paliek: vēlāk labotais. Ja otrs bija citāds un ar to pašu vai lielāku versiju,
// palicējam dod nākamo, lai rezultātos viena versija nenozīmē divus saturus.
function newer(a, b, same) {
  const order = stampOf(a) - stampOf(b) || a.rev - b.rev || (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
  const [win, lose] = order >= 0 ? [a, b] : [b, a];
  return same(a, b) ? { ...win, rev: Math.max(a.rev, b.rev) } : lose.rev >= win.rev ? { ...win, rev: lose.rev + 1 } : win;
}

// Rezultāts nav atkarīgs no secības. Dzēstais neatgriežas; atgriežas tikai, ja tas labots pēc dzēšanas.
export function mergeLibrary(one, two, same) {
  const gone = new Map();
  for (const x of [...one.deleted, ...two.deleted]) gone.set(x.id, Math.max(x.time, gone.get(x.id) || 0));
  const kept = new Map();
  for (const x of [...one.items, ...two.items]) kept.set(x.id, kept.has(x.id) ? newer(kept.get(x.id), x, same) : x);
  for (const [id, x] of kept) if (gone.has(id)) { if (stampOf(x) > gone.get(id)) gone.delete(id); else kept.delete(id); }
  return {
    items: [...kept.values()].sort((a, b) => a.created.localeCompare(b.created) || a.id.localeCompare(b.id)),
    deleted: [...gone].map(([id, time]) => ({ id, time })).sort((a, b) => a.time - b.time || a.id.localeCompare(b.id)).slice(-DELETED_MAX)
  };
}

export function collection({ key, format, version, field, clean, same, max }) {
  const parse = (data) => ({ items: data[field].map(clean), deleted: marks(data.deleted) });
  const load = () => {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (_) { /* privātais režīms */ }
    if (!raw) return { items: [], deleted: [] };
    try {
      const data = JSON.parse(raw);
      if (data.format !== format || !Array.isArray(data[field])) throw new Error('foreign');
      return parse(data);
    } catch (_) {
      // Bojātu ierakstu pirms pārrakstīšanas noliek malā.
      try { localStorage.setItem(`${key}_bojats`, raw); } catch (__) { /* krātuve pilna */ }
      return { items: [], deleted: [] };
    }
  };
  const wrap = ({ items, deleted }) => ({ format, version, [field]: items, deleted });
  const write = (data) => {
    try { localStorage.setItem(key, JSON.stringify(wrap(data))); return true; } catch (_) { return false; }
  };
  return {
    list: () => load().items,
    get: (id) => load().items.find((x) => x.id === id) || null,
    // Kopā ar dzēšanas atzīmēm, lai imports varētu pievienot vairākus vienā reizē.
    load, write,
    // Saglabā jaunu vai esošu; saturam mainoties, pieaug rev. Atgriež saglabāto vai null.
    put(item) {
      const data = load(), all = data.items;
      const i = all.findIndex((x) => x.id === item.id);
      const next = clean(item);
      if (i < 0 && all.length >= max) return null;
      if (i >= 0) {
        if (same(all[i], next)) return all[i];
        Object.assign(next, { rev: all[i].rev + 1, created: all[i].created, updated: new Date().toISOString() });
        all[i] = next;
      } else {
        // Izdzēstu saglabā no jauna apzināti: atzīmi noņem, un jaunākais datums to sargā no dzēšanas citā ierīcē.
        if (data.deleted.some((x) => x.id === next.id)) { data.deleted = data.deleted.filter((x) => x.id !== next.id); next.updated = new Date().toISOString(); }
        all.push(next);
      }
      return write(data) ? next : null;
    },
    remove(id) {
      const data = load();
      if (!data.items.some((x) => x.id === id)) return true;
      return write({ items: data.items.filter((x) => x.id !== id), deleted: [...data.deleted, { id, time: Date.now() }].slice(-DELETED_MAX) });
    },
    // Sinhronizācijai: viss šīs ierīces saturs un otras ierīces satura pieņemšana. absorb atgriež apvienoto vai null (neder vai nav vietas).
    snapshot: () => wrap(load()),
    absorb(other) {
      if (other?.format !== format || !(other.version <= version) || !Array.isArray(other[field])) return null;
      const out = mergeLibrary(load(), parse(other), same);
      return write(out) ? wrap(out) : null;
    }
  };
}
