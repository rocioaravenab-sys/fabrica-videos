// MetalChile: un video por día armado con la cartelera real.
//   - Lunes: agenda de los shows de la semana.
//   - Si un show cae justo a 30, 14, 7, 3 o 1 día(s), o es hoy: afiche con cuenta regresiva.
//   - Si no: una función de la app (rotan).
// Cartelera: METALCHILE_EVENTS_URL (p. ej. https://metalchile.cl/api/events) o, si no está, events-muestra.json.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const brand = {
  name: 'MetalChile',
  tagline: 'Todos los conciertos de metal en Chile',
  url: 'metalchile.cl',
  stores: ['appstore', 'googleplay'],
  shotRatio: 2868 / 1320,
  extraScenes: true,
  // Riffs originales compuestos con tools/riffs.py (sin derechos de terceros); se rotan entre videos.
  // En Instagram se reemplaza el riff por un tema de la biblioteca libre de Instagram (Rocio lo eligió el 2026-12-02).
  // Elegidos de búsquedas "heavy metal", "thrash metal", "metalcore" y "doom"; se rotan entre videos.
  igMusic: [
    ['862962901451127', 'Destroyer Creator - Never Surrender (Instrumental)'],
    ['445066181081931', 'Golden Braid Productions - Before The Battle'],
    ['226013133431322', 'Heavy Gravel Guild - UnderTow (Instrumental)'],
    ['384416965751165', 'Austin Woodward - Goretopia'],
    ['834278615859633', 'Ella Joy Meir - The End Is Near (Instrumental)'],
    ['553116465393380', 'Golden Braid Productions - Grenadier'],
    ['2239669959441483', 'Austin Woodward, Zack Ledbetter - Doom Over Sarnath'],
    ['888166387285417', 'The Sonic Hijackers - Thunder Train'],
  ],
  // Sin música propia (regla de Rocio, 2026-12-02): el video va en silencio y la música se pone al publicar.
  music: [], // Rocio eligió el pesado (2026-12-02); los otros quedan en music/ por si acaso
  fonts: ['400 40px Anton', '400 40px Inter', '700 40px Inter'],
};

const DOW = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const DOW_LARGO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const MES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);
const diffDays = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const clp = (n) => `$${n.toLocaleString('es-CL')}`;
const tag = (s) => '#' + s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '');

/** Nombre corto para pantalla: artistas (máx. 3) sin "2026 Chile", "Tour", etc. */
export function showName(e) {
  const clean = (s) => s.replace(/\s*-\s.*$/, '').replace(/\b20\d\d\b/g, '').replace(/\bchile\b/gi, '').replace(/\s+/g, ' ').trim();
  const a = (e.artists?.length ? e.artists : [e.title]).map(clean).filter(Boolean);
  return a.length > 3 ? `${a.slice(0, 3).join(' + ')} y más` : a.join(' + ');
}
const fechaLarga = (e) => {
  const d = D(e.date);
  return `${DOW_LARGO[d.getUTCDay()]} ${d.getUTCDate()} de ${MES_LARGO[d.getUTCMonth()]}${e.time ? `, ${e.time}` : ''}`;
};
const lugar = (e) => `${e.venue?.name ?? ''}${e.venue?.city ? `, ${e.venue.city}` : ''}`;
const precio = (e) => {
  const mins = (e.tickets || []).map((t) => t.priceMin).filter((n) => n > 0);
  return mins.length ? `Desde ${clp(Math.min(...mins))}` : null;
};
const ticketera = (e) => (e.tickets || []).find((t) => t.provider)?.provider;

