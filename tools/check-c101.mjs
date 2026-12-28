/* Checks for the Concrete 101 figure on /onboarding/one-load/ (src/_includes/c101-figure.html): present with or without
   JavaScript and with reduced motion; nothing in it animates; six steps and the caption's statements are there; labels
   readable and not overlapping at 1440, replaced by the numbered list at 390; no overflow; keyboard reaches its link;
   dark mode follows the site; axe-core finds nothing. Run "npm run build" first, then "npm run check:c101".
   Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
const need = createRequire(import.meta.url);
const OUT = path.join(import.meta.dirname, '..', '_site');
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4' };
const server = http.createServer((q, r) => {
  let f = path.join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(OUT) || !fs.existsSync(f)) return r.writeHead(404).end();
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), from = m ? +m[1] : 0, to = m && m[2] ? +m[2] : size - 1;
  r.writeHead(m ? 206 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...(m && { 'content-range': `bytes ${from}-${to}/${size}` }) });
  fs.createReadStream(f, { start: from, end: to }).pipe(r);
}).listen(0);
await new Promise(r => server.once('listening', r));
const base = `http://localhost:${server.address().port}`, PAGE = base + '/onboarding/one-load/';
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; if (!c || process.env.VERBOSE) console.log((c ? 'PASS ' : 'FAIL ') + m) };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const open = async o => {
  const c = await b.newContext({ viewport: { width: o.w, height: 900 }, javaScriptEnabled: o.js !== false, reducedMotion: o.rm || 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(PAGE, { waitUntil: 'load' }); return { c, p, errs };
};
for (const js of [false, true]) for (const rm of ['no-preference', 'reduce']) for (const w of [1440, 390]) {
  if (!js && rm === 'reduce') continue;
  const { c, p, errs } = await open({ w, js, rm }), tag = `${js ? 'JS' : 'no-JS'} ${rm} ${w}`;
  await p.evaluate(() => document.querySelector('.c101').scrollIntoView()); await p.waitForTimeout(100);
  const s = await p.evaluate(() => {
    const f = document.querySelector('.c101'), svg = f.querySelector('svg.c101-art');
    return { svg: !!svg, role: svg && svg.getAttribute('role'), title: svg && svg.querySelector('title').textContent, desc: svg && svg.querySelector('desc').textContent.length,
      steps: [...f.querySelectorAll('.c101-steps li')].map(l => l.textContent), cap: f.querySelector('figcaption').textContent,
      anim: document.getAnimations().filter(a => a.effect && a.effect.target && f.contains(a.effect.target)).length,
      hidden: [...f.querySelectorAll('*')].filter(e => getComputedStyle(e).visibility === 'hidden' || /mv-wait/.test(e.getAttribute('class') || '')).length,
      ov: document.documentElement.scrollWidth - innerWidth,
      out: [...f.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.c101-steps') }).length,
      stage: !!document.querySelector('.oo-view') };
  });
  ok(s.svg && s.role === 'img' && s.title && s.desc > 200, `${tag}: figure and its described SVG are in the page`);
  ok(s.steps.length === 6 && /^Store aggregates/.test(s.steps[0]) && /^Load and haul/.test(s.steps[5]), `${tag}: six steps in order`);
  ok(/not to scale/.test(s.cap) && /not a drawing of OpenBatch or Point Edwards equipment/.test(s.cap) && /volumetric/.test(s.cap), `${tag}: caption keeps the conceptual and not-OpenBatch statements`);
  ok(s.anim === 0 && s.hidden === 0, `${tag}: nothing animated or hidden (${s.anim}, ${s.hidden})`);
  ok(s.ov <= 0 && s.out === 0, `${tag}: no horizontal overflow (${s.ov}, ${s.out})`);
  ok(s.stage, `${tag}: the lesson's own picture is still there`);
  if (js) ok(errs.length === 0, `${tag}: no script errors ${errs.join('; ')}`);
  const m = await p.evaluate(() => {
    const svg = document.querySelector('svg.c101-art'), k = svg.getBoundingClientRect().width / 1440;
    const lab = [...svg.querySelectorAll('#c-labels text')].filter(t => t.getBoundingClientRect().width > 0), sz = lab.map(t => parseFloat(getComputedStyle(t).fontSize) * k);
    const bx = lab.map(t => t.getBoundingClientRect()); let lap = 0;
    for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { const a = bx[i], c = bx[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) lap++ }
    const mk = [...svg.querySelectorAll('.mk circle')].map(c => c.getBoundingClientRect().width), li = parseFloat(getComputedStyle(document.querySelector('.c101-steps li')).fontSize);
    return { n: lab.length, min: Math.min(...sz), lap, mk: Math.min(...mk), li, listShown: document.querySelector('.c101-steps').getBoundingClientRect().width > 10 };
  });
  if (w === 1440) { ok(m.n === 12 && m.min >= 12, `${tag}: labels on the drawing render at ${m.min.toFixed(1)}px or more (>= 12)`); ok(m.lap === 0, `${tag}: labels do not overlap (${m.lap})`) }
  else ok(m.n === 0 && m.listShown && m.li >= 16, `${tag}: drawing labels give way to the numbered list at ${m.li}px`);
  ok(m.mk >= 20, `${tag}: step markers ${m.mk.toFixed(1)}px across (>= 20)`);
  await c.close();
}
// keyboard: Tab from the lesson's side panel reaches the figure's source link with a visible focus ring
for (const w of [1440, 390]) {
  const { c, p } = await open({ w }); await p.focus('.oo-side a'); let hit = null;
  for (let i = 0; i < 40 && !hit; i++) { await p.keyboard.press('Tab'); hit = await p.evaluate(() => { const e = document.activeElement; if (!e.closest('.c101')) return null; const s = getComputedStyle(e); return { t: e.textContent, ring: s.outlineStyle !== 'none' || s.boxShadow !== 'none' } }) }
  ok(hit && /NRMCA/.test(hit.t) && hit.ring, `keyboard ${w}: reaches "${hit && hit.t}" with a visible focus ring`); await c.close();
}
// dark mode follows the site
{ const fill = async dark => { const { c, p } = await open({ w: 1440, dark }); const v = await p.evaluate(() => getComputedStyle(document.querySelector('#c-truck .f-cab')).fill); await c.close(); return v };
  const l = await fill(false), d = await fill(true); ok(l !== d, `dark mode: drawing colours change (${l} -> ${d})`) }
// axe-core, the repo's own copy
const axe = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8');
for (const dark of [false, true]) for (const w of [1440, 390]) {
  const { c, p } = await open({ w, dark }); await p.addScriptTag({ content: axe });
  const r = await p.evaluate(async () => { const r = await axe.run({ include: [['.c101']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }); return { v: axe.version, bad: r.violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`) } });
  ok(r.bad.length === 0, `axe ${r.v} ${dark ? 'dark' : 'light'} ${w}: ${r.bad.length} violations ${r.bad.join(' | ')}`); await c.close();
}
await b.close(); server.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
