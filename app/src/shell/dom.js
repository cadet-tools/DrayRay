// Mazi palīgi lapu veidošanai. Teksts vienmēr nonāk textContent, nekad HTML.
export function h(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...children.filter((c) => c != null && c !== false));
  return n;
}

// Saite uz programmas sadaļu ('#/lapa') vai ārēju adresi.
export function link(href, attrs = {}, ...children) {
  if (href.startsWith('#/')) return h('a', { href, 'data-route': href.slice(2), ...attrs }, ...children);
  return h('a', { href, target: '_blank', rel: 'noopener', ...attrs }, ...children);
}

// „**treknraksts**” un „[nosaukums](adrese)” tekstā.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((part) => {
    if (part.startsWith('**')) return h('b', {}, part.slice(2, -2));
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? link(m[2], {}, m[1]) : part;
  });
}

export function blocks(list) {
  return list.map(([type, data]) => {
    if (type === 'h2' || type === 'p') return h(type, {}, ...inline(data));
    if (type === 'note') return h('p', { class: 'note' }, ...inline(data));
    if (type === 'ul' || type === 'ol') return h(type, {}, ...data.map((x) => h('li', {}, ...inline(x))));
    // Bloki kartītēs: [virsraksts, [bloki]].
    if (type === 'cards') return h('div', { class: 'info-cards' }, ...data.map(([title, body]) => h('section', {}, h('h2', {}, title), ...blocks(body))));
    const [head, ...rows] = data;
    // Šaurā ekrānā rindas kļūst par blokiem; data-label saglabā kolonnas nosaukumu.
    return h('table', {},
      h('thead', {}, h('tr', {}, ...head.map((x) => h('th', { scope: 'col' }, x)))),
      h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((x, i) => h('td', { 'data-label': head[i] }, ...inline(x)))))));
  });
}