async function loadEvents(root) {
  const url = process.env.METALCHILE_EVENTS_URL;
  if (url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`La cartelera respondió ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : data.events;
  }
  return JSON.parse(readFileSync(join(root, 'events-muestra.json'), 'utf8')).events;
}

const cta = (o = {}) => ({ type: 'cta', dur: 3.4, ...o });
const hook = (text, sub, dur = 2.8) => ({ type: 'hook', text, sub, dur });

// Zonas de las capturas (fracciones de ancho y alto).
const R = {
  filtros: { x: 0.02, y: 0.128, w: 1.0, h: 0.039 },
  primera: { x: 0.03, y: 0.217, w: 0.94, h: 0.108 },
  entradas: { x: 0.03, y: 0.586, w: 0.94, h: 0.064 },
  fecha: { x: 0.03, y: 0.418, w: 0.94, h: 0.152 },
  setlist: { x: 0.02, y: 0.715, w: 0.96, h: 0.08 },
  guardados: { x: 0.03, y: 0.113, w: 0.94, h: 0.297 },
  avisos: { x: 0.03, y: 0.083, w: 0.94, h: 0.16 },
  regiones: { x: 0.02, y: 0.255, w: 0.96, h: 0.135 },
};
const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, dur: 4.2, ...o });

// Recorrido largo por la app con la grabación de pantalla real (apps/metalchile/video/recorrido.webm).
const REC = '/apps/metalchile/video/recorrido.webm';
const pv = (from, dur, label, o = {}) => ({ type: 'phonevid', src: REC, from, dur, label, ...o });
export const RECORRIDO = {
  id: 'app-recorrido',
  title: 'Así funciona MetalChile',
  caption: [
    'Así funciona MetalChile 🤘',
    '',
    '🔥 Entérate primero de los conciertos y festivales de metal en todo Chile',
    '🎟️ Entradas con precio a la vista y el link directo a la ticketera',
    '📍 Cómo llegar al recinto en un toque',
    '🔖 Guarda tus shows y te avisamos la víspera y el mismo día',
    '🔔 Avisos de shows nuevos en tu región',
    '📲 Guarda tus entradas y tenlas siempre a mano, incluso sin señal',
    '',
    'Gratis en App Store y Google Play (link en la bio).',
  ].join('\n'),
  scenes: [
    hook('Entérate *primero* de cada concierto de metal en Chile', 'Así funciona MetalChile 🤘', 3.2),
    pv(2, 5, 'Toda la *cartelera* de metal de Chile', { rate: 1.25 }),
    pv(9.4, 1.5, 'Toda la info del *show*', { cont: true }),
    pv(12, 3, 'Compra tus *entradas* directo', { cont: true }),
    pv(19, 2.6, '*Cómo llegar* en un toque', { cont: true }),
    pv(25.3, 2.8, 'Toca *Voy a ir* y lo guardas', { cont: true }),
    pv(29.8, 1.8, 'Tus shows en *Mis shows*', { cont: true }),
    pv(35, 3.6, 'Avisos de shows *nuevos* en tu región', { cont: true }),
    pv(41.3, 2.4, 'Y te avisamos *al tiro*', { cont: true }),
    hook('Tus *entradas* siempre a mano', 'Sube el PDF de la ticketera y el día del show te mostramos el QR en grande, incluso *sin señal*.', 4.6),
    cta({ tagline: 'Entérate primero. Guarda tus entradas.' }),
  ],
};

// Aviso de cambio de fecha (Rocio lo pidió el 2026-12-07): Deep Purple pasó del 8 dic 2026 (Movistar Arena)
// al jueves 15 de abril de 2027 en el Santander Arena, por la salud de Ian Gillan. Fuente: comunicado de The Fanlab (25 nov 2026).
// Publicar con: render.mjs metalchile --reel CAMBIO_FECHA (input reel = CAMBIO_FECHA en publicar.yml).
export const CAMBIO_FECHA = {
  id: 'aviso-deep-purple-nueva-fecha',
  artist: 'Deep Purple',
  title: 'Deep Purple cambia de fecha',
  caption: [
    '⚠️ Deep Purple cambia de fecha en Chile',
    '',
    'El show del 8 de diciembre en el Movistar Arena se reprogramó por la salud de Ian Gillan.',
    '',
    '📅 Nueva fecha: jueves 15 de abril de 2027',
    '📍 Santander Arena, Santiago',
    '🎟️ Tus entradas siguen válidas, con la misma ubicación y sin hacer ningún trámite.',
    '💸 Si no puedes ir, pide la devolución en el portal de Puntoticket.',
    '',
    'Guarda el show en la app MetalChile y te avisamos la víspera (link en la bio) 🤘',
    '',
    '#deeppurple #metalchile #conciertoschile #santanderarena #heavymetal #rock',
  ].join('\n'),
  scenes: [
    hook('*Atención* fans de Deep Purple', 'El show del 8 de diciembre cambia de fecha', 3),
    {
      type: 'poster',
      kicker: 'Cambio de fecha',
      title: 'Deep Purple',
      rows: [
        ['❌', '8 de diciembre 2026', 'old'],
        ['📅', 'Jueves *15 de abril* de 2027'],
        ['📍', 'Santander Arena, Santiago'],
      ],
      image: null,
      stamp: 'Nueva fecha',
      dur: 6.5,
    },
    hook('Tus *entradas* siguen válidas', 'Misma ubicación, sin trámites. Si no puedes ir, pide la devolución en Puntoticket.', 4.2),
    cta({ tagline: 'Guarda el show y te avisamos' }),
  ],
};

// Videos de funciones de la app (rotan los días sin show destacado).
const FEATURES = [
  {
    id: 'app-cartelera',
    title: 'Toda la cartelera de metal en un lugar',
    caption: '¿Te enteraste tarde de un show otra vez? 🤘 En MetalChile está toda la cartelera de metal del país, actualizada todos los días. Descárgala gratis (link en la bio).',
    scenes: [
      hook('¿Te enteraste *tarde* de un show otra vez?', 'Nunca más.'),
      phone('1-cartelera', 'Todos los conciertos de metal de Chile', { from: { y: 0.1 }, to: { y: 0.2, z: 1.04 }, hl: R.primera }),
      phone('1-cartelera', 'Filtra por *tu región*', { cont: true, from: { y: 0.2, z: 1.04 }, to: { y: 0.08, z: 1.25, x: 0 }, hl: { ...R.filtros, at: 1.2 } }),
      cta(),
    ],
  },
  {
    id: 'app-ficha',
    title: 'Todo del show en una pantalla',
    caption: 'Fecha, recinto, cómo llegar, precio de las entradas y el setlist después del show. Todo en una pantalla 🎟️🤘 MetalChile, gratis en App Store y Google Play.',
    scenes: [
      hook('Todo lo que necesitas *antes del show*'),
      phone('2-ficha-show', 'Fecha, hora y *cómo llegar*', { from: { y: 0.3 }, to: { y: 0.34, z: 1.04 }, hl: R.fecha }),
      phone('2-ficha-show', 'Entradas con el *precio* a la vista', { cont: true, from: { y: 0.34, z: 1.04 }, to: { y: 0.42, z: 1.06 }, hl: { ...R.entradas, at: 1.2 } }),
      phone('2-ficha-show', 'Y el *setlist* después del show', { cont: true, from: { y: 0.42, z: 1.06 }, to: { y: 0.55, z: 1.06 }, hl: { ...R.setlist, at: 1.2 } }),
      cta(),
    ],
  },
  {
    id: 'app-mis-shows',
    title: 'Guarda tus shows',
    caption: 'Guarda los conciertos a los que vas y MetalChile te avisa la víspera y el mismo día 🔔🤘 Descárgala gratis.',
    scenes: [
      hook('¿A cuántos shows *vas este año*?'),
      phone('3-mis-shows', 'Guarda los tuyos en *Mis shows*', { from: { y: 0.04 }, to: { y: 0.06, z: 1.06 }, hl: R.guardados }),
      { type: 'notif', time: '12:00', label: 'Y te avisamos *la víspera*', title: 'Mañana: BABYMETAL 🤘', body: 'Santander Arena, 21:00. ¿Tienes tu entrada?', dur: 4.4 },
      cta(),
    ],
  },
  {
    id: 'app-avisos',
    title: 'Que no se te pase ningún anuncio',
    caption: 'Cuando se anuncia un show de metal en tu región, te llega el aviso al tiro 🔔 Elige Santiago, Valparaíso, Biobío, O’Higgins… MetalChile, gratis.',
    scenes: [
      hook('Anunciaron a *tu banda* y te enteraste cuando ya no quedaban entradas', null, 3.2),
      { type: 'notif', time: '19:42', label: 'Con MetalChile te llega *al tiro*', title: 'Nuevo show en Santiago 🔥', body: 'Emperor, jueves 23 de abril en el Teatro Caupolicán.', dur: 4.4 },
      phone('4-avisos', 'Elige *tus regiones*', { from: { y: 0.04 }, to: { y: 0.08, z: 1.06 }, hl: { ...R.regiones, at: 1.2 } }),
      cta(),
    ],
  },
];

function agendaReel(events, date, until, title) {
  const list = events.filter((e) => e.date >= date && e.date <= until).slice(0, 6);
  if (!list.length) return null;
  const total = events.filter((e) => e.date >= date && e.date <= until).length;
  const items = list.map((e) => {
    const d = D(e.date);
    return { dow: DOW[d.getUTCDay()], day: d.getUTCDate(), mon: MES[d.getUTCMonth()], title: showName(e), where: lugar(e) };
  });
  const top = [...list].sort((a, b) => (b.metal?.score ?? 0) - (a.metal?.score ?? 0))[0];
  const lines = list.map((e) => `📅 ${fechaLarga(e)}: ${showName(e)} en ${lugar(e)}`).join('\n');
  return {
    artist: showName(top).split(' + ')[0],
    title,
    caption: `${title} 🤘\n\n${lines}\n\nToda la cartelera, con entradas y avisos, en la app MetalChile (link en la bio).`,
    tags: list.map((e) => tag(showName(e).split(' + ')[0])),
    scenes: [
      { type: 'agenda', title, items, more: total > list.length ? `+${total - list.length} más en la app` : null, dur: 3 + items.length * 1.2 },
      cta(),
    ],
  };
}

function posterReel(e, n) {
  const name = showName(e);
  const kicker = n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `Faltan ${n} días`;
  const rows = [['📅', fechaLarga(e)], ['📍', lugar(e)]];
  if (precio(e)) rows.push(['🎟️', `${precio(e)}${ticketera(e) ? ` en ${ticketera(e)}` : ''}`]);
  const caption = [
    `${n === 0 ? `¡Hoy toca ${name}!` : n === 1 ? `Mañana toca ${name} 🔥` : `Faltan ${n} días para ${name} 🤘`}`,
    '',
    `📅 ${fechaLarga(e)}`,
    `📍 ${lugar(e)}`,
    precio(e) ? `🎟️ ${precio(e)}${ticketera(e) ? ` en ${ticketera(e)}` : ''}` : null,
    '',
    n <= 1 ? '¿Vas? Guarda el show en MetalChile y te avisamos 3 horas antes.' : '¿Vas? Guárdalo en la app MetalChile y te avisamos la víspera (link en la bio).',
  ].filter((x) => x != null).join('\n');
  return {
    artist: name.split(' + ')[0],
    title: `${kicker}: ${name}`,
    caption,
    tags: [tag(name.split(' + ')[0]), tag(e.venue?.city || 'Chile')],
    scenes: [
      { type: 'poster', kicker, title: name, rows, image: e.imageUrl || null, stamp: n <= 1 ? (n === 0 ? '¡Hoy!' : '¡Mañana!') : null, dur: 6.5 },
      cta({ tagline: n <= 1 ? 'Guarda el show y te avisamos' : brand.tagline }),
    ],
  };
}

// Conciertos "masivos": recintos grandes o festivales. Se publican todos los días desde una semana antes.
const MASIVOS = /movistar arena|santander arena|arena monticello|caupolic[aá]n|estadio|parque o.?higgins|club h[ií]pico|hip[oó]dromo|espacio riesco|vel[oó]dromo|medialuna|bicentenario/i;
// (No se usa isFestival: hay "festivales" en bares chicos.)
export const esMasivo = (e) => MASIVOS.test(e.venue?.name || '');

// Shows aplazados o suspendidos que la cartelera todavía no marca: no se anuncian.
// Deep Purple (8 dic 2026, Movistar Arena) fue aplazado (Rocio, 2026-12-05); su turno diario lo toma otro video.
export const APLAZADOS = [{ match: /deep\s*purple/i, date: '2026-12-08' }];
const aplazado = (e) =>
  /postpon|aplaz|suspend|cancel/i.test(e.status || '') ||
  APLAZADOS.some((a) => a.date === e.date && a.match.test(`${e.id || ''} ${e.title || ''} ${(e.artists || []).join(' ')}`));

// Publicaciones por día (Rocio pidió 2 el 2026-12-02): 1 = 12:00, 2 = 19:00 hora de Chile.
export const SLOTS = 2;

export async function plan({ date, days, root }) {
  const events = (await loadEvents(root))
    .filter((e) => e.date && !aplazado(e))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
  const jobs = [];
  let feature = Math.floor(D(date).getTime() / 864e5) * SLOTS;
  const score = (e) => (e.metal?.score ?? 0) + (esMasivo(e) ? 10 : 0);
  // Entre masivos, primero el más cercano.
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    const dow = D(day).getUTCDay();
    // Candidatos del día, de más a menos importante.
    const cands = [];
    const shows = events.map((e) => ({ e, n: diffDays(day, e.date) })).filter(({ n }) => n >= 0 && n <= 30);
    const pick = (list, prio) => list.sort((a, b) => (prio === 0 ? a.n - b.n : 0) || score(b.e) - score(a.e)).forEach(({ e, n }) => cands.push({ prio, e, n }));
    pick(shows.filter(({ e, n }) => esMasivo(e) && n <= 7), 0); // masivos: todos los días desde una semana antes
    if (dow === 1) cands.push({ prio: 1, agenda: true });
    pick(shows.filter(({ e, n }) => !esMasivo(e) && n === 0), 2); // hoy
    pick(shows.filter(({ e, n }) => [1, 3, 7, 14, 30].includes(n) && !(esMasivo(e) && n <= 7)), 3);
    cands.sort((a, b) => a.prio - b.prio);
    const chosen = [];
    const seen = new Set();
    for (const c of cands) {
      if (chosen.length >= SLOTS) break;
      if (c.agenda) {
        const r = agendaReel(events, day, addDays(day, 6), 'Esta semana en Chile') || agendaReel(events, day, addDays(day, 45), 'Lo que viene');
        if (r) chosen.push({ r, id: 'agenda' });
        continue;
      }
      if (seen.has(c.e.id)) continue;
      seen.add(c.e.id);
      chosen.push({ r: posterReel(c.e, c.n), id: `show-${c.e.id.replace(/^\d{4}-\d\d-\d\d_/, '')}-${c.n}d` });
    }
    while (chosen.length < SLOTS) {
      const f = FEATURES[feature++ % FEATURES.length];
      if (chosen.some((c) => c.id === f.id)) continue;
      const next = events.filter((x) => x.date >= day && diffDays(day, x.date) <= 60).sort((a, b) => score(b) - score(a))[0];
      chosen.push({ r: { ...f, tags: [], artist: next ? showName(next).split(' + ')[0] : null }, id: f.id });
    }
    chosen.forEach(({ r, id }, k) => {
      const hashtags = [...new Set([...(r.tags || []), '#metalchile', '#metal', '#conciertoschile', '#metalhead', '#heavymetal'])].slice(0, 6).join(' ');
      // artist: banda cuya canción se busca en la biblioteca de música de Instagram.
      jobs.push({ date: day, slot: k + 1, id, artist: r.artist || null, title: r.title, caption: `${r.caption}\n\n${hashtags}`, reel: { scenes: r.scenes } });
    });
  }
  return jobs;
}

// Videos de prueba, fuera del plan diario (se generan con --reel NOMBRE).
export * from './prueba.mjs';
