/* Opens the built site in a real browser at three sizes and checks what the build can't see: accessibility rules (axe-core),
   pages wider than the screen, scripts that fail, and the ways through the menu. Nothing is sent: only _site/ is reachable.
   Run "npm run build" first, then "npm run check". "npm run check pages" or "npm run check ways" runs half of it. Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
const need = createRequire(import.meta.url), axe = fs.readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8'), menu = need('../src/_data/menu.json');
const part = process.argv[2];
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
const at = `http://localhost:${server.address().port}`;
/* every page in the menu, and one of each kind that is made from records */
const pages = [...new Set(['/', '/search/', ...menu.flatMap(m => [m.url, ...m.links.map(l => l[1].split('#')[0])]),
  '/presentations/why-on-site/', '/map/#help', '/map/#add', '/calendar/past/', '/site-reach/', '/widgets/', '/research/questions/OB-RQ-004/', '/research/library/OB-DS-PE1/', '/research/binders/lc3/', '/research/binders/sulfated-slag/', '/research/programs/alternative-binders/', '/research/opportunities/OB-RO-001/', '/open-scm/coal-ash/', '/onboarding/record/', '/onboarding/stay-safe/', '/onboarding/why-it-hardens/', '/onboarding/the-mix/', '/onboarding/whats-next/'])];
const bad = [], browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const context = async (width, height) => {
  const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await c.route(u => u.origin !== at, r => r.abort());
  return c;
};
const visit = async (c, url, width) => {
  const p = await c.newPage(), say = m => bad.push(`${url} at ${width}px  ${m}`);
  p.on('pageerror', e => say(`script failed: ${e.message}`));
  await p.goto(at + url); await p.waitForTimeout(url === '/platform/' || url.startsWith('/map/') ? 2500 : 400);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) say(`is ${wide}px wider than the screen`);
  await p.evaluate(axe);
  /* left out on purpose: the big faded numerals on Speaking are decoration, and the two calendars' "Jan 9" month buttons are read as "January 2027, 9 events" */
  const found = await p.evaluate(() => axe.run({ exclude: [['.ap-no'], ['#ocMonths'], ['#opMonths']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], resultTypes: ['violations'] }));
  for (const v of found.violations) say(`${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} place${v.nodes.length > 1 ? 's' : ''}, first ${v.nodes[0].target.join(' ')}`);
  await p.close();
};
if (part !== 'ways') await Promise.all([[390, 844], [768, 1024], [1440, 900]].map(async ([w, h]) => { const c = await context(w, h), left = [...pages]; await Promise.all([1, 2].map(async () => { while (left.length) await visit(c, left.shift(), w) })); await c.close() }));

/* the ways through the site */
const step = async (name, width, url, run) => { if (part === 'pages') return; const c = await context(width, 900), p = await c.newPage(); try { await p.goto(at + url); await p.waitForTimeout(400); if (!await run(p)) bad.push(`${name}  didn't work`) } catch (e) { bad.push(`${name}  ${e.message.split('\n')[0]}`) } await c.close() };
await step('A menu panel opens with the Tab key and Escape closes it', 1440, '/', async p => {
  const panel = p.locator('.links .dd .ddm').first(); await p.locator('.links .dd > a').first().focus();
  const open = await panel.isVisible(); await p.keyboard.press('Escape'); return open && !await panel.isVisible() });
await step('The phone menu reaches OpenBinder', 390, '/', async p => {
  await p.click('#menuBtn'); await p.click('.drawer summary:has-text("Materials")'); await p.click('.drawer a[href="/research/binders/"]'); await p.waitForURL('**/research/binders/'); return true });
for (const [url, pill] of [...menu.flatMap(m => m.row.filter(r => !r[1].includes('#')).map(r => [r[1], r[0]])), ['/site-reach/', 'OpenWidgets'], ['/calendar/past/', 'OpenCalendar'], ['/research/questions/OB-RQ-004/', 'OpenQuestions']])
  await step(`The row under the menu marks "${pill}" on ${url}`, 390, url, p => p.evaluate(t => { const rows = document.querySelectorAll('.rsub,.smr'), on = [...document.querySelectorAll(':is(.rsub,.smr) [aria-current]')], b = on[0].getBoundingClientRect(); return rows.length === 1 && on.length === 1 && on[0].textContent === t && b.top < 160 && b.left >= 0 && b.right <= innerWidth }, pill));
for (const w of [1241, 1280, 1366, 1440])
  await step(`The logo and search keep clear of the menu at ${w}px`, w, '/field/', p => p.evaluate(() => { const box = s => document.querySelector('.nav ' + s).getBoundingClientRect(), m = box('.links'); return m.width > 0 && m.left - box('.logo svg').right >= 12 && box('.nsearch').left - m.right >= 12 }));
await step('The skip link moves to the page', 1440, '/research/', async p => { await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); return p.evaluate(() => document.activeElement.id === 'main') });
for (const cat of await (async () => { const p = await browser.newPage(); await p.goto(at + '/get-involved/'); const v = await p.$$eval('#f-cat option', o => o.map(x => x.value).filter(Boolean)); await p.close(); return v })())
  await step(`The form opens on "${cat}" from a link`, 1440, `/get-involved/?for=${cat}#join`, p => p.evaluate(c => document.getElementById('f-cat').value === c, cat));
