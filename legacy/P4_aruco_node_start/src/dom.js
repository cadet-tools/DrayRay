export const el = (id) => document.getElementById(id);

export function setStatus(node, text, kind = '') {
  node.textContent = text;
  node.className = 'status' + (kind ? ' ' + kind : '');
}

export function bindRange(rangeId, valueId) {
  const r = el(rangeId);
  const v = el(valueId);
  const update = () => { v.textContent = r.value; };
  r.addEventListener('input', update);
  update();
}
