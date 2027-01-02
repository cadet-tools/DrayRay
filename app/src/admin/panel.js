// DRYRAY ADMIN savā adresē: septiņas sadaļas pēc apstiprinātā maketa. Tiesības pārbauda serveris; te tikai rāda.
// Serverī nav nodarbību dalībnieku datu, treniņu rezultātu un attēlu.
import { h, link } from '../shell/dom.js';
import { put } from '../i18n.js';
import { confirmAction, setStatus } from '../ui.js';
import { APP_VERSION } from '../version.js';
import { call } from '../access/licence.js';
import { terms } from '../access/admin.js';
import { betaAdmin } from '../access/betaAdmin.js';
import { fail } from '../access/fail.js';
import { action, button, card, chip, date, dateTime, field, loader, note, raw, select, t, table } from './ui.js';

const DAY = 86400000;
const STATUSES = ['beta', 'other', 'pending', 'paused', 'expired', 'revoked', 'none'];
const TONE = { beta: 'ok', other: 'ok', pending: 'warn', paused: 'warn', expired: 'bad', revoked: 'bad', none: '' };
export const PAGES = ['parskats', 'lietotaji', 'licences', 'izmeginajumi', 'beta', 'statistika', 'sistema'];
let focus = ''; // meklējamais, atverot Licences no pārskata

const figure = (key, value, sub, params) => h('div', { class: 'a-figure' }, t('span', key), raw('b', value), sub ? t('small', sub, {}, params) : null);
const figures = (id, rows) => h('dl', { class: 'beta-stats', id }, ...rows.flatMap(([key, n]) => [t('dt', key), raw('dd', n)]));
const who = (email, id) => [raw('b', email || id, { class: 'a-who' }), email && id ? raw('small', `${id.slice(0, 7)}…${id.slice(-3)}`, { title: id }) : null];

// ---------- Licenču darbības (tās pašas, kas servera „create”, „grant” un „change”) ----------
function createForm(status, run, { beta = false } = {}) {
  const g = terms(beta ? 'beta' : 'new');
  if (beta) { g.billing.value = 'beta'; g.billing.dispatchEvent(new Event('change')); }
  const prefix = beta ? 'beta' : 'new';
  const email = h('input', { id: `${prefix}Email`, type: 'email', maxlength: 254, autocomplete: 'off', required: beta });
  const form = h('form', { class: 'account-form', id: beta ? 'betaForm' : 'createForm' }, field(`${prefix}Email`, beta ? 'adm.testerEmail' : 'lic.email', email), ...g.fields,
    t('button', beta ? 'adm.addByEmail' : 'lic.create', { type: 'submit', class: 'go' }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const address = email.value.trim();
    // Ar e-pastu licence gaida šīs adreses īpašnieka pieslēgšanos; bez e-pasta rodas kods, ko rāda tikai vienreiz.
    const done = await run('create', { ...g.value(), email: address });
    if (!done) return;
    if (done.code) setStatus(status, 'lic.created', 'ok', { code: done.code });
    else { setStatus(status, 'lic.reserved', 'ok', { email: address }); email.value = ''; }
  });
  return { form, terms: g };
}

const licenceState = (r) => (r.revoked ? ['adm.st.revoked', 'bad'] : r.paused ? ['adm.st.paused', 'warn']
  : !r.used ? [r.reserved ? 'lic.waiting' : 'lic.unused', ''] : r.until !== null && r.until <= Date.now() ? ['adm.st.expired', 'bad']
    : (r.term === 'fixed' && r.starts > Date.now()) || (r.term === 'activation' && !r.activated) ? ['adm.st.pending', 'warn'] : ['adm.stateActive', 'ok']);