await step('A study in the link is chosen', 1440, '/get-involved/?for=data&ref=OB-RO-001#join', p => p.evaluate(() => { const t = document.getElementById('f-topic'); return t.value === 'OB-RO-001' && t.offsetHeight > 0 }));
await step('A library search comes back after a refresh', 1440, '/research/library/', async p => { await p.fill('#lbQ', 'strength'); const n = await p.textContent('#lbCount'); await p.reload(); return await p.inputValue('#lbQ') === 'strength' && await p.textContent('#lbCount') === n });
await step('A link to a folded record opens its part', 390, '/field/#fiber', p => p.evaluate(() => { const r = document.getElementById('fiber'), at = r.getBoundingClientRect(); return r.closest('details').open && at.top >= 0 && at.top < innerHeight }));
await step('A talk fills in the topic on the form', 1440, '/speaking/', async p => { await p.locator('.topic .ask').nth(3).click(); await p.waitForFunction(() => document.getElementById('s-topic').value === '4', null, { timeout: 5000 }); return true });
await step('Search results say what kind of page each is', 1440, '/search/?q=strength', async p => { await p.waitForSelector('.sr-k', { timeout: 8000 }); return true });
await step('The flashlight finds a real question', 1440, '/research/', async p => { await p.locator('#stepsScene').scrollIntoViewIfNeeded(); const say = p.locator('a.rs-say'), was = await say.getAttribute('href'); await p.locator('.rs-act').first().click(); const now = await say.getAttribute('href'); return now !== was && fs.existsSync(path.join(OUT, now, 'index.html')) });
await step('The weather slider brings the snow', 390, '/research/', async p => { await p.locator('#rsCold').scrollIntoViewIfNeeded(); await p.locator('#rsCold').fill('100'); await p.waitForFunction(() => +document.getElementById('de-white').getAttribute('opacity') > .9, null, { timeout: 5000 }); return true });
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
await step('The LEED route check adds up and changes its answer', 390, '/carbonlab/#compare', async p => { const t = id => p.textContent(id), is = async (a, b, say) => await t('#cmA_total') === a && await t('#cmB_total') === b && (await t('#cmSay')).startsWith(say), pick = c => p.click(`[data-case=${c}]`);
  if (!await is('188.7', '212.1', 'Both routes are under') || !(await t('#cmLimit')).includes('215.6')) return false;
  await pick('far'); if (!await is('188.7', '295.5', 'Only ready-mix is under')) return false;
  await pick('plant'); if (!await is('198.6', '212.1', 'Both routes are under')) return false;
  await pick('binder'); if (!await is('248.7', '212.1', 'Only on-site batching is under')) return false;
  await p.selectOption('#cmB_proof', 'calc'); if (!(await t('#cmSay')).startsWith('Only on-site batching meets')) return false;
  await p.fill('#cmVol', '29'); if (!(await t('#cmSay')).startsWith('Neither route qualifies')) return false;
  await p.selectOption('#cmUse', 'structural'); if ((await t('#cmSay')).startsWith('Neither route qualifies')) return false;
  await p.fill('#cmVol', ''); if (!(await t('#cmSay')).startsWith('Check “Concrete installed') || await p.isVisible('#cmResults')) return false;
  await pick('same'); await p.selectOption('#cmEd', 'air'); if (!(await t('#cmSay')).startsWith('Only ready-mix')) return false;
  await p.locator('#cmB_epd').evaluate(e => { e.closest('details').open = true }); await p.fill('#cmB_epd', '57'); await p.selectOption('#cmB_proof', 'epd'); await p.uncheck('#cmB_novel');
  return await p.getAttribute('#cmB_out', 'data-state') === 'yes' && (await p.fill('#cmB_epd', '58'), await p.getAttribute('#cmB_out', 'data-state') === 'open') });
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
{ const { check } = need('./map-community.js'), head = fs.readFileSync(path.join(OUT, 'map/community.csv'), 'utf8').split('\n')[0], row = r => check(`${head}\n${r}\n`, ['a-1']).length;
  if (part !== 'pages' && (row('confirm,a-1,,,,,,,,,,,,,,,,,,2026-12-28') || !row('confirm,gone,,,,,,,,,,,,,,,,,,2026-12-28') || !row('confirm,a-1,,,,,,,,,,,,,,,,,,') || !row('change,a-1,,,,,,,,,,,,,pat@example.com,,,,,2026-12-28'))) bad.push('tools/map-community.js  lets a bad row through, or stops a good one') }
await step('A link into the platform opens that view', 1440, '/platform/#lab', async p => { await p.waitForSelector('main h1:has-text("Field Results")', { timeout: 15000 }); return true });

await browser.close(); server.close();
if (bad.length) { console.error(`${bad.length} problems in the browser check:\n - ` + bad.join('\n - ')); process.exit(1) }
console.log(part === 'ways' ? 'The ways through the site work.' : `Checked ${pages.length} pages at 3 sizes: no accessibility rule broken, nothing wider than the screen, no failed scripts.`);
