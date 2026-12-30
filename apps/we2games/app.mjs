// We2Games (@we2gamescl, we2games.itch.io): estudio de juegos cortos hechos en Chile, gratis y en el navegador.
// Un video al día, rotando 9 ideas con partidas reales de Tiraunalechuga (grabar.mjs las deja en clips/).
// Durante la semana de INICIO_MORRO van en cambio los 14 reels de La toma del Morro, dos por día (ver morro.mjs).
// Reglas: la empresa y los personajes son ficticios (decirlo siempre en el texto; nunca nombrar ni insinuar empresas o
// personas reales) y el río del juego se llama Mapochungun. Al sumar otro juego, sus reels van a REELS con su `game`.
import { DIAS_MORRO, INICIO_MORRO, REELS_MORRO } from './morro.mjs';

export const brand = {
  name: 'We2Games',
  tagline: 'Tiraunalechuga: defiende el río a lechugazos',
  url: 'we2games.itch.io',
  stores: [],
  legal: 'Empresa y personajes ficticios',
  fonts: ['400 40px "Jersey 10"'],
  extraScenes: true,
  // Cueca de 16 bits original (tools/chiptune.py, "lechugazo").
  music: ['music/chip-lechugazo.m4a'],
};

const INICIO = '2026-12-30';
const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);

const src = (name) => `/apps/we2games/clips/${name}.webm`;
const grito = (clip, text, sub, o = {}) => ({ type: 'grito', src: src(clip), text, sub, from: 1, dur: 2.6, ...o });
// label null: solo el juego (las pantallas finales ya traen su propio título).
const juego = (clip, label, from, dur, o = {}) => ({ type: 'juego', src: src(clip), label, from, dur, ...o });

