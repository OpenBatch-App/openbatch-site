/* Opens the built site in a real browser at three sizes and checks what the build can't see: accessibility rules (axe-core),
   pages wider than the screen, scripts that fail, and the ways through the menu. Nothing is sent: only _site/ is reachable.
   Run "npm run build" first, then "npm run check". "npm run check pages" or "npm run check ways" runs half of it. ONLY="words from a name" runs just the ways whose names match. Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
const need = createRequire(import.meta.url), axe = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8'), menu = need('../src/_data/menu.json');
const part = process.argv[2];
const OUT = path.join(import.meta.dirname, '..', '_site');
const TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4' };
const server = http.createServer((q, r) => {
  let f = path.join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(OUT) || !fs.existsSync(f)) return r.writeHead(404).end();
  const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), from = m ? +m[1] : 0, to = m && m[2] ? +m[2] : size - 1;
  r.writeHead(m ? 206 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...(m && { 'content-range': `bytes ${from}-${to}/${size}` }) });
  fs.createReadStream(f, { start: from, end: to }).pipe(r);
}).listen(0);
await new Promise(r => server.once('listening', r));
const at = `http://localhost:${server.address().port}`;
/* every page in the menu, and one of each kind that is made from records */
const pages = [...new Set(['/', '/search/', ...menu.flatMap(m => [m.url, ...m.links.map(l => l[1].split('#')[0])]),
  '/presentations/why-on-site/', '/terms/water-cement-ratio/', '/opennews/washington-blended-cement-report-2026/', '/map/#help', '/map/#hiring', '/map/#add', '/map/#bellevue-600', '/calendar/past/', '/site-reach/', '/pour-count/', '/joint-plan/', '/ticket-water/', '/surface-watch/', '/break-check/', '/yield-check/', '/waste-watch/', '/trial-ready/', '/mix-compare/', '/dose-convert/', '/workability-track/', '/cold-watch/', '/pour-pulse/', '/carbon-budget/', '/spec-lens/', '/slope-check/', '/test-clock/', '/maturity-track/', '/binder-balance/', '/mix-cost/', '/widgets/', '/research/questions/OB-RQ-004/', '/research/library/OB-DS-PE1/', '/research/binders/lc3/', '/research/binders/sulfated-slag/', '/research/programs/alternative-binders/', '/research/opportunities/OB-RO-001/', '/open-scm/coal-ash/', '/open-scm/calcined-clay/', '/terms/product-category-rules/', '/onboarding/record/', '/onboarding/stay-safe/', '/onboarding/why-it-hardens/', '/onboarding/the-mix/', '/onboarding/whats-next/'])];
/* and one news brief, once there is one */
for (const d of fs.readdirSync(path.join(OUT, 'opennews'), { withFileTypes: true })) if (fs.existsSync(path.join(OUT, 'opennews', d.name, 'index.html'))) { pages.push(`/opennews/${d.name}/`, '/videos/slump/'); break }
const bad = [], browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const context = async (width, height, colorScheme = 'light') => {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', colorScheme });
  await c.route(u => u.origin !== at, r => r.abort());
  return c;
};
const visit = async (c, url, width) => {
  const p = await c.newPage(), say = m => bad.push(`${url} at ${width}px  ${m}`);
  p.on('pageerror', e => say(`script failed: ${e.message}`));
  await p.goto(at + url); await p.waitForTimeout(url === '/platform/' || url.startsWith('/map/') ? 2500 : 400);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) say(`is ${wide}px wider than the screen`);
  /* a picture with width and height in its tag needs height:auto in the CSS, or it keeps its full-size height in a narrow column */
  for (const m of await p.evaluate(() => [...document.querySelectorAll('img[width][height]')].filter(i => { const w = i.offsetWidth, h = i.offsetHeight, aw = +i.getAttribute('width'), ah = +i.getAttribute('height'); return w && h && Math.abs(h - ah) < 2 && w < aw * .8 }).map(i => `${i.getAttribute('src')} is ${i.offsetWidth} by ${i.offsetHeight}`))) say(`a picture is stretched tall: ${m}`);
  await p.evaluate(axe);
  /* left out on purpose: the big faded numerals on Speaking are decoration, and the two calendars' "Jan 9" month buttons are read as "January 2027, 9 events" */
  const found = await p.evaluate(() => axe.run({ exclude: [['.ap-no'], ['#ocMonths'], ['#opMonths']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], resultTypes: ['violations'] }));
  for (const v of found.violations) say(`${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} place${v.nodes.length > 1 ? 's' : ''}, first ${v.nodes[0].target.join(' ')}`);
  await p.close();
};
if (part !== 'ways') await Promise.all([[390, 844], [768, 1024], [1440, 900]].map(async ([w, h]) => { const c = await context(w, h), left = [...pages]; await Promise.all([1, 2].map(async () => { while (left.length) await visit(c, left.shift(), w) })); await c.close() }));
/* and once more as a phone set to dark mode shows them: text must stay readable. A section that is always light needs color-scheme:light beside its background. */
if (part !== 'ways') { const c = await context(390, 844, 'dark'), left = [...pages]; await Promise.all([1, 2, 3, 4].map(async () => { while (left.length) { const url = left.shift(), p = await c.newPage(); await p.goto(at + url); await p.waitForTimeout(400); await p.evaluate(axe);
  const f = await p.evaluate(() => axe.run({ exclude: [['.ap-no']] }, { runOnly: ['color-contrast'], resultTypes: ['violations'] })); for (const v of f.violations) bad.push(`${url} in dark mode  ${v.help}, ${v.nodes.length} place${v.nodes.length > 1 ? 's' : ''}, first ${v.nodes[0].target.join(' ')}`); await p.close() } })); await c.close() }

