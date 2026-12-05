# Fábrica de videos

Genera todos los días un video vertical (1080×1920) por app y lo publica en Instagram (Reels), TikTok y YouTube Shorts con las APIs oficiales. Corre gratis en GitHub Actions.

## Cómo funciona

- `engine/`: el motor. `render.mjs` dibuja cada video en Chrome sin ventana, cuadro a cuadro, y lo pasa a ffmpeg. `publish.mjs` lo sube a cada red.
- `apps/<app>/`: lo propio de cada app: `app.mjs` (qué video toca cada día y su texto), `theme.css` (colores y tipografías), `shots/` (capturas), `assets/icon.png`.
- `aprobacion.json`: mientras `auto` sea `false`, solo se publican los videos cuyo nombre esté en `aprobados`.
- `registro/<app>.json`: qué se publicó y dónde (lo escribe la tarea diaria).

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