const REELS = [
  {
    id: 'presentacion',
    title: 'Defiende el río a lechugazos',
    text: 'Unos ejecutivos quieren vaciar sus baldes verdes al río. Un viejito campesino tiene un cajón de lechugas. Ya sabes qué hacer 🥬',
    scenes: [
      grito('baldes', 'Defiende el río *a lechugazos*', 'Un juego chileno, corto y gratis'),
      juego('baldes', 'Ellos vienen a *vaciar sus baldes*', 1.6, 3.4),
      juego('manana', 'Tú tienes *un cajón de lechugas*', 0.5, 5),
    ],
  },
  {
    id: 'como-se-juega',
    title: 'Se juega con un dedo',
    text: 'Se juega con un dedo: tocas al ejecutivo y le llega el lechugazo 🥬 Si alcanza a vaciar el balde, el río se contamina.',
    scenes: [
      grito('manana', 'Se juega *con un dedo*', 'En el celular o en el computador'),
      juego('portada', '*Nada* que instalar', 0.5, 2.8, { top: 385 }),
      juego('manana', 'Tocas al ejecutivo y… *¡lechugazo!*', 2, 4.2),
      juego('baldes', 'Si vacía el balde, *sube la contaminación*', 2, 3.6),
    ],
  },
  {
    id: 'la-fauna',
    title: 'Los cuatro que dependen de ti',
    text: 'Bagrecito, coipo, garza cuca y lagartija esbelta: los cuatro vecinos del río que dependen de tu puntería. ¿A cuál salvarías primero? 👇',
    scenes: [
      grito('racha', 'Ellos *dependen de ti*', '¿A cuál salvarías primero?'),
      {
        type: 'fichas',
        title: 'Los vecinos del río',
        dur: 6.5,
        items: [
          { img: 'bagrecito', name: 'Bagrecito', text: 'El primero en caer si el río se ensucia' },
          { img: 'coipo', name: 'Coipo', text: 'Nada tranquilo entre las piedras' },
          { img: 'garza', name: 'Garza cuca', text: 'Vigila desde la orilla' },
          { img: 'lagartija', name: 'Lagartija esbelta', text: 'La última en rendirse' },
        ],
      },
      juego('final', null, 3.4, 3.4),
    ],
  },
  {
    id: 'si-no-haces-nada',
    title: 'Qué pasa si no tiras ninguna lechuga',
    text: 'Hicimos la prueba: ¿qué pasa si no tiras ni una sola lechuga? 😰 Spoiler: no termina bien para el bagrecito.',
    scenes: [
      grito('contaminado', '¿Y si *no tiras* ninguna lechuga?', null, { from: 6 }),
      juego('contaminado', 'Partida real, *al doble de velocidad*', 0.3, 9.6, { size: 72 }),
      juego('contaminado', null, 11, 2.8),
    ],
  },
  {
    id: 'tres-niveles',
    title: 'Mañana, tarde y noche',
    text: 'Tres niveles cortos: mañana, tarde y noche ☀️🌇🌙 Cada uno con más ejecutivos y menos tiempo para apuntar. ¿Hasta cuál llegas?',
    scenes: [
      grito('tarde', '¿Hasta qué nivel *llegas*?', 'Son tres y son cortos'),
      juego('manana', '*Mañana*: puro calentamiento', 3, 3.2),
      juego('tarde', '*Tarde*: aparece el gerente apurado', 2, 3.2),
      juego('noche', '*Noche*: llega el director', 3, 3.6),
    ],
  },
  {
    id: 'las-excusas',
    title: 'Excusas para vaciar un balde verde al río',
    text: 'Ranking de excusas para vaciar un balde verde al río 🪣 ¿Cuál es la peor? Vota en los comentarios 👇',
    scenes: [
      grito('baldes', '¿Cuál es *la peor excusa*?', 'Vota en los comentarios', { from: 2 }),
      { type: 'list', title: 'Dicen en el juego', numbered: true, dur: 6.4, items: ['“¡Es pura agua!”', '“Todo bajo control”', '“Es por el progreso”', '“Nadie está mirando”'] },
      juego('manana', 'Respuesta: *lechugazo*', 2, 3.8),
    ],
  },
  {
    id: 'los-enemigos',
    title: 'Conoce a los enemigos',
    text: 'El ejecutivo camina, el gerente corre y el director trae paraguas ☂️ Para ese necesitas dos lechugas.',
    scenes: [
      grito('noche', 'Uno de ellos *trae paraguas*', '¿Ya sabes cómo ganarle?'),
      {
        type: 'fichas',
        altas: true,
        title: '¿Quién es quién?',
        dur: 5.4,
        items: [
          { img: 'ejecutivo', name: 'Ejecutivo', text: 'Camina tranquilo, con su balde' },
          { img: 'gerente', name: 'Gerente', text: 'Siempre apurado: va al doble' },
          { img: 'director', name: 'Director', text: 'Con paraguas: necesita dos lechugas' },
        ],
      },
      juego('director', 'Primero el paraguas. *Después, él*', 1, 5),
    ],
  },
  {
    id: 'cinco-seguidas',
    title: 'El truco para limpiar el río',
    text: 'El truco que casi nadie ve: cinco lechugazos seguidos sin fallar y el río se limpia un poco 💧 Guárdalo para tu próxima partida.',
    scenes: [
      grito('racha', 'El truco para *limpiar el río*'),
      juego('racha', '*5 seguidas* sin fallar…', 0.4, 3.4),
      juego('racha', '…y *baja la contaminación*', 3.8, 4.6),
    ],
  },
  {
    id: 'reto-puntaje',
    title: 'Reto: gánale al robot',
    text: 'Nuestro robot de pruebas salvó a los cuatro e hizo 620 puntos 🤖 ¿Le ganas? Comenta tu puntaje y etiqueta a quien tenga mejor puntería.',
    scenes: [
      grito('noche', 'Un robot hizo *620 puntos*', '¿Le ganas? Comenta tu puntaje'),
      juego('tarde', 'Cada lechugazo a tiempo: *+10*', 1.5, 4),
      juego('final', null, 0, 6.8),
    ],
  },
];

const TAGS = '#videojuegos #juegochileno #pixelart #indiegame #mapocho #juegosgratis #chile';

export async function plan({ date, days }) {
  const jobs = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    const n = Math.round((D(day) - D(INICIO)) / 864e5);
    if (n < 0) continue;
    // Semana de La toma del Morro: dos por día. La rotación de Tiraunalechuga se pausa y sigue donde quedó.
    const m = Math.round((D(day) - D(INICIO_MORRO)) / 864e5);
    if (m >= 0 && m < DIAS_MORRO) {
      for (const r of REELS_MORRO[m]) jobs.push({ date: day, slot: r.slot, id: r.id, title: r.title, caption: r.caption, music: r.music, reel: { scenes: r.scenes } });
      continue;
    }
    const r = REELS[(m >= DIAS_MORRO ? n - DIAS_MORRO : n) % REELS.length];
    jobs.push({
      date: day,
      id: r.id,
      title: r.title,
      caption: `${r.text}\n\n🎮 Tiraunalechuga: gratis en el navegador, sin instalar nada.\n👉 we2games.itch.io (link en la bio)\n\nEmpresa y personajes ficticios.\n\n${TAGS}`,
      reel: { scenes: [...r.scenes, { type: 'cta', dur: 3.4, pill: 'Juega gratis en el navegador' }] },
    });
  }
  return jobs;
}
