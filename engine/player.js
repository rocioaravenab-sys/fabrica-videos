// Dibuja un reel como función pura del tiempo: window.seek(t) deja la página en el instante t.
// render.mjs llama a window.load(reel, brand) y luego avanza cuadro a cuadro.
// Para revisar en vivo: player.html?app=metalchile&reel=<id>&play=1 (lee out/<app>/<id>.json).
import { clamp, el } from './lib.js';
import { SCENES as BASE } from './scenes.js';

const FADE = 0.35;

window.load = async (reel, brand) => {
  document.getElementById('theme').href = `/apps/${brand.app}/theme.css`;
  let extra = {};
  if (brand.extraScenes) extra = (await import(`/apps/${brand.app}/scenes.js`)).SCENES;
  const SCENES = { ...BASE, ...extra };
  await new Promise((ok) => (document.getElementById('theme').sheet ? ok() : document.getElementById('theme').addEventListener('load', ok, { once: true })));

  const stage = document.getElementById('stage');
  stage.innerHTML = '';
  let start = 0;
  const timeline = reel.scenes.map((s, i) => {
    if (!SCENES[s.type]) throw new Error(`Escena desconocida: ${s.type}`);
    const root = el('div', 'scene', stage);
    root.style.zIndex = i;
    const entry = { root, start, dur: s.dur, update: SCENES[s.type](root, { ...s, first: i === 0 }, brand) };
    start += s.dur;
    return entry;
  });
  window.duration = start;
  window.seek = (T) => {
    const waits = [];
    timeline.forEach((sc, i) => {
      const t = T - sc.start;
      const visible = t >= 0 && T < sc.start + sc.dur + FADE;
      sc.root.style.display = visible ? 'block' : 'none';
      if (!visible) return;
      sc.root.style.opacity = i === 0 ? 1 : clamp(t / FADE);
      const w = sc.update(t, sc.dur);
      if (w) waits.push(w);
    });
    return waits.length ? Promise.all(waits).then(() => null) : null;
  };
  await document.fonts.ready;
  await Promise.all((brand.fonts || []).map((f) => document.fonts.load(f)));
  await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  await Promise.all([...document.querySelectorAll('video')].map((v) => (v.readyState >= 2 ? null : new Promise((ok) => v.addEventListener('loadeddata', ok, { once: true })))));
  await window.seek(0);
  return start;
};

const params = new URLSearchParams(location.search);
if (params.get('reel')) {
  const app = params.get('app');
  const spec = await (await fetch(`/out/${app}/${params.get('reel')}.json`)).json();
  await window.load(spec.reel, spec.brand);
  if (params.get('play')) {
    const t0 = performance.now();
    const tick = () => {
      window.seek(((performance.now() - t0) / 1000) % window.duration);
      requestAnimationFrame(tick);
    };
    tick();
  }
}