/* the ways through the site */
const step = async (name, width, url, run) => { if (part === 'pages' || process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return; const c = await context(width, 900), p = await c.newPage(); try { await p.goto(at + url); await p.waitForTimeout(400); if (!await run(p)) bad.push(`${name}  didn't work`) } catch (e) { bad.push(`${name}  ${e.message.split('\n')[0]}`) } await c.close() };
await step('A menu panel opens with the Tab key and Escape closes it', 1440, '/', async p => {
  const panel = p.locator('.links .dd .ddm').first(); await p.locator('.links .dd > a').first().focus();
  const open = await panel.isVisible(); await p.keyboard.press('Escape'); return open && !await panel.isVisible() });
await step('The phone menu reaches OpenBinder', 390, '/', async p => {
  await p.click('#menuBtn'); await p.click('.drawer summary:has-text("Materials")'); await p.click('.drawer a[href="/research/binders/"]'); await p.waitForURL('**/research/binders/'); return true });
for (const [url, pill] of [...menu.flatMap(m => m.row.filter(r => !r[1].includes('#')).map(r => [r[1], r[0]])), ['/site-reach/', 'OpenWidgets'], ['/pour-count/', 'OpenWidgets'], ['/calendar/past/', 'OpenCalendar'], ['/research/questions/OB-RQ-004/', 'OpenQuestions']])
  await step(`The row under the menu marks "${pill}" on ${url}`, 390, url, p => p.evaluate(t => { const rows = document.querySelectorAll('.rsub,.smr'), on = [...document.querySelectorAll(':is(.rsub,.smr) [aria-current]')], b = on[0].getBoundingClientRect(); return rows.length === 1 && on.length === 1 && on[0].textContent === t && b.top < 160 && b.left >= 0 && b.right <= innerWidth }, pill));
for (const w of [1241, 1280, 1366, 1440])
  await step(`The logo and search keep clear of the menu at ${w}px`, w, '/field/', p => p.evaluate(() => { const box = s => document.querySelector('.nav ' + s).getBoundingClientRect(), m = box('.links'); return m.width > 0 && m.left - box('.logo svg').right >= 12 && box('.nsearch').left - m.right >= 12 }));
for (const url of ['/', '/roadways/', '/field/', '/products/'])
  await step(`Every jobsite clip plays exactly over its photograph on ${url}`, 1440, url, async p => { await p.emulateMedia({ reducedMotion: 'no-preference' }); const clips = await p.$$('[data-loop]');
    for (const f of clips) { await f.scrollIntoViewIfNeeded(); await p.waitForFunction(f => { const v = f.querySelector('video'), a = v?.getBoundingClientRect(), b = f.getBoundingClientRect(); return v && !v.paused && v.currentTime > .2 && ['left', 'top', 'width', 'height'].every(k => Math.abs(a[k] - b[k]) < 3) }, f, { timeout: 8000 }) }
    return clips.length > 0 });
const brief = pages.find(u => /^\/opennews\/./.test(u));
for (const w of [390, 1440]) await step(`The share panel opens on a news brief, passes the accessibility rules, copies the link and gives the focus back (${w}px)`, w, brief, async p => {
  await p.click('.shl [data-share]'); await p.waitForSelector('.shk[open]'); await p.evaluate(axe);
  const found = await p.evaluate(() => axe.run('.shk', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then(r => r.violations.map(v => v.id))); if (found.length) throw new Error(found.join(', '));
  const url = 'https://openbatch.app' + brief, to = await p.$$eval('.shk [data-way]', a => a.map(x => decodeURIComponent(x.href))); if (to.length !== 7 || !to.every(t => t.includes(url))) return false;
  await p.click('.shk [data-copy]'); await p.waitForFunction(() => document.querySelector('.shk-say').textContent === 'Link copied.');
  await p.click('.shk [data-qr]'); await p.waitForSelector('.shk-qr svg'); await p.keyboard.press('Escape');
  return p.evaluate(() => !document.querySelector('.shk').open && document.activeElement.matches('.shl [data-share]')) });
for (const [url, open, has] of [['/map/#bellevue-600', '#detail [data-share]', '/map/#bellevue-600'], ['/map/', '.smr .shb', '/map/'], ['/platform/', '.smr .shb', '/platform/'], ['/calendar/', '.oc-e:not([hidden]) .oc-sh', '/calendar/#event-'], ['/videos/', '.vd-sh button', '/videos/'], ['/field/', '.rsub .shb', '/field/'], ['/', '.futil [data-share]', '/']])
  await step(`Share on ${url} gives the right link (${open})`, 1440, url, async p => { await p.locator(open).first().click(); await p.waitForSelector('.shk[open]'); return (await p.inputValue('#shkU')).startsWith('https://openbatch.app' + has) });
await step('The skip link moves to the page', 1440, '/research/', async p => { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); return p.evaluate(() => document.activeElement.id === 'main') });
for (const cat of await (async () => { const p = await browser.newPage(); await p.goto(at + '/get-involved/'); const v = await p.$$eval('#f-cat option', o => o.map(x => x.value).filter(Boolean)); await p.close(); return v })())
  await step(`The form opens on "${cat}" from a link`, 1440, `/get-involved/?for=${cat}#join`, p => p.evaluate(c => document.getElementById('f-cat').value === c, cat));
for (const w of [390, 1440]) await step(`The globe turns to the next story and links to it (${w}px)`, w, '/opennews/', async p => { await p.locator('#onGlobe').scrollIntoViewIfNeeded(); await p.waitForSelector('#onGlobe.on'); const now = () => p.evaluate(() => { const s = [...document.querySelectorAll('#onPlaces li:not([hidden])')], c = document.querySelector('#onGlobe canvas'); return [s.length, s[0].querySelector('a').getAttribute('href'), c.toDataURL()] }), a = await now(); await p.click('#onGlobe [data-turn="1"]'); await p.waitForTimeout(300); const b = await now(); return a[0] === 1 && b[0] === 1 && a[1] !== b[1] && a[2] !== b[2] && /^\/opennews\/.+\/$/.test(b[1]) });
for (const w of [390, 1440]) await step(`A reader can send a correction on a news story (${w}px)`, w, '/opennews/', async p => {
  const sent = []; await p.route('https://api.web3forms.com/**', r => { sent.push(r.request().postDataJSON()); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":true}' }) });
  await p.locator('.on-list h3 a').first().click(); await p.waitForSelector('#tellForm');
  await p.click('#tellForm [type=submit]'); if (sent.length || await p.getAttribute('#t-msg', 'aria-invalid') !== 'true') return false;
  await p.fill('#t-msg', 'The plant opened in May.'); await p.fill('#t-email', 'reader@example.com'); await p.click('#tellForm [type=submit]');
  await p.waitForFunction(() => /Thank you/.test(document.getElementById('tellOut').textContent));
  return sent.length === 1 && /^OpenNews \/ A correction \/ ON-/.test(sent[0].subject) && /\/opennews\/.+\//.test(sent[0].Page) && sent[0].message === 'The plant opened in May.';
});
for (const url of ['/opennews/', '/']) await step(`The still ticker opens on its first story, for people who ask for less motion (${url})`, 390, url, p => p.evaluate(() => { const s = document.querySelector('.on-tape scrolling-content').getBoundingClientRect(), a = document.querySelector('.on-tape scrolling-item a').getBoundingClientRect(); return Math.abs(a.left - s.left) < 2 }));
await step('The OpenNews photographs change with their credits, and Pause holds them', 390, '/opennews/', async p => { const on = () => p.evaluate(() => { const i = document.querySelector('.on-art .on'), c = document.querySelector('.on-credit .on'); return [i.alt, i.naturalWidth > 0, c.textContent, document.querySelectorAll('.on-art .on').length] }); const a = await on(), n = await p.evaluate(() => document.querySelectorAll('.on-art img').length); if (!await p.evaluate(() => document.querySelector('[data-pause]').hidden)) return false; const got = new Set([a[0]]); for (let i = 1; i < n; i++) { const was = (await on())[0]; await p.click('[data-next]'); await p.waitForFunction(w => document.querySelector('.on-art .on').alt !== w, was); const b = await on(); if (!b[1] || b[3] !== 1 || !/Photo: .+ color adjusted/.test(b[2])) return false; got.add(b[0]) } await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.click('[data-pause]:not([hidden])'); return got.size === n && await p.evaluate(() => document.querySelector('.on-art').classList.contains('held')) });
for (const url of ['/opennews/', '/']) await step(`The ticker moves and its Pause button holds it (${url})`, 390, url, async p => { if (!await p.evaluate(() => document.querySelector('.on-tape-b').hidden)) return false; /* still, with no button, for people who ask for less motion */ await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForSelector('.on-tape-b:not([hidden])'); const x = () => p.evaluate(() => document.querySelector('.on-tape scrolling-track').getBoundingClientRect().left); const a = await x(); await p.waitForTimeout(600); const b = await x(); await p.click('.on-tape-b'); await p.mouse.move(5, 5); const c = await x(); await p.waitForTimeout(400); return a !== b && c === await x() });
/* Each story reached with Tab, forward and back, is in view inside the strip: whole when it fits, from its first word when it is wider; on phones always whole. Moving, paused and reduced motion. */
for (const w of [320, 390, 768, 1440]) for (const mode of ['moving', 'paused', 'reduced']) await step(`Tab shows each ticker story in full, or from its start, ${mode}, at ${w}px`, w, '/', async p => {
  await p.emulateMedia({ reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' }); await p.locator('.on-tape').scrollIntoViewIfNeeded();
  if (mode !== 'reduced') { await p.waitForSelector('.on-tape-b:not([hidden])'); if (mode === 'paused') { await p.click('.on-tape-b'); await p.mouse.move(2, 2) } }
  const n = await p.locator('.on-tape scrolling-item:not([data-clone]) a').count(); await p.focus('.on-tape-n');
  const seen = () => p.evaluate(() => { const a = document.activeElement, s = document.querySelector('.on-tape scrolling-content'), b = s.getBoundingClientRect(), r = a.getBoundingClientRect();
    return s.contains(a) && !a.closest('[data-clone]') && (r.width <= b.width || innerWidth <= 560 ? r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1 && a.scrollWidth <= a.clientWidth + 1 : Math.abs(r.left - b.left) <= 1) });
  const keys = [...Array(n).fill('Tab'), ...Array(n - 1).fill('Shift+Tab')];
  for (const k of keys) { await p.keyboard.press(k); await p.waitForTimeout(80); if (!await seen()) return false }
  const href = await p.evaluate(() => document.activeElement.getAttribute('href'));
  await Promise.all([p.waitForURL(u => new URL(u).pathname === href), p.keyboard.press('Enter')]); return n > 1 });
/* On phones, Pause turns the tape into one whole story at a time, full width below the label and the button, and every real story can be scrolled to; Play sets it moving again. */
for (const url of ['/', '/opennews/']) for (const w of [320, 390]) await step(`Pause shows each ticker story whole on a phone (${url}, ${w}px)`, w, url, async p => {
  await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForSelector('.on-tape-b:not([hidden])'); await p.locator('.on-tape').scrollIntoViewIfNeeded(); await p.click('.on-tape-b'); await p.mouse.move(2, 2);
  const ok = await p.evaluate(async () => { const t = document.querySelector('.on-tape'), s = t.querySelector('scrolling-content'), n = t.querySelector('.on-tape-n').getBoundingClientRect(), all = [...s.querySelectorAll('scrolling-item:not([data-clone]) a')];
    if (!t.classList.contains('read') || s.getBoundingClientRect().top < n.bottom - 1 || s.getBoundingClientRect().width < innerWidth - 1 || s.getAttribute('drag') !== 'false') return false;
    for (const a of all) { s.scrollLeft = a.offsetLeft - s.querySelector('scrolling-item').offsetLeft; await new Promise(r => setTimeout(r, 60)); const b = s.getBoundingClientRect(), r = a.getBoundingClientRect();
      if (r.left < b.left - 1 || r.right > b.right + 1 || r.bottom > b.bottom + 1 || a.scrollWidth > a.clientWidth + 1) return false }
    return all.length > 1 && [...s.querySelectorAll('[data-clone]')].every(c => !c.offsetWidth) });
  const x = () => p.evaluate(() => document.querySelector('.on-tape scrolling-track').getBoundingClientRect().left);
  await p.click('.on-tape-b'); await p.waitForTimeout(200); const a = await x(); await p.waitForTimeout(500);
  return ok && a !== await x() && await p.evaluate(() => !document.querySelector('.on-tape').classList.contains('read')) });
await step('A study in the link is chosen', 1440, '/get-involved/?for=data&ref=OB-RO-001#join', p => p.evaluate(() => { const t = document.getElementById('f-topic'); return t.value === 'OB-RO-001' && t.offsetHeight > 0 }));
await step('A library search comes back after a refresh', 1440, '/research/library/', async p => { await p.fill('#lbQ', 'strength'); const n = await p.textContent('#lbCount'); await p.reload(); return await p.inputValue('#lbQ') === 'strength' && await p.textContent('#lbCount') === n });
for (const w of [390, 1440]) await step(`The home page questions show one answer at a time, by click and by arrow key, ${w} wide`, w, '/', async p => { const one = async id => (await p.$$eval('.dx-p', e => e.filter(x => x.offsetHeight).map(x => x.id))).join() === id;
  if (!await one('dx1')) return false; await p.click('#dxt3'); if (!await one('dx3')) return false; await p.keyboard.press('ArrowRight'); return await one('dx4') && await p.evaluate(() => document.activeElement.id) === 'dxt4' });
await step('A link to a folded record opens its part', 390, '/field/#fiber', p => p.evaluate(() => { const r = document.getElementById('fiber'), at = r.getBoundingClientRect(); return r.closest('details').open && at.top >= 0 && at.top < innerHeight }));
await step('A talk fills in the topic on the form', 1440, '/speaking/', async p => { await p.locator('.topic .ask').nth(3).click(); await p.waitForFunction(() => document.getElementById('s-topic').value === '4', null, { timeout: 5000 }); return true });
/* pages that show one part at a time (page-parts/pick.js, page-parts/story.js, shorts-phone/subjects.js, field-guide/guide.js) */
for (const [url, first, next] of [['/why-openbatch/', 'access', 'capacity'], ['/field/', 'record', 'specimens'], ['/carbonlab/', 'water', 'leed'], ['/open-specs/', 'wording', 'roles']]) for (const w of [390, 1440]) await step(`One choice shows at a time on ${url}, and Back returns to it (${w}px)`, w, url, async p => {
  const on = id => p.isVisible('#' + id), y = () => p.evaluate(() => Math.round(document.querySelector('[data-pick]').getBoundingClientRect().top)), key = p.locator(`[data-pick] a[data-show~=${next}]`), was = await on(first) && !await on(next);
  await key.scrollIntoViewIfNeeded(); const a = await y(); await key.click(); const now = !await on(first) && await on(next) && await key.getAttribute('aria-current') === 'true' && Math.abs(await y() - a) < 3; await p.goBack(); await p.waitForFunction(id => !document.getElementById(id).closest('.pk-off'), first); return was && now && !await on(next) });
for (const url of ['/why-openbatch/#trace', '/field/#carbon', '/carbonlab/#ledger', '/open-specs/#carbon-goal']) await step(`A link opens the part it points to (${url})`, 390, url, async p => { await p.waitForTimeout(600); return p.evaluate(() => { const r = document.querySelector(location.hash).getBoundingClientRect(); return r.height > 0 && r.top > -40 && r.top < 500 }) });
for (const w of [390, 1440]) await step(`The pour photographs change with the captions (${w}px)`, w, '/field/', async p => { const li = p.locator('.story li'); await li.nth(3).evaluate(e => { const r = e.getBoundingClientRect(); scrollBy({ top: r.top + r.height / 2 - innerHeight * (innerWidth < 821 ? .72 : .55), behavior: 'instant' }) }); await p.waitForFunction(() => document.querySelectorAll('.story li')[3].classList.contains('on'), null, { timeout: 4000 }); return p.evaluate(() => { const f = [...document.querySelectorAll('.st-stage figure')], r = document.querySelector('.st-stage').getBoundingClientRect(); return f.length === 5 && f[3].classList.contains('on') && f.filter(x => getComputedStyle(x).visibility === 'visible').length === 1 && r.top >= 0 && r.bottom < innerHeight }) });
await step('Every Short has a subject, and choosing one shows only its videos', 390, '/videos/', async p => { const seen = new Set, ids = () => p.$$eval('[data-shorts] .vd', l => l.filter(x => x.offsetHeight).map(x => x.id)), six = (await ids()).length === 6; for (const b of await p.locator('.sf [data-tags]').all()) { await b.click(); const n = await ids(); if (!n.length) return false; n.forEach(i => seen.add(i)) } await p.click('.sf [data-all]'); return six && seen.size === (await ids()).length });
await step('A link to one Short shows it', 390, '/videos/#video-both-say-200', async p => { await p.waitForTimeout(600); return p.evaluate(() => { const r = document.querySelector(location.hash).getBoundingClientRect(); return r.height > 0 && Math.abs(r.top) < 300 }) });
await step('The Field Record guide shows one step at a time on a phone', 390, '/field-record-guide/', async p => { const one = async i => await p.locator('.g-step:visible').count() === 1 && await p.locator('.g-step').nth(i).isVisible(), a = await one(0); await p.click('.g-nav [data-go="1"]'); const b = await one(1); await p.locator('.g-jump button').nth(8).click(); return a && b && await one(8) && (await p.textContent('.g-nav p')).includes('9') });
await step('Choosing an audience shows the talks that suit it, and all eight come back', 1440, '/speaking/', async p => { const n = () => p.locator('.topic:visible').count(), a = await n(); await p.locator('#audience .aud-chips button').nth(1).click(); const b = await n(); await p.click('.tp-all button'); return a === 8 && b === 3 && await n() === 8 });
await step('The scorecard opens on request', 390, '/constructability/', async p => { const was = await p.isVisible('#fci'); await p.click('.fold-tool > summary'); return !was && await p.isVisible('#fci') && await p.evaluate(() => document.getElementById('fci').childElementCount > 0) });
await step('Search results say what kind of page each is', 1440, '/search/?q=strength', async p => { await p.waitForSelector('.sr-k', { timeout: 8000 }); return true });
await step('The flashlight finds a real question', 1440, '/research/', async p => { await p.locator('#stepsScene').scrollIntoViewIfNeeded(); const say = p.locator('a.rs-say'), was = await say.getAttribute('href'); await p.locator('.rs-act').first().click(); const now = await say.getAttribute('href'); return now !== was && fs.existsSync(path.join(OUT, now, 'index.html')) });
await step('The weather slider brings the snow', 390, '/research/', async p => { await p.locator('#rsCold').scrollIntoViewIfNeeded(); await p.locator('#rsCold').fill('100'); await p.waitForFunction(() => +document.getElementById('de-white').getAttribute('opacity') > .9, null, { timeout: 5000 }); return true });
await step('The sample specification shows its pen marks and the note for the clause chosen', 390, '/open-specs/', async p => { await p.locator('.os-sheet').scrollIntoViewIfNeeded(); await p.focus('#osl-min-cement'); await p.keyboard.press('ArrowUp'); await p.waitForFunction(() => document.querySelectorAll('.os-sheet .os-ink path[d^=M]').length >= 7, null, { timeout: 8000 }); return await p.isVisible('#osn-carbon-claim') && !await p.isVisible('#osn-min-cement') });
for (const w of [1440, 390]) await step(`A line worth a second look opens its picture and turns to what to ask, ${w} wide`, w, '/open-specs/', async p => { await p.click('#ol-slump'); await p.waitForFunction(() => document.querySelector('#op-slump .pen').getAttribute('d')); const one = await p.locator('.os-lp:visible').count(), was = await p.isVisible('#op-slump .s-now'); await p.click('#op-slump [data-s=ask]'); return one === 1 && was && await p.isVisible('#op-slump .s-ask') && !await p.isVisible('#op-slump .s-now') });
await step('OpenSpecs reviews the example, keeps a decision and drops both when the text changes', 390, '/open-specs/#master', async p => { await p.click('#osSample'); await p.waitForSelector('.os-f'); const n = await p.locator('.os-f').count(); await p.locator('.os-f').first().locator('[data-c=change]').click(); const w = await p.isVisible('.os-edit textarea'); await p.click('button:has-text("Customize this review")'); await p.locator('#os-about input[value=envision]').check(); const kept = await p.locator('.os-chip2').first().textContent(); await p.fill('#os-text', 'Comply with ACI SPEC-301.'); return n > 12 && w && kept === 'Propose a change' && !await p.isVisible('#osFound') });
for (const [f, where] of [['sample.docx', '2.2 B'], ['sample.pdf', 'page 1, 2.2 A.2']])
  await step(`OpenSpecs reviews ${f} as soon as it is chosen, and sends nothing`, 1440, '/open-specs/', async p => { const out = []; p.on('request', r => { if (r.method() !== 'GET' || !r.url().startsWith(at) && !/^(?:blob|data):/.test(r.url())) out.push(r.url()); }); await p.waitForTimeout(300); out.length = 0;
    await p.setInputFiles('#os-file', `tools/fixtures/openspecs/${f}`); await p.waitForSelector('.os-f', { timeout: 20000 }); const t = await p.locator('.os-list').textContent(); const [d] = await Promise.all([p.waitForEvent('download'), p.click('button:has-text("Download the report")')]);
    const stored = await p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }])); await p.click('button:has-text("Start over")'); return t.includes(where) && d.suggestedFilename() === 'sample-review.docx' && !out.length && !/564|cementitious/.test(stored) && !await p.isVisible('#osFound') });
await step('OpenSpecs takes a dropped file, filters by result and shows what would be sent before anything is', 1440, '/open-specs/', async p => { const t = await p.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File(['2.2 MIXES\nA. Minimum cementitious content: 564 lb per cubic yard.\nB. Slump: 4 inches maximum.'], 'dropped.txt', { type: 'text/plain' })); return d; });
  await p.evaluate(d => { const f = document.getElementById('os-file'); f.files = d.files; f.dispatchEvent(new Event('change', { bubbles: true })); }, t); await p.waitForSelector('.os-f'); const n = await p.locator('.os-f:visible').count(); await p.locator('.os-tile').first().click(); const some = await p.locator('.os-f:visible').count(); await p.click('.os-peek summary'); await p.waitForSelector('.os-peek .os-read p');
  const see = await p.textContent('.os-peek'); return (await p.textContent('#osDropT')).includes('dropped.txt') && some > 0 && some <= n && see.includes('dropped-review.docx') && see.includes('564 lb') && !await p.isVisible('#osPlaceRow') });
