// Sinhronizācija starp viena lietotāja ierīcēm caur viņa Google Drive (posms 04). Šo mapi var nomainīt ar citu
// sinhronizācijas veidu (lēmums L37): pārējā programma lieto tikai šeit eksportēto un notikumu `dryray:data`.
// Piekļuves marķieris ir tikai atmiņā un ap stundu derīgs; jaunu var prasīt tikai pēc lietotāja klikšķa.
import { authProvider } from '../account/auth.js';
import { cleanDocument, merge } from '../data/model.js';
import { applyDocument, localDocument } from './local.js';
import { drive, fileName } from './drive.js';
import { PASSWORD_MIN, derive, hasSecret, isBlock, newSalt, open, seal, split } from './lock.js';

export { PASSWORD_MIN };

const KEY = 'dryray_sync_v1';
const DELAY = 3000;
let token = null; // { value, until }
let status = 'off', running = null, again = false, timer = 0;
const listeners = new Set();
let settingsHooks = null;
// Dalībnieku datu atslēgas: { sāls: atslēga }. Atmiņā; localStorage tikai ar „Atcerēties šajā ierīcē”.
let keys = {};
// 'none' nav ko šifrēt | 'new' dati ir, paroles vēl nav | 'locked' Drive ir šifrēti dati, ko nevar atvērt | 'open'
let leader = 'none';

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (_) { return {}; }
};
const write = (patch) => {
  const next = { ...read(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* krātuve pilna: sinhronizācija šoreiz strādā tāpat */ }
  return next;
};
const newDevice = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
// Kontu atpazīst pēc Drive lietotāja numura; pašu numuru un e-pastu neglabā.
const digest = async (text) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), (b) => b.toString(16).padStart(2, '0')).join('');

export const syncEnabled = () => read().on === true;
export const lastSync = () => read().time || 0;
const live = () => !!token && token.until > Date.now();
export const connected = () => live();
// 'off' | 'busy' | 'ok' | 'offline' | 'login' | 'account' | 'denied' | 'error'
export function syncState() {
  if (['busy', 'account', 'denied', 'error'].includes(status)) return status;
  if (!syncEnabled()) return 'off';
  return live() ? status : 'login';
}
export const leaderState = () => leader;
export const remembered = () => !!read().keys;
const forgetKeys = () => { keys = {}; leader = 'none'; if (read().keys) write({ keys: null }); };
export const onSync = (fn) => { listeners.add(fn); };
const set = (next) => { status = next; listeners.forEach((fn) => fn()); };

// Jāizsauc no klikšķa: Google atļaujas logs citādi tiek bloķēts.
export async function connect(email = '') {
  set('busy');
  try {
    const got = await authProvider().driveToken(email);
    token = { value: got.value, until: Date.now() + Math.max(0, got.seconds - 60) * 1000 };
  } catch (error) {
    console.error(error);
    set(error.code || 'denied');
    return false;
  }
  return syncNow({ enable: true, email });
}

export function syncNow({ enable = false, email = '' } = {}) {
  if (running) { again = true; return running; }
  if (!enable && !syncEnabled()) return Promise.resolve(false);
  if (!live()) { set(enable ? 'denied' : 'login'); return Promise.resolve(false); }
  const work = async () => {
    set('busy');
    try {
      const api = drive(token.value);
      const account = await api.account();
      const owner = await digest(account.id);
      // Šīs ierīces dati jau piesaistīti citam kontam, vai atļauju deva ne tas konts, ar kuru pieteicās.
      if ((read().owner && read().owner !== owner) || (email && account.email && email.toLowerCase() !== account.email.toLowerCase())) {
        token = null;
        set('account');
        return false;
      }
      const state = write({ on: true, owner, device: read().device || newDevice() });
      const files = await api.list();
      const own = files.filter((f) => f.name === fileName(state.device));
      let remote = cleanDocument(null), mine = null;
      const blocks = [];
      for (const file of files) {
        const data = await api.read(file);
        if (own[0]?.id === file.id) mine = data;
        remote = merge(remote, data);
        if (isBlock(data?.leader)) blocks.push(data.leader);
      }
      keys = { ...read().keys, ...keys };
      const opened = await Promise.all(blocks.map((b) => open(b, keys, owner)));
      // Ja kaut viens bloks neatveras, dalībnieku datus neaiztiek: ne lasa, ne pārraksta.
      const locked = opened.includes(null);
      if (!locked) for (const part of opened) remote = merge(remote, { format: remote.format, version: remote.version, ...part });
      const local = localDocument(settingsHooks, read(), write);
      // Ierīcē jau bijis ieraksts, kas kontā agrāk dzēsts, pirms tā pirmo reizi sinhronizēja: to uzskata par pievienotu no jauna.
      if (!read().joined) for (const [kind, key] of [['groups', 'name'], ['people', 'id']]) {
        const gone = new Set(remote[kind].filter((x) => x.gone).map((x) => x[key]));
        local[kind] = local[kind].map((x) => (x.at === 0 && gone.has(x[key]) ? { ...x, at: Date.now() } : x));
      }
      applyDocument(merge(local, remote), settingsHooks, write, read());
      // Pa to laiku pabeigta sērija paliek: augšupielādē vēlreiz nolasītos ierīces datus kopā ar Drive.
      const upload = merge(remote, localDocument(settingsHooks, read(), write));
      // Raksta ar mazāko sāli, lai visas ierīces nonāk pie vienas.
      const salt = Object.keys(keys).filter((k) => !blocks.length || blocks.some((b) => b.salt === k)).sort()[0];
      leader = locked ? 'locked' : salt ? 'open' : hasSecret(upload) ? 'new' : 'none';
      const { plain, secret } = split(upload);
      // Vai savā failā kas mainījies, salīdzina atšifrētu: šifrējums katru reizi ir cits.
      const kept = isBlock(mine?.leader) ? mine.leader : null;
      const before = mine && JSON.stringify([cleanDocument(mine), kept && await open(kept, keys, owner)]);
      let block = kept;
      if (leader === 'open') block = await seal(secret, salt, keys[salt], owner);
      const same = !!mine && before === JSON.stringify([plain, leader === 'open' ? secret : kept && await open(kept, keys, owner)])
        && (kept?.salt || null) === (block?.salt || null);
      const body = block ? { ...plain, leader: block } : plain;
      if (!own.length) await api.create(fileName(state.device), body);
      else if (!same) await api.update(own[0], body);
      if (leader === 'open') write({ joined: true });
      write({ time: Date.now(), ready: true });
      set('ok');
      return true;
    } catch (error) {
      console.error(error);
      if (error.code === 'login') token = null;
      set(error.code || 'error');
      return false;
    }
  };
  // Divas cilnes vienlaikus nesinhronizē.
  running = (navigator.locks ? navigator.locks.request(KEY, work) : work()).finally(() => {
    running = null;
    if (again) { again = false; schedule(); }
  });
  return running;
}

