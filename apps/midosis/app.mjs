// miDosisGLP: rota los 15 reels del calendario (marketing/reels de la app), tres por día (turnos 1, 2 y 3).
// Textos en es.mjs y montaje en reels.mjs, copiados tal cual del repositorio de la app.
// Sin nombres de marca de medicamentos ni promesas de bajar de peso (reglas de TikTok y Meta).
import { build, buildNuevos } from './reels.mjs';

export const brand = {
  name: 'miDosisGLP',
  tagline: 'Tu tratamiento GLP-1, en orden',
  url: 'midosisglp.com',
  stores: ['appstore'],
  legal: 'Registro personal. No es un dispositivo médico ni sustituye las indicaciones de tu médico.',
  shotRatio: 2868 / 1320,
  fonts: ['800 40px Jakarta', '700 40px Jakarta', '600 40px Jakarta', '500 40px Jakarta'],
};

// Fecha del primer video de la rotación (día 1 = reel 01).
const INICIO = '2026-12-03';
// Reels nuevos (2026-12-16): desde esta fecha la rotación parte por los 4 nuevos y sigue con los 15 originales.
const NUEVOS_DESDE = '2026-12-17';

const CAPTIONS = {
  '01': ['¿Tratamiento GLP-1 semanal? miDosisGLP junta tu inyección, tus síntomas, tu proteína y tu agua en un solo lugar, y arma un resumen en PDF para tu médico. Tus datos se quedan en tu teléfono.', '#GLP1 #TratamientoGLP1 #AppDeSalud #SaludDigital'],
  '02': ['¿Te acuerdas dónde te inyectaste la semana pasada? La app lo guarda y te sugiere la zona siguiente. Una cosa menos que recordar.', '#GLP1 #InyecciónSemanal #TratamientoGLP1 #AppDeSalud'],
  '03': ['5 cosas que conviene anotar cada semana de tratamiento. Guarda este video para tu próximo control. ¿Cuál se te olvida más?', '#GLP1 #TratamientoGLP1 #ControlMédico #SaludDigital'],
  '04': ['La tarde anterior, el día de la dosis y también si se te pasa. Tú eliges qué avisos recibir y a qué hora.', '#GLP1 #Recordatorios #InyecciónSemanal #AppDeSalud'],
  '05': ['Tus datos de salud no salen de tu teléfono: sin crear cuenta, guardados cifrados y con bloqueo por Face ID o huella si quieres.', '#Privacidad #AppDeSalud #GLP1 #SaludDigital'],
  '06': ['Así es un día de inyección con miDosisGLP, de la mañana a la noche. ¿Cómo organizas el tuyo?', '#GLP1 #InyecciónSemanal #TratamientoGLP1 #Recordatorios'],
  '07': ['Llega a tu control con todo en un PDF: adherencia, peso, proteína, agua, síntomas y tus preguntas para la consulta.', '#ControlMédico #GLP1 #AppDeSalud #SaludDigital'],
  '08': ['¿Cuánta proteína llevas hoy? Súmala con un toque y mira cuánto te falta para tu meta. Para el agua, un aviso solo si aún no llegas.', '#Proteína #Hidratación #GLP1 #AppDeSalud'],
  '09': ['¿De dónde sale cada dato de la app? Las dosis habituales, las zonas de inyección y las metas de proteína y agua enlazan a su fuente: fichas técnicas oficiales y guías de nutrición. La app no calcula ni indica dosis: las decisiones son de tu médico.', '#GLP1 #TratamientoGLP1 #SaludDigital #AppDeSalud'],
  '10': ['La balanza sube y baja. Registra tu peso una vez por semana y mira la tendencia, no el número suelto.', '#GLP1 #TratamientoGLP1 #AppDeSalud #SaludDigital'],
  '11': ['Con el modo discreto, el aviso solo dice "Tienes un recordatorio pendiente". Nadie más tiene que saber de tu tratamiento.', '#Privacidad #Recordatorios #GLP1 #AppDeSalud'],
  '12': ['5 preguntas que conviene llevar respondidas a tu control. La app las junta en un PDF y te avisa dos días antes. Guárdalo para tu próxima consulta.', '#ControlMédico #GLP1 #TratamientoGLP1 #SaludDigital'],
  '13': ['¿Náuseas o cansancio después de la dosis? Anótalo en 10 segundos. Después aparece en tu reporte para conversarlo con tu médico.', '#GLP1 #TratamientoGLP1 #AppDeSalud #ControlMédico'],
  '14': ['5 preguntas antes de descargar miDosisGLP: cuenta, datos, precio, qué pasa si dejas de pagar e idiomas. ¿Tienes otra? Escríbela en los comentarios.', '#GLP1 #AppDeSalud #Privacidad #SaludDigital'],
  '16': ['POV: no te acuerdas si ya te inyectaste esta semana 😅 ¿Te ha pasado? miDosisGLP te muestra tu última dosis y te avisa si se te pasa.', '#GLP1 #InyecciónSemanal #TratamientoGLP1 #Recordatorios'],
  '17': ['3 errores comunes al llevar tu tratamiento GLP-1. ¿Cuál te ha pasado? Comenta el número 👇 Guarda este video para tu próximo control.', '#GLP1 #TratamientoGLP1 #ControlMédico #AppDeSalud'],
  '18': ['¿Qué día te inyectas? Comenta tu día 👇 Sea cual sea, miDosisGLP te avisa la tarde anterior y el mismo día.', '#GLP1 #InyecciónSemanal #Recordatorios #TratamientoGLP1'],
  '19': ['"¿Te la pusiste todas las semanas?" Responde con datos, no de memoria: miDosisGLP calcula tu adherencia y junta tus preguntas para la consulta.', '#ControlMédico #GLP1 #TratamientoGLP1 #SaludDigital'],
  '15': ['1 mes gratis para ordenar tu tratamiento. Después la suscripción se renueva sola salvo que la canceles; si no sigues, tu historial y tu PDF siguen siendo tuyos.', '#GLP1 #TratamientoGLP1 #AppDeSalud #InyecciónSemanal'],
};

