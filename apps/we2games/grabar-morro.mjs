// Graba clips de "La toma del Morro" (we2games.itch.io) jugado por un robot, en vertical 9:16.
//   node apps/we2games/grabar-morro.mjs <carpeta del juego>            → todos los clips a clips/morro/
//   node apps/we2games/grabar-morro.mjs <carpeta del juego> <clip>     → solo ese
//   node apps/we2games/grabar-morro.mjs <carpeta del juego> --buscar <episodio> <semillas>  → resumen de partidas
// La carpeta del juego es la que tiene index.html, juego.js e img/ (no se guarda en este repo, que es público).
// Junto a cada .webm queda un .json con los efectos de sonido y su instante, para sonido-morro.mjs.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { CLIPS } from './clips-morro.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw new Error('Uso: node apps/we2games/grabar-morro.mjs <carpeta del juego> [clip]');
const game = pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href;
const only = process.argv[3];
const outDir = join(HERE, 'clips', 'morro');
mkdirSync(outDir, { recursive: true });
const BOT = readFileSync(join(HERE, 'morro-bot.js'), 'utf8');

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
// 336 × 2 = 672 = 3 veces los 224 píxeles del juego: al ser múltiplo exacto, el clip pesa varias veces menos.
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars'],
  defaultViewport: { width: 336, height: 597, deviceScaleFactor: 2 },
});

async function abre(c) {
  const page = await browser.newPage();
  if (c.tactil) await page.setViewport({ width: 336, height: 597, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('pageerror', (e) => console.error(c.name, 'error en el juego:', e.message));
  await page.evaluateOnNewDocument((seed) => {
    let s = seed;
    Math.random = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    window.__timers = new Map(); // los avisos en pantalla también siguen el reloj de la grabación
    let id = 0;
    window.setTimeout = (f, ms = 0) => { window.__timers.set(++id, [window.__n + (ms / 1000) * 60, f]); return id; };
    window.clearTimeout = (i) => window.__timers.delete(i);
    window.__n = 0; // pasos de 1/60 s
    window.requestAnimationFrame = () => 0; // el juego avanza solo cuando lo pide la grabación
    window.AudioContext = window.webkitAudioContext = undefined;
  }, c.semilla || 1);
  await page.goto(game, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([document.fonts.load('20px "Jersey 10"'), ...['atlas', 'final', 'portada'].map((n) => { const i = new Image(); i.src = `img/${n}.png`; return i.decode(); })]));
  await page.addScriptTag({ content: BOT });
  await page.addStyleTag({ content: `*{transition:none!important}${c.avisos ? '' : '#aviso{visibility:hidden}'}#bpausa,#saltar{visibility:hidden}` });
  await page.evaluate(async (c) => {
    const J = window.JUEGO;
    window.__fx = [];
    // eslint-disable-next-line no-undef
    Sonido.fx = (n) => window.__fx.push([window.__n / 60, n]);
    if (c.pantalla === 'menu') document.getElementById('jugar').click();
    if (c.ep) {
      J.previa(c.ep);
      await Promise.all(J.C.mapas.map((m) => { const i = new Image(); i.src = `img/${m}.png`; return i.decode(); }));
      if (c.pantalla !== 'previa') { window.instalaBot(c.bot || {}); if (c.tactil) window.dispatchEvent(new Event('resize')); J.empezar(false); }
    }
    if (c.escena) { J.escena(); if (!c.texto) document.getElementById('rollo').style.visibility = document.getElementById('rfin').style.visibility = 'hidden'; }
    window.__avanza = (k) => {
      for (let i = 0; i < k; i++) {
        if (c.escena) { J.pasoS(1 / 60); if (i === k - 1) J.pintaS(); } else if (c.ep && c.pantalla !== 'previa') { window.__bot(); J.avanza(1); }
        window.__n++;
        for (const [i, [cuando, f]] of window.__timers) if (window.__n >= cuando) { window.__timers.delete(i); f(); }
      }
    };
  }, c);
  await new Promise((r) => setTimeout(r, 200));
  return page;
}

if (only === '--buscar') {
  const ep = Number(process.argv[4]);
  const bot = JSON.parse(process.argv[6] || '{}');
  for (let semilla = 1; semilla <= Number(process.argv[5] || 10); semilla++) {
    const page = await abre({ name: `ep${ep}`, ep, semilla, bot });
    const r = await page.evaluate(() => {
      const J = window.JUEGO, linea = [];
      let k = 0, b0 = 0, caidas = [], arena = null, hito = null, rend = [], her = [], fin = null, r0 = 0, h0 = 0, v0 = 0;
      for (; k < 60 * 260 && J.estado === 'juego'; k++) {
        window.__avanza(1);
        const E = J.E, s = +(k / 60).toFixed(1);
        if (E.intentos > v0) { v0 = E.intentos; caidas.push(s); }
        if (E.rendidos > r0) { r0 = E.rendidos; rend.push(s); }
        if (E.heridos > h0) { h0 = E.heridos; her.push(s); }
        if (E.hito && !hito) hito = s;
        if (E.arena && !arena) arena = s;
        if (E.arena?.fin && !fin) fin = s;
        if (k % 300 === 299) { linea.push(`${Math.round(E.y)}/${E.bajas - b0}`); b0 = E.bajas; }
      }
      const E = J.E;
      return { estado: J.estado, s: +(k / 60).toFixed(1), pts: E.pts, vidas: E.vidas, bajas: E.bajas, caidas, rend, her, hito, arena, fin, cada5s: linea.join(' ') };
    });
    console.log(`ep${ep} semilla ${semilla}:`, JSON.stringify(r));
    await page.close();
  }
  await browser.close();
  process.exit(0);
}

// --hoja <episodio> <semilla> [archivo.jpg]: un cuadro por segundo de la partida completa, para elegir los tramos.
if (only === '--hoja') {
  const ep = Number(process.argv[4]), semilla = Number(process.argv[5]);
  const page = await abre({ name: 'hoja', ep, semilla, bot: {}, avisos: true });
  await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 0.5 });
  const t = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '1', '-c:v', 'mjpeg', '-i', 'pipe:0', '-vf', "drawtext=text='%{eif\\:t\\:d}':fontsize=30:fontcolor=yellow:box=1:boxcolor=black:x=4:y=290,scale=120:-1,tile=16x9", '-frames:v', '1', '-q:v', '3', process.argv[6] || `/tmp/hoja-${ep}.jpg`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const listo = new Promise((ok) => t.on('close', ok));
  for (let i = 0; i < 144; i++) {
    t.stdin.write(await page.screenshot({ type: 'jpeg', quality: 80 }));
    if ((await page.evaluate(() => { window.__avanza(60); return window.JUEGO.estado; })) === 'caido') break;
  }
  t.stdin.end();
  await listo;
  await browser.close();
  process.exit(0);
}

