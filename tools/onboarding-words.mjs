/* Takes the picture for each word on /onboarding/words/: onboarding/words/<id>.jpg. Some are closer looks at a moment in a lesson (LESSON below);
   the rest are drawn by tools/onboarding-words-art.js from the same kit. Run "npm run build" first, then
   "node tools/onboarding-words.mjs [word-id…]", then build again. Set CHROME to a browser's path if Chrome isn't installed. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
const ROOT = path.join(import.meta.dirname, '..'), OUT = path.join(ROOT, '_site'), TO = path.join(ROOT, 'onboarding', 'words');
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml' };
const server = http.createServer((q, r) => {
  let f = path.join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(OUT) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0);
await new Promise(r => server.once('listening', r));
const at = `http://localhost:${server.address().port}`;
/* word: [lesson, stop, seconds into it, and, to crop it, left, top and width]. The height follows, at 8 to 5 */
const LESSON = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'onboarding-words-lessons.json'), 'utf8'));
const only = process.argv.slice(2), want = id => !only.length || only.includes(id);
fs.mkdirSync(TO, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const size = { viewport: { width: 1240, height: 900 }, deviceScaleFactor: 1.5 };
const jobs = Object.entries(LESSON).filter(([id]) => want(id)).map(([id, [lesson, stop, sec, x, y, w]]) => async () => {
  const p = await browser.newPage(size);
  await p.goto(`${at}/onboarding/${lesson}/`, { waitUntil: 'load' });
  await p.evaluate(i => { document.querySelector('.oo-view').scrollIntoView({ block: 'center' }); __ooStage.select(i); }, stop);
  await p.waitForTimeout(sec * 1000);
  /* the drawing is copied as it stands at that moment, and shown on its own */
  await p.evaluate(([x, y, w]) => { const s = document.getElementById('ooPic').cloneNode(true), v = s.getAttribute('viewBox').split(' ').map(Number); if (x == null) { w = v[3] * 1.6; x = v[0] + (v[2] - w) / 2; y = v[1]; } s.setAttribute('viewBox', `${x} ${y} ${w} ${w * .625}`); s.setAttribute('width', 480); s.setAttribute('height', 300); s.id = 'word'; s.style.cssText = 'display:block;position:fixed;inset:0;z-index:99999;width:480px;height:300px'; document.body.replaceChildren(s); }, [x, y, w]);
  await p.screenshot({ path: path.join(TO, `${id}.jpg`), type: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: 480, height: 300 } });
  if (process.env.SHOW) console.log(id, await p.evaluate(() => document.getElementById('word').getAttribute('viewBox')));
  await p.close();
});
jobs.push(async () => {
  const p = await browser.newPage(size), src = fs.readFileSync(path.join(ROOT, 'tools', 'onboarding-words-art.js'), 'utf8');
  await p.goto(`${at}/onboarding/cement-or-concrete/`, { waitUntil: 'load' });
  await p.addScriptTag({ content: src });
  const ids = (await p.evaluate(() => __obWords.ids)).filter(want);
  for (const id of ids) {
    /* drawing one empties the page, so each starts from a fresh load */
    await p.goto(`${at}/onboarding/cement-or-concrete/`, { waitUntil: 'load' }); await p.addScriptTag({ content: src });
    await p.evaluate(id => { __obWords.draw(id); document.body.style.margin = 0; }, id);
    await p.screenshot({ path: path.join(TO, `${id}.jpg`), type: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: 480, height: 300 } });
  }
  await p.close();
});
await Promise.all([0, 1, 2, 3].map(async k => { for (let i = k; i < jobs.length; i += 4) await jobs[i](); }));
await browser.close(); server.close();
