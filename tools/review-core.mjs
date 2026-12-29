/* Draws the cut face of the concrete core in review-scene/: core-color.webp (what you see) and core-detail.webp
   (red = height, green = roughness). It is an illustration of concrete, not a photograph or a scan of a project core.
   Stones are the cells of a Voronoi diagram from d3-delaunay 6.0.6 (ISC, https://github.com/d3/d3-delaunay), shrunk and worn;
   color and wear come from simplex-noise 4.0.3 (MIT, https://github.com/jwagner/simplex-noise.js). Neither is loaded by the site.
   Run it only to change the picture:
     npm install --no-save d3-delaunay@6.0.6 simplex-noise@4.0.3
     node tools/review-core.mjs <folder>     writes color.ppm and detail.ppm; save them as WebP with any image tool
   The picture repeats sideways, because it wraps around the core. */
import { writeFileSync } from 'node:fs';
import { Delaunay } from 'd3-delaunay';
import { createNoise3D, createNoise2D } from 'simplex-noise';
const out = process.argv[2] || '.', W = 1536, H = 1272, U = 2 * Math.PI, V = U * H / W, px = U / W;
let seed = 20261002; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const n3 = createNoise3D(rnd), n2 = createNoise2D(rnd), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) };
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
/* noise that joins up at the seam: the picture is a cylinder of radius 1 */
const wrap = (x, y, f, z = 0) => n3(Math.cos(x) * f + z, Math.sin(x) * f, y * f);

/* one family of stones: cells evened out with Lloyd's method, then each shrunk by its own amount */
function stones(count, keep, small, large, relax) {
  let p = Array.from({ length: count }, () => [rr(0, U), rr(-.1, V + .1)]);
  const tile = q => q.flatMap(([x, y]) => [[x, y], [x - U, y], [x + U, y]]), box = [-U, -.6, 2 * U, V + .6];
  for (let k = 0; k < relax; k++) { const vor = Delaunay.from(tile(p)).voronoi(box); p = p.map((q, i) => { const c = centre(vor.cellPolygon(i * 3)); return [((mix(q[0], c[0], .8)) + U) % U, mix(q[1], c[1], .8)] }) }
  const all = tile(p), del = Delaunay.from(all), vor = del.voronoi(box);
  const S = p.map((q, i) => { const poly = vor.cellPolygon(i * 3), c = centre(poly), e = []; for (let k = 0; k < poly.length - 1; k++) { const [x0, y0] = poly[k], [x1, y1] = poly[k + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-6) continue; let a = (y1 - y0) / l, b = -(x1 - x0) / l, h = a * (x0 - c[0]) + b * (y0 - c[1]); if (h < 0) { a = -a; b = -b; h = -h } e.push([a, b, h]) }
    return { x: q[0], c, e, on: rnd() < keep, s: rr(small, large), id: rnd(), tone: rr(-1, 1), kind: rnd() } });
  let at = 0;
  /* distance inside the nearest stone, in units; below zero is paste */
  return (x, y) => { at = del.find(x, y, at); const s = S[Math.floor(at / 3)], dx = x - s.c[0] - (all[at][0] - s.x), dy = y - s.c[1]; if (!s.on) return [-1, s]; let sum = 0; const k = 90; for (const [a, b, h] of s.e) sum += Math.exp(-k * (h * s.s - a * dx - b * dy)); return [-Math.log(sum) / k, s] };
}
function centre(poly) { let a = 0, x = 0, y = 0; for (let i = 0; i < poly.length - 1; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[i + 1], c = x0 * y1 - x1 * y0; a += c; x += (x0 + x1) * c; y += (y0 + y1) * c } return [x / (3 * a), y / (3 * a)] }

