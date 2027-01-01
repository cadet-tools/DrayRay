// Sagatavošanas skata rinda: no kura Studio scenārija ieliktas izvēles un vai vingrinājums vēl ir tas pats.
import { put } from '../i18n.js';
import { h } from '../shell/dom.js';

const tx = (tag, key, attrs, params) => { const n = h(tag, attrs); put(n, key, params); return n; };

// link: saglabātā saite (scenarios/link.js) vai null; fits: vai vingrinājums atbilst scenārijam;
// trial: izmēģinājums, ko nesaglabā; canTry: izmēģināt drīkst (nodarbība ar pieteiktiem dalībniekiem nenotiek).
export function prepBanner(box, { link, fits, trial, canTry, onTrial, onRestore, onDrop }) {
  box.classList.toggle('hidden', !link);
  const key = link ? [link.id, link.rev, link.name, fits, trial, canTry].join('|') : '';
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  if (!link) { box.replaceChildren(); return; }
  const act = (name, fn, id) => { const b = tx('button', name, { type: 'button', 'data-key': id }); b.addEventListener('click', fn); return b; };
  box.classList.toggle('off', !fits || trial);
  box.replaceChildren(
    tx('p', trial ? 'sc.prep.trial' : fits ? 'sc.prep.from' : 'sc.prep.changed', { role: 'status' }, { name: link.name }),
    ...(fits && (trial || canTry) ? [act(trial ? 'sc.prep.save' : 'sc.try', () => onTrial(!trial), 'prep-trial')] : []),
    ...(fits ? [] : [act('sc.prep.restore', onRestore, 'prep-restore')]),
    act('sc.prep.drop', onDrop, 'prep-drop'),
    tx('a', 'mix.back', { class: 'btn-link', href: '#/studio', 'data-route': 'studio' }));
}
