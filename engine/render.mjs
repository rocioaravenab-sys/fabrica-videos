// Genera los videos de una app: pide el plan a apps/<app>/app.mjs, abre player.html en Chrome
// sin ventana, avanza cuadro a cuadro y pasa cada cuadro a ffmpeg.
//
//   node engine/render.mjs metalchile                      → videos de hoy
//   node engine/render.mjs metalchile --date 2026-12-02 --days 7
//   node engine/render.mjs metalchile --only agenda --still 3   → un cuadro suelto (PNG) para revisar
//   node engine/render.mjs metalchile --sheet                    → hoja de contacto por video (JPG)
//   node engine/render.mjs metalchile --days 7 --out panel/videos/metalchile --saltar-existentes  → solo los que falten
//
// Deja en out/<app>/: <fecha>-<id>.mp4, <fecha>-<id>.json (texto de la publicación) y una portada .jpg.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { fechaDelTurno } from './turno.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30;
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4' };
const CHROMES = [
  process.env.CHROME,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const app = args[0];
if (!app || app.startsWith('--')) throw new Error('Uso: node engine/render.mjs <app> [--date AAAA-MM-DD] [--days N] [--only id]');
const slot = opt('--slot'); // solo los videos de ese turno del día (1 = 12:00, 2 = 19:00)
// En corridas programadas, el día del turno (no el de la hora real, por si GitHub la atrasó; ver engine/turno.mjs).
const today = fechaDelTurno({ date: opt('--date'), slot }).date;
const days = Number(opt('--days') || 1);
const only = opt('--only');
const stillAt = opt('--still') != null ? Number(opt('--still')) : null;
const sheet = args.includes('--sheet');
const skipExisting = args.includes('--saltar-existentes'); // no vuelve a generar los .mp4 que ya están en la carpeta de salida

const mod = await import(pathToFileURL(join(ROOT, 'apps', app, 'app.mjs')).href);
const brand = { app, ...mod.brand, icon: `/apps/${app}/assets/icon.png`, shots: `/apps/${app}/shots` };
// --reel NOMBRE: un video especial que la app exporta con ese nombre (p. ej. RECORRIDO), fuera del plan diario.
const special = opt('--reel');
let jobs = special
  ? !mod[special] ? [] : [{ date: today, slot: 0, ...mod[special], reel: { scenes: mod[special].scenes }, caption: mod[special].caption }]
  : await mod.plan({ date: today, days, root: join(ROOT, 'apps', app) });
if (only) jobs = jobs.filter((j) => j.id.includes(only));
if (slot) jobs = jobs.filter((j) => String(j.slot || 1) === slot);
if (!jobs.length) {
  console.log('No hay videos que generar.');
  process.exit(0);
}

// Imágenes remotas (afiches de conciertos, etc.): se bajan a cache/ para que el video no dependa de la red.
const cacheDir = join(ROOT, 'cache');
mkdirSync(cacheDir, { recursive: true });
async function localize(url) {
  const file = join(cacheDir, createHash('sha1').update(url).digest('hex').slice(0, 16) + '.img');
  if (!existsSync(file)) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (fabrica-videos)' }, signal: AbortSignal.timeout(15000) });
      if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image/')) throw new Error(String(res.status));
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    } catch (e) {
      console.warn(`  No pude bajar la imagen ${url} (${e.message}); va sin foto.`);
      return null;
    }
  }
  return `/cache/${file.split('/').pop()}`;
}
async function localizeDeep(x) {
  if (Array.isArray(x)) return Promise.all(x.map(localizeDeep));
  if (x && typeof x === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(x)) out[k] = k === 'image' && typeof v === 'string' && /^https?:/.test(v) ? await localize(v) : await localizeDeep(v);
    return out;
  }
  return x;
}

