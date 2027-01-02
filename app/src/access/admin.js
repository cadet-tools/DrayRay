// DRYRAY ADMIN (#/panelis): pārskats, lietotāji, licences un sistēma. Tiesības pārbauda serveris (OWNER_EMAIL);
// šī lapa tikai rāda. Beta programmai sava sadaļa (#/beta). Nodarbību un dalībnieku datu serverī nav.
import { h, link } from '../shell/dom.js';
import { put, putRaw } from '../i18n.js';
import { confirmAction, setStatus } from '../ui.js';
import { APP_VERSION } from '../version.js';
import { call } from './licence.js';
import { day } from './home.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const raw = (tag, text, attrs = {}) => { const n = h(tag, attrs); putRaw(n, String(text)); return n; };
const button = (key, run, cls, attrs = {}) => { const b = t('button', key, { type: 'button', class: cls, ...attrs }); b.addEventListener('click', run); return b; };
const field = (id, key, node) => h('div', { class: 'field-row' }, t('label', key, { for: id }), node);
const select = (id, pairs) => h('select', { id }, ...pairs.map(([value, key]) => t('option', key, { value })));
const number = (id, value, max) => h('input', { id, type: 'number', min: 0, max, value });
const STATUSES = ['beta', 'other', 'pending', 'paused', 'expired', 'revoked', 'none'];
const TABS = ['overview', 'users', 'licences', 'system'];
let tab = 'overview'; // paliek, atgriežoties panelī

// Licences parametri: gan jaunam kodam, gan izsniegšanai lietotājam. Licence ir viena un pilna; jāizvēlas tikai termiņš.
export function terms(prefix) {
  const term = select(`${prefix}Term`, [['activation', 'lic.termActivation'], ['fixed', 'lic.termFixed'], ['forever', 'lic.termForever']]);
  const billing = select(`${prefix}Billing`, [['paid', 'lic.paid'], ['free', 'lic.free'], ['discount', 'lic.discount'], ['beta', 'lic.beta']]);
  const discount = number(`${prefix}Discount`, 0, 100), days = number(`${prefix}Days`, 365, 3660);
  const starts = h('input', { id: `${prefix}Starts`, type: 'date' }), ends = h('input', { id: `${prefix}Ends`, type: 'date' });
  const note = h('input', { id: `${prefix}Note`, type: 'text', maxlength: 200 });
  const daysRow = field(`${prefix}Days`, 'lic.days', days), startsRow = field(`${prefix}Starts`, 'lic.starts', starts), endsRow = field(`${prefix}Ends`, 'lic.ends', ends);
  const show = () => {
    daysRow.classList.toggle('hidden', term.value !== 'activation');
    for (const row of [startsRow, endsRow]) row.classList.toggle('hidden', term.value !== 'fixed');
  };
  term.addEventListener('change', show);
  // Beta licencei termiņš ir obligāts: piedāvā 90 dienas.
  billing.addEventListener('change', () => { if (billing.value === 'beta') { days.value = 90; if (term.value === 'forever') term.value = 'activation'; show(); } });
  show();
  // Datumi ir pilnas dienas šī datora laikā: no sākuma dienas 00:00 līdz beigu dienas beigām.
  const at = (input, time) => (input.value ? Date.parse(`${input.value}T${time}`) : 0);
  const value = () => ({ term: term.value, billing: billing.value, discount: Number(discount.value), days: Number(days.value), starts: at(starts, '00:00:00'), ends: at(ends, '23:59:59'), note: note.value });
  return {
    days, billing, value,
    fields: [field(`${prefix}Billing`, 'lic.billing', billing), field(`${prefix}Discount`, 'lic.discountField', discount),
      field(`${prefix}Term`, 'lic.term', term), daysRow, startsRow, endsRow, field(`${prefix}Note`, 'lic.note', note)]
  };
}

