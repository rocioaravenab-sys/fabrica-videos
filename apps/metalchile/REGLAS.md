# Reglas de publicación de MetalChile

Acordadas con Rocio el 2 de diciembre de 2026. El código que las aplica está en `app.mjs` (`plan`).

1. **Dos publicaciones al día**: turno 1 a las 12:00 y turno 2 a las 19:00 (hora de Chile).
2. **Prioridad de cada día** (se toman las dos primeras):
   1. Conciertos **masivos** desde 7 días antes hasta el día del show: se publican **todos los días**
      ("Faltan N días" / "Hoy"). Masivo = recinto grande (Movistar Arena, Santander Arena, Caupolicán,
      estadios, Parque O'Higgins, Club Hípico, Espacio Riesco, etc.; ver `MASIVOS`). Si hay dos, primero el más cercano.
   2. Los **lunes**, la agenda de la semana.
   3. El resto de los conciertos que son **hoy**.
   4. Cuenta regresiva del resto a 1, 3, 7, 14 y 30 días.
   5. Si sobra un turno, un video que muestra la app.
   Un mismo concierto aparece una sola vez por día. Entre conciertos de igual prioridad gana el más metalero.
3. **Música**: el video va **sin música** (pista en silencio). La música se agrega **al publicar**: en Instagram,
   un tema de metal de la biblioteca libre de Instagram (`brand.igMusic`, rotando) vía `audio_configuration`, publicando el video desde un enlace (túnel propio en GitHub), que es la única forma en que Instagram aplica la música;
   en TikTok (modo bandeja) se elige en la app antes de publicar. Las canciones de las bandas reales no están
   disponibles por la API.
4. **Aprobación**: mientras `auto` sea `false` en `aprobacion.json`, solo se publica lo aprobado por Rocio.
