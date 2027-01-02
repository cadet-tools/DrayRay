// Vai drīkst sākt jaunu treniņu vai nodarbību (10. posms). Aptur tikai jaunu sākšanu: iesāktu nekad, un savus datus
// var apskatīt un eksportēt vienmēr. Izmēģinājumu skaita serveris; tas ir izmantots, kad pabeigta pirmā sērija.
import { currentUser, onAuth } from '../account/auth.js';
import { toast } from '../ui.js';
import { enforced, hasCertificate, mayStart, onLicence, useTrialOnServer } from './licence.js';
import { gateNewSession } from './survey.js';

const PASS = 'dryray_pass_v1'; // atļautā nodarbība
const QUEUE = 'dryray_trials_v1'; // vēl nenosūtītie izmēģinājumi
const LESSON_MS = 12 * 3600e3;

const read = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (_) { return empty; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* krātuve pilna */ } };
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

let lesson = () => null; // app.js dod notiekošo nodarbību
let admitted = null; // { trial: eventId | null, at }

export const queuedTrials = (sub) => read(QUEUE, []).filter((x) => x.sub === sub).length;

// Testa vidē īpašnieks, kas ienācis aprobācijas režīmā (to pārbauda testa vides serveris), drīkst pārbaudīt programmu
// arī bez Google pieteikšanās. Pieteiktam kontam noteikumi ir parastie. Publiskajā vidē šādas adreses nav.
const approver = () => fetch('./aprobacija/es', { cache: 'no-store' }).then((r) => r.json()).then((r) => r.owner === true, () => false);

// Viss sākas ar pieteikšanos: bez tās sākuma ekrānā nav vides izvēles. Izņēmumi: derīga apliecība šajā pārlūkā
// un aprobācijas režīma īpašnieks. Kur licences kontroles nav, ekrāns ir kā agrāk.
let pass = false;
export const needSignIn = () => enforced() && !currentUser() && !pass;
export function watchEntry(changed) {
  let shown = needSignIn();
  const check = async () => {
    pass = enforced() && !currentUser() && (await hasCertificate() || await approver());
    if (needSignIn() !== shown) { shown = !shown; changed(); }
  };
  onAuth(check);
  onLicence(check);
  check();
}

// session: treniņa logs jau atvērts. Nodarbību par iesāktu uzskata tikai, ja tā ir atļauta pēdējās 12 stundās.
export async function admit(session = null) {
  const now = lesson();
  const pass = read(PASS, null);
  const running = !!session || (!!now && (!enforced() || (pass?.lesson === now.started && Date.now() - pass.at < LESSON_MS)));
  if (gateNewSession(running)) return false;
  if (!enforced() || running) return true;
  if (!currentUser() && await approver()) return true;
  const result = await mayStart({ queued: queuedTrials(currentUser()?.sub) });
  if (!result.canStart) {
    toast(`gate.${result.reason}`, 'warn');
    location.hash = result.reason === 'signIn' ? '#/pieteikties' : '#/konts';
    return false;
  }
  admitted = { trial: result.reason === 'trial' ? newId() : null, sub: currentUser()?.sub, at: Date.now() };
  if (now) write(PASS, { lesson: now.started, at: admitted.at, trial: admitted.trial, sub: admitted.sub });
  return true;
}

// Pabeigta sērija: ja sākts ar izmēģinājumu, to pieraksta. Visa nodarbība ir viens izmēģinājums.
function finished() {
  const now = lesson();
  const pass = now ? read(PASS, null) : null;
  const from = pass?.lesson === now?.started && pass ? pass : admitted;
  if (!from?.trial || !from.sub) return;
  const eventId = now ? `lesson-${now.started}` : from.trial;
  const queue = read(QUEUE, []);
  if (!queue.some((x) => x.sub === from.sub && x.eventId === eventId)) write(QUEUE, [...queue, { sub: from.sub, eventId }].slice(-20));
  flushTrials();
}

let sending = null;
export function flushTrials() {
  const sub = currentUser()?.sub;
  if (sending || !sub || !navigator.onLine) return sending;
  sending = (async () => {
    for (const item of read(QUEUE, []).filter((x) => x.sub === sub)) {
      try { await useTrialOnServer(item.eventId); } catch (error) { if (error.code !== 'request') break; }
      write(QUEUE, read(QUEUE, []).filter((x) => x.sub !== item.sub || x.eventId !== item.eventId));
    }
  })().finally(() => { sending = null; });
  return sending;
}

export function initGate(currentLesson) {
  lesson = currentLesson;
  // Jauna nodarbība pieder tikko dotajai atļaujai.
  addEventListener('dryray:lesson', () => {
    const now = lesson();
    if (now && admitted) write(PASS, { lesson: now.started, at: admitted.at, trial: admitted.trial, sub: admitted.sub });
  });
  addEventListener('dryray:series', finished);
  addEventListener('online', () => flushTrials());
  onAuth(() => flushTrials());
}
