// Fecha de un turno de publicación.
//
// GitHub Actions puede atrasar varias horas una corrida programada: el turno 2 (cron 22:00 UTC = 19:00 Chile)
// llegó a correr a las 03:14 UTC, ya pasada la medianoche en Chile. Si la fecha se toma de la hora real, ese
// turno 2 atrasado se publica como el turno 2 del día siguiente y la corrida de esa tarde lo salta.
// Por eso, en las corridas programadas la fecha sale de la hora en que el cron debía correr, no de la hora real.

export const hoyChile = (d = new Date()) => d.toLocaleDateString('sv-SE', { timeZone: 'America/Santiago' });

// Primera hora (UTC) de cada turno en .github/workflows/publicar.yml. Los reintentos son 1 o 2 horas después,
// así que cualquier corrida del turno empieza a esa hora o más tarde. A esas horas, en Chile (UTC-3 o UTC-4)
// es el mismo día que en UTC.
export const HORA_UTC = { 1: 15, 2: 22 };

// Día (AAAA-MM-DD) en que el cron de ese turno debía correr, suponiendo un atraso de menos de 24 horas.
export function fechaProgramada(slot, ahora = new Date()) {
  const h = HORA_UTC[slot];
  if (h == null) return hoyChile(ahora);
  return new Date(ahora.getTime() - h * 3600e3).toISOString().slice(0, 10);
}

// Fecha que usan render.mjs y publish.mjs: la pedida con --date; si es una corrida programada de GitHub
// (GITHUB_EVENT_NAME=schedule) con turno, el día del turno; si no, hoy en Chile.
// `atrasado` = el turno era de un día anterior (la corrida llegó después de la medianoche en Chile).
export function fechaDelTurno({ date, slot, ahora = new Date(), evento = process.env.GITHUB_EVENT_NAME } = {}) {
  if (date) return { date, atrasado: false };
  if (evento === 'schedule' && HORA_UTC[slot] != null) {
    const d = fechaProgramada(slot, ahora);
    return { date: d, atrasado: d < hoyChile(ahora) };
  }
  return { date: hoyChile(ahora), atrasado: false };
}
