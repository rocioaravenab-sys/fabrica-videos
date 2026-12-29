// Prueba pedida por Rocio (2026-12-29): 3 videos más, fuera de la rotación diaria hasta que los apruebe.
// Se generan con: render.mjs midosis --reel VACACIONES
// Mismas reglas que app.mjs: sin marcas de medicamentos ni promesas de peso; las decisiones son del médico.
import es from './es.mjs';

const hook = (text, sub, dur = 3) => ({ type: 'hook', text, sub, dur });
const quote = (text, sub, dur = 3) => ({ type: 'hook', light: true, text, sub, dur });
const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, light: true, dur: 4.2, ...o });
const list = (title, items, o = {}) => ({ type: 'list', title, items, light: true, dur: 2 + items.length * 1.5, ...o });
const notif = (o) => ({ type: 'notif', dur: 4.2, now: es.now, ...o });
const cta = (o = {}) => ({ type: 'cta', dur: 3.6, tagline: es.tagline, legal: es.legal, ...o });
const texto = (t, tags) => `${t}\n\nDescárgala en el App Store (link en la bio). Registro personal: no reemplaza las indicaciones de tu médico.\n\n${tags}`;

export const VACACIONES = {
  id: '20-vacaciones-con-tu-tratamiento',
  title: '¿Te vas de vacaciones con tu tratamiento?',
  caption: texto('¿Te vas de vacaciones con tu tratamiento GLP-1? 🧳 Guarda esta lista antes de hacer la maleta. La forma de conservar tu pluma está en su ficha: revísala o pregúntale a tu farmacéutico. ¿A dónde vas este verano? 👇', '#GLP1 #TratamientoGLP1 #Vacaciones #InyecciónSemanal'),
  scenes: [
    hook('¿Vacaciones con tu tratamiento *GLP-1*? 🧳', 'Guarda esta lista.', 2.8),
    list('Antes de viajar', ['Tu pluma, en el *equipaje de mano*', 'Tu *receta* a mano', 'Revisa en la ficha *cómo conservarla*', '¿Qué día te toca *inyectarte*?'], { dur: 7.6 }),
    notif({ time: '20:00', label: 'La app te avisa *la tarde anterior*', title: es.notif.eveTitle, body: es.notif.eveBody }),
    phone('5-recordatorios', 'Y tú eliges *la hora* del aviso', { from: { y: 0.38 }, to: { y: 0.44, z: 1.05 }, hl: { x: 0.03, y: 0.415, w: 0.94, h: 0.48 } }),
    cta(),
  ],
};

// Proteína: valores que muestra la app (huevo 6 g, yogur griego 10 g).
export const ADIVINA_PROTEINA = {
  id: '21-adivina-la-proteina',
  title: 'Adivina cuánta proteína tiene',
  caption: texto('Adivina cuánta proteína tiene 🥚 ¿Cuántas acertaste? Cuéntanos 👇 Son valores aproximados y cambian según el tamaño y la marca. Tu meta diaria, convérsala con tu médico o nutricionista.', '#Proteína #GLP1 #AppDeSalud #Nutrición'),
  scenes: [
    hook('¿Cuánta *proteína* tiene? Adivina 👀', null, 2.6),
    hook('Un huevo 🥚', '¿3, 6 o 12 gramos?', 2.8),
    quote('*6 gramos*', 'aprox. por huevo', 1.9),
    hook('Un yogur griego 🥣', '¿5, 10 o 20 gramos?', 2.8),
    quote('*10 gramos*', 'aprox. por porción', 1.9),
    phone('3-diario', 'En la app los sumas *con un toque*', { from: { y: 0.6, z: 1.08 }, to: { y: 0.62, z: 1.12 }, hl: { x: 0.05, y: 0.79, w: 0.9, h: 0.042 } }),
    phone('3-diario', 'Y ves cuánto te falta *para tu meta*', { cont: true, from: { y: 0.62, z: 1.12 }, to: { y: 0.6, z: 1.05 }, hl: { x: 0.03, y: 0.625, w: 0.94, h: 0.218 } }),
    cta(),
  ],
};

export const VERDADERO_O_FALSO = {
  id: '22-verdadero-o-falso',
  title: '¿Verdadero o falso? miDosisGLP',
  caption: texto('¿Verdadero o falso? 🤔 Juega antes de ver la respuesta y cuéntanos cuántas acertaste de 3 👇', '#GLP1 #TratamientoGLP1 #SaludDigital #Privacidad'),
  scenes: [
    hook('¿Verdadero o *falso*?', '3 preguntas sobre miDosisGLP.', 2.6),
    hook('“La app me dice *qué dosis* usar”', '¿Verdadero o falso?', 2.8),
    quote('❌ *Falso*', 'Tú registras la dosis que te indicó tu médico.', 2.8),
    hook('“Necesito *crear una cuenta*”', '¿Verdadero o falso?', 2.8),
    quote('❌ *Falso*', 'La abres y empiezas a registrar.', 2.6),
    hook('“Puedo llevarle *un PDF* a mi médico”', '¿Verdadero o falso?', 2.8),
    phone('4-reportes', '✅ *Verdadero*: con tu periodo completo', { from: { y: 0.56 }, to: { y: 0.62, z: 1.06 }, hl: { x: 0.03, y: 0.805, w: 0.94, h: 0.062 }, dur: 4 }),
    cta(),
  ],
};
