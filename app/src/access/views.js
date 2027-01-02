// „Mana licence” un īpašnieka panelis. Kurš ir īpašnieks, nosaka serveris, ne šī lapa.
import { EMAIL } from '../content/info.js';
import { currentUser } from '../account/auth.js';
import { h, link } from '../shell/dom.js';
import { getLang, put, putRaw } from '../i18n.js';
import { confirmAction, setStatus } from '../ui.js';
import { call, licenceReady, refresh } from './licence.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const action = (key, href) => { const a = link(href, { class: 'btn-link' }); put(a, key); return a; };
const day = (ms) => new Date(Number(ms)).toLocaleDateString(getLang() === 'lv' ? 'lv-LV' : 'en-GB');
const KNOWN = ['signIn', 'offline', 'code', 'wait', 'forbidden', 'term'];
const fail = (status, error) => setStatus(status, `lic.err.${KNOWN.includes(error.code) ? error.code : 'server'}`, 'bad');

// Lapas, kam vajag serveri un pieteikšanos.
const guard = (page) => () => {
  if (!licenceReady()) return [h('p', {}, t('span', 'common.wip', { class: 'wip' })), t('p', 'lic.notReady', { class: 'note' })];
  if (!currentUser()) return [t('p', 'lic.signIn', { class: 'note' }), h('div', { class: 'row' }, action('nav.pieteikties', '#/pieteikties'))];
  return page();
};

