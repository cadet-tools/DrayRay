/**
 * DRYRAY licenču serveris (Google Apps Script, piesaistīts Google tabulai). Posms 10.
 * Izvieto īpašnieks: README.md šajā mapē. Atsevišķs projekts no starpnieka, kas neko neraksta.
 *
 * Katru pieprasījumu autorizē Google ID marķieris, ko pārbauda Google (paraksts) un šis kods (aud, iss, exp).
 * Īpašnieka darbības atļautas tikai kontam, kura e-pasts ir skripta īpašībā OWNER_EMAIL.
 * Apliecība darbam bez interneta tiek parakstīta ar privāto atslēgu no īpašības PRIVATE_KEY.
 */
var CLIENT_ID = '380877993224-tk5i524uqj3v230mng4g8cmrj5nos7rr.apps.googleusercontent.com';
var FREE_TRIALS = 2;
var CERT_DAYS = 30;
var DAY = 86400000;
var VERSION = 1;
var CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bez I, O, 0, 1
var TABS = {
  licences: ['code', 'role', 'billing', 'discount', 'days', 'note', 'created', 'paid', 'sub', 'email', 'redeemed', 'until', 'revoked'],
  trials: ['sub', 'eventId', 'at'],
  log: ['at', 'who', 'action', 'code']
};

