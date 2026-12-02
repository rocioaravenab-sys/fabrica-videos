# Reglas de publicación de MetalChile

Acordadas con Rocio el 2 de diciembre de 2026. El código que las aplica está en `app.mjs` (`plan`).

1. **Dos publicaciones al día**: turno 1 a las 12:00 y turno 2 a las 19:00 (hora de Chile).
2. **Prioridad de cada día** (se toman las dos primeras):
   1. Conciertos que son **hoy**.
   2. Conciertos **masivos** que faltan de 1 a 7 días: se publican **todos los días** durante la semana previa
      ("Faltan N días"). Masivo = festival o recinto grande (Movistar Arena, Santander Arena, Caupolicán,
      estadios, Parque O'Higgins, Club Hípico, Espacio Riesco, etc.; ver `MASIVOS`).
   3. Los **lunes**, la agenda de la semana.
   4. Cuenta regresiva del resto de los conciertos a 1, 3, 7, 14 y 30 días.
   5. Si sobra un turno, un video que muestra la app.
   Un mismo concierto aparece una sola vez por día. Entre conciertos de igual prioridad gana el más masivo y más metalero.
3. **Música**: en Instagram, un tema de metal de la biblioteca libre de Instagram (`brand.igMusic`, rotando); el
   video trae además el riff "pesado" propio, que queda casi mudo en Instagram y es el que se oye en TikTok.
4. **Aprobación**: mientras `auto` sea `false` en `aprobacion.json`, solo se publica lo aprobado por Rocio.
