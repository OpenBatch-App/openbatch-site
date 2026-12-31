/* Makes the masthead picture on /opennews/: an industry photograph printed in our greens, with lime for any safety vests.
   Uses sharp 0.35 (Apache-2.0, https://github.com/lovell/sharp), which the site doesn't load.
   npm i --no-save sharp && node tools/opennews-masthead.mjs [photo] [left top width height, as shares of the photo] [output without extension] [novest] */
// The current picture: TPI Polene cement plant, Saraburi, Thailand, 2023, by Paul_012, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:TPI_Polene_Saraburi_cement_plant,_2023.jpg
// Made with: node tools/opennews-masthead.mjs plant.jpg 0 .06 1 .72 opennews/masthead novest
import sharp from 'sharp';
const [photo = 'img/pe-screeding.jpg', l = 0, t = .2, w = 1, h = .62, out = 'opennews/masthead', vests] = process.argv.slice(2), W = 2000;
const { width, height } = await sharp(photo).metadata(), crop = { left: Math.round(width * l), top: Math.round(height * t), width: Math.round(width * w), height: Math.round(height * h) };
const { data, info } = await sharp(photo).extract(crop).resize({ width: W, kernel: 'lanczos3' }).sharpen({ sigma: 1.1, m1: .4, m2: 1.6 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const N = info.width * info.height, clamp = v => Math.min(1, Math.max(0, v)), soft = (v, a, b) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x) };
/* how much of each pixel is vest: strong orange or yellow-green, softened so the edge has no steps */
const mask = Buffer.alloc(N);
for (let i = 0; i < N; i++) { const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2], hi = Math.max(r, g, b), sat = hi ? (hi - Math.min(r, g, b)) / hi : 0;
  mask[i] = 255 * soft(sat, .5, .72) * soft(hi, 120, 175) * Math.max(soft(r / (g + 1), 1.35, 1.6), soft(g, 185, 215) * soft(r, 150, 185)) }
const vest = await sharp(mask, { raw: { width: info.width, height: info.height, channels: 1 } }).blur(1.6).toColourspace('b-w').raw().toBuffer();
const ramp = (stops, v) => { const x = v * (stops.length - 1), i = Math.min(stops.length - 2, x | 0), f = x - i; return stops[i].map((c, k) => c + (stops[i + 1][k] - c) * f) };
const GREEN = [[9, 32, 27], [18, 59, 50], [74, 118, 104], [160, 190, 176], [236, 243, 238]], LIME = [[20, 48, 24], [84, 124, 44], [160, 208, 88], [189, 235, 115], [232, 252, 200]];
const px = Buffer.alloc(N * 3);
for (let i = 0; i < N; i++) { const y = clamp((.3 * data[i * 3] + .59 * data[i * 3 + 1] + .11 * data[i * 3 + 2]) / 255), v = Math.pow(y, 1.18), a = ramp(GREEN, v), b = ramp(LIME, Math.min(1, v * 1.15)), m = vests === 'novest' ? 0 : vest[i] / 255; for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.round(a[k] + (b[k] - a[k]) * m) }
const pic = sharp(px, { raw: { width: info.width, height: info.height, channels: 3 } });
for (const s of [1000, 2000]) await pic.clone().resize({ width: s }).webp({ quality: 80, effort: 6 }).toFile(`${out}-${s}.webp`);
console.log(info.width, info.height);