/** Palaid vienreiz no redaktora: izveido tabulas lapas. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  for (var name in TABS) {
    var sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!sheet.getLastRow()) sheet.appendRow(TABS[name]);
  }
}

function doGet() { return json_({ ok: true, service: 'dryray-licences', version: VERSION }); }
function json_(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var reply;
  try {
    var text = e && e.postData && e.postData.contents;
    if (!text || text.length > 5000) throw 'bad';
    var q = JSON.parse(text);
    var user = user_(q.token);
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try { reply = handle_(q, user); } finally { lock.releaseLock(); }
  } catch (err) {
    reply = { ok: false, error: typeof err === 'string' ? err : 'server' };
  }
  return json_(reply);
}

function user_(token) {
  if (typeof token !== 'string' || !token) throw 'signIn';
  var response = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) throw 'signIn';
  var c = JSON.parse(response.getContentText());
  var issuer = c.iss === 'accounts.google.com' || c.iss === 'https://accounts.google.com';
  if (c.aud !== CLIENT_ID || !issuer || !(c.exp * 1000 > Date.now()) || !c.sub) throw 'signIn';
  var owner = String(PropertiesService.getScriptProperties().getProperty('OWNER_EMAIL') || '').toLowerCase();
  var email = String(c.email || '').toLowerCase();
  return { sub: String(c.sub), email: email, owner: !!owner && email === owner && String(c.email_verified) === 'true' };
}

function handle_(q, user) {
  if (q.a === 'me') return state_(user);
  if (q.a === 'trial') return trial_(q, user);
  if (q.a === 'redeem') return redeem_(q, user);
  if (!user.owner) throw 'forbidden';
  if (q.a === 'list') return { ok: true, licences: rows_('licences').map(public_) };
  if (q.a === 'create') return create_(q, user);
  if (q.a === 'change') return change_(q, user);
  throw 'bad';
}

// ---------- Tabula ----------
function sheet_(name) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); }
function rows_(name) {
  var values = sheet_(name).getDataRange().getValues(), head = values.shift();
  return values.map(function (v, i) {
    var row = { at_: i + 2 };
    head.forEach(function (k, j) { row[k] = v[j]; });
    return row;
  });
}
// Teksts, kas sākas kā formula, tabulā paliek teksts.
function cell_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function append_(name, data) { sheet_(name).appendRow(TABS[name].map(function (k) { return cell_(data[k] === undefined ? '' : data[k]); })); }
function update_(name, row, data) {
  TABS[name].forEach(function (k, j) { if (data[k] !== undefined) sheet_(name).getRange(row.at_, j + 1).setValue(cell_(data[k])); });
}
function log_(user, action, code) { append_('log', { at: Date.now(), who: user.email, action: action, code: code }); }

// ---------- Lietotājs ----------
function active_(row, now) { return !row.revoked && (row.until === '' || Number(row.until) > now); }
// Vadītāja licence der arī individuāliem treniņiem; no vairākām ņem plašāko un garāko.
function best_(sub) {
  var now = Date.now();
  var rank = function (r) { return (r.role === 'leader' ? 1e15 : 0) + (r.until === '' ? 9e14 : Number(r.until) / 10); };
  return rows_('licences').filter(function (r) { return String(r.sub) === sub && active_(r, now); })
    .sort(function (a, b) { return rank(b) - rank(a); })[0] || null;
}
function used_(sub) { return rows_('trials').filter(function (r) { return String(r.sub) === sub; }).length; }

function state_(user) {
  var row = best_(user.sub);
  var licence = row ? { role: row.role, until: row.until === '' ? null : Number(row.until) } : null;
  var used = used_(user.sub);
  return { ok: true, owner: user.owner, licence: licence, trialsLeft: Math.max(0, FREE_TRIALS - used), certificate: certificate_(user, licence) };
}

// Parakstīta apliecība: konts, loma un līdz kuram brīdim derīga bez interneta (ne ilgāk par licenci).
function certificate_(user, licence) {
  var key = PropertiesService.getScriptProperties().getProperty('PRIVATE_KEY');
  if (!key || !licence) return null;
  var now = Date.now(), until = now + CERT_DAYS * DAY;
  var payload = JSON.stringify({ sub: user.sub, role: licence.role, issued: now, until: licence.until === null ? until : Math.min(until, licence.until) });
  var signature = Utilities.computeRsaSha256Signature(payload, key.replace(/\\n/g, '\n'));
  return { payload: payload, signature: Utilities.base64EncodeWebSafe(signature) };
}

function trial_(q, user) {
  if (typeof q.eventId !== 'string' || !/^[A-Za-z0-9_.:-]{8,64}$/.test(q.eventId)) throw 'bad';
  var mine = rows_('trials').filter(function (r) { return String(r.sub) === user.sub; });
  var known = mine.some(function (r) { return String(r.eventId) === q.eventId; });
  // Ar licenci izmēģinājumus netērē.
  if (!known && mine.length < FREE_TRIALS && !best_(user.sub)) append_('trials', { sub: user.sub, eventId: q.eventId, at: Date.now() });
  return state_(user);
}

// Kods ir vienreizējs un piesaistās kontam, kas to ievada.
function redeem_(q, user) {
  var cache = CacheService.getScriptCache(), key = 'try:' + user.sub, tries = Number(cache.get(key) || 0);
  if (tries >= 10) throw 'wait';
  var code = String(q.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var row = rows_('licences').filter(function (r) { return String(r.code).replace(/-/g, '') === code; })[0];
  if (!row || row.revoked || (row.sub !== '' && String(row.sub) !== user.sub)) {
    cache.put(key, String(tries + 1), 3600);
    throw 'code';
  }
  if (row.sub === '') {
    var now = Date.now();
    update_('licences', row, { sub: user.sub, email: user.email, redeemed: now, until: Number(row.days) > 0 ? now + Number(row.days) * DAY : '' });
    log_(user, 'redeem', row.code);
  }
  return state_(user);
}

// ---------- Īpašnieks ----------
function public_(r) {
  var out = {};
  TABS.licences.forEach(function (k) { if (k !== 'sub') out[k] = r[k]; });
  out.used = r.sub !== '';
  return out;
}
function int_(v, max) {
  var n = Number(v);
  if (!(n >= 0 && n <= max && Math.floor(n) === n)) throw 'bad';
  return n;
}
function code_() {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
  var text = bytes.slice(0, 12).map(function (b) { return CODE_LETTERS.charAt((b + 256) % CODE_LETTERS.length); }).join('');
  return 'DR-' + text.slice(0, 4) + '-' + text.slice(4, 8) + '-' + text.slice(8);
}
function create_(q, user) {
  if (['personal', 'leader'].indexOf(q.role) < 0 || ['paid', 'free', 'discount'].indexOf(q.billing) < 0) throw 'bad';
  var data = {
    code: code_(), role: q.role, billing: q.billing, discount: q.billing === 'discount' ? int_(q.discount, 100) : '',
    days: int_(q.days, 3660), note: String(q.note || '').slice(0, 200), created: Date.now()
  };
  append_('licences', data);
  log_(user, 'create', data.code);
  return { ok: true, code: data.code };
}
// Pagarināt, atsaukt vai atjaunot, atzīmēt maksājumu.
function change_(q, user) {
  var row = rows_('licences').filter(function (r) { return r.code === q.code; })[0];
  if (!row) throw 'code';
  if (q.what === 'paid') update_('licences', row, { paid: q.value ? Date.now() : '' });
  else if (q.what === 'revoke') update_('licences', row, { revoked: q.value ? Date.now() : '' });
  else if (q.what === 'extend') {
    var days = int_(q.value, 3660);
    if (!days) throw 'bad';
    if (row.sub === '') update_('licences', row, { days: Number(row.days) > 0 ? Number(row.days) + days : 0 });
    else if (row.until !== '') update_('licences', row, { until: Math.max(Date.now(), Number(row.until)) + days * DAY });
  } else throw 'bad';
  log_(user, q.what, row.code);
  return { ok: true };
}