function licenceDetail(r, status, run, convertTerms) {
  const noteInput = h('input', { type: 'text', maxlength: 200, value: r.note, class: 'licence-note', 'aria-label': 'note' });
  const reason = h('input', { type: 'text', maxlength: 200, class: 'licence-reason' });
  const days = h('input', { type: 'number', min: 1, max: 3660, value: 30, class: 'licence-days' });
  const change = (data) => run('change', { id: r.id, ...data });
  const fact = (key, params) => t('span', key, {}, params);
  return [
    h('p', { class: 'licence-facts' }, ...[fact('lic.issued', { date: date(r.created) }), r.term === 'fixed' ? fact('lic.from', { date: date(r.starts) }) : null,
      r.term === 'activation' && !r.activated ? fact('lic.afterFirst', { n: r.days }) : null, r.activated ? fact('lic.activated', { date: date(r.activated) }) : null,
      r.discount ? fact('lic.percent', { n: r.discount }) : null, r.paid ? fact('lic.isPaid') : null, r.revoked && r.reason ? raw('span', r.reason) : null].filter(Boolean)),
    h('div', { class: 'row' }, noteInput, button('adm.saveNote', () => change({ what: 'note', value: noteInput.value }))),
    r.term === 'forever' ? null : h('div', { class: 'row' }, h('label', { class: 'field-row' }, t('span', 'lic.days'), days), button('lic.extend', () => change({ what: 'extend', value: Number(days.value) }), 'extend')),
    r.revoked ? null : h('label', { class: 'field-row' }, t('span', 'lic.reason'), reason),
    h('div', { class: 'row' },
      button(r.paid ? 'lic.unmarkPaid' : 'lic.markPaid', () => change({ what: 'paid', value: !r.paid })),
      r.term === 'forever' || r.billing === 'beta' ? null : button('lic.makeForever', async () => {
        if (await confirmAction({ title: 'dlg.foreverTitle', text: 'dlg.foreverText', ok: 'lic.makeForever', okClass: 'go' })) await change({ what: 'forever' });
      }),
      button(r.paused ? 'lic.resume' : 'lic.pause', () => change({ what: 'pause', value: !r.paused })),
      // Beta licenci pārveido pēc formā „Jauna licence” izvēlētās apmaksas un termiņa.
      r.billing === 'beta' ? button('lic.convert', async () => {
        if (convertTerms.billing.value === 'beta') { setStatus(status, 'lic.convertPick', 'warn'); return; }
        const { note: _, ...next } = convertTerms.value();
        if (await confirmAction({ title: 'dlg.convertTitle', text: 'dlg.convertText', ok: 'lic.convert', okClass: 'go' })) await change({ ...next, what: 'convert', value: next.billing });
      }) : null,
      button(r.revoked ? 'lic.restore' : 'lic.revoke', async () => {
        if (!r.revoked && !reason.value.trim()) { setStatus(status, 'lic.err.reason', 'warn'); reason.focus(); return; }
        if (r.revoked || await confirmAction({ title: 'dlg.revokeTitle', text: 'dlg.revokeText', ok: 'lic.revoke' })) await change({ what: 'revoke', value: !r.revoked, reason: reason.value });
      }, r.revoked ? 'revoke' : 'revoke danger'))
  ];
}

// ---------- Lietotāja darbības ----------
function userDetail(u, status, run) {
  const box = h('div', { class: 'a-sub' });
  const grant = () => {
    const g = terms('grant');
    const form = h('form', { class: 'account-form', id: 'grantForm' }, ...g.fields,
      h('div', { class: 'row' }, t('button', 'adm.grant', { type: 'submit', class: 'go' }), button('common.cancel', () => box.replaceChildren())));
    form.addEventListener('submit', async (e) => { e.preventDefault(); await run('grant', { id: u.id, ...g.value() }, 'adm.granted'); });
    box.replaceChildren(form);
  };
  const trial = () => {
    const uses = h('input', { id: 'extraUses', type: 'number', min: 0, max: 1000, value: 1 }), days = h('input', { id: 'extraDays', type: 'number', min: 0, max: 3660, value: 0 });
    const form = h('form', { class: 'account-form', id: 'trialGrantForm' }, field('extraUses', 'adm.extraUses', uses), u.trial_ends ? field('extraDays', 'adm.extraDays', days) : null,
      h('div', { class: 'row' }, t('button', 'adm.trialGrant', { type: 'submit', class: 'go' }), button('common.cancel', () => box.replaceChildren())));
    form.addEventListener('submit', async (e) => { e.preventDefault(); await run('trialGrant', { id: u.id, uses: Number(uses.value), days: u.trial_ends ? Number(days.value) : 0 }); });
    box.replaceChildren(form);
  };
  return [
    h('p', { class: 'licence-facts' }, t('span', 'adm.since', {}, { date: date(u.created) }), t('span', 'adm.licences', {}, { n: u.licences }),
      u.trial_ends ? t('span', 'adm.trialEnds', {}, { date: date(u.trial_ends) }) : null),
    h('div', { class: 'row' }, button('adm.grant', grant, 'grant'), button('adm.trialGrant', trial, 'trial-grant'),
      button(u.beta ? 'adm.unbeta' : 'adm.makeBeta', () => run('beta', { id: u.id, value: !u.beta }), 'beta-toggle'),
      button(u.blocked ? 'adm.unblock' : 'adm.block', async () => {
        if (u.blocked || await confirmAction({ title: 'dlg.blockTitle', text: 'dlg.blockText', ok: 'adm.block' })) await run('block', { id: u.id, value: !u.blocked });
      }, u.blocked ? 'block' : 'block danger')),
    box
  ];
}

