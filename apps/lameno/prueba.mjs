// Prueba pedida por Rocio (2026-12-29): 3 videos más, fuera de la rotación diaria hasta que los apruebe.
// Se generan con: render.mjs lameno --reel NO_ES_LO_MISMO
// Mismas reglas que app.mjs: sin promesas de aliviar; asociación, no causalidad; derivar siempre al médico.
const hook = (text, sub, dur = 3) => ({ type: 'hook', text, sub, dur });
const quote = (text, sub, dur = 3.2) => ({ type: 'hook', light: true, text, sub, dur });
const phone = (shot, label, o = {}) => ({ type: 'phone', shot, label, light: true, dur: 4.2, ...o });
const list = (title, items, o = {}) => ({ type: 'list', title, items, light: true, dur: 2 + items.length * 1.5, ...o });
const cta = (o = {}) => ({ type: 'cta', dur: 3.6, ...o });
const texto = (t, tags) => `${t}\n\nDescarga LaMeno (link en la bio). Registro personal: no sustituye la valoración de tu médico.\n\n${tags}`;

export const NO_ES_LO_MISMO = {
  id: '15-perimenopausia-o-menopausia',
  title: '¿Perimenopausia o menopausia? No es lo mismo',
  caption: texto('¿Perimenopausia o menopausia? No es lo mismo. La perimenopausia es la transición: los ciclos cambian y puede durar varios años. La menopausia se confirma después de 12 meses seguidos sin menstruar. ¿Sabías la diferencia? 👇 Guárdalo y compártelo con una amiga.', '#perimenopausia #menopausia #saludfemenina #ciclomenstrual'),
  scenes: [
    hook('¿Perimenopausia o menopausia? *No es lo mismo*', null, 2.8),
    list('Perimenopausia', ['Es *la transición*', 'Tus ciclos *cambian*', 'Puede durar *varios años*', 'Aún es posible *un embarazo*'], { dur: 6.8 }),
    list('Menopausia', ['Cuando pasan *12 meses seguidos* sin menstruar', 'Suele llegar entre los *45 y 55 años*'], { dur: 5 }),
    phone('1-hoy', 'LaMeno lleva la cuenta de *tu ciclo*', { from: { y: 0.1 }, to: { y: 0.16, z: 1.04 }, hl: { x: 0.03, y: 0.26, w: 0.94, h: 0.106 } }),
    quote('¿Dudas sobre tu etapa? *Convérsalo con tu médico.*', null, 2.8),
    cta(),
  ],
};

export const SOFOCO_EN_REUNION = {
  id: '16-pov-sofoco-en-la-reunion',
  title: 'POV: te llega un sofoco en plena reunión',
  caption: texto('POV: te llega un sofoco en plena reunión 🥵 ¿Dónde te ha pasado a ti? Cuéntanos 👇 Una pausa, un poco de agua y respirar lento. Después anótalo: así ves cuándo se repiten y lo comentas con tu médico.', '#sofocos #perimenopausia #menopausia #saludfemenina'),
  scenes: [
    hook('POV: te llega un *sofoco* en plena reunión 🥵', null, 3),
    quote('Y tú: “¿Soy yo o *hace calor* aquí?”', null, 2.6),
    list('Date un minuto', ['Toma *un poco de agua*', 'Quítate *una capa* de ropa', 'Respira *lento*'], { dur: 5.6 }),
    phone('5-calma', 'Respiración guiada: *Botón de Calma*', { from: { y: 0.2 }, to: { y: 0.24, z: 1.06 }, hl: { x: 0.29, y: 0.35, w: 0.42, h: 0.185, at: 1.2 } }),
    phone('2-registrar', 'Y después lo anotas *en segundos*', { from: { y: 0.2 }, to: { y: 0.23, z: 1.05 }, hl: { x: 0.02, y: 0.27, w: 0.96, h: 0.27 }, dur: 3.8 }),
    cta(),
  ],
};

export const RETO_7_DIAS = {
  id: '17-reto-7-dias',
  title: 'Reto: 7 días anotando cómo te sientes',
  caption: texto('Reto: 7 días anotando cómo te sientes 📝 Sofocos, sueño, ánimo y qué hubo ese día. Es menos de un minuto diario. ¿Te sumas? Comenta "yo" 👇 Lo que se repite es una pista, no una causa: coméntalo con tu médico.', '#perimenopausia #menopausia #autocuidado #saludfemenina'),
  scenes: [
    hook('Reto: *7 días* anotando cómo te sientes', '¿Te sumas?', 2.8),
    list('Cada noche, anota:', ['¿Tuviste *sofocos*?', '¿Cómo *dormiste*?', '¿Cómo estuvo tu *ánimo*?', '¿Hubo café, alcohol o *estrés*?'], { numbered: true, dur: 7.4 }),
    phone('2-registrar', 'En LaMeno son *30 segundos*', { from: { y: 0.12 }, to: { y: 0.2, z: 1.04 }, hl: { x: 0.02, y: 0.27, w: 0.96, h: 0.27 } }),
    phone('1-hoy', 'Y empiezas a ver *qué se repite*', { from: { y: 0.55 }, to: { y: 0.58, z: 1.04 }, hl: { x: 0.03, y: 0.641, w: 0.94, h: 0.231, at: 1.3 }, dur: 4.6 }),
    quote('Es una pista, no una causa. *Coméntalo con tu médico.*', null, 3),
    cta({ tagline: 'Empieza hoy: día 1 de 7' }),
  ],
};
