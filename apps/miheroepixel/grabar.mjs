// Graba clips del juego de ejemplo de miheroepixel.cl (Tomás y el Rescate de Conejo Pompón) jugado por un bot,
// y el armador del héroe de la página cambiando pelo, piel y polera. Deja los .webm en clips/.
//   node apps/miheroepixel/grabar.mjs            (usa la copia en sitio/, que baja el workflow "Traer sitio")
//   node apps/miheroepixel/grabar.mjs jefe-final (solo ese clip)
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = dirname(fileURLToPath(import.meta.url));
const game = pathToFileURL(join(HERE, 'sitio', 'ejemplo.html')).href;
const landing = pathToFileURL(join(HERE, 'sitio', 'index.html')).href;
const outDir = join(HERE, 'clips');
mkdirSync(outDir, { recursive: true });
const onlyClip = process.argv[2];

// [nombre, zona, paso, segundos] de cada escena del juego (ver ZONES en ejemplo.html).
const CLIPS = [
  ['secuestro', 0, 0, 12],
  ['cucarachas', 0, 1, 13],
  ['jefe-peluchon', 0, 5, 14],
  ['aranas', 1, 4, 13],
  ['jefe-estiron', 1, 5, 14],
  ['garra-y-ficha', 2, 3, 13],
  ['jefe-conejo', 2, 5, 14],
  ['jefe-final', 2, 7, 15],
];

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files'],
  defaultViewport: { width: 1100, height: 660, deviceScaleFactor: 2 },
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function encoder(file, vf = []) {
  const ff = spawn(
    'ffmpeg',
    ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', 'pipe:0', ...vf, '-an', '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', file],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const closed = new Promise((ok) => ff.on('close', ok));
  return {
    async write(b64) {
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((ok) => ff.stdin.once('drain', ok));
    },
    async end() {
      ff.stdin.end();
      await closed;
    },
  };
}

for (const [name, zone, node, secs] of CLIPS) {
  if (onlyClip && name !== onlyClip) continue;
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(name, 'error en el juego:', e.message));
  await page.evaluateOnNewDocument((zone, node) => {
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
    window.__realRAF = setInterval(() => window.__step(16.7), 16.7);
    // Partida guardada justo antes de esa escena, con amigos y golpes para que se vea entretenido.
    const allies = zone === 0 && node < 3 ? [] : zone === 0 ? ['dominga', 'xoya'] : ['dominga', 'xoya', 'gaspar', 'freyja'];
    const save = { zone, node, hp: 100, maxHp: 100, energy: 60, moves: ['tackle', 'patada'], allies, items: { nuggets: 3 }, trophies: [], perfects: 0, mice: 0, called: [], lang: 0, done: false, tut: true };
    localStorage.setItem('heroe-pixel-ejemplo-tomas', JSON.stringify(save));
  }, zone, node);
  await page.goto(game);
  await sleep(1200);
  // Avanza el menú de inicio ("Seguir") hasta entrar a la escena.
  for (let i = 0; i < 25; i++) {
    const names = await page.$$eval('#buttons button', (bs) => bs.filter((x) => x.offsetParent).map((x) => x.textContent));
    if (names.some((n) => n.includes('Katana'))) break;
    if (name === 'secuestro' && i > 0) break;
    const bt = await page.$$('#buttons button:not([disabled])');
    const idx = names.findIndex((n) => /Seguir|Continue/.test(n));
    const pick = idx >= 0 ? idx : names.findIndex((n) => !/Trofeos|Curar|Nueva/.test(n));
    if (bt[pick]) await bt[pick].click();
    await sleep(450);
  }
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
  const enc = encoder(join(outDir, `${name}.webm`));
  for (let f = 0; f < secs * 30; f++) {
    // En las escenas de historia se pasa al siguiente diálogo cada 2,2 s.
    if (name === 'secuestro' && f > 0 && f % 66 === 0) {
      const bt = await page.$$('#buttons button:not([disabled])');
      if (bt.length) await bt[bt.length - 1].click().catch(() => {});
    }
    const png = await page.evaluate((f) => {
      if (f % 3 === 0) window.__bot();
      window.__step(1000 / 30);
      return document.getElementById('c').toDataURL('image/png').split(',')[1];
    }, f);
    await enc.write(png);
  }
  await enc.end();
  await page.close();
  console.log(`${name}: listo`);
}

// Armador del héroe: el mismo dibujo de la página, cambiando peinado, pelo, piel y polera.
if (!onlyClip || onlyClip === 'armador') {
  const page = await browser.newPage();
  await page.goto(landing);
  await sleep(800);
  const looks = [
    ['wavy', '#3b2416', 'clara', '#e2483d', false],
    ['long', '#e8c46a', 'clara', '#2f6fd6', false],
    ['ponytail', '#1a1410', 'morena', '#f6c945', false],
    ['wavy', '#7a3b1c', 'media', '#3fae5a', true],
    ['long', '#1a1410', 'oscura', '#a24bd6', false],
    ['ponytail', '#c0602a', 'clara', '#ff7eb6', true],
    ['wavy', '#1a1410', 'morena', '#2f6fd6', false],
  ];
  const enc = encoder(join(outDir, 'armador.webm'), ['-vf', 'scale=900:540:flags=neighbor']);
  for (let f = 0; f < looks.length * 30; f++) {
    const png = await page.evaluate((look) => {
      const set = (id, v) => {
        const e = document.getElementById(id);
        if (!e) return;
        if (e.type === 'checkbox') e.checked = v;
        else e.value = v;
        e.dispatchEvent(new Event('input', { bubbles: true }));
        e.dispatchEvent(new Event('change', { bubbles: true }));
      };
      [['h_hair', look[0]], ['h_hair_color', look[1]], ['h_skin', look[2]], ['h_shirt', look[3]], ['h_glasses', look[4]]].forEach(([id, v]) => set(id, v));
      // Lo pone sobre el mismo fondo de la vista previa (cielo y pasto), en formato 5:3.
      const c = document.createElement('canvas');
      c.width = 90;
      c.height = 54;
      const g = c.getContext('2d');
      g.fillStyle = '#2b3a7a';
      g.fillRect(0, 0, 90, 54);
      g.fillStyle = '#2f5b3c';
      g.fillRect(0, 46, 90, 8);
      g.drawImage(document.getElementById('heroBig'), 23, 0);
      return c.toDataURL('image/png').split(',')[1];
    }, looks[Math.floor(f / 30)]);
    await enc.write(png);
  }
  await enc.end();
  await page.close();
  console.log('armador: listo');
}
await browser.close();