// Rótulo con el nombre del medicamento en la pantalla de inicio: se tapa con el color de la tarjeta.
const MASKS = { '1-inicio': [{ x: 0.345, y: 0.1905, w: 0.3, h: 0.0215, color: '#5B2A9E' }] };

// El montaje original usa fondo claro por defecto en teléfono y lista; el motor común, oscuro.
function adapt(s) {
  if (s.type === 'phone' || s.type === 'list') return { ...s, light: !s.dark, masks: MASKS[s.shot] };
  return s;
}

// Tres publicaciones al día (Rocio, 2026-12-15). El turno 1 sigue la rotación original; los turnos 2 y 3
// toman los reels que están a un tercio y dos tercios de la lista, así ningún día se repite un video.
export const TURNOS = 3;

const D = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => new Date(D(s).getTime() + n * 864e5).toISOString().slice(0, 10);

export async function plan({ date, days }) {
  const reels = build('es');
  const conNuevos = [...buildNuevos('es'), ...reels];
  const jobs = [];
  for (let i = 0; i < days; i++) {
    const day = addDays(date, i);
    let n = Math.round((D(day) - D(INICIO)) / 864e5);
    if (n < 0) continue;
    let lista = reels;
    if (day >= NUEVOS_DESDE) {
      lista = conNuevos;
      n = Math.round((D(day) - D(NUEVOS_DESDE)) / 864e5);
    }
    for (let slot = 1; slot <= TURNOS; slot++) {
      const r = lista[(n + Math.round(((slot - 1) * lista.length) / TURNOS)) % lista.length];
      const [text, tags] = CAPTIONS[r.id.slice(0, 2)];
      jobs.push({
        date: day,
        slot,
        id: r.id,
        title: text.split(/[.?!]/)[0].slice(0, 90),
        caption: `${text}\n\nDescárgala en el App Store (link en la bio). Registro personal: no reemplaza las indicaciones de tu médico.\n\n${tags}`,
        reel: { scenes: r.scenes.map(adapt) },
      });
    }
  }
  return jobs;
}
