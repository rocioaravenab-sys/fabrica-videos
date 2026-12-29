// Prueba pedida por Rocio (2026-12-29): 3 videos más. Quedan FUERA del plan diario a propósito: MetalChile publica
// en automático y estos no deben salir sin que ella los vea. Se generan con: render.mjs metalchile --reel GRANDES_2027
const hook = (text, sub, dur = 2.8) => ({ type: 'hook', text, sub, dur });
const notif = (o) => ({ type: 'notif', dur: 4.2, ...o }); // en vez de capturas: las que hay muestran shows de 2026 que ya pasaron
const list = (title, items, o = {}) => ({ type: 'list', title, items, dur: 2 + items.length * 1.3, ...o });
const cta = (o = {}) => ({ type: 'cta', dur: 3.4, ...o });
const TAGS = '#metalchile #metal #conciertoschile #metalhead #heavymetal';

// Fechas y recintos comprobados en puntoticket.com el 2026-12-29. Volver a comprobarlos si se publica más adelante.
export const GRANDES_2027 = {
  id: 'grandes-2027',
  title: 'Los grandes shows de metal de 2027 en Chile',
  caption: [
    'El 2027 viene pesado 🤘 ¿A cuál vas? Etiqueta a tu partner de conciertos 👇',
    '',
    '📅 6 de marzo: Epica + Rhapsody, Santander Arena',
    '📅 15 de abril: Deep Purple, Santander Arena',
    '📅 23 de abril: Emperor, Teatro Caupolicán',
    '📅 28 de abril: KK’s Priest, Teatro Caupolicán',
    '📅 29 de abril: King Diamond + Amon Amarth, Santander Arena',
    '',
    'Toda la cartelera, con entradas y avisos, en la app MetalChile (link en la bio).',
    '',
    `#kingdiamond ${TAGS}`,
  ].join('\n'),
  scenes: [
    hook('El 2027 viene *pesado*', '¿A cuál vas? 🤘', 2.6),
    {
      type: 'agenda',
      title: 'Anótalos ya',
      items: [
        { dow: 'SÁB', day: 6, mon: 'MAR', title: 'Epica + Rhapsody', where: 'Santander Arena' },
        { dow: 'JUE', day: 15, mon: 'ABR', title: 'Deep Purple', where: 'Santander Arena' },
        { dow: 'VIE', day: 23, mon: 'ABR', title: 'Emperor', where: 'Teatro Caupolicán' },
        { dow: 'MIÉ', day: 28, mon: 'ABR', title: 'KK’s Priest', where: 'Teatro Caupolicán' },
        { dow: 'JUE', day: 29, mon: 'ABR', title: 'King Diamond + Amon Amarth', where: 'Santander Arena' },
      ],
      more: 'Y muchos más en la app',
      dur: 8.5,
    },
    notif({ time: '12:00', label: 'Guarda los tuyos y te avisamos *la víspera*', title: 'Mañana: Emperor 🤘', body: 'Teatro Caupolicán, 21:00. ¿Tienes tu entrada?' }),
    cta(),
  ],
};

export const TIPOS_DE_METALEROS = {
  id: 'tipos-de-metaleros',
  title: '5 metaleros que hay en todo show',
  caption: `5 metaleros que hay en todo show 🤘 ¿Cuál eres tú? Comenta el número y etiqueta al 3 👇\n\nEncuentra tu próximo show en la app MetalChile, gratis en App Store y Google Play (link en la bio).\n\n${TAGS} #mosh`,
  scenes: [
    hook('*5 metaleros* que hay en todo show', '¿Cuál eres tú?', 2.6),
    list('En todo show está…', ['El que llega *a la primera banda*', 'El que vive *en el mosh*', 'El que graba *todo el show*', 'El que ya se sabe *el setlist*', 'El que dice *“antes eran mejores”*'], { numbered: true, dur: 9 }),
    hook('Comenta *tu número* 👇', 'Y etiqueta al que siempre graba todo.', 2.8),
    notif({ time: '19:42', label: 'Y que no se te pase *el próximo*', title: 'Nuevo show en Santiago 🔥', body: 'King Diamond + Amon Amarth, jueves 29 de abril en el Santander Arena.' }),
    cta(),
  ],
};

export const ANTES_DEL_SHOW = {
  id: 'antes-del-show',
  title: 'Checklist antes de un show de metal',
  caption: `Checklist antes de salir al show ✅ Guárdalo para tu próximo concierto. ¿Qué le falta a la lista? 👇\n\nEn la app MetalChile guardas tu entrada y la tienes a mano incluso sin señal. Gratis en App Store y Google Play (link en la bio).\n\n${TAGS}`,
  scenes: [
    hook('Antes de salir al show, *revisa esto*', 'Guárdalo para tu próximo concierto.', 2.8),
    list('Checklist', ['Entrada *descargada*', '*Carnet* de identidad', 'Tapones para *los oídos*', 'Celular *cargado*', 'Cómo vas a *volver a casa*'], { dur: 8.4 }),
    notif({ time: '12:00', label: 'La app te avisa *el mismo día*', title: 'Hoy: Epica + Rhapsody 🤘', body: 'Santander Arena, 20:00.' }),
    hook('Tu entrada a mano, *incluso sin señal*', 'Guarda el PDF en MetalChile y muestra el QR en la puerta.', 3.6),
    cta({ tagline: 'Entérate primero. Guarda tus entradas.' }),
  ],
};