await step('OpenSpecs says so when a PDF is only a scan', 390, '/open-specs/', async p => { await p.setInputFiles('#os-file', 'tools/fixtures/openspecs/scan.pdf'); await p.waitForSelector('#osFound .ea-out', { timeout: 20000 }); return (await p.textContent('#osFound')).includes('may be a scan') });
await step('OpenSpecs shows one tool at a time, and links open the right one', 390, '/open-specs/', async p => { const a = await p.isVisible('#osCheck') && !await p.isVisible('#osBuild'); await p.click('.hero a[href="#project"]'); const b = await p.isVisible('#osBuild') && !await p.isVisible('#osCheck'); await p.focus('#osw-project'); await p.keyboard.press('ArrowLeft'); return a && b && await p.isVisible('#osCheck') && p.url().endsWith('#master') });
await step('OpenSpecs drafts a section and saves it for Word', 1440, '/open-specs/#project', async p => { const shut = !await p.isVisible('#osCheck') && !await p.isVisible('#osOut'); await p.check('[name=kind][value=building]'); await p.click('[data-add=Footings]'); await p.click('[data-add="Exterior slab"]'); const c = p.locator('.os-class').nth(1); await c.locator('summary').click(); await p.click('#osExtra > summary');
  await p.selectOption('#os-code', '25'); for (const [k, v] of [['f', 'FD'], ['s', 'S0'], ['w', 'W1'], ['c', 'C2'], ['steel', 'rebar']]) await c.locator(`[data-k=${k}]`).selectOption(v); await c.locator('[data-k=psi]').fill('4000');
  if (!(await p.textContent('#osTodo')).includes('4,000 psi is below the 5,000 psi') || !(await p.textContent('#osDraft')).includes('F2, S0, W1, C2') || !shut) return false;
  await p.check('[name=kind][value=paving]'); const none = !await p.isVisible('#osOut'); await p.check('[name=kind][value=building]'); await p.click('[data-add="Exterior slab"]'); if (!none || await p.locator('.os-class [data-k=psi]').inputValue() !== '4000') return false; /* answers come back with the part */
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#osWord')]); return d.suggestedFilename() === 'OpenSpecs-03-30-00-draft.docx' && fs.readFileSync(await d.path()).subarray(0, 2).toString() === 'PK' });
await step('The water calculator adds up and refuses bad numbers', 390, '/carbonlab/#water', async p => { const t = () => p.textContent('#clTons'), set = (id, v) => p.fill(id, v);
  if (await t() !== '125.1' || !(await p.textContent('#clGal')).startsWith('30,000 ')) return false;
  await set('#clShare', '50'); if (await t() !== '62.55') return false;
  await set('#clShare', '0'); if (await t() !== '0') return false;
  for (const v of ['', '-1', '101']) { await set('#clShare', v); if (await t() !== '–') return false }
  await set('#clShare', '100'); await p.click('[data-vol="30"]'); return await t() === '3.753' });
await step('The LEED checklist keeps shared ticks when the path changes, and saves', 1440, '/carbonlab/#leed', async p => { const box = p.locator('#clList input[type=checkbox]');
  await box.nth(0).check(); await box.nth(3).check(); await p.selectOption('#clPath', { index: 1 });
  if (!await box.nth(0).isChecked() || await box.nth(3).isChecked()) return false;
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#clSave')]), s = fs.readFileSync(await d.path(), 'utf8');
  return s.includes('Option 2') && s.includes('- [x] Project eligibility') && s.includes('- [ ] GCCA band') && s.includes('1 of 6') });
const lab = p => ({ t: id => p.textContent(id), pick: c => p.click(`#clCmp [data-case=${c}]`), both: async (a, b) => await p.textContent('#cmA_total') === a && await p.textContent('#cmB_total') === b, open: id => p.locator(id).evaluate(e => { for (let d = e.closest('details'); d; d = d.parentElement.closest('details')) d.open = true }) });
await step('The route comparison counts production and delivery apart', 390, '/carbonlab/#compare', async p => { const { t, pick, both, open } = lab(p);
  if (!await both('188.7', '212.1') || !await p.isVisible('#cmLeed')) return false;
  await pick('far'); if (!await both('188.7', '295.5')) return false;
  await pick('plant'); if (!await both('198.6', '212.1')) return false;
  await pick('binder'); if (!await both('248.7', '212.1')) return false;
  await pick('small'); if (!await both('188.7', '221.6')) return false;
  await pick('same'); await p.click('[data-view=delivered]'); if (!await both('196.4', '212.1') || await p.isVisible('#cmLeed') || !(await t('#cmSay')).includes('lower by 15.7')) return false;
  await open('#cmA_where'); await p.selectOption('#cmA_where', 'plant'); if (!await both('196.4', '212.1')) return false;
  await p.click('[data-view=placed]'); return await p.isVisible('#cmPlaced') && !await p.isVisible('#cmResults') });
await step('Picking a record type is never evidence', 1440, '/carbonlab/#compare', async p => { const { t, open } = lab(p), state = () => t('#cmA_state');
  await p.fill('#cmVol', '30'); await open('#cmA_kind'); await p.selectOption('#cmA_kind', 'epd'); if (await state() !== 'Supporting documentation required' || !(await t('#cmA_tests')).includes('the whole-mix value')) return false;
  await p.fill('#cmA_value', '200'); if (await t('#cmA_total') !== '200.0') return false;
  await p.click('[data-view=delivered]'); if (await t('#cmA_total') !== '–' || await t('#beBig') !== '–') return false;
  await p.selectOption('#cmA_basis', 'trip'); if (await t('#cmA_total') !== '207.7') return false; await p.click('[data-view=production]');
  for (const [k, x] of [['reference', 'R1'], ['mix', 'M1'], ['version', '1'], ['place', 'Everett'], ['until', '2099-01-01']]) await p.fill(`#cmA_${k}`, x);
  await p.selectOption('#cmA_scope', 'a1a3'); await p.selectOption('#cmA_review', 'verified'); await p.check('#cmA_novel'); await p.fill('#cmA_novelSource', 'Sheet 4'); if (await state() !== 'Supporting documentation required') return false;
  await p.click('[data-pick] a[href="#leed"]'); for (const i of [0, 1, 2, 4, 5]) await p.locator('#clList input[type=checkbox]').nth(i).check(); await p.click('[data-pick] a[href="#compare"]'); if (await state() !== 'Ready for professional review') return false;
  await p.fill('#cmVol', '29.99'); if (await state() !== 'Below the installed minimum') return false;
  await p.selectOption('#cmA_option', '2'); return await state() === 'Entered value above threshold' && await p.locator('#clPath').evaluate(e => e.selectedIndex) === 1 });
await step('The break-even calculator finds the distance and keeps its boxes in step', 390, '/carbonlab/#break-even', async p => { const { t } = lab(p), box = id => p.inputValue(id);
  if (await t('#beBig') !== '36.5' || await t('#beMiles') !== 'At 15 miles' || !(await t('#beNow')).includes('Ready-mix is lower by 15.7') || !(await t('#beMinVol')).startsWith('54 ') || !(await t('#beMaxMi')).startsWith('70 ')) return false;
  await p.fill('#beOne', '60'); if (await box('#beRound') !== '120' || await box('#cmA_trip') !== '120' || !(await t('#beVolume')).includes('19.2 yd³') || await t('#beMiles') !== 'At 60 miles' || await t('#beBig') !== '36.5' || !(await t('#beNow')).includes('On-site batching is lower by 17.1')) return false;
  await p.fill('#beRound', '400'); if (await box('#beOne') !== '200' || +await p.getAttribute('#beSlide', 'max') < 200) return false;
  await p.locator('#beSlide').focus(); await p.keyboard.press('ArrowLeft'); if (await box('#beOne') !== '199.5') return false;
  for (const x of ['', '-1']) { await p.fill('#beOne', x); if (await p.isVisible('#beResults') || await t('#beBig') !== '–' || !(await t('#beSay')).startsWith('Check “One way') || await p.evaluate(() => document.activeElement.id) !== 'beOne') return false }
  await p.click('#clBe .cm-reset'); return await t('#beBig') === '36.5' && await p.locator('#beChart svg').count() === 1 });
await step('The break-even download says what the page says', 1440, '/carbonlab/#break-even', async p => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#beSave')]), s = fs.readFileSync(await d.path(), 'utf8');
  return ['Scenario,"Same recipe, both routes"', 'Production,A1-A3,188.716386,212.0582,23.341814', 'Through delivery,A1-A4,196.373886,212.0582,15.684314', '(miles)",36.506405', 'Supporting documentation required', 'Left out', 'Not verified'].every(x => s.includes(x)) && !/4,?505|77\.[56]/.test(s) });
/* OpenMap's forms, with a stand-in for the form service: `sent` holds what would have gone out */
const stand = async (p, ok = true) => { const sent = []; await p.route('https://api.web3forms.com/**', r => { sent.push(r.request().postDataJSON()); r.fulfill({ status: ok ? 200 : 500, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ success: ok }) }) }); await p.waitForSelector('#list [data-id]', { state: 'attached', timeout: 15000 }); return sent };
const sign = async p => { await p.selectOption('#r-how', { index: 1 }); await p.fill('#r-email', 'pat@example.com') };
await step('OpenMap finds an unconfirmed listing and sends one fix', 390, '/map/', async p => { const sent = await stand(p);
  await p.click('#tab-help'); await p.fill('#me', 'Ash Grove Cement Co., Boise'); await p.locator('#me-list button').first().click();
  await p.click('[data-report=correct]'); if (await p.inputValue('#r-address') !== '1329 S Five Mile Rd') return false;
  await sign(p); await p.click('#r-send'); if (sent.length || !(await p.textContent('#r-note-err')).startsWith('Nothing has changed')) return false;
  await p.fill('#r-phone', '(208) 555-0100'); await p.click('#r-send'); await p.waitForSelector('#r-after:not([hidden])');
  const m = sent[0]; return sent.length === 1 && m.subject.startsWith('OpenMap / Correction: Ash Grove') && m['Change the phone'] === '(blank) → (208) 555-0100' && !m['Change the name'] && m.message.includes('\nchange,ov-8f8ea1084e63,,,,,,,,,,,,(208) 555-0100,') });
