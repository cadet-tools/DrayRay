// DRYRAY ADMIN sadaļa „Beta testētāji”: saraksts, anketu veidotājs, atbildes, kopsavilkums un CSV.
// Tiesības pārbauda serveris; nodarbību dalībnieku datu šeit nav.
import { h } from '../shell/dom.js';
import { getLang, put, putRaw, t as text } from '../i18n.js';
import { confirmAction, setStatus } from '../ui.js';
import { download } from '../edu/library.js';
import { call } from './licence.js';

const t = (tag, key, attrs = {}, params) => { const n = h(tag, attrs); put(n, key, params); return n; };
const raw = (tag, text, attrs = {}) => { const n = h(tag, attrs); putRaw(n, String(text)); return n; };
const day = (ms) => (ms ? new Date(Number(ms)).toLocaleDateString(getLang() === 'lv' ? 'lv-LV' : 'en-GB') : '–');
const button = (key, run, cls, attrs = {}) => { const b = t('button', key, { type: 'button', class: cls, ...attrs }); b.addEventListener('click', run); return b; };
const field = (id, key, node) => h('div', { class: 'field-row' }, t('label', key, { for: id }), node);
const select = (id, pairs, value) => { const s = h('select', { id }, ...pairs.map(([v, key]) => t('option', key, { value: v }))); if (value !== undefined) s.value = value; return s; };
const number = (id, value) => h('input', { id, type: 'number', min: 0, max: 10000, value: String(value) });
const check = (id, key, on) => { const i = h('input', { id, type: 'checkbox' }); i.checked = !!on; return [h('label', { class: 'check' }, i, t('span', key)), i]; };
const TYPES = [['text', 'srv.type.text'], ['one', 'srv.type.one'], ['many', 'srv.type.many'], ['scale', 'srv.type.scale'], ['yesno', 'srv.type.yesno']];
const SAMPLE = [['ease', 'scale', true], ['stable', 'scale', true], ['clear', 'scale', true], ['useful', 'scale', true], ['hadBug', 'yesno', true], ['bugs', 'text', false], ['ideas', 'text', false]];
// Sākotnējais paraugs programmas valodā; īpašnieks to labo pirms ieslēgšanas.
export const sampleSurvey = () => ({
  audience: 'beta', required: true, blocks: true, first_uses: 3, repeat_days: 14, repeat_uses: 0, deadline: null, active: false, title: text('srv.q.title'),
  questions: SAMPLE.map(([id, type, required]) => ({ id, type, required, text: text(`srv.q.${id}`) }))
});
const STATUSES = ['beta', 'other', 'pending', 'paused', 'expired', 'revoked', 'none'];

// Kopsavilkums pa anketām un jautājumiem: vidējais un tā dinamika pa mēnešiem, izvēļu skaiti, komentāri.
export function summarize(responses) {
  const questions = new Map();
  for (const r of responses) for (const q of r.questions) {
    const value = r.answers[q.id];
    if (value === undefined) continue;
    const key = `${r.family}:${q.id}:${q.type}`;
    const row = questions.get(key) || { title: r.title, text: q.text, type: q.type, n: 0, sum: 0, months: {}, counts: {}, comments: [], at: 0 };
    if (r.at > row.at) Object.assign(row, { at: r.at, text: q.text, title: r.title });
    row.n++;
    if (q.type === 'scale') {
      row.sum += value;
      const month = new Date(r.at).toISOString().slice(0, 7);
      const m = row.months[month] || (row.months[month] = { n: 0, sum: 0 });
      m.n++; m.sum += value;
    } else if (q.type === 'text') row.comments.push({ text: value, email: r.email, at: r.at });
    else for (const v of [].concat(value)) row.counts[v] = (row.counts[v] || 0) + 1;
    questions.set(key, row);
  }
  return [...questions.values()];
}