// Datus Drive neaiztiek.
export function disconnect() {
  token = null;
  forgetKeys();
  clearTimeout(timer);
  write({ on: false });
  set('off');
}

// Iestata vai ievada dalībnieku datu paroli. Atgriež false, ja parole neder. Jāizsauc, kad pieslēgts.
export async function unlock(password, remember = false) {
  if (!live()) { set('login'); return false; }
  if (password.length < PASSWORD_MIN) return false;
  await running;
  set('busy');
  try {
    const api = drive(token.value);
    const owner = await digest((await api.account()).id);
    if (owner !== read().owner) { set('account'); return false; }
    const blocks = [];
    for (const file of await api.list()) {
      const data = await api.read(file);
      if (isBlock(data?.leader)) blocks.push(data.leader);
    }
    const found = {};
    for (const salt of new Set(blocks.length ? blocks.map((b) => b.salt) : [newSalt()])) found[salt] = await derive(password, salt);
    if ((await Promise.all(blocks.map((b) => open(b, found, owner)))).includes(null)) { set('ok'); return false; }
    keys = found;
    write({ keys: remember ? found : null });
    set('ok');
  } catch (error) {
    console.error(error);
    set(error.code || 'error');
    return false;
  }
  await syncNow();
  return true;
}

// Aizmirsta parole: Drive šifrētos datus izdzēš. Ierīcēs esošie paliek un pēc jaunas paroles nonāk Drive no jauna.
export async function resetPassword() {
  if (!live()) { set('login'); return false; }
  await running;
  set('busy');
  try {
    const api = drive(token.value);
    if ((await digest((await api.account()).id)) !== read().owner) { set('account'); return false; }
    for (const file of await api.list()) {
      const data = await api.read(file);
      if (!data?.leader) continue;
      delete data.leader;
      await api.update(file, data);
    }
    forgetKeys();
  } catch (error) {
    console.error(error);
    set(error.code || 'error');
    return false;
  }
  await syncNow();
  return true;
}

// Izdzēš visu, ko programma ielikusi šī konta Drive, un izslēdz sinhronizāciju šajā ierīcē.
export async function deleteRemote() {
  if (!live()) { set('login'); return false; }
  await running;
  set('busy');
  try {
    const api = drive(token.value);
    if ((await digest((await api.account()).id)) !== read().owner) { set('account'); return false; }
    for (const file of await api.list()) await api.remove(file);
    disconnect();
    return true;
  } catch (error) {
    console.error(error);
    set(error.code || 'error');
    return false;
  }
}

// Marķieri aizmirst (iziešana no konta); sinhronizācijas izvēle paliek.
export function forgetToken() {
  token = null;
  forgetKeys();
  set('off');
}

function schedule() {
  if (!syncEnabled() || !live()) return;
  clearTimeout(timer);
  timer = setTimeout(() => { syncNow(); }, DELAY);
}

export function initSync(hooks) {
  settingsHooks = hooks;
  addEventListener('dryray:data', () => {
    // Maiņas laiku atzīmē uzreiz, arī bez interneta; sūta pēc brīža.
    if (syncEnabled() && read().ready) localDocument(settingsHooks, read(), write);
    schedule();
  });
  addEventListener('online', () => { syncNow(); });
  addEventListener('offline', () => { if (syncEnabled() && live()) set('offline'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
}
