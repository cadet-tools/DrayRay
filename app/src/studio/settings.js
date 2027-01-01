// Studio sadaļa „Iestatījumi”: loga vai kopīgie iestatījumi (pēc tā, no kurienes Studio atvērts), iestatījumu līmeņi,
// aprīkojuma pārskats un iestatījumu profili. Savu iestatījumu kopiju nerada: spiež tās pašas vadīklas, kas ir logā un treniņa iestatījumos.
import { CONTROL_SHEETS, applies, controlHits } from '../control/scope.js';
import { put, putRaw, t } from '../i18n.js';
import { PROFILE_MAX, PROFILE_NAME, cleanProfile, profiles, sameValues, valuesFrom } from '../scenarios/profiles.js';
import { h } from '../shell/dom.js';
import { loadSaved } from '../storage.js';
import { confirmBox } from './confirm.js';
import { applyProfile, currentRole, currentSession } from './start.js';

const view = { name: '', message: null };

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const raw = (tag, text, attrs) => { const n = h(tag, attrs); putRaw(n, text); return n; };
const button = (key, onClick, attrs = {}) => { const b = tx('button', key, { type: 'button', ...attrs }); b.addEventListener('click', onClick); return b; };
const el = (id) => document.getElementById(id);
const shown = (node, root) => { for (let n = node; n && n !== root; n = n.parentElement) if (n.classList.contains('hidden')) return false; return true; };

// ---------- Šis logs ----------
const WINDOW = ['target-select', 'laser-select', 'mode-toggle', 'around-toggle', 'release-toggle', 'release-sec', 'masks-toggle', 'trace-toggle', 'zone-reset', 'mask-clear'];

export const windowOf = (participant) => (participant && currentSession()?.shooters.find((s) => s.index === participant)) || null;

// Vadīklas spogulis: rāda oriģināla stāvokli un izmaiņu nodod tam.
function mirror(source, key, redraw) {
  const later = () => setTimeout(() => redraw(key), 80); // logs uzrakstu maina nākamajā kadrā
  const common = { 'data-key': key, disabled: source.disabled };
  if (source.tagName === 'BUTTON') {
    const pressed = source.getAttribute('aria-pressed');
    const b = raw('button', source.textContent, { ...common, type: 'button', class: source.classList.contains('on') ? 'on' : false, ...(pressed ? { 'aria-pressed': pressed } : {}) });
    b.addEventListener('click', () => { source.click(); later(); });
    return b;
  }
  const copy = source.cloneNode(true);
  copy.removeAttribute('class');
  copy.setAttribute('data-key', key);
  copy.value = source.value;
  copy.addEventListener('change', () => { source.value = copy.value; source.dispatchEvent(new Event('change', { bubbles: true })); later(); });
  return copy;
}

function windowSection(participant, shooter, redraw, toControl) {
  const root = shooter.root.querySelector('.details');
  const rows = WINDOW.map((name) => root.querySelector(`.${name}`)).filter((n) => n && shown(n, root)).map((source, i) => {
    const label = source.closest('.field')?.querySelector('span')?.textContent;
    const control = mirror(source, `win-${WINDOW.find((c) => source.classList.contains(c))}`, redraw);
    return label ? h('label', { class: 'sc-field', for: `stWin${i}` }, raw('span', label), (control.id = `stWin${i}`, control)) : control;
  });
  const sheets = CONTROL_SHEETS.filter((k) => applies(k, participant)).map((k) => (k ? t('studio.ctl.sheet', { n: k }) : t('studio.ctl.universal')));
  return h('section', { class: 'studio-panel st-window' }, tx('h2', 'st.window', {}, { n: participant }),
    shooter.isActive ? tx('p', 'win.locked', { class: 'note' }) : null,
    h('div', { class: 'st-grid' }, ...rows),
    tx('p', 'st.windowMore', { class: 'note' }),
    h('p', {}, tx('b', 'win.controlSheetsHere'), ' ', raw('span', sheets.join(', '))),
    button('studio.tabControl', toControl, { 'data-key': 'st-control' }));
}

