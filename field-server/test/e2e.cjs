// Browser acceptance tests for Field Record (demo and local pilot), using Playwright's Chromium.
// Run: node --no-warnings field-server/test/e2e.cjs [--shots dir]
// Starts the pilot service on a temporary database with fictional users. Emulation only, not real devices.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');

const shotsDir = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const results = [];
async function scenario(name, fn) {
  const t0 = Date.now();
  try { await fn(); results.push(['PASS', name, Date.now() - t0]); }
  catch (e) { results.push(["FAIL", name, Date.now() - t0, e.message.split("\n").slice(0,8).join(" | ")]); if (global.__shot) await global.__shot(name).catch(() => {}); }
}

(async () => {
  const S = await import('../server.mjs');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'obfr-e2e-'));
  process.env.FIELD_PW = 'pilot-local-only';
  const db = S.openDb(path.join(tmp, 'e2e.db'));
  S.seedPilot(db);
  const srv = http.createServer(S.createService({ db, filesDir: path.join(tmp, 'files') }));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const APP = base + '/field-app/';
  const browser = await chromium.launch();
  const errors = [];
  const newPage = async (ctxOpts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...ctxOpts });
    const p = await ctx.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => errors.push(e.message));
    p.on('dialog', d => { errors.push('native dialog: ' + d.message()); d.dismiss(); });
    return { ctx, p };
  };
  const dlg = p => p.locator('dialog[open]').last();
  const entries = p => p.evaluate(async () => {
    const get = (db, store, key) => new Promise(ok => { const r = indexedDB.open(db); r.onsuccess = () => { const q = r.result.transaction(store).objectStore(store).get(key); q.onsuccess = () => { ok(q.result); r.result.close(); }; }; });
    let name = 'obfr-demo-v1';
    if (localStorage.getItem('obfr.mode') === 'pilot') { const a = (await get('obfr-auth', 'meta', 'auth')).v; name = `obfr-pilot-${a.user.id}-${a.projectId}`; }
    return new Promise(ok => { const r = indexedDB.open(name); r.onsuccess = () => { const q = r.result.transaction('entries').objectStore('entries').getAll(); q.onsuccess = () => { ok(q.result); r.result.close(); }; }; });
  });
  const setDemoRole = async (p, label) => { await p.click('[data-pick=role]'); await dlg(p).locator('[data-pickv]', { hasText: label }).first().click(); await p.waitForTimeout(150); };
  const pickLoad = async (p, name) => { await p.click('[data-pick=load]'); await dlg(p).locator('[data-pickv]', { hasText: name }).first().click(); await p.waitForTimeout(150); };

  // ---------------------------------------------------------------- demo scenarios
  const { ctx: dctx, p } = await newPage();
  global.__shot = n => p.screenshot({ path: '/tmp/t/fail-' + n.slice(0, 20).replace(/\W/g, '_') + '.png' });
  await p.goto(APP);
  await p.click('text=Try the sample pour');
  await p.waitForSelector('#shell');

  await scenario('Truck 1 placed, Truck 2 discharging, Truck 3 in transit: independent clocks, no Truck 3 finishing, every tab keeps Truck 3', async () => {
    await p.goto(APP + '#/clock');
    const chips = await p.locator('.loads button[data-id]').allInnerTexts();
    assert.match(chips.join('|'), /Truck 1[\s\S]*Discharged[\s\S]*Truck 2[\s\S]*Discharging[\s\S]*Truck 3[\s\S]*In transit/);
    assert.match(await p.locator('[data-pick=load]').innerText(), /Truck 3 · In transit/);
    assert.equal(await p.locator('[data-type=bleed_end]').count(), 0, 'no Bleeding ends button for Truck 3');
    assert.match(await p.locator('.gate').innerText(), /Truck 3 is in transit/);
    const c1 = await p.locator('.loads button[data-id] .mono').allInnerTexts();
    assert.equal(new Set(c1).size, 3, 'three different clocks');
    for (const tab of ['spec', 'read', 'rate', 'rec']) {
      await p.goto(APP + '#/' + tab);
      assert.match(await p.locator('[data-pick=load]').innerText(), /Truck 3/, tab + ' keeps Truck 3');
    }
    await p.goto(APP + '#/spec');
    assert.match(await p.locator('.empty').first().innerText(), /No specimens from Truck 3/);
    await setDemoRole(p, 'Field technician');
    await p.goto(APP + '#/read');
    assert.match(await p.locator('[data-act=saveReading]').innerText(), /to Truck 3/);
    await p.fill('input[name=value]', '5.0');
    await p.click('[data-act=saveReading]');
    await dlg(p).waitFor();
    assert.match(await dlg(p).innerText(), /New sample 3-1A[\s\S]*batch ID 3-1/, 'paper IDs: batch 3-1, sample 3-1A');
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForTimeout(300);
    const r = (await entries(p)).filter(e => e.kind === 'reading' && e.value === '5.0');
    assert.equal(r.length, 1); assert.equal(r[0].loadId, 'demo-load-t3', 'saved against Truck 3, not Truck 1');
    const sa = (await entries(p)).find(e => e.kind === 'sample' && e.id === r[0].sampleId);
    assert.equal(sa.sampleId, '3-1A'); assert.equal(sa.loadId, 'demo-load-t3'); assert.equal(r[0].readingNo, 1);
  });

  await scenario('Switching load with an open draft asks to save, keep or discard; a kept draft stays bound to its load', async () => {
    await p.goto(APP + '#/read');
    await p.fill('input[name=value]', '6.25');
    await p.waitForTimeout(500);
    await pickLoad(p, 'Truck 1');
    await dlg(p).waitFor();
    assert.match(await dlg(p).innerText(), /reading for Truck 3/);
    await dlg(p).locator('button[value=keep]').click();
    await p.waitForTimeout(200);
    assert.match(await p.locator('[data-pick=load]').innerText(), /Truck 1/);
    assert.match(await p.locator('.draftnote').innerText(), /belongs to Truck 3/);
    assert.match(await p.locator('[data-act=saveReading]').innerText(), /to Truck 3/);
    await p.click('[data-act=saveReading]'); await p.waitForTimeout(300);
    const r = (await entries(p)).find(e => e.kind === 'reading' && e.value === '6.25');
    assert.equal(r.loadId, 'demo-load-t3');
  });

  await scenario('Two loads feed one area; a shared finishing event appears once with both load links; a returning truck gets a new trip', async () => {
    await setDemoRole(p, 'Crew lead');
    await pickLoad(p, 'Truck 2');
    await p.goto(APP + '#/clock');
    await p.click('[data-type=float]');
    await p.waitForTimeout(300);
    const fl = (await entries(p)).filter(e => e.kind === 'event' && e.type === 'float');
    assert.equal(fl.length, 1);
    assert.deepEqual(fl[0].loadIds.sort(), ['demo-load-t1', 'demo-load-t2']);
    assert.equal(fl[0].loadId, null);
    assert.match(await p.locator('#h-log + ul').innerText(), /Floating/);
    await pickLoad(p, 'Truck 1');
    assert.match(await p.locator('#h-log + ul').innerText(), /Floating/, 'appears on Truck 1 too');
    await p.click('[data-act=newTrip]');
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForTimeout(300);
    assert.match(await p.locator('[data-pick=load]').innerText(), /Truck 1 · trip 2/);
    assert.match(await p.locator('.clock').innerText(), /Water contact unconfirmed/);
    const l = (await entries(p)).filter(e => e.kind === 'load' && e.truckId === 'Truck 1');
    assert.equal(l.length, 2);
  });

  await scenario('Out-of-sequence entries need a reason; undo is a linked correction', async () => {
    await p.goto(APP + '#/clock');
    await p.click('[data-type=discharge_start]');
    await dlg(p).waitFor();
    await dlg(p).locator('button[value=ok]').click();
    assert.match(await dlg(p).locator('#dlgErr').innerText(), /reason/i);
    await dlg(p).locator('input[name=reason]').fill('Arrival missed while sampling');
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForTimeout(300);
    const ev = (await entries(p)).find(e => e.kind === 'event' && e.type === 'discharge_start' && e.override);
    assert.equal(ev.override.reason, 'Arrival missed while sampling');
    await p.locator(`[data-act=undo][data-id="${ev.id}"]`).click();
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForTimeout(300);
    const all = await entries(p);
    assert.ok(all.find(e => e.id === ev.id), 'original kept');
    assert.ok(all.find(e => e.kind === 'correction' && e.targetId === ev.id && e.action === 'void'));
  });

  await scenario('Fiber must be chosen; unknown stays an open item; late break shows nominal and actual ages', async () => {
    await setDemoRole(p, 'Field technician');
    await pickLoad(p, 'Truck 2');
    await p.goto(APP + '#/spec');
    await p.locator('[data-f=type][data-v=beam]').click();
    await p.selectOption('select[name=nominalAgeDays]', '14');
    await p.click('[data-act=saveSpec]');
    assert.match(await p.locator('#spErr').innerText(), /fiber/i);
    await p.locator('[data-f=fiber][data-v=unknown]').click();
    await p.click('[data-act=saveSpec]');
    await dlg(p).waitFor(); assert.match(await dlg(p).innerText(), /New sample 2-1A/);
    await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(300);
    const b = (await entries(p)).filter(e => e.kind === 'specimen' && e.type === 'beam' && e.pourId === 'demo-pour-b');
    assert.equal(b.length, 2); assert.equal(b[1].fiber, 'unknown'); assert.equal(b[1].loadId, 'demo-load-t2');
    assert.equal(b[1].label, '2-1A-1', 'specimen ID is sample ID plus a number');
    await p.click('[data-pick=pour]'); await dlg(p).locator('[data-pickv=demo-pour-a]').click(); await p.waitForTimeout(200);
    await p.goto(APP + '#/spec');
    assert.match(await p.locator('.item').first().innerText(), /Nominal 56 d · Tested at 59 d/);
    await p.goto(APP + '#/rec');
    const oi = await p.locator('.openl').innerText();
    assert.match(oi, /1A-1: fiber unknown/); assert.match(oi, /Tested at 59 d/);
    await p.click('[data-pick=pour]'); await dlg(p).locator('[data-pickv=demo-pour-b]').click(); await p.waitForTimeout(200);
  });

  await scenario('Differing readings, provisional volume and EPD hold all appear in review', async () => {
    await p.goto(APP + '#/rec');
    const oi = await p.locator('.openl').innerText();
    assert.match(oi, /Slump, Truck 1 reported two ways: 5.5 in .* vs 6.0 in/);
    // The trip added above has no ticketed quantity yet, so no difference may be shown.
    assert.match(oi, /Volume cannot be reconciled yet: no ticketed quantity for Truck 1/);
    assert.doesNotMatch(oi, /ticketed vs/);
    assert.match(oi, /EPD match open. Carbon calculation held/);
    await p.locator('.openl button[data-id=demo-rd-1]').click();
    await p.waitForTimeout(300);
    assert.match(p.url(), /#\/read\?focus=/);
    assert.equal(await p.locator('.flash').count(), 1, 'opens the exact source entry');
    assert.match(await p.locator('#h-co2 + p').innerText(), /Held/);
  });

  await scenario('Independent ratings: incomplete cannot score; another evaluator sees none of them', async () => {
    await setDemoRole(p, 'Crew lead');
    await p.goto(APP + '#/rate');
    assert.match(await p.locator('.score').innerText(), /Incomplete/);
    await p.click('[data-act=submitRating]');
    assert.match(await p.locator('.toast').innerText(), /Not yet/);
    await setDemoRole(p, 'Finisher');
    assert.equal(await p.locator('.rate button[aria-pressed=true]').count(), 0, 'finisher sees no crew-lead ratings');
    for (const [c, v] of [['consistency', 3], ['place', 3], ['screed', 3], ['bleed', 3], ['window', 3], ['finish', 3], ['joints', 3], ['labor', 'na']]) await p.click(`[data-c="${c}"][data-v="${v}"]`);
    await p.fill('[data-reason=labor]', 'Not observed'); await p.locator('[data-reason=labor]').blur();
    await p.waitForTimeout(150);
    assert.match(await p.locator('.score').innerText(), /Pending/, 'complete but score pending under v0.1');
  });

  await scenario('Public export preview has no names and no unreleased photos', async () => {
    await p.goto(APP + '#/rec');
    const pre = await p.locator('details pre').textContent();
    for (const bad of ['Sample crew lead', 'Sample field tech', 'Demo crew lead', 'Demo field technician', 'createdBy', 'Screeding"', 'Air test']) assert.ok(!pre.includes(bad), 'leaked ' + bad);
    assert.ok(pre.includes('Discharge, Truck 1'), 'released photo listed');
  });

  await scenario('Curing log, defect follow-ups and glove mode: gaps listed, original defect kept, larger targets', async () => {
    await setDemoRole(p, 'Crew lead');
    await p.goto(APP + '#/rec');
    assert.match(await p.locator('.openl').innerText(), /No curing record yet|Curing start logged/);
    await p.locator('details[data-open=curing] summary').click();
    await p.click('[data-act=addNote][data-k=curing]');
    await dlg(p).locator('select[name=method]').selectOption('Wet burlap');
    await dlg(p).locator('input[name=startedAt]').fill('2026-10-02T11:30');
    await dlg(p).locator('input[name=minF]').fill('48');
    await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(300);
    let oi = await p.locator('.openl').innerText();
    assert.doesNotMatch(oi, /No curing record yet/);
    assert.match(oi, /Curing \(Wet burlap\): maximum temperature not recorded/);
    const cu = (await entries(p)).find(e => e.kind === 'note' && e.subtype === 'curing');
    assert.equal(cu.maxF, null, 'blank stays null, not zero'); assert.equal(cu.minF, 48); assert.match(cu.startedAt, /^2026-10-02T/);
    await p.locator('details[data-open=defect] summary').click();
    await p.click('[data-act=addNote][data-k=defect]');
    await dlg(p).locator('input[name=size]').fill('hairline, 0.6 m');
    await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(300);
    assert.match(await p.locator('.openl').innerText(), /Crack \(hairline, 0.6 m\): no follow-up inspection recorded/);
    await p.click('[data-act=defectCheck]');
    await dlg(p).locator('select[name=status]').selectOption('worse');
    await dlg(p).locator('input[name=size]').fill('0.9 m');
    await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(300);
    oi = await p.locator('.openl').innerText();
    assert.match(oi, /Crack: worse at follow-up/);
    const df = (await entries(p)).filter(e => e.subtype === 'defect');
    assert.equal(df.length, 1); assert.equal(df[0].size, 'hairline, 0.6 m', 'original observation unchanged');
    assert.match(await p.locator('[data-open=defect]').innerText(), /Worse/);
    await p.click('[data-act=menu]'); await dlg(p).locator('button[value=field]').click(); await p.waitForTimeout(200);
    assert.ok(await p.evaluate(() => document.documentElement.classList.contains('fieldmode')));
    await p.reload(); await p.waitForSelector('#shell');
    assert.ok(await p.evaluate(() => document.documentElement.classList.contains('fieldmode')), 'persists after reload');
    const small = await p.evaluate(() => [...document.querySelectorAll('.b, .tabs a')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 56).length);
    assert.equal(small, 0, 'all buttons and tabs at least 56 px in glove mode');
    const ow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(ow <= 0, 'no overflow in glove mode');
    await p.click('[data-act=menu]'); await dlg(p).locator('button[value=field]').click(); await p.waitForTimeout(200);
  });

  await scenario('Demo resets to the sample', async () => {
    await p.goto(APP + '#/rec');
    await p.click('[data-act=resetDemo]'); await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(600);
    const e = await entries(p);
    assert.ok(!e.some(x => x.kind === 'reading' && x.value === '5.0'));
    await p.goto(APP + '#/rec');
    const oi = await p.locator('.openl').innerText();
    assert.match(oi, /30.00 yd³ ticketed vs 29.32 yd³ geometric \(0.68 yd³, 2.26%\)/);
    assert.match(oi, /Calculated and actual placement quantities not yet verified/);
    const rel = p.locator('[data-act=transition][data-a=release]');
    if (await rel.count()) assert.equal(await rel.isDisabled(), true, 'release not available while blockers remain');
  });

  await scenario('Scan ticket: on-device OCR proposes values with source lines; corrections and the original photo are kept', async () => {
    const tp = await dctx.newPage();
    const txt = fs.readFileSync(path.join(__dirname, 'fixtures', 'ticket-sample.txt'), 'utf8');
    await tp.setViewportSize({ width: 1100, height: 700 });
    await tp.setContent(`<body style="margin:0;background:#fff"><pre id="t" style="font:24px/1.5 'DejaVu Sans Mono',monospace;color:#111;padding:30px;margin:0;display:inline-block">${txt.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre></body>`);
    const img = path.join(os.tmpdir(), 'obfr-ticket.png');
    await tp.locator('#t').screenshot({ path: img }); await tp.close();
    await setDemoRole(p, 'Crew lead');
    await pickLoad(p, 'Truck 3');
    await p.goto(APP + '#/read');
    await p.locator('details[data-open=tix] summary').click();
    await p.click('[data-act=scanTicket]');
    await dlg(p).locator('input[name=photo]').setInputFiles(img);
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForSelector('dialog[open] .ocrwrap', { timeout: 120000 });
    const D = dlg(p);
    assert.equal(await D.locator('input[name=t_ticketNo]').inputValue(), '558812');
    assert.equal(await D.locator('input[name=t_mixId]').inputValue(), 'SSC-4000-F');
    assert.equal(Number(await D.locator('input[name=t_batchYd3]').inputValue()), 9.5);
    assert.equal(Number(await D.locator('input[name=t_jobsiteWaterGal]').inputValue()), 8);
    assert.match(await D.locator('textarea[name=t_cementitious]').inputValue(), /SLAG CEMENT GGBFS 4925 lb/);
    assert.match(await D.locator('textarea[name=t_admixtures]').inputValue(), /HRWR 38.5 oz/);
    assert.match(await D.locator('.ocrsrc').first().innerText(), /Read from|Not read/);
    await D.locator('input[name=t_plant]').fill('04');
    await D.locator('button[value=ok]').click();
    await p.waitForTimeout(400);
    const tk = (await entries(p)).filter(e => e.kind === 'ticket' && e.ticketNo === '558812');
    assert.equal(tk.length, 1);
    assert.equal(tk[0].ocr, 'confirmed'); assert.equal(tk[0].yd3, 9.5); assert.equal(tk[0].waterAddedGal, 8);
    assert.ok(tk[0].ocrRaw && /558812/.test(tk[0].ocrRaw), 'raw OCR text kept');
    assert.deepEqual(tk[0].ocrCorrections.map(c => c.field), ['plant']);
    assert.equal(tk[0].ocrCorrections[0].read, '04 North Yard');
    const blob = await p.evaluate(id => new Promise(ok => { const r = indexedDB.open('obfr-demo-v1'); r.onsuccess = () => { const q = r.result.transaction('blobs').objectStore('blobs').get(id); q.onsuccess = () => ok(q.result ? { size: q.result.blob.size, mime: q.result.mime } : null); }; }), tk[0].photoBlobId);
    assert.ok(blob && blob.size > 10000 && blob.mime === 'image/png', 'original photo stored unchanged');
    assert.match(await p.locator('.item', { hasText: '558812' }).innerText(), /1 value corrected after reading/);
    const pub = (await p.evaluate(() => import('./core/model.js').then(M => M.redact({ ocrRaw: 'x', photoBlobId: 'b', ticketNo: '1' }))));
    assert.deepEqual(pub, { ticketNo: '1' }, 'raw text and photo id are private fields');
  });

  if (shotsDir) {
    fs.mkdirSync(shotsDir, { recursive: true });
    for (const [w, h] of [[320, 700], [390, 844], [768, 1024], [1280, 900]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const tab of ['clock', 'spec', 'read', 'rate', 'rec']) { await p.goto(APP + '#/' + tab); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250); await p.screenshot({ path: path.join(shotsDir, `${w}-${tab}.png`) }); }
    }
    await p.setViewportSize({ width: 390, height: 844 });
  }

  await scenario('Mobile: no horizontal overflow at 320 px; tabs and buttons are at least 44 px; large text still fits', async () => {
    await p.setViewportSize({ width: 320, height: 700 });
    for (const tab of ['clock', 'spec', 'read', 'rate', 'rec']) {
      await p.goto(APP + '#/' + tab); await p.waitForTimeout(150);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(o <= 0, `${tab} overflows by ${o}px`);
      const small = await p.evaluate(() => [...document.querySelectorAll('.tabs a, .evs button, .b:not(.sm), .rate button, .seg button')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).length);
      assert.equal(small, 0, tab + ' has small touch targets');
    }
    await p.evaluate(() => document.documentElement.style.fontSize = '125%');
    await p.addStyleTag({ content: 'body{font-size:20px!important}' });
    await p.goto(APP + '#/clock'); await p.waitForTimeout(150);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(o <= 0, 'large text overflows by ' + o);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.reload(); await p.waitForSelector('#shell');
    // keyboard: tab reaches the context switcher and the bottom tabs
    await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
    assert.ok(await p.evaluate(() => !!document.activeElement.closest('.top')));
    assert.equal(await p.locator('#live[aria-live=polite]').count(), 1);
  });

  await scenario('Website integration: home → Field Record → demo → website; direct load, refresh and Back; other routes intact', async () => {
    await p.goto(base + '/#/');
    // Home-page entry: "#field-record-entry" (this branch) or "#field-record" (the website's Coming soon section).
    await p.locator('#field-record-entry a[href^="field-app/"], #field-record a[href^="field-app/"]', { hasText: /Try the sample pour|Open the demo full screen/ }).first().click();
    await p.waitForURL(/field-app\//);
    await p.waitForSelector('#shell, .launch');
    await p.goto(APP + '#/rec'); await p.reload(); await p.waitForSelector('#shell');
    assert.match(await p.title(), /Record · OpenBatch Field Record/);
    await p.goBack(); await p.goBack();
    await p.goto(APP + '#/clock');
    await p.click('[data-act=menu]'); await dlg(p).locator('a', { hasText: 'View field research' }).click();
    await p.waitForURL(/#\/field$/);
    assert.match(await p.locator('#h-field').innerText(), /Point Edwards/);
    await p.goto(base + '/platform/#lab'); await p.waitForTimeout(300); // platform still loads with the field worker registered
    await p.goto(base + '/#/research/library'); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => !!navigator.serviceWorker.controller), false, 'site pages are not controlled by the field worker');
    const reg = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(r => r.scope));
    assert.deepEqual(reg, [base + '/field-app/']);
  });
  await dctx.close();

  await scenario('Desktop demo link opens the app inside a phone; full width and phones are unchanged', async () => {
    const D = await newPage({ viewport: { width: 1440, height: 900 } });
    await D.p.goto(APP + '?demo=1#/clock'); await D.p.waitForSelector('.pp iframe');
    const fr = D.p.frames().find(f => f.url().includes('embed=1'));
    await fr.waitForSelector('#shell');
    assert.match(await fr.locator('.tabs').innerText(), /Clock[\s\S]*Record/);
    assert.equal(await D.p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 0, 'fits the window');
    await D.p.locator('a', { hasText: 'Show full width' }).click(); await D.p.waitForSelector('#shell');
    assert.equal(await D.p.locator('.pp').count(), 0);
    await D.ctx.close();
    const P = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await P.p.goto(APP + '?demo=1#/clock'); await P.p.waitForSelector('#shell');
    assert.equal(await P.p.locator('.pp').count(), 0, 'phones get the app directly');
    await P.ctx.close();
  });

  await scenario('Paper record v1.1: timed site additions with running water, a sample taken after an addition, paper-style IDs, cure type', async () => {
    const N = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const q = N.p;
    await q.goto(APP + '?demo=1#/clock'); await q.click('text=Try the sample pour').catch(() => {}); await q.waitForSelector('#shell');
    await q.goto(APP + '#/clock');
    assert.match(await q.locator('.clock .cap').first().innerText(), /Truck 3 · batch ID 3-1 · ticket TK-10443 · batch record B-0712-03/);
    await setDemoRole(q, 'Crew lead');
    await q.click('[data-act=addAddition]'); await dlg(q).waitFor();
    await dlg(q).locator('input[name=amount]').fill('4');
    await dlg(q).locator('button[value=ok]').click(); await q.waitForTimeout(250);
    await q.click('[data-act=addAddition]'); await dlg(q).waitFor();
    await dlg(q).locator('input[name=amount]').fill('2.5'); await dlg(q).locator('input[name=approvedBy]').fill('Field lead');
    await dlg(q).locator('button[value=ok]').click(); await q.waitForTimeout(250);
    const card = await q.locator('#h-add').locator('xpath=..').locator('xpath=..').innerText();
    assert.match(card, /No\. 1 · Water[\s\S]*Site water so far: 4 gal[\s\S]*No\. 2 · Water[\s\S]*Site water so far: 6\.5 gal/);
    await q.goto(APP + '#/rec');
    assert.match(await q.locator('body').innerText(), /Truck 3: water added at the site with no approver recorded/);
    await setDemoRole(q, 'Field technician');
    await q.goto(APP + '#/spec');
    await q.click('[data-act=newSample]'); await dlg(q).waitFor();
    assert.equal(await dlg(q).locator('select[name=afterAddition]').inputValue(), '2', 'defaults to the latest addition');
    await dlg(q).locator('select[name=where]').selectOption('last');
    await dlg(q).locator('button[value=ok]').click(); await q.waitForTimeout(250);
    await q.locator('[data-f=type][data-v=cylinder]').click();
    await q.locator('[data-f=fiber][data-v=none]').click();
    await q.selectOption('select[name=nominalAgeDays]', '28');
    await q.selectOption('select[name=cureType]', 'standard');
    await q.click('[data-act=saveSpec]'); await q.waitForTimeout(300);
    await q.locator('[data-f=fiber][data-v=none]').click();
    await q.click('[data-act=saveSpec]'); await q.waitForTimeout(300);
    const all = await entries(q);
    const sa = all.find(e => e.kind === 'sample' && e.loadId === 'demo-load-t3');
    assert.equal(sa.sampleId, '3-1A'); assert.equal(sa.afterAddition, 2); assert.equal(sa.where, 'last');
    const sp = all.filter(e => e.kind === 'specimen' && e.sampleId === sa.id).map(e => e.label + ':' + e.cureType).sort();
    assert.deepEqual(sp, ['3-1A-1:standard', '3-1A-2:standard']);
    await q.click('[data-act=newSample]'); await dlg(q).waitFor();
    assert.match(await dlg(q).innerText(), /New sample 3-1B/, 'a new collection gets the next letter');
    await dlg(q).locator('button[value=cancel]').click();
    await N.ctx.close();
  });

  await scenario('Paper record v1.2: issue log keeps both values, rejection needs a reason, close-out list, six finishing times, print in sheet order', async () => {
    const N = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const q = N.p;
    await q.goto(APP + '?demo=1#/clock'); await q.click('text=Try the sample pour').catch(() => {}); await q.waitForSelector('#shell');
    await setDemoRole(q, 'Crew lead');
    await q.goto(APP + '#/clock');
    assert.match(await q.locator('.clock .cap').nth(1).innerText(), /at \d{2}:\d{2} /, '24-hour times');
    await q.click('[data-act=loadOutcome]'); await dlg(q).waitFor();
    await dlg(q).locator('select[name=rejected]').selectOption('yes');
    await dlg(q).locator('button[value=ok]').click();
    assert.match(await dlg(q).locator('#dlgErr').innerText(), /reason/i);
    await dlg(q).locator('input[name=rejectReason]').fill('Slump too high at arrival'); await dlg(q).locator('button[value=ok]').click(); await q.waitForTimeout(250);
    assert.match(await q.locator('.clock').innerText(), /Rejected: Slump too high at arrival/);
    await pickLoad(q, 'Truck 1'); await q.goto(APP + '#/clock');
    for (const t of ['bleed_start', 'bleed_end', 'first_pass', 'last_pass', 'cure_start', 'protect']) assert.equal(await q.locator(`[data-type=${t}]`).count(), 1, t + ' has its own button');
    await q.goto(APP + '#/rec');
    const log = await q.locator('#h-vl').locator('xpath=../..').innerText();
    assert.match(log, /Issue 1[\s\S]*Original: 5\.5 in[\s\S]*Competing: 6\.0 in/);
    await q.locator('[data-act=newIssue][data-text]').first().click(); await dlg(q).waitFor();
    assert.match(await dlg(q).locator('#dlgTitle').innerText(), /Issue 2/);
    await dlg(q).locator('button[value=ok]').click(); await q.waitForTimeout(250);
    await q.locator('[data-act=editIssue]').first().click(); await dlg(q).waitFor();
    await dlg(q).locator('select[name=status]').selectOption('resolved'); await dlg(q).locator('button[value=ok]').click();
    assert.match(await dlg(q).locator('#dlgErr').innerText(), /disposition/i, 'resolving needs a disposition');
    await dlg(q).locator('button[value=cancel]').click();
    await q.locator('summary', { hasText: 'Before you leave' }).click();
    await q.locator('input[data-act=closeout][data-k=labeled]').check(); await q.waitForTimeout(250);
    assert.match(await q.locator('summary', { hasText: 'Before you leave' }).innerText(), /1 of 8/);
    await q.evaluate(() => { window.print = () => {}; });
    await q.click('[data-act=printSheets]'); await q.waitForTimeout(200);
    const pr = await q.locator('#print').evaluate(n => n.textContent);
    for (const h of ['Sheet 1 · Pour setup', 'Sheet 2 · Truck and fresh tests · Truck 1', 'Sheet 3 · Finishing and curing', 'Bleeding first seen', 'Sheet 4 · Specimens', '1-1A-1', 'Sheet 5 · Quantities', 'Unexplained balance', 'Sheet 6', 'Pumpability (optional)', 'Sheet 10', 'Reason if rejected', 'Slump too high at arrival']) assert.ok(pr.includes(h), 'print has ' + h);
    await N.ctx.close();
  });

  // ---------------------------------------------------------------- pilot scenarios
  const signIn = async (p, email) => {
    await p.goto(APP + '#/start');
    await p.fill('input[name=email]', email); await p.fill('input[name=password]', 'pilot-local-only');
    await p.click('#signin button[type=submit]');
    await p.waitForSelector('#shell');
  };
  const apiTok = async email => { const r = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: 'pilot-local-only' }) }); return (await r.json()).token; };
  const snapshot = async tok => (await (await fetch(base + '/api/projects/pilot-test/snapshot', { headers: { authorization: 'Bearer ' + tok } })).json());

  const A = await newPage();
  await scenario('Pilot: crew sign-in, role from membership, no free role picker', async () => {
    await signIn(A.p, 'lead@pilot.test');
    assert.match(await A.p.locator('[data-pick=role]').innerText(), /Pilot crew lead · Crew lead/);
    await A.p.click('[data-pick=role]');
    assert.equal(await dlg(A.p).locator('[data-pickv]').count(), 1, 'only granted roles');
    await dlg(A.p).locator('button[value=cancel]').click();
    await A.p.click('[data-act=newPour]');
    const d = dlg(A.p);
    await d.locator('input[name=name]').fill('Pilot test pour (fictional)');
    await d.locator('input[name=areaName]').fill('Area 1');
    await d.locator('input[name=areaFt2]').fill('1900'); await d.locator('input[name=thicknessIn]').fill('5');
    await d.locator('button[value=ok]').click();
    await A.p.waitForTimeout(1500);
    await A.p.goto(APP + '#/clock');
    await A.p.click('[data-act=newLoad]');
    await dlg(A.p).locator('input[name=waterAt]').fill(new Date(Date.now() - 20 * 60e3 - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 16));
    await dlg(A.p).locator('select[name=waterSource]').selectOption('ticket');
    await dlg(A.p).locator('button[value=ok]').click();
    await A.p.waitForTimeout(1500);
    const s = await snapshot(await apiTok('lead@pilot.test'));
    assert.ok(s.entries.some(e => e.kind === 'pour' && e.name === 'Pilot test pour (fictional)'));
    assert.ok(s.entries.some(e => e.kind === 'load' && e.truckId === 'Truck 1' && e.water.source === 'ticket'));
    const e = await entries(A.p);
    assert.ok(e.every(x => x._sync === 'synced'), 'all acknowledged entries marked Synced');
  });

  await scenario('Phone offline, closed and reopened: app opens, entries and queue survive, reconnection syncs each once', async () => {
    await A.p.reload(); await A.p.waitForTimeout(800); // ensure the worker controls the page
    assert.ok(await A.p.evaluate(() => !!navigator.serviceWorker.controller));
    await A.ctx.setOffline(true);
    await A.p.click('[data-type=arrival]'); await A.p.waitForTimeout(200);
    await A.p.click('[data-type=discharge_start]'); await A.p.waitForTimeout(200);
    assert.match(await A.p.locator('.top .net').innerText(), /Offline · 2 unsynced/);
    // "close" the app: new page in the same offline profile
    await A.p.close();
    A.p = await A.ctx.newPage();
    await A.p.goto(APP + '#/clock');
    await A.p.waitForSelector('#shell');
    assert.match(await A.p.locator('.top .net').innerText(), /Offline · 2 unsynced/);
    assert.match(await A.p.locator('#h-log + ul').innerText(), /Pending sync/);
    await A.ctx.setOffline(false);
    await A.p.evaluate(() => dispatchEvent(new Event('online')));
    await A.p.waitForTimeout(2000);
    assert.match(await A.p.locator('.top .net').innerText(), /0 unsynced/);
    const s = await snapshot(await apiTok('lead@pilot.test'));
    assert.equal(s.entries.filter(e => e.kind === 'event' && e.type === 'arrival').length, 1);
    assert.equal(s.entries.filter(e => e.kind === 'event' && e.type === 'discharge_start').length, 1);
    const n = db.prepare("SELECT COUNT(*) n FROM revisions WHERE kind='event'").get().n;
    assert.equal(n, 2, 'each operation applied once');
  });

  const B = await newPage();
  await scenario('Interrupted sync: the service applies the batch but the reply is lost; retry adds no duplicate', async () => {
    let cut = 0;
    await A.p.route('**/api/projects/*/ops', async route => { const r = await route.fetch(); cut++; await route.abort('connectionreset'); void r; });
    await A.p.click('[data-type=discharge_end]'); await A.p.waitForTimeout(1500);
    assert.ok(cut >= 1, 'the reply was cut at least once');
    const st = (await entries(A.p)).find(e => e.kind === 'event' && e.type === 'discharge_end');
    assert.notEqual(st._sync, 'synced', 'not shown as server-confirmed while the reply is lost');
    assert.match(await A.p.locator('#h-log + ul').innerText(), /Pending sync|Failed/);
    await A.p.unroute('**/api/projects/*/ops');
    await A.p.evaluate(() => dispatchEvent(new Event('online')));
    await A.p.waitForTimeout(2000);
    const st2 = (await entries(A.p)).find(e => e.kind === 'event' && e.type === 'discharge_end');
    assert.equal(st2._sync, 'synced');
    const s = await snapshot(await apiTok('lead@pilot.test'));
    assert.equal(s.entries.filter(e => e.kind === 'event' && e.type === 'discharge_end').length, 1);
    assert.equal(db.prepare("SELECT COUNT(*) n FROM revisions WHERE kind='event'").get().n, 3, 'applied exactly once');
  });

  await scenario('Device restart: browser fully closed offline and relaunched; sign-in, entries and queue survive; sync once on reconnect', async () => {
    const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'obfr-profile-'));
    let pc = await chromium.launchPersistentContext(udd, { viewport: { width: 390, height: 844 } });
    let pp = pc.pages()[0] || await pc.newPage(); pp.on('pageerror', e => errors.push(e.message));
    await signIn(pp, 'lead@pilot.test');
    await pp.reload(); await pp.waitForSelector('#shell'); await pp.waitForTimeout(800);
    await pc.setOffline(true);
    await pp.goto(APP + '#/read'); await pp.waitForSelector('#shell');
    await pp.locator('details[data-open=env] summary').click();
    await pp.click('[data-act=addEnv]');
    await dlg(pp).locator('input[name=ambientF]').fill('61'); await dlg(pp).locator('input[name=rh]').fill('72'); await dlg(pp).locator('input[name=instrument]').fill('Kestrel 3000 (fictional)');
    await dlg(pp).locator('button[value=ok]').click(); await pp.waitForTimeout(300);
    await pc.close();                                   // the whole browser process ends
    pc = await chromium.launchPersistentContext(udd, { viewport: { width: 390, height: 844 }, offline: true });
    pp = pc.pages()[0] || await pc.newPage(); pp.on('pageerror', e => errors.push(e.message));
    await pp.goto(APP + '#/read'); await pp.waitForSelector('#shell');
    assert.match(await pp.locator('.top .net').innerText(), /Offline · 1 unsynced/);
    const e1 = (await entries(pp)).filter(e => e.kind === 'env' && e.ambientF === 61);
    assert.equal(e1.length, 1); assert.equal(e1[0]._sync, 'pending');
    await pc.setOffline(false);
    await pp.evaluate(() => dispatchEvent(new Event('online'))); await pp.waitForTimeout(2000);
    const s = await snapshot(await apiTok('lead@pilot.test'));
    assert.equal(s.entries.filter(e => e.kind === 'env' && e.ambientF === 61).length, 1);
    assert.equal((await entries(pp)).find(e => e.kind === 'env' && e.ambientF === 61)._sync, 'synced');
    await pc.close();
  });

  await scenario('Two devices edit the volume record: both survive; reviewer reconciles with a reason and history', async () => {
    await A.p.goto(APP + '#/read');
    await A.p.fill('[data-vol=returned]', '0.25'); await A.p.click('[data-act=saveVol]'); await A.p.waitForTimeout(1500);
    await signIn(B.p, 'tech@pilot.test'); await B.p.waitForTimeout(1200);
    await A.ctx.setOffline(true); await B.ctx.setOffline(true);
    await A.p.goto(APP + '#/read'); await A.p.fill('[data-vol=returned]', '0.5'); await A.p.fill('[data-vol=explanation]', 'Device A: returned to plant'); await A.p.click('[data-act=saveVol]');
    await B.p.goto(APP + '#/read'); await B.p.fill('[data-vol=returned]', '0.4'); await B.p.fill('[data-vol=explanation]', 'Device B: per ticket'); await B.p.click('[data-act=saveVol]');
    await A.ctx.setOffline(false); await A.p.evaluate(() => dispatchEvent(new Event('online'))); await A.p.waitForTimeout(1500);
    await B.ctx.setOffline(false); await B.p.evaluate(() => dispatchEvent(new Event('online'))); await B.p.waitForTimeout(1500);
    assert.match(await B.p.locator('.top').innerText(), /1 conflict/);
    const R = await newPage();
    await signIn(R.p, 'review@pilot.test'); await R.p.waitForTimeout(1200);
    await R.p.goto(APP + '#/rec');
    await R.p.click('[data-act=resolve]');
    const t = await dlg(R.p).innerText();
    assert.match(t, /Device A/); assert.match(t, /Device B/);
    await dlg(R.p).locator('select[name=choice]').selectOption('incoming');
    await dlg(R.p).locator('input[name=reason]').fill('Ticket confirms 0.4 yd³ returned');
    await dlg(R.p).locator('button[value=ok]').click(); await R.p.waitForTimeout(800);
    const tok = await apiTok('review@pilot.test');
    const vol = (await snapshot(tok)).entries.find(e => e.kind === 'volume');
    assert.equal(vol.returned, '0.4');
    const h = await (await fetch(`${base}/api/projects/pilot-test/history/${vol.id}`, { headers: { authorization: 'Bearer ' + tok } })).json();
    assert.equal(h.revisions.length, 3); assert.match(h.revisions[2].reason, /Ticket confirms/);
    await R.ctx.close();
  });

  await scenario('Privacy: a member of another project sees nothing; signing in as another user does not show previous records', async () => {
    const tok = await apiTok('outsider@pilot.test');
    assert.equal((await fetch(base + '/api/projects/pilot-test/snapshot', { headers: { authorization: 'Bearer ' + tok } })).status, 404);
    await A.p.click('[data-act=menu]'); await dlg(A.p).locator('button[value=out]').click();
    await A.p.waitForSelector('.launch');
    await signIn(A.p, 'outsider@pilot.test'); await A.p.waitForTimeout(800);
    const e = await entries(A.p);
    assert.equal(e.length, 0, 'outsider device store is empty');
    assert.ok(!(await A.p.content()).includes('Pilot test pour'));
  });

  // ---------------------------------------------------------------- emulated devices (--devices)
  // Chromium with each device's viewport, pixel ratio, touch and user agent. This is NOT Safari/WebKit
  // and NOT a physical device: iOS Safari storage limits, camera capture and install flow are untested here.
  if (process.argv.includes('--devices')) {
    const { devices } = require('playwright');
    const list = [['iPhone 13', devices['iPhone 13']], ['iPhone SE', devices['iPhone SE']], ['iPad (gen 7)', devices['iPad (gen 7)']], ['iPad landscape', devices['iPad (gen 7) landscape']], ['Pixel 7', devices['Pixel 7']], ['Galaxy S9+', devices['Galaxy S9+']], ['Desktop 1440', { viewport: { width: 1440, height: 900 } }]];
    for (const [name, dev] of list) {
      await scenario(`Emulated ${name}: demo loads, five tabs reachable, no overflow, 44 px targets, works offline after first visit`, async () => {
        const { defaultBrowserType, ...opts } = dev; void defaultBrowserType;
        const ctx = await browser.newContext(opts); const q = await ctx.newPage(); q.setDefaultTimeout(8000);
        q.on('pageerror', e => errors.push(name + ': ' + e.message));
        await q.goto(APP); await q.click('text=Try the sample pour'); await q.waitForSelector('#shell');
        await q.reload(); await q.waitForSelector('#shell'); await q.waitForTimeout(600);
        for (const tab of ['clock', 'spec', 'read', 'rate', 'rec']) {
          await q.goto(APP + '#/' + tab); await q.waitForTimeout(150);
          const m = await q.evaluate(() => ({ ow: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('.tabs a, main .b')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 44).length, tabs: document.querySelectorAll('.tabs a').length }));
          assert.ok(m.ow <= 0, `${tab}: ${m.ow}px horizontal overflow`); assert.equal(m.small, 0, `${tab}: targets under 44 px`); assert.equal(m.tabs, 5);
        }
        const man = await (await fetch(APP + 'manifest.webmanifest')).json();
        assert.equal(man.display, 'standalone'); assert.ok(man.icons.some(i => i.sizes === '512x512'));
        assert.ok(await q.evaluate(() => !!navigator.serviceWorker.controller), 'service worker controls the page (installable, offline)');
        await ctx.setOffline(true); await q.reload(); await q.waitForSelector('#shell');
        assert.match(await q.locator('.top').innerText(), /DEMO/);
        if (shotsDir) { await ctx.setOffline(false); for (const tab of ['clock', 'read', 'rec']) { await q.goto(APP + '#/' + tab); await q.waitForTimeout(250); await q.screenshot({ path: path.join(shotsDir, `device-${name.replace(/\W+/g, '-')}-${tab}.png`) }); } }
        await ctx.close();
      });
    }
  }

  await scenario('Pilot: a crew member changes their own password from the menu', async () => {
    const C = await newPage();
    await signIn(C.p, 'finisher@pilot.test');
    await C.p.click('[data-act=menu]'); await dlg(C.p).locator('button[value=pw]').click();
    const d = dlg(C.p);
    await d.locator('input[name=current]').fill('pilot-local-only'); await d.locator('input[name=next]').fill('finisher-new-pass-1'); await d.locator('input[name=again]').fill('finisher-new-pass-1');
    await d.locator('button[value=ok]').click(); await C.p.waitForTimeout(800);
    assert.match(await C.p.locator('.toast').innerText(), /Password changed/);
    const ok = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'finisher@pilot.test', password: 'finisher-new-pass-1' }) });
    assert.equal(ok.status, 200);
    await C.ctx.close();
  });

  await A.ctx.close(); await B.ctx.close();
  await browser.close(); srv.close();
  console.log('\nField Record acceptance (Chromium emulation; no physical devices, no WebKit)');
  for (const r of results) console.log(`${r[0]}  ${r[1]}  (${r[2]} ms)${r[3] ? '\n      ' + r[3] : ''}`);
  if (errors.length) console.log('\nPage errors:\n' + errors.join('\n'));
  const fail = results.filter(r => r[0] === 'FAIL').length + (errors.length ? 1 : 0);
  console.log(`\n${results.length - results.filter(r => r[0] === 'FAIL').length} of ${results.length} scenarios passed`);
  process.exit(fail ? 1 : 0);
})();