for (const c of CLIPS) {
  if (only && only !== c.name) continue;
  const page = await abre(c);
  if (c.desde) await page.evaluate((k) => window.__avanza(k), Math.round(c.desde * 60));
  if (c.hasta) await page.evaluate((f) => { let k = 0; while (!new Function('J', `return ${f}`)(window.JUEGO) && k++ < 60 * 300) window.__avanza(1); }, c.hasta);
  if (c.nombres) await page.evaluate(() => document.getElementById('saltar').click());
  const t0 = await page.evaluate(() => window.__n / 60);
  const ff = spawn(
    'ffmpeg',
    ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', 'pipe:0', '-an', '-vf', 'crop=672:1194', '-c:v', 'libvpx-vp9', '-crf', '42', '-b:v', '0', '-g', '60', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '5', '-pix_fmt', 'yuv420p', join(outDir, `${c.name}.webm`)],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const closed = new Promise((ok) => ff.on('close', ok));
  const rapido = c.rapido || 1;
  for (let f = 0; f < c.secs * 30; f++) {
    await page.evaluate((k) => window.__avanza(k), 2 * rapido);
    const shot = await page.screenshot({ type: 'jpeg', quality: 95, optimizeForSpeed: true });
    if (!ff.stdin.write(shot)) await new Promise((ok) => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  await closed;
  const fx = await page.evaluate((t0, r) => window.__fx.filter(([t]) => t >= t0).map(([t, n]) => [+((t - t0) / r).toFixed(2), n]), t0, rapido);
  writeFileSync(join(outDir, `${c.name}.json`), JSON.stringify(fx));
  const end = await page.evaluate(() => { const { E, estado } = window.JUEGO; return E ? { estado, pts: E.pts, vidas: E.vidas, bajas: E.bajas } : { estado }; });
  console.log(`${c.name}: desde ${t0.toFixed(1)} s`, JSON.stringify(end));
  await page.close();
}
await browser.close();
