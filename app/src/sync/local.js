// Šīs ierīces dati ↔ sinhronizējamais dokuments (data/model.js). Kameras un kalibrācija te nenonāk.
import { FORMAT, VERSION, cleanDocument, syncable } from '../data/model.js';
import { loadPrivacy, loadProfile, saveProfile } from '../data/profile.js';
import { deletedResults, listResults, mergeResults } from '../results.js';
import { courseLessons, mergeCourse } from '../course/progress.js';
import { loadPeople, savePeople } from '../data/people.js';
import { listGroups, writeGroups } from '../flow/groups.js';
import { currentLesson } from '../flow/lesson.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Iestatījumiem savu maiņas laiku nav: to atzīmē, kad vērtības atšķiras no pēdējā reizē sinhronizētajām.
// Ierīce, kas vēl nav sinhronizēta, dod laiku 0, lai neuzvar kontā jau esošos.
function settingsOf(hooks, state) {
  const values = hooks?.get();
  if (!values || !Object.keys(values).length) return null;
  const last = state.settings;
  return { values, updatedAt: !last ? 0 : same(last.values, values) ? last.updatedAt : Date.now() };
}

// Grupām un dalībniekiem savu maiņas laiku un dzēšanas atzīmju nav. Tāpēc atceras, kāds katrs ieraksts bija pēdējā
// reizē: mainīts saņem jaunu laiku, pazudis kļūst par dzēšanas atzīmi. Ja krātuve nav nolasāma, neko neuzskata par dzēstu.
const stored = (key) => {
  try { JSON.parse(localStorage.getItem(key)); return localStorage.getItem(key) !== null; } catch (_) { return false; }
};
const signature = (record) => {
  let h = 2166136261;
  for (const c of JSON.stringify(record)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const sources = {
  groups: { key: 'name', store: 'dryray_groups_v1', list: () => listGroups().map(({ name, members }) => ({ name, members })) },
  people: { key: 'id', store: 'dryray_people_v1', list: () => loadPeople().list.map(({ id, name, surname, values, time }) => ({ id, name, surname, values, time })) }
};

function track(kind, state) {
  const { key, store, list } = sources[kind];
  const base = { ...state.base?.[kind] };
  const live = stored(store) ? list() : null;
  const now = Date.now();
  const out = (live || []).map((record) => {
    const id = record[key], sig = signature(record), last = base[id];
    // Pirmajā reizē laiks ir 0: kontā jau esošais ir svarīgāks par šīs ierīces veco.
    const at = !last ? (state.ready ? now : 0) : last.gone || last.sig !== sig ? now : last.at;
    base[id] = { sig, at };
    return { ...record, at };
  });
  const present = new Set(out.map((r) => r[key]));
  for (const [id, last] of Object.entries(base)) {
    if (present.has(id)) continue;
    if (!last.gone) {
      if (!live) continue;
      base[id] = { at: now, gone: true };
    }
    out.push({ [key]: id, at: base[id].at, gone: true });
  }
  return { out, base };
}

// Saņemtās grupas un dalībniekus ieraksta ierīcē un atceras kā pēdējo zināmo stāvokli.
function applyRecords(doc, state, remember) {
  const base = { ...state.base };
  const plain = ({ at, gone, ...record }) => record;
  // Notiekošas nodarbības sarakstu no citas ierīces nemaina.
  for (const kind of currentLesson() ? ['groups'] : ['groups', 'people']) {
    const { key } = sources[kind];
    const known = { ...base[kind] };
    const data = kind === 'people' ? loadPeople() : null;
    const byKey = new Map((data ? data.list : listGroups()).map((r) => [r[key], r]));
    let changed = false;
    for (const entry of doc[kind]) {
      const id = entry[key], old = byKey.get(id);
      if (entry.gone) {
        if (old) { byKey.delete(id); changed = true; }
        known[id] = { at: entry.at, gone: true };
        continue;
      }
      const record = plain(entry);
      const shown = old && (kind === 'people' ? plain({ id: old.id, name: old.name, surname: old.surname, values: old.values, time: old.time }) : { name: old.name, members: old.members });
      if (!old || signature(shown) !== signature(record)) {
        // No citas ierīces pievienots dalībnieks ir sarakstā kā no iepriekšējās nodarbības.
        byKey.set(id, kind === 'people' ? { ...(old || { past: true }), ...record } : record);
        changed = true;
      }
      known[id] = { sig: signature(record), at: entry.at };
    }
    base[kind] = known;
    if (!changed) continue;
    if (data) savePeople({ ...data, list: [...byKey.values()] });
    else writeGroups([...byKey.values()]);
  }
  remember({ base });
}

// remember saglabā sinhronizācijas stāvokli; tas vajadzīgs, lai atcerētos dzēsto.
export function localDocument(hooks, state = {}, remember = () => {}) {
  const groups = track('groups', state), people = track('people', state);
  remember({ base: { groups: groups.base, people: people.base } });
  const profile = loadProfile();
  return cleanDocument({
    format: FORMAT,
    version: VERSION,
    profile: profile.updatedAt ? profile : null,
    settings: settingsOf(hooks, state),
    // Dalībnieka vārdu un grupu individuālai sērijai nevajag.
    results: listResults().filter(syncable).map(({ unsaved, ...r }) => { if (!r.group) { delete r.name; delete r.groupName; } return r; }),
    deleted: deletedResults(),
    course: courseLessons(),
    groups: groups.out,
    people: people.out
  });
}

export function applyDocument(doc, hooks, remember, state = {}) {
  if (doc.profile && doc.profile.updatedAt > loadProfile().updatedAt) saveProfile(doc.profile.name, doc.profile.updatedAt);
  // Izslēgta rezultātu glabāšana: no citām ierīcēm rezultātus neraksta, bet dzēšanu izpilda.
  const keep = loadPrivacy().keepResults;
  mergeResults(keep ? doc.results : [], doc.deleted);
  if (keep) mergeCourse(doc.course);
  applyRecords(doc, state, remember);
  if (doc.settings) {
    hooks?.set(doc.settings.values);
    remember({ settings: { values: hooks?.get() || doc.settings.values, updatedAt: doc.settings.updatedAt } });
  }
}