await step('OpenMap offers to add a company it does not have', 1440, '/map/#help', async p => { const sent = await stand(p, false);
  await p.fill('#me', 'Zzyzx Batch Works'); if (await p.locator('#me-list li').count() || !(await p.textContent('#me-said')).includes('isn’t on the map')) return false;
  await p.click('#missing [data-report=add]'); if (await p.inputValue('#r-name') !== 'Zzyzx Batch Works') return false;
  await p.selectOption('#r-type', 'producers|Ready-mix concrete'); await p.fill('#r-city', 'Yakima'); await p.selectOption('#r-state', 'WA'); await sign(p); await p.click('#r-send');
  await p.waitForSelector('#r-out .err'); return sent.length === 1 && sent[0].message.includes('add,co-zzyzx-batch-works-yakima,Producers,Ready-mix concrete,Zzyzx Batch Works,,Yakima,WA') && await p.inputValue('#r-city') === 'Yakima' });
await step('OpenMap takes a yes, and a project', 390, '/map/#point-edwards', async p => { const sent = await stand(p);
  await p.click('[data-report=confirm]'); if (await p.isVisible('#r-name')) return false; await sign(p); await p.click('#r-send'); await p.waitForSelector('#r-after:not([hidden])');
  await p.click('#r-again'); await p.click('#missing [data-report=project]'); if (await p.isVisible('#r-phone') || await p.inputValue('#r-email') !== 'pat@example.com') return false;
  await p.fill('#r-name', 'Test Pier'); await p.fill('#r-city', 'Astoria'); await p.selectOption('#r-state', 'OR'); await p.fill('#r-source', 'example.com/pier'); await sign(p); await p.click('#r-send'); await p.waitForSelector('#r-after:not([hidden])');
  return sent[0].message.includes('\nconfirm,point-edwards,') && sent[1].message.includes('https://example.com/pier') });