const userStatus = (u) => [chip(`adm.st.${u.status}`, TONE[u.status]), u.blocked ? chip('adm.isBlocked', 'bad') : null];

// ---------- Sadaļas ----------
const pages = {
  parskats(status, box) {
    return loader(box, () => Promise.all([call('overview'), call('dashboard'), call('betaStats')]), ([all, d, beta]) => {
      const extend = (r) => button('lic.extend', () => { focus = r.email || r.reserved || ''; location.hash = '#/licences'; });
      const left = (until) => Math.max(0, Math.ceil((until - Date.now()) / DAY));
      const bars = [['adm.activeLicences', d.status.active, 'ok'], ['adm.pendingCount', d.status.pending, 'warn'], ['adm.pausedCount', d.status.paused, 'warn'],
        ['adm.expired', d.status.expired, 'bad'], ['adm.revokedLicences', d.status.revoked, 'bad'], ['adm.unusedCount', d.status.unused, '']];
      const most = Math.max(1, ...bars.map((x) => x[1]));
      return [
        h('div', { class: 'a-figures', id: 'overviewFigures' },
          figure('adm.users', all.users.total, 'adm.newWeek', { n: d.newUsers }),
          figure('adm.activeLicences', d.status.active, 'adm.endingSoon', { n: d.ending.length }),
          figure('adm.trialsUsed', all.trials.used, 'adm.trialsSpent', { n: all.trials.spent }),
          figure('adm.testers', beta.testers.total, 'adm.testersWeek', { n: beta.testers.week })),
        h('div', { class: 'a-cols' },
          card('adm.endingTitle', table('endingList', ['adm.user', 'lic.billing', 'adm.ends', 'adm.left', null], d.ending.map((r) => ({
            cells: [raw('span', r.email || r.reserved || '–'), t('span', `lic.${r.billing}`), raw('span', date(r.until)), chip('adm.daysLeft', left(r.until) <= 1 ? 'bad' : 'warn', { n: left(r.until) }), extend(r)] })), 'adm.noEnding')),
          card('adm.statusTitle', h('div', { class: 'a-bars', id: 'statusBars' }, ...bars.map(([key, n, tone]) => h('div', { class: 'a-bar' }, t('span', key),
            h('i', {}, h('u', { class: tone, style: `width:${Math.round((n / most) * 100)}%` })), raw('b', n)))))),
        h('div', { class: 'a-cols' },
          card('adm.betaTitle', table('surveyFigures', ['adm.survey', 'adm.submitted', 'adm.waiting'], d.surveys.map((s) => ({ cells: [raw('span', s.title), raw('span', s.answers), raw('span', s.waiting)] })), 'adm.noSurveys')),
          card('adm.systemTitle', systemRows(all.api)))
      ];
    });
  },

  lietotaji(status, box) {
    const search = h('input', { id: 'adminSearch', type: 'search', maxlength: 100, autocomplete: 'off' });
    const onlyBeta = h('input', { id: 'onlyBeta', type: 'checkbox' });
    const byStatus = select('userStatus', [['', 'adm.allStatuses'], ...STATUSES.map((x) => [x, `adm.st.${x}`])]);
    const list = h('div');
    const reload = loader(list, () => call('users', { q: search.value, beta: onlyBeta.checked, status: byStatus.value }), (r) => [
      t('p', 'adm.total', { class: 'note', id: 'userTotal' }, { n: r.total }),
      card(null, table('userList', ['adm.user', 'adm.licenceStatus', 'adm.trialsCol', 'adm.seenCol'], r.users.map((u) => ({
        attrs: { 'data-id': u.id }, cells: [who(u.email, u.id), userStatus(u), raw('span', u.trialsLeft), raw('span', date(u.seen))], detail: () => userDetail(u, status, action(status, reload)) }))))]);
    for (const node of [search, onlyBeta, byStatus]) node.addEventListener('change', () => reload());
    box.replaceChildren(h('div', { class: 'a-filters' }, field('adminSearch', 'adm.search', search), field('userStatus', 'adm.licenceStatus', byStatus), h('label', { class: 'check' }, onlyBeta, t('span', 'adm.onlyBeta'))), list);
  },

  licences(status, box) {
    const search = h('input', { id: 'adminSearch', type: 'search', maxlength: 100, autocomplete: 'off', value: focus });
    focus = '';
    const list = h('div');
    let reload = () => {};
    const create = createForm(status, action(status, () => reload()));
    reload = loader(list, () => call('list', { q: search.value }), (r) => [card(null, table('licenceList', ['adm.code', 'adm.user', 'lic.billing', 'adm.state', 'adm.ends'], r.licences.map((l) => {
      const [key, tone] = licenceState(l);
      return { attrs: { 'data-id': l.id }, cells: [raw('span', `DR-…-${l.hint}`), raw('span', l.email || l.reserved || '–'), t('span', `lic.${l.billing}`), chip(key, tone),
        l.term === 'forever' ? t('span', 'lic.forever') : raw('span', date(l.until))], detail: () => licenceDetail(l, status, action(status, reload), create.terms) };
    })))]);
    search.addEventListener('change', () => reload());
    box.replaceChildren(card('adm.newCode', create.form), h('div', { class: 'a-filters' }, field('adminSearch', 'adm.search', search)), list);
  },

  izmeginajumi(status, box) {
    const limit = h('input', { id: 'trialLimit', type: 'number', min: 0, max: 1000 }), days = h('input', { id: 'trialDays', type: 'number', min: 0, max: 3660 });
    const list = h('div');
    let reload = () => {};
    const form = h('form', { class: 'account-form', id: 'trialForm' }, field('trialLimit', 'adm.trialLimit', limit), field('trialDays', 'adm.trialDays', days), t('button', 'adm.save', { type: 'submit', disabled: '' }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (limit.value === '' || days.value === '') { setStatus(status, 'lic.err.trialValue', 'warn'); return; }
      await action(status, reload)('trialSettings', { limit: Number(limit.value), days: Number(days.value) });
    });
    reload = loader(list, () => Promise.all([call('trialSettings'), call('overview'), call('users')]), ([rules, all, people]) => {
      limit.value = rules.limit; days.value = rules.days;
      form.querySelector('button').disabled = false;
      return [h('div', { class: 'a-figures three', id: 'trialStats' }, figure('adm.trialsUsed', all.trials.used), figure('adm.trialUsers', all.trials.users), figure('adm.trialSpent', all.trials.spent)),
        card('adm.trialUsers', table('trialList', ['adm.user', 'adm.trialsUsedCol', 'adm.trialsCol', 'adm.licenceStatus'], people.users.filter((u) => u.trials > 0).map((u) => ({
          attrs: { 'data-id': u.id }, cells: [who(u.email, u.id), raw('span', u.trials), raw('span', u.trialsLeft), userStatus(u)], detail: () => userDetail(u, status, action(status, reload)) })), 'adm.noTrials'))];
    });
    box.replaceChildren(card('adm.trialRules', form), list);
  },

  beta(status, box) {
    const list = h('div');
    let reload = () => {};
    const add = createForm(status, action(status, () => reload()), { beta: true });
    const testers = () => loader(list, () => call('testers'), (r) => [card('adm.testerTitle', table('testerList', ['adm.user', 'adm.testEnv', 'adm.publicEnv', 'adm.surveys', 'adm.seenCol'], r.testers.map((u) => ({
      attrs: { 'data-id': u.id },
      cells: [who(u.email, u.id),
        u.status === 'beta' && u.until ? chip('adm.until', 'ok', { date: date(u.until) }) : chip(`adm.st.${u.status}`, TONE[u.status]),
        // Publiskajai videi būs sava datubāze un ADMIN; kamēr tās nav, neko nerāda kā piešķirtu.
        chip('adm.noServer'),
        u.pending.length ? chip('adm.toFill', 'warn', { n: u.pending.length }) : t('span', 'adm.answered', {}, { n: u.answered }),
        raw('span', date(u.seen))],
      detail: () => {
        const run = action(status, reload);
        return [u.pending.length ? t('p', 'adm.unanswered', {}, { names: u.pending.join(', ') }) : null,
          h('div', { class: 'row' }, button(u.exempt ? 'adm.unexempt' : 'adm.exempt', () => run('exempt', { id: u.id, value: !u.exempt })),
            button('adm.unbeta', () => run('beta', { id: u.id, value: false })),
            button('adm.deleteAnswers', async () => {
              if (await confirmAction({ title: 'dlg.answersTitle', text: 'dlg.answersText', ok: 'dlg.wipeOk' })) await run('removeResponses', { user: u.id });
            }, 'danger'))];
      } })), 'adm.noTesters'))]);
    reload = testers();
    box.replaceChildren(card('adm.addByEmail', add.form), list, card(null, ...betaAdmin(status, fail, { testerList: false, changed: () => reload() })));
  },

  statistika(status, box) {
    loader(box, () => Promise.all([call('overview'), call('betaStats'), call('usage')]), ([all, beta, stats]) => {
      const days = new Map();
      for (const r of stats.usage) { const line = days.get(r.day) || {}; line[r.feature] = (line[r.feature] || 0) + r.count; days.set(r.day, line); }
      return [h('div', { class: 'a-cols three' },
        card('adm.users', figures('userStats', [['adm.totalUsers', all.users.total], ['adm.week', all.users.week], ['adm.month', all.users.month], ['adm.blockedCount', all.users.blocked]])),
        card('adm.codes', figures('licenceStats', [['adm.activeLicences', all.licences.active], ['adm.expired', all.licences.expired], ['adm.pausedCount', all.licences.paused], ['adm.unusedCount', all.licences.unused]])),
        card('adm.betaTitle', figures('betaStats', [['adm.testers', beta.testers.total], ['adm.week', beta.testers.week], ['adm.month', beta.testers.month], ['adm.active', beta.licences.active],
          ['adm.ending', beta.licences.ending], ['adm.expired', beta.licences.expired], ['adm.revokedCount', beta.licences.revoked], ['adm.unusedCount', beta.licences.unused]]))),
      card('adm.usage', table('usageList', ['adm.day', 'adm.app', 'adm.series', 'adm.lesson'], [...days].map(([day, line]) => ({ cells: [raw('span', day), raw('span', line.app || 0), raw('span', line.series || 0), raw('span', line.lesson || 0)] }))))];
    });
  },

  sistema(status, box) {
    const reload = loader(box, () => Promise.all([call('overview'), call('sessions'), call('auditLog')]), ([all, s, log]) => [
      card('adm.systemTitle', systemRows(all.api)),
      card('adm.sessionsTitle', table('sessionList', ['adm.signedIn', 'adm.seenCol', 'adm.expires', 'adm.state', null], s.sessions.map((x) => {
        const alive = !x.revoked && x.expires > Date.now();
        return { cells: [raw('span', dateTime(x.created)), raw('span', dateTime(x.seen)), raw('span', dateTime(x.expires)),
          x.revoked ? chip('adm.revokedSession') : !alive ? chip('adm.st.expired') : chip(x.current ? 'adm.thisSession' : 'adm.stateActive', 'ok'),
          alive && !x.current ? button('adm.endSession', async () => {
            if (await confirmAction({ title: 'dlg.sessionTitle', text: 'dlg.sessionText', ok: 'adm.endSession' })) await action(status, reload)('revokeSession', { id: x.id });
          }, 'danger') : null] };
      }))),
      card('adm.auditTitle', table('auditList', ['adm.when', 'adm.what', 'adm.target'], log.entries.map((e) => ({ cells: [raw('span', dateTime(e.at)), t('span', `adm.act.${e.action}`), raw('span', e.email || e.target || '–', { class: 'a-who' })] }))))
    ]);
  }
};

