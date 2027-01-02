// TikTok: tokens de cada cuenta y conexión (Login Kit + Content Posting API).
//
// Una sola app de desarrollador de TikTok sirve para todas las cuentas:
//   tiktok/config.json: client_key (no es secreta: aparece en el enlace de autorización) y redirect_uri
//     (la registrada en la app de TikTok). Las variables TIKTOK_CLIENT_KEY / TIKTOK_REDIRECT_URI la reemplazan.
//   secreto de GitHub TIKTOK_CLIENT_SECRET (debe ser el de la misma clave: sandbox o producción).
//
// El token de acceso de TikTok dura 24 horas y el de actualización 365 días, y TikTok puede entregar uno nuevo
// al renovarlo. Por eso el token de cada cuenta se guarda cifrado en tiktok/<app>.enc (AES-256-GCM, la clave se
// deriva del secreto de la app) y cada corrida lo renueva y vuelve a guardar. Nadie tiene que pegar tokens a mano.
//
//   node engine/tiktok.mjs enlace <app>            → enlace para autorizar la cuenta (abrirlo con la sesión de esa cuenta)
//   node engine/tiktok.mjs conectar <app> <code>   → canjea el código de la página de retorno y guarda el token
//   node engine/tiktok.mjs probar <app>            → renueva el token y muestra a qué cuenta pertenece
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://open.tiktokapis.com/v2';
const SCOPES = process.env.TIKTOK_SCOPES || 'user.info.basic,video.upload';
const CONFIG = existsSync(join(ROOT, 'tiktok', 'config.json')) ? JSON.parse(readFileSync(join(ROOT, 'tiktok', 'config.json'), 'utf8')) : {};
process.env.TIKTOK_CLIENT_KEY ||= CONFIG.client_key || '';
process.env.TIKTOK_REDIRECT_URI ||= CONFIG.redirect_uri || '';
const fileFor = (app) => join(ROOT, 'tiktok', `${app}.enc`);
const keyFor = (secret) => createHash('sha256').update(`fabrica-videos:${secret}`).digest();

function creds() {
  // Sin espacios ni saltos de línea que se cuelan al pegar el secreto.
  const key = (process.env.TIKTOK_CLIENT_KEY || '').trim();
  const secret = (process.env.TIKTOK_CLIENT_SECRET || '').trim();
  return key && secret ? { key, secret } : null;
}

export const hasTiktok = (app) => Boolean(creds() && existsSync(fileFor(app)));

function load(app, secret) {
  const [iv, tag, data] = readFileSync(fileFor(app), 'utf8').trim().split('.').map((x) => Buffer.from(x, 'base64'));
  const d = createDecipheriv('aes-256-gcm', keyFor(secret), iv);
  d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(data), d.final()]).toString('utf8'));
}

function store(app, secret, tok) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', keyFor(secret), iv);
  const data = Buffer.concat([c.update(JSON.stringify(tok), 'utf8'), c.final()]);
  mkdirSync(dirname(fileFor(app)), { recursive: true });
  writeFileSync(fileFor(app), [iv, c.getAuthTag(), data].map((b) => b.toString('base64')).join('.') + '\n');
}

async function oauth(params) {
  const res = await fetch(`${API}/oauth/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error || !body.access_token) throw new Error(`TikTok no entregó el token: ${JSON.stringify(body).slice(0, 300)}`);
  return body;
}

// Token de acceso vigente de la cuenta de la app (lo renueva siempre: cuesta una llamada y mantiene vivo el de actualización).
export async function accessToken(app) {
  const c = creds();
  if (!c || !existsSync(fileFor(app))) return null;
  const old = load(app, c.secret);
  const t = await oauth({ client_key: c.key, client_secret: c.secret, grant_type: 'refresh_token', refresh_token: old.refresh_token });
  const tok = { ...old, refresh_token: t.refresh_token || old.refresh_token, open_id: t.open_id || old.open_id, scope: t.scope || old.scope, renovado: new Date().toISOString(), vence_actualizacion: new Date(Date.now() + (t.refresh_expires_in || 0) * 1000).toISOString() };
  store(app, c.secret, tok);
  return t.access_token;
}

// username necesita user.info.profile; con solo user.info.basic se pide open_id y display_name.
export async function whoami(token) {
  let last;
  for (const fields of ['open_id,display_name,username', 'open_id,display_name']) {
    const res = await fetch(`${API}/user/info/?fields=${fields}`, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json().catch(() => ({}));
    if (res.ok && (!body.error || body.error.code === 'ok')) return body.data.user;
    last = new Error(`${res.status} ${JSON.stringify(body).slice(0, 300)}`);
    if (body.error?.code !== 'scope_not_authorized') break;
  }
  throw last;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, app, code] = process.argv.slice(2);
  const redirect = process.env.TIKTOK_REDIRECT_URI;
  if (!cmd || !app) {
    console.log('Uso: node engine/tiktok.mjs enlace|conectar|probar <app> [code]');
    process.exit(2);
  }
  if (cmd === 'enlace') {
    const key = process.env.TIKTOK_CLIENT_KEY;
    if (!key || !redirect) throw new Error('Faltan TIKTOK_CLIENT_KEY y TIKTOK_REDIRECT_URI');
    const q = new URLSearchParams({ client_key: key, scope: SCOPES, response_type: 'code', redirect_uri: redirect, state: app });
    console.log(`https://www.tiktok.com/v2/auth/authorize/?${q}`);
  } else if (cmd === 'conectar') {
    const c = creds();
    if (!c || !redirect) throw new Error('Faltan TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET o TIKTOK_REDIRECT_URI');
    if (!code) throw new Error('Falta el código que muestra la página de retorno');
    // Si pegaron la dirección completa de la página de retorno, se toma el code de ahí.
    const clean = code.includes('code=') ? new URL(code, 'https://x').searchParams.get('code') : code.trim();
    const t = await oauth({ client_key: c.key, client_secret: c.secret, code: clean, grant_type: 'authorization_code', redirect_uri: redirect });
    store(app, c.secret, { refresh_token: t.refresh_token, open_id: t.open_id, scope: t.scope, conectado: new Date().toISOString() });
    let who = '';
    try {
      const u = await whoami(t.access_token);
      who = ` @${u.username || '?'} (${u.display_name})`;
    } catch (e) {
      who = ` (no pude leer el usuario: ${e.message})`;
    }
    console.log(`TikTok de ${app} conectado:${who}. Permisos: ${t.scope}`);
  } else if (cmd === 'probar') {
    const token = await accessToken(app);
    if (!token) {
      console.log(`TikTok de ${app}: sin conectar (falta tiktok/${app}.enc o los datos de la app)`);
      process.exit(0);
    }
    const u = await whoami(token);
    const tok = load(app, creds().secret);
    console.log(`TikTok de ${app}: token válido para @${u.username || '?'} (${u.display_name}). Permisos: ${tok.scope}. El de actualización vence ${tok.vence_actualizacion?.slice(0, 10)}.`);
  } else {
    console.log(`Comando desconocido: ${cmd}`);
    process.exit(2);
  }
}
