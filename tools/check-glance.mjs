/* Checks for "Phase I at a glance" on the home page (DESIGN.md): every figure, note, label and status matches
   OB.phase1.kpis exactly, with or without JavaScript and with reduced motion; nothing in the section animates or waits
   to be revealed; the chart is legible and its labels don't collide; no overflow at 1440 and 390; keyboard order and
   focus; links resolve; axe-core finds nothing in light or dark. Run "npm run build" first, then "npm run check:glance".
   Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
const need = createRequire(import.meta.url), repo = path.join(import.meta.dirname, '..');
const OUT = path.join(repo, '_site');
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
const base = `http://localhost:${server.address().port}`;
// the source of truth: data.js as committed
const ctx = { window: {} }; ctx.self = ctx.window; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(repo, 'src/js/data.js'), 'utf8') + ';this.__OB=(typeof OB!=="undefined"?OB:window.OB)', ctx);
const OB = ctx.__OB, K = OB.phase1.kpis;
const plain = s => s.replace(/\*/g, '').replace(/[|\n]/g, ' ').replace(/\s+/g, ' ').trim();
const CHART = ['1,470', '2,220*', '3,110*', '4,050*', 'Study target', '4,000', 'Age, days', 'psi', '7', '14', '28', '59'];
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; if (!c || process.env.VERBOSE) console.log((c ? 'PASS ' : 'FAIL ') + m) };
const axeSrc = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8');

