// Estructura de los 15 reels (escenas, encuadres y duraciones). Los textos vienen del
// diccionario de cada idioma; así el montaje se ajusta una vez y vale para todos.
import es from './es.mjs';

const DICTS = { es };

// Zonas de las capturas (fracciones de ancho y alto) para el resaltado.
// `2-inyeccion-mapa` es la captura anterior de Inyección (sin el enlace "Ver fuentes"), que deja el mapa corporal entero a la vista.
const R = {
  inicioCard: { x: 0.03, y: 0.153, w: 0.94, h: 0.224 },
  peso: { x: 0.03, y: 0.39, w: 0.94, h: 0.335 },
  dosis: { x: 0.05, y: 0.298, w: 0.9, h: 0.1 },
  dosisFuentes: { x: 0.05, y: 0.27, w: 0.9, h: 0.215 },
  verFuentes: { x: 0.06, y: 0.455, w: 0.19, h: 0.03 },
  fichas: { x: 0.05, y: 0.395, w: 0.9, h: 0.395 },
  fuenteProteina: { x: 0.03, y: 0.15, w: 0.94, h: 0.285 },
  fuenteAgua: { x: 0.03, y: 0.45, w: 0.94, h: 0.235 },
  zona: { x: 0.03, y: 0.6, w: 0.94, h: 0.315 },
  zonaSugerida: { x: 0.415, y: 0.836, w: 0.09, h: 0.044 },
  sintomas: { x: 0.03, y: 0.21, w: 0.94, h: 0.4 },
  fatiga: { x: 0.64, y: 0.266, w: 0.28, h: 0.078 },
  proteina: { x: 0.03, y: 0.625, w: 0.94, h: 0.218 },
  sumar: { x: 0.31, y: 0.72, w: 0.63, h: 0.048 },
  alimentos: { x: 0.05, y: 0.79, w: 0.9, h: 0.042 },
  periodo: { x: 0.05, y: 0.21, w: 0.9, h: 0.048 },
  vista: { x: 0.03, y: 0.318, w: 0.94, h: 0.297 },
  adherencia: { x: 0.065, y: 0.37, w: 0.43, h: 0.096 },
  variacion: { x: 0.505, y: 0.37, w: 0.43, h: 0.096 },
  habitos: { x: 0.065, y: 0.47, w: 0.87, h: 0.096 },
  frecuentes: { x: 0.05, y: 0.573, w: 0.9, h: 0.03 },
  preguntas: { x: 0.03, y: 0.63, w: 0.94, h: 0.162 },
  pdf: { x: 0.03, y: 0.805, w: 0.94, h: 0.062 },
  discreto: { x: 0.03, y: 0.235, w: 0.94, h: 0.165 },
  avisos: { x: 0.03, y: 0.415, w: 0.94, h: 0.48 },
};