function mine() {
  const status = h('p', { class: 'status', role: 'status', id: 'licenceStatus' });
  const info = h('p', { class: 'access-now', id: 'licenceInfo' });
  const owner = h('div', { class: 'row' });
  const tester = t('p', 'lic.tester', { class: 'note hidden', id: 'testerNote' });
  const show = (state) => {
    if (state.licence?.beta) put(info, 'lic.betaUntil', { date: day(state.licence.until) });
    else if (state.licence) put(info, state.licence.until === null ? `lic.${state.licence.role}` : `lic.${state.licence.role}Until`, { date: state.licence.until === null ? '' : day(state.licence.until) });
    else put(info, 'lic.trials', { n: state.trialsLeft });
    tester.classList.toggle('hidden', !state.beta);
    owner.replaceChildren(...(state.owner ? [action('nav.panelis', '#/panelis')] : []));
  };
  const input = h('input', { id: 'licenceCode', type: 'text', maxlength: 24, autocomplete: 'off', spellcheck: 'false' });
  const form = h('form', { class: 'account-form', id: 'redeemForm' },
    h('div', { class: 'field-row' }, t('label', 'lic.code', { for: 'licenceCode' }), input),
    t('button', 'lic.redeem', { type: 'submit', class: 'go' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    setStatus(status, null);
    try { show(await refresh('redeem', { code: input.value })); input.value = ''; setStatus(status, 'lic.redeemed', 'ok'); } catch (error) { fail(status, error); }
  });
  refresh().then(show, (error) => fail(status, error));
  return [info, tester, form, status, owner, t('p', 'lic.order', { class: 'note' }, { email: EMAIL })];
}

function panel() {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const list = h('div', { id: 'licenceList' });
  const field = (id, key, node) => h('div', { class: 'field-row' }, t('label', key, { for: id }), node);
  const select = (id, keys) => h('select', { id }, ...keys.map(([value, key]) => t('option', key, { value })));
  const number = (id, value, max) => h('input', { id, type: 'number', min: 0, max, value });
  const role = select('newRole', [['leader', 'lic.roleLeader'], ['personal', 'lic.rolePersonal']]);
  const billing = select('newBilling', [['paid', 'lic.paid'], ['free', 'lic.free'], ['discount', 'lic.discount'], ['beta', 'lic.beta']]);
  const discount = number('newDiscount', 0, 100), days = number('newDays', 365, 3660);
  const note = h('input', { id: 'newNote', type: 'text', maxlength: 200 });
  const button = (key, run, cls) => { const b = t('button', key, { type: 'button', class: cls }); b.addEventListener('click', run); return b; };
  const change = async (action, data) => {
    try { await call(action, data); setStatus(status, 'lic.saved', 'ok'); await load(); } catch (error) { fail(status, error); }
  };
  const item = (title, facts, note, buttons, id) => {
    const head = h('b'); putRaw(head, title);
    const comment = h('small'); putRaw(comment, note || '');
    return h('section', { class: 'licence-row', 'data-id': id }, head, h('p', { class: 'licence-facts' }, ...facts.filter(Boolean)), comment, h('div', { class: 'row' }, ...buttons));
  };
  const licenceRow = (r) => item(`DR-…-${r.hint}${r.email ? ` · ${r.email}` : ''}`, [
    t('span', r.role === 'leader' ? 'lic.roleLeader' : 'lic.rolePersonal'),
    t('span', `lic.${r.billing}`),
    r.billing === 'discount' ? t('span', 'lic.percent', {}, { n: r.discount }) : null,
    !r.used ? t('span', 'lic.unused') : r.until === null ? t('span', 'lic.forever') : t('span', 'lic.until', {}, { date: day(r.until) }),
    r.paid ? t('span', 'lic.isPaid') : null,
    r.revoked ? t('span', 'lic.isRevoked') : null
  ], r.note, [
    button(r.paid ? 'lic.unmarkPaid' : 'lic.markPaid', () => change('change', { what: 'paid', id: r.id, value: !r.paid })),
    button('lic.extend', () => change('change', { what: 'extend', id: r.id, value: Number(days.value) })),
    button(r.revoked ? 'lic.restore' : 'lic.revoke', async () => {
      if (r.revoked || await confirmAction({ title: 'dlg.revokeTitle', text: 'dlg.revokeText', ok: 'lic.revoke' })) await change('change', { what: 'revoke', id: r.id, value: !r.revoked });
    }, r.revoked ? null : 'danger')
  ], r.id);
  const userRow = (u) => item(u.email || u.id, [
    t('span', 'adm.since', {}, { date: day(u.created) }),
    t('span', 'adm.seen', {}, { date: day(u.seen) }),
    t('span', 'adm.licences', {}, { n: u.licences }),
    t('span', 'adm.trials', {}, { n: u.trials }),
    u.blocked ? t('span', 'adm.isBlocked') : null,
    u.beta ? t('span', 'adm.isBeta') : null
  ], '', [
    button(u.beta ? 'adm.unbeta' : 'adm.makeBeta', () => change('beta', { id: u.id, value: !u.beta })),
    button(u.blocked ? 'adm.unblock' : 'adm.block', async () => {
      if (u.blocked || await confirmAction({ title: 'dlg.blockTitle', text: 'dlg.blockText', ok: 'adm.block' })) await change('block', { id: u.id, value: !u.blocked });
    }, u.blocked ? null : 'danger')
  ], u.id);
  const empty = () => t('p', 'adm.none', { class: 'note' });

  const search = h('input', { id: 'adminSearch', type: 'search', maxlength: 100, autocomplete: 'off' });
  search.addEventListener('change', () => { load(); });
  const onlyBeta = h('input', { id: 'onlyBeta', type: 'checkbox' });
  onlyBeta.addEventListener('change', () => { load(); });
  const betaStats = h('dl', { class: 'beta-stats', id: 'betaStats' });
  // Beta licencei termiņš ir obligāts: piedāvā 90 dienas.
  billing.addEventListener('change', () => { if (billing.value === 'beta') days.value = 90; });
  const figures = (s) => [['adm.testers', s.testers.total], ['adm.week', s.testers.week], ['adm.month', s.testers.month], ['adm.active', s.licences.active],
    ['adm.ending', s.licences.ending], ['adm.expired', s.licences.expired], ['adm.revokedCount', s.licences.revoked], ['adm.unusedCount', s.licences.unused]]
    .flatMap(([key, n]) => { const value = h('dd'); putRaw(value, String(n)); return [t('dt', key), value]; });
  const total = h('p', { class: 'access-now', id: 'userTotal' });
  const usage = h('div', { id: 'usageList' });
  const users = h('div', { id: 'userList' });
  // Pēdējās 30 dienas pa funkcijām, versijas saskaitītas kopā.
  const usageTable = (rows) => {
    if (!rows.length) return empty();
    const days = new Map();
    for (const r of rows) {
      const line = days.get(r.day) || {};
      line[r.feature] = (line[r.feature] || 0) + r.count;
      days.set(r.day, line);
    }
    const cell = (text) => { const n = h('td'); putRaw(n, String(text)); return n; };
    return h('table', { class: 'usage' }, h('thead', {}, h('tr', {}, ...['day', 'app', 'series', 'lesson'].map((k) => t('th', `adm.${k}`)))),
      h('tbody', {}, ...[...days].map(([date, line]) => h('tr', {}, cell(date), cell(line.app || 0), cell(line.series || 0), cell(line.lesson || 0)))));
  };
  async function load() {
    try {
      const filter = { q: search.value, beta: onlyBeta.checked };
      const [{ licences }, people, stats, beta] = await Promise.all([call('list', filter), call('users', filter), call('usage'), call('betaStats')]);
      betaStats.replaceChildren(...figures(beta));
      body.classList.remove('hidden');
      list.replaceChildren(...(licences.length ? licences.map(licenceRow) : [empty()]));
      users.replaceChildren(...(people.users.length ? people.users.map(userRow) : [empty()]));
      put(total, 'adm.total', { n: people.total });
      usage.replaceChildren(usageTable(stats.usage));
    } catch (error) { fail(status, error); }
  }
  const form = h('form', { class: 'account-form', id: 'createForm' },
    field('newRole', 'lic.role', role), field('newBilling', 'lic.billing', billing), field('newDiscount', 'lic.discountField', discount),
    field('newDays', 'lic.days', days), field('newNote', 'lic.note', note),
    t('button', 'lic.create', { type: 'submit', class: 'go' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const { code } = await call('create', { role: role.value, billing: billing.value, discount: Number(discount.value), days: Number(days.value), note: note.value });
      setStatus(status, 'lic.created', 'ok', { code });
      await load();
    } catch (error) { fail(status, error); }
  });
  const body = h('div', { class: 'hidden', id: 'adminBody' },
    t('h2', 'adm.newCode'), form,
    t('h2', 'adm.find'), field('adminSearch', 'adm.search', search),
    h('label', { class: 'check' }, onlyBeta, t('span', 'adm.onlyBeta')),
    t('h2', 'adm.betaTitle'), betaStats,
    t('h2', 'adm.codes'), list,
    t('h2', 'adm.users'), total, users,
    t('h2', 'adm.usage'), usage);
  load();
  return [status, body];
}

export const LICENCE_VIEWS = { licence: guard(mine), panelis: guard(panel) };
