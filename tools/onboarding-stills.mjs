/* Takes the still picture of each OpenOnboarding lesson from the built site: onboarding/stills/<id>.jpg for the lesson and link previews, and
   <id>-s.jpg for the list. Run "npm run build" first, then "node tools/onboarding-stills.mjs [lesson-id…]", then build again.
   Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
const ROOT = path.join(import.meta.dirname, '..'), OUT = path.join(ROOT, '_site'), TO = path.join(ROOT, 'onboarding', 'stills');
const { lessons } = createRequire(import.meta.url)('../src/_data/onboarding.js');
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' };
const server = http.createServer((q, r) => {
  let f = path.join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(OUT) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0);
await new Promise(r => server.once('listening', r));
/* what each picture shows, for the lessons whose first view isn't the best one */
const POSE = {
  'cement-or-concrete': async p => { for (let i = 0; i < 4; i++) await p.locator('.oo-add').nth([3, 2, 0, 1][i]).click(); },
  'why-it-hardens': p => p.evaluate(() => { const r = document.getElementById('ooTime'); r.value = 34; r.oninput() }),
  'rock-to-powder': p => p.evaluate(() => __ooStage.select(2)),
  'ready-mix-or-precast': async p => { for (let i = 0; i < 6; i++) { await p.locator('.oo-opt').first().click(); if (i < 5) await p.click('.oo-go') } },
  'one-load': p => p.evaluate(() => __ooStage.select(3)),
  'the-mix': async p => { await p.click('.oo-opt'); await p.click('.oo-go'); await p.locator('.oo-opt').nth(1).click(); await p.click('.oo-go'); },
  'whats-next': p => p.fill('#ooIni', 'OB')
};
fs.mkdirSync(TO, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const only = process.argv.slice(2), todo = lessons.filter(l => !only.length || only.includes(l.id));
await Promise.all([0, 1, 2].map(async k => {
  const c = await browser.newContext({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), p = await c.newPage();
  await c.route(u => u.origin !== `http://localhost:${server.address().port}`, r => r.abort());
  for (const l of todo.filter((_, i) => i % 3 === k)) {
    await p.goto(`http://localhost:${server.address().port}${l.url}`, { waitUntil: 'load' });
    await p.addStyleTag({ content: 'body>header,.nav{display:none!important}.oo-stage>.in{border-radius:0!important}.oo-view :is(button){visibility:hidden!important}.oo-view{width:600px!important;border-radius:0}' });
    await p.waitForTimeout(700); await POSE[l.id]?.(p); await p.waitForTimeout(500);
    await p.locator('.oo-view').screenshot({ path: path.join(TO, `${l.id}.jpg`), type: 'jpeg', quality: 78 });
    const small = await c.newPage(); await small.setViewportSize({ width: 240, height: 139 });
    await small.setContent(`<body style="margin:0"><img style="display:block;width:240px;height:139px;object-fit:cover" src="data:image/jpeg;base64,${fs.readFileSync(path.join(TO, `${l.id}.jpg`)).toString('base64')}">`);
    await small.screenshot({ path: path.join(TO, `${l.id}-s.jpg`), type: 'jpeg', quality: 80 }); await small.close();
    console.log(l.id);
  }
}));
await browser.close(); server.close();
