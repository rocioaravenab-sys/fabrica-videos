// Escenas propias de We2Games: el juego a pantalla completa y fichas con los dibujos del juego.
import { appear, clamp, el, rich } from '../../engine/lib.js';
import { SCENES as BASE, brandbar as barra } from '../../engine/scenes.js';

// Los reels de La toma del Morro (s.morro) llevan la bandera del juego como ícono y los colores de theme.css (.morro).
const brandbar = (root, brand, s = {}) => barra(root, s.morro ? { ...brand, icon: `/apps/${brand.app}/assets/morro-icon.png` } : brand);

function game(root, s) {
  root.classList.add('dark', 'juego');
  if (s.morro) root.classList.add('morro');
  const video = el('video', '', root);
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = s.src;
  return (t) => {
    const want = Math.max(0, (s.from || 0) + t);
    if (Math.abs(video.currentTime - want) < 0.001) return null;
    return new Promise((ok) => {
      video.addEventListener('seeked', ok, { once: true });
      video.currentTime = want;
    });
  };
}

export const SCENES = {
  // Partida grabada a pantalla completa con una placa de texto sobre el cielo (sin label, solo el juego).
  juego(root, s) {
    const seek = game(root, s);
    if (!s.label) return seek;
    const placa = el('div', 'placa', root, rich(s.label));
    if (s.top) placa.style.top = `${s.top}px`;
    if (s.size) placa.style.fontSize = `${s.size}px`;
    return (t) => {
      const p = Math.min(1, Math.max(0, (t - 0.1) / 0.18));
      placa.style.opacity = p > 0 ? 1 : 0;
      placa.style.transform = `translateX(-50%) scale(${0.8 + 0.2 * p})`;
      return seek(t);
    };
  },
  // Frase gancho gigante sobre la partida oscurecida.
  grito(root, s, brand) {
    const seek = game(root, s);
    el('div', 'velo', root);
    brandbar(root, brand, s);
    const box = el('div', 'grito', root);
    const n = s.text.replace(/\*/g, '').length;
    const big = el('div', 'texto', box, rich(s.text));
    big.style.fontSize = `${s.size || (n <= 28 ? 190 : n <= 46 ? 160 : 136)}px`;
    const sub = s.sub ? el('div', 'sub', box, rich(s.sub)) : null;
    return (t) => {
      appear(big, t, s.first ? -0.5 : 0.05, 0.3, 40);
      if (sub) appear(sub, t, 0.5, 0.3, 24);
      return seek(t);
    };
  },
  fichas(root, s, brand) {
    root.classList.add('dark');
    brandbar(root, brand);
    const box = el('div', s.altas ? 'fichas altas' : 'fichas', root);
    const h = el('h2', '', box, rich(s.title));
    const rows = s.items.map((it) => {
      const row = el('div', 'ficha', box);
      const foto = el('div', 'foto', row);
      el('img', '', foto).src = `/apps/${brand.app}/assets/${it.img}.png`;
      el('div', '', row, `<b>${rich(it.name)}</b><span>${rich(it.text)}</span>`);
      return row;
    });
    return (t) => {
      appear(h, t, 0.05, 0.3);
      rows.forEach((row, i) => appear(row, t, 0.45 + i * 0.7, 0.3, 30));
    };
  },
  // Pregunta con tres alternativas y cuenta regresiva; al final se marca la correcta (s.ok).
  trivia(root, s, brand) {
    const seek = game(root, s);
    el('div', 'velo', root);
    brandbar(root, brand, s);
    const box = el('div', 'trivia', root);
    const h = el('h2', '', box, rich(s.q));
    const ops = s.ops.map((o, i) => el('div', 'op', box, `<i>${'ABC'[i]}</i><span>${rich(o)}</span>`));
    const barraT = el('div', 'tiempo', box, '<b></b>');
    const REV = s.dur - 1.5;
    return (t) => {
      appear(h, t, 0.05, 0.25, 30);
      ops.forEach((o, i) => {
        appear(o, t, 0.3 + i * 0.12, 0.25, 24);
        o.classList.toggle('ok', t >= REV && i === s.ok);
        if (t >= REV && i !== s.ok) o.style.opacity = 0.35;
      });
      barraT.style.opacity = t < REV ? 1 : 0;
      barraT.firstChild.style.width = `${100 * (1 - clamp((t - 0.5) / (REV - 0.5)))}%`;
      return seek(t);
    };
  },
  // Frase histórica con su autor.
  cita(root, s, brand) {
    const seek = game(root, s);
    el('div', 'velo', root);
    brandbar(root, brand, s);
    const box = el('div', 'grito', root);
    const big = el('div', 'texto', box, rich(s.text));
    big.style.fontSize = '170px';
    const quien = el('div', 'sub', box, rich(s.quien));
    return (t) => {
      appear(big, t, 0.05, 0.4, 40);
      appear(quien, t, 0.8, 0.4, 24);
      return seek(t);
    };
  },
  cta(root, s, brand) {
    if (s.morro) root.classList.add('morro');
    return BASE.cta(root, s, { ...brand, ...s.marca });
  },
};
