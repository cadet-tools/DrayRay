export const el = (id) => document.getElementById(id);

// Vienas izvēles pogu grupa: iezīmē izvēlēto arī palīgtehnoloģijām.
export function markChoice(container, attr, value) {
  container.querySelectorAll(`button[data-${attr}]`).forEach((b) => {
    const on = b.dataset[attr] === String(value);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

export function onChoice(id, attr, onPick) {
  const box = el(id);
  box.querySelectorAll(`button[data-${attr}]`).forEach((b) => {
    b.addEventListener('click', () => {
      markChoice(box, attr, b.dataset[attr]);
      onPick(b.dataset[attr]);
    });
  });
}

export const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#ic-${name}"/></svg>`;
