// Interacciones de los reels publicados en Instagram (Graph API, gratis), para ver qué funciona.
//
//   node engine/metricas.mjs lameno midosis miheroepixel [--limit 50]
//
// Usa los mismos secretos que publish.mjs (IG_<APP>_USER_ID / IG_<APP>_TOKEN). Guarda metricas/<app>.json
// y escribe una tabla en el resumen del job de GitHub Actions (GITHUB_STEP_SUMMARY), si existe.
// Las vistas, alcance, guardados y compartidos necesitan el permiso instagram_manage_insights
// (instagram_business_manage_insights con inicio de sesión de Instagram); sin él quedan solo me gusta y comentarios.
// TikTok no entra: en modo bandeja (video.upload) la API no da estadísticas; haría falta el permiso video.list.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const limit = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : 50;
const apps = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--limit');
const graphFor = (token) => (token.startsWith('IG') ? 'https://graph.instagram.com/v26.0' : 'https://graph.facebook.com/v26.0');
// De más a menos completo: si Meta rechaza una métrica, se prueba el siguiente juego.
const METRIC_SETS = [
  'views,reach,likes,comments,shares,saved,total_interactions,ig_reels_avg_watch_time',
  'views,reach,likes,comments,shares,saved,total_interactions',
  'reach,likes,comments,shares,saved',
];

async function get(url) {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body.error || body).slice(0, 300)}`);
  return body;
}

// El nombre del video en la fábrica (<fecha>-<id>) se saca del registro, por el id del reel publicado.
function namesFromRegistry(app) {
  const file = join(ROOT, 'registro', `${app}.json`);
  const map = {};
  if (!existsSync(file)) return map;
  for (const l of JSON.parse(readFileSync(file, 'utf8'))) {
    const id = l.ok && l.net === 'instagram' && /\((\d+)\)/.exec(l.result || '')?.[1];
    if (id) map[id] = l.video;
  }
  return map;
}

async function insights(base, id, token, state) {
  for (let i = state.set; i < METRIC_SETS.length; i++) {
    try {
      const r = await get(`${base}/${id}/insights?metric=${METRIC_SETS[i]}&access_token=${token}`);
      state.set = i;
      return Object.fromEntries((r.data || []).map((m) => [m.name, m.values?.[0]?.value ?? m.total_value?.value ?? null]));
    } catch (e) {
      state.error = e.message;
    }
  }
  state.set = METRIC_SETS.length; // sin permiso de insights: no seguir intentando con cada reel
  return {};
}

const summary = [];
for (const app of apps) {
  const KEY = app.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const user = process.env[`IG_${KEY}_USER_ID`];
  const token = process.env[`IG_${KEY}_TOKEN`];
  if (!user || !token) {
    console.log(`${app}: faltan secretos IG_${KEY}_USER_ID / IG_${KEY}_TOKEN`);
    summary.push(`### ${app}\nFaltan secretos de Instagram.\n`);
    continue;
  }
  const base = graphFor(token);
  try {
    const me = await get(`${base}/${user}?fields=username,followers_count,media_count&access_token=${token}`);
    const fields = 'id,caption,timestamp,permalink,media_type,media_product_type,like_count,comments_count';
    const media = await get(`${base}/${user}/media?fields=${fields}&limit=${limit}&access_token=${token}`);
    const names = namesFromRegistry(app);
    const state = { set: 0, error: null };
    const posts = [];
    for (const m of media.data || []) {
      const ins = state.set < METRIC_SETS.length ? await insights(base, m.id, token, state) : {};
      posts.push({
        id: m.id,
        video: names[m.id] || null,
        fecha: m.timestamp,
        tipo: m.media_product_type,
        enlace: m.permalink,
        texto: (m.caption || '').split('\n')[0].slice(0, 120),
        me_gusta: m.like_count ?? ins.likes ?? null,
        comentarios: m.comments_count ?? ins.comments ?? null,
        ...ins,
      });
    }
    const out = {
      app,
      cuenta: me.username,
      seguidores: me.followers_count ?? null,
      publicaciones: me.media_count ?? null,
      consultado: new Date().toISOString(),
      insights: state.set < METRIC_SETS.length ? METRIC_SETS[state.set] : `no disponibles (${state.error})`,
      posts,
    };
    mkdirSync(join(ROOT, 'metricas'), { recursive: true });
    writeFileSync(join(ROOT, 'metricas', `${app}.json`), JSON.stringify(out, null, 2) + '\n');
    console.log(`${app} (@${me.username}): ${posts.length} publicaciones, ${me.followers_count} seguidores, insights: ${out.insights}`);

    const rows = posts.map(
      (p) =>
        `| ${p.fecha.slice(0, 10)} | ${p.video || p.texto.replace(/\|/g, '/').slice(0, 50)} | ${p.views ?? '–'} | ${p.reach ?? '–'} | ${p.me_gusta ?? '–'} | ${p.comentarios ?? '–'} | ${p.shares ?? '–'} | ${p.saved ?? '–'} | ${p.ig_reels_avg_watch_time != null ? (p.ig_reels_avg_watch_time / 1000).toFixed(1) + ' s' : '–'} |`,
    );
    summary.push(
      `### ${app} · @${me.username} · ${me.followers_count ?? '?'} seguidores\n\n| Fecha | Video | Vistas | Alcance | Me gusta | Coment. | Compart. | Guardados | Visión media |\n|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`,
    );
  } catch (e) {
    console.log(`${app}: error ${e.message}`);
    summary.push(`### ${app}\nError: ${e.message}\n`);
  }
}
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
