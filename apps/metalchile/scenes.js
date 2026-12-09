// Escenas propias de MetalChile: afiche de un show y agenda de la semana.
import { appear, clamp, easeOut, el, rich } from '/engine/lib.js';
import { brandbar } from '/engine/scenes.js';

const titleSize = (t) => (t.length <= 10 ? 190 : t.length <= 16 ? 150 : t.length <= 24 ? 120 : t.length <= 34 ? 100 : 84);

export const SCENES = {
  // La app funcionando de verdad: un trozo de la grabación de pantalla dentro de un teléfono.
  // s.from: segundo de la grabación donde empieza; s.rate: velocidad; s.cont: sigue el teléfono de la escena anterior.
  phonevid(root, s, brand) {
    root.classList.add('dark', 'phonevid');
    brandbar(root, brand);
    const label = el('div', 'pvlabel', root, rich(s.label));
    const phone = el('div', 'pvphone', root);
    const video = el('video', '', phone);
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = s.src;
    return (t) => {
      appear(label, t, s.first ? -0.3 : 0.05, 0.4, 26);
      if (!s.cont) appear(phone, t, s.first ? -0.3 : 0.1, 0.5, 80);
      const want = Math.max(0, (s.from || 0) + t * (s.rate || 1));
      if (Math.abs(video.currentTime - want) < 0.001) return null;
      return new Promise((ok) => {
        video.addEventListener('seeked', ok, { once: true });
        video.currentTime = want;
      });
    };
  },


  // Un show: foto de fondo, nombre gigante, fecha, recinto y la cuenta regresiva.
  poster(root, s, brand) {
    root.classList.add('dark', 'poster');
    if (s.image) {
      const bg = el('div', 'bgimg', root);
      bg.style.backgroundImage = `url(${s.image})`;
    }
    el('div', 'shade', root);
    brandbar(root, brand);
    const box = el('div', s.image ? 'pbox' : 'pbox nophoto', root);
    const kicker = s.kicker ? el('div', 'kicker', box, rich(s.kicker)) : null;
    const photo = s.image ? el('div', 'photo', box) : null;
    if (photo) photo.style.backgroundImage = `url(${s.image})`;
    const title = el('div', 'ptitle', box, rich(s.title));
    title.style.fontSize = `${s.size || titleSize(s.title.replace(/\*/g, ''))}px`;
    const meta = el('div', 'pmeta', box);
    const rows = s.rows.map((r) => el('div', r[2] ? `prow ${r[2]}` : 'prow', meta, `<i>${r[0]}</i><span>${rich(r[1])}</span>`));
    const stamp = s.stamp ? el('div', 'stamp', root, rich(s.stamp)) : null;
    return (t) => {
      if (kicker) appear(kicker, t, s.first ? -0.3 : 0.05, 0.4, 20);
      if (photo) {
        const p = easeOut((t - 0.1) / 0.7);
        photo.style.opacity = p;
        photo.style.transform = `scale(${1.08 - 0.08 * p + t * 0.006})`;
      }
      appear(title, t, s.first ? -0.3 : 0.25, 0.45, 40);
      rows.forEach((r, i) => appear(r, t, 0.7 + i * 0.22, 0.4, 24));
      if (stamp) {
        const p = easeOut((t - 1.4) / 0.35);
        stamp.style.opacity = clamp(p * 1.2);
        stamp.style.transform = `rotate(-8deg) scale(${1.6 - 0.6 * p})`;
      }
    };
  },

  // Lista de shows con bloque de fecha, igual que la cartelera de la app.
  agenda(root, s, brand) {
    root.classList.add('dark');
    brandbar(root, brand);
    const box = el('div', 'agenda', root);
    const title = el('h2', '', box, rich(s.title));
    const rows = s.items.map((it) => {
      const row = el('div', 'arow', box);
      el('div', 'adate', row, `<small>${it.dow}</small><b>${it.day}</b><small class="mon">${it.mon}</small>`);
      el('div', 'atext', row, `<b>${rich(it.title)}</b><span>${rich(it.where)}</span>`);
      return row;
    });
    const more = s.more ? el('div', 'amore', box, rich(s.more)) : null;
    return (t, dur) => {
      appear(title, t, s.first ? -0.3 : 0.1, 0.45, 30);
      const span = Math.min(0.55, (dur * 0.55) / rows.length);
      rows.forEach((r, i) => appear(r, t, 0.5 + i * span, 0.4, 30));
      if (more) appear(more, t, 0.6 + rows.length * span, 0.4, 20);
    };
  },
};

// Estilos de estas escenas (se inyectan una vez).
const css = document.createElement('style');
css.textContent = `
.poster .bgimg { position: absolute; inset: -60px; background-size: cover; background-position: center; filter: blur(38px) saturate(1.2) brightness(.55); }
.poster .shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,11,12,.35) 0%, rgba(11,11,12,.55) 45%, rgba(11,11,12,.92) 75%, #0b0b0c 100%); }
.pbox { position: absolute; left: 70px; right: 70px; top: 350px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.pbox.nophoto { top: 520px; }
.kicker { display: inline-block; padding: 14px 34px; border-radius: 999px; background: var(--accent); color: #fff; font-weight: 800; font-size: 44px; letter-spacing: 1px; text-transform: uppercase; }
.photo { margin-top: 40px; width: 940px; height: 560px; border-radius: 36px; background-size: cover; background-position: center 30%; box-shadow: 0 30px 80px rgba(0,0,0,.6); }
.ptitle { margin-top: 44px; font-family: var(--font-display); text-transform: uppercase; line-height: .98; color: #fff; text-wrap: balance; text-shadow: 0 6px 30px rgba(0,0,0,.6); }
.pmeta { margin-top: 36px; display: flex; flex-direction: column; gap: 16px; align-items: center; }
.prow { display: flex; gap: 18px; align-items: baseline; font-size: 46px; font-weight: 700; color: rgba(255,255,255,.92); }
.prow i { font-style: normal; }
.prow.old span { text-decoration: line-through; text-decoration-thickness: 5px; text-decoration-color: var(--accent); color: rgba(255,255,255,.55); }
.stamp { position: absolute; right: 60px; top: 1260px; padding: 18px 34px; border: 8px solid var(--accent); border-radius: 20px; color: #fff; background: rgba(224,38,47,.85); font-family: var(--font-display); font-size: 92px; text-transform: uppercase; line-height: 1; }
.agenda { position: absolute; left: 70px; right: 70px; top: 360px; height: 1160px; display: flex; flex-direction: column; justify-content: center; }
.agenda h2 { font-family: var(--font-display); text-transform: uppercase; font-weight: 400; font-size: 110px; line-height: 1; margin-bottom: 44px; }
.arow { display: flex; align-items: center; gap: 30px; padding: 22px 28px; margin-bottom: 18px; border-radius: 30px; background: rgba(255,255,255,.07); }
.adate { flex: none; width: 120px; text-align: center; line-height: 1; }
.adate small { display: block; font-size: 28px; font-weight: 600; color: #9a9aa1; }
.adate small.mon { color: var(--accent); font-weight: 800; margin-top: 6px; }
.adate b { display: block; font-size: 64px; font-weight: 800; margin-top: 4px; }
.atext b { display: block; font-size: 46px; font-weight: 800; line-height: 1.1; text-wrap: balance; }
.atext span { display: block; margin-top: 6px; font-size: 34px; color: #9a9aa1; }
.amore { margin-top: 18px; text-align: center; font-size: 40px; font-weight: 700; color: var(--em-dark); }
`;
document.head.appendChild(css);
