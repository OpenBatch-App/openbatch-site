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
  catch (e) { results.push(['FAIL', name, Date.now() - t0, e.message.split('\n').slice(0,3).join(' | ')]); if (global.__shot) await global.__shot(name).catch(() => {}); }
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

  await scenario('T1 placed, T2 discharging, T3 in transit: independent clocks, no T3 finishing, every tab keeps T3', async () => {
    await p.goto(APP + '#/clock');
    const chips = await p.locator('.loads button[data-id]').allInnerTexts();
    assert.match(chips.join('|'), /T1[\s\S]*Discharged[\s\S]*T2[\s\S]*Discharging[\s\S]*T3[\s\S]*In transit/);
    assert.match(await p.locator('[data-pick=load]').innerText(), /T3 · In transit/);
    assert.equal(await p.locator('[data-type=bleed_end]').count(), 0, 'no Bleeding ends button for T3');
    assert.match(await p.locator('.gate').innerText(), /T3 is in transit/);
    const c1 = await p.locator('.loads button[data-id] .mono').allInnerTexts();
    assert.equal(new Set(c1).size, 3, 'three different clocks');
    for (const tab of ['spec', 'read', 'rate', 'rec']) {
      await p.goto(APP + '#/' + tab);
      assert.match(await p.locator('[data-pick=load]').innerText(), /T3/, tab + ' keeps T3');
    }
    await p.goto(APP + '#/spec');
    assert.match(await p.locator('.empty').first().innerText(), /No specimens from T3/);
    await setDemoRole(p, 'Field technician');
    await p.goto(APP + '#/read');
    assert.match(await p.locator('[data-act=saveReading]').innerText(), /to T3/);
    await p.fill('input[name=value]', '5.0');
    await p.click('[data-act=saveReading]');
    await p.waitForTimeout(300);
    const r = (await entries(p)).filter(e => e.kind === 'reading' && e.value === '5.0');
    assert.equal(r.length, 1); assert.equal(r[0].loadId, 'demo-load-t3', 'saved against T3, not T1');
  });

  await scenario('Switching load with an open draft asks to save, keep or discard; a kept draft stays bound to its load', async () => {
    await p.goto(APP + '#/read');
    await p.fill('input[name=value]', '6.25');
    await p.waitForTimeout(500);
    await pickLoad(p, 'T1');
    await dlg(p).waitFor();
    assert.match(await dlg(p).innerText(), /reading for T3/);
    await dlg(p).locator('button[value=keep]').click();
    await p.waitForTimeout(200);
    assert.match(await p.locator('[data-pick=load]').innerText(), /T1/);
    assert.match(await p.locator('.draftnote').innerText(), /belongs to T3/);
    assert.match(await p.locator('[data-act=saveReading]').innerText(), /to T3/);
    await p.click('[data-act=saveReading]'); await p.waitForTimeout(300);
    const r = (await entries(p)).find(e => e.kind === 'reading' && e.value === '6.25');
    assert.equal(r.loadId, 'demo-load-t3');
  });

  await scenario('Two loads feed one area; a shared finishing event appears once with both load links; a returning truck gets a new trip', async () => {
    await setDemoRole(p, 'Crew lead');
    await pickLoad(p, 'T2');
    await p.goto(APP + '#/clock');
    await p.click('[data-type=float]');
    await p.waitForTimeout(300);
    const fl = (await entries(p)).filter(e => e.kind === 'event' && e.type === 'float');
    assert.equal(fl.length, 1);
    assert.deepEqual(fl[0].loadIds.sort(), ['demo-load-t1', 'demo-load-t2']);
    assert.equal(fl[0].loadId, null);
    assert.match(await p.locator('#h-log + ul').innerText(), /Floating/);
    await pickLoad(p, 'T1');
    assert.match(await p.locator('#h-log + ul').innerText(), /Floating/, 'appears on T1 too');
    await p.click('[data-act=newTrip]');
    await dlg(p).locator('button[value=ok]').click();
    await p.waitForTimeout(300);
    assert.match(await p.locator('[data-pick=load]').innerText(), /T1 · trip 2/);
    assert.match(await p.locator('.clock').innerText(), /Water contact unconfirmed/);
    const l = (await entries(p)).filter(e => e.kind === 'load' && e.truckId === 'T1');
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
    await pickLoad(p, 'T2');
    await p.goto(APP + '#/spec');
    await p.locator('[data-f=type][data-v=beam]').click();
    await p.selectOption('select[name=nominalAgeDays]', '14');
    await p.click('[data-act=saveSpec]');
    assert.match(await p.locator('#spErr').innerText(), /fiber/i);
    await p.locator('[data-f=fiber][data-v=unknown]').click();
    await p.click('[data-act=saveSpec]'); await p.waitForTimeout(300);
    const b = (await entries(p)).filter(e => e.kind === 'specimen' && e.type === 'beam' && e.pourId === 'demo-pour-b');
    assert.equal(b.length, 2); assert.equal(b[1].fiber, 'unknown'); assert.equal(b[1].loadId, 'demo-load-t2');
    await p.click('[data-pick=pour]'); await dlg(p).locator('[data-pickv=demo-pour-a]').click(); await p.waitForTimeout(200);
    await p.goto(APP + '#/spec');
    assert.match(await p.locator('.item').first().innerText(), /Nominal 56 d · Tested at 59 d/);
    await p.goto(APP + '#/rec');
    const oi = await p.locator('.openl').innerText();
    assert.match(oi, /A-BEAM-01: fiber unknown/); assert.match(oi, /Tested at 59 d/);
    await p.click('[data-pick=pour]'); await dlg(p).locator('[data-pickv=demo-pour-b]').click(); await p.waitForTimeout(200);
  });

  await scenario('Differing readings, provisional volume and EPD hold all appear in review', async () => {
    await p.goto(APP + '#/rec');
    const oi = await p.locator('.openl').innerText();
    assert.match(oi, /Slump, T1 reported two ways: 5.5 in .* vs 6.0 in/);
    assert.match(oi, /30.00 yd³ ticketed vs 29.32 yd³ geometric \(0.68 yd³, 2.26%\)/);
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
    assert.ok(pre.includes('Discharge, T1'), 'released photo listed');
  });

  await scenario('Demo resets to the sample', async () => {
    await p.goto(APP + '#/rec');
    await p.click('[data-act=resetDemo]'); await dlg(p).locator('button[value=ok]').click(); await p.waitForTimeout(600);
    const e = await entries(p);
    assert.ok(!e.some(x => x.kind === 'reading' && x.value === '5.0'));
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
    await p.locator('#field-record-entry a', { hasText: 'Try the sample pour' }).click();
    await p.waitForURL(/field-app\//);
    await p.waitForSelector('#shell, .launch');
    await p.goto(APP + '#/rec'); await p.reload(); await p.waitForSelector('#shell');
    assert.match(await p.title(), /Record · OpenBatch Field Record/);
    await p.goBack(); await p.goBack();
    await p.goto(APP + '#/clock');
    await p.click('[data-act=menu]'); await dlg(p).locator('a', { hasText: 'View field research' }).click();
    await p.waitForURL(/#\/field$/);
    assert.match(await p.locator('#h-field').innerText(), /Point Edwards/);
    await p.goto(base + '/platform/#lab');
    await p.waitForSelector('text=Open Field Record');
    await p.goto(base + '/#/research/library'); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => !!navigator.serviceWorker.controller), false, 'site pages are not controlled by the field worker');
    const reg = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(r => r.scope));
    assert.deepEqual(reg, [base + '/field-app/']);
  });
  await dctx.close();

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
    assert.ok(s.entries.some(e => e.kind === 'load' && e.truckId === 'T1' && e.water.source === 'ticket'));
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

  await A.ctx.close(); await B.ctx.close();
  await browser.close(); srv.close();
  console.log('\nField Record acceptance (Chromium emulation)');
  for (const r of results) console.log(`${r[0]}  ${r[1]}  (${r[2]} ms)${r[3] ? '\n      ' + r[3] : ''}`);
  if (errors.length) console.log('\nPage errors:\n' + errors.join('\n'));
  const fail = results.filter(r => r[0] === 'FAIL').length + (errors.length ? 1 : 0);
  console.log(`\n${results.length - results.filter(r => r[0] === 'FAIL').length} of ${results.length} scenarios passed`);
  process.exit(fail ? 1 : 0);
})();
