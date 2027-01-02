// Héroe Pixel Art Game (miheroepixel.cl): videojuego pixel art personalizado donde el niño o la niña es el héroe.
// Un video al día, rotando 9 ideas con clips reales del juego de ejemplo y del armador del héroe
// (apps/miheroepixel/grabar.mjs deja los clips en clips/).
// Reglas: nunca mostrar niños reales ni fotos; solo el ejemplo "Tomás". Precio y plazos según la página.
export const brand = {
  name: 'Héroe Pixel',
  tagline: 'Tu hijo es el *héroe* de su propio videojuego',
  url: 'miheroepixel.cl',
  stores: [],
  legal: 'Hecho en Chile · Para celular y tablet · Español e inglés',
  shotRatio: 720 / 1200,
  fonts: ['700 40px "Pixelify Sans"'],
  // Música original estilo 16 bits (tools/chiptune.py). Cada video elige la suya con `music`.
  music: ['music/chip-aventura.m4a', 'music/chip-jefe.m4a', 'music/chip-navidad.m4a'],
};

const INICIO = '2026-12-03';
const CIERRE = '2026-12-15'; // último día para pedir para Navidad (ver la página)
const PRECIO = '$14.990';

const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);

const MUSIC = { aventura: 'music/chip-aventura.m4a', jefe: 'music/chip-jefe.m4a', navidad: 'music/chip-navidad.m4a' };
const phoneClip = (name, label, from, dur) => ({ type: 'clip', tall: true, src: `/apps/miheroepixel/clips/${name}.webm`, label, from, dur });
const clip = (name, label, note, o = {}) => ({ type: 'clip', src: `/apps/miheroepixel/clips/${name}.webm`, label, note, from: 0.5, dur: 6, ...o });
const hook = (text, sub, dur = 2.8) => ({ type: 'hook', text, sub, dur, first: true });
const list = (title, items, o = {}) => ({ type: 'list', title, items, dur: 2 + items.length * 1.4, ...o });

