// Arma el audio de cada reel de "La toma del Morro" con la música y los efectos del propio juego, en sincronía con las
// escenas (los efectos salen de los .json que deja grabar-morro.mjs). Escribe music/morro/<reel>.m4a.
//   node apps/we2games/sonido-morro.mjs <carpeta del juego> [reel]
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { REELS_MORRO } from './morro.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw new Error('Uso: node apps/we2games/sonido-morro.mjs <carpeta del juego> [reel]');
const codigo = readFileSync(join(resolve(process.argv[2]), 'sonido.js'), 'utf8');
const out = join(HERE, 'music', 'morro');
mkdirSync(out, { recursive: true });
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].filter(Boolean).find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });

for (const r of REELS_MORRO.flat()) {
  if (process.argv[3] && process.argv[3] !== r.id) continue;
  const fx = [];
  let t = 0;
  for (const s of r.scenes) {
    const f = s.src && join(HERE, 'clips', 'morro', `${basename(s.src, '.webm')}.json`);
    if (f && existsSync(f)) for (const [a, n] of JSON.parse(readFileSync(f, 'utf8'))) if (a >= s.from && a < s.from + s.dur) fx.push([t + a - s.from, n]);
    t += s.dur;
  }
  fx.sort((a, b) => a[0] - b[0]);
  const page = await browser.newPage();
  const b64 = await page.evaluate(async (codigo, tema, fx, dur) => {
    let ahora = 0, cada = [];
    const off = new OfflineAudioContext(1, Math.ceil((dur + 0.1) * 44100), 44100);
    // El juego cree que toca en vivo: el reloj lo mueve este bucle y todo queda agendado en un contexto sin parlantes.
    const ac = new Proxy(off, { get: (o, k) => (k === 'currentTime' ? ahora : k === 'state' ? 'running' : k === 'resume' || k === 'suspend' ? async () => {} : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });
    const ventana = { AudioContext: function () { return ac; } };
    const S = new Function('window', 'setInterval', 'clearInterval', `${codigo}\nreturn Sonido;`)(ventana, (f) => cada.push(f), (i) => { if (i) cada[i - 1] = null; });
    S.iniciar();
    if (tema === 'himno') S.himno(true); else S.musica(tema);
    let i = 0;
    for (let t = 0; t < dur; t += 0.05) {
      while (i < fx.length && fx[i][0] < t) { ahora = fx[i][0]; S.fx(fx[i][1]); i++; }
      ahora = t;
      for (const f of cada) f?.();
    }
    const d = (await off.startRendering()).getChannelData(0);
    const pcm = new Int16Array(d.length);
    for (let k = 0; k < d.length; k++) pcm[k] = Math.max(-1, Math.min(1, d[k])) * 32767;
    const u = new Uint8Array(pcm.buffer);
    let s = '';
    for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768));
    return btoa(s);
  }, codigo, r.tema, fx, t);
  const p = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', 'pipe:0', '-ac', '2', '-c:a', 'aac', '-b:a', '128k', join(out, `${r.id}.m4a`)], { input: Buffer.from(b64, 'base64'), stdio: ['pipe', 'inherit', 'inherit'] });
  if (p.status !== 0) throw new Error(`ffmpeg falló en ${r.id}`);
  console.log(`${r.id}: ${t.toFixed(1)} s, ${fx.length} efectos`);
  await page.close();
}
await browser.close();
