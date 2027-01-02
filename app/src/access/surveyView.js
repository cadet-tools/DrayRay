// Anketas aizpildīšana (#/anketa). Strādā arī bez interneta: atbildes gaida rindā.
import { h } from '../shell/dom.js';
import { put, putRaw } from '../i18n.js';
import { answer, flush, pending, surveyBlocked } from './survey.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const raw = (tag, text, attrs = {}) => { const n = h(tag, attrs); putRaw(n, text); return n; };

const choice = (type, name, value, label) => {
  const input = h('input', { type, name, value });
  return h('label', { class: 'check' }, input, label);
};

function field(survey, q, i) {
  const name = `s${survey.id}-${q.id}`;
  const title = raw('legend', `${i + 1}. ${q.text}${q.required ? ' *' : ''}`);
  let inputs;
  if (q.type === 'text') inputs = [h('textarea', { name, rows: 3, maxlength: 4000, 'aria-label': q.text })];
  else if (q.type === 'scale') inputs = [h('div', { class: 'scale' }, ...[1, 2, 3, 4, 5].map((n) => choice('radio', name, n, raw('span', String(n))))), t('p', 'srv.scaleHint', { class: 'hint' })];
  else if (q.type === 'yesno') inputs = [choice('radio', name, 'yes', t('span', 'srv.yes')), choice('radio', name, 'no', t('span', 'srv.no'))];
  else inputs = q.options.map((o) => choice(q.type === 'one' ? 'radio' : 'checkbox', name, o, raw('span', o)));
  return h('fieldset', { class: 'survey-q', 'data-q': q.id }, title, ...inputs);
}

function collect(form, survey) {
  const out = {};
  for (const q of survey.questions) {
    const nodes = [...form.querySelectorAll(`[name="s${survey.id}-${q.id}"]`)];
    const checked = nodes.filter((n) => n.checked).map((n) => n.value);
    if (q.type === 'text') { if (nodes[0].value.trim()) out[q.id] = nodes[0].value.trim(); }
    else if (q.type === 'many') { if (checked.length) out[q.id] = checked; }
    else if (checked.length) out[q.id] = q.type === 'scale' ? Number(checked[0]) : q.type === 'yesno' ? checked[0] === 'yes' : checked[0];
  }
  return out;
}

function surveyForm(survey, done) {
  const error = h('p', { class: 'status bad', role: 'alert' });
  const form = h('form', { class: 'survey', 'data-survey': survey.id, novalidate: '' }, raw('h2', survey.title),
    t('p', survey.required ? 'srv.required' : 'srv.voluntary', { class: 'note' }),
    ...survey.questions.map((q, i) => field(survey, q, i)), t('button', 'srv.send', { type: 'submit', class: 'go' }), error);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const answers = collect(form, survey);
    if (survey.questions.some((q) => q.required && answers[q.id] === undefined)) { put(error, 'srv.missing'); return; }
    answer(survey, answers);
    done(form);
  });
  return form;
}

export function surveyPage() {
  flush();
  const list = pending();
  const thanks = h('p', { class: 'status', role: 'status', id: 'surveyStatus' });
  const empty = t('p', 'srv.none', { class: 'note' });
  if (!list.length) return [empty];
  const done = (form) => { form.remove(); thanks.classList.add('ok'); put(thanks, navigator.onLine ? 'srv.thanks' : 'srv.queued'); };
  return [surveyBlocked() ? t('p', 'srv.blockNote', { class: 'note' }) : h('span'), thanks, ...list.map((s) => surveyForm(s, done))];
}
