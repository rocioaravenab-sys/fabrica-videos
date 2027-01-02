// LaMeno: rota 10 reels sobre la perimenopausia y las funciones de la app, uno por día.
// Reglas: nada de promesas de curar o aliviar; "asociación, no causalidad"; siempre derivar al médico.
export const brand = {
  name: 'LaMeno',
  tagline: 'Tu perimenopausia, día a día',
  url: null,
  stores: ['appstore'],
  legal: 'Registro personal. No sustituye la valoración de tu médico.',
  shotRatio: 2622 / 1206,
  shotExt: 'jpg',
  fonts: ['800 40px Inter', '400 40px Inter'],
};

const INICIO = '2026-12-03';

const R = {
  estado: { x: 0.03, y: 0.16, w: 0.94, h: 0.093 },
  ciclo: { x: 0.03, y: 0.26, w: 0.94, h: 0.106 },
  calma: { x: 0.03, y: 0.488, w: 0.94, h: 0.1 },
  insight: { x: 0.03, y: 0.641, w: 0.94, h: 0.231 },
  sangrado: { x: 0.02, y: 0.168, w: 0.96, h: 0.088 },
  sientes: { x: 0.02, y: 0.27, w: 0.96, h: 0.27 },
  hubo: { x: 0.02, y: 0.555, w: 0.96, h: 0.115 },
  guardar: { x: 0.03, y: 0.74, w: 0.94, h: 0.065 },
  periodo: { x: 0.03, y: 0.163, w: 0.94, h: 0.045 },
  tendencias: { x: 0.03, y: 0.215, w: 0.94, h: 0.39 },
  resumen: { x: 0.03, y: 0.655, w: 0.94, h: 0.22 },
  kupperman: { x: 0.03, y: 0.595, w: 0.94, h: 0.135 },
  pdf: { x: 0.03, y: 0.75, w: 0.94, h: 0.115 },
  circulo: { x: 0.29, y: 0.35, w: 0.42, h: 0.185 },
};
const hook = (text, sub, dur = 3) => ({ type: 'hook', text, sub, dur });
const quote = (text, sub, dur = 3.2) => ({ type: 'hook', light: true, text, sub, dur });
const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, light: true, dur: 4.4, ...o });
const list = (title, items, o = {}) => ({ type: 'list', title, items, light: true, dur: 2 + items.length * 1.5, ...o });
const cta = (o = {}) => ({ type: 'cta', dur: 3.6, ...o });

