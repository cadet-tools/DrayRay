// Dalībnieku grupas vadītājam. Glabā šajā pārlūkā; ar ieslēgtu sinhronizāciju arī viņa Google Drive (sync/).
import { el } from '../dom.js';
import { t } from '../i18n.js';
import { cleanName, isFullName } from '../storage.js';
import { h } from '../shell/dom.js';
import { confirmAction } from '../ui.js';

const KEY = 'dryray_groups_v1';

export function listGroups() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((g) => g && typeof g.name === 'string' && Array.isArray(g.members)) : [];
  } catch (_) { return []; }
}

export const writeGroups = (list) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) { return false; }
  globalThis.dispatchEvent?.(new Event('dryray:data')); // sync/sync.js
  return true;
};
const names = (text) => [...new Set(text.split('\n').map(cleanName).filter(Boolean))];

// state.groupName: izvēlētā grupa; to pieraksta pie nodarbības rezultātiem.
export function groupPanel({ state, onNames }) {
  let next = 0; // no kura dalībnieka sākas nākamā maiņa
  let drawn = '';

  function draw(message = '') {
    const box = el('groupBox');
    const groups = listGroups();
    const current = groups.find((g) => g.name === state.groupName);
    const key = [document.documentElement.lang, state.groupName, JSON.stringify(groups), message].join('|');
    if (key === drawn) return;
    drawn = key;

    const select = h('select', { id: 'groupSelect' }, h('option', { value: '' }, t('grp.new')), ...groups.map((g) => h('option', { value: g.name }, `${g.name} (${g.members.length})`)));
    select.value = current ? current.name : '';
    const name = h('input', { type: 'text', id: 'groupName', maxlength: 24, autocomplete: 'off' });
    name.value = current?.name || '';
    const members = h('textarea', { id: 'groupMembers', spellcheck: 'false' });
    members.value = current?.members.join('\n') || '';
    const status = h('p', { class: 'hint', role: 'status' }, message || t('grp.hint'));
    const button = (id, label, fn, cls = null) => {
      const b = h('button', { type: 'button', id, class: cls }, t(label));
      b.addEventListener('click', () => fn(b));
      return b;
    };
    const save = async (list) => {
      const title = cleanName(name.value);
      if (!title) { status.textContent = t('grp.needName'); return; }
      const short = list.find((n) => !isFullName(n));
      if (short) { status.textContent = t('grp.needFull', { name: short }); return; }
      // Citu grupu ar šādu nosaukumu bez jautājuma nepārraksta.
      if (title !== current?.name && listGroups().some((g) => g.name === title)
        && !(await confirmAction({ title: 'grp.replaceTitle', text: 'grp.replaceText', ok: 'grp.replaceOk', params: { name: title } }))) return;
      const rest = listGroups().filter((g) => g.name !== title && g.name !== current?.name);
      state.groupName = title;
      writeGroups([...rest, { name: title, members: list }]);
      draw(t('grp.saved'));
    };

    select.addEventListener('change', () => {
      state.groupName = select.value;
      next = 0;
      draw();
      const g = listGroups().find((x) => x.name === select.value);
      if (g) fill();
    });
    function fill() {
      const g = listGroups().find((x) => x.name === state.groupName);
      if (!g?.members.length) return;
      if (next >= g.members.length) next = 0;
      const shift = g.members.slice(next, next + Math.max(4, state.shooterCount)); // maiņā vismaz četri, kā līdz šim
      next += shift.length;
      onNames(shift);
    }

    box.className = 'group-box';
    box.replaceChildren(
      h('label', { class: 'field' }, h('span', {}, t('grp.choose')), select),
      h('label', { class: 'field' }, h('span', {}, t('grp.name')), name),
      h('label', { class: 'field' }, h('span', {}, t('grp.members')), members),
      h('div', { class: 'group-row' },
        button('groupSave', 'grp.save', () => save(names(members.value))),
        button('groupAdd', 'grp.addCurrent', () => save([...new Set([...names(members.value), ...state.names.slice(0, state.shooterCount).filter(Boolean)])])),
        ...(current ? [button('groupFill', 'grp.fill', fill),
          button('groupDelete', 'grp.delete', (b) => {
            if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t('grp.deleteSure'); return; }
            writeGroups(listGroups().filter((g) => g.name !== current.name));
            state.groupName = '';
            draw();
          }, 'danger')] : [])),
      status);
  }

  return { draw: () => draw() };
}
