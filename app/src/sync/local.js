// Šīs ierīces dati ↔ sinhronizējamais dokuments (data/model.js). Vārdi, kameras un kalibrācija te nenonāk.
import { FORMAT, VERSION, cleanDocument, syncable } from '../data/model.js';
import { loadPrivacy, loadProfile, saveProfile } from '../data/profile.js';
import { deletedResults, listResults, mergeResults } from '../results.js';
import { courseLessons, mergeCourse } from '../course/progress.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Iestatījumiem savu maiņas laiku nav: to atzīmē, kad vērtības atšķiras no pēdējā reizē sinhronizētajām.
// Ierīce, kas vēl nav sinhronizēta, dod laiku 0, lai neuzvar kontā jau esošos.
function settingsOf(hooks, state) {
  const values = hooks?.get();
  if (!values || !Object.keys(values).length) return null;
  const last = state.settings;
  return { values, updatedAt: !last ? 0 : same(last.values, values) ? last.updatedAt : Date.now() };
}

export function localDocument(hooks, state = {}) {
  const profile = loadProfile();
  return cleanDocument({
    format: FORMAT,
    version: VERSION,
    profile: profile.updatedAt ? profile : null,
    settings: settingsOf(hooks, state),
    // Dalībnieka vārdu un grupu individuālai sērijai nevajag.
    results: listResults().filter(syncable).map(({ name, groupName, unsaved, ...r }) => r),
    deleted: deletedResults(),
    course: courseLessons()
  });
}

export function applyDocument(doc, hooks, remember) {
  if (doc.profile && doc.profile.updatedAt > loadProfile().updatedAt) saveProfile(doc.profile.name, doc.profile.updatedAt);
  // Izslēgta rezultātu glabāšana: no citām ierīcēm rezultātus neraksta, bet dzēšanu izpilda.
  const keep = loadPrivacy().keepResults;
  mergeResults(keep ? doc.results : [], doc.deleted);
  if (keep) mergeCourse(doc.course);
  if (doc.settings) {
    hooks?.set(doc.settings.values);
    remember({ settings: { values: hooks?.get() || doc.settings.values, updatedAt: doc.settings.updatedAt } });
  }
}