await step('OpenMap shows a project from above, and links to Google Earth', 390, '/map/#bellevue-600', async p => { const asked = [];
  /* a stand-in for the two photo services */
  const photo = fs.readFileSync(path.join(OUT, 'map/aerial/bellevue-600.webp')); await p.route(/nationalmap\.gov|geoplatform\.gov/, r => { asked.push(r.request().url()); r.fulfill({ contentType: 'image/webp', headers: { 'access-control-allow-origin': '*' }, body: photo }) });
  await p.waitForFunction(() => window.OpenMap?.map, null, { timeout: 20000 }); if (asked.length) return false;
  if (!(await p.getAttribute('#detail a[href*="earth.google.com"]', 'href')).includes('/search/47.615763,-122.193694/@47.615763,-122.193694,') || !(await p.textContent('.above figcaption')).startsWith('The site in October 2023, before this project')) return false;
  await p.click('#above'); await p.waitForFunction(() => OpenMap.map.getZoom() > 16, null, { timeout: 8000 }); await p.waitForTimeout(1500);
  if (!asked.some(u => u.includes('geoplatform')) || !asked.some(u => u.includes('USGSImageryOnly')) || await p.getAttribute('.view [value=aerial]', 'aria-pressed') !== 'true' || await p.isVisible('#no-photos')) return false;
  await p.click('.view [value=map]'); return await p.evaluate(() => OpenMap.map.getLayoutProperty('aerial-far', 'visibility')) === 'none' });
{ const { check } = need('./map-community.js'), head = fs.readFileSync(path.join(OUT, 'map/community.csv'), 'utf8').split('\n')[0], row = r => check(`${head}\n${r}\n`, ['a-1']).length;
  if (part !== 'pages' && (row('confirm,a-1,,,,,,,,,,,,,,,,,,2026-12-28') || !row('confirm,gone,,,,,,,,,,,,,,,,,,2026-12-28') || !row('confirm,a-1,,,,,,,,,,,,,,,,,,') || !row('change,a-1,,,,,,,,,,,,,pat@example.com,,,,,2026-12-28'))) bad.push('tools/map-community.js  lets a bad row through, or stops a good one') }