// ---------- Kopīgie ----------
const GROUPS = [['aroundSet', 'set.around', 'set.aroundHint'], ['masksSet', 'set.masks', 'set.masksHint'], ['turnSet', 'set.turn', 'set.turnHint'], ['ctlHitsSet', 'set.ctlHits', 'set.ctlHitsHint']];

function commonSection(redraw) {
  return h('section', { class: 'studio-panel' }, tx('h2', 'st.common'), tx('p', 'st.commonHint', { class: 'note' }),
    h('div', { class: 'st-grid' },
      ...GROUPS.map(([id, label, hint]) => h('div', { class: 'sc-field' }, tx('span', label),
        h('div', { class: 'choices', role: 'group', 'aria-label': t(label) }, ...[...el(id).children].map((b, i) => mirror(b, `${id}${i}`, redraw))),
        tx('small', hint, { class: 'sc-sub' }))),
      h('div', { class: 'sc-field' }, tx('span', 'set.guides'), mirror(el('guidesBtn'), 'guides', redraw), tx('small', 'set.guidesHint', { class: 'sc-sub' }))));
}

// ---------- Kas ko nosaka ----------
// here: līmenis, kuru šajā skatā maina.
function levelsSection(here) {
  const rows = ['program', 'mode', 'scenario', 'lesson', 'window'].map((id, i) => h('li', { class: id === here ? 'on' : false },
    h('b', {}, `${i + 1}. `, tx('span', `st.lv.${id}`)), tx('span', `st.lv.${id}About`), id === here ? tx('span', 'st.lv.here', { class: 'sc-tag' }) : null));
  return h('details', { class: 'studio-panel st-levels' }, tx('summary', 'st.levels'), h('ol', {}, ...rows), tx('p', 'st.levelsRule', { class: 'note' }));
}

// ---------- Aprīkojums ----------
const cameraType = (v) => t(v === 'ir' ? 'cams.irShort' : 'cams.webShort');

function equipmentSection(dialog) {
  const session = currentSession(), { setup } = loadSaved(), leader = currentRole() === 'instructor';
  const used = session?.setup;
  const positions = used ? session.shooters.length : leader ? setup.shooterCount || 2 : 1;
  const cameras = used ? session.cameras?.length || used.cameraCount || 1 : leader ? setup.cameraCount || 1 : 1;
  const own = CONTROL_SHEETS.slice(1, positions + 1);
  const rows = [
    ['st.eq.cameras', `${cameras} · ${cameraType(used?.cameraProfile || setup.cameraProfile)}`],
    ['st.eq.positions', String(positions)],
    ['st.eq.detection', t((used?.detectionMode || setup.detectionMode) === 'manual' ? 'sc.detect.manual' : 'sc.detect.auto')],
    ['st.eq.sheets', t('st.eq.sheetsValue', { a: own[0], b: own[own.length - 1], n: own.length })],
    ['st.eq.hits', String(controlHits())]
  ];
  const go = !dialog && leader ? h('a', { class: 'btn', href: '#/aprikojums' }, tx('span', 'st.eq.change')) : null;
  return h('section', { class: 'studio-panel sc-results' }, tx('h2', 'st.equipment'), tx('p', used ? 'st.eq.now' : 'st.eq.next', { class: 'note' }),
    h('dl', {}, ...rows.flatMap(([key, value]) => [tx('dt', key), raw('dd', value)])), go);
}

// ---------- Profili ----------
const say = (key, params, bad = false) => { view.message = { key, params, bad }; };

