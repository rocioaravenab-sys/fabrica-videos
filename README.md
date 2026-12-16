# Fábrica de videos

Genera todos los días un video vertical (1080×1920) por app y lo publica en Instagram (Reels), TikTok y YouTube Shorts con las APIs oficiales. Corre gratis en GitHub Actions.

## Cómo funciona

- `engine/`: el motor. `render.mjs` dibuja cada video en Chrome sin ventana, cuadro a cuadro, y lo pasa a ffmpeg. `publish.mjs` lo sube a cada red.
- `apps/<app>/`: lo propio de cada app: `app.mjs` (qué video toca cada día y su texto), `theme.css` (colores y tipografías), `shots/` (capturas), `assets/icon.png`.
- `aprobacion.json`: mientras `auto` sea `false`, solo se publican los videos cuyo nombre esté en `aprobados`. Con `porVideo: true`, aprobar un video una vez vale para sus repeticiones en otras fechas y turnos (miDosis y LaMeno rotan una lista fija de reels).
- Turnos de `publicar.yml` (hora de Chile): 1 = 12:00 y 2 = 19:00 para todas las apps; 3 = 09:00 solo para miDosis y LaMeno, que publican 3 reels al día (`TURNOS = 3` en su `app.mjs`).
- `registro/<app>.json`: qué se publicó y dónde (lo escribe la tarea diaria).

## Panel de revisión

`panel/index.html` es una página para revisar, aprobar y seguir los videos de todas las apps: se pueden reproducir, se ve si están aprobados, cuándo salen, si ya se publicaron (con enlace) y el estado de las cuentas de Instagram y TikTok de cada app. Se filtra por producto, por cuenta y por estado.

- `tools/panel.mjs videos` genera en `panel/videos/` los videos de los próximos 7 días (solo los que falten) y deja `panel/plan.json`.
- `tools/panel.mjs estado` arma `panel/estado.json` con el plan, `aprobacion.json`, `registro/` y `cuentas.json`.
- `tools/panel.mjs aplicar decisiones.json` pasa a `aprobacion.json` lo que se aprobó o rechazó en la página.
- `cuentas.json`: qué cuentas tiene cada app y si ya están conectadas (se actualiza a mano al conectar una).
- Workflow **Panel de videos** (`panel.yml`): genera lo que falte y lo deja en la rama `panel`.
- La página vive como Artifact privado en claude.ai (el repo es privado y GitHub Pages no es gratis para repos privados). Una tarea programada de Claude aplica las decisiones del panel a `aprobacion.json` y sube el estado y los videos nuevos, antes de cada turno.
- `aprobacion.json` acepta además `rechazados`: esos videos no se publican nunca, aunque la app esté en automático.

## Comandos

```bash
npm install
node engine/render.mjs metalchile                          # video de hoy
node engine/render.mjs metalchile --date 2026-12-07 --days 7
node engine/render.mjs metalchile --only agenda --still 3  # un cuadro suelto para revisar
node engine/publish.mjs metalchile --dry-run               # muestra qué publicaría
```

## Tareas en GitHub Actions

- **Publicar videos del día** (`publicar.yml`): todos los días a las 18:00 de Chile.
- **Preparar videos para revisión** (`preparar.yml`): domingos; deja los videos de la semana como artifact descargable.

## Secretos (Settings → Secrets and variables → Actions)

| Secreto | Para qué |
|---|---|
| `IG_<APP>_USER_ID`, `IG_<APP>_TOKEN` | Instagram (app de Meta "Fabrica Videos", token de usuario del sistema) |
| `TIKTOK_CLIENT_SECRET` (la clave y la página de retorno están en `tiktok/config.json`) | TikTok: una sola app de desarrollador para todas las cuentas. Cada cuenta se conecta con el workflow **Conectar TikTok** y su token queda cifrado en `tiktok/<app>.enc` (se renueva solo en cada corrida). |
| `YT_<APP>_CLIENT_ID`, `YT_<APP>_CLIENT_SECRET`, `YT_<APP>_REFRESH_TOKEN` | YouTube Shorts (opcional) |

Variable `TIKTOK_MODE`: `inbox` (por defecto: el video llega a la bandeja de TikTok y se publica con un toque; no requiere auditoría) o `direct` (publica solo; requiere que TikTok audite la app).
