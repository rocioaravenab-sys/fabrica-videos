// Graba peleas reales de "Franco y Orejita" jugadas por un bot y las guarda en clips/.
// Cada clip empieza en una pelea distinta (se salta hasta ahí con la partida guardada del juego).
//   node apps/franco/grabar.mjs <ruta a juego/index.html> [segundos por clip]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = dirname(fileURLToPath(import.meta.url));
const game = pathToFileURL(resolve(process.argv[2])).href;
const SECS = Number(process.argv[3] || 14);
const outDir = join(HERE, 'clips');
mkdirSync(outDir, { recursive: true });

// [zona, paso, nombre] de cada pelea (ver ZONES en el juego).
export const PELEAS = [
  [0, 1, 'cucarachas'], [0, 5, 'cucaracha-y-rata'], [0, 6, 'jefe-peluchon'],
  [1, 1, 'arana-y-rata'], [1, 5, 'aranas'], [1, 6, 'jefe-estiron'],
  [2, 1, 'paltas'], [2, 4, 'palta-y-arana'], [2, 5, 'jefe-robotractor'],
  [3, 1, 'fichas'], [3, 2, 'garra-y-ficha'],
];

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'], defaultViewport: { width: 1100, height: 660, deviceScaleFactor: 2 } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (const [zone, node, name] of PELEAS) {
  const file = join(outDir, `${name}.webm`);
  const page = await browser.newPage();
  // Partida guardada: empieza justo antes de esa pelea, con todos los golpes y amigos para que se vea entretenido.
  await page.evaluateOnNewDocument((zone, node) => {
    // Reloj virtual: el juego avanza exactamente 1/30 s por cuadro grabado, sin depender de la velocidad de la máquina.
    let now = 0;
    let queue = [];
    window.requestAnimationFrame = (cb) => queue.push(cb);
    window.__step = (ms) => {
      now += ms;
      const q = queue;
      queue = [];
      q.forEach((cb) => cb(now));
    };
    window.__realRAF = setInterval(() => window.__step(16.7), 16.7); // mientras se navega por los menús
    localStorage.setItem('franco-save', JSON.stringify({ zone, node, hp: 100, maxHp: 100, energy: 60, moves: ['patada', 'super'], allies: ['freyja', 'eric', 'vicenta'], items: { nuggets: 3 }, trophies: [], perfects: 0, mice: 0, called: [], lang: 0, done: false, tut: true }));
  }, zone, node);
  await page.goto(game);
  await sleep(1200);
  // Avanza los menús hasta que aparezcan los controles de pelea.
  for (let i = 0; i < 25; i++) {
    const names = await page.$$eval('#buttons button', (bs) => bs.filter((x) => x.offsetParent).map((x) => x.textContent));
    if (names.some((n) => n.includes('Katana'))) break;
    const bt = await page.$$('#buttons button:not([disabled])');
    const idx = names.findIndex((n) => !/Trofeos|Curar/.test(n));
    if (bt[idx]) await bt[idx].click();
    await sleep(450);
  }
  // Bot: camina hacia el monstruo, combina golpes, salta los ataques bajos, se cubre de los agarres y usa especial y amigos.
  await page.evaluate(() => {
    clearInterval(window.__realRAF);
    window.__bot = () => {
      if (typeof F === 'undefined' || !F || F.ended) return;
      const h = F.hero;
      const f = F.foe;
      if (!f || f.dead) {
        KEYS.right = false;
        return;
      }
      const d = f.x - h.x;
      const busy = f.state && !['walk', 'idle', 'hurt', 'stun'].includes(f.state);
      const sp = FOE_AI[f.id]?.sp;
      KEYS.block = false;
      if (busy && Math.abs(d) < 160) {
        KEYS.right = false;
        if (sp?.low) heroJump();
        else KEYS.block = true;
        return;
      }
      if (S.energy >= 100) doSpecial();
      if (F.friend >= 100) callAlly();
      if (d > 46) KEYS.right = true;
      else {
        KEYS.right = false;
        heroAttack(Math.random() < 0.65 ? 'punch' : 'kick');
      }
    };
  });
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise((ok) => ff.on('close', ok));
  for (let f = 0; f < SECS * 30; f++) {
    const jpg = await page.evaluate((f) => {
      if (f % 3 === 0) window.__bot();
      window.__step(1000 / 30);
      return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1];
    }, f);
    if (!ff.stdin.write(Buffer.from(jpg, 'base64'))) await new Promise((ok) => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  await closed;
  await page.close();
  console.log(`${name}: listo`);
}
await browser.close();