const REELS = [
  {
    id: '01-presentacion',
    title: 'Entiende tu perimenopausia, día a día',
    text: '¿Sofocos, mal sueño, ciclos que cambian? LaMeno te ayuda a registrar cómo te sientes, ver qué se repite y llegar a tu consulta con todo ordenado.',
    tags: '#perimenopausia #menopausia #saludfemenina #sofocos',
    scenes: [
      hook('¿*Perimenopausia*? Entiende qué te pasa, día a día'),
      phone('1-hoy', 'Tu día y tu ciclo, de un vistazo', { from: { y: 0.1 }, to: { y: 0.14, z: 1.04 }, hl: R.estado }),
      phone('2-registrar', 'Registras cómo te sientes en *30 segundos*', { from: { y: 0.12 }, to: { y: 0.2, z: 1.04 }, hl: R.sientes }),
      phone('3-mi-consulta', 'Y ves tu evolución *para tu médico*', { from: { y: 0.12 }, to: { y: 0.16, z: 1.04 }, hl: R.tendencias }),
      cta(),
    ],
  },
  {
    id: '02-desencadenantes',
    title: '¿El café te da sofocos?',
    text: '¿El café, el alcohol o el estrés te dan más sofocos? LaMeno cruza lo que registras y te muestra qué se repite. Es una asociación, no una causa: coméntalo con tu médico.',
    tags: '#sofocos #perimenopausia #menopausia #saludfemenina',
    scenes: [
      hook('¿El *café* te da sofocos?', 'Tus registros pueden darte una pista.'),
      phone('2-registrar', 'Cada día anotas qué hubo', { from: { y: 0.45 }, to: { y: 0.48, z: 1.05 }, hl: R.hubo }),
      phone('1-hoy', 'Y la app busca *qué se repite*', { from: { y: 0.55 }, to: { y: 0.58, z: 1.04 }, hl: { ...R.insight, at: 1.3 }, dur: 5 }),
      quote('Asociación, no causalidad. *Coméntalo con tu médico.*'),
      cta(),
    ],
  },
  {
    id: '03-registro-rapido',
    title: 'Tu registro en 30 segundos',
    text: 'Sangrado, sofocos, sueño, niebla mental y ánimo: lo registras en menos de 30 segundos y puedes editarlo durante todo el día.',
    tags: '#perimenopausia #menopausia #sofocos #insomnio',
    scenes: [
      hook('Tu registro del día en *30 segundos*'),
      phone('2-registrar', 'Sangrado: de nada a abundante', { tag: '1', from: { y: 0.12 }, to: { y: 0.14, z: 1.05 }, hl: R.sangrado }),
      phone('2-registrar', 'Sofocos, sueño, niebla mental y ánimo', { tag: '2', cont: true, from: { y: 0.14, z: 1.05 }, to: { y: 0.22, z: 1.05 }, hl: { ...R.sientes, at: 1 } }),
      phone('2-registrar', 'Y lo que hubo ese día', { tag: '3', cont: true, from: { y: 0.22, z: 1.05 }, to: { y: 0.44, z: 1.05 }, hl: { ...R.hubo, at: 1 } }),
      cta(),
    ],
  },
  {
    id: '04-antes-de-la-consulta',
    title: 'Llega a tu consulta con datos',
    text: '"¿Cuántos sofocos tienes?" "¿Cómo duermes?" Llega a tu control con las respuestas: LaMeno arma un reporte de una página de tus últimos 30 días.',
    tags: '#menopausia #perimenopausia #saludfemenina #ginecologia',
    scenes: [
      hook('Lo que tu médico te va a *preguntar*', null, 2.8),
      list('Ten a mano:', ['Cuántos días tuviste sofocos', 'Cómo estás durmiendo', 'Cuándo fue tu último sangrado', 'Si algo empeoró o mejoró']),
      phone('4-resumen-kupperman', 'LaMeno lo junta en *un PDF*', { from: { y: 0.6 }, to: { y: 0.64, z: 1.05 }, hl: R.pdf }),
      cta(),
    ],
  },
  {
    id: '05-boton-de-calma',
    title: 'Botón de Calma: respira conmigo',
    text: '¿Sofoco o ansiedad ahora mismo? Prueba la respiración 4-7-8: inhala 4 segundos, mantén 7 y exhala 8. En LaMeno la tienes guiada, en un minuto.',
    tags: '#respiracion #ansiedad #sofocos #perimenopausia',
    scenes: [
      hook('¿Sofoco o ansiedad *ahora mismo*?', 'Respira conmigo un minuto.'),
      list('Respiración 4·7·8', ['Inhala *4 segundos*', 'Mantén *7 segundos*', 'Exhala *8 segundos*', 'Repite 4 veces'], { numbered: true, dark: true, light: false }),
      phone('5-calma', 'Guiada, en el *Botón de Calma*', { from: { y: 0.2 }, to: { y: 0.24, z: 1.06 }, hl: { ...R.circulo, at: 1.2 } }),
      cta(),
    ],
  },
  {
    id: '06-ciclos-irregulares',
    title: '¿Ciclos cada vez más irregulares?',
    text: 'En la perimenopausia es normal que los ciclos varíen entre 20 y más de 90 días. Registrar tu sangrado te ayuda a ver tu patrón y comentarlo con tu médico.',
    tags: '#perimenopausia #ciclomenstrual #menopausia #saludfemenina',
    scenes: [
      hook('¿Tus ciclos ya *no son como antes*?'),
      quote('En la perimenopausia pueden variar entre *20 y más de 90 días*.', null, 3.6),
      phone('1-hoy', 'LaMeno lleva la cuenta por ti', { from: { y: 0.1 }, to: { y: 0.16, z: 1.04 }, hl: R.ciclo }),
      quote('Si algo te preocupa, *consúltalo con tu médico*.', null, 3),
      cta(),
    ],
  },
  {
    id: '07-sintomas-menos-conocidos',
    title: 'Síntomas de la perimenopausia que no son sofocos',
    text: 'No todo son sofocos. Niebla mental, insomnio, cambios de ánimo o sequedad también pueden ser parte de la perimenopausia. Anótalos para verlos en el tiempo y conversarlos en tu consulta.',
    tags: '#perimenopausia #nieblamental #insomnio #menopausia',
    scenes: [
      hook('No todo son *sofocos*', null, 2.6),
      list('También pueden aparecer:', ['Niebla mental', 'Insomnio o sueño liviano', 'Cambios de ánimo', 'Sequedad']),
      phone('2-registrar', 'Anótalos y míralos *en el tiempo*', { from: { y: 0.2 }, to: { y: 0.23, z: 1.05 }, hl: R.sientes }),
      cta(),
    ],
  },
  {
    id: '08-indice-kupperman',
    title: '¿Conoces el índice de Kupperman?',
    text: 'El índice de Kupperman es una escala que se usa para describir síntomas de la menopausia. LaMeno lo calcula con tu registro diario y lo incluye en tu PDF, para que lo revise tu médico.',
    tags: '#menopausia #perimenopausia #saludfemenina #ginecologia',
    scenes: [
      hook('¿Conoces el índice de *Kupperman*?'),
      quote('Es una escala que se usa para describir *síntomas de la menopausia*.', null, 3.6),
      phone('4-resumen-kupperman', 'LaMeno lo calcula con *tu registro*', { from: { y: 0.5 }, to: { y: 0.54, z: 1.05 }, hl: R.kupperman }),
      phone('4-resumen-kupperman', 'Y lo detalla en tu PDF', { cont: true, from: { y: 0.54, z: 1.05 }, to: { y: 0.6, z: 1.05 }, hl: { ...R.pdf, at: 1 } }),
      cta(),
    ],
  },
  {
    id: '09-tendencias',
    title: '¿Estás mejor que hace un mes?',
    text: '¿Estás mejor o peor que hace un mes? Con LaMeno ves la tendencia de cada síntoma en 30, 60 o 90 días.',
    tags: '#perimenopausia #menopausia #sofocos #saludfemenina',
    scenes: [
      hook('¿Estás *mejor o peor* que hace un mes?'),
      phone('3-mi-consulta', 'Mira cada síntoma semana a semana', { from: { y: 0.12 }, to: { y: 0.16, z: 1.04 }, hl: R.tendencias, dur: 4.8 }),
      phone('3-mi-consulta', 'Y si *mejora* o sigue igual', { cont: true, from: { y: 0.16, z: 1.04 }, to: { y: 0.5, z: 1.04 }, hl: { ...R.resumen, at: 1.4 }, dur: 4.6 }),
      cta(),
    ],
  },
  {
    id: '10-reporte-privado',
    title: 'Tu reporte, solo para ti y tu médico',
    text: 'El reporte de LaMeno es de una página, con tus últimos 30 días. No se guarda copia en el servidor: lo compartes tú, con quien quieras.',
    tags: '#privacidad #menopausia #perimenopausia #saludfemenina',
    scenes: [
      hook('Tu reporte es *tuyo*'),
      phone('4-resumen-kupperman', 'Una página con tus últimos 30 días', { from: { y: 0.4 }, to: { y: 0.5, z: 1.04 } }),
      quote('No se guarda copia en el servidor. *Lo compartes tú.*', null, 3.4),
      cta(),
    ],
  },
];