export function adminPanel(fail) {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const change = async (action, data, done = 'lic.saved') => {
    try { await call(action, data); setStatus(status, done, 'ok'); await load(); return true; } catch (error) { fail(status, error); return false; }
  };
  const item = (title, facts, extra, buttons, id) => h('section', { class: 'licence-row', 'data-id': id }, raw('b', title), h('p', { class: 'licence-facts' }, ...facts.filter(Boolean)), ...extra, h('div', { class: 'row' }, ...buttons.filter(Boolean)));
  const empty = () => t('p', 'adm.none', { class: 'note' });

  // Licences un kodi
  const create = terms('new');
  const email = h('input', { id: 'newEmail', type: 'email', maxlength: 254, autocomplete: 'off' });
  const form = h('form', { class: 'account-form', id: 'createForm' }, field('newEmail', 'lic.email', email), ...create.fields, t('button', 'lic.create', { type: 'submit', class: 'go' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      // Ar e-pastu licence gaida šīs adreses īpašnieka pieslēgšanos; bez e-pasta rodas kods.
      const { code } = await call('create', { ...create.value(), email: email.value.trim() });
      if (code) setStatus(status, 'lic.created', 'ok', { code });
      else { setStatus(status, 'lic.reserved', 'ok', { email: email.value.trim() }); email.value = ''; }
      await load();
    } catch (error) { fail(status, error); }
  });
  const fact = (key, date) => t('span', key, {}, { date: day(date) });
  // Termiņš: izsniegšanas, plānotā sākuma, aktivizācijas un beigu datums ir atsevišķi.
  const termFacts = (r) => [
    fact('lic.issued', r.created),
    r.term === 'fixed' ? fact('lic.from', r.starts) : null,
    r.term === 'activation' && !r.activated ? t('span', 'lic.afterFirst', {}, { n: r.days }) : null,
    r.activated ? fact('lic.activated', r.activated) : null,
    r.term === 'forever' ? t('span', 'lic.forever') : r.until === null ? null : fact('lic.until', r.until)
  ];
  const licenceRow = (r) => {
    const note = h('input', { type: 'text', maxlength: 200, value: r.note, class: 'licence-note', 'aria-label': 'note' });
    const reason = h('input', { type: 'text', maxlength: 200, class: 'licence-reason' });
    const who = r.email || r.reserved;
    return item(`DR-…-${r.hint}${who ? ` · ${who}` : ''}`, [
      t('span', `lic.${r.billing}`),
      r.billing === 'discount' ? t('span', 'lic.percent', {}, { n: r.discount }) : null,
      r.used ? null : t('span', r.reserved ? 'lic.waiting' : 'lic.unused'),
      ...termFacts(r),
      r.paid ? t('span', 'lic.isPaid') : null,
      r.paused ? t('span', 'lic.isPaused') : null,
      r.revoked ? t('span', 'lic.isRevoked') : null,
      r.revoked && r.reason ? raw('span', r.reason) : null
    ], [h('div', { class: 'row' }, note, button('adm.saveNote', () => change('change', { what: 'note', id: r.id, value: note.value }))),
      r.revoked ? null : h('label', { class: 'field-row' }, t('span', 'lic.reason'), reason)], [
      button(r.paid ? 'lic.unmarkPaid' : 'lic.markPaid', () => change('change', { what: 'paid', id: r.id, value: !r.paid })),
      r.term === 'forever' ? null : button('lic.extend', () => change('change', { what: 'extend', id: r.id, value: Number(create.days.value) })),
      r.term === 'forever' || r.billing === 'beta' ? null : button('lic.makeForever', async () => {
        if (await confirmAction({ title: 'dlg.foreverTitle', text: 'dlg.foreverText', ok: 'lic.makeForever', okClass: 'go' })) await change('change', { what: 'forever', id: r.id });
      }),
      button(r.paused ? 'lic.resume' : 'lic.pause', () => change('change', { what: 'pause', id: r.id, value: !r.paused })),
      // Pārveido pēc augšā izvēlētās apmaksas, atlaides un termiņa.
      r.billing === 'beta' ? button('lic.convert', async () => {
        if (create.billing.value === 'beta') { setStatus(status, 'lic.convertPick', 'warn'); return; }
        const { note: _, ...next } = create.value();
        if (await confirmAction({ title: 'dlg.convertTitle', text: 'dlg.convertText', ok: 'lic.convert', okClass: 'go' })) await change('change', { ...next, what: 'convert', id: r.id, value: next.billing });
      }) : null,
      button(r.revoked ? 'lic.restore' : 'lic.revoke', async () => {
        if (!r.revoked && !reason.value.trim()) { setStatus(status, 'lic.err.reason', 'warn'); reason.focus(); return; }
        if (r.revoked || await confirmAction({ title: 'dlg.revokeTitle', text: 'dlg.revokeText', ok: 'lic.revoke' })) await change('change', { what: 'revoke', id: r.id, value: !r.revoked, reason: reason.value });
      }, r.revoked ? null : 'danger')
    ], r.id);
  };

  // Izmēģinājumu noteikumi (visiem) un papildu izmēģinājumi (vienam lietotājam).
  const trialLimit = number('trialLimit', '', 1000), trialDays = number('trialDays', '', 3660);
  const rules = h('form', { class: 'account-form', id: 'trialForm' }, field('trialLimit', 'adm.trialLimit', trialLimit), field('trialDays', 'adm.trialDays', trialDays), t('button', 'adm.save', { type: 'submit' }));
  rules.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (trialLimit.value === '' || trialDays.value === '') { setStatus(status, 'lic.err.trialValue', 'warn'); return; }
    await change('trialSettings', { limit: Number(trialLimit.value), days: Number(trialDays.value) });
  });
  function trialGrant(u) {
    const uses = number('extraUses', 1, 1000), days = number('extraDays', 0, 3660);
    const box = h('form', { class: 'account-form', id: 'trialGrantForm' }, raw('h2', u.email || u.id), field('extraUses', 'adm.extraUses', uses),
      u.trial_ends ? field('extraDays', 'adm.extraDays', days) : null,
      h('div', { class: 'row' }, t('button', 'adm.trialGrant', { type: 'submit', class: 'go' }), button('common.cancel', () => grantBox.replaceChildren())));
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (await change('trialGrant', { id: u.id, uses: Number(uses.value), days: u.trial_ends ? Number(days.value) : 0 })) grantBox.replaceChildren();
    });
    grantBox.replaceChildren(box);
    grantBox.scrollIntoView({ block: 'nearest' });
  }

  // Lietotāji
  const grantBox = h('div', { id: 'grantBox' });
  function grantForm(u) {
    const g = terms('grant');
    const box = h('form', { class: 'account-form', id: 'grantForm' }, raw('h2', u.email || u.id), ...g.fields,
      h('div', { class: 'row' }, t('button', 'adm.grant', { type: 'submit', class: 'go' }), button('common.cancel', () => grantBox.replaceChildren())));
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (await change('grant', { id: u.id, ...g.value() }, 'adm.granted')) grantBox.replaceChildren();
    });
    grantBox.replaceChildren(box);
    grantBox.scrollIntoView({ block: 'nearest' });
  }
  const userRow = (u) => item(u.email || u.id, [
    t('span', `adm.st.${u.status}`),
    t('span', 'adm.trialsLeft', {}, { n: u.trialsLeft }),
    u.trial_ends ? t('span', 'adm.trialEnds', {}, { date: day(u.trial_ends) }) : null,
    t('span', 'adm.since', {}, { date: day(u.created) }),
    t('span', 'adm.seen', {}, { date: day(u.seen) }),
    t('span', 'adm.licences', {}, { n: u.licences }),
    u.blocked ? t('span', 'adm.isBlocked') : null,
    u.beta ? t('span', 'adm.isBeta') : null
  ], [], [
    button('adm.grant', () => grantForm(u), null, { class: 'grant' }),
    button('adm.trialGrant', () => trialGrant(u), null, { class: 'trial-grant' }),
    button(u.beta ? 'adm.unbeta' : 'adm.makeBeta', () => change('beta', { id: u.id, value: !u.beta })),
    button(u.blocked ? 'adm.unblock' : 'adm.block', async () => {
      if (u.blocked || await confirmAction({ title: 'dlg.blockTitle', text: 'dlg.blockText', ok: 'adm.block' })) await change('block', { id: u.id, value: !u.blocked });
    }, u.blocked ? null : 'danger')
  ], u.id);

  const search = h('input', { id: 'adminSearch', type: 'search', maxlength: 100, autocomplete: 'off' });
  const onlyBeta = h('input', { id: 'onlyBeta', type: 'checkbox' });
  const byStatus = select('userStatus', [['', 'adm.allStatuses'], ...STATUSES.map((x) => [x, `adm.st.${x}`])]);
  for (const node of [search, onlyBeta, byStatus]) node.addEventListener('change', () => { load(); });
  const filter = h('div', { id: 'adminFilter', class: 'account-form' }, field('adminSearch', 'adm.search', search), h('label', { class: 'check' }, onlyBeta, t('span', 'adm.onlyBeta')));
  const statusField = field('userStatus', 'adm.licenceStatus', byStatus);

  const list = h('div', { id: 'licenceList' }), users = h('div', { id: 'userList' });
  const total = h('p', { class: 'access-now', id: 'userTotal' });
  const usage = h('div', { id: 'usageList' });
  const figures = (id, rows) => h('dl', { class: 'beta-stats', id }, ...rows.flatMap(([key, n]) => [t('dt', key), raw('dd', n)]));
  const overview = h('div', { id: 'overviewFigures' }), system = h('div', { id: 'systemFigures' });
  // Pēdējās 30 dienas pa funkcijām, versijas saskaitītas kopā.
  const usageTable = (rows) => {
    if (!rows.length) return empty();
    const days = new Map();
    for (const r of rows) {
      const line = days.get(r.day) || {};
      line[r.feature] = (line[r.feature] || 0) + r.count;
      days.set(r.day, line);
    }
    return h('table', { class: 'usage' }, h('thead', {}, h('tr', {}, ...['day', 'app', 'series', 'lesson'].map((k) => t('th', `adm.${k}`)))),
      h('tbody', {}, ...[...days].map(([date, line]) => h('tr', {}, raw('td', date), raw('td', line.app || 0), raw('td', line.series || 0), raw('td', line.lesson || 0)))));
  };

  const sections = {
    overview: [overview, h('div', { class: 'row' }, link('#/beta', { class: 'btn-link', 'data-route': 'beta', id: 'betaLink' }))],
    users: [statusField, grantBox, total, users],
    licences: [t('h2', 'adm.newCode'), form, t('h2', 'adm.codes'), list, t('h2', 'adm.trialRules'), rules],
    system: [system, t('h2', 'adm.usage'), usage]
  };
  put(sections.overview[1].firstChild, 'nav.beta');
  const panes = Object.fromEntries(TABS.map((name) => [name, h('div', { class: 'admin-pane', id: `pane-${name}` }, ...sections[name])]));
  const tabs = TABS.map((name) => button(`adm.tab.${name}`, () => show(name), null, { role: 'tab', 'data-tab': name }));
  function show(name) {
    tab = name;
    for (const b of tabs) b.setAttribute('aria-selected', String(b.dataset.tab === name));
    for (const key of TABS) panes[key].classList.toggle('hidden', key !== name);
    filter.classList.toggle('hidden', name !== 'users' && name !== 'licences');
  }

  async function load() {
    try {
      const query = { q: search.value, beta: onlyBeta.checked };
      const [{ licences }, people, stats, all, beta, trial] = await Promise.all([call('list', query), call('users', { ...query, status: byStatus.value }), call('usage'), call('overview'), call('betaStats'), call('trialSettings')]);
      trialLimit.value = trial.limit; trialDays.value = trial.days;
      body.classList.remove('hidden');
      list.replaceChildren(...(licences.length ? licences.map(licenceRow) : [empty()]));
      users.replaceChildren(...(people.users.length ? people.users.map(userRow) : [empty()]));
      put(total, 'adm.total', { n: people.total });
      usage.replaceChildren(usageTable(stats.usage));
      overview.replaceChildren(
        t('h2', 'adm.users'), figures('userStats', [['adm.totalUsers', all.users.total], ['adm.week', all.users.week], ['adm.month', all.users.month], ['adm.blockedCount', all.users.blocked]]),
        t('h2', 'adm.codes'), figures('licenceStats', [['adm.activeLicences', all.licences.active], ['adm.expired', all.licences.expired], ['adm.pausedCount', all.licences.paused], ['adm.unusedCount', all.licences.unused]]),
        t('h2', 'adm.trialTitle'), figures('trialStats', [['adm.trialsUsed', all.trials.used], ['adm.trialUsers', all.trials.users], ['adm.trialSpent', all.trials.spent]]),
        t('h2', 'adm.betaTitle'), figures('betaStats', [['adm.testers', beta.testers.total], ['adm.week', beta.testers.week], ['adm.month', beta.testers.month], ['adm.active', beta.licences.active],
          ['adm.ending', beta.licences.ending], ['adm.expired', beta.licences.expired], ['adm.revokedCount', beta.licences.revoked], ['adm.unusedCount', beta.licences.unused]]));
      system.replaceChildren(figures('versions', [['adm.appVersion', APP_VERSION], ['adm.apiVersion', all.api]]), t('p', 'adm.dbOk', { class: 'status ok', id: 'dbStatus' }));
    } catch (error) {
      system.replaceChildren(t('p', 'adm.dbFail', { class: 'status bad', id: 'dbStatus' }));
      fail(status, error);
    }
  }

  const body = h('div', { class: 'hidden', id: 'adminBody' }, h('div', { class: 'row admin-tabs', role: 'tablist' }, ...tabs), filter, ...TABS.map((k) => panes[k]));
  show(tab);
  load();
  return [status, body];
}
