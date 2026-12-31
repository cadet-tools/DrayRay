// Aprobācijas panelis savā pārlūka logā (panelis.html): otrā monitorā, blakus programmai vai telefonā otrā cilnē.
// Slēdzis un novērošana ir programmas logā (riks.js); abus logus savieno saite.js.
// Aprēķini: progress/soli.js; soļu apraksti: progress/data.json; glabāšana: store.js; novērošana: watch.js.
import * as store from './store.js';
import { t, place, step as text, setLang, en, when } from './texts.js';
import { device } from './watch.js';
import { APP_WINDOW, own, panelis, riks, setPanelis, setRiks, take } from './saite.js';

const LIVE = 'https://raw.githubusercontent.com/cadet-tools/drayray/claude/project-thread-v2vjrk/progress/data.json';
const $ = (s, from = document) => from.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const known = 'aprobacija.ierice', dev = device();
const script = (src) => new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no })));

// Paneļa stāvoklis šajā ierīcē. Tas paliek pēc pārlādes, izslēgšanas un pārlūka aizvēršanas.
const ui = { view: 'order', step: '', at: '', drafts: {}, sent: {}, report: null, more: false };
let data = null, P = null, ver = '', commit = '', section = 'sakums', busy = '', note = null, fresh = null, session = null, unsent = 0, savedAt = 0;
const live = {};      // solis → ko programma konstatēja šajā reizē
const problems = {};  // automātiski konstatētās kļūdas: paraksts → skaits

const panel = Object.assign(document.createElement('main'), { id: 'apPanel' });
document.body.append(panel);

// ---------- Programmas logs ----------
let on = true, app = riks(), here0 = '';
// Pašreizējo soli programma vēro pati; panelis tai pasaka tikai, ko meklēt.
function aim() { const s = current(); if (s) setPanelis({ step: { id: s.id, techDef: s.techDef, before: live[s.id]?.hit || [] } }); }
let cmd = panelis().cmd?.n || 0;
const order = (c) => setPanelis({ cmd: { n: cmd = Math.max(cmd + 1, Date.now()), ...c } });
function toApp() {
  let w = null;
  try { w = window.open('', app.open && app.name || APP_WINDOW); if (w && w.location.href === 'about:blank') { setRiks({ open: false }); w.location.replace(new URL('./', document.baseURI).href); } } catch { /* cita lapa tajā logā */ }
  w?.focus();
}
const met = ({ step, i }) => {
  const s = P?.steps.find((x) => x.id === step), c = s?.techDef[i];
  if (!c) return;
  const x = live[s.id] ??= { state: 'seen', hit: [] };
  if (x.hit.includes(i)) return;
  x.hit.push(i);
  const need = s.techDef.map((d, n) => [d, n]).filter(([d]) => d.k === 'pass');
  if (x.state !== 'fail' && need.length && need.every(([, n]) => x.hit.includes(n))) x.state = 'pass';
  x.state ||= 'seen'; x.note = c.t; x.new = true; count(x.state === 'pass' ? 'pass' : 'seen');
  aim();
  if (x.state === 'pass') techSoon();
};
// Tehniski konstatēto saglabā uzreiz, lai to redz arī CONTROL; tas nekad nav īpašnieka apstiprinājums.
let techTimer;
function techSoon() { clearTimeout(techTimer); techTimer = setTimeout(() => saveSession(), 1500); }
function problem(p) {
  const now = problems[p.sig] ??= { ...p, n: 0, sent: 0 };
  now.n++; count('problem');
  const s = current();
  if (s) Object.assign(live[s.id] ??= { hit: [] }, { state: 'fail', note: p.title, new: true });
  // Pirmo reizi pieraksta uzreiz; atkārtojumus tikai saskaita un pievieno tam pašam defektam.
  if (now.n === 1 && Object.keys(problems).length <= 30) { report(now); note = { text: t('auto', p.title), bad: true }; }
}
function drain() {
  if (P) for (const x of take()) {
    if (x.type === 'met') met(x); else if (x.type === 'problem') problem(x.p);
    else { count(x.kind); if (x.kind === 'reload') note = { text: t('reload') }; }
  }
}
function sync() {
  // Slēdzi ieslēdza vēlreiz, kamēr šis logs vēl bija atvērts.
  if (!on) { if (panelis().on) begin(); return; }
  app = riks();
  if (panelis().on === false) { shut(); return; }
  if (app.lang && app.lang !== document.documentElement.lang) setLang(app.lang);
  if (app.section) section = app.section;
  if (app.ver && (app.ver !== ver || app.commit !== commit)) { ({ ver, commit } = app); compute(); place0(); }
  drain();
  const now = JSON.stringify([app, note, unsent, live]);
  if (now !== here0) { here0 = now; compute(); render(); }
}
function report(p) {
  const s = current(), n = p.n - p.sent;
  if (n < 1) return;
  p.sent = p.n;
  store.add('bug', { bug: { auto: true, sig: p.sig, kind: p.kind, title: p.title, note: '', count: n, ver, check: s?.id || '', req: s?.req.join(' ') || '', section: p.section || section, dev, op: store.uid() } });
}

