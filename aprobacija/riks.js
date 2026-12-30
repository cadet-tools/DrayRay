// Programmas logs: slēdzis augšējā joslā un novērošana (watch.js). Pašu programmu un tās izkārtojumu nemaina.
import { watch } from './watch.js';
import { APP_WINDOW, PANEL_WINDOW, own, panelis, riks, send, setPanelis, setRiks } from './saite.js';

const NAME = { lv: ['Aprobācija', 'Ieslēgt aprobāciju: panelis atvērsies atsevišķā logā', 'Aprobācija ieslēgta'], en: ['Approval', 'Turn approval on: the panel opens in a separate window', 'Approval is on'] };
const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'lv');
const id = (() => { try { return sessionStorage.getItem('aprobacija.logs') || ''; } catch { return ''; } })() || Math.random().toString(36).slice(2, 10);
const again = !!sessionStorage.getItem('aprobacija.logs');
sessionStorage.setItem('aprobacija.logs', id);
if (!window.name) window.name = APP_WINDOW;
let state = panelis(), doneCmd = Number(sessionStorage.getItem('aprobacija.cmd')) || state.cmd?.n || 0;
// Panelis klausa vienu programmas logu: to, kurā režīms ieslēgts vai kurā pēdējā strādāts.
const mine = () => riks().id === id;

const W = watch({
  section: () => tell(),
  event: (kind) => mine() && send({ type: 'event', kind }),
  met: (step, i, c) => mine() && send({ type: 'met', step: step.id, i, at: Date.now() }),
  problem: (p) => send({ type: 'problem', p })
});
const badge = () => { const b = document.getElementById('testBadge'); return b ? { commit: b.dataset.commit, ver: (b.textContent.match(/\d+\.\d+\.\d+/) || [''])[0] } : {}; };
let gone = false; // logs aizveras: pēdējais taimeris to vairs nedrīkst pieteikt kā atvērtu
function tell(take = false) {
  if (gone) return;
  if (!state.on || document.hidden && !mine()) return;
  if (!take && !mine() && riks().open && !document.hasFocus()) return;
  setRiks({ id, open: true, name: window.name, section: W.where(), lang: lang(), ...badge() });
}
function apply() {
  state = panelis();
  W.set(!!state.on);
  if (state.on && state.step) W.step(state.step, state.step.before);
  const c = state.cmd;
  if (c && c.n > doneCmd && mine()) {
    doneCmd = c.n; sessionStorage.setItem('aprobacija.cmd', doneCmd);
    if (c.place) location.hash = c.place === 'sakums' ? '#/' : `#/${c.place}`;
    if (c.reload) { location.reload(); return; }
  }
  paint();
}

function openPanel() {
  // Tas pats logs: ja panelis jau ir atvērts, to tikai izceļ priekšā, nevis atver otru.
  const small = matchMedia('(max-width:700px),(pointer:coarse)').matches, r = state.rect || {};
  const w = r.w || 460, h = r.h || Math.min(900, screen.availHeight - 60), x = r.x ?? (screen.availLeft || 0) + screen.availWidth - w, y = r.y ?? screen.availTop ?? 0;
  const win = window.open('', PANEL_WINDOW, small ? '' : `popup,width=${w},height=${h},left=${x},top=${y}`);
  if (!win) return false;
  let blank = true;
  try { blank = !/\/aprobacija\/panelis/.test(win.location.pathname); } catch { /* cita lapa: atver paneli */ }
  if (blank) win.location.replace(new URL('panelis.html', import.meta.url).href);
  win.focus();
  return true;
}
function press() {
  state = panelis();
  // Ieslēgts un panelis redzams (otrs monitors vai blakus): izslēdz. Ieslēgts, bet panelis aizklāts vai citā cilnē (telefons): pāriet uz to.
  if (state.on && state.visible) { setPanelis({ on: false }); apply(); return; }
  setPanelis({ on: true }); state = panelis(); W.set(true); tell(true);
  if (!openPanel()) setPanelis({ on: false });
  apply();
}

// ---------- Slēdzis: izskats tikai šai pogai, programmas elementus neaiztiek ----------
const SW = `.ap-sw{--edge:transparent!important;--fill:transparent!important;display:inline-flex;align-items:center;gap:8px;padding:0 8px;white-space:nowrap;flex:none}
.ap-sw i{position:relative;flex:none;width:36px;height:20px;background:var(--line-2);clip-path:polygon(5px 0,calc(100% - 5px) 0,100% 5px,100% calc(100% - 5px),calc(100% - 5px) 100%,5px 100%,0 calc(100% - 5px),0 5px)}
.ap-sw i::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;background:var(--ink)}
.ap-sw[aria-checked=true] i{background:var(--brand)}.ap-sw[aria-checked=true] i::after{left:19px}
#app .ap-sw span{display:none!important}@media (min-width:900px){#app .ap-sw span{display:inline!important;position:static!important;width:auto!important;height:auto!important;clip-path:none!important}}
@media (max-width:620px){.appbar .ap-sw{padding:0 1px 0 15px;margin-left:-14px;min-width:0}.appbar .ap-sw span{display:none}.appbar .ap-sw i{width:26px;height:16px}.appbar .ap-sw i::after{width:10px;height:10px}.appbar .ap-sw[aria-checked=true] i::after{left:13px}}`;
function paint() {
  if (!document.getElementById('appbar')) return;
  if (!document.getElementById('apSwitchCss')) document.head.append(Object.assign(document.createElement('style'), { id: 'apSwitchCss', textContent: SW }));
  const [name, off, on] = NAME[lang()], title = state.on ? on : off;
  for (const [css, before] of [['.appbar-end', '#roleLink'], ['#app .actions', null]]) {
    const box = document.querySelector(css);
    if (!box) continue;
    let b = box.querySelector('.ap-sw');
    if (!b) {
      b = Object.assign(document.createElement('button'), { type: 'button', className: 'ap-sw plain' });
      b.setAttribute('role', 'switch'); b.innerHTML = '<i></i><span></span>';
      b.addEventListener('click', press);
      box.insertBefore(b, before ? box.querySelector(before) : box.firstChild);
    }
    if (b.title !== title) { b.title = title; b.setAttribute('aria-label', name); b.lastChild.textContent = name; }
    if (b.getAttribute('aria-checked') !== String(!!state.on)) b.setAttribute('aria-checked', !!state.on);
  }
}

addEventListener('storage', (e) => { if (own(e.key)) apply(); });
addEventListener('visibilitychange', () => { if (!document.hidden) { apply(); tell(true); } });
addEventListener('focus', () => tell(true));
addEventListener('pagehide', () => { gone = true; if (mine()) setRiks({ open: false }); });
addEventListener('pageshow', () => { gone = false; tell(); });
setInterval(() => { tell(); paint(); }, 400);
apply();
if (state.on && again && mine()) send({ type: 'event', kind: 'reload' });
tell();
