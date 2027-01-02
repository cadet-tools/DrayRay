// Beta anketas programmā (docs/BETA_PROGRAMMA.md). Servera pēdējo atbildi atceras ierīcē; atbildes un lietošanas reizes
// bez interneta vai pieteikšanās gaida rindā. Bloķē tikai jaunu sesiju un tikai pēc nesen saņemtas servera atbildes.
import { currentUser, onAuth } from '../account/auth.js';
import { APP_VERSION } from '../version.js';
import { toast } from '../ui.js';
import { call, licenceReady, refresh } from './licence.js';

const STATE = 'dryray_survey_v1', QUEUE = 'dryray_survey_queue_v1';
const PAUSE = 30 * 60e3; // pēc šāda pārtraukuma skaita jaunu lietošanas reizi
const FRESH = 30 * 86400000; // vecāka servera atbilde vairs neko neierobežo
const listeners = new Set();
export const onSurveys = (fn) => { listeners.add(fn); };

const read = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (_) { return empty; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* krātuve pilna */ } };
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

export function remember(sub, surveys = []) {
  const state = read(STATE, {});
  // Jau aizpildītās, bet vēl nenosūtītās neprasa no jauna.
  const queued = new Set(read(QUEUE, []).filter((x) => x.a === 'answer' && x.sub === sub).map((x) => x.survey));
  write(STATE, { ...state, sub, at: Date.now(), surveys: surveys.filter((s) => !queued.has(s.id)) });
  listeners.forEach((fn) => fn());
}

export function pending() {
  const state = read(STATE, {});
  const user = currentUser();
  return !state.sub || (user && user.sub !== state.sub) ? [] : state.surveys || [];
}

export function surveyBlocked(now = Date.now()) {
  if (!licenceReady() || now - (read(STATE, {}).at || 0) > FRESH) return false;
  return pending().some((s) => s.required && s.blocks && !(s.deadline && now < s.deadline));
}

// Neaizpildīta obligāta anketa aptur tikai jaunas sesijas sākšanu; iesāktu nodarbību nekad.
export function gateNewSession(ongoing) {
  if (ongoing || !surveyBlocked()) return false;
  toast('srv.blocked', 'warn');
  location.hash = '#/anketa';
  return true;
}

function enqueue(item) {
  write(QUEUE, [...read(QUEUE, []), item].slice(-500));
  flush();
}

export function answer(survey, answers) {
  const state = read(STATE, {});
  write(STATE, { ...state, surveys: (state.surveys || []).filter((s) => s.id !== survey.id) });
  listeners.forEach((fn) => fn());
  enqueue({ a: 'answer', sub: state.sub, survey: survey.id, client: newId(), version: APP_VERSION, answers });
}

// Lietošanas reize: sākta nodarbība vai pabeigta sērija pēc vismaz 30 minūšu pārtraukuma.
export function used(now = Date.now()) {
  const state = read(STATE, {});
  if (!state.sub) return;
  write(STATE, { ...state, last: now });
  if (now - (state.last || 0) > PAUSE) enqueue({ a: 'use', sub: state.sub, eventId: newId() });
}

let sending = null;
export function flush() {
  if (sending || !licenceReady() || !navigator.onLine) return sending;
  const sub = currentUser()?.sub;
  if (!sub) return null;
  sending = (async () => {
    let sent = 0;
    for (const item of read(QUEUE, []).filter((x) => x.sub === sub)) {
      const { a, sub: _, ...data } = item;
      try { await call(a, data); } catch (error) {
        // Serveris šo nepieņem nekad: izmet. Citādi mēģina vēlāk.
        if (!['request', 'answers'].includes(error.code)) break;
      }
      write(QUEUE, read(QUEUE, []).filter((x) => JSON.stringify(x) !== JSON.stringify(item)));
      sent++;
    }
    if (sent) await refresh().catch(() => {});
  })().finally(() => { sending = null; });
  return sending;
}

export function initSurveys() {
  addEventListener('dryray:series', () => used());
  addEventListener('dryray:lesson', () => used());
  addEventListener('online', () => flush());
  const start = async () => {
    if (!currentUser() || !licenceReady()) return;
    await refresh().catch(() => {});
    flush();
  };
  onAuth(start);
  start();
}
