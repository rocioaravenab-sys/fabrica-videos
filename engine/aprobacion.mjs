// Estado de aprobación de un video (<fecha>-<id>) según la entrada de su app en aprobacion.json.
//   auto: true      → se publica todo lo que no esté rechazado.
//   aprobados       → nombres aprobados en el panel.
//   rechazados      → no se publican nunca, aunque la app esté en automático.
//   porVideo: true  → aprobar un video una vez vale para todas sus repeticiones en otras fechas o turnos
//                     (las apps que rotan una lista fija de reels, como miDosis y LaMeno).
const idDe = (name) => name.slice(11);

export function estadoAprobacion(ap, name) {
  if (!ap) return 'pendiente';
  if ((ap.rechazados || []).includes(name)) return 'rechazado';
  const aprobados = ap.aprobados || [];
  if (aprobados.includes(name)) return 'aprobado';
  if (ap.porVideo && aprobados.some((n) => idDe(n) === idDe(name))) return 'aprobado';
  return ap.auto ? 'auto' : 'pendiente';
}