const current = () => P && P.steps.find((s) => s.id === ui.step);
const compute = () => { if (data) P = Soli.progress(data, store.view(), ver); };
const keepUi = () => { store.set('ui', ui).catch(() => {}); };

// ---------- Sesija: vieta, kur apstājās, un notikumu skaits pa veidiem ----------
function count(kind) { if (!on || !session) return; session.events[kind] = (session.events[kind] || 0) + 1; unsent++; }
const sessionBody = (end) => ({ id: session.id, step: ui.step, dev, events: session.events, ...(end && { end: true }) });
const techBody = () => { const list = Object.entries(live).filter(([, x]) => x.new).map(([id, x]) => ({ id, state: x.state, note: x.note || '' })); for (const x of Object.values(live)) x.new = false; return list; };
function saveSession(end = false) {
  if (!session || !store.state.owner && store.state.owner !== undefined) return;
  for (const p of Object.values(problems)) if (p.n > p.sent) report(p);
  if (!unsent && !end) return;
  unsent = 0; savedAt = Date.now();
  return store.add('session', { ver, session: sessionBody(end), tech: techBody(), notes: remarks() });
}
// Uzrakstītais bez vērtējuma arī nonāk serverī: komentāri pie soļiem un iesākts problēmas ziņojums.
function remarks() {
  const now = Object.fromEntries(Object.entries(ui.drafts).filter(([k]) => k.startsWith(`${ver}|`)).map(([k, d]) => [k, d.comment.trim()]));
  now[`${ver}|zinojums`] = ui.report && !ui.report.done ? [ui.report.title, ui.report.note].map((x) => x.trim()).filter(Boolean).join('\n') : '';
  const list = Object.entries(now).filter(([k, x]) => (ui.sent[k] || '') !== x).map(([k, x]) => { ui.sent[k] = x; return { id: k.split('|')[1], text: x }; });
  if (list.length) keepUi();
  return list;
}
let typing;
function keepRemarks(ms = 0) {
  clearTimeout(typing);
  typing = setTimeout(() => {
    if (!on || !session || !ver || !store.state.owner) return;
    const notes = remarks();
    if (notes.length) store.add('session', { ver, session: sessionBody(), tech: techBody(), notes });
  }, ms);
}

// ---------- Soļu secība ----------
const here = () => P.steps.filter((s) => s.at.includes(section)).concat(P.steps.filter((s) => s.at.includes('*') && !s.at.includes(section)));
const hereOnly = () => P.steps.filter((s) => s.at.includes(section));
const listOf = () => (ui.from === 'here' ? hereOnly() : P.steps);
function go(id) { ui.step = id; ui.at = new Date().toISOString(); ui.view = 'step'; ui.more = false; note = note?.keep ? note : null; aim(); unsent++; keepUi(); keepRemarks(); render(); $('.ap-step', panel)?.scrollTo(0, 0); }
function nextOf(id) {
  const list = listOf(), i = list.findIndex((s) => s.id === id);
  return [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0))].find((s) => Soli.todo(s));
}

// ---------- Saglabāšana ----------
const key = () => `${ver}|${ui.step}`;
const remark = () => store.state.docs[ver]?.notes?.[ui.step]?.text || '';
const draft = () => ui.drafts[key()] ??= { comment: remark(), images: [] };
function rate(result) {
  const s = current(), d = draft();
  if (result === 'fail' && !d.comment.trim() && !d.images.length) { note = { text: t('commentNeed'), bad: true }; render(); $('#apComment')?.focus(); return; }
  // Citā ierīcē jāturpina ar nākamo soli, nevis ar tikko atzīmēto.
  const tech = techBody(), n = nextOf(s.id);
  store.add('check', { ver, check: { id: s.id, title: s.t, result, comment: d.comment.trim(), images: d.images, base: store.baseOf(ver, s.id), op: store.uid() }, session: { ...sessionBody(), step: n?.id || s.id }, tech });
  unsent = 0; savedAt = Date.now();
  // Neizdevies solis bez reģistrēta defekta kļūst par jaunu defektu; jau zināmu nedublē.
  const same = s.defects.filter((b) => b.group !== 'closed');
  if (result === 'fail' && !same.length) store.add('bug', { bug: { title: s.t, note: d.comment.trim(), kind: 'step', ver, check: s.id, req: s.req.join(' '), section, dev, blocks: false, images: [], op: store.uid() } });
  for (const b of same) if (result === 'fail' && b.from !== 'register' && b.at && b.group === 'fixed') store.add('bugState', { id: b.id, st: 'again', base: b.at });
  delete ui.drafts[key()]; delete ui.sent[key()];
  if (store.state.docs[ver]?.notes) delete store.state.docs[ver].notes[s.id];
  compute();
  note = null;
  if (n) go(n.id); else { note = { text: t('allDone'), keep: true }; ui.view = ui.from === 'here' ? 'here' : 'step'; keepUi(); render(); }
}
async function addImages(target, files) {
  const pics = [...files].filter((f) => f.type.startsWith('image/')), room = 6 - target.images.length;
  if (pics.length > room) note = { text: t('imageMax'), bad: true };
  try { target.images.push(...await Promise.all(pics.slice(0, room).map(shrink))); } catch { note = { text: t('imageBad'), bad: true }; }
  keepUi(); render();
}
// Vienu kadru uzņem tikai pēc pogas nospiešanas un pārlūka atļaujas; video neglabā.
async function capture(target) {
  let stream;
  try { stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'window' }, selfBrowserSurface: 'exclude' }); } catch { return; }
  const v = Object.assign(document.createElement('video'), { srcObject: stream, muted: true });
  await v.play(); await new Promise((r) => setTimeout(r, 300));
  const c = Object.assign(document.createElement('canvas'), { width: v.videoWidth, height: v.videoHeight });
  c.getContext('2d').drawImage(v, 0, 0);
  stream.getTracks().forEach((x) => x.stop());
  await addImages(target, [await new Promise((r) => c.toBlob(r, 'image/png'))]);
}