async function page(b, o) {
  const c = await b.newContext({ viewport: { width: o.w, height: 900 }, javaScriptEnabled: o.js !== false, reducedMotion: o.rm || 'no-preference', colorScheme: o.dark ? 'dark' : 'light' });
  if (o.js !== false) await c.addInitScript(() => { try { sessionStorage.obOpening = 1 } catch (e) { } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + '/', { waitUntil: 'load' });
  // the other results sit in a fold, so open it the way a visitor does; this also works without JavaScript
  await p.click('.gl-more>summary'); return { c, p, errs };
}
const dataCheck = async (p, tag) => {
  const got = await p.evaluate(() => [...document.querySelectorAll('#homeKpis [aria-describedby]')].map(b => {
    const id = b.getAttribute('aria-describedby'), host = b.closest('.gl-row,.gl-sx');
    return { id, v: b.parentElement.innerText, vtxt: [...b.parentElement.querySelectorAll('b')].map(x=>[...x.childNodes].map(n=>n.textContent).join(' ')).join(' '), s: document.getElementById(id).textContent, l: host.querySelector('.l').textContent, t: host.querySelector('.tag').textContent }
  }));
  // strength has two <b> with the same describedby: merge
  const by = {}; got.forEach(g => { (by[g.id] = by[g.id] || { ...g, vtxt: '' }).vtxt += ' ' + g.vtxt });
  ok(Object.keys(by).length === K.length, `${tag}: all ${K.length} results present`);
  K.forEach((k, i) => {
    const g = by['kn' + i]; if (!g) return ok(false, `${tag}: result ${i} missing`);
    const v = plain(g.vtxt.replace(/\(under review\)/g, '')), want = plain(k.v);
    ok(v === want, `${tag}: value "${want}"`);
    ok(plain(g.s.replace(/\(under review\)/g, '').replace(k.go ? k.go[1] : '\u0000', '')) === plain(k.s), `${tag}: note for ${k.l}`);
    ok(g.l === k.l, `${tag}: label "${k.l}"`);
    ok(g.t === OB.tags[k.t][1], `${tag}: status "${OB.tags[k.t][1]}" for ${k.l}`);
    const stars = (k.v.match(/\*/g) || []).length + (k.s.match(/\*/g) || []).length, sr = ((g.vtxt + g.s).match(/\(under review\)/g) || []).length;
    ok(stars === sr, `${tag}: ${stars} under-review mark(s) kept for ${k.l}`);
  });
  ok(await p.evaluate(() => !!document.querySelector('#homeKpis a[href="/research/library/MTC-CC-000001-04/"]')), `${tag}: Test record link kept`);
  const ct = await p.evaluate(() => [...document.querySelectorAll('#rzChart svg text')].map(t => t.textContent));
  CHART.forEach(x => ok(ct.includes(x), `${tag}: chart label ${x}`));
  ok(await p.evaluate(() => /reported 4,050 psi at 59 days/.test(document.querySelector('#rzChart desc').textContent)), `${tag}: chart description keeps "reported 4,050 psi at 59 days"`);
  ok(await p.evaluate(() => !/4,505/.test(document.querySelector('#projects').textContent)), `${tag}: withdrawn 4,505 psi not shown`);
};

await (async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
  // 1. no JavaScript
  for (const w of [1440, 390]) { const { c, p } = await page(b, { w, js: false }); await dataCheck(p, `no-JS ${w}`); await c.close() }
  // 2. JS on, motion allowed and reduced: values true and fully visible immediately, nothing animating
  for (const rm of ['no-preference', 'reduce']) for (const w of [1440, 390]) {
    const { c, p, errs } = await page(b, { w, rm }); const tag = `JS ${rm} ${w}`;
    await dataCheck(p, tag);
    await p.evaluate(() => document.querySelector('.gl-top').scrollIntoView()); await p.waitForTimeout(80);
    const st = await p.evaluate(() => {
      const sec = [document.querySelector('.gl-top'), document.querySelector('#homeKpis')];
      const inS = n => n && sec.some(s => s.contains(n));
      const anim = document.getAnimations().filter(a => inS(a.effect && a.effect.target)).length;
      const hidden = [...document.querySelectorAll('.gl-top, .gl-top *, #homeKpis, #homeKpis *')].filter(e => { const s = getComputedStyle(e); return +s.opacity < 1 || s.visibility === 'hidden' || /mv-wait|mv-chart/.test(e.getAttribute('class') || '') }).length;
      return { anim, hidden, nf: document.querySelectorAll('number-flow').length, rz: !!document.querySelector('#rzAgain') }
    });
    ok(st.anim === 0, `${tag}: no animations in the section (${st.anim})`); ok(st.hidden === 0, `${tag}: nothing faded or hidden (${st.hidden})`);
    ok(st.nf === 0 && !st.rz, `${tag}: no count-up or Replay`); ok(errs.length === 0, `${tag}: no script errors ${errs.join('; ')}`);
    // overflow
    const ov = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('#projects *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('[aria-hidden=true],.sr') }).map(e => e.tagName + '.' + e.className).slice(0, 5) }));
    ok(ov.doc <= 0 && ov.out.length === 0, `${tag}: no horizontal overflow ${JSON.stringify(ov)}`);
    // chart legibility: smallest rendered text size
    const fs_ = await p.evaluate(() => { const s = document.querySelector('#rzChart svg'), k = s.getBoundingClientRect().width / 520; return Math.min(...[...s.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize) * k)) });
    ok(fs_ >= 10, `${tag}: smallest chart label renders at ${fs_.toFixed(1)}px (>= 10)`);
    const lap = await p.evaluate(() => { const ts = [...document.querySelectorAll('#rzChart svg text')].map(t => t.getBoundingClientRect()); let n = []; for (let i = 0; i < ts.length; i++)for (let j = i + 1; j < ts.length; j++) { const a = ts[i], c = ts[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) n.push(i+'/'+j) } return n.length?n.join(',')+' '+n.map(x=>x.split('/').map(k=>document.querySelectorAll('#rzChart svg text')[k].textContent).join('×')).join(','):0 });
    ok(lap === 0, `${tag}: chart labels do not overlap each other (${lap})`);
    await c.close();
  }
  // 3. keyboard: Tab reaches every link in the section in document order, with a visible focus ring
  for (const w of [1440, 390]) {
    const { c, p } = await page(b, { w }); const want = await p.evaluate(() => [...document.querySelectorAll('#homeKpis :is(a, summary), #homeKpis ~ .cta a, #homeKpis ~ .cta button')].map(a => a.textContent.trim()));
    await p.focus('#projects .proj a, #projects a'); const seen = [];
    for (let i = 0; i < 60 && seen.length < want.length; i++) {
      await p.keyboard.press('Tab');
      const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); const inside = e.closest('#homeKpis') || e.closest('.cta') && document.querySelector('#homeKpis').nextElementSibling.contains(e); return inside ? { t: e.textContent.trim(), ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== 'none' } : null });
      if (f) { seen.push(f.t); ok(f.ring, `keyboard ${w}: visible focus on "${f.t}"`) }
    }
    ok(JSON.stringify(seen) === JSON.stringify(want), `keyboard ${w}: order ${JSON.stringify(seen)}`); await c.close();
  }
  // 4. links in the section resolve
  { const { c, p } = await page(b, { w: 1440 }); const hrefs = await p.evaluate(() => [...new Set([...document.querySelectorAll('#projects a[href]')].map(a => a.getAttribute('href')))]);
    for (const h of hrefs) { if (!h.startsWith('/')) { ok(true, `link ${h} (external, not fetched)`); continue } const r = await p.request.get(base + h.split('#')[0]); ok(r.status() === 200, `link ${h} -> ${r.status()}`) } await c.close() }
  // 5. axe-core 4.14.1 (the repo's own copy), light and dark, both widths
  for (const dark of [false, true]) for (const w of [1440, 390]) {
    const { c, p } = await page(b, { w, dark }); await p.addScriptTag({ content: axeSrc });
    const r = await p.evaluate(async () => { const r = await axe.run({ include: [['.gl-top'], ['#homeKpis'], ['#homeKpis + .cta']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }); return { v: axe.version, bad: r.violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`), inc: r.incomplete.map(v => v.id) } });
    ok(r.bad.length === 0, `axe ${r.v} ${dark ? 'dark' : 'light'} ${w}: ${r.bad.length} violations ${r.bad.join(' | ')}${r.inc.length ? ' [needs review: ' + r.inc.join(',') + ']' : ''}`); await c.close();
  }
  await b.close(); server.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
