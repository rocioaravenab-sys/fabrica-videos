// Graba clips de Tiraunalechuga (we2games.itch.io) jugado por un bot, en vertical 9:16. Deja los .webm en clips/.
//   node apps/we2games/grabar.mjs <carpeta del juego>            (la que tiene index.html, img/ y letra/)
//   node apps/we2games/grabar.mjs <carpeta del juego> noche      (solo ese clip)
// El juego no se guarda en este repo: se usa la carpeta "tiraunalechuga" o una copia de la versión publicada.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw new Error('Uso: node apps/we2games/grabar.mjs <carpeta del juego> [clip]');
const game = pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href;
const only = process.argv[3];
const outDir = join(HERE, 'clips');
mkdirSync(outDir, { recursive: true });

// nivel 0-2, segundos, desde: segundos que se juegan antes de grabar, punteria: probabilidad de lanzar a tiempo,
// cont: contaminación inicial, semilla: para que la partida salga siempre igual.
const CLIPS = [
  { name: 'portada', inicio: true, secs: 4, semilla: 3 },
  { name: 'manana', nivel: 0, secs: 9, desde: 2.2, punteria: 1, semilla: 11 },
  { name: 'tarde', nivel: 1, secs: 8, desde: 2.2, punteria: 1, semilla: 7 },
  { name: 'noche', nivel: 2, secs: 9, desde: 2.2, punteria: 1, semilla: 5 },
  { name: 'director', nivel: 2, secs: 9, desde: 2.4, punteria: 1, solo: 'director', semilla: 9 },
  { name: 'gerente', nivel: 1, secs: 8, desde: 2.4, punteria: 1, solo: 'gerente', semilla: 4 },
  { name: 'baldes', nivel: 0, secs: 9, desde: 2.4, punteria: 0, semilla: 21 },
  // Sin tirar ninguna lechuga, de principio a fin, al doble de velocidad.
  { name: 'contaminado', nivel: 0, secs: 14, desde: 2, punteria: 0, rapido: 2, semilla: 13 },
  { name: 'racha', nivel: 0, secs: 10, desde: 2.4, punteria: 1, cont: 28, ritmo: 1.1, semilla: 17 },
  // Los últimos segundos de una partida completa del bot: el puntaje es real.
  { name: 'final', nivel: 0, secs: 7, completa: true, punteria: 1, semilla: 2 },
];

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars'],
  defaultViewport: { width: 360, height: 640, deviceScaleFactor: 2 },
});