/* openings count for 30 days after the page was read, so the clock stands on the newest reading, then 31 days later */
await step('OpenMap lists who is hiring, nearest first, and drops old openings', 390, '/map/', async p => {
  const day = d => new Date(Date.parse(d + 'T18:00:00Z')), rows = fs.readFileSync(path.join(OUT, 'map/careers.csv'), 'utf8').trim().split('\n').slice(1).map(r => r.split(',')), last = rows.map(r => r.at(-1).trim()).sort().at(-1);
  const load = async date => { await p.clock.setFixedTime(date); await p.goto('about:blank'); await p.goto(at + '/map/#hiring'); await p.waitForFunction(() => document.querySelector('#near-said')?.textContent, null, { timeout: 15000 }) };
  await load(day(last)); if (!await p.locator('#hiring-list li').count()) return false;
  await p.fill('#near-q', '98402'); await p.click('#near .go'); await p.waitForFunction(() => document.querySelector('#near-said').textContent.includes('nearest to 98402'));
  const miles = (await p.locator('#hiring-list .when').allTextContents()).map(t => t.startsWith('Within') ? 0 : +t.match(/About ([\d,]+)/)[1].replace(',', ''));
  if (miles.some((m, i) => i && m < miles[i - 1])) return false;
  await p.locator('#hiring-list [data-id]').first().click(); if (!await p.isVisible('#detail .jobs') || !(await p.textContent('#detail')).includes('Careers at ')) return false;
  await load(new Date(+day(last) + 31 * 864e5)); if (await p.locator('#hiring-list li').count() || !await p.locator('#hiring-more-list li').count()) return false;
  await p.evaluate(() => OpenMap.select(OpenMap.careers.find(c => c.places.length).places[0].id)); return !await p.locator('#detail .jobs').count() && (await p.textContent('#detail')).includes('Careers at ') });
{ const { check } = need('./map-careers.js'), one = { company: 'A', listings: 'A Mix', careers: 'https://example.com/jobs', jobs: 'Seattle WA', seen: '2026-12-31' }, row = r => check([{ ...one, ...r }], [{ name: 'A Mix, Seattle', state: 'WA' }], { WA: { Seattle: [47.6, -122.3, 1] }, OR: {} }).length;
  if (part !== 'pages' && (row({}) || row({ jobs: '' }) || !row({ seen: '' }) || !row({ careers: 'example.com' }) || !row({ listings: 'B Mix' }) || !row({ jobs: 'Nowhere WA' }) || !row({ jobs: 'OR' }))) bad.push('tools/map-careers.js  lets a bad row through, or stops a good one') }
