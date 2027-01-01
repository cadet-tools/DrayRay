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
const KNOWN = ['signIn', 'offline', 'code', 'wait', 'forbidden'];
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
  const show = (state) => {
    if (state.licence) put(info, state.licence.until === null ? `lic.${state.licence.role}` : `lic.${state.licence.role}Until`, { date: state.licence.until === null ? '' : day(state.licence.until) });
    else put(info, 'lic.trials', { n: state.trialsLeft });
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
  return [info, form, status, owner, t('p', 'lic.order', { class: 'note' }, { email: EMAIL })];
}

function panel() {
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const list = h('div', { id: 'licenceList' });
  const field = (id, key, node) => h('div', { class: 'field-row' }, t('label', key, { for: id }), node);
  const select = (id, keys) => h('select', { id }, ...keys.map(([value, key]) => t('option', key, { value })));
  const number = (id, value, max) => h('input', { id, type: 'number', min: 0, max, value });
  const role = select('newRole', [['leader', 'lic.roleLeader'], ['personal', 'lic.rolePersonal']]);
  const billing = select('newBilling', [['paid', 'lic.paid'], ['free', 'lic.free'], ['discount', 'lic.discount']]);
  const discount = number('newDiscount', 0, 100), days = number('newDays', 365, 3660);
  const note = h('input', { id: 'newNote', type: 'text', maxlength: 200 });
  const change = async (data) => {
    try { await call('change', data); setStatus(status, 'lic.saved', 'ok'); await load(); } catch (error) { fail(status, error); }
  };
  const row = (r) => {
    const button = (key, run, cls) => { const b = t('button', key, { type: 'button', class: cls }); b.addEventListener('click', run); return b; };
    const head = h('b'); putRaw(head, `${r.code}${r.email ? ` · ${r.email}` : ''}`);
    const facts = [t('span', r.role === 'leader' ? 'lic.roleLeader' : 'lic.rolePersonal'),
      t('span', `lic.${r.billing}`),
      r.billing === 'discount' ? t('span', 'lic.percent', {}, { n: r.discount }) : null,
      !r.used ? t('span', 'lic.unused') : r.until === '' ? t('span', 'lic.forever') : t('span', 'lic.until', {}, { date: day(r.until) }),
      r.paid ? t('span', 'lic.isPaid') : null,
      r.revoked ? t('span', 'lic.isRevoked') : null].filter(Boolean);
    const comment = h('small'); putRaw(comment, r.note || '');
    return h('section', { class: 'licence-row', 'data-code': r.code }, head, h('p', { class: 'licence-facts' }, ...facts), comment,
      h('div', { class: 'row' },
        button(r.paid ? 'lic.unmarkPaid' : 'lic.markPaid', () => change({ what: 'paid', code: r.code, value: !r.paid })),
        button('lic.extend', () => change({ what: 'extend', code: r.code, value: Number(days.value) })),
        button(r.revoked ? 'lic.restore' : 'lic.revoke', async () => {
          if (r.revoked || await confirmAction({ title: 'dlg.revokeTitle', text: 'dlg.revokeText', ok: 'lic.revoke' })) await change({ what: 'revoke', code: r.code, value: !r.revoked });
        }, r.revoked ? null : 'danger')));
  };
  async function load() {
    try {
      const { licences } = await call('list');
      form.classList.remove('hidden');
      list.replaceChildren(...licences.reverse().map(row));
    } catch (error) { fail(status, error); }
  }
  const form = h('form', { class: 'account-form hidden', id: 'createForm' },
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
  load();
  return [form, status, list];
}

export const LICENCE_VIEWS = { licence: guard(mine), panelis: guard(panel) };