// Reels nuevos (2026-12-16): tras revisar las interacciones (casi cero alcance), ganchos más cercanos,
// formatos que invitan a comentar o guardar (mitos, POV, checklist) y videos más cortos.
// Desde NUEVOS_DESDE la rotación parte por estos y sigue con los anteriores.
const NUEVOS_DESDE = '2026-12-17';
const NUEVOS = [
  {
    id: '11-mitos',
    title: '3 mitos de la perimenopausia',
    text: '3 mitos de la perimenopausia que conviene soltar. ¿Cuál creías tú? Cuéntanos en los comentarios 👇 Si algo de esto te pasa, anótalo y conversalo con tu médico.',
    tags: '#perimenopausia #menopausia #mitos #saludfemenina',
    scenes: [
      hook('*3 mitos* de la perimenopausia', '¿Cuál creías tú?', 2.6),
      list('Mito: "Si aún menstrúo, no puede ser"', ['Puede empezar *mientras sigues menstruando*', 'Lo típico es que los ciclos *empiecen a cambiar*'], { dur: 4.6 }),
      list('Mito: "Es solo sofocos"', ['También *sueño, ánimo*, niebla mental…', 'Cada mujer la vive *distinto*'], { dur: 4.6 }),
      list('Mito: "Empieza a los 50"', ['Suele empezar *en los 40*', 'Y puede durar *varios años*'], { dur: 4.6 }),
      phone('2-registrar', 'Anota lo tuyo y *coméntalo con tu médico*', { from: { y: 0.2 }, to: { y: 0.23, z: 1.05 }, hl: R.sientes, dur: 3.8 }),
      cta(),
    ],
  },
  {
    id: '12-despertar-3am',
    title: '¿Te despiertas a las 3 de la mañana?',
    text: '¿Te despiertas de madrugada y no vuelves a dormir? El sueño liviano o cortado es frecuente en la perimenopausia. Anota cómo dormiste cada día y mira si se repite con los sofocos nocturnos. Coméntalo con tu médico.',
    tags: '#insomnio #perimenopausia #sofocos #menopausia',
    scenes: [
      hook('¿Te despiertas a las *3 AM* y ya no duermes?', null, 2.8),
      quote('El sueño cortado es *frecuente* en la perimenopausia.', null, 3),
      phone('2-registrar', 'Anota cómo dormiste, *en segundos*', { from: { y: 0.2 }, to: { y: 0.23, z: 1.05 }, hl: R.sientes }),
      phone('3-mi-consulta', 'Y mira si se repite *semana a semana*', { from: { y: 0.12 }, to: { y: 0.16, z: 1.04 }, hl: R.tendencias }),
      quote('Si te pasa seguido, *coméntalo con tu médico*.', null, 2.8),
      cta(),
    ],
  },
  {
    id: '13-pov-consulta',
    title: 'POV: tu médico te pregunta cuántos sofocos tuviste',
    text: 'POV: tu médico te pregunta cuántos sofocos tuviste este mes y tú: "¿harto?" 😅 Con LaMeno llegas con un PDF de tus últimos 30 días. ¿Te ha pasado? 👇',
    tags: '#menopausia #perimenopausia #ginecologia #saludfemenina',
    scenes: [
      hook('POV: tu médico te pregunta *cuántos sofocos* tuviste este mes', null, 3),
      quote('Tú: "Eeeh… ¿*harto*?" 😅', null, 2.4),
      phone('4-resumen-kupperman', 'Con LaMeno llegas con *tu PDF*', { from: { y: 0.6 }, to: { y: 0.64, z: 1.05 }, hl: R.pdf, dur: 4 }),
      phone('3-mi-consulta', 'Tus últimos 30 días, *de un vistazo*', { from: { y: 0.12 }, to: { y: 0.16, z: 1.04 }, hl: R.tendencias, dur: 3.8 }),
      cta(),
    ],
  },
  {
    id: '14-senales-despues-de-los-40',
    title: 'Señales comunes de la perimenopausia después de los 40',
    text: 'Señales comunes de la perimenopausia después de los 40. ¿Con cuál te identificas? Comenta el número 👇 Guarda este video y, si te pasa, conversalo con tu médico.',
    tags: '#perimenopausia #menopausia #sofocos #saludfemenina',
    scenes: [
      hook('¿Más de 40? *5 señales* comunes de la perimenopausia', 'Comenta con cuál te identificas.', 3),
      list('Señales comunes', ['Ciclos que *cambian*', 'Sofocos o *sudor nocturno*', 'Sueño *cortado*', 'Cambios de *ánimo*', 'Niebla *mental*'], { numbered: true }),
      quote('Si te identificas, anótalo y *conversalo con tu médico*.', null, 3),
      phone('1-hoy', 'LaMeno te ayuda a *ver qué se repite*', { from: { y: 0.55 }, to: { y: 0.58, z: 1.04 }, hl: R.insight, dur: 4 }),
      cta(),
    ],
  },
];

