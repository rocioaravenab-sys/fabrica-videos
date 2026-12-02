// Escenas genéricas. Cada escena es (root, s, brand) => (t, dur) => void: dibuja el instante t.
import { appear, bigSize, clamp, easeInOut, easeOut, el, labelSize, lerp, rich, ring, words } from './lib.js';

const PHONE_W = 748; // ancho de la pantalla dentro del marco

export function brandbar(root, brand) {
  el('div', 'brandbar', root, `<img src="${brand.icon}" alt=""><span>${brand.name}</span>`);
}

export const SCENES = {
  // Frase gancho sobre el color de la marca; `light: true` la pone sobre fondo claro.
  hook(root, s, brand) {
    root.classList.add(s.light ? 'light' : 'dark');
    const r1 = ring(root, 900, 560, 1180);
    const r2 = ring(root, 520, -220, 120);
    brandbar(root, brand);
    const box = el('div', 'center', root);
    const big = el('div', 'big', box);
    big.style.fontSize = `${s.size || bigSize(s.text)}px`;
    const ws = words(s.text, big);
    const sub = s.sub ? el('div', 'sub', box, rich(s.sub)) : null;
    const lead = s.first ? -0.25 : 0.1; // el primer cuadro del video ya muestra texto (sirve de portada)
    return (t) => {
      ws.forEach((w, i) => appear(w, t, lead + i * 0.07, 0.4, 44));
      if (sub) appear(sub, t, lead + ws.length * 0.07 + 0.35);
      r1.style.transform = `scale(${1 + t * 0.012})`;
      r2.style.transform = `scale(${1 + t * 0.02})`;
    };
  },

  // Captura de la app dentro de un teléfono, con encuadre animado y resaltado opcional.
  phone(root, s, brand) {
    root.classList.add(s.light ? 'light' : 'dark');
    brandbar(root, brand);
    const top = el('div', 'top', root);
    const tag = s.tag ? el('div', 'tag', top, s.tag) : null;
    const label = el('div', 'label', top, rich(s.label));
    label.style.fontSize = `${s.size || labelSize(s.label)}px`;
    const answer = s.answer ? el('div', 'answer', top, rich(s.answer)) : null;
    const phone = el('div', 'phone', root);
    const screen = el('div', 'screen', phone);
    const img = el('img', '', screen);
    img.src = `${brand.shots}/${s.shot}.${brand.shotExt || 'png'}`;
    // Rectángulos que tapan algo de la captura (p. ej. un nombre de marca), del color de fondo.
    const masks = (s.masks || []).map((m) => {
      const node = el('div', 'mask', screen);
      node.style.background = m.color;
      return [node, m];
    });
    const hl = s.hl ? el('div', 'hl', screen) : null;
    const ratio = brand.shotRatio;
    const from = { y: 0, z: 1, x: 0.5, ...s.from };
    const to = { ...from, ...s.to };
    const remain = (o) => (1 - o.y) * PHONE_W * o.z * ratio;
    const screenH = Math.min(1668, Math.floor(Math.min(remain(from), remain(to))));
    screen.style.height = `${screenH}px`;
    phone.style.height = `${screenH + 32}px`;
    phone.style.transformOrigin = '50% 0';
    phone.style.transform = `scale(${Math.min(1.22, Math.max(1, 1250 / screenH))})`;
    let phoneTop = null;
    return (t, dur) => {
      if (phoneTop == null) phoneTop = s.top || Math.max(640, top.offsetTop + top.offsetHeight + 56);
      if (tag) appear(tag, t, 0.05, 0.4, 20);
      appear(label, t, 0.12, 0.45, 30);
      if (answer) appear(answer, t, s.answerAt ?? 1.3, 0.5, 30);
      const enter = s.cont ? 1 : easeOut((t - 0.05) / 0.6);
      phone.style.top = `${phoneTop + (1 - enter) * 110}px`;
      phone.style.opacity = s.cont ? 1 : clamp(enter * 1.4);
      const p = easeInOut(t / dur);
      const z = lerp(from.z, to.z, p);
      const w = PHONE_W * z;
      const h = w * ratio;
      const left = -(w - PHONE_W) * lerp(from.x, to.x, p);
      const topPx = -lerp(from.y, to.y, p) * h;
      const place = (node, r) => {
        node.style.left = `${left + r.x * w}px`;
        node.style.top = `${topPx + r.y * h}px`;
        node.style.width = `${r.w * w}px`;
        node.style.height = `${r.h * h}px`;
      };
      place(img, { x: 0, y: 0, w: 1, h: 1 });
      masks.forEach(([node, m]) => place(node, m));
      if (hl) {
        place(hl, s.hl);
        const a = easeOut((t - (s.hl.at ?? 1.0)) / 0.5);
        hl.style.opacity = a;
        hl.style.transform = `scale(${1 + (1 - a) * 0.06 + Math.sin(t * 3.2) * 0.006})`;
        hl.style.transformOrigin = '50% 50%';
      }
    };
  },

  list(root, s, brand) {
    root.classList.add(s.light ? 'light' : 'dark');
    ring(root, 760, 640, -260);
    brandbar(root, brand);
    const box = el('div', 'list', root);
    const title = s.title ? el('h2', '', box, rich(s.title)) : null;
    const check = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const items = s.items.map((text, i) => {
      const row = el('div', 'item', box);
      el('div', s.numbered ? 'num' : 'check', row, s.numbered ? String(i + 1) : check);
      el('div', '', row, rich(text));
      if (s.itemSize) row.style.fontSize = `${s.itemSize}px`;
      return row;
    });
    return (t, dur) => {
      if (title) appear(title, t, 0.1);
      const span = Math.min(1.1, (dur * 0.6) / items.length);
      items.forEach((row, i) => appear(row, t, 0.55 + i * span, 0.45, 30));
    };
  },

  // Aviso en la pantalla bloqueada.
  notif(root, s, brand) {
    root.classList.add('dark');
    ring(root, 1000, -420, 1250);
    brandbar(root, brand);
    const top = el('div', 'top', root);
    const tag = s.tag ? el('div', 'tag', top, s.tag) : null;
    const label = el('div', 'label', top, rich(s.label));
    label.style.fontSize = `${s.size || labelSize(s.label)}px`;
    const clock = el('div', 'clock', root, s.time);
    const card = el('div', 'notif', root);
    el('div', 'row', card, `<img src="${brand.icon}" alt=""><span>${brand.name}</span><span>${s.now || 'ahora'}</span>`);
    el('h3', '', card, rich(s.title));
    if (s.body) el('p', '', card, rich(s.body));
    const actions = s.actions ? el('div', 'actions', card, s.actions.map((a) => `<div>${a}</div>`).join('')) : null;
    return (t) => {
      if (actions) appear(actions, t, 1.7, 0.4, 16);
      if (tag) appear(tag, t, 0.05, 0.4, 20);
      appear(label, t, 0.12, 0.45, 30);
      appear(clock, t, 0.2, 0.5, 20);
      const p = easeOut((t - 0.75) / 0.55);
      card.style.opacity = p;
      card.style.transform = `translateY(${(1 - p) * -70}px) scale(${0.96 + 0.04 * p})`;
    };
  },

  // Video (p. ej. una partida grabada) en un marco, con título arriba y texto abajo.
  // Devuelve una promesa al buscar el instante, para que el cuadro se grabe ya dibujado.
  clip(root, s, brand) {
    root.classList.add('dark', 'clipscene');
    brandbar(root, brand);
    const top = el('div', 'top', root);
    const label = el('div', 'label', top, rich(s.label));
    label.style.fontSize = `${s.size || labelSize(s.label)}px`;
    const frame = el('div', s.tall ? 'clipframe tall' : 'clipframe', root); // tall: pantalla de celular vertical
    const video = el('video', '', frame);
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = s.src;
    const note = s.note ? el('div', 'clipnote', root, rich(s.note)) : null;
    return (t) => {
      appear(label, t, s.first ? -0.3 : 0.1, 0.45, 30);
      appear(frame, t, s.first ? -0.3 : 0.15, 0.5, 60);
      if (note) appear(note, t, 0.8, 0.45, 24);
      const want = Math.max(0, (s.from || 0) + t);
      if (Math.abs(video.currentTime - want) < 0.001) return null;
      return new Promise((ok) => {
        video.addEventListener('seeked', ok, { once: true });
        video.currentTime = want;
      });
    };
  },

  // Cierre con ícono, nombre, insignias de tienda y web.
  cta(root, s, brand) {
    root.classList.add('dark');
    const r1 = ring(root, 1100, -10, 120);
    const box = el('div', 'cta', root);
    const icon = el('img', 'icon', box);
    icon.src = brand.icon;
    const parts = [icon, el('div', 'name', box, brand.name), el('div', 'tagline', box, rich(s.tagline || brand.tagline))];
    if (s.pill) parts.push(el('div', 'pill', box, rich(s.pill)));
    const badges = el('div', 'badges', box);
    const STORE = { appstore: ['Descárgala en', 'App Store'], googleplay: ['Disponible en', 'Google Play'] };
    (brand.stores || ['appstore']).forEach((st) => {
      el('div', 'badge', badges, `<small>${STORE[st][0]}</small><b>${STORE[st][1]}</b>`);
    });
    parts.push(badges);
    if (brand.url) parts.push(el('div', 'url', box, brand.url));
    if (s.legal || brand.legal) parts.push(el('div', 'legal', box, s.legal || brand.legal));
    return (t) => {
      parts.forEach((node, i) => appear(node, t, 0.1 + i * 0.13, 0.5, 34));
      r1.style.transform = `scale(${1 + t * 0.015})`;
    };
  },
};
