// Panel de revisión: junta en panel/ los videos de los próximos días y un estado.json que lee panel/index.html.
//
//   node tools/panel.mjs videos [--desde AAAA-MM-DD] [--dias 7] [--apps metalchile,midosis]
//       Genera (solo los que falten) los videos del plan en panel/videos/<app>/ y deja panel/plan.json.
//       Borra los videos viejos que ya no están en el plan (guarda los de los últimos 3 días).
//   node tools/panel.mjs estado
//       Arma panel/estado.json con el plan, aprobacion.json, registro/<app>.json y cuentas.json.
//   node tools/panel.mjs aplicar decisiones.json
//       Pasa a aprobacion.json las decisiones tomadas en el panel ([{app, name, decision: aprobar|rechazar|pendiente}]).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PANEL = join(ROOT, 'panel');
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const readJson = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
const writeJson = (f, x) => {
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(x, null, 2) + '\n');
};
const hoyChile = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });
const addDays = (s, n) => new Date(new Date(`${s}T12:00:00Z`).getTime() + n * 864e5).toISOString().slice(0, 10);
// Orden: el de aprobacion.json (las apps más activas primero) y luego el resto.
const ORDEN = Object.keys(existsSync(join(ROOT, 'aprobacion.json')) ? JSON.parse(readFileSync(join(ROOT, 'aprobacion.json'), 'utf8')) : {});
const APPS = readdirSync(join(ROOT, 'apps'))
  .filter((a) => existsSync(join(ROOT, 'apps', a, 'app.mjs')))
  .sort((a, b) => (ORDEN.indexOf(a) + 1 || 99) - (ORDEN.indexOf(b) + 1 || 99) || a.localeCompare(b));
const loadApp = (app) => import(pathToFileURL(join(ROOT, 'apps', app, 'app.mjs')).href);

const cmd = args[0];