const REELS = [
  {
    id: 'presentacion',
    music: 'jefe',
    title: 'Tu hijo, el héroe de su propio videojuego',
    text: 'Un videojuego pixel art donde tu hijo o hija es el héroe 🎮 Lo armas con su pelo, piel y polera favorita, y rescata a su peluche o mascota con la ayuda de sus hermanos, amigos y mascotas.',
    scenes: [
      hook('Tu hijo es el *héroe* de su propio videojuego'),
      clip('armador', 'Lo armas *igualito* a tu hijo', 'Pelo, piel, polera y lentes', { from: 0, dur: 4.5 }),
      clip('jefe-peluchon', 'Pelea para rescatar a su *peluche o mascota*', '3 niveles, jefes y un jefe final', { from: 4, dur: 6 }),
    ],
  },
  {
    id: 'asi-se-pide',
    music: 'aventura',
    title: 'Así se arma tu pedido desde el celular',
    text: 'Así se arma tu pedido desde el celular 📱 Eliges cómo es tu héroe, a quién rescata, sus ayudantes, los 3 lugares y escribes tu dedicatoria. Unos 10 minutos, y ves gratis la vista previa del nivel 1.',
    scenes: [
      hook('Así se arma tu pedido *desde el celular* 📱'),
      phoneClip('pagina', 'Entra a *miheroepixel.cl*', 0, 7.2),
      phoneClip('pagina', 'Armas al héroe: *pelo, piel y polera*', 8.4, 6),
      phoneClip('pagina', 'Ayudantes, lugares y *tu dedicatoria*', 14.6, 5),
    ],
  },
  {
    id: 'regalo-navidad',
    music: 'navidad',
    title: 'El regalo de Navidad que nadie más tiene',
    text: 'Este año regala algo que nadie más tiene 🎁 Un juego donde tu hijo rescata a su peluche favorito. Lo recibes con un link privado y una tarjeta con QR para poner bajo el árbol.',
    scenes: [
      hook('El regalo de Navidad que *nadie más* tiene', 'Un videojuego hecho solo para tu hijo.'),
      clip('secuestro', 'Unos monstruos se llevan *a su peluche*…', null, { from: 0.3, dur: 5 }),
      clip('jefe-estiron', '…y sus hermanos y mascotas *lo ayudan*', 'Cada ayudante con su golpe especial', { from: 3, dur: 6 }),
    ],
  },
  {
    id: 'sube-una-foto',
    music: 'aventura',
    title: 'Toma los colores de una foto',
    text: '¿Quieres que quede igualito? 📷 Abre una foto y toca el pelo, la piel y la polera: el héroe toma esos colores. La foto se abre solo en tu teléfono, nunca se envía ni se guarda. (En el video usamos un dibujo de ejemplo.)',
    scenes: [
      hook('¿Cómo queda *igualito* a tu hijo? 📷'),
      phoneClip('foto', 'Abres una foto *en tu teléfono*', 1.2, 4),
      phoneClip('foto', 'Tocas el pelo, la piel y *la polera*', 5.2, 5.2),
      phoneClip('foto', '¡Y el héroe toma *sus colores*!', 10.4, 2.7),
      clip('antes-despues', 'De la foto a *su héroe pixel*', 'Ejemplo con un dibujo', { from: 0, dur: 4.5 }),
      { type: 'hook', light: false, text: 'La foto *nunca se envía*: se queda en tu teléfono.', dur: 2.8 },
    ],
  },
  {
    id: 'como-funciona',
    music: 'aventura',
    title: 'Cómo funciona',
    text: 'Así de fácil: 1) nos cuentas de tu familia (unos 10 minutos), 2) lo dibujamos en pixel art y te mostramos los personajes para que los apruebes, 3) recibes un link privado y una tarjeta con QR.',
    scenes: [
      hook('¿Cómo se hace un juego *con tu hijo* adentro?', null, 2.6),
      list('Así de fácil', ['Nos cuentas de tu familia: *10 minutos*', 'Lo dibujamos en pixel art y *tú apruebas*', 'Recibes un *link* y una tarjeta con QR'], { numbered: true }),
      clip('armador', 'Arma a tu héroe *gratis* en la página', null, { from: 0, dur: 4.5 }),
    ],
  },
  {
    id: 'ayudantes',
    music: 'jefe',
    title: 'Hermanos, primos y mascotas también juegan',
    text: 'Hasta 4 ayudantes: hermanos, primos, amigos o la mascota de la casa 🐶🐱 Cada uno tiene su golpe especial, como el Rayo Arcoíris o el Ladrido que asusta.',
    scenes: [
      hook('Sus hermanos, primos y *el perro* también juegan 🐶'),
      clip('garra-y-ficha', 'Hasta *4 ayudantes*', 'Rayo Arcoíris, Salto Turbo, Mordisco valiente…', { from: 2, dur: 6.5 }),
    ],
  },
  {
    id: 'jefe-final',
    music: 'jefe',
    title: 'El jefe final lleva el nombre que tú elijas',
    text: 'El jefe final lleva el nombre que tú quieras 👾 ¿El tío que siempre gana en la pichanga? ¿La tía que esconde los dulces? Tú eliges.',
    scenes: [
      hook('Y el jefe final… ¿con el nombre *del tío*? 👾'),
      clip('jefe-final', 'Tú le pones *el nombre* al monstruo', 'Y también eliges su color', { from: 1, dur: 7 }),
    ],
  },
  {
    id: 'dedicatoria',
    music: 'navidad',
    title: 'Tu dedicatoria al comenzar el juego',
    text: 'Al comenzar el juego aparece tu dedicatoria ❤️ "Para Tomás, nuestro héroe valiente. ¡Feliz Navidad!" Un regalo que se juega y se guarda.',
    scenes: [
      hook('“Para Tomás, nuestro *héroe valiente*. ¡Feliz Navidad!”', 'Tu dedicatoria aparece al empezar el juego.', 3.4),
      clip('jefe-conejo', 'Y después… *¡a la aventura!*', '3 lugares que tú eliges: casa, plaza, campo o mall', { from: 1, dur: 6.5 }),
    ],
  },
  {
    id: 'privacidad',
    music: 'aventura',
    title: '¿Y las fotos de mi hijo?',
    text: 'Tus fotos nunca salen de tu teléfono 🔒 El personaje se arma eligiendo rasgos, como en un videojuego. Solo usamos el nombre de pila. El juego no tiene anuncios, chat ni compras.',
    scenes: [
      hook('¿Y las *fotos* de mi hijo? 🔒'),
      list('Tranquilidad', ['Las fotos *nunca salen* de tu teléfono', 'Solo el *nombre de pila*', 'Sin anuncios, chat *ni compras*']),
      clip('armador', 'Se arma eligiendo rasgos, *como en un juego*', null, { from: 0, dur: 4.5 }),
    ],
  },
  {
    id: 'que-incluye',
    music: 'navidad',
    title: 'Qué incluye tu juego',
    text: `Todo lo que trae tu juego 🎮 3 niveles, enemigos y jefes, ayudantes con golpe especial, tu dedicatoria, música 8-bit y 13 trofeos. Fácil para niños de 5 a 10 años. Precio de lanzamiento ${PRECIO}: pagas la mitad al pedir y la otra mitad cuando esté listo.`,
    scenes: [
      hook(`*${PRECIO}* y pagas la mitad al pedir`, 'Precio de lanzamiento.'),
      list('Tu juego trae', ['*3 niveles* y un jefe final', 'Ayudantes con *golpe especial*', 'Tu *dedicatoria* al empezar', 'Música 8-bit y *13 trofeos*']),
      clip('cucarachas', 'Fácil para niños de *5 a 10 años*', null, { from: 1, dur: 5 }),
    ],
  },
  {
    id: 'juega-el-ejemplo',
    music: 'aventura',
    title: 'Juega gratis el ejemplo',
    text: 'Antes de pedir, juega gratis el ejemplo: "Tomás y el Rescate de Conejo Pompón" 🐰 Se juega en el celular o la tablet, en español e inglés.',
    scenes: [
      hook('Pruébalo *gratis* antes de pedir'),
      clip('aranas', 'Juega el ejemplo en *miheroepixel.cl*', 'En el celular o la tablet', { from: 1, dur: 6.5 }),
    ],
  },
];

