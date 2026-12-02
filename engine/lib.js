// Utilidades de dibujo compartidas por todas las escenas (motor tomado de los reels de miDosisGLP).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x) => ((x = clamp(x)) < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const lerp = (a, b, p) => a + (b - a) * p;

export function el(tag, cls, parent, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html != null) node.innerHTML = html;
  if (parent) parent.appendChild(node);
  return node;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** "*énfasis*" → <span class="em">; cada palabra en su propio span para animarla. */
export function words(text, parent) {
  const spans = [];
  let em = false;
  text.split(/\s+/).forEach((token) => {
    let html = '';
    token.split('*').forEach((part, i) => {
      if (i > 0) em = !em;
      if (part) html += em ? `<span class="em">${esc(part)}</span>` : esc(part);
    });
    spans.push(el('span', 'w', parent, html));
    parent.appendChild(document.createTextNode(' '));
  });
  return spans;
}
export const rich = (text) => esc(text).replace(/\*([^*]+)\*/g, '<span class="em">$1</span>');

export function appear(node, t, start, dur = 0.45, dy = 36) {
  const p = easeOut((t - start) / dur);
  node.style.opacity = p;
  node.style.transform = `translateY(${(1 - p) * dy}px)`;
}

export function ring(root, size, x, y) {
  const r = el('div', 'ring', root);
  Object.assign(r.style, { width: `${size}px`, height: `${size}px`, left: `${x}px`, top: `${y}px` });
  return r;
}

export const bigSize = (text) => {
  const n = text.replace(/\*/g, '').length;
  return n <= 26 ? 132 : n <= 44 ? 114 : n <= 62 ? 98 : 86;
};
export const labelSize = (text) => {
  const n = text.replace(/\*/g, '').length;
  return n <= 30 ? 78 : n <= 52 ? 68 : 60;
};
