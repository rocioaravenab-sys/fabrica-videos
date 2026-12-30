// Reels de "La toma del Morro" (we2games.itch.io): shooter educativo y patriota sobre la campaña de Arica de 1880.
// Una semana, dos por día: turno 1 (12:00) cuenta la historia en orden y turno 2 (19:00) muestra el juego.
// Reglas: los hechos salen de las fuentes citadas en la sección Historia del juego; se agradece a los chilenos y se
// respeta a peruanos y bolivianos (son soldados valientes, sin burlas); lo que es licencia del juego no se cuenta
// como hecho; los puntajes que se ven son de partidas reales del robot (grabar-morro.mjs).
// El audio de cada reel es la música y los efectos del juego: al cambiar escenas, correr sonido-morro.mjs.
export const INICIO_MORRO = '2027-01-04';

const src = (n) => `/apps/we2games/clips/morro/${n}.webm`;
const M = { morro: true };
const grito = (clip, text, sub, o = {}) => ({ type: 'grito', src: src(clip), text, sub, from: 1, dur: 2.5, ...M, ...o });
const juego = (clip, label, from, dur, o = {}) => ({ type: 'juego', src: src(clip), label, from, dur, ...M, ...o });
const trivia = (clip, from, q, ops, ok) => ({ type: 'trivia', src: src(clip), from, q, ops, ok, dur: 4.4, ...M });
const fin = (pill = 'Juega gratis en el navegador', dur = 3) => ({
  type: 'cta', dur, pill, ...M,
  marca: { name: 'La toma del Morro', icon: '/apps/we2games/assets/morro-icon.png' },
  tagline: 'De Los Ángeles a Arica, 1880',
  legal: 'Basado en hechos reales, con licencias de juego',
});