// Sistēmas rindas: tikai tas, ko tiešām zinām. Rezerves kopiju vēl nav.
function systemRows(api) {
  const row = (key, value) => h('div', { class: 'a-row' }, t('span', key), value);
  return h('div', { id: 'systemRows' }, row('adm.apiDb', chip('adm.dbWorks', 'ok')), row('adm.access', chip('adm.accessOn', 'ok')),
    row('adm.appVersion', raw('span', APP_VERSION)), row('adm.apiVersion', raw('span', api)),
    row('adm.backup', chip('adm.backupNone')), row('adm.restore', chip('adm.restoreNone')));
}

// Lapa pēc adreses: virsraksts, ātrās darbības (pārskatā), paziņojumu rinda un saturs.
export function adminPage(name) {
  const page = PAGES.includes(name) ? name : 'parskats';
  const status = h('p', { class: 'status', role: 'status', id: 'panelStatus' });
  const box = h('div', { class: 'a-body', id: 'adminBody', 'data-page': page });
  const quick = page !== 'parskats' ? null : h('div', { class: 'row a-quick' }, ...[['adm.qGrant', 'lietotaji', 'go'], ['adm.qCode', 'licences', ''], ['adm.addTester', 'beta', '']]
    .map(([key, to, cls]) => { const a = link(`#/${to}`, { class: `btn-link ${cls}` }); put(a, key); return a; }));
  pages[page](status, box);
  return [h('div', { class: 'a-head' }, t('h1', `adm.page.${page}`), quick), status, box];
}