async function record(c) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(c.name, 'error en el juego:', e.message));
  await page.evaluateOnNewDocument((seed) => {
    let s = seed;
    Math.random = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // Reloj virtual: el juego avanza exactamente 1/30 s por cuadro grabado.
    let now = 0;
    let queue = [];
    window.requestAnimationFrame = (cb) => queue.push(cb);
    window.__step = (ms) => {
      now += ms;
      const q = queue;
      queue = [];
      q.forEach((cb) => cb(now));
    };
    window.AudioContext = window.webkitAudioContext = undefined;
  }, c.semilla);
  await page.goto(game, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.getElementById('jugar').disabled);
  await page.evaluate(() => document.fonts.load('20px "Jersey 10"'));
  await new Promise((r) => setTimeout(r, 900)); // tintes de tarde y noche

  if (!c.inicio) {
    await page.evaluate((c) => {
      const T = window.tiraunalechuga;
      // La música necesita audio, que aquí no hay: el botón igual inicia la partida.
      T.MUSICA.toca = () => {};
      document.getElementById('jugar').click();
      for (let i = 0; i < c.nivel; i++) {
        T.E.aviso = 0;
        T.E.t = 0.001;
        T.paso(0.01);
      }
      T.E.cont = c.cont || 0;
      window.__bot = () => {
        const E = T.E;
        if (E.modo !== 'juega' || E.aviso > 0) return;
        if (c.ritmo && E.prox > c.ritmo) E.prox = c.ritmo;
        for (const p of E.gente) {
          if (c.solo && !p.visto) {
            p.tipo = c.solo;
            p.cara = (c.solo === 'director' ? ['d0', 'd1'] : ['g0', 'g1'])[Math.floor(Math.random() * 2)];
            p.paraguas = c.solo === 'director';
          }
          if (!p.visto) {
            p.visto = true;
            p.va = Math.random() < c.punteria;
            p.reaccion = c.completa ? 0 : 0.45 + Math.random() * 0.5;
          }
        }
        if (E.espera > 0 || E.lechugas.length) return;
        const margen = c.completa ? 24 : c.ritmo ? 40 : 95; // que se vean bien antes del lechugazo
        const urge = (p) => (p.fase === 'levanta' ? 10 + p.t : 0); // primero el que está por vaciar
        const p = [...E.gente].sort((a, b) => urge(b) - urge(a)).find((p) => p.va && p.golpe <= 0 && p.x > margen && p.x < T.W - margen && ((p.fase === 'camina' && p.t > p.reaccion + 0.5) || p.fase === 'levanta'));
        if (!p) return;
        const lead = p.fase === 'camina' ? Math.min(Math.abs(p.meta - p.x), p.vel * 0.32) * p.dir : 0;
        T.lanza(p.x + lead, T.PIE - 50);
      };
    }, c);
    await page.evaluate((n) => {
      for (let f = 0; f < n; f++) {
        window.__bot();
        window.__step(1000 / 30);
      }
    }, Math.round((c.desde || 0) * 30));
    if (c.completa) {
      await page.evaluate(() => {
        const { E } = window.tiraunalechuga;
        while (E.modo === 'juega' && !(E.nivel === 2 && E.t < 5)) {
          window.__bot();
          window.__step(1000 / 30);
        }
      });
    }
  }

  const ff = spawn(
    'ffmpeg',
    ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', 'pipe:0', '-an', '-vf', 'scale=720:-2', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-g', '30', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '5', '-pix_fmt', 'yuv420p', join(outDir, `${c.name}.webm`)],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const closed = new Promise((ok) => ff.on('close', ok));
  for (let f = 0; f < c.secs * 30; f++) {
    await page.evaluate((n) => {
      for (let i = 0; i < n; i++) {
        window.__bot?.();
        window.__step(1000 / 30);
      }
    }, c.rapido || 1);
    const shot = await page.screenshot({ type: 'jpeg', quality: 95, optimizeForSpeed: true });
    if (!ff.stdin.write(shot)) await new Promise((ok) => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  await closed;
  const end = await page.evaluate(() => ({ puntos: window.tiraunalechuga.E.puntos, cont: window.tiraunalechuga.E.cont, modo: window.tiraunalechuga.E.modo }));
  await page.close();
  console.log(`${c.name}: ${JSON.stringify(end)}`);
}

for (const c of CLIPS) if (!only || only === c.name) await record(c);

// Dibujos sueltos del juego (fauna, ejecutivos, lechuga) para las fichas y el ícono.
if (!only || only === 'dibujos') {
  const { readFileSync, writeFileSync } = await import('node:fs');
  const html = readFileSync(join(resolve(process.argv[2]), 'index.html'), 'utf8');
  const mapa = JSON.parse(/MAPA = (\{.*?\})[;,\n]/s.exec(html)[1]);
  const page = await browser.newPage();
  await page.goto(game, { waitUntil: 'load' });
  const cut = (n) =>
    page.evaluate(async ([x, y, w, h], icon) => {
      const i = new Image();
      i.src = 'img/hoja.webp';
      await i.decode();
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      if (icon) {
        c.width = c.height = 512;
        g.fillStyle = '#2f86d2';
        g.fillRect(0, 0, 512, 512);
        g.imageSmoothingEnabled = false;
        const k = Math.floor(400 / Math.max(w, h));
        g.drawImage(i, x, y, w, h, (512 - w * k) / 2, (512 - h * k) / 2, w * k, h * k);
      } else {
        c.width = w;
        c.height = h;
        g.drawImage(i, x, y, w, h, 0, 0, w, h);
      }
      return c.toDataURL('image/png').split(',')[1];
    }, mapa[n], n === 'lechuga');
  const names = { bagrecito: 'bagrecito', coipo: 'coipo', garza: 'garza', lagartija: 'lagartija', ejecutivo: 'e1camina0', gerente: 'g0camina0', director: 'd0camina0P', icon: 'lechuga' };
  for (const [file, key] of Object.entries(names)) writeFileSync(join(HERE, 'assets', `${file}.png`), Buffer.from(await cut(key), 'base64'));
  console.log('dibujos: listo');
}
await browser.close();
