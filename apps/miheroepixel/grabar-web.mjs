// Graba la página miheroepixel.cl vista en un celular (390x844) desde la copia en sitio/:
//   pagina.webm: recorrido de la página hasta "Ver vista previa gratis".
//   foto.webm:   cómo se abre una foto para tomar los colores de pelo, piel y polera del héroe.
// La "foto" es un dibujo (assets/foto-ejemplo.png), nunca una foto de un niño real.
//   node apps/miheroepixel/grabar-web.mjs [pagina|foto]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const HERE = dirname(fileURLToPath(import.meta.url));
const landing = pathToFileURL(join(HERE, 'sitio', 'index.html')).href;
const outDir = join(HERE, 'clips');
mkdirSync(outDir, { recursive: true });
const only = process.argv[2];
const FPS = 30;

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--allow-file-access-from-files', '--hide-scrollbars'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

async function openPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(landing, { waitUntil: 'load' });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    // Marca de "toque" para que se vea dónde se aprieta.
    const s = document.createElement('style');
    s.textContent = '#__tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid #fff;box-shadow:0 0 0 6px rgba(246,201,69,.6);pointer-events:none;z-index:99999;opacity:0;transition:none}';
    document.head.append(s);
    const t = document.createElement('div');
    t.id = '__tap';
    document.body.append(t);
  });
  await sleep(600);
  return page;
}

function encoder(file) {
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise((ok) => ff.on('close', ok));
  return {
    async frame(page) {
      const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
      if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
    },
    async end() {
      ff.stdin.end();
      await closed;
    },
  };
}

// Línea de tiempo: lista de pasos { dur, scrollTo?, tap?: selector|[x,y] (en la pantalla), act?: fn en la página }.
async function play(page, file, steps) {
  const enc = encoder(file);
  let y = await page.evaluate(() => scrollY);
  for (const st of steps) {
    const n = Math.round(st.dur * FPS);
    const from = y;
    let to = y;
    if (st.scrollTo != null) {
      to = typeof st.scrollTo === 'number' ? st.scrollTo : await page.evaluate((s, off) => document.querySelector(s).getBoundingClientRect().top + scrollY - off, st.scrollTo, st.offset ?? 90);
      to = Math.max(0, Math.round(to));
    }
    let tapAt = null;
    for (let f = 0; f < n; f++) {
      const p = f / Math.max(1, n - 1);
      if (to !== from) await page.evaluate((v) => scrollTo(0, v), from + (to - from) * ease(p / (st.scrollFrac || 0.8)));
      const tapFrame = Math.round(n * (st.tapAt ?? 0.35));
      if ((st.tap || st.tapFn) && f === tapFrame) {
        if (st.tapFn) tapAt = await st.tapFn(page);
        else {
          tapAt = Array.isArray(st.tap) ? st.tap : await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, st.tap);
          if (st.act) await page.evaluate(st.act);
        }
      }
      await page.evaluate((tap, k) => {
        const t = document.getElementById('__tap');
        if (!tap) { t.style.opacity = 0; return; }
        t.style.left = tap[0] + 'px';
        t.style.top = tap[1] + 'px';
        t.style.opacity = Math.max(0, 1 - k / 14);
        t.style.transform = `scale(${0.7 + Math.min(1, k / 6) * 0.4})`;
      }, tapAt, tapAt ? f - Math.round(n * (st.tapAt ?? 0.35)) : 0);
      await enc.frame(page);
    }
    y = to;
  }
  await enc.end();
}

if (!only || only === 'pagina') {
  const page = await openPage();
  await play(page, join(outDir, 'pagina.webm'), [
    { dur: 1.6 },
    { dur: 1.8, scrollTo: '.stage', offset: 120 },
    { dur: 1.8, scrollTo: '.steps', offset: 110 },
    { dur: 1.4, scrollTo: 1700 },
    { dur: 1.6, scrollTo: '#pedido', offset: 10 },
    { dur: 1.4, scrollTo: '#h_hair', offset: 260, tap: '#h_hair', tapAt: 0.85, act: () => { const e = document.getElementById('h_hair'); e.value = 'long'; e.dispatchEvent(new Event('change', { bubbles: true })); } },
    { dur: 1.2, tap: '#h_shirt', tapAt: 0.3, act: () => { const e = document.getElementById('h_shirt'); e.value = '#2f6fd6'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } },
    { dur: 1.4, scrollTo: '#heroSmall', offset: 340 },
    { dur: 1.8, scrollTo: '#r_tipo', offset: 160 },
    { dur: 1.8, scrollTo: 6450 },
    { dur: 1.8, scrollTo: 7300 },
    { dur: 2.2, scrollTo: 7900 },
  ]);
  await page.close();
  console.log('pagina: listo');
}

if (!only || only === 'foto') {
  const page = await openPage();
  const picker = '#heroPhoto input[type=file]';
  // Posiciones en la foto (fracciones del dibujo): pelo, piel (mejilla), polera.
  const spots = { Pelo: [0.5, 0.2], Piel: [0.36, 0.45], Polera: [0.5, 0.7] };
  const tapOnPhoto = (which) => async (page) => {
    const pt = await page.evaluate((frac) => {
      const cv = document.querySelector('#heroPhoto canvas');
      const r = cv.getBoundingClientRect();
      return [r.left + r.width * frac[0], r.top + r.height * frac[1]];
    }, spots[which]);
    await page.mouse.click(pt[0], pt[1]);
    return pt;
  };
  const center = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  const steps = [
    { dur: 1.4, scrollTo: '#heroPhoto', offset: 520 },
    { dur: 1.8, tapAt: 0.4, tapFn: async (page) => {
      const pt = await center('#heroPhoto label.pick');
      await (await page.$(picker)).uploadFile(join(HERE, 'assets', 'foto-ejemplo.png'));
      await sleep(600);
      return pt;
    } },
    { dur: 1.4, scrollTo: '#heroPhoto canvas', offset: 150 },
  ];
  for (const which of ['Pelo', 'Piel', 'Polera']) {
    steps.push({ dur: 1.7, tapAt: 0.4, tapFn: async (page) => {
      await page.evaluate((w) => [...document.querySelectorAll('#heroPhoto button')].find((b) => b.textContent.includes(w))?.click(), which);
      return tapOnPhoto(which)(page);
    } });
  }
  steps.push({ dur: 1.4, scrollTo: '#heroSmall', offset: 330 });
  steps.push({ dur: 2 });
  await play(page, join(outDir, 'foto.webm'), steps);
  await page.close();
  console.log('foto: listo');
}
await browser.close();