export function build(lang) {
  const T = DICTS[lang];
  const hook = (text, sub, dur = 3) => ({ type: 'hook', text, sub, dur });
  const quote = (text, sub, dur = 3.2) => ({ type: 'hook', light: true, text, sub, dur });
  const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, dur: 4.3, ...o });
  const notif = (o) => ({ type: 'notif', dur: 4.4, now: T.now, ...o });
  const list = (title, items, o = {}) => ({ type: 'list', title, items, dur: 2 + items.length * 1.6, ...o });
  const cta = (o = {}) => ({ type: 'cta', dur: 3.6, tagline: T.tagline, get: T.get, legal: T.legal, ...o });
  const N = T.notif;

  return [
    {
      id: '01-presentacion',
      scenes: [
        hook(T.r01.hook, T.r01.sub, 2.8),
        phone('1-inicio', T.r01.s1, { from: { y: 0.125 }, to: { y: 0.15, z: 1.05 } }),
        phone('2-inyeccion-mapa', T.r01.s2, { from: { y: 0.5 }, to: { y: 0.55, z: 1.06 }, hl: R.zona }),
        phone('3-diario', T.r01.s3, { from: { y: 0.16 }, to: { y: 0.34 } }),
        phone('4-reportes', T.r01.s4, { from: { y: 0.14 }, to: { y: 0.2, z: 1.04 } }),
        quote(T.r01.q, null, 3),
        cta(),
      ],
    },
    {
      id: '02-rotacion-de-zonas',
      scenes: [
        hook(T.r02.hook, T.r02.sub, 3.2),
        phone('2-inyeccion-mapa', T.r02.s1, { from: { y: 0.52 }, to: { y: 0.57, z: 1.08 }, hl: R.zona }),
        phone('2-inyeccion-mapa', T.r02.s2, { cont: true, from: { y: 0.57, z: 1.08 }, to: { y: 0.66, z: 1.5 }, hl: { ...R.zonaSugerida, at: 1.6 }, dur: 4.6 }),
        notif({ time: '9:00', label: T.r02.s3, title: N.doseTitle, body: N.doseBody, actions: N.doseActions, dur: 4.8 }),
        quote(T.r02.q, null, 2.8),
        cta(),
      ],
    },
    {
      id: '03-cinco-cosas-que-anotar',
      scenes: [
        hook(T.r03.hook, null, 3.2),
        phone('2-inyeccion', T.r03.s1, { tag: '1', from: { y: 0.285 }, to: { y: 0.3, z: 1.05 }, hl: R.dosis, dur: 6 }),
        phone('2-inyeccion-mapa', T.r03.s2, { tag: '2', from: { y: 0.55 }, to: { y: 0.6, z: 1.08 }, hl: R.zona, dur: 6 }),
        phone('3-diario', T.r03.s3, { tag: '3', from: { y: 0.16 }, to: { y: 0.19, z: 1.05 }, hl: R.sintomas, dur: 6 }),
        phone('3-diario', T.r03.s4, { tag: '4', from: { y: 0.5 }, to: { y: 0.52, z: 1.04 }, hl: R.proteina, dur: 6 }),
        phone('1-inicio', T.r03.s5, { tag: '5', from: { y: 0.3 }, to: { y: 0.32, z: 1.04 }, hl: R.peso, dur: 6 }),
        quote(T.r03.q, null, 3.6),
        phone('4-reportes', T.r03.s6, { from: { y: 0.3 }, to: { y: 0.34, z: 1.05 }, dur: 4.2 }),
        cta(),
      ],
    },
    {
      id: '04-recordatorios',
      scenes: [
        hook(T.r04.hook, null, 3),
        notif({ time: '20:00', label: T.r04.s1, title: N.eveTitle, body: N.eveBody }),
        notif({ time: '9:00', label: T.r04.s2, title: N.doseTitle, body: N.doseBody, actions: N.doseActions, dur: 4.6 }),
        notif({ time: '9:00', label: T.r04.s3, title: N.overdueTitle, body: N.overdueBody }),
        phone('5-recordatorios', T.r04.s4, { from: { y: 0.38 }, to: { y: 0.44, z: 1.05 }, hl: R.avisos, dur: 4.4 }),
        cta(),
      ],
    },
    {
      id: '05-privacidad',
      scenes: [
        hook(T.r05.hook, null, 3),
        list(T.r05.title, T.r05.items, { dur: 8.4 }),
        phone('4-reportes', T.r05.s1, { from: { y: 0.6 }, to: { y: 0.64, z: 1.05 }, dur: 4.6 }),
        quote(T.r05.q, null, 3),
        cta(),
      ],
    },
    {
      id: '06-un-dia-de-inyeccion',
      scenes: [
        hook(T.r06.hook, null, 3),
        notif({ time: '8:00', label: T.r06.s1, title: N.weighTitle, body: N.weighBody, dur: 4.6 }),
        notif({ time: '9:00', label: T.r06.s2, title: N.doseTitle, body: N.doseBody, actions: N.doseActions, dur: 4.6 }),
        phone('2-inyeccion', T.r06.s3, { tag: '9:01', from: { y: 0.285 }, to: { y: 0.3, z: 1.05 }, hl: R.dosis }),
        phone('2-inyeccion-mapa', T.r06.s4, { tag: '9:02', from: { y: 0.55 }, to: { y: 0.62, z: 1.1 }, hl: R.zona, dur: 4.5 }),
        phone('3-diario', T.r06.s5, { tag: '13:30', from: { y: 0.57 }, to: { y: 0.6, z: 1.06 }, hl: R.sumar, dur: 4.5 }),
        notif({ time: '17:00', label: T.r06.s6, title: N.waterTitle, body: N.waterBody, dur: 4.5 }),
        phone('3-diario', T.r06.s7, { tag: '21:00', from: { y: 0.16 }, to: { y: 0.19, z: 1.05 }, hl: R.fatiga, dur: 4.5 }),
        phone('1-inicio', T.r06.s8, { from: { y: 0.3 }, to: { y: 0.36, z: 1.04 }, dur: 4 }),
        cta(),
      ],
    },
    {
      id: '07-reporte-en-pdf',
      scenes: [
        hook(T.r07.hook, null, 3),
        phone('4-reportes', T.r07.s1, { from: { y: 0.13 }, to: { y: 0.15, z: 1.05 }, hl: R.periodo }),
        phone('4-reportes', T.r07.s2, { cont: true, from: { y: 0.15, z: 1.05 }, to: { y: 0.3, z: 1.08 }, hl: { ...R.vista, at: 1.5 }, dur: 4.8 }),
        phone('4-reportes', T.r07.s3, { cont: true, from: { y: 0.3, z: 1.08 }, to: { y: 0.56, z: 1.08 }, hl: { ...R.preguntas, at: 1.5 }, dur: 4.4 }),
        phone('4-reportes', T.r07.s4, { cont: true, from: { y: 0.56, z: 1.08 }, to: { y: 0.62, z: 1.08 }, hl: { ...R.pdf, at: 1.1 }, dur: 4.2 }),
        cta(),
      ],
    },
    {
      id: '08-proteina-y-agua',
      scenes: [
        hook(T.r08.hook, null, 2.8),
        phone('3-diario', T.r08.s1, { from: { y: 0.57 }, to: { y: 0.6, z: 1.08 }, hl: R.sumar, dur: 4.4 }),
        phone('3-diario', T.r08.s2, { cont: true, from: { y: 0.6, z: 1.08 }, to: { y: 0.62, z: 1.12 }, hl: R.alimentos }),
        phone('3-diario', T.r08.s3, { cont: true, from: { y: 0.62, z: 1.12 }, to: { y: 0.6, z: 1.05 }, hl: R.proteina }),
        notif({ time: '17:00', label: T.r08.s4, title: N.waterTitle, body: N.waterBody }),
        cta(),
      ],
    },
    {
      id: '09-fuentes-de-cada-dato',
      scenes: [
        hook(T.r09.hook, T.r09.sub, 3.2),
        phone('2-inyeccion', T.r09.s1, { from: { y: 0.24 }, to: { y: 0.26, z: 1.05 }, hl: R.dosisFuentes, dur: 4.8 }),
        phone('2-inyeccion', T.r09.s2, { cont: true, from: { y: 0.26, z: 1.05 }, to: { y: 0.36, z: 1.5, x: 0 }, hl: { ...R.verFuentes, at: 1.2 }, dur: 4 }),
        phone('6-fuentes-generico', T.r09.s3, { from: { y: 0.12 }, to: { y: 0.2, z: 1.05 }, hl: R.fichas, dur: 5 }),
        phone('7-fuentes-nutricion', T.r09.s4, { from: { y: 0.08 }, to: { y: 0.1, z: 1.05 }, hl: R.fuenteProteina, dur: 5 }),
        phone('7-fuentes-nutricion', T.r09.s5, { cont: true, from: { y: 0.1, z: 1.05 }, to: { y: 0.3, z: 1.08 }, hl: { ...R.fuenteAgua, at: 1.4 }, dur: 4.6 }),
        list(T.r09.title, T.r09.items, { dark: true, dur: 7 }),
        quote(T.r09.q, null, 3.4),
        cta(),
      ],
    },
    {
      id: '10-peso-y-tendencia',
      scenes: [
        hook(T.r10.hook, null, 3),
        phone('1-inicio', T.r10.s1, { from: { y: 0.3 }, to: { y: 0.34, z: 1.08 }, hl: R.peso, dur: 4.6 }),
        notif({ time: '8:00', label: T.r10.s2, title: N.weighTitle, body: N.weighBody }),
        phone('4-reportes', T.r10.s3, { from: { y: 0.28 }, to: { y: 0.32, z: 1.06 }, hl: R.variacion }),
        quote(T.r10.q, null, 3),
        cta(),
      ],
    },
    {
      id: '11-modo-discreto',
      scenes: [
        hook(T.r11.hook, null, 3),
        notif({ time: '9:00', label: T.r11.s1, title: N.doseTitle, body: N.doseBody, dur: 4.2 }),
        notif({ time: '9:00', label: T.r11.s2, title: 'miDosisGLP', body: N.discreetBody }),
        phone('5-recordatorios', T.r11.s3, { from: { y: 0.11 }, to: { y: 0.2, z: 1.1 }, hl: { ...R.discreto, at: 1.4 }, dur: 4.6 }),
        quote(T.r11.q, null, 3),
        cta(),
      ],
    },
    {
      id: '12-antes-del-control-medico',
      scenes: [
        hook(T.r12.hook, null, 3.2),
        phone('4-reportes', T.r12.q1, { tag: '1', from: { y: 0.3 }, to: { y: 0.33, z: 1.06 }, hl: { ...R.adherencia, at: 1.5 }, dur: 6 }),
        phone('4-reportes', T.r12.q2, { tag: '2', cont: true, from: { y: 0.33, z: 1.06 }, to: { y: 0.33, z: 1.1 }, hl: { ...R.variacion, at: 1.5 }, dur: 6 }),
        phone('4-reportes', T.r12.q3, { tag: '3', cont: true, from: { y: 0.33, z: 1.1 }, to: { y: 0.42, z: 1.1 }, hl: { ...R.frecuentes, at: 1.5 }, dur: 6 }),
        phone('4-reportes', T.r12.q4, { tag: '4', cont: true, from: { y: 0.42, z: 1.1 }, to: { y: 0.4, z: 1.06 }, hl: { ...R.habitos, at: 1.5 }, dur: 6 }),
        phone('4-reportes', T.r12.q5, { tag: '5', cont: true, from: { y: 0.4, z: 1.06 }, to: { y: 0.58, z: 1.06 }, hl: { ...R.preguntas, at: 1.8 }, dur: 6 }),
        phone('4-reportes', T.r12.s6, { cont: true, from: { y: 0.58, z: 1.06 }, to: { y: 0.63, z: 1.06 }, hl: { ...R.pdf, at: 1.1 }, dur: 4.2 }),
        notif({ time: '10:00', label: T.r12.s7, title: N.appointmentTitle, body: N.appointmentBody }),
        cta(),
      ],
    },
    {
      id: '13-sintomas',
      scenes: [
        hook(T.r13.hook, null, 3),
        phone('3-diario', T.r13.s1, { from: { y: 0.15 }, to: { y: 0.18, z: 1.06 }, hl: R.sintomas }),
        phone('3-diario', T.r13.s2, { cont: true, from: { y: 0.18, z: 1.06 }, to: { y: 0.22, z: 1.3, x: 1 }, hl: { ...R.fatiga, at: 1.5 }, dur: 4.4 }),
        notif({ time: '12:00', label: T.r13.s3, title: N.checkinTitle, body: N.checkinBody, dur: 4.8 }),
        phone('4-reportes', T.r13.s4, { from: { y: 0.36 }, to: { y: 0.42, z: 1.08 }, hl: { ...R.frecuentes, at: 1.4 }, dur: 4.4 }),
        cta(),
      ],
    },
    {
      id: '14-preguntas-frecuentes',
      scenes: [
        hook(T.r14.hook, null, 3.2),
        ...T.r14.qa.map(([q, a], i) => ({
          type: 'phone',
          shot: ['1-inicio', '5-recordatorios', '4-reportes', '4-reportes', '3-diario'][i],
          from: { y: [0.125, 0.1, 0.13, 0.3, 0.16][i] },
          to: { y: [0.15, 0.13, 0.16, 0.33, 0.2][i], z: 1.04 },
          tag: `${i + 1}/${T.r14.qa.length}`,
          label: q,
          answer: a,
          dark: true,
          dur: 7.4,
        })),
        cta(),
      ],
    },
    {
      id: '15-un-mes-gratis',
      scenes: [
        hook(T.r15.hook, null, 2.8),
        list(T.r15.title, T.r15.items, { dur: 8.4 }),
        phone('1-inicio', T.r15.s1, { from: { y: 0.125 }, to: { y: 0.15, z: 1.05 }, dur: 4 }),
        quote(T.r15.q, T.r15.qsub, 4.6),
        cta({ pill: T.r15.pill, dur: 3.8 }),
      ],
    },
  ];
}

