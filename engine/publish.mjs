// Publica los videos del día de una app en sus redes, con las APIs oficiales (gratis).
//
//   node engine/publish.mjs metalchile [--date AAAA-MM-DD] [--dry-run]
//
// Lee out/<app>/<fecha>-*.mp4 y su .json (texto). Las credenciales van en variables de entorno
// (secretos de GitHub Actions), con el nombre de la app en mayúsculas:
//   IG_METALCHILE_USER_ID, IG_METALCHILE_TOKEN        → Instagram Reels (Graph API, subida directa)
//   TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET + tiktok/metalchile.enc → TikTok (Content Posting API; ver engine/tiktok.mjs)
//   TIKTOK_MODE = inbox | direct                      → inbox: llega a la bandeja de TikTok y se publica con un toque
//                                                       (sirve sin auditoría); direct: se publica solo (requiere auditoría)
//   YT_METALCHILE_CLIENT_ID / _CLIENT_SECRET / _REFRESH_TOKEN → YouTube Shorts (opcional)
// Deja constancia en registro/<app>.json para no publicar dos veces lo mismo.
import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { accessToken as tiktokToken, whoami as tiktokWho } from './tiktok.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Los tokens de "inicio de sesión con Instagram" (empiezan con IG) van a graph.instagram.com; los de Facebook, a graph.facebook.com.
const graphFor = (token) => (token.startsWith('IG') ? 'https://graph.instagram.com/v26.0' : 'https://graph.facebook.com/v26.0');
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const app = args[0];
const date = opt('--date') || new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
const dry = args.includes('--dry-run');
const slot = opt('--slot'); // solo el turno indicado (1 = 12:00, 2 = 19:00); sin esto, todos los del día
const KEY = app.toUpperCase().replace(/[^A-Z0-9]/g, '_');
const env = (n) => process.env[`${n.replace('<APP>', KEY)}`];
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

const logFile = join(ROOT, 'registro', `${app}.json`);
const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : [];
const done = (net, name) => log.some((l) => l.net === net && l.video === name && l.ok);
// Cerrado = no hay que volver a intentarlo: ya salió, o falló justo al enviarlo y no se pudo confirmar si salió
// (ahí se prefiere un video de menos a uno repetido; queda "incierto" en el registro para revisarlo a mano).
const cerrado = (net, name) => log.some((l) => l.net === net && l.video === name && (l.ok || l.incierto));
const incierto = (e) => Object.assign(new Error(`${e.message} (no se sabe si salió; revisar a mano)`), { incierto: true });
const save = () => {
  mkdirSync(dirname(logFile), { recursive: true });
  writeFileSync(logFile, JSON.stringify(log, null, 2) + '\n');
};

async function json(res) {
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text };
  }
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body).slice(0, 400)}`);
  return body;
}

// Música de la biblioteca de Instagram (Audio API, solo con tokens de inicio de sesión con Facebook/unificado).
// Busca la banda y toma el primer tema cuyo artista coincida; la API no ordena por popularidad, pero el primer
// resultado de la búsqueda suele ser el tema más conocido.
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
async function findSong(user, token, artist) {
  if (!artist || token.startsWith('IG')) return null;
  const q = new URLSearchParams({ audio_type: 'music', search_query: artist, user_id: user, access_token: token });
  const r = await json(await fetch(`https://graph.facebook.com/v26.0/ig_audio?${q}`));
  const want = norm(artist);
  return (r.audio || []).find((a) => {
    const got = norm(a.display_artist);
    return got && (got === want || got.includes(want) || want.includes(got));
  }) || null;
}

// Sube el video a un servicio gratuito que lo borra solo (uguu.se: 3 horas; Litterbox: 1 hora) y devuelve el enlace directo. Prueba varios por si uno falla.
const HOSTS = {
  async uguu(blob, name) {
    const f = new FormData();
    f.set('files[]', blob, name);
    const r = await json(await fetch('https://uguu.se/upload', { method: 'POST', body: f }));
    return r.files[0].url;
  },
  async litterbox(blob, name) {
    const f = new FormData();
    f.set('reqtype', 'fileupload');
    f.set('time', '1h');
    f.set('fileToUpload', blob, name);
    const r = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: f });
    const t = (await r.text()).trim();
    if (!r.ok || !t.startsWith('https://')) throw new Error(`${r.status} ${t.slice(0, 80)}`);
    return t;
  },
};

