/* Makes the masthead pictures on /opennews/: industry photographs printed in our greens, all the same shape.
   src/_data/opennewsPhotos.json lists them, with who took each one, its license and the part we use (left, top, width, height, as shares of the photo).
   Uses sharp 0.35 (Apache-2.0, https://github.com/lovell/sharp), which the site doesn't load.
   Save each original as <id>.jpg in one folder, then: npm i --no-save sharp && node tools/opennews-masthead.mjs <folder> [id] */
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const [folder, only] = process.argv.slice(2), W = 2000, H = 960, out = 'opennews/masthead';
if (!folder) { console.error('Give the folder that holds the original photographs.'); process.exit(1) }
const GREEN = [[9, 32, 27], [18, 59, 50], [74, 118, 104], [160, 190, 176], [236, 243, 238]], clamp = v => Math.min(1, Math.max(0, v));
const ramp = v => { const x = v * (GREEN.length - 1), i = Math.min(GREEN.length - 2, x | 0), f = x - i; return GREEN[i].map((c, k) => c + (GREEN[i + 1][k] - c) * f) };
fs.mkdirSync(out, { recursive: true });
for (const p of JSON.parse(fs.readFileSync('src/_data/opennewsPhotos.json', 'utf8')).filter(p => !only || p.id === only)) {
  const photo = path.join(folder, `${p.id}.jpg`), { width, height } = await sharp(photo).metadata(), [l, t, w, h] = p.crop;
  const { data } = await sharp(photo).extract({ left: Math.round(width * l), top: Math.round(height * t), width: Math.round(width * w), height: Math.round(height * h) }).resize({ width: W, height: H, fit: 'cover', kernel: 'lanczos3' }).sharpen({ sigma: 1.1, m1: .4, m2: 1.6 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  /* pull each photo to the same middle brightness, so the headline reads the same over all of them */
  const y = new Float32Array(W * H); let sum = 0; for (let i = 0; i < y.length; i++) sum += y[i] = (.3 * data[i * 3] + .59 * data[i * 3 + 1] + .11 * data[i * 3 + 2]) / 255;
  const power = clamp((Math.log(.36) / Math.log(sum / y.length) - .7) / 1.6) * 1.6 + .7, px = Buffer.alloc(W * H * 3);
  for (let i = 0; i < y.length; i++) { const c = ramp(Math.pow(clamp(y[i]), power)); for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.round(c[k]) }
  const pic = sharp(px, { raw: { width: W, height: H, channels: 3 } });
  for (const s of [1000, 2000]) await pic.clone().resize({ width: s }).webp({ quality: 70, effort: 6 }).toFile(`${out}/${p.id}-${s}.webp`);
  console.log(p.id, power.toFixed(2));
}
