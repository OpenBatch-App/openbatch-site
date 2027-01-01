/* Makes the masthead pictures on /opennews/: photographs of concrete projects in rich color, all the same shape.
   src/_data/opennewsPhotos.json lists them, with who took each one, its license and the part we use (left, top, width, height, as shares of the photo).
   The page shows six a week, in the order of that list, so add photos six at a time.
   Uses sharp 0.35 (Apache-2.0, https://github.com/lovell/sharp), which the site doesn't load.
   Save each original as <id>.jpg in one folder, then: npm i --no-save sharp && node tools/opennews-masthead.mjs <folder> [id]
   If the look changes again, change the word "color" in the file names too: browsers keep an old picture under an old name. */
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const [folder, only] = process.argv.slice(2), W = 2000, H = 960, out = 'opennews/masthead';
if (!folder) { console.error('Give the folder that holds the original photographs.'); process.exit(1) }
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, t) => a + (b - a) * t, light = (d, i) => (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255;
const SHADOW = [.02, .03, .035], WARM = [1.01, 1, .97];
fs.mkdirSync(out, { recursive: true });
for (const p of JSON.parse(fs.readFileSync('src/_data/opennewsPhotos.json', 'utf8')).filter(p => !only || p.id === only)) {
  const photo = path.join(folder, `${p.id}.jpg`), { width, height } = await sharp(photo).metadata(), [l, t, w, h] = p.crop;
  const cut = sharp(await sharp(photo).extract({ left: Math.round(width * l), top: Math.round(height * t), width: Math.round(width * w), height: Math.round(height * h) }).resize({ width: W, height: H, fit: 'cover', kernel: 'lanczos3' }).removeAlpha().png().toBuffer());
  const d = await cut.clone().raw().toBuffer(), soft = await cut.clone().blur(45).raw().toBuffer(), px = Buffer.alloc(d.length);
  /* pull each photo toward the same middle brightness, so the six sit together; a photo with a white sky can set its own "power" (lower is brighter) */
  let sum = 0; for (let i = 0; i < d.length; i += 3) sum += light(d, i);
  const power = p.power || Math.min(1.5, Math.max(.8, Math.log(.4) / Math.log(sum / (W * H))));
  for (let i = 0; i < d.length; i += 3) {
    const was = light(d, i); let y = Math.pow(clamp(was + (was - light(soft, i)) * .3), power); y = mix(y, y * y * (3 - 2 * y), .6); // local depth, then contrast
    const c = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], hi = Math.max(...c), strength = 1.3 + .35 * (hi ? Math.min(...c) / hi : 1), lift = y / (was + .004); // quiet colors gain more than loud ones
    for (let k = 0; k < 3; k++) { const v = y + (c[k] * lift - y) * strength, s = SHADOW[k] * (1 - y) ** 2; px[i + k] = Math.round(clamp((s + v * (1 - s)) * mix(1, WARM[k], y * .7)) * 255) }
  }
  const pic = sharp(px, { raw: { width: W, height: H, channels: 3 } });
  for (const s of [1000, 2000]) await pic.clone().resize({ width: s }).webp({ quality: s > 1000 ? 60 : 72, effort: 6 }).toFile(`${out}/${p.id}-color-${s}.webp`);
  console.log(p.id, power.toFixed(2));
}
