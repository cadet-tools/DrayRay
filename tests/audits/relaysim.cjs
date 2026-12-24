// starpnieks/Code.gs, palaists Node ar imitētām Google klasēm. Lieto starpnieks.cjs un telefons.cjs.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Imitētas CacheService, LockService un ContentService ar pārbīdāmu pulksteni.
function relayScript() {
  const store = new Map(), log = [];
  let clock = 0;
  const cache = {
    get: (k) => { const e = store.get(k); return e && e.until > clock ? e.value : null; },
    put: (k, value, s) => { if (s > 21600 || value.length > 100000) throw new Error('limits'); store.set(k, { value, until: clock + s }); log.push(value); },
    remove: (k) => store.delete(k),
    removeAll: (keys) => keys.forEach((k) => store.delete(k))
  };
  const ctx = vm.createContext({
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../starpnieks/Code.gs'), 'utf8'), ctx);
  return {
    get: () => ctx.doGet().text,
    post: (contents) => ctx.doPost({ postData: { contents } }).text,
    call: (q) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(q) } }).text),
    forward: (s) => { clock += s; },
    log
  };
}

module.exports = relayScript;
