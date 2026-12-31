/* Makes the masthead picture on /opennews/: one of our jobsite photographs redrawn in dots, the way newspapers engrave portraits.
   The dots are placed by weighted Voronoi stippling (Adrian Secord, 2002) with d3-delaunay 6.0.6 (ISC, https://github.com/d3/d3-delaunay), which the site doesn't load.
   npm i --no-save d3-delaunay@6.0.6 && CHROME=... node tools/opennews-stipple.mjs [photo] [left top width height, as shares of the photo] [dots] [out folder]
   Writes stipple.js, which opennews/masthead.js draws. */
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core'; import { Delaunay } from 'd3-delaunay';
const [photo = 'img/pe-screeding.jpg', l = 0, t = .2, w = 1, h = .62, count = 19000, out = 'opennews/masthead'] = process.argv.slice(2), W = 960;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), page = await browser.newPage();
const url = `data:image/jpeg;base64,${fs.readFileSync(photo).toString('base64')}`;
const { H, data } = await page.evaluate(async ({ url, box, W }) => {
  const im = new Image(); im.src = url; await im.decode();
  const [l, t, w, h] = box, sw = im.width * w, sh = im.height * h, H = Math.round(W * sh / sw), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, im.width * l, im.height * t, sw, sh, 0, 0, W, H);
  return { H, data: Array.from(g.getImageData(0, 0, W, H).data) };
}, { url, box: [l, t, w, h].map(Number), W });
/* light becomes ink, because the page behind is dark. Local contrast is raised so people and tools stay readable, and the left side fades out behind the name. */
const N = W * H, light = new Float32Array(N), vest = new Uint8Array(N);
for (let i = 0; i < N; i++) { const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]; light[i] = (.3 * r + .59 * g + .11 * b) / 255; const hi = Math.max(r, g, b), lo = Math.min(r, g, b); vest[i] = +(hi > 150 && (hi - lo) / hi > .5 && r > 150 && b < 120 && (r > g * 1.35 || (g > 205 && r > 175))) }
const blur = (a, R) => { const pass = (s, len, n, step, jump) => { const o = new Float32Array(N); for (let j = 0; j < n; j++) { let sum = 0; const at = i => s[j * jump + Math.min(len - 1, Math.max(0, i)) * step]; for (let i = -R; i <= R; i++) sum += at(i); for (let i = 0; i < len; i++) { o[j * jump + i * step] = sum / (2 * R + 1); sum += at(i + R + 1) - at(i - R) } } return o }; return pass(pass(a, W, H, 1, W), H, W, W, 1) };
const wide = blur(blur(light, 28), 28), ink = new Float32Array(N);
for (let i = 0; i < N; i++) { const v = Math.min(1, Math.max(0, .5 * light[i] + .5 * (.42 + 1.9 * (light[i] - wide[i])))); const f = Math.min(1, Math.max(0, (i % W / W - .12) / .36)), fade = f * f * (3 - 2 * f); ink[i] = fade * (.012 + Math.pow(vest[i] ? Math.max(v, .85) : v, 2.5)) + 1e-5 }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, P = new Float64Array(count * 2);
for (let i = 0; i < count;) { const x = rnd() * W, y = rnd() * H; if (rnd() < ink[(y | 0) * W + (x | 0)]) { P[i * 2] = x; P[i * 2 + 1] = y; i++ } }
const mass = new Float64Array(count), area = new Float64Array(count), warm = new Float64Array(count);
for (let k = 0; k < 45; k++) {
  const d = new Delaunay(P), sx = new Float64Array(count), sy = new Float64Array(count); mass.fill(0); area.fill(0); warm.fill(0);
  for (let y = 0, near = 0; y < H; y++) { let j = near; for (let x = 0; x < W; x++) { const i = y * W + x, m = ink[i]; j = d.find(x + .5, y + .5, j); if (!x) near = j; mass[j] += m; sx[j] += m * (x + .5); sy[j] += m * (y + .5); area[j]++; warm[j] += vest[i] } }
  for (let j = 0; j < count; j++) if (mass[j]) { P[j * 2] = sx[j] / mass[j]; P[j * 2 + 1] = sy[j] / mass[j] }
}
const buf = Buffer.alloc(count * 6);
for (let j = 0; j < count; j++) { const v = area[j] ? mass[j] / area[j] : 0; buf.writeUInt16LE(Math.round(P[j * 2] / W * 65535), j * 6); buf.writeUInt16LE(Math.round(P[j * 2 + 1] / H * 65535), j * 6 + 2); buf[j * 6 + 4] = Math.round(255 * Math.min(1, .3 + .7 * Math.sqrt(v))); buf[j * 6 + 5] = +(warm[j] > area[j] * .4) }
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'stipple.js'), `/* ${path.basename(photo)} as ${count} dots, made by tools/opennews-stipple.mjs. Six bytes a dot: x and y as 16-bit, then size and color. */\nwindow.onStipple={w:${W},h:${H},d:"${buf.toString('base64')}"};\n`);
await browser.close(); console.log(`${count} dots, ${W} by ${H}`);
