// ADMIN kopīgie elementi: teksti, pogas, tabulas, kartītes un ielādes, kļūdas un tukšais stāvoklis.
import { h } from '../shell/dom.js';
import { getLang, put, putRaw } from '../i18n.js';
import { setStatus } from '../ui.js';
import { call } from '../access/licence.js';
import { fail } from '../access/fail.js';

export const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
export const raw = (tag, text, attrs = {}, ...rest) => { const n = h(tag, attrs); putRaw(n, String(text)); n.append(...rest); return n; };
export const button = (key, run, cls, attrs = {}) => { const b = t('button', key, { type: 'button', class: cls, ...attrs }); b.addEventListener('click', run); return b; };
export const field = (id, key, node) => h('div', { class: 'field-row' }, t('label', key, { for: id }), node);
export const select = (id, pairs) => h('select', { id }, ...pairs.map(([value, key]) => t('option', key, { value })));
export const locale = () => (getLang() === 'lv' ? 'lv-LV' : 'en-GB');
export const date = (ms) => (ms ? new Date(Number(ms)).toLocaleDateString(locale()) : '–');
export const dateTime = (ms) => (ms ? new Date(Number(ms)).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }) : '–');
export const card = (title, ...body) => h('section', { class: 'a-card' }, title ? t('h2', title) : null, ...body);
export const chip = (key, tone = '', params) => t('span', key, { class: `a-chip ${tone}` }, params);
export const note = (key, params) => t('p', key, { class: 'note' }, params);

// Tabula ar virsrakstiem; telefonā katra rinda ir bloks ar nosaukumiem pie vērtībām (css/admin.css).
export function table(id, heads, rows, emptyKey = 'adm.none') {
  if (!rows.length) return note(emptyKey);
  return h('table', { class: 'a-table', id }, h('thead', {}, h('tr', {}, ...heads.map((k) => (k ? t('th', k) : h('th'))))),
    h('tbody', {}, ...rows.map(({ cells, detail, attrs = {} }) => {
      const tr = h('tr', attrs, ...cells.map((c, i) => {
        const td = h('td', {}, ...[c].flat().filter((x) => x !== null && x !== undefined));
        if (heads[i]) td.prepend(t('span', heads[i], { class: 'a-label' }));
        return td;
      }));
      if (!detail) return tr;
      const more = h('tr', { class: 'a-detail hidden' }, h('td'));
      const open = button('adm.open', () => {
        const hidden = more.classList.toggle('hidden');
        open.setAttribute('aria-expanded', String(!hidden));
        if (!hidden && !more.firstChild.firstChild) more.firstChild.append(...detail().filter(Boolean));
      }, 'a-open', { 'aria-expanded': 'false' });
      tr.append(h('td', { class: 'a-act' }, open));
      more.firstChild.setAttribute('colspan', String(heads.length + 1));
      const pair = document.createDocumentFragment();
      pair.append(tr, more);
      return pair;
    })));
}

// Datu bloks: kamēr ielādē, rāda „…”; kļūdā pasaka, ka neizdevās, ar pogu mēģināt vēlreiz. Nulli rāda tikai īstu.
export function loader(box, fetch, draw) {
  const run = async () => {
    if (!box.firstChild) box.replaceChildren(h('p', { class: 'note a-loading' }, '…'));
    try { box.replaceChildren(...draw(await fetch()).filter(Boolean)); } catch (error) {
      const status = h('p', { class: 'status', role: 'alert' });
      box.replaceChildren(card(null, status, h('div', { class: 'row' }, button('adm.retry', () => { box.replaceChildren(); run(); }))));
      if (error.code) fail(status, error); else { console.error(error); setStatus(status, 'adm.loadFail', 'bad'); }
    }
  };
  run();
  return run;
}

// Darbība ar paziņojumu; izdevusies pārlādē lapu.
export const action = (status, reload) => async (name, data, done = 'lic.saved') => {
  try { const reply = await call(name, data); setStatus(status, done, 'ok', reply); await reload(); return reply; } catch (error) { fail(status, error); return false; }
};
