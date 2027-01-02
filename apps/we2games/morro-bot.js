// Robot que juega "La toma del Morro" (se inyecta en la página del juego; ver grabar-morro.mjs).
// Juega con las mismas reglas que una persona: mueve, dispara y lanza dinamita con los controles del juego.
window.instalaBot = (o = {}) => {
  const J = window.JUEGO, T = J.T, { VEC, DIRS } = J, W = 224, G = 8;
  const vivo = (e) => e.est !== 'cae' && e.est !== 'manos';
  let campo = null, meta = null, cada = 0, dina = 0, quieto = 0;

  function metaDe(E) {
    const top = J.cam;
    if (!E.arena) {
      const cerca = (l, r) => l.find((h) => !h.ok && h.y < E.y + 24 && h.y > E.y - r && h.y > top + 50);
      const h = o.apuro ? null : cerca(E.her, 150) || cerca(E.munis, 110) || cerca(E.cajas, 90);
      if (h) return { x: h.x, y: h.y + 4 };
      return { x: null, y: Math.max(50, top + 60) };
    }
    if (E.arena.cruza) return { x: 163, y: 120 };
    if (J.C.arena.puerta) return { x: 112, y: 268 };
    return { x: E.x < 112 ? 90 : 134, y: Math.max(top + J.VH * 0.62, J.C.arena.cruce ? J.C.arena.cruce + 70 : 0) };
  }
  // Distancia a la meta por la cuadrícula: rodea rocas y minas; los sacos se pueden cortar.
  function calcula(E) {
    meta = metaDe(E);
    const y0 = Math.floor(J.cam / G), ny = Math.ceil(J.VH / G) + 2, nx = W / G;
    const cost = new Float32Array(nx * ny), d = new Float32Array(nx * ny).fill(1e9);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * G + 4, y = (y0 + j) * G + 4;
      let c = x < 12 || x > W - 12 ? 1e6 : 1;
      if (c < 1e6) for (const s of E.solidos) if (x + 6 > s.x && x - 6 < s.x + s.w && y + 3 > s.y && y - 6 < s.y + s.h) { c = 1e6; break; }
      if (c < 1e6) for (const s of E.segs) if (s.vida > 0 && x + 6 > s.x && x - 6 < s.x + s.w && y + 3 > s.y + 4 && y - 6 < s.y + s.h) c += 9;
      for (const m of E.minas) if (!m.fin && Math.hypot(m.x - x, (m.y - y) * 1.2) < 21) c += 40;
      cost[j * nx + i] = c;
    }
    const q = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * G + 4, y = (y0 + j) * G + 4;
      if (Math.abs(y - meta.y) < 7 && (meta.x == null || Math.abs(x - meta.x) < 10) && cost[j * nx + i] < 1e6) { d[j * nx + i] = 0; q.push(j * nx + i); }
    }
    while (q.length) {
      const k = q.shift(), i = k % nx, j = (k / nx) | 0;
      for (const [a, b, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) {
        const x = i + a, y = j + b;
        if (x < 0 || y < 0 || x >= nx || y >= ny) continue;
        const n = y * nx + x, v = d[k] + cost[n] * l;
        if (v < d[n] - 1e-3 && cost[n] < 1e6) { d[n] = v; q.push(n); }
      }
    }
    campo = { d, y0, nx, ny };
  }
  const lee = (x, y) => {
    const { d, y0, nx, ny } = campo, u = (x - 4) / G, v = (y - 4) / G - y0, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    // Una celda bloqueada vale un poco más que su mejor vecina, para que rozar un muro no parezca lejísimos.
    const val = (i, j) => d[Math.max(0, Math.min(ny - 1, j)) * nx + Math.max(0, Math.min(nx - 1, i))];
    const base = Math.min(400, val(i, j), val(i + 1, j), val(i, j + 1), val(i + 1, j + 1));
    const at = (i, j) => { const w = val(i, j); return w > 1e6 ? base + 3 : w; };
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
  // ¿Hay un enemigo en la línea de tiro? Nunca dispara si antes hay alguien rendido.
  function blanco(E, x, y, d) {
    const [vx, vy] = VEC[d], n = Math.abs(vx) > 0.1 && Math.abs(vy) > 0.1 ? 1 : 1;
    let best = null, bd = 175, veto = 999;
    for (const e of E.en) {
      if (e.est === 'cae' || e.y < J.cam + 6) continue;
      const dx = e.x - x, dy = e.y - y, a = (dx * vx + dy * vy) * n, l = Math.abs(dx * vy - dy * vx);
      if (a < 4 || a > 178) continue;
      if (e.est === 'manos') { if (l < 17) veto = Math.min(veto, a); }
      else if (l < 9 && a < bd) { bd = a; best = e; }
    }
    return best && bd < veto - 4 ? { e: best, a: bd } : null;
  }

  window.__bot = () => {
    const E = J.E;
    if (J.estado !== 'juego') return;
    for (const k in T) T[k] = 0;
    if (E.cae > 0) return;
    if (cada-- <= 0) { calcula(E); cada = 8; }
    const fin = E.arena && E.arena.fin;
    let mejor = -1e9, el = -1;
    const aqui = lee(E.x, E.y), min = J.cam + 48, max = J.cam + J.VH - 12;
    for (let k = -1; k < 8; k++) {
      const d = k < 0 ? E.d : k, [vx, vy] = k < 0 ? [0, 0] : VEC[k];
      let s = 0;
      for (const f of [0.07, 0.16, 0.28, 0.42]) {
        const x = E.x + vx * 82 * f, y = Math.max(min, Math.min(max, E.y + vy * 82 * f));
        if (E.inv <= 0.3 && !fin) {
          for (const b of E.eb) {
            const bx = b.x + b.vx * f, by = b.y + b.vy * f, dx = Math.abs(bx - x), dy = Math.abs(by - (y - 16));
            if (dx < 11 && dy < 16) s -= 900 * (1 - f);
            else if (dx < 17 && dy < 24) s -= 90;
          }
          for (const c of E.obus) { const r = Math.hypot(c.x - x, (y - 4 - c.y) * 1.15); if (r < 30 && c.d - c.t < 1.1) s -= (32 - r) * 14; }
          for (const m of E.minas) if (!m.fin && m.f >= 0) { const r = Math.hypot(m.x - x, (y - 4 - m.y) * 1.15); if (r < 32) s -= (34 - r) * 20; }
        }
        for (const m of E.minas) if (!m.fin && m.f < 0 && Math.hypot(m.x - x, (m.y - y) * 1.3) < 16) s -= 260;
      }
      if (k >= 0 && !J.libre(E.x + vx * 4, E.y + vy * 4)) s -= 25;
      const nx = E.x + vx * 9, ny = E.y + vy * 9;
      const av = aqui - lee(nx, ny);
      s += av * (E.arena ? 14 : o.apuro ? 34 : 22);
      if (!fin) {
        const b = blanco(E, E.x + vx * 3, E.y + vy * 3, d);
        if (b) s += (E.muni === 0 ? 10 : 46) + (175 - b.a) * 0.12;
        for (const e of E.en) if (vivo(e)) { const r = Math.hypot(e.x - nx, e.y - ny); if (r < 34) s -= (34 - r) * 2; }
      }
      if (d === E.d) s += 5;
      if (k < 0) s -= quieto > 40 ? 40 : 4;
      if (s > mejor) { mejor = s; el = k; }
    }
    if (el >= 0) {
      const [vx, vy] = VEC[el];
      if (vx > 0.1) T.r = 1; if (vx < -0.1) T.l = 1; if (vy > 0.1) T.d = 1; if (vy < -0.1) T.u = 1;
      quieto = 0;
    } else quieto++;
    if (fin) return;
    const d = el < 0 ? E.d : el, [vx, vy] = VEC[d];
    const b = blanco(E, E.x, E.y, d);
    const saco = E.segs.some((s) => { const x = E.x + vx * 13, y = E.y - 2 + vy * 13; return s.vida > 0 && x > s.x - 2 && x < s.x + s.w + 2 && y > s.y - 2 && y < s.y + s.h + 2; });
    if (b || (saco && d % 4 === 0)) T.f = 1;
    dina--;
    if (dina < 0 && E.dina > (E.arena ? 0 : 1) && !o.sinDina) {
      const x = E.x + vx * 78, y = E.y + vy * 78;
      const n = E.en.filter((e) => vivo(e) && Math.hypot(e.x - x, (e.y - 8 - y) * 1.2) < 28).length;
      if (n >= (E.dina > 4 ? 1 : 2) && !E.en.some((e) => e.est === 'manos' && Math.hypot(e.x - x, e.y - y) < 42)) { J.dina(); dina = 100; }
    }
    // Palanca y botón en pantalla, para los clips "de celular".
    if (o.tactil) {
      const p = document.getElementById('perilla');
      p.style.transform = el < 0 ? '' : `translate(${VEC[el][0] * 36}px,${VEC[el][1] * 36}px)`;
      document.getElementById('bfuego').classList.toggle('on', !!T.f);
    }
  };
};