// ---------- Skati ----------
const COLOR = { ok: 'go', again: 'warn', fail: 'bad', unclear: 'warn', later: 'muted', blocked: 'warn', none: 'line-2', na: 'line-2' };
const stateText = (s) => s.state === 'ok' && !s.now ? t('st.okOld', s.last.ver) : t(`st.${s.state}`);
const chip = (s) => `<span class="ap-state" style="--c:var(--${COLOR[s.state]})">${esc(stateText(s))}</span>`;
const meter = (n, all, name) => `<progress max="${all || 1}" value="${n}" aria-label="${esc(name)}"></progress>`;
const btn = (act, label, cls = '', extra = '') => `<button type="button" data-act="${act}"${cls && ` class="${cls}"`} ${extra}>${esc(label)}</button>`;
function saveInfo() {
  const s = store.state, n = s.queue.length;
  const k = s.owner === false && n ? 'login' : s.status;
  return { k, label: k === 'ok' ? t('save.ok') : k === 'now' ? t('save.now') : k === 'conflict' ? t('save.conflict') : k === 'error' ? t('save.error') : t('save.wait', n) };
}
const pics = (images, saved, doc) => `<div class="ap-pics">${(saved || []).map((f) => `<a href="./aprobacija/attels?ver=${doc}&f=${esc(f)}" target="_blank"><img src="./aprobacija/attels?ver=${doc}&f=${esc(f)}" alt="" loading="lazy"></a>`).join('')}${images.map((d, i) => `<span><img src="data:image/jpeg;base64,${d}" alt=""><span>${btn('mark', t('mark'), '', `data-i="${i}"`)}${btn('unpic', t('remove'), '', `data-i="${i}"`)}</span></span>`).join('')}</div>`;
const attach = () => `<div class="ap-attach"><label class="ap-file"><span>${esc(t('attach'))}</span><input type="file" accept="image/*" multiple></label>${navigator.mediaDevices?.getDisplayMedia && matchMedia('(pointer:fine)').matches ? btn('capture', t('capture')) : ''}</div>`;

