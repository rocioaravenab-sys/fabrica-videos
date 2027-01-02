// Prueba pedida por Rocio (2026-12-29): 3 videos más, fuera de la rotación diaria hasta que los apruebe.
// Se generan con: render.mjs miheroepixel --reel VACACIONES
// Mismas reglas que app.mjs: solo el ejemplo "Tomás", sin niños reales; sin prometer fechas de entrega.
const PRECIO = '$14.990';
const hook = (text, sub, dur = 2.8) => ({ type: 'hook', text, sub, dur });
const clip = (name, label, note, o = {}) => ({ type: 'clip', src: `/apps/miheroepixel/clips/${name}.webm`, label, note, from: 1, dur: 5, ...o });
const cta = () => ({ type: 'cta', dur: 3.6, pill: `Precio de lanzamiento *${PRECIO}*` });
const texto = (t) => `${t}\n\n💰 Precio de lanzamiento ${PRECIO}: pagas la mitad al pedir y el resto cuando esté listo.\n👉 Arma a tu héroe gratis en miheroepixel.cl (link en la bio)\n\n#regalopersonalizado #pixelart #videojuego #regalosparaniños #vacaciones #chile`;

export const VACACIONES = {
  id: 'vacaciones',
  music: 'music/chip-aventura.m4a',
  title: '“Mamá, estoy aburrido”: vacaciones, día 3',
  caption: texto('“Mamá, estoy aburrido.” Vacaciones, día 3 😅 ¿Y si el héroe del juego fuera él? 3 niveles, jefes y un rescate, en el celular o la tablet. ¿En tu casa ya empezó el “estoy aburrido”? 👇'),
  scenes: [
    hook('“Mamá, estoy *aburrido*”', 'Vacaciones, día 3 😅', 2.8),
    clip('aranas', '¿Y si el héroe del juego *fuera él*?', 'Se juega en el celular o la tablet', { dur: 5.5 }),
    clip('garra-y-ficha', 'Con sus hermanos y amigos *de ayudantes*', 'Hasta 4, cada uno con su golpe especial', { from: 5, dur: 5.5 }),
    cta(),
  ],
};

export const ELIGE_EL_LUGAR = {
  id: 'elige-el-lugar',
  music: 'music/chip-jefe.m4a',
  title: '¿Dónde sería la aventura de tu hijo?',
  caption: texto('¿Dónde sería la aventura de tu hijo o hija? 🗺️ Casa, plaza, campo o mall: eliges 3 lugares, uno por nivel. Comenta cuáles elegirías 👇'),
  scenes: [
    hook('¿Dónde sería *su aventura*? 🗺️', 'Comenta tus 3 lugares.', 2.8),
    clip('aranas', '¿En *la plaza*?', 'Con arañas gigantes', { dur: 3.6 }),
    clip('garra-y-ficha', '¿En *los juegos* del mall?', 'Con un peluche de garra', { dur: 3.6 }),
    clip('jefe-final', 'Y al final, *el gran jefe*', 'Con el nombre que tú le pongas', { dur: 4.6 }),
    cta(),
  ],
};

export const TIOS_Y_ABUELOS = {
  id: 'tios-y-abuelos',
  music: 'music/chip-aventura.m4a',
  title: 'Para tíos, abuelos y padrinos sin ideas de regalo',
  caption: texto('Tíos, abuelos y padrinos: ¿sin ideas de regalo? 🎁 Un videojuego donde tu regalón o regalona es el héroe, con tu dedicatoria al empezar. Lo recibes con un link y una tarjeta con QR. Para pedirlo se necesita la autorización de su papá, mamá o tutor. Etiqueta a ese tío que siempre pregunta “¿qué le regalo?” 👇'),
  scenes: [
    hook('Tíos y abuelos: ¿*sin ideas* de regalo? 🎁', null, 2.8),
    clip('armador', 'Un videojuego donde *es el héroe*', 'Eliges pelo, piel, polera y lentes', { from: 0, dur: 4.5 }),
    clip('jefe-peluchon', 'Y rescata a *su peluche o mascota*', '3 niveles para niños de 5 a 10 años', { from: 4, dur: 5 }),
    hook('Con *tu dedicatoria* al empezar el juego ❤️', 'Llega con un link y una tarjeta con QR.', 3.2),
    cta(),
  ],
};
