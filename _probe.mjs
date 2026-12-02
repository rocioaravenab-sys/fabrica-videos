import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--no-sandbox','--allow-file-access-from-files'] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto('file:///home/claude/fv/apps/miheroepixel/sitio/index.html');
await new Promise(r=>setTimeout(r,1000));
const info = await p.evaluate(() => {
  const y = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top + scrollY), Math.round(r.height)]; };
  return { H: document.body.scrollHeight, h2: [...document.querySelectorAll('h2,legend,h1')].map(e => e.textContent.slice(0,30)+' @'+Math.round(e.getBoundingClientRect().top+scrollY)), photo: y('#heroPhoto'), small: y('#heroSmall'), big: y('#heroBig'), prev: [...document.querySelectorAll('button')].map(b=>b.textContent.slice(0,30)+' @'+Math.round(b.getBoundingClientRect().top+scrollY)) };
});
console.log(JSON.stringify(info,null,1));
for (const s of [0, 900, 1800]) { await p.evaluate(s=>scrollTo(0,s), s); await new Promise(r=>setTimeout(r,200)); await p.screenshot({ path: `/tmp/claude-0/m${s}.png` }); }
await b.close();