const DIAS = [
  [
    {
      id: 'morro-presentacion',
      tema: 'asalto',
      title: 'Un shooter que te enseña historia de Chile',
      text: '7 de junio de 1880: el asalto al Morro de Arica. Ahora puedes recorrer esa campaña en un shooter pixel art hecho en Chile 🇨🇱 Antes de cada episodio, el juego te cuenta qué pasó, dónde y quiénes estuvieron ahí.',
      scenes: [
        grito('cima', 'Un shooter que *te enseña* historia de Chile', 'La toma del Morro de Arica, 1880'),
        juego('previa', null, 0.2, 3.4),
        juego('fuerte', 'Tú eres *un soldado del 4º de Línea*', 5, 4.2),
        juego('cima', 'Y la meta es *la cima del Morro*', 6, 4),
        fin(),
      ],
    },
    {
      id: 'morro-seis-episodios',
      tema: 'riel',
      title: 'Seis episodios, una campaña',
      text: 'Seis episodios, de la cuesta de Los Ángeles a la cima del Morro. Cada uno con su fecha, su lugar y su regimiento 🇨🇱 ¿Hasta cuál llegas? 👇',
      scenes: [
        grito('dinamita', 'Seis episodios, *una campaña*', '¿Hasta cuál llegas?', { dur: 2.2 }),
        juego('cuesta', '22 de marzo: *Los Ángeles*', 5, 2),
        juego('tacna', '26 de mayo: *Tacna*', 13.5, 2),
        juego('minas', '2 de junio: *el camino minado*', 3, 2),
        juego('ciudadela', '7 de junio: *fuerte Ciudadela*', 9, 2),
        juego('fuerte', '7 de junio: *Fuerte Este*', 7.5, 2),
        juego('cima', '7 de junio: *la cima del Morro*', 9, 2.2),
        fin(),
      ],
    },
  ],
  [
    {
      id: 'morro-los-angeles',
      tema: 'noche',
      title: 'La cuesta que nadie vigilaba',
      text: '22 de marzo de 1880, Moquegua. La posición de Los Ángeles se consideraba imposible de tomar de frente. El batallón Atacama subió de noche por la quebrada de Guaneros, un costado que nadie vigilaba 🌙🇨🇱',
      scenes: [
        grito('cuesta', 'Creían que por ahí *no se podía subir*', 'Moquegua, 22 de marzo de 1880'),
        juego('cuesta', 'El batallón *Atacama* trepó de noche', 3.6, 4),
        juego('cuesta', 'Por la quebrada de *Guaneros*, que nadie vigilaba', 9, 4),
        juego('cumbre', 'Y llegó a la cumbre *por la espalda*', 2.5, 4),
        fin(),
      ],
    },
    {
      id: 'morro-con-el-pulgar',
      tema: 'marcha',
      title: 'Se juega con los pulgares',
      text: 'Como los arcades de los 80, pero en tu celular y con historia de Chile 🕹️🇨🇱 El pulgar izquierdo mueve, el derecho dispara. Sin instalar nada.',
      scenes: [
        grito('pulgar', 'Un arcade de los 80 *en tu celular*', 'Y con historia de Chile'),
        juego('pulgar', 'Pulgar izquierdo: *te mueves*', 3.2, 3.6),
        juego('pulgar', 'Pulgar derecho: *fuego y dinamita*', 6.8, 4.2),
        juego('pulgar', 'En el computador: *flechas, espacio y K*', 11, 3.4),
        fin('Sin instalar nada'),
      ],
    },
  ],
  [
    {
      id: 'morro-tacna',
      tema: 'marcha',
      title: 'Tacna: cuando faltaron municiones',
      text: '26 de mayo de 1880, Campo de la Alianza. En plena batalla de Tacna, a las tropas chilenas les faltaron municiones y las reservas definieron el día 🇨🇱 En el juego lo vives igual: cada bala cuenta.',
      scenes: [
        grito('tacna', 'En plena batalla, *faltaron municiones*', 'Tacna, 26 de mayo de 1880'),
        juego('tacna', 'Arena abierta y *casi sin dónde cubrirse*', 8, 4),
        juego('tacna', 'En el juego pasa igual: *recoge las cajas*', 0.4, 4),
        juego('reducto', 'Después de Tacna, *el camino llevaba a Arica*', 1.5, 4.2),
        fin(),
      ],
    },
    {
      id: 'morro-trivia',
      tema: 'cumbre',
      title: '¿Cuánto sabes del Morro de Arica?',
      text: 'Tres preguntas sobre el Morro de Arica 🇨🇱 ¿Cuántas acertaste sin mirar? Cuéntalo en los comentarios y etiqueta a quien se crea experto en historia 👇',
      scenes: [
        grito('cerro', '¿Cuánto sabes *del Morro*?', 'Tres preguntas. Sin mirar.', { dur: 2.2 }),
        trivia('ladera', 1, '¿En qué año fue la toma del Morro?', ['1879', '1880', '1883'], 1),
        trivia('fuerte', 2, '¿Qué regimiento tomó el Fuerte Este?', ['3º de Línea', 'Buin 1º de Línea', '4º de Línea'], 2),
        trivia('cima', 6, '¿Qué monitor peruano defendía Arica desde el mar?', ['Huáscar', 'Manco Cápac', 'Independencia'], 1),
        fin('Aprende jugando, gratis'),
      ],
    },
  ],
  [
    {
      id: 'morro-minas',
      tema: 'riel',
      title: '¿Ves la mina?',
      text: 'Antes de llegar a Arica había que cruzar un camino sembrado de minas, obra del ingeniero peruano Teodoro Elmore. En el juego las delata el cable y la tierra removida 👀 ¿Cuántas alcanzaste a ver?',
      scenes: [
        grito('minas', '¿Ves *las minas*?', 'Mira bien el suelo', { from: 0.2 }),
        juego('minas', 'Las delata *el cable y la tierra removida*', 3, 4),
        juego('valle', 'Las sembró el ingeniero peruano *Teodoro Elmore*', 2, 4),
        juego('puente', 'Pasado el campo, *el puente del Lluta*', 1.4, 3.6),
        fin(),
      ],
    },
    {
      id: 'morro-corvo',
      tema: 'asalto',
      title: 'El corvo abre paso',
      text: 'El corvo: el cuchillo que muchos soldados chilenos traían de su casa 🇨🇱 Los relatos chilenos cuentan que en el fuerte Ciudadela sirvió para rajar los sacos de arena. En el juego lo usas para eso mismo.',
      scenes: [
        grito('ciudadela', 'Este muro se abre *a corvo*', 'Fuerte Ciudadela, Arica', { from: 2.4 }),
        juego('ciudadela', 'Te pegas a los sacos y *el corvo abre paso*', 4.2, 4.2),
        juego('fuerte', 'Así lo cuentan *los relatos chilenos*', 8, 3.6),
        juego('dinamita', '¿Con apuro? *Dinamita*', 1.2, 3.4),
        fin(),
      ],
    },
  ],
  [
    {
      id: 'morro-ultimo-cartucho',
      tema: 'noche',
      title: 'Hasta quemar el último cartucho',
      text: '5 de junio de 1880. El mayor chileno Juan de la Cruz Salvo pidió la rendición de Arica. El coronel Francisco Bolognesi consultó a sus oficiales y dijo que no. Al adversario valiente también se le respeta 🇨🇱🇵🇪',
      scenes: [
        grito('niebla', 'Chile les pidió *rendirse*', 'Arica, 5 de junio de 1880'),
        juego('niebla', 'Bolognesi *consultó a sus oficiales*', 6, 3.4),
        { type: 'cita', src: src('cerro'), from: 1, dur: 4.4, text: '«Hasta quemar *el último cartucho*»', quien: 'Coronel Francisco Bolognesi, jefe de la defensa peruana de Arica', ...M },
        juego('fuerte', 'Dos días después *comenzó el asalto*', 1, 3.8),
        fin(),
      ],
    },
    {
      id: 'morro-manos-arriba',
      tema: 'cerro',
      title: 'Un shooter donde disparar puede restar',
      text: 'En este shooter no todo es disparar: si alguien levanta las manos, ya no es enemigo y dispararle resta 500 puntos. Y a los heridos los llevas a la ambulancia, sean del bando que sean 🤝',
      scenes: [
        grito('alto', 'Un shooter donde disparar *puede restar*', null, { from: 0 }),
        juego('rendido', 'Se rindió. *Dispararle: −500*', 0.6, 4, { top: 480 }),
        juego('cuesta', 'A los heridos *los llevas a la ambulancia*', 6.2, 3.2),
        juego('valle', '*Sean del bando que sean*', 9.6, 2.4),
        fin('Honor también es eso'),
      ],
    },
  ],
  [
    {
      id: 'morro-ciudadela',
      tema: 'noche',
      title: 'Niebla, minas y un fuerte al frente',
      text: '7 de junio de 1880, antes del amanecer. El 3º de Línea avanza hacia el fuerte Ciudadela, con minas alrededor y más minas adentro 🇨🇱 (La niebla es licencia del juego; las minas no.)',
      scenes: [
        grito('niebla', 'Minas afuera *y minas adentro*', 'Fuerte Ciudadela, 7 de junio de 1880', { from: 3 }),
        juego('niebla', 'El *3º de Línea* avanza antes del amanecer', 8, 3.8),
        juego('ciudadela', 'Llega a la puerta *y la abre*', 3, 3.8),
        juego('ciudadela', '*¡El patio está minado!*', 8.2, 4.2),
        fin(),
      ],
    },
    {
      id: 'morro-cuarto-de-linea',
      tema: 'asalto',
      title: 'El 4º de Línea',
      text: 'El 4º de Línea tomó el Fuerte Este y siguió hacia el Morro. Su comandante, Juan José San Martín, cayó antes de llegar a la cima. A él y a los cerca de 120 chilenos que dieron la vida en Arica: gracias por su valor 🇨🇱',
      scenes: [
        grito('fuerte', 'El 4º de Línea *no se detuvo*', 'Arica, 7 de junio de 1880', { from: 0.5 }),
        juego('fuerte', 'Primero, *el Fuerte Este*', 7, 3.6),
        juego('trincheras', 'Después, *trinchera por trinchera*', 1, 3.8),
        juego('cerro', 'Su comandante, *San Martín*, cayó antes de la cima', 2, 4.2),
        fin('Chile no los olvida'),
      ],
    },
  ],
  [
    {
      id: 'morro-cima',
      tema: 'cumbre',
      title: '55 minutos',
      text: 'La tradición chilena dice que el asalto final tomó 55 minutos 🇨🇱 En el juego llegas a la explanada con los cañones mirando al mar y el monitor Manco Cápac disparando desde la bahía. Mira las sombras: avisan dónde cae cada proyectil.',
      scenes: [
        grito('ladera', '55 *minutos*', 'Eso duró el asalto, según la tradición chilena', { size: 230 }),
        juego('ladera', 'La sombra avisa *dónde cae el proyectil*', 2, 4),
        juego('cima', 'Arriba, los cañones *miraban al mar*', 3, 3.8),
        juego('cima', 'Y desde la bahía, *el Manco Cápac*', 11, 4),
        fin('¿Llegas a la cima?'),
      ],
    },
    {
      id: 'morro-bandera',
      tema: 'himno',
      title: 'Honor y gloria a los héroes del Morro',
      text: 'Al terminar el juego, un soldado iza la bandera frente al mar y suena el himno 🇨🇱 A los cerca de 120 chilenos que dieron la vida en Arica: gracias. A los cientos de peruanos que defendieron esa tierra: respeto. Que su entrega nos recuerde lo que cuesta una guerra y lo que vale la paz.\n\nHimno: Ramón Carnicer, adaptado a 8 bits del MIDI de Maicarons (CC BY 4.0).',
      scenes: [
        juego('bandera', 'Al llegar a la cima, *suena el himno*', 0.7, 4.3, { top: 1240 }),
        juego('bandera', 'A los cerca de 120 chilenos que dieron la vida: *gracias*', 5, 4.4, { top: 1240 }),
        juego('bandera', 'A quienes defendieron el Morro: *respeto*', 9.4, 4.4, { top: 1240 }),
        fin('Honor y gloria', 3.6),
      ],
    },
  ],
];

const TAGS = '#historiadechile #morrodearica #videojuegos #pixelart #juegochileno';

export const DIAS_MORRO = DIAS.length;
export const REELS_MORRO = DIAS.map((dia) =>
  dia.map((r, i) => ({
    ...r,
    slot: i + 1,
    music: `music/morro/${r.id}.m4a`,
    caption: `${r.text}\n\n🎮 La toma del Morro: gratis en el navegador, sin instalar nada.\n👉 we2games.itch.io (link en la bio)\n\nBasado en hechos reales, con licencias de juego. Las fuentes están en la sección Historia.\n\n${TAGS}`,
  })),
);