/* the platform's evidence rules, in the running page */
const plat = async (p, to, sel = '#pageh') => { await p.goto(at + '/platform/#' + to); await p.waitForSelector(sel, { timeout: 15000 }) };
await step('The skip link on the platform moves to its heading', 1440, '/platform/#lab', async p => { await p.waitForSelector('#pageh'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); return p.evaluate(() => document.activeElement.id === 'pageh' && location.hash === '#lab') });
await step('The platform keeps withdrawn values out of the results until asked', 1440, '/platform/#lab', async p => {
  await p.waitForSelector('#m-area'); const old = p.locator('main tr:has-text("Withdrawn")');
  if (await old.count()) return false;
  await p.click('button:has-text("Show withdrawn values")'); if (await old.count() !== 3) return false;
  await p.click('button:has-text("Hide withdrawn values")'); if (await old.count()) return false;
  await plat(p, 'lab/results/strength-withdrawn-4505', '#m-strength-withdrawn-4505'); await plat(p, 'lab/strength', 'main table'); return !/2,100|4,505/.test(await p.innerText('main')) });
await step('The platform draws no carbon comparison by default', 1440, '/platform/#mix', async p => {
  await p.waitForSelector('.mix-out'); if (await p.locator('.card:has-text("Compare trial calculations") tbody tr').count() !== 1 || !(await p.innerText('.mix-out')).includes('RV-15')) return false;
  await plat(p, 'carbon/scenario', '.scen'); return !/8,071|8,065/.test(await p.innerText('main')) });