const server = createServer((req, res) => {
  const file = normalize(join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  const type = file.endsWith('.img') ? 'image/jpeg' : MIME[extname(file)] || 'application/octet-stream';
  // Los videos necesitan pedidos por rangos para poder saltar a cualquier instante.
  const size = statSync(file).size;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    const start = m[1] ? Number(m[1]) : 0;
    const end = m[2] ? Number(m[2]) : size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/engine/player.html`;

const browser = await puppeteer.launch({
  executablePath: CHROMES.find((p) => existsSync(p)),
  headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
});

const outDir = opt('--out') ? resolve(opt('--out')) : join(ROOT, 'out', app);
mkdirSync(outDir, { recursive: true });

for (const job of jobs) {
  const name = `${job.date}-${job.id}`;
  if (skipExisting && stillAt == null && !sheet && existsSync(join(outDir, `${name}.mp4`))) continue;
  const reel = await localizeDeep(job.reel);
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify({ app, date: job.date, slot: job.slot ?? 1, id: job.id, artist: job.artist || null, caption: job.caption, title: job.title, reel, brand }, null, 2));
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('Error en la página:', e.message));
  await page.goto(base, { waitUntil: 'load' });
  const duration = await page.evaluate((r, b) => window.load(r, b), reel, brand);

  if (stillAt != null) {
    await page.evaluate((t) => window.seek(t), stillAt);
    const file = join(outDir, `${name}-${String(stillAt).replace('.', '_')}s.png`);
    writeFileSync(file, await page.screenshot({ type: 'png' }));
    console.log(file);
    await page.close();
    continue;
  }

  // Portada: el primer cuadro (la frase gancho ya está visible).
  await page.evaluate(() => window.seek(0.5));
  writeFileSync(join(outDir, `${name}.jpg`), await page.screenshot({ type: 'jpeg', quality: 88 }));

  if (sheet) {
    const file = join(outDir, 'hojas', `${name}.jpg`);
    mkdirSync(dirname(file), { recursive: true });
    const tile = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', 'pipe:0', '-vf', `scale=270:-1,tile=${reel.scenes.length}x1`, '-frames:v', '1', '-q:v', '3', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise((ok) => tile.on('close', ok));
    let at = 0;
    for (const scene of reel.scenes) {
      at += scene.dur;
      await page.evaluate((t) => window.seek(t), at - 0.35);
      tile.stdin.write(await page.screenshot({ type: 'jpeg', quality: 85 }));
    }
    tile.stdin.end();
    await closed;
    console.log(file);
    await page.close();
    continue;
  }

  const file = join(outDir, `${name}.mp4`);
  // Música: la que pida el video, o una de las de la app (rotando según el nombre). Sin música, pista en
  // silencio, porque algunas redes rechazan videos sin audio.
  const songs = mod.brand.music || [];
  const song = job.music || songs[parseInt(createHash('md5').update(name).digest('hex').slice(0, 8), 16) % (songs.length || 1)];
  const audioIn = song ? ['-stream_loop', '-1', '-i', join(ROOT, 'apps', app, song)] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'];
  const fadeAt = Math.max(0, duration - 1.2).toFixed(2);
  const audioFx = song ? ['-af', `afade=t=in:d=0.03,afade=t=out:st=${fadeAt}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11`, '-ar', '44100'] : [];
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-loglevel', 'error', '-y',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0',
      ...audioIn,
      '-map', '0:v', '-map', '1:a', '-t', duration.toFixed(3), ...audioFx,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', song ? '160k' : '96k', '-movflags', '+faststart', file,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = new Promise((ok, fail) => ffmpeg.on('close', (code) => (code === 0 ? ok() : fail(new Error(`ffmpeg salió con ${code}`)))));
  const frames = Math.round(duration * FPS);
  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS);
    const shot = await page.screenshot({ type: 'jpeg', quality: 92, optimizeForSpeed: true });
    if (!ffmpeg.stdin.write(shot)) await new Promise((ok) => ffmpeg.stdin.once('drain', ok));
  }
  ffmpeg.stdin.end();
  await done;
  await page.close();
  console.log(`${name}: ${duration.toFixed(1)} s, ${frames} cuadros en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

await browser.close();
server.close();