// Túnel propio: un servidor en el mismo runner de GitHub, expuesto con un túnel rápido de Cloudflare (gratis,
// sin cuenta). El video no se guarda en ningún servicio externo y el enlace muere al terminar.
let tunnel = null;
async function tunnelUrl(file) {
  if (!tunnel) {
    const served = new Map();
    const server = createServer((req, res) => {
      const f = served.get(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!f) return res.writeHead(404).end();
      const size = statSync(f).size;
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (m) {
        const start = m[1] ? Number(m[1]) : 0;
        const end = m[2] ? Number(m[2]) : size - 1;
        res.writeHead(206, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
        return req.method === 'HEAD' ? res.end() : createReadStream(f, { start, end }).pipe(res);
      }
      res.writeHead(200, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': size });
      return req.method === 'HEAD' ? res.end() : createReadStream(f).pipe(res);
    });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const cf = spawn('cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${server.address().port}`], { stdio: ['ignore', 'pipe', 'pipe'] });
    const base = await new Promise((ok, fail) => {
      const t = setTimeout(() => fail(new Error('el túnel no respondió')), 60000);
      const look = (d) => {
        const m = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(String(d));
        if (m) {
          clearTimeout(t);
          ok(m[0]);
        }
      };
      cf.stdout.on('data', look);
      cf.stderr.on('data', look);
      cf.on('error', (e) => fail(e));
    });
    // El nombre nuevo tarda unos segundos en existir.
    for (let i = 0; i < 20; i++) {
      try {
        if ((await fetch(`${base}/x`)).status === 404) break;
      } catch {}
      await sleep(3000);
    }
    tunnel = { base, served, close: () => (cf.kill(), server.close()) };
  }
  const key = `/${Math.random().toString(36).slice(2)}/${file.split('/').pop()}`;
  tunnel.served.set(key, file);
  return tunnel.base + key;
}

// Enlace desde GitHub: el video se sube como archivo de un borrador de release del propio repo (privado, no se ve)
// y se entrega a Instagram el enlace firmado que da GitHub (vale ~5 minutos, sin sesión). Se borra apenas
// Instagram termina de bajarlo, así no se acumula espacio. Necesita GH_TOKEN con contents: write.
const GH_RELEASE = 'videos-temporales-instagram';
const ghUploaded = [];
async function gh(path, opts = {}) {
  const r = await fetch(path.startsWith('https://') ? path : `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, 'X-GitHub-Api-Version': '2022-11-28', Accept: 'application/vnd.github+json', ...(opts.headers || {}) },
  });
  if (!r.ok && r.status !== 302) throw new Error(`GitHub ${r.status} ${(await r.text()).slice(0, 120)}`);
  return r;
}
async function ghRelease() {
  const all = await (await gh('/releases?per_page=100')).json();
  let rel = all.find((x) => x.name === GH_RELEASE && x.draft);
  if (!rel) rel = await (await gh('/releases', { method: 'POST', body: JSON.stringify({ tag_name: GH_RELEASE, name: GH_RELEASE, draft: true, body: 'Videos de paso hacia Instagram. Se borran solos al publicar.' }) })).json();
  return rel;
}
async function githubUrl(file) {
  if (!process.env.GH_TOKEN || !process.env.GITHUB_REPOSITORY) throw new Error('falta GH_TOKEN');
  const rel = await ghRelease();
  // Limpia restos de corridas anteriores que se cortaron antes de borrar.
  for (const a of rel.assets || []) await gh(`/releases/assets/${a.id}`, { method: 'DELETE' }).catch(() => {});
  const name = `${Date.now()}-${file.split('/').pop()}`;
  const up = await (
    await gh(`https://uploads.github.com/repos/${process.env.GITHUB_REPOSITORY}/releases/${rel.id}/assets?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4' },
      body: readFileSync(file),
    })
  ).json();
  ghUploaded.push(up.id);
  const r = await gh(`/releases/assets/${up.id}`, { headers: { Accept: 'application/octet-stream' }, redirect: 'manual' });
  const url = r.headers.get('location');
  if (!url) throw new Error('GitHub no entregó el enlace firmado');
  return url;
}
async function githubCleanup() {
  while (ghUploaded.length) {
    const id = ghUploaded.pop();
    try {
      await gh(`/releases/assets/${id}`, { method: 'DELETE' });
      console.log('  Video temporal borrado de GitHub.');
    } catch (e) {
      console.log(`  No pude borrar el video temporal de GitHub (${e.message}); se borra en la próxima corrida.`);
    }
  }
}

async function tempUrl(file) {
  try {
    const url = await githubUrl(file);
    console.log('  Enlace temporal (GitHub) listo.');
    return url;
  } catch (e) {
    console.log(`  Enlace de GitHub falló (${e.message}); pruebo otras vías.`);
  }
  if (process.env.IG_TUNNEL === '1') {
    try {
      const url = await tunnelUrl(file);
      console.log('  Enlace temporal (túnel propio) listo.');
      return url;
    } catch (e) {
      console.log(`  Túnel propio falló (${e.message}); pruebo servicios externos.`);
    }
  }
  const blob = new Blob([readFileSync(file)], { type: file.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream' });
  const errs = [];
  for (const [name, up] of Object.entries(HOSTS)) {
    try {
      const url = await up(blob, file.split('/').pop());
      console.log(`  Enlace temporal (${name}) listo.`);
      return url;
    } catch (e) {
      errs.push(`${name}: ${e.message.slice(0, 120)}`);
    }
  }
  throw new Error(`No pude dejar el video en un enlace temporal (${errs.join(' | ')})`);
}

// Instagram: contenedor REELS con subida reanudable (no necesita una URL pública del video).
async function instagram(file, meta) {
  const user = env('IG_<APP>_USER_ID');
  const token = env('IG_<APP>_TOKEN');
  if (!user || !token) return 'sin credenciales';
  const GRAPH = graphFor(token);
  const size = statSync(file).size;
  const q = new URLSearchParams({ media_type: 'REELS', upload_type: 'resumable', caption: meta.caption, share_to_feed: 'true', access_token: token });
  let song = null;
  try {
    song = await findSong(user, token, meta.artist);
  } catch (e) {
    console.log(`  Instagram: no pude buscar música de ${meta.artist}: ${e.message}`);
  }
  // Si la banda no está en la biblioteca (lo normal), va un tema de la lista de la app, rotando por nombre.
  const pool = meta.brand?.igMusic || [];
  if (!song && pool.length && !token.startsWith('IG')) {
    let h = 0;
    for (const c of `${meta.date}-${meta.id}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const [audio_id, label] = pool[h % pool.length];
    song = { audio_id, title: label, display_artist: 'biblioteca de Instagram' };
  }
  if (song) {
    // El video va sin música propia (regla de Rocio); la canción se agrega al publicar.
    q.set('audio_configuration', JSON.stringify({ audio_id: song.audio_id, audio_volume: 100 }));
    console.log(`  Instagram: música "${song.title}" de ${song.display_artist}`);
  } else if (meta.artist) console.log(`  Instagram: no encontré música de ${meta.artist}; va sin música.`);
  // IG_VIA_URL=1: Instagram baja el video desde un enlace temporal. Es la vía principal de todas las apps:
  // - con subida directa ignora la música (comprobado el 2026-12-02: el Reel de Decessus por enlace sí sonó);
  // - el servidor de subida de Meta rechaza a ratos videos buenos a los ~33 s (400 ProcessingFailedError).
  // La subida directa queda de respaldo. Hasta igPublish no se publica nada, así que probar otra vía no duplica.
  try {
    let box = null;
    let errEnlace = null;
    if (process.env.IG_VIA_URL === '1') {
      let url = null;
      try {
        url = await tempUrl(file);
      } catch (e) {
        errEnlace = e;
      }
      if (url) {
        const porEnlace = new URLSearchParams(q);
        porEnlace.delete('upload_type');
        porEnlace.set('video_url', url);
        try {
          box = await igPrepare(GRAPH, user, token, porEnlace, true, file, size);
        } catch (e) {
          if (song) throw e; // directo saldría sin música: mejor que lo tome el reintento del turno
          errEnlace = e;
        }
      }
      if (!box) console.log(`  Instagram: por enlace no se pudo (${errEnlace.message}); subo el video directo${song ? ' (sin la música de Instagram)' : ''}.`);
    }
    if (!box) {
      if (errEnlace) q.delete('audio_configuration');
      try {
        box = await igPrepare(GRAPH, user, token, q, false, file, size);
      } catch (e) {
        throw errEnlace ? new Error(`por enlace: ${errEnlace.message.slice(0, 130)} | subida directa: ${e.message.slice(0, 130)}`) : e;
      }
    }
    return await igPublish(GRAPH, user, token, box);
  } finally {
    await githubCleanup();
  }
}

// Crea el contenedor y espera a que Instagram procese el video. No publica nada.
async function igPrepare(GRAPH, user, token, q, viaUrl, file, size) {
  const box = await json(await fetch(`${GRAPH}/${user}/media?${q}`, { method: 'POST' }));
  if (!viaUrl)
    await json(
      await fetch(box.uri, {
        method: 'POST',
        headers: { Authorization: `OAuth ${token}`, offset: '0', file_size: String(size) },
        body: readFileSync(file),
      }),
    );
  for (let i = 0; i < 60; i++) {
    const st = await json(await fetch(`${GRAPH}/${box.id}?fields=status_code,status&access_token=${token}`));
    if (st.status_code === 'FINISHED') break;
    if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') throw new Error(`Instagram no procesó el video: ${st.status}`);
    await sleep(10000);
  }
  return box;
}

async function igPublish(GRAPH, user, token, box) {
  let pub;
  try {
    pub = await json(await fetch(`${GRAPH}/${user}/media_publish?creation_id=${box.id}&access_token=${token}`, { method: 'POST' }));
  } catch (e) {
    // Meta puede responder con error y publicar igual: se le pregunta al contenedor antes de dar por fallido el Reel.
    let estado = null;
    for (let i = 0; i < 3 && estado !== 'PUBLISHED'; i++) {
      await sleep(10000);
      try {
        estado = (await json(await fetch(`${GRAPH}/${box.id}?fields=status_code&access_token=${token}`))).status_code;
      } catch {
        estado = null;
      }
    }
    if (estado === 'PUBLISHED') return `publicado (contenedor ${box.id}; Meta respondió con error pero el Reel salió)`;
    throw estado ? e : incierto(e);
  }
  let link = '';
  try {
    link = ' ' + (await json(await fetch(`${GRAPH}/${pub.id}?fields=permalink&access_token=${token}`))).permalink;
  } catch {}
  return `publicado (${pub.id})${link}`;
}

// TikTok: subida del archivo en un solo trozo (los videos pesan pocos MB).
async function tiktok(file, meta) {
  // Token renovado desde tiktok/<app>.enc; TIKTOK_<APP>_TOKEN queda como alternativa manual (dura 24 h).
  const token = (await tiktokToken(app)) || env('TIKTOK_<APP>_TOKEN');
  if (!token) return 'sin credenciales';
  const direct = (process.env.TIKTOK_MODE || 'inbox') === 'direct';
  const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' };
  const size = statSync(file).size;
  const body = { source_info: { source: 'FILE_UPLOAD', video_size: size, chunk_size: size, total_chunk_count: 1 } };
  if (direct) body.post_info = { title: meta.caption.slice(0, 2200), privacy_level: 'PUBLIC_TO_EVERYONE', disable_duet: false, disable_stitch: false, disable_comment: false };
  const url = `https://open.tiktokapis.com/v2/post/publish/${direct ? '' : 'inbox/'}video/init/`;
  const init = await json(await fetch(url, { method: 'POST', headers: auth, body: JSON.stringify(body) }));
  const up = await fetch(init.data.upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(size), 'Content-Range': `bytes 0-${size - 1}/${size}` },
    body: readFileSync(file),
  }).catch((e) => {
    throw incierto(e);
  });
  if (up.status !== 201 && up.status !== 200) throw new Error(`TikTok no recibió el video: ${up.status} ${(await up.text()).slice(0, 200)}`);
  // TikTok procesa el video aparte; se espera hasta 5 minutos para saber cómo terminó.
  const id = init.data.publish_id;
  let st = '';
  for (let i = 0; i < 30; i++) {
    await sleep(10000);
    try {
      const r = await json(await fetch('https://open.tiktokapis.com/v2/post/publish/status/fetch/', { method: 'POST', headers: auth, body: JSON.stringify({ publish_id: id }) }));
      st = r.data?.status || st;
      if (st === 'FAILED') throw new Error(`TikTok rechazó el video: ${r.data.fail_reason}`);
      if (st === 'SEND_TO_USER_INBOX' || st === 'PUBLISH_COMPLETE') break;
    } catch (e) {
      if (/rechazó/.test(e.message)) throw e;
    }
  }
  if (st === 'PUBLISH_COMPLETE') return `publicado (${id})`;
  if (st === 'SEND_TO_USER_INBOX') return `en la bandeja de TikTok (${id})`;
  return `subido, TikTok aún lo procesa (${id}, ${st || 'sin estado'})`;
}

// YouTube Shorts: subida reanudable con un token de actualización.
async function youtube(file, meta) {
  const id = env('YT_<APP>_CLIENT_ID');
  const secret = env('YT_<APP>_CLIENT_SECRET');
  const refresh = env('YT_<APP>_REFRESH_TOKEN');
  if (!id || !secret || !refresh) return 'sin credenciales';
  const tok = await json(await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: 'refresh_token' }) }));
  const size = statSync(file).size;
  const snippet = { title: `${meta.title} #Shorts`.slice(0, 100), description: meta.caption, categoryId: '10', defaultLanguage: 'es' };
  const start = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(size) },
    body: JSON.stringify({ snippet, status: { privacyStatus: 'public', selfDeclaredMadeForKids: false } }),
  });
  if (!start.ok) throw new Error(`${start.status} ${await start.text()}`);
  const up = await json(await fetch(start.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': 'video/mp4' }, body: readFileSync(file) }));
  return `publicado (${up.id})`;
}

const NETS = { instagram, tiktok, youtube };

// --ya-publicado: sale con 0 si el turno de hoy ya quedó publicado (para que los reintentos no hagan nada).
// Si una red falló y no se ha recuperado, el turno sigue pendiente aunque las otras estén listas; al reintentar,
// cerrado() evita repetir en las que ya publicaron.
if (args.includes('--ya-publicado')) {
  const today = log.filter((l) => l.video.startsWith(date) && String(l.slot) === slot);
  const pending = today.some((l) => !cerrado(l.net, l.video));
  process.exit(today.length && !pending ? 0 : 1);
}

// Los tokens de Instagram duran 60 días; renovarlo en cada corrida los mantiene vivos.
async function refreshInstagram() {
  const token = env('IG_<APP>_TOKEN');
  if (!token || !token.startsWith('IG')) return;
  try {
    const r = await json(await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`));
    const days = Math.round((r.expires_in || 0) / 86400);
    console.log(`Instagram: token renovado, vence en ${days} días${r.access_token !== token ? ' (OJO: Meta entregó un token distinto; hay que actualizar el secreto)' : ''}.`);
  } catch (e) {
    console.log(`Instagram: no se pudo renovar el token: ${e.message}`);
  }
}
await refreshInstagram();

// --check: solo comprueba que las credenciales funcionan, sin publicar nada.
if (args.includes('--check')) {
  const user = env('IG_<APP>_USER_ID');
  const token = env('IG_<APP>_TOKEN');
  if (!user || !token) console.log(`Instagram: faltan secretos (${!user ? 'IG_' + KEY + '_USER_ID ' : ''}${!token ? 'IG_' + KEY + '_TOKEN' : ''})`);
  else {
    try {
      const me = await json(await fetch(`${graphFor(token)}/${user}?fields=username&access_token=${token}`));
      console.log(`Instagram: token válido para @${me.username}`);
      // --buscar "metal,hard rock": lista temas de la biblioteca de Instagram para elegir a mano.
      for (const term of (opt('--buscar') || '').split(',').map((x) => x.trim()).filter(Boolean)) {
        const q = new URLSearchParams({ audio_type: 'music', search_query: term, user_id: user, access_token: token });
        const r = await json(await fetch(`https://graph.facebook.com/v26.0/ig_audio?${q}`));
        for (const a of r.audio || []) console.log(`  [${term}] ${a.audio_id} | ${a.display_artist} - ${a.title} | ${Math.round(a.duration_in_ms / 1000)} s | ${a.on_platform_audio_preview_link || 'sin vista previa'}`);
      }
      if (args.includes('--probar-enlace')) {
        for (const [name, up] of Object.entries(HOSTS)) {
          try {
            const url = await up(new Blob([readFileSync(join(ROOT, 'apps/metalchile/assets/icon.png'))]), 'prueba.png');
            const r = await fetch(url);
            const body = r.headers.get('content-type')?.startsWith('text') ? (await r.text()).replace(/\s+/g, ' ').slice(0, 400) : '';
            console.log(`  Enlace ${name}: ${url} → ${r.status} ${r.headers.get('content-type')} ${body}`);
          } catch (e) {
            console.log(`  Enlace ${name}: falla ${e.message.slice(0, 150)}`);
          }
        }
      }
      for (const artist of ['BABYMETAL']) {
        try {
          const song = await findSong(user, token, artist);
          console.log(`  Música de ${artist}: ${song ? `"${song.title}" de ${song.display_artist}` : 'sin resultados'}`);
        } catch (e) {
          console.log(`  Música de ${artist}: error ${e.message}`);
        }
      }
    } catch (e) {
      console.log(`Instagram: el token no funciona: ${e.message}`);
      process.exit(1);
    }
  }
  try {
    const tk = (await tiktokToken(app)) || env('TIKTOK_<APP>_TOKEN');
    if (!tk) console.log(`TikTok: sin conectar (falta tiktok/${app}.enc o TIKTOK_CLIENT_KEY/SECRET)`);
    else {
      const u = await tiktokWho(tk);
      console.log(`TikTok: token válido para ${u.username ? "@" + u.username : "?"} (nombre: ${u.display_name}, open_id ${String(u.open_id).slice(0, 8)}…)`);
    }
  } catch (e) {
    console.log(`TikTok: el token no funciona: ${e.message}`);
  }
  process.exit(0);
}
// Aprobación: mientras "auto" sea false, solo se publica lo que esté en la lista de aprobados.
// Lo que esté en "rechazados" no se publica nunca, aunque la app esté en automático.
const apFile = join(ROOT, 'aprobacion.json');
const ap = (existsSync(apFile) ? JSON.parse(readFileSync(apFile, 'utf8')) : {})[app] || { auto: false, aprobados: [] };
const outDir = join(ROOT, 'out', app);
const videos = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.startsWith(date) && f.endsWith('.mp4')) : [];
if (!videos.length) console.log(`No hay videos de ${app} para ${date}.`);
let failed = false;
for (const v of videos) {
  const name = v.replace(/\.mp4$/, '');
  const meta = JSON.parse(readFileSync(join(outDir, `${name}.json`), 'utf8'));
  if (slot && String(meta.slot ?? 1) !== slot) continue;
  if ((ap.rechazados || []).includes(name)) {
    console.log(`${name}: rechazado en el panel; no se publica.`);
    continue;
  }
  if (!ap.auto && !ap.aprobados.includes(name)) {
    console.log(`${name}: no está aprobado todavía; no se publica.`);
    continue;
  }
  for (const [net, fn] of Object.entries(NETS)) {
    if (cerrado(net, name)) {
      console.log(`${net}: ${name} ${done(net, name) ? 'ya estaba publicado' : 'quedó incierto en un intento anterior; no se repite'}.`);
      continue;
    }
    // La cartelera puede cambiar entre un intento y el siguiente. Si esta red ya recibió en este turno un video que
    // salió del plan, no se le manda el que lo reemplazó.
    const turno = meta.slot ?? 1;
    const otro = turno > 0 && log.find((l) => l.net === net && l.video.startsWith(date) && l.slot === turno && cerrado(net, l.video) && !videos.includes(`${l.video}.mp4`));
    if (otro) {
      console.log(`${net}: este turno ya se usó con ${otro.video}; no se publica ${name}.`);
      continue;
    }
    if (dry) {
      console.log(`${net}: publicaría ${name}\n---\n${meta.caption}\n---`);
      continue;
    }
    try {
      const r = await fn(join(outDir, v), meta);
      console.log(`${net}: ${name} → ${r}`);
      if (r !== 'sin credenciales') log.push({ net, video: name, slot: meta.slot ?? 1, ok: true, result: r, at: new Date().toISOString() });
    } catch (e) {
      failed = true;
      console.error(`${net}: ${name} falló: ${e.message}`);
      log.push({ net, video: name, slot: meta.slot ?? 1, ok: false, ...(e.incierto && { incierto: true }), error: e.message.slice(0, 300), at: new Date().toISOString() });
    }
    save(); // después de cada red, por si la corrida se corta a la mitad
  }
}
if (!dry) save();
tunnel?.close();
process.exit(failed ? 1 : 0);