function profileSection(redraw) {
  const now = valuesFrom(loadSaved()), all = profiles.list().sort((a, b) => a.name.localeCompare(b.name));
  const busy = !!currentSession();
  const message = view.message && tx('p', view.message.key, { class: `sc-msg${view.message.bad ? ' bad' : ''}`, role: 'status' }, view.message.params);
  view.message = null;

  const name = h('input', { type: 'text', maxlength: PROFILE_NAME, value: view.name, 'data-key': 'st-name', autocomplete: 'off' });
  name.addEventListener('input', () => { view.name = name.value; });
  const store = (profile, done) => {
    const saved = profiles.put(profile);
    say(saved ? done : all.length >= PROFILE_MAX ? 'st.pr.full' : 'sc.imp.storage', { name: profile.name, n: PROFILE_MAX }, !saved);
    return saved;
  };
  const add = button('st.pr.save', () => {
    const profile = cleanProfile({ name: name.value, values: now });
    if (!profile.name) say('st.pr.needName', {}, true);
    else if (all.some((p) => p.name.toLowerCase() === profile.name.toLowerCase())) say('st.pr.sameName', { name: profile.name }, true);
    else if (store(profile, 'st.pr.saved')) view.name = '';
    redraw('st-name');
  }, { 'data-key': 'st-save', class: 'go' });

  const rows = all.map((p) => {
    const active = sameValues(p.values, now);
    return h('li', { class: active ? 'on' : false, 'data-profile': p.id },
      h('b', {}, p.name), active ? tx('span', 'st.pr.active', { class: 'sc-tag' }) : null,
      raw('span', [cameraType(p.values.cameraProfile), t(p.values.detectionMode === 'manual' ? 'sc.detect.manual' : 'sc.detect.auto'),
        `${t('set.around')}: ${t(p.values.ui.around ? 'set.aroundOn' : 'set.aroundOff')}`].join(' · '), { class: 'sc-sub' }),
      h('div', { class: 'sc-actions' },
        button('st.pr.apply', () => { applyProfile(p.values); say('st.pr.applied', { name: p.name }); redraw(`st-apply-${p.id}`); }, { 'data-key': `st-apply-${p.id}`, disabled: busy || active }),
        button('st.pr.update', async () => {
          if (!await confirmBox('st.pr.updateAsk', 'st.pr.update', { name: p.name })) return;
          store({ ...p, values: now }, 'st.pr.saved');
          redraw(`st-update-${p.id}`);
        }, { 'data-key': `st-update-${p.id}`, disabled: active }),
        button('sc.delete', async () => {
          if (!await confirmBox('st.pr.deleteAsk', 'sc.delete', { name: p.name })) return;
          if (profiles.remove(p.id)) say('st.pr.deleted', { name: p.name }); else say('sc.imp.storage', {}, true);
          redraw('st-name');
        }, { 'data-key': `st-delete-${p.id}` })));
  });
  return h('section', { class: 'studio-panel st-profiles' }, tx('h2', 'st.profiles'), tx('p', 'st.pr.hint', { class: 'note' }), message,
    rows.length ? h('ul', { class: 'st-list' }, ...rows) : tx('p', 'st.pr.none'),
    busy && rows.length ? tx('p', 'st.pr.busy', { class: 'note' }) : null,
    h('div', { class: 'sc-filters' }, h('label', { class: 'sc-field' }, tx('span', 'st.pr.name'), name), add));
}

// participant: loga numurs; bez tā kopīgais skats. scope ļauj no loga skata pāriet uz kopīgo un atpakaļ.
export function settingsPanel({ participant, scope, setScope, redraw, dialog, toControl }) {
  const shooter = windowOf(participant);
  const own = shooter && scope !== 'common';
  const context = h('div', { class: 'st-context' },
    own ? tx('p', 'st.fromWindow', { class: 'studio-context' }, { n: participant }) : tx('p', currentRole() === 'instructor' ? 'st.fromLeader' : 'st.fromSolo', { class: 'studio-context' }),
    shooter ? button(own ? 'st.showCommon' : 'st.showWindow', () => { setScope(own ? 'common' : 'window'); redraw('st-scope'); }, { 'data-key': 'st-scope' }) : null);
  if (shooter && !own) put(context.lastChild, 'st.showWindow', { n: participant });
  return own
    ? [context, windowSection(participant, shooter, redraw, toControl), levelsSection('window')]
    : [context, commonSection(redraw), profileSection(redraw), equipmentSection(dialog), levelsSection('program')];
}