await step('Mix Design Studio refuses a mix that could not exist', 1440, '/platform/#mix', async p => {
  for (const [box, bad, good] of [['#m-wcm', '-0.3', '0.3327'], ['#m-air', '100', '0'], ['#m-binder', '0', '800']]) {
    await p.fill(box, bad); if (!await p.isVisible('.mix-out [role=alert]') || !(await p.innerText('.mo-k')).includes('—')) return false;
    await p.fill(box, good); if (await p.isVisible('.mix-out [role=alert]')) return false }
  return (await p.innerText('.mo-k')).includes('42.7') && (await p.innerText('.mo-k')).includes('24.86') });
await step('The platform changes units and changes them back', 1440, '/platform/#lab/strength', async p => {
  const read = () => p.innerText('main tbody'); await p.waitForSelector('main tbody'); const us = await read();
  await p.click('button:has-text("Metric")'); const si = await read(); await p.click('button:text-is("US")'); return si.includes('27.9 MPa') && us.includes('4,050 psi') && await read() === us });
await step('A phone can download the data, and withdrawn values come in their own file', 390, '/platform/#reports', async p => {
  await p.waitForSelector('main h1:has-text("Reports")'); const get = async t => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(`.card:has(h3:text-is("${t}")) button:has-text("Download")`)]); return fs.readFileSync(await d.path(), 'utf8') };
  const now = await get('Phase I measurements (CSV)'), old = await get('Withdrawn and replaced values (CSV)'), rows = t => t.split('\n').filter(l => l && l[0] !== '#');
  return rows(now).length > 15 && !/^[\w-]+,[^\n]*,withdrawn,/m.test(now) && rows(old).length === 4 && old.includes('strength-day-59') });
for (const [w, to] of [[390, 'lab'], [390, 'mix'], [390, 'recon'], [390, 'reports'], [1440, 'lab'], [1440, 'carbon/inputs'], [1440, 'recon'], [1440, 'recon/RV-05'], [1440, 'network']])
  await step(`The platform's ${to} view at ${w}px is readable and fits`, w, '/platform/#' + to, async p => {
    await p.waitForSelector('#pageh'); await p.waitForTimeout(150); await p.evaluate(axe);
    return p.evaluate(async () => { const r = await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], resultTypes: ['violations'] }), s = [...document.querySelectorAll('main .sm')]; return !r.violations.length && document.documentElement.scrollWidth <= innerWidth && s.length > 0 && s.every(e => getComputedStyle(e).display !== 'none') }) });
await step('A link into the platform opens that view', 1440, '/platform/#lab', async p => { await p.waitForSelector('main h1:has-text("Field Results")', { timeout: 15000 }); return true });

await browser.close(); server.close();
if (bad.length) { console.error(`${bad.length} problems in the browser check:\n - ` + bad.join('\n - ')); process.exit(1) }
console.log(part === 'ways' ? 'The ways through the site work.' : `Checked ${pages.length} pages at 3 sizes: no accessibility rule broken, nothing wider than the screen, no failed scripts.`);
