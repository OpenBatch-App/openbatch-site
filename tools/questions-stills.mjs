/* Makes the still pictures for "Four questions" (questions-scene/drawn-*.webp) from the last moment of each drawn film.
   They show before a film plays, and stay with reduced motion. Set CHROME to a browser's path if Chrome isn't installed. */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
const ROOT = path.join(import.meta.dirname, '..');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 960, height: 672 }, deviceScaleFactor: 1.5 });
await page.setContent('<!DOCTYPE html><body style="margin:0"></body>');
for (const f of ['scene-kit/kit.js', 'questions-scene/draw.js']) await page.addScriptTag({ path: path.join(ROOT, f) });
for (const name of ['place', 'load', 'cost', 'count']) {
  await page.evaluate(n => { document.querySelector('.fq-draw')?.remove(); const s = window.__obFour.make(n); s.currentTime = s.duration; s.style.cssText = 'display:block;width:960px;height:672px'; document.body.append(s); }, name);
  const png = (await page.screenshot()).toString('base64');
  const webp = await page.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .84).split(',')[1]; }, png);
  fs.writeFileSync(path.join(ROOT, `questions-scene/drawn-${name}.webp`), Buffer.from(webp, 'base64'));
}
await browser.close();