function signIn() {
  return `<div class="ap-step"><h2>${t('in.title')}</h2><p>${t('in.text')}</p>${store.state.ready === false ? `<p class="ap-warn">${t('in.none')}</p>` : ''}
  <form data-form="login"><label class="ap-field"><span>${t('in.label')}</span><input type="password" id="apPhrase" name="phrase" autocomplete="current-password" required></label>
  <p class="ap-warn" role="alert">${busy && t(busy)}</p><button class="go">${t('in.go')}</button></form></div>`;
}
function techList(s) {
  const l = live[s.id], stored = s.tech && s.tech.ver === ver ? s.tech : null, rows = [];
  if (!s.at.includes('*') || s.at.length > 1) { const inPlace = s.at.includes(section) || !!l; rows.push([inPlace ? 'y' : '', inPlace ? '✓' : '–', t('tech.at', place(s.at[0])), inPlace ? t('tech.seen') : t('tech.none')]); }
  s.techDef.forEach((c, i) => { const y = l?.hit.includes(i) || (stored && (stored.state === 'pass' || (stored.state === 'seen' && c.k === 'see'))); rows.push([y ? 'y' : '', y ? '✓' : '–', en() ? c.en : c.t, y ? t(c.k === 'pass' ? 'tech.pass' : 'tech.seen') : t('tech.none')]); });
  if ((l?.state || stored?.state) === 'fail') rows.push(['x', '×', l?.note || stored.note, t('tech.fail')]);
  rows.push(['ask', '?', t('tech.youWhy'), t('tech.you')]);
  return `<h3>${t('tech')}</h3><ul class="ap-tech">${rows.map(([c, m, a, b]) => `<li><b class="${c}">${m}</b><span>${esc(a)}<small>${esc(b)}</small></span></li>`).join('')}</ul>`;
}
const GROUP = { open: 'b.open', fixed: 'b.fixed', again: 'b.again', closed: 'b.closed' };
function stepView() {
  const s = current();
  if (!s) return `<div class="ap-step"><p>${t('noStep')}</p></div>`;
  const x = text(s), m = P.modules.find((o) => o.id === s.m), pos = m.steps.indexOf(m.steps.find((o) => o.id === s.id)) + 1, d = ui.drafts[key()] || { comment: remark(), images: [] };
  const saved = store.view().docs[ver]?.checks?.[s.id], target = s.at.find((a) => a !== '*');
  const past = s.records.slice().reverse();
  return `<div class="ap-module"><label><span class="sr-only">${t('module')}</span><select id="apModule">${P.modules.map((o) => `<option value="${o.id}"${o.id === m.id ? ' selected' : ''}>${esc(en() ? o.en : o.t)} · ${o.ok}/${o.total}</option>`).join('')}</select></label>${meter(m.ok, m.total, t('module'))}</div>
  <div class="ap-step"><p class="ap-meta">${t('step.pos', pos, m.steps.length)} · ${s.id} · ${t('req', s.req.join(', '))}</p><h2 tabindex="-1">${esc(x.t)}</h2>
   <div class="ap-where">${chip(s)}${!target || target === section ? '' : target === 'trenins' ? `<small>${t('openTrain')}</small>` : btn('place', t('open'), '', `data-to="${target}"`)}</div>
   ${s.state === 'blocked' && s.why ? `<p class="ap-warn">${esc(s.why)}</p>` : ''}
   <h3>${t('do')}</h3><p>${esc(x.todo)}</p><h3>${t('expect')}</h3><p>${esc(x.expect)}</p>
   ${s.need ? `<h3>${t('need')}</h3><p>${s.need.map((k) => t(`k.${k}`)).join(', ')}</p>` : ''}
   ${techList(s)}
   ${s.defects.length ? `<h3>${t('defects')}</h3><ul class="ap-plain">${s.defects.map((b) => `<li>${esc(b.id)} · ${esc(b.title)} <small>${t(GROUP[b.group])}${b.fixedIn ? ` · ${esc(b.fixedIn)}` : ''}</small></li>`).join('')}</ul>` : ''}
   ${past.length ? `<details><summary>${t('history', past.length)}</summary><ul class="ap-plain">${past.map((r) => `<li>${t(`st.${r.result}`)} · ${esc(r.ver)}${r.at ? ` · ${esc(when(r.at))}` : ''}${r.comment ? `<br>${esc(r.comment)}` : ''}${r.from === 'chat' ? ` <small>${t('fromChat')}${r.archive ? ` · ${esc(r.archive.versija || '')}` : ''}</small>` : ''}${r.images.length ? pics([], r.images, r.ver) : ''}</li>`).join('')}</ul></details>` : ''}
   <label class="ap-field"><span>${t('comment')}</span><textarea id="apComment" rows="2" maxlength="4000" placeholder="${t('commentHint')}">${esc(d.comment)}</textarea></label>
   <p class="ap-meta">${t(d.images.length ? 'commentAutoPic' : 'commentAuto')}</p>
   ${saved?.comment && !d.comment ? `<p class="ap-meta">${esc(when(saved.at))}: ${esc(saved.comment)}</p>` : ''}
   ${pics(d.images)}${attach()}
   ${btn('report', t('report'), 'ap-report')}
  </div>
  <div class="ap-acts">${btn('rate', t('ok'), 'go', 'data-r="ok"')}${btn('rate', t('fail'), 'danger', 'data-r="fail"')}
   ${ui.more ? ['later', 'unclear', 'blocked', 'na'].map((r) => btn('rate', t(r), '', `data-r="${r}"`)).join('') : ''}
   <div class="wide ap-three">${btn('prev', t('prev'))}${btn('more', t('more'), '', `aria-expanded="${ui.more}"`)}${btn('next', t('next'))}</div></div>`;
}
const row = (s) => `<li><button type="button" class="ap-row" data-act="step" data-id="${s.id}"><span class="ap-dot" style="--c:var(--${COLOR[s.state]})"></span><span>${esc(text(s).t)}<small>${s.id} · ${esc(stateText(s))}</small></span></button></li>`;
function hereView() {
  const list = hereOnly(), mods = P.modules.filter((m) => list.some((s) => s.m === m.id));
  // Garu sarakstu (treniņš) sadala pa moduļiem.
  const rows = list.length <= 12 ? `<ul class="ap-rows">${list.map(row).join('')}</ul>` : mods.map((m) => { const own = list.filter((s) => s.m === m.id); return `<details><summary>${esc(en() ? m.en : m.t)} · ${own.filter((s) => s.state === 'ok').length}/${own.length}</summary><ul class="ap-rows">${own.map(row).join('')}</ul></details>`; }).join('');
  return `<div class="ap-step"><p class="ap-meta">${t('here.at', place(section))}</p>${list.length ? rows : `<p>${t('here.none')}</p>`}${btn('report', t('report'), 'ap-report')}</div>`;
}
function reportView() {
  const r = ui.report, s = current();
  if (r.done) return `<div class="ap-step"><h2>${t('rep.done')}</h2></div><div class="ap-acts">${btn('repGo', t('rep.go'), 'go')}${s ? btn('repLater', t('rep.later')) : ''}</div>`;
  const auto = [r.check && `${r.check}, ${t('req', r.req)}`, `„${place(r.section)}”`, ver, when(new Date().toISOString()), dev].filter(Boolean).join(', ');
  return `<div class="ap-step"><h2>${t('report')}</h2>
   <label class="ap-field"><span>${t('rep.what')}</span><input type="text" id="apWhat" maxlength="200" value="${esc(r.title)}"></label>
   <label class="ap-field"><span>${t('rep.note')}</span><textarea id="apNote" rows="3" maxlength="4000" placeholder="${t('commentHint')}">${esc(r.note)}</textarea></label>
   ${pics(r.images)}${attach()}<p class="ap-meta">${t('pasteHint')}</p>
   <label class="ap-check"><input type="checkbox" id="apBlocks"${r.blocks ? ' checked' : ''}>${t('rep.blocks')}</label>
   <p class="ap-auto">${esc(t('rep.auto', auto))}</p></div>
  <div class="ap-acts">${btn('repCancel', t('cancel'))}${btn('repSave', t('rep.save'), 'go')}</div>`;
}
function banners() {
  const s = store.state, out = [], info = saveInfo(), conflict = s.queue.find((q) => q.conflict);
  if (fresh) out.push(`<div class="ap-note"><p>${esc(t('newVer', fresh.ver))}</p><div>${btn('update', t('newVer.go'), 'go')}${btn('snooze', t('newVer.later'))}</div></div>`);
  if (conflict) out.push(`<div class="ap-note bad"><p><b>${t('conf.title')}</b><br>${conflict.body.check.id}<br>${t('conf.there')}: ${t(`st.${conflict.conflict.result}`)} ${esc(conflict.conflict.comment)}<br>${t('conf.here')}: ${t(`st.${conflict.body.check.result}`)} ${esc(conflict.body.check.comment)}</p><p>${t('conf.note')}</p><div>${btn('mine', t('conf.keep'), '', `data-n="${conflict.n}"`)}${btn('theirs', t('conf.drop'), '', `data-n="${conflict.n}"`)}</div></div>`);
  else if (info.k === 'error') out.push(`<div class="ap-note bad"><p>${t('save.errorWhy')}</p><div>${btn('retry', t('retry'))}</div></div>`);
  else if (info.k === 'wait' && s.queue.length) out.push(`<div class="ap-note"><p>${t('save.waitWhy')}</p><div>${btn('retry', t('retry'))}</div></div>`);
  if (s.owner === false && s.queue.length) out.push(`<div class="ap-note"><p>${t('save.login')}</p></div>`);
  if (!app.open) out.push(`<div class="ap-note"><p>${t('noApp')}</p><div>${btn('app', t('noApp.go'))}</div></div>`);
  if (note) out.push(`<div class="ap-note${note.bad ? ' bad' : ''}"><p>${esc(note.text)}</p>${btn('note', '×', 'plain', `aria-label="${t('hide')}"`)}</div>`);
  return out.join('');
}
// Kamēr poga ir nospiesta, paneli nepārzīmē: citādi fona saglabāšana nomainītu pogu zem pirksta un spiediens pazustu.
// Ja pirkstu atlaiž virs programmas, paziņojuma nav, tāpēc gaida ne ilgāk par 2 s.
let pressed = false, late = false, holdTimer;
const release = (e, ms = 0) => { clearTimeout(holdTimer); holdTimer = setTimeout(() => { pressed = false; if (late) { late = false; render(); } }, ms); };
panel.addEventListener('pointerdown', (e) => { pressed = true; release(e, 2000); });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => release(e), true);
addEventListener('click', () => { pressed = false; }, true);
function paint(el, html) {
  if (el.dataset.html === html) return;
  if (pressed) { late = true; return; }
  // Pārzīmējot nepazaudē ierakstāmo vietu un ritinājumu.
  const a = document.activeElement, at = el.contains(a) && { id: a.id, act: a.dataset?.act, from: a.selectionStart, to: a.selectionEnd }, top = $('.ap-step', el)?.scrollTop, typed = $('#apPhrase', el)?.value, open = [...el.querySelectorAll('details')].map((d) => d.open);
  el.innerHTML = html; el.dataset.html = html;
  // Tas pats skats un solis: ritinājums un atvērtās sadaļas paliek.
  const place2 = `${ui.view}|${ui.step}|${ui.view === 'here' ? section : ''}`;
  if (el.dataset.place === place2) { if (top) $('.ap-step', el)?.scrollTo(0, top); el.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; }); }
  el.dataset.place = place2;
  // Iesākto frāzi pārzīmēšana neizdzēš.
  if (typed && $('#apPhrase', el)) $('#apPhrase', el).value = typed;
  const back = at && (at.id ? document.getElementById(at.id) : at.act && $(`[data-act="${at.act}"]`, el));
  if (back) { back.focus({ preventScroll: true }); if (at.from != null && back.setSelectionRange) try { back.setSelectionRange(at.from, at.to); } catch { /* lauks bez kursora */ } }
}
function render() {
  panel.setAttribute('aria-label', t('name')); document.title = `${t('name')} · DRYRAY`;
  if (!on) { paint(panel, `<div class="ap-step"><h2>${t('off.title')}</h2><p>${t('off.text')}</p><p>${btn('resume', t('off.on'), 'go')} ${btn('app', t('toApp'))}</p></div>`); return; }
  const inside = store.state.owner || (store.state.owner === undefined && localStorage.getItem(known)) || (store.state.owner === false && store.state.queue.length), info = saveInfo();
  const bar = `<header class="ap-bar"><div><b>${t('name')}</b><small>${inside && P ? `${P.total.ok}/${P.total.total} · <span class="ap-save" data-s="${info.k}" role="status">${esc(info.label)}</span>` : '&nbsp;'}</small></div>${btn('app', t('toApp'))}${btn('off', t('pause'), '', `title="${t('off')}"`)}</header>`;
  if (!inside || store.state.owner === false) { paint(panel, `${bar}${banners()}${signIn()}`); return; }
  if (!P) { paint(panel, `${bar}<div class="ap-step"><p>${t('loading')}</p></div>`); return; }
  const v = ui.view, tab = (k, label, sel) => btn('view', label, sel ? 'on' : '', `data-v="${k}" aria-pressed="${sel}"`);
  const tabs = v === 'report' ? '' : `<nav class="ap-tabs">${tab('here', t('nav.here', hereOnly().length), v === 'here' || (v === 'step' && ui.from === 'here'))}${tab('order', t('nav.order'), v === 'step' && ui.from !== 'here')}${tab('all', t('nav.all'), v === 'all')}</nav>`;
  paint(panel, `${bar}${tabs}${banners()}${v === 'report' ? reportView() : v === 'here' ? hereView() : v === 'all' ? overview() : stepView()}`);
}
function overview() {
  const a = P.total, r = P.req, s = current(), n = s && nextOf(s.id), counts = [['ok', a.ok], ['again', a.again], ['fail', a.fail], ['unclear', a.unclear], ['none', a.none], ['later', a.later], ['blocked', a.blocked], ['na', a.na]];
  const mrow = (m) => `<li><div>${esc(en() ? m.en : m.t)}<small>${[m.fail && `${t('st.fail')}: ${m.fail}`, m.again && `${t('st.again')}: ${m.again}`, m.later && `${t('st.later')}: ${m.later}`, m.blocked && `${t('st.blocked')}: ${m.blocked}`].filter(Boolean).join(' · ') || '&nbsp;'}</small></div>${meter(m.ok, m.total, m.t)}<span class="n">${m.ok}/${m.total}</span>${btn('module', t('show'), '', `data-id="${m.id}"`)}</li>`;
  const pending = P.defects.filter((b) => b.group !== 'closed').sort((x, y) => 'again,open,fixed'.indexOf(x.group) - 'again,open,fixed'.indexOf(y.group));
  return `<div class="ap-step ap-all" id="apPage"><div class="ap-headrow"><h1>${t('all.title')}</h1>${store.state.owner ? btn('out', t('in.out')) : ''}</div>
  <div class="ap-sum"><div><p><b>${a.ok}/${a.total}</b> ${t('steps')}</p>${meter(a.ok, a.total, t('steps'))}<small>${t('okNote')}</small></div>
   <div><p><b>${r.ok}/${r.total}</b> ${t('reqs')}</p>${meter(r.ok, r.total, t('reqs'))}<small>${t('reqNote')}</small></div>
   <div><p><b>${a.tech}/${a.total}</b> ${t('techSum')}</p><progress class="plain" max="${a.total}" value="${a.tech}"></progress><small>${t('techNote')}</small></div></div>
  <div class="ap-counts">${counts.map(([k, x]) => `<span class="ap-state" style="--c:var(--${COLOR[k]})">${t(k === 'unclear' ? 'sum.unclear' : `st.${k}`)} ${x}</span>`).join('')}</div>
  <div class="ap-pair">${s ? `<div><h2>${t('now')}</h2><ul class="ap-rows">${row(s)}</ul></div>` : ''}${n ? `<div><h2>${t('nextStep')}</h2><ul class="ap-rows">${row(n)}</ul></div>` : ''}</div>
  <div class="ap-cols"><div><h2>${t('modules')}</h2><ul class="ap-list">${P.modules.map(mrow).join('')}</ul>
   <h2>${t('versions')}</h2><ul class="ap-list">${P.versions.filter((v) => v.records || v.ver === ver || v.sessions.length).map((v) => `<li><div>${esc(v.ver)}${v.ver === ver ? ` · ${t('v.now')}` : ''}<small>${v.records ? t('v.row', v.records, v.ok, v.fail) : t('v.none')}${v.sessions.length ? ` · ${t('v.sessions', v.sessions.length)}` : ''}</small></div></li>`).join('')}</ul>
   <p class="ap-meta">${t('records', P.records.total, P.records.repeats, P.records.noEvidence)}</p></div>
  <div><h2>${t('phases')}</h2><ul class="ap-list">${P.phases.map((p) => `<li><div>${esc(p.k)} · ${esc(p.t)}</div>${meter(p.ok, p.total, p.t)}<span class="n">${p.ok}/${p.total}</span></li>`).join('')}</ul>
   <h2>${t('defectsAll')}</h2><div class="ap-counts">${['open', 'fixed', 'again', 'closed'].map((k) => `<span>${t(GROUP[k])} <b>${P.bugs[k]}</b></span>`).join('')}</div>
   <ul class="ap-list">${pending.map((b) => `<li><div>${esc(b.id)} · ${esc(b.title)}<small>${[t(GROUP[b.group]), t(`b.${b.from}`), b.count > 1 && t('b.count', b.count), b.ver, b.steps.join(', ')].filter(Boolean).map(esc).join(' · ')}</small>${b.note ? `<small>${esc(b.note)}</small>` : ''}${b.images?.length ? pics([], b.images, 'defekti') : ''}</div>${b.from === 'register' || b.id === '…' ? (b.steps[0] && P.steps.some((x) => x.id === b.steps[0]) ? btn('step', t('show'), '', `data-id="${b.steps[0]}"`) : '') : `<span class="ap-stack">${btn('bug', t('b.ok'), '', `data-id="${b.id}" data-st="ok"`)}${btn('bug', t('b.invalid'), '', `data-id="${b.id}" data-st="invalid"`)}</span>`}</li>`).join('')}</ul></div></div></div>`;
}

