// Ceļveža lapa (#/celvedis) un mazais logs „?” jebkurā sadaļā.
import { put, putAttr, t } from '../i18n.js';
import { h, link } from '../shell/dom.js';
import { currentRoute } from '../shell/shell.js';
import { BLOCKS } from './content.js';
import { match } from './match.js';
import { available, doneList, pick, startTour } from './tour.js';

const text = (tag, key, params, attrs) => { const n = h(tag, attrs); put(n, key, params); return n; };
let asked = '';

function row(x, done, close) {
  const passed = done.includes(x.id);
  const start = text('button', passed ? 'tour.repeat' : 'tour.guideMe', {}, { type: 'button', class: passed ? '' : 'go', 'data-start': x.id });
  start.addEventListener('click', () => { close?.(); startTour(x.id); });
  return h('li', { class: 'tour-row' },
    h('div', {}, h('b', {}, pick(x.title)),
      h('small', {}, `${pick(x.goal)} · ${t('tour.steps', { n: x.steps.length })}${passed ? ` · ✓ ${t('tour.passed')}` : ''}`)),
    start);
}

// Lauks „Ko gribi izdarīt?” ar piemēriem un atbildi.
function ask(close) {
  const out = h('div', { class: 'tour-answer', 'aria-live': 'polite' });
  const input = h('input', { type: 'text', id: close ? 'tourAskDlg' : 'tourAsk', maxlength: 200, autocomplete: 'off' });
  putAttr(input, 'placeholder', 'tour.describe');
  const answer = () => {
    asked = input.value;
    if (!asked.trim()) {
      out.replaceChildren(h('div', { class: 'tour-examples' }, ...['tour.ex1', 'tour.ex2', 'tour.ex3'].map((key) => {
        const b = text('button', key, {}, { type: 'button' });
        b.addEventListener('click', () => { input.value = t(key); answer(); });
        return b;
      })));
      return;
    }
    const found = match(available(), asked), done = doneList();
    out.replaceChildren(found.length ? h('ul', { class: 'tour-list found' }, ...found.map((x) => row(x, done, close))) : text('p', 'tour.nothing'));
  };
  input.value = asked;
  input.addEventListener('input', answer);
  answer();
  return h('div', { class: 'tour-ask' }, text('label', 'tour.ask', {}, { for: input.id }), input, text('p', 'tour.local', {}, { class: 'hint' }), out);
}

export function tourView() {
  const all = available(), done = doneList();
  const passed = all.filter((x) => done.includes(x.id)).length;
  return [
    text('p', 'tour.lead', {}, { class: 'hint' }),
    ask(),
    h('div', { class: 'tour-total' }, h('b', {}, `${Math.round((passed / all.length) * 100)}%`),
      h('div', {}, text('p', 'tour.total', { n: passed, all: all.length }), h('progress', { max: all.length, value: passed, 'aria-hidden': 'true' }))),
    h('div', { class: 'tour-blocks' }, ...BLOCKS.map(([id, name]) => {
      const list = all.filter((x) => x.block === id);
      return list.length ? h('section', { class: 'tour-block', 'data-block': id }, h('h2', {}, pick(name)), h('ul', { class: 'tour-list' }, ...list.map((x) => row(x, done)))) : null;
    }))
  ];
}

// „?” augšējā joslā: tas pats lauks un scenāriji, kas noder šajā sadaļā.
export function initGuideButton() {
  const btn = document.getElementById('guideBtn');
  btn.addEventListener('click', () => {
    const dlg = h('dialog', { class: 'dialog tour-dlg', id: 'guideDlg', 'aria-labelledby': 'guideDlgTitle' });
    const close = () => { dlg.close(); dlg.remove(); };
    const route = currentRoute(), done = doneList();
    // Ja šai sadaļai sava scenārija nav, piedāvā pirmo iepazīšanos.
    const near = available().filter((x) => x.steps.some((q) => q.at === route)).slice(0, 4);
    const here = near.length ? near : available().filter((x) => x.id === 'tour');
    const shut = text('button', 'common.close', {}, { type: 'button' });
    shut.addEventListener('click', close);
    const whole = link('#/celvedis', { class: 'btn-link' }, text('span', 'tour.whole'));
    whole.addEventListener('click', close);
    dlg.append(text('h2', 'nav.celvedis', {}, { id: 'guideDlgTitle' }), ask(close),
      text('h3', 'tour.here'), h('ul', { class: 'tour-list' }, ...here.map((x) => row(x, done, close))),
      h('div', { class: 'dialog-actions' }, whole, shut));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    document.body.append(dlg);
    dlg.showModal();
  });
}