// Reels nuevos (2026-12-16) para después del cierre de pedidos de Navidad: sin prometer entrega para Navidad,
// con ganchos de identificación para papás y preguntas para comentar. Desde el día siguiente al cierre,
// la rotación parte por estos y sigue con los anteriores, menos los que hablan de Navidad (SOLO_NAVIDAD).
const NUEVOS = [
  {
    id: 'cumpleanos',
    music: 'aventura',
    title: 'Para su cumpleaños: su propio videojuego',
    text: '¿Se viene un cumpleaños? 🎂 Regálale un videojuego donde él o ella es el héroe y rescata a su peluche o mascota. Lo armas en 10 minutos desde el celular.',
    scenes: [
      hook('¿Cumpleaños? Regálale *su propio videojuego* 🎂'),
      clip('armador', 'Lo armas *igualito* a tu hijo', 'Pelo, piel, polera y lentes', { from: 0, dur: 4.5 }),
      clip('jefe-peluchon', 'Y rescata a *su peluche*', '3 niveles y un jefe final', { from: 4, dur: 5.5 }),
    ],
  },
  {
    id: 'rescata-su-mascota',
    music: 'jefe',
    title: '¿Y si el que hay que rescatar es su perro?',
    text: '¿Y si el que hay que rescatar es el perro de la casa? 🐶 Eliges a quién rescata: su conejo u osito de peluche, su perro o su gato. ¿A quién rescataría tu hijo? Cuéntanos 👇',
    scenes: [
      hook('¿Y si el que hay que rescatar es *su perro*? 🐶'),
      clip('secuestro', 'Unos monstruos se lo llevan…', null, { from: 0.3, dur: 4.5 }),
      clip('jefe-estiron', '…y tu hijo va *al rescate*', 'Peluche, perro o gato: tú eliges', { from: 3, dur: 5.5 }),
    ],
  },
  {
    id: 'imagina-su-cara',
    music: 'aventura',
    title: 'Imagina su cara cuando se vea en un videojuego',
    text: 'Imagina su cara cuando se vea dentro de un videojuego 🤩 Con su pelo, su polera favorita y hasta sus lentes. Arma a tu héroe gratis y mira la vista previa del nivel 1.',
    scenes: [
      hook('Imagina su cara cuando se vea *dentro de un videojuego* 🤩', null, 3),
      clip('antes-despues', 'De un dibujo a *su héroe pixel*', 'Ejemplo con un dibujo', { from: 0, dur: 4.5 }),
      clip('aranas', 'Y a jugar *en el celular o la tablet*', null, { from: 1, dur: 5 }),
    ],
  },
  {
    id: 'sin-anuncios',
    music: 'aventura',
    title: 'Un juego sin anuncios, sin chat y sin compras',
    text: 'Un juego para tu hijo sin anuncios, sin chat y sin compras dentro 🙌 No recolecta nada mientras se juega y las fotos nunca salen de tu teléfono. ¿Qué es lo que más te importa en un juego para niños? 👇',
    scenes: [
      hook('Un juego *sin anuncios, sin chat y sin compras* 🙌'),
      list('Tranquilidad para ti', ['*Sin anuncios* ni compras dentro', '*Sin chat* con desconocidos', 'No recolecta nada *mientras se juega*']),
      clip('cucarachas', 'Hecho para niños de *5 a 10 años*', null, { from: 1, dur: 5 }),
    ],
  },
];
const SOLO_NAVIDAD = ['regalo-navidad', 'dedicatoria'];