// ---------- Ieslēgt, pārtraukt, izslēgt ----------
async function begin() {
  on = true; note = null; session = { id: store.uid(), events: {} }; unsent = 1;
  setPanelis({ on: true, visible: !document.hidden });
  render();
  if (!store.state.owner) await store.who();
  if (store.state.owner) await entered(); else render();
}
// Pirms aizvēršanas nosūta iesākto; ja nav savienojuma, tas paliek šajā ierīcē un nosūtīsies nākamreiz.
async function shut() {
  if (!on) return;
  drain();
  const last = saveSession(true);
  on = false; session = null;
  setPanelis({ on: false }); keepUi(); render();
  await Promise.race([last, new Promise((r) => setTimeout(r, 4000))]); await store.settle(4000);
  if (!on) close();
}
async function entered() {
  localStorage.setItem(known, '1');
  await store.pull(); compute(); place0(); store.send(); render(); keepRemarks(); plan(LIVE);
}
// Turpina tur, kur apstājās: šajā ierīcē vai jaunākā sesijā citā ierīcē.
function place0() {
  if (!P) return;
  const last = Object.values(store.state.docs).flatMap((d) => Object.values(d.sessions || {})).filter((s) => P.steps.some((x) => x.id === s.step)).sort((a, b) => a.last.localeCompare(b.last)).pop();
  if (last && last.last > (ui.at || '') && last.step !== ui.step) { ui.step = last.step; if (last.step !== P.steps[0].id) note = { text: t('resume', last.step) }; }
  if (!current()) ui.step = (P.steps.find(Soli.todo) || P.steps[0]).id;
  if (ui.view === 'order' || !ui.view) ui.view = 'step';
  aim();
}

