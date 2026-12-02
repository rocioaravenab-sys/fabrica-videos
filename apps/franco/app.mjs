// Franco y Orejita: un video al día con una pelea real del juego, grabada por un bot
// (apps/franco/grabar.mjs deja los clips en clips/). Rotan las 11 peleas con ganchos distintos.
export const brand = {
  name: 'Franco y Orejita',
  tagline: '¡Rescata a Orejita Chueca!',
  url: null,
  stores: ['appstore', 'googleplay'],
  legal: 'Juego de aventura pixel para toda la familia. Funciona sin internet.',
  shotRatio: 720 / 1200,
  fonts: ['700 40px "Pixelify Sans"'],
};

const INICIO = '2026-12-03';

const PELEAS = [
  { clip: 'cucarachas', hook: 'Unas *cucarachas gigantes* se llevaron a Orejita', label: '¡Al rescate!', note: 'Katana, patada y salto' },
  { clip: 'jefe-peluchon', hook: '¿Puedes vencer al *Peluchón*?', label: 'Jefe 1: Peluchón', note: 'Cuidado con su *Abrazo de Oso*: ¡cúbrete!' },
  { clip: 'cucaracha-y-rata', hook: 'Un juego hecho *para mi hijo*', sub: 'Franco es el héroe de su propia aventura.', label: 'El condominio', note: 'Y la rata no se queda atrás' },
  { clip: 'arana-y-rata', hook: 'Nivel 2: *arañas*', label: 'Arañas y ratas', note: 'Salta su *Picadura Venenosa*' },
  { clip: 'jefe-estiron', hook: '¿Quién es el *Estirón*?', label: 'Jefe 2: Estirón', note: 'Llama a tus amigos con el botón *Amigo*' },
  { clip: 'paltas', hook: '¿Paltas que *pelean*? 🥑', label: '¡Paltas gigantes!', note: 'Solo en Franco y Orejita' },
  { clip: 'aranas', hook: '3 katanas seguidas = *súper katana*', label: 'Combo de katanas', note: 'El truco que todos los niños descubren' },
  { clip: 'jefe-robotractor', hook: 'El jefe más difícil: *Robotractor*', label: 'Jefe 3: Robotractor', note: '¿Llegas hasta acá?' },
  { clip: 'palta-y-arana', hook: 'Pixel art, *sin anuncios* y sin internet', label: 'Para jugar en el auto', note: 'Ideal para viajes' },
  { clip: 'fichas', hook: 'Nivel 4: las *fichas* atacan', label: 'Fichas gigantes', note: 'Cada nivel, monstruos nuevos' },
  { clip: 'garra-y-ficha', hook: '¿Ya rescataste a *Orejita Chueca*?', label: '¡La Garra!', note: 'El final te espera' },
];

const CAPTIONS = {
  cucarachas: 'Unas cucarachas gigantes se llevaron a Orejita Chueca 🐰 ¿Ayudas a Franco a rescatarla? Juego de aventura pixel para toda la familia.',
  'jefe-peluchon': '¿Puedes vencer al Peluchón? 🧸 Ojo con su Abrazo de Oso: hay que cubrirse a tiempo.',
  'cucaracha-y-rata': 'Hice este juego para mi hijo Franco: él es el héroe que rescata a su conejo Orejita Chueca 💙',
  'arana-y-rata': 'Nivel 2: arañas y ratas 🕷️ Salta para esquivar la Picadura Venenosa.',
  'jefe-estiron': 'El Estirón no es fácil… pero Freyja, Eric y Vicenta te ayudan con el botón Amigo 🐱🚚',
  paltas: '¿Paltas gigantes que pelean? 🥑 Sí, en Franco y Orejita.',
  aranas: 'Truco: 3 katanas seguidas = súper katana ⚔️ ¿Lo sabías?',
  'jefe-robotractor': 'El jefe más difícil: Robotractor 🤖 ¿Llegaste hasta acá? Cuéntanos en los comentarios.',
  'palta-y-arana': 'Pixel art, sin anuncios y funciona sin internet: perfecto para el auto o el avión ✈️',
  fichas: 'Nivel 4: las fichas atacan 🎲 Cada nivel trae monstruos nuevos.',
  'garra-y-ficha': '¿Ya rescataste a Orejita Chueca? 🐰 El final te espera.',
};

const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);

export async function plan({ date, days }) {
  const jobs = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    const n = Math.round((D(day) - D(INICIO)) / 864e5);
    if (n < 0) continue;
    const p = PELEAS[n % PELEAS.length];
    jobs.push({
      date: day,
      id: p.clip,
      title: p.hook.replace(/\*/g, ''),
      caption: `${CAPTIONS[p.clip]}\n\nGratis en App Store y Google Play (link en la bio).\n\n#juegos #pixelart #juegosparaniños #indiegame #gamedev`,
      reel: {
        scenes: [
          { type: 'hook', text: p.hook, sub: p.sub, dur: 2.6 },
          { type: 'clip', src: `/apps/franco/clips/${p.clip}.webm`, label: p.label, note: p.note, from: 0.5, dur: 11 },
          { type: 'cta', dur: 3.4 },
        ],
      },
    });
  }
  return jobs;
}