const big = stones(860, .92, .62, .94, 2), mid = stones(5200, .62, .45, .9, 1), grit = stones(30000, .5, .4, .85, 0);
const ROCK = [['#6E7674', .24], ['#8C918A', .2], ['#4A5352', .16], ['#A39A88', .14], ['#7A6D60', .08], ['#C3BCAB', .09], ['#5F6F68', .06], ['#7E6458', .03]].map(([c, w]) => [hex(c), w]);
const rock = k => { let t = 0; for (const [c, w] of ROCK) if ((t += w) >= k) return c; return ROCK[0][0] };
const paste = hex('#BDB9AC'), pasteDark = hex('#9E9B8F');
const voids = Array.from({ length: 170 }, () => [rr(0, U), rr(0, V), rnd() < .12 ? rr(.018, .034) : rr(.005, .013)]);
const color = Buffer.alloc(W * H * 3), detail = Buffer.alloc(W * H * 3);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const x0 = (i + .5) * px, y0 = (j + .5) * px, wx = wrap(x0, y0, 9) * .014 + wrap(x0, y0, 26, 7) * .005, wy = wrap(x0, y0, 9, 40) * .014 + wrap(x0, y0, 26, 60) * .005, x = x0 + wx, y = y0 + wy;
  const cloud = wrap(x0, y0, 1.6, 90) * .5 + wrap(x0, y0, 5, 120) * .3 + wrap(x0, y0, 60, 11) * .2, speck = n2(i * .9, j * .9), fine = wrap(x0, y0, 95, 3);
  let c = paste.map((v, k) => mix(v, pasteDark[k], clamp(.35 + cloud * .7))).map(v => v + speck * 5 + fine * 5), h = .58 + fine * .05, r = .78, cover = 0;
  for (const [layer, edge, size] of [[grit, .004, 0], [mid, .006, 1], [big, .008, 2]]) {
    const [d, s] = layer(x, y), a = step(-.002, .0045, d); if (a <= 0) { if (size === 2 && d > -.02) { const m = step(-.02, 0, d) * .16; c = c.map(v => v * (1 - m)); h -= m * .5 } continue }
    const base = rock(s.kind), k = 1 + s.tone * .13, type = s.id;
    let q = base.map(v => v * k);
    if (type < .4) { const g = wrap(x, y, 70, s.id * 900); q = q.map(v => v + (g > .35 ? 34 : g < -.45 ? -30 : 0) * (size ? 1 : .4)) }          /* speckled, like granite */
    else if (type < .62) { const g = Math.sin((x * Math.cos(s.id * 40) + y * Math.sin(s.id * 40)) * 120 + wrap(x, y, 14, 5) * 3); q = q.map(v => v + g * 9) }   /* banded */
    else { const g = wrap(x, y, 22, s.id * 500); q = q.map(v => v + g * 13) }
    if (size === 2 && s.id > .93) { const vein = Math.abs(wrap(x, y, 8, s.id * 300)); if (vein < .05) q = q.map(v => mix(v, 214, .45 * (1 - vein / .05))) }
    q = q.map(v => v + speck * 4); const rim = 1 - step(0, edge * 1.6, d); q = q.map(v => v * (1 - rim * .3));
    c = c.map((v, n) => mix(v, q[n], a)); h = mix(h, .7 - rim * .24 + fine * .015, a); r = mix(r, .4 + (type < .4 ? .1 : 0) + rim * .3, a); cover = Math.max(cover, a) }
  for (const [vx, vy, vr] of voids) { let dx = Math.abs(x0 - vx); if (dx > U / 2) dx = U - dx; if (dx > vr * 1.5) continue; const d = Math.hypot(dx, y0 - vy); if (d < vr * 1.35) { const a = 1 - step(vr * .82, vr * 1.05, d), lit = clamp((y0 - vy) / vr * .5 + .5); c = c.map(v => mix(v, v * (.34 + .34 * lit), a)); h = mix(h, .08, a); r = mix(r, .95, a) } }
  const o = (j * W + i) * 3; for (let n = 0; n < 3; n++) color[o + n] = clamp(c[n], 0, 255); detail[o] = clamp(h * 255, 0, 255); detail[o + 1] = clamp(r * 255, 0, 255); detail[o + 2] = 0;
}
for (const [f, b] of [['color', color], ['detail', detail]]) writeFileSync(`${out}/${f}.ppm`, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), b]));