if (cmd === 'videos') {
  const desde = opt('--desde') || hoyChile();
  const dias = Number(opt('--dias') || 7);
  const apps = opt('--apps') ? opt('--apps').split(',') : APPS;
  const plan = readJson(join(PANEL, 'plan.json'), []).filter((p) => !apps.includes(p.app));
  for (const app of apps) {
    const mod = await loadApp(app);
    let jobs;
    try {
      jobs = await mod.plan({ date: desde, days: dias, root: join(ROOT, 'apps', app) });
    } catch (e) {
      console.error(`${app}: no pude armar el plan (${e.message}); dejo lo que había.`);
      plan.push(...readJson(join(PANEL, 'plan.json'), []).filter((p) => p.app === app));
      continue;
    }
    const dir = join(PANEL, 'videos', app);
    mkdirSync(dir, { recursive: true });
    const r = spawnSync('node', [join(ROOT, 'engine', 'render.mjs'), app, '--date', desde, '--days', String(dias), '--out', dir, '--saltar-existentes'], { stdio: 'inherit' });
    if (r.status !== 0) console.error(`${app}: render terminó con error ${r.status}.`);
    const names = new Set(jobs.map((j) => `${j.date}-${j.id}`));
    for (const j of jobs) plan.push({ app, name: `${j.date}-${j.id}` });
    // Limpieza: lo que ya no está en el plan y tiene más de 3 días.
    const corte = addDays(desde, -3);
    for (const f of readdirSync(dir)) {
      const name = f.replace(/\.(mp4|jpg|json)$/, '');
      if (!names.has(name) && (name.slice(0, 10) < corte || name.slice(0, 10) >= desde)) rmSync(join(dir, f));
    }
  }
  writeJson(join(PANEL, 'plan.json'), plan);
  console.log(`panel/plan.json: ${plan.length} videos.`);
} else if (cmd === 'estado') {
  const aprobacion = readJson(join(ROOT, 'aprobacion.json'), {});
  const cuentas = readJson(join(ROOT, 'cuentas.json'), {});
  const plan = readJson(join(PANEL, 'plan.json'), []);
  const hoy = hoyChile();
  const desdeHistoria = addDays(hoy, -14);
  const out = { generado: new Date().toISOString(), hoy, apps: [], videos: [] };
  for (const app of APPS) {
    const mod = await loadApp(app);
    const ap = aprobacion[app] || { auto: false, aprobados: [] };
    const registro = readJson(join(ROOT, 'registro', `${app}.json`), []);
    const c = cuentas[app] || {};
    out.apps.push({
      id: app,
      nombre: mod.brand?.name || app,
      auto: !!ap.auto,
      cuentas: {
        instagram: c.instagram || { usuario: null, conectada: false },
        tiktok: c.tiktok || { usuario: null, conectada: false },
      },
    });
    // Videos: los del plan, más lo que aparezca en el registro o en aprobados de las últimas 2 semanas.
    const names = new Set(plan.filter((p) => p.app === app).map((p) => p.name));
    for (const l of registro) if (l.video.slice(0, 10) >= desdeHistoria) names.add(l.video);
    for (const n of ap.aprobados || []) if (n.slice(0, 10) >= desdeHistoria) names.add(n);
    for (const name of [...names].sort()) {
      const dir = join(PANEL, 'videos', app);
      const meta = readJson(join(dir, `${name}.json`), null);
      const enPlan = plan.some((p) => p.app === app && p.name === name);
      const redes = {};
      for (const net of ['instagram', 'tiktok', 'youtube']) {
        const intentos = registro.filter((l) => l.video === name && l.net === net);
        if (!intentos.length) continue;
        const ok = intentos.find((l) => l.ok);
        const ult = intentos[intentos.length - 1];
        redes[net] = ok
          ? { ok: true, at: ok.at, url: (/https:\/\/\S+/.exec(ok.result || '') || [null])[0], bandeja: /bandeja/.test(ok.result || '') }
          : { ok: false, at: ult.at, error: (ult.error || '').slice(0, 200), intentos: intentos.length };
      }
      const slot = meta?.slot ?? registro.find((l) => l.video === name)?.slot ?? 1;
      out.videos.push({
        app,
        name,
        date: name.slice(0, 10),
        slot,
        title: meta?.title || name.slice(11).replace(/-/g, ' '),
        caption: meta?.caption || null,
        video: existsSync(join(dir, `${name}.mp4`)) ? `videos/${app}/${name}.mp4` : null,
        portada: existsSync(join(dir, `${name}.jpg`)) ? `videos/${app}/${name}.jpg` : null,
        enPlan,
        aprobacion: (ap.rechazados || []).includes(name) ? 'rechazado' : (ap.aprobados || []).includes(name) ? 'aprobado' : ap.auto ? 'auto' : 'pendiente',
        redes,
      });
    }
  }
  writeJson(join(PANEL, 'estado.json'), out);
  console.log(`panel/estado.json: ${out.videos.length} videos de ${out.apps.length} apps.`);
} else if (cmd === 'aplicar') {
  const file = join(ROOT, 'aprobacion.json');
  const aprobacion = readJson(file, {});
  const decisiones = readJson(resolve(args[1]), []);
  let cambios = 0;
  for (const d of decisiones) {
    if (!APPS.includes(d.app) || !/^\d{4}-\d\d-\d\d-[a-z0-9-]+$/.test(d.name || '')) continue;
    const ap = (aprobacion[d.app] ||= { auto: false, aprobados: [] });
    const antes = JSON.stringify(ap);
    ap.aprobados = (ap.aprobados || []).filter((n) => n !== d.name);
    ap.rechazados = (ap.rechazados || []).filter((n) => n !== d.name);
    if (d.decision === 'aprobar') ap.aprobados.push(d.name);
    if (d.decision === 'rechazar') ap.rechazados.push(d.name);
    ap.aprobados.sort();
    ap.rechazados.sort();
    if (!ap.rechazados.length) delete ap.rechazados;
    if (JSON.stringify(ap) !== antes) {
      cambios++;
      console.log(`${d.app}: ${d.name} → ${d.decision}`);
    }
  }
  writeJson(file, aprobacion);
  console.log(`${cambios} cambio(s) en aprobacion.json.`);
} else {
  console.log('Uso: node tools/panel.mjs videos|estado|aplicar');
  process.exit(1);
}
