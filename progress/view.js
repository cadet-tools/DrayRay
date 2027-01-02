// Skata iestatījumi: tēma, teksta izmērs, kontrasts, atstarpes. Glabā tikai šajā pārlūkā.
// Ielādē lapas galvā, lai lapa nepazibētu nepareizā tēmā.
(() => {
  const KEY = 'dryray-control-skats';
  const DEFAULTS = { theme: 'system', size: '100', contrast: 'normal', space: 'normal' };
  let view = { ...DEFAULTS };
  try { view = { ...view, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* bojāts vai aizliegts: noklusējums */ }
  const light = matchMedia('(prefers-color-scheme: light)');
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = view.theme === 'system' ? (light.matches ? 'light' : 'dark') : view.theme;
    root.dataset.contrast = view.contrast;
    root.dataset.space = view.space;
    root.style.fontSize = `${Number(view.size) || 100}%`;
  };
  apply();
  light.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('skats');
    const show = () => { for (const s of box.querySelectorAll('select')) s.value = view[s.name]; };
    const save = () => { apply(); show(); try { localStorage.setItem(KEY, JSON.stringify(view)); } catch { /* darbojas līdz pārlādei */ } };
    box.addEventListener('change', (e) => { view[e.target.name] = e.target.value; save(); });
    box.querySelector('button').onclick = () => { view = { ...DEFAULTS }; save(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.open) { box.open = false; box.querySelector('summary').focus(); } });
    show();
  });
})();
