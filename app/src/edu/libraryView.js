// Bibliotēkas ekrāns: meklēšana, kategorijas, savas un demonstrācijas aktivitātes, imports un eksports.
import { el } from '../dom.js';
import { t, put, onLang } from '../i18n.js';
import { audio } from '../audio.js';
import { confirmAction, toast } from '../ui.js';
import { DEMOS, CATEGORIES, LIMITS, categoryName, copyOf, download, fileNameFor, search, titleOf, aboutOf } from './library.js';

const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

// Kategoriju saraksts: programmas un skolotāja pašu izveidotās.
export function fillCategories(select, library, first) {
  const value = select.value;
  const own = [...new Set(library.items.map((a) => a.category))].filter((c) => !CATEGORIES.includes(c)).sort((a, b) => a.localeCompare(b));
  select.replaceChildren(...first, ...[...CATEGORIES, ...own].map((c) => new Option(categoryName(c), c)));
  select.value = value;
  if (select.selectedIndex < 0) select.selectedIndex = 0;
}

// Excel latviešu Windows datorā CSV failu saglabā nevis UTF-8, bet Windows-1257 kodējumā.
async function readText(file) {
  const bytes = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (_) { return new TextDecoder('windows-1257').decode(bytes); }
}

export class LibraryView {
  // use(activity): izvēlas stundai; edit(draft, isNew): atver redaktoru; level(): sākuma ekrānā izvēlētais līmenis.
  constructor({ library, use, edit, level }) {
    Object.assign(this, { library, use, edit, level });
    const click = (id, fn) => el(id).addEventListener('click', () => { audio.click(); fn(); });
    el('libSearch').addEventListener('input', () => this.render());
    el('libCategory').addEventListener('change', () => this.render());
    el('libLevel').addEventListener('change', () => this.render());
    click('libNew', () => { if (this._room()) this.edit(null, true); });
    click('libImport', () => el('libFile').click());
    click('libExport', () => { download(fileNameFor(`drayray-aktivitates-${new Date().toISOString().slice(0, 10)}`), this.library.exportText()); toast('lib.exported', 'ok', { n: this.library.items.length }); });
    click('libClear', () => { el('libSearch').value = ''; el('libCategory').value = ''; el('libLevel').value = '0'; this.render(); el('libSearch').focus(); });
    el('libFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (file) this._import(file);
    });
    library.onChange(() => this.render());
    onLang(() => this.render());
  }

  _room() {
    if (!this.library.full) return true;
    toast('lib.full', 'warn', { n: LIMITS.activities });
    return false;
  }

  async _import(file) {
    if (file.size > LIMITS.file) { toast('lib.importBig', 'bad'); return; }
    let text;
    try { text = await readText(file); } catch (_) { toast('lib.importBroken', 'bad'); return; }
    const r = this.library.importText(text, file.name);
    if (r.error) { toast(r.error, 'bad', { n: LIMITS.activities }); return; }
    toast('lib.imported', r.bad ? 'warn' : 'ok', r);
  }

  render() {
    fillCategories(el('libCategory'), this.library, [new Option(t('lib.allCategories'), '')]);
    const level = el('libLevel').value;
    el('libLevel').replaceChildren(new Option(t('lib.allLevels'), '0'), ...[1, 2, 3].map((n) => new Option(String(n), String(n))));
    el('libLevel').value = level || '0';
    const filter = { text: el('libSearch').value, category: el('libCategory').value, level: Number(el('libLevel').value) };
    const active = !!(filter.text.trim() || filter.category || filter.level);
    const own = search(this.library.own, filter), demos = search(DEMOS, filter);
    el('libOwn').replaceChildren(...own.map((a) => this._card(a)));
    el('libDemos').replaceChildren(...demos.map((a) => this._card(a)));
    el('libDemoSection').classList.toggle('hidden', !demos.length);
    put(el('libOwnEmpty'), active ? 'lib.nothing' : 'lib.empty');
    el('libOwnEmpty').classList.toggle('hidden', own.length > 0);
    el('libClear').classList.toggle('hidden', !active);
    el('libExport').disabled = !this.library.items.length;
    put(el('libStatus'), 'lib.found', { n: own.length + demos.length });
  }

  _card(a) {
    const title = titleOf(a);
    const li = node('li', a.demo ? 'card card--demo' : 'card');
    li.dataset.id = a.id;
    li.append(node('h3', '', title));
    const about = aboutOf(a);
    if (about) li.append(node('p', 'card-about', about));
    const facts = a.demo ? [t('lib.threeLevels')] : [
      a.questions ? t('lib.questions', { n: a.questions.length }) : t(`task.${a.task}`),
      t('edu.levelNo', { n: a.level }), a.time ? t('edu.sec', { n: a.time }) : t('lib.noTime')];
    li.append(node('p', 'card-facts', [categoryName(a.category), ...facts].join(' · ')));
    const actions = node('div', 'card-actions');
    const add = (key, cls, fn) => {
      const b = node('button', cls);
      b.type = 'button';
      b.dataset.act = key;
      put(b, `lib.${key}`);
      // Vienādas pogas ekrāna lasītājs atšķir pēc aktivitātes nosaukuma.
      b.setAttribute('aria-label', `${t(`lib.${key}`)}: ${title}`);
      b.addEventListener('click', () => { audio.click(); fn(); });
      actions.append(b);
    };
    add('use', 'go', () => this.use(a));
    if (!a.demo) add('edit', '', () => this.edit(a, false));
    add('duplicate', '', () => { if (this._room()) this.edit(copyOf(a, this.level()), true); });
    if (!a.demo) {
      add('exportOne', '', () => { download(fileNameFor(title), this.library.exportText([a.id])); toast('lib.exported', 'ok', { n: 1 }); });
      add('remove', '', () => this._remove(a));
    }
    li.append(actions);
    return li;
  }

  async _remove(a) {
    if (!(await confirmAction({ title: 'lib.removeTitle', text: 'lib.removeText', ok: 'lib.remove', params: { title: a.title } }))) return;
    if (this.library.remove(a.id)) toast('lib.removed', 'ok', { title: a.title }); else toast('lib.saveFailed', 'bad');
    el('libHeading').focus({ preventScroll: true });
  }
}