// Tres publicaciones al día (Rocio, 2026-12-15). El turno 1 sigue la rotación original; los turnos 2 y 3
// toman los reels que están a un tercio y dos tercios de la lista, así ningún día se repite un video.
export const TURNOS = 3;

const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);

export async function plan({ date, days }) {
  const jobs = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    let n = Math.round((D(day) - D(INICIO)) / 864e5);
    if (n < 0) continue;
    let lista = REELS;
    if (day >= NUEVOS_DESDE) {
      lista = [...NUEVOS, ...REELS];
      n = Math.round((D(day) - D(NUEVOS_DESDE)) / 864e5);
    }
    for (let slot = 1; slot <= TURNOS; slot++) {
      const r = lista[(n + Math.round(((slot - 1) * lista.length) / TURNOS)) % lista.length];
      jobs.push({
        date: day,
        slot,
        id: r.id,
        title: r.title,
        caption: `${r.text}\n\nDescarga LaMeno (link en la bio). Registro personal: no sustituye la valoración de tu médico.\n\n${r.tags}`,
        reel: { scenes: r.scenes },
      });
    }
  }
  return jobs;
}

// Video especial (Rocio, 2026-12-07): qué es LaMeno y cómo se usa. Publicar con input reel=PRESENTACION.
export const PRESENTACION = {
  id: 'que-es-lameno',
  title: 'Qué es LaMeno y cómo se usa',
  caption: [
    'Qué es LaMeno y cómo se usa 💜',
    '',
    'LaMeno es una app para acompañarte en la perimenopausia y la menopausia:',
    '📅 Ves tu día y tu ciclo de un vistazo',
    '📝 Registras cómo te sientes en 30 segundos',
    '🔎 Te muestra qué se repite (asociación, no causa)',
    '🌬️ Botón de Calma: respiración guiada para un sofoco o un momento de ansiedad',
    '📄 Llegas a tu consulta con un resumen en PDF',
    '🔒 No se guarda copia en el servidor: lo compartes tú',
    '',
    'Descarga LaMeno (link en la bio). Registro personal: no sustituye la valoración de tu médico.',
    '',
    '#perimenopausia #menopausia #saludfemenina #sofocos',
  ].join('\n'),
  scenes: [
    hook('¿Qué es *LaMeno*?', 'Tu perimenopausia, día a día.', 3.2),
    quote('Una app para *entender* lo que te pasa y llegar a tu médico con todo ordenado.', null, 3.6),
    phone('1-hoy', '*1.* Abre la app: tu día y tu ciclo', { from: { y: 0.1 }, to: { y: 0.14, z: 1.04 }, hl: R.estado }),
    phone('2-registrar', '*2.* Registra cómo te sientes', { from: { y: 0.12 }, to: { y: 0.2, z: 1.04 }, hl: R.sientes }),
    phone('2-registrar', 'Y qué hubo ese día', { cont: true, from: { y: 0.2, z: 1.04 }, to: { y: 0.48, z: 1.05 }, hl: { ...R.hubo, at: 1 } }),
    phone('1-hoy', '*3.* LaMeno te muestra *qué se repite*', { from: { y: 0.55 }, to: { y: 0.58, z: 1.04 }, hl: { ...R.insight, at: 1.2 }, dur: 4.8 }),
    phone('5-calma', '*4.* ¿Un sofoco? Usa el *Botón de Calma*', { from: { y: 0.2 }, to: { y: 0.24, z: 1.06 }, hl: { ...R.circulo, at: 1.2 } }),
    phone('3-mi-consulta', '*5.* Mira tu evolución', { from: { y: 0.12 }, to: { y: 0.16, z: 1.04 }, hl: R.tendencias }),
    phone('4-resumen-kupperman', 'Y llévala a tu consulta *en un PDF*', { from: { y: 0.6 }, to: { y: 0.64, z: 1.05 }, hl: R.pdf }),
    quote('No se guarda copia en el servidor. *Lo compartes tú.*', null, 3.2),
    cta(),
  ],
};