// ---------- Darbības ----------
const actions = {
  off() { shut(); return true; }, resume() { begin(); return true; }, app() { toApp(); return true; },
  view(b) { const v = b.dataset.v; if (v === 'all') ui.view = 'all'; else { ui.view = v === 'here' ? 'here' : 'step'; ui.from = v === 'here' ? 'here' : ''; } },
  step(b) { ui.from = ui.view === 'here' ? 'here' : ''; go(b.dataset.id); return true; },
  module(b) { const m = P.modules.find((x) => x.id === b.dataset.id); ui.from = ''; go((m.steps.find(Soli.todo) || m.steps[0]).id); return true; },
  place(b) { order({ place: b.dataset.to }); toApp(); },
  rate(b) { rate(b.dataset.r); return true; },
  more() { ui.more = !ui.more; },
  prev() { const l = listOf(), i = l.findIndex((s) => s.id === ui.step); go(l[(i - 1 + l.length) % l.length].id); return true; },
  next() { const l = listOf(), i = l.findIndex((s) => s.id === ui.step); go(l[(i + 1) % l.length].id); return true; },
  report() { const s = ui.view === 'here' ? null : current(); ui.report ??= { title: '', note: '', images: [], blocks: false, section, check: s?.id || '', req: s?.req.join(' ') || '' }; ui.back = ui.view; ui.view = 'report'; },
  repCancel() { ui.report = null; ui.view = ui.back || 'step'; },
  repSave() {
    const r = ui.report;
    if (!r.title.trim()) { note = { text: t('rep.what'), bad: true }; render(); $('#apWhat').focus(); return true; }
    store.add('bug', { bug: { title: r.title.trim(), note: r.note.trim(), kind: 'owner', images: r.images, blocks: r.blocks, ver, check: r.check, req: r.req, section: r.section, dev, op: store.uid() } });
    if (r.blocks && r.check) store.add('check', { ver, check: { id: r.check, title: P.steps.find((s) => s.id === r.check).t, result: 'blocked', comment: r.title.trim(), images: [], base: store.baseOf(ver, r.check), op: store.uid() }, session: sessionBody() });
    ui.report = { done: true }; note = null;
  },
  repGo() { ui.report = null; ui.view = ui.back || 'step'; },
  repLater() { ui.report = null; ui.view = 'step'; rate('later'); return true; },
  async mark(b) { const d = box(), i = +b.dataset.i, m = await annotate(`data:image/jpeg;base64,${d.images[i]}`, (lv, eng) => (en() ? eng : lv)); if (m) d.images[i] = m; },
  unpic(b) { box().images.splice(+b.dataset.i, 1); },
  async capture() { await capture(box()); },
  bug(b) { const x = P.defects.find((d) => d.id === b.dataset.id); store.add('bugState', { id: x.id, st: b.dataset.st, base: x.at }); },
  mine: (b) => store.resolve(+b.dataset.n, true), theirs: (b) => store.resolve(+b.dataset.n, false),
  retry: () => store.retry(), note() { note = null; },
  update() { saveSession(true); keepUi(); order({ reload: true }); setTimeout(() => location.reload(), 300); return true; },
  snooze() { fresh.hush = true; ui.hush = fresh.commit; fresh = null; },
  async out() { if (await store.logout()) { ui.view = 'step'; localStorage.removeItem(known); } }
};
const box = () => (ui.view === 'report' ? ui.report : draft());
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  if (note && !note.bad && !note.keep) note = null;
  if (await actions[b.dataset.act](b) !== true) { compute(); keepUi(); render(); }
});
document.addEventListener('input', (e) => {
  const v = e.target.value;
  if (e.target.id === 'apComment') draft().comment = v; else if (e.target.id === 'apWhat') ui.report.title = v; else if (e.target.id === 'apNote') ui.report.note = v; else if (e.target.id === 'apBlocks') ui.report.blocks = e.target.checked; else return;
  keepUi(); keepRemarks(2500);
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'apModule') actions.module({ dataset: { id: e.target.value } });
  else if (e.target.type === 'file') addImages(box(), e.target.files);
});
document.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (on && ['step', 'report'].includes(ui.view) && f.some((x) => x.type.startsWith('image/'))) { e.preventDefault(); addImages(box(), f); } });
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const phrase = e.target.elements.phrase.value;
  busy = 'loading'; render();
  busy = await store.login(phrase);
  if (!busy) await entered();
  render();
});
addEventListener('visibilitychange', () => {
  if (on) setPanelis({ visible: !document.hidden });
  if (document.hidden) { keepRemarks(); if (on && unsent) saveSession(); } else { sync(); version(); }
});
// Logu aizver ar pārlūka krustiņu: tas ir pārtraukums. Vieta un iesāktais paliek; sesijas beigas nosūta pēdējā brīdī.
addEventListener('pagehide', () => {
  if (!on) return;
  setPanelis({ on: false, rect: { x: screenX, y: screenY, w: outerWidth, h: outerHeight } });
  if (session && store.state.owner && ver) store.last({ ver, session: sessionBody(true), tech: techBody(), notes: remarks() });
});
addEventListener('pageshow', (e) => { if (e.persisted) begin(); });
addEventListener('storage', (e) => { if (own(e.key)) sync(); else if (on) count('stored'); });