const TAGS = '#regalopersonalizado #regalodenavidad #pixelart #videojuego #regalosparaniños #navidad2026 #chile';
const TAGS_DESPUES = '#regalopersonalizado #regalodecumpleaños #pixelart #videojuego #regalosparaniños #chile';

function urgency(day) {
  const left = Math.round((D(CIERRE) - D(day)) / 864e5);
  if (left < 0) return null;
  if (left === 0) return { pill: `*${PRECIO}* · ¡hoy es el último día!`, line: '⏰ Hoy es el último día para pedirlo para Navidad.' };
  if (left === 1) return { pill: `*${PRECIO}* · queda 1 día para pedir`, line: '⏰ Queda 1 día para pedirlo para Navidad (hasta el 15 de diciembre).' };
  return { pill: `*${PRECIO}* · pide hasta el 15 de diciembre`, line: `⏰ Para Navidad se pide hasta el 15 de diciembre (quedan ${left} días).` };
}

export async function plan({ date, days }) {
  const jobs = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    let n = Math.round((D(day) - D(INICIO)) / 864e5);
    if (n < 0) continue;
    const despues = day > CIERRE;
    let lista = REELS;
    if (despues) {
      lista = [...NUEVOS, ...REELS.filter((r) => !SOLO_NAVIDAD.includes(r.id))];
      n = Math.round((D(day) - D(CIERRE)) / 864e5) - 1;
    }
    const r = lista[n % lista.length];
    const u = urgency(day);
    jobs.push({
      date: day,
      id: r.id,
      title: r.title,
      music: MUSIC[r.music],
      caption: `${r.text}\n\n💰 Precio de lanzamiento ${PRECIO}: pagas la mitad al pedir y el resto cuando esté listo.\n${u ? `${u.line}\n` : ''}👉 Arma a tu héroe gratis en miheroepixel.cl (link en la bio)\n\n${despues ? TAGS_DESPUES : TAGS}`,
      reel: { scenes: [...r.scenes, { type: 'cta', dur: 3.6, pill: u?.pill || `Precio de lanzamiento *${PRECIO}*` }] },
    });
  }
  return jobs;
}
