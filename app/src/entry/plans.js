// Abonementu kartītes. Apmaksas un organizāciju licenču vēl nav: pogas ir „Izstrādē”, cenas XX.XX EUR.
import { currentUser, wishSignIn } from '../account/auth.js';
import { licenceLine } from '../access/home.js';
import { licenceReady, licenceState, onLicence, trialOffer } from '../access/licence.js';
import { h, link } from '../shell/dom.js';
import { put } from '../i18n.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const wip = () => t('span', 'common.wip', { class: 'wip' });
const PRICE = 'XX.XX EUR';
const COMMON = ['plan.allDrills', 'plan.lessons', 'plan.history'];
const SETS = {
  ind: [
    { id: 'month', icon: 'ic-user', per: 'plan.perMonth', own: ['plan.oneAccount', ...COMMON, 'plan.monthNote'] },
    { id: 'half', icon: 'ic-target', per: 'plan.perHalf', own: ['plan.oneAccount', ...COMMON, 'plan.halfNote'] },
    { id: 'year', icon: 'ic-chart', per: 'plan.perYear', own: ['plan.oneAccount', ...COMMON, 'plan.yearNote'], flag: 'plan.bestPrice' }
  ],
  org: [
    { id: 'team', icon: 'ic-people', per: 'plan.perYear', own: ['plan.upTo10', ...COMMON, 'plan.invoice'] },
    { id: 'club', icon: 'ic-steps', per: 'plan.perYear', own: ['plan.upTo30', ...COMMON, 'plan.invoice'], flag: 'plan.popular' },
    { id: 'large', icon: 'ic-grid', per: 'plan.perDeal', own: ['plan.over30', ...COMMON, 'plan.support'] }
  ]
};

const ic = (id) => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ic plan-ic'); svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
};

const card = (p, org) => h('section', { class: `entry-card plan${p.flag ? ' plan-flag' : ''}`, 'data-plan': p.id },
  p.flag ? t('p', p.flag, { class: 'plan-mark' }) : h('p', { class: 'plan-mark' }),
  ic(p.icon),
  t('h2', `plan.${p.id}`),
  h('p', { class: 'plan-price' }, PRICE, t('small', p.per)),
  h('ul', {}, ...p.own.map((k) => t('li', k))),
  h('button', { type: 'button', disabled: true }, t('span', org ? 'plan.request' : 'plan.subscribe'), wip()));

function trialStrip() {
  const text = h('div', {}, t('h2', 'plan.tryTitle'));
  const line = h('p', { id: 'planTrials' });
  text.append(line);
  const row = h('section', { class: 'entry-card plan-try' }, text);
  const state = licenceState();
  if (state && (state.owner || state.licence || state.blocked)) {
    licenceLine(line, state);
    return row;
  }
  if (state) {
    put(line, 'lic.trials', { n: state.trialsLeft });
    if (state.trialsLeft) row.append(link('#/', { class: 'btn-link go', id: 'planTry', 'data-route': '' }));
  } else {
    put(line, 'start.trialsUnknown');
    if (licenceReady()) trialOffer().then((r) => { if (r) put(line, r.limit ? 'start.trials' : 'start.noTrials', { n: r.limit }); });
    if (!currentUser()) {
      const go = link('#/pieteikties', { class: 'btn-link go', id: 'planSignIn', 'data-route': 'pieteikties' });
      go.addEventListener('click', wishSignIn);
      row.append(go);
    }
  }
  const btn = row.querySelector('a');
  if (btn) put(btn, btn.id === 'planTry' ? 'plan.tryStart' : 'start.google');
  return row;
}

let tab = 'ind';
let repaint = null;
onLicence(() => repaint?.());

export function plansView() {
  const tabs = h('div', { class: 'plan-tabs', role: 'group' });
  const cards = h('div', { class: 'plans' });
  const strip = h('div', { class: 'plan-strip' });
  const paint = () => {
    tabs.replaceChildren(...['ind', 'org'].map((k) => {
      const b = t('button', `plan.tab.${k}`, { type: 'button', 'data-tab': k, 'aria-pressed': String(k === tab) });
      b.addEventListener('click', () => { tab = k; paint(); tabs.querySelector(`[data-tab="${k}"]`).focus(); });
      return b;
    }));
    cards.replaceChildren(...SETS[tab].map((p) => card(p, tab === 'org')));
    strip.replaceChildren(trialStrip());
  };
  repaint = () => { if (cards.isConnected) paint(); };
  paint();
  return [tabs, cards, strip, t('p', 'plan.note', { class: 'hint plan-note' })];
}

// Pēc pieteikšanās no sākuma ekrāna: kam nav licences, tam parāda plānus. Vienu reizi.
let offer = false;
export const offerPlans = () => { offer = true; };
onLicence(() => {
  if (!offer) return;
  const state = licenceState();
  if (!state) return;
  offer = false;
  if (state.owner || state.licence || state.blocked || !['', '#/', '#/pieteikties', '#/kas'].includes(location.hash)) return;
  location.hash = '#/abonementi';
});
