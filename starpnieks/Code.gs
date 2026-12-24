/**
 * DRYRAY starpnieks (Google Apps Script): palīdz divām ierīcēm atrast vienai otru, lai tās savienotos tieši (WebRTC).
 * Redz tikai šifrētu tekstu; atslēga ir QR kodā un šurp netiek sūtīta. Video caur starpnieku neiet.
 * Neko neraksta diskā vai tabulās: viss ir īslaicīgā kešatmiņā (CacheService).
 * Izvietošana: README.md šajā mapē.
 */
var WAIT_S = 600;          // cik ilgi QR kods gaida noskenēšanu
var ROOM_S = 21600;        // savienota pāra istabas mūžs (CacheService maksimums)
var MESSAGE_MAX = 20000;   // vienas šifrētas ziņas garums
var BOX_MAX = 10;          // neizņemtas ziņas vienā pastkastē
var BOX_CHARS = 90000;     // CacheService vērtība līdz 100 KB

// Darbspējas pārbaude pārlūkā: tikai pasaka, ka kods darbojas un kura versija izvietota.
var VERSION = 2;
function doGet() {
  return json_({ ok: true, service: 'dryray-starpnieks', version: VERSION });
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var reply;
  try {
    var text = e && e.postData && e.postData.contents;
    if (!text || text.length > MESSAGE_MAX + 500) throw 'bad';
    var q = JSON.parse(text);
    var lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try { reply = handle_(q, CacheService.getScriptCache()); } finally { lock.releaseLock(); }
  } catch (err) {
    reply = { ok: false, error: typeof err === 'string' ? err : 'bad' };
  }
  return json_(reply);
}

function handle_(q, cache) {
  if (!q || !/^[a-f0-9]{32}$/.test(q.room)) throw 'bad';
  var roomKey = 'r:' + q.room;
  var state = cache.get(roomKey); // null, 'waiting' vai 'joined'

  if (q.a === 'create') {
    if (state) throw 'used';
    cache.put(roomKey, 'waiting', WAIT_S);
    return { ok: true };
  }
  if (!state) throw 'gone';
  if (q.a === 'join') {
    if (state !== 'waiting') throw 'used'; // kods ir vienreizējs
    cache.put(roomKey, 'joined', ROOM_S);
    return { ok: true };
  }
  if (q.a === 'close') {
    cache.removeAll([roomKey, 'b:' + q.room + ':host', 'b:' + q.room + ':guest']);
    return { ok: true };
  }
  if (q.to !== 'host' && q.to !== 'guest') throw 'bad';
  var boxKey = 'b:' + q.room + ':' + q.to;
  var box = JSON.parse(cache.get(boxKey) || '[]');
  if (q.a === 'take') {
    if (box.length) cache.remove(boxKey);
    return { ok: true, messages: box };
  }
  if (q.a === 'put') {
    if (typeof q.msg !== 'string' || !q.msg || q.msg.length > MESSAGE_MAX) throw 'bad';
    box.push(q.msg);
    var value = JSON.stringify(box);
    if (box.length > BOX_MAX || value.length > BOX_CHARS) throw 'full';
    cache.put(boxKey, value, state === 'joined' ? ROOM_S : WAIT_S);
    return { ok: true };
  }
  throw 'bad';
}