// Reels nuevos (2026-12-16), después de los 15 del calendario original. Ver NUEVOS_DESDE en app.mjs.
export function buildNuevos(lang) {
  const T = DICTS[lang];
  const hook = (text, sub, dur = 3) => ({ type: 'hook', text, sub, dur });
  const quote = (text, sub, dur = 3.2) => ({ type: 'hook', light: true, text, sub, dur });
  const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, dur: 4.3, ...o });
  const notif = (o) => ({ type: 'notif', dur: 4.4, now: T.now, ...o });
  const list = (title, items, o = {}) => ({ type: 'list', title, items, dur: 2 + items.length * 1.6, ...o });
  const cta = (o = {}) => ({ type: 'cta', dur: 3.6, tagline: T.tagline, get: T.get, legal: T.legal, ...o });
  const N = T.notif;
  return [
    {
      id: '16-pov-ya-me-inyecte',
      scenes: [
        hook(T.r16.hook, T.r16.sub, 3),
        phone('1-inicio', T.r16.s1, { from: { y: 0.125 }, to: { y: 0.15, z: 1.05 }, hl: R.inicioCard }),
        notif({ time: '9:00', label: T.r16.s2, title: N.overdueTitle, body: N.overdueBody }),
        quote(T.r16.q, null, 2.6),
        cta(),
      ],
    },
    {
      id: '17-tres-errores',
      scenes: [
        hook(T.r17.hook, T.r17.sub, 3),
        quote(`❌ ${T.r17.e1}`, null, 2.4),
        phone('2-inyeccion-mapa', `✅ ${T.r17.s1}`, { from: { y: 0.52 }, to: { y: 0.57, z: 1.08 }, hl: R.zona, dur: 3.8 }),
        quote(`❌ ${T.r17.e2}`, null, 2.4),
        phone('3-diario', `✅ ${T.r17.s2}`, { from: { y: 0.15 }, to: { y: 0.18, z: 1.06 }, hl: R.sintomas, dur: 3.8 }),
        quote(`❌ ${T.r17.e3}`, null, 2.4),
        phone('4-reportes', `✅ ${T.r17.s3}`, { from: { y: 0.56 }, to: { y: 0.62, z: 1.06 }, hl: R.pdf, dur: 3.8 }),
        cta(),
      ],
    },
    {
      id: '18-que-dia-te-inyectas',
      scenes: [
        hook(T.r18.hook, T.r18.sub, 2.6),
        list(T.r18.title, T.r18.items, { dark: true }),
        notif({ time: '20:00', label: T.r18.s1, title: N.eveTitle, body: N.eveBody }),
        cta(),
      ],
    },
    {
      id: '19-todas-las-semanas',
      scenes: [
        hook(T.r19.hook, T.r19.sub, 3),
        phone('4-reportes', T.r19.s1, { from: { y: 0.3 }, to: { y: 0.33, z: 1.06 }, hl: { ...R.adherencia, at: 1.2 }, dur: 4.4 }),
        phone('4-reportes', T.r19.s2, { cont: true, from: { y: 0.33, z: 1.06 }, to: { y: 0.58, z: 1.06 }, hl: { ...R.preguntas, at: 1.4 }, dur: 4.4 }),
        quote(T.r19.q, null, 2.6),
        cta(),
      ],
    },
  ];
}