// ---------- Versija ----------
const badge = (d) => { const b = d.getElementById('testBadge'); return b && { commit: b.dataset.commit, ver: (b.textContent.match(/\d+\.\d+\.\d+/) || [''])[0] }; };
const deployed = async () => badge(new DOMParser().parseFromString(await (await fetch('./index.html', { cache: 'no-store' })).text(), 'text/html'));
// Pati lapa nekad nepārlādējas: par jaunu testa versiju tikai paziņo, un īpašnieks izvēlas brīdi.
async function version() {
  if (!on || !commit) return;
  try {
    const now = await deployed();
    if (now && now.commit !== commit && now.commit !== ui.hush) { fresh = now; render(); }
  } catch { /* nav tīkla */ }
}
setInterval(version, 3 * 60e3);
setInterval(sync, 1000);
setInterval(() => { if (on && unsent && Date.now() - savedAt > 10 * 60e3) saveSession(); if (on && store.state.owner && !store.state.queue.length) store.pull(); }, 60e3);

store.onChange(() => { compute(); render(); });
async function plan(url) {
  try { const r = await fetch(url, { cache: 'no-store' }), d = r.ok && await r.json(); if (Array.isArray(d.steps) && (!data || d.updated > data.updated)) { data = d; store.set('plan', d).catch(() => {}); compute(); place0(); render(); } } catch { /* paliek līdzi izvietotais vai saglabātais plāns */ }
}
(async () => {
  await Promise.all([script('./progress/soli.js'), script('./progress/annotate.js')]);
  Object.assign(ui, await store.get('ui').catch(() => null));
  setPanelis({ on: true, visible: !document.hidden }); sync();
  if (ui.report?.done) ui.report = null;
  if (ui.view === 'report' && !ui.report || !['here', 'all', 'step', 'report'].includes(ui.view)) ui.view = 'step';
  data = await store.get('plan').catch(() => null) || null;
  await store.load(); compute(); render();
  await plan('./progress/data.json');
  // Bez atvērtas programmas versiju nolasa no izvietotās lapas.
  if (!ver) { try { ({ ver, commit } = await deployed()); } catch { /* nav tīkla */ } }
  await begin(); sync();
})();
