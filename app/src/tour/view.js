// Ceļveža sākuma ekrāns (#/celvedis): tēmas un apguves progress.
import { put } from '../i18n.js';
import { h, link } from '../shell/dom.js';
import { loadSaved } from '../storage.js';
import { LATER_TOPICS, firstSteps } from './steps.js';
import { doneSteps, firstOpen } from './progress.js';
import { startTour } from './tour.js';

const onPhone = () => document.documentElement.classList.contains('phone');
const text = (tag, key, params, attrs) => { const n = h(tag, attrs); put(n, key, params); return n; };
const bar = (n, all) => h('progress', { max: all, value: n, 'aria-hidden': 'true' });

function firstCard(role) {
  const steps = firstSteps(role === 'instructor');
  const n = doneSteps(steps), all = steps.length;
  let action;
  // Kamēr vide nav izvēlēta, sākuma ekrāna vietā ir jautājums „Kas trenējas?”.
  if (!role) action = link('#/kas', { class: 'btn-link tour-go' }, text('span', 'tour.pickRole'));
  else {
    action = text('button', n === all ? 'tour.repeat' : n ? 'tour.continue' : 'tour.start', {}, { type: 'button', class: 'go tour-go' });
    action.addEventListener('click', () => startTour(steps, n === all ? 0 : firstOpen(steps)));
  }
  return { n, all, node: h('li', { class: 'tour-topic first', 'data-topic': 'first' },
    h('div', {}, text('h2', 'tour.t.first'), text('p', 'tour.t.firstText'), bar(n, all)),
    h('div', { class: 'tour-side' }, action, text('small', n === all ? 'tour.done' : 'tour.of', { n, all }))) };
}

function laterCard([id, soloRoute, leadRoute], role) {
  // Telefonā vadītāja vides nav.
  const route = id === 'leader' && onPhone() ? null : role === 'instructor' ? leadRoute : soloRoute;
  return h('li', { class: 'tour-topic', 'data-topic': id },
    h('div', {}, h('h2', {}, text('span', `tour.t.${id}`), ' ', text('span', 'common.wip', {}, { class: 'wip' })), text('p', `tour.t.${id}Text`)),
    route !== null && h('div', { class: 'tour-side' }, link(`#/${route}`, { class: 'btn-link' }, text('span', 'tour.openSection'))));
}

export function tourView() {
  const role = onPhone() ? 'solo' : loadSaved().role;
  const first = firstCard(role);
  const percent = Math.round((first.n / first.all) * 100);
  return [
    text('p', 'tour.lead', {}, { class: 'hint' }),
    h('div', { class: 'tour-total' }, h('b', {}, `${percent}%`),
      h('div', {}, text('p', 'tour.total', { n: first.n, all: first.all }), bar(first.n, first.all))),
    h('ul', { class: 'tour-topics' }, first.node, ...LATER_TOPICS.map((t) => laterCard(t, role)))
  ];
}