// Šūnu, kas sākas ar formulas zīmi, izklājlapa citādi izpildītu.
const cell = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
export function toCsv(responses) {
  const rows = [['date', 'email', 'licence', 'survey', 'version', 'app', 'question', 'answer']];
  for (const r of responses) for (const q of r.questions) {
    const v = r.answers[q.id];
    if (v !== undefined) rows.push([new Date(r.at).toISOString(), r.email, r.status, r.title, r.version, r.app, q.text, [].concat(v).join('; ')]);
  }
  return `\ufeff${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
}

// testerList: false, ja testētāju tabulu rāda pats izsaucējs (ADMIN adrese).
export function betaAdmin(status, fail, { testerList = true, changed = () => {} } = {}) {
  const testers = h('div', { id: 'testerList' }), surveys = h('div', { id: 'surveyList' }), editor = h('div', { id: 'surveyEditor' });
  const summary = h('div', { id: 'surveySummary' });
  let all = [], shown = [];
  const run = async (action, data) => {
    try { await call(action, data); setStatus(status, 'lic.saved', 'ok'); await load(); changed(); return true; } catch (error) { fail(status, error); return false; }
  };

  const testerRow = (u) => h('section', { class: 'licence-row' }, raw('b', u.email || u.id),
    h('p', { class: 'licence-facts' }, t('span', `adm.st.${u.status}`),
      u.until ? t('span', 'lic.until', {}, { date: day(u.until) }) : null,
      t('span', 'adm.seen', {}, { date: day(u.seen) }), t('span', 'adm.answered', {}, { n: u.answered }),
      u.pending.length ? t('span', 'adm.unanswered', {}, { names: u.pending.join(', ') }) : null,
      u.exempt ? t('span', 'adm.isExempt') : null),
    h('div', { class: 'row' }, button(u.exempt ? 'adm.unexempt' : 'adm.exempt', () => run('exempt', { id: u.id, value: !u.exempt })),
      button('adm.deleteAnswers', async () => {
        if (await confirmAction({ title: 'dlg.answersTitle', text: 'dlg.answersText', ok: 'dlg.wipeOk' })) await run('removeResponses', { user: u.id });
      }, 'danger')));

  // Anketas redaktors. Jautājumus tur masīvā, lai tos var pārkārtot.
  function edit(survey) {
    const s = structuredClone(survey);
    const title = h('input', { id: 'svTitle', type: 'text', maxlength: 200, value: s.title });
    const audience = select('svAudience', [['beta', 'adm.aud.beta'], ['paid', 'adm.aud.paid'], ['all', 'adm.aud.all']], s.audience);
    const first = number('svFirst', s.first_uses), days = number('svDays', s.repeat_days), uses = number('svUses', s.repeat_uses);
    const deadline = h('input', { id: 'svDeadline', type: 'date', value: s.deadline ? new Date(s.deadline).toISOString().slice(0, 10) : '' });
    const [reqRow, required] = check('svRequired', 'adm.required', s.required);
    const [blockRow, blocks] = check('svBlocks', 'adm.blocks', s.blocks);
    const [activeRow, active] = check('svActive', 'adm.activeSurvey', s.active);
    const list = h('div', { id: 'svQuestions' });
    const draw = () => list.replaceChildren(...s.questions.map((q, i) => {
      const type = select(`svType${i}`, TYPES, q.type);
      const text = h('input', { id: `svText${i}`, type: 'text', maxlength: 500, value: q.text });
      const options = h('textarea', { id: `svOptions${i}`, rows: 3 });
      options.value = (q.options || []).join('\n');
      const optionRow = field(`svOptions${i}`, 'adm.options', options);
      const [row, must] = check(`svMust${i}`, 'adm.mustAnswer', q.required);
      const show = () => optionRow.classList.toggle('hidden', !['one', 'many'].includes(q.type));
      type.addEventListener('change', () => { q.type = type.value; show(); });
      text.addEventListener('input', () => { q.text = text.value; });
      options.addEventListener('input', () => { q.options = options.value.split('\n').map((x) => x.trim()).filter(Boolean); });
      must.addEventListener('change', () => { q.required = must.checked; });
      show();
      const move = (to) => { s.questions.splice(to, 0, ...s.questions.splice(i, 1)); draw(); };
      return h('fieldset', { class: 'survey-q' }, raw('legend', `${i + 1}.`), field(`svType${i}`, 'adm.type', type), field(`svText${i}`, 'adm.question', text), optionRow, row,
        h('div', { class: 'row' }, button('adm.up', () => move(i - 1), null, i ? {} : { disabled: '' }), button('adm.down', () => move(i + 1), null, i < s.questions.length - 1 ? {} : { disabled: '' }),
          button('adm.remove', () => { s.questions.splice(i, 1); draw(); }, 'danger')));
    }));
    const newId = () => `q${Math.random().toString(36).slice(2, 8)}`;
    const save = button('adm.save', async () => {
      const ok = await run('saveSurvey', { id: s.id, title: title.value, audience: audience.value, required: required.checked, blocks: blocks.checked, active: active.checked,
        first_uses: Number(first.value), repeat_days: Number(days.value), repeat_uses: Number(uses.value),
        deadline: deadline.value ? Date.parse(`${deadline.value}T23:59:59`) : null, questions: s.questions });
      if (ok) editor.replaceChildren();
    }, 'go', { id: 'svSave' });
    editor.replaceChildren(t('h2', s.id ? 'adm.editSurvey' : 'adm.newSurvey'),
      h('div', { class: 'account-form' }, field('svTitle', 'adm.surveyTitle', title), field('svAudience', 'adm.audience', audience), field('svFirst', 'adm.firstUses', first),
        field('svDays', 'adm.repeatDays', days), field('svUses', 'adm.repeatUses', uses), field('svDeadline', 'adm.deadline', deadline), reqRow, blockRow, activeRow),
      list, h('div', { class: 'row' }, button('adm.addQuestion', () => { s.questions.push({ id: newId(), type: 'scale', text: '', required: false }); draw(); }, null, { id: 'svAdd' }), save, button('common.cancel', () => editor.replaceChildren())));
    draw();
  }

  const surveyRow = (s) => h('section', { class: 'licence-row', 'data-survey': s.id }, raw('b', `${s.title} · v${s.version}`),
    h('p', { class: 'licence-facts' }, t('span', `adm.aud.${s.audience}`), t('span', s.required ? 'adm.required' : 'adm.voluntary'), s.blocks ? t('span', 'adm.blocksShort') : null,
      t('span', s.active ? 'adm.on' : 'adm.off'), t('span', 'adm.answered', {}, { n: s.answers })),
    h('div', { class: 'row' }, button('adm.edit', () => edit(s)),
      button(s.active ? 'adm.deactivate' : 'adm.activate', () => run('saveSurvey', { ...s, active: !s.active })),
      button('adm.copy', () => run('saveSurvey', { ...s, copy: true, title: `${s.title} (2)` }))));

  const family = select('fSurvey', [['0', 'adm.allSurveys']]);
  const from = h('input', { id: 'fFrom', type: 'date' }), to = h('input', { id: 'fTo', type: 'date' });
  const licence = select('fStatus', [['', 'adm.allStatuses'], ...STATUSES.map((x) => [x, `adm.st.${x}`])]);
  const retention = number('retentionDays', 0);
  function filtered() {
    const since = from.value ? Date.parse(`${from.value}T00:00:00`) : 0, until = to.value ? Date.parse(`${to.value}T23:59:59`) : Infinity;
    return all.filter((r) => (family.value === '0' || String(r.family) === family.value) && (!licence.value || r.status === licence.value) && r.at >= since && r.at <= until);
  }
  function drawSummary() {
    shown = filtered();
    const rows = summarize(shown).map((q) => {
      const head = [raw('b', q.text), raw('small', `${q.title} · ${q.n}`)];
      if (q.type === 'scale') head.push(t('p', 'adm.average', {}, { n: (q.sum / q.n).toFixed(1) }), raw('p', Object.keys(q.months).sort().map((m) => `${m}: ${(q.months[m].sum / q.months[m].n).toFixed(1)} (${q.months[m].n})`).join(' · '), { class: 'note' }));
      else if (q.type === 'text') head.push(h('ul', {}, ...q.comments.map((c) => raw('li', `${c.text} — ${c.email || '–'}, ${day(c.at)}`))));
      else head.push(h('ul', {}, ...Object.entries(q.counts).map(([v, n]) => h('li', {}, v === 'true' || v === 'false' ? t('span', v === 'true' ? 'srv.yes' : 'srv.no') : raw('span', v), raw('span', `: ${n}`)))));
      return h('section', { class: 'licence-row' }, ...head);
    });
    summary.replaceChildren(t('p', 'adm.responses', { class: 'access-now' }, { n: shown.length }), ...rows);
  }
  for (const node of [family, from, to, licence]) node.addEventListener('change', drawSummary);

  async function load() {
    try {
      const [people, list, answers, kept] = await Promise.all([testerList ? call('testers') : { testers: [] }, call('surveys'), call('responses'), call('retention')]);
      testers.replaceChildren(...(people.testers.length ? people.testers.map(testerRow) : [t('p', 'adm.none', { class: 'note' })]));
      surveys.replaceChildren(...(list.surveys.length ? list.surveys.map(surveyRow) : [t('p', 'adm.none', { class: 'note' })]));
      const families = new Map(list.surveys.map((s) => [s.family, s.title]));
      const chosen = family.value;
      family.replaceChildren(t('option', 'adm.allSurveys', { value: '0' }), ...[...families].map(([id, name]) => raw('option', name, { value: String(id) })));
      family.value = families.has(Number(chosen)) ? chosen : '0';
      all = answers.responses;
      retention.value = String(kept.days);
      drawSummary();
    } catch (error) { fail(status, error); }
  }
  load();

  return [...(testerList ? [t('h2', 'adm.testerTitle'), testers] : []),
    t('h2', 'adm.surveys'), surveys, h('div', { class: 'row' },
      button('adm.newSurvey', () => edit({ ...sampleSurvey(), title: '', questions: [{ id: 'q1', type: 'scale', text: '', required: true }] }), null, { id: 'svNew' }),
      button('adm.sample', () => edit(sampleSurvey()), null, { id: 'svSample' })), editor,
    t('h2', 'adm.results'), h('div', { class: 'account-form' }, field('fSurvey', 'adm.survey', family), field('fFrom', 'adm.from', from), field('fTo', 'adm.to', to), field('fStatus', 'adm.licenceStatus', licence)),
    h('div', { class: 'row' }, button('adm.csv', () => download('dryray-anketas.csv', toCsv(shown)), null, { id: 'csvExport' })), summary,
    t('h2', 'adm.retentionTitle'), h('div', { class: 'account-form' }, field('retentionDays', 'adm.retention', retention)),
    h('div', { class: 'row' }, button('adm.save', () => run('retention', { days: Number(retention.value) })))];
}
