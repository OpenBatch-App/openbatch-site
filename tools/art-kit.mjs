/* Shared by the tools that draw pictures into .webp files: tools/mission-art.mjs and tools/who-art.mjs.
   Stones are Voronoi cells from d3-delaunay (ISC, https://github.com/d3/d3-delaunay) around points from fast-2d-poisson-disk-sampling
   (MIT, https://github.com/kchapelier/fast-2d-poisson-disk-sampling). Shading comes from simplex-noise (MIT,
   https://github.com/jwagner/simplex-noise.js) through d3-contour (ISC, https://github.com/d3/d3-contour).
   Random numbers start from the same seed every time, so a picture comes out the same until its code changes. */
import fs from 'node:fs';
import { Delaunay } from 'd3-delaunay';
import { createNoise2D } from 'simplex-noise';
import { contours } from 'd3-contour';
import Poisson from 'fast-2d-poisson-disk-sampling';

const f = n => Math.round(n * 10) / 10, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, p) => a + (b - a) * p;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const P = (d, c, o = '') => `<path d="${d}" fill="${c}" ${o}/>`, L = (d, c, w = 1, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const R = (x, y, w, h, c, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${o}/>`;
const G = (id, dir, ...s) => `<linearGradient id="${id}" ${dir}>${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const DOWN = 'x1="0" y1="0" x2="0" y2="1"', ACROSS = 'x1="0" y1="0" x2="1" y2="0"';
const scatter = (w, h, gap) => new Poisson({ shape: [w, h], radius: gap, tries: 20 }, rnd).fill();
const n2 = createNoise2D(rnd);
/* soft patches of light and dark: noise cut into contour bands */
const mottle = (x0, y0, w, h, size, stretch, bands, c, o) => {
  const step = 8, nx = Math.ceil(w / step), ny = Math.ceil(h / step), v = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v.push(n2(i * step / size, j * step / size * stretch) + .4 * n2(i * step / size * 2.3 + 40, j * step / size * stretch * 2.3));
  return contours().size([nx, ny]).thresholds(bands)(v).map(k => P(k.coordinates.map(p => p.map(q => 'M' + q.map(([a, b]) => `${f(x0 + a * step)} ${f(y0 + b * step)}`).join('L') + 'z').join('')).join(''), c, `opacity="${o}"`)).join('');
};
/* one stone: its Voronoi cell pulled in and rounded off */
const stones = (w, h, gap, keep) => {
  const pts = scatter(w, h, gap), v = Delaunay.from(pts).voronoi([0, 0, w, h]);
  return pts.map((p, i) => {
    const k = keep(p[0], p[1]), c = v.cellPolygon(i); if (!c || k <= 0 || rnd() > k) return '';
    const s = rr(.4, .66), q = c.slice(0, -1).map(a => [mix(p[0], a[0], s), mix(p[1], a[1], s)]), m = q.map((a, j) => { const b = q[(j + 1) % q.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] });
    const d = `M${f(m[0][0])} ${f(m[0][1])}` + m.map((_, j) => { const a = q[(j + 1) % q.length], b = m[(j + 1) % m.length]; return `Q${f(a[0])} ${f(a[1])} ${f(b[0])} ${f(b[1])}` }).join('') + 'z';
    const [a, b] = pick([['#B9BDB4', '#949B94'], ['#A7ADA5', '#828A84'], ['#C8C3B2', '#A39D8B'], ['#8F9891', '#6E7872']]);
    return P(d, '#6A756F', 'transform="translate(1 1.6)" opacity=".5"') + P(d, b) + `<g transform="translate(${f(p[0])} ${f(p[1])}) scale(.72) translate(${f(-p[0] - 2)} ${f(-p[1] - 3)})">${P(d, a)}</g>`;
  }).join('');
};

/* draws SVG in the page and saves it as .webp */
export const saver = (page, OUT, defs) => {
  fs.mkdirSync(OUT, { recursive: true });
  const shoot = async (art, [x, y, w, h], px, clear) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:none"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${defs}</defs>${art}</svg></body>`); return (await page.screenshot({ omitBackground: clear })).toString('base64') };
  const save = async (file, png, w, r, q) => fs.writeFileSync(`${OUT}/${file}.webp`, Buffer.from(await page.evaluate(async ([src, w, q, r]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * r); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q).split(',')[1] }, [png, w, q, r]), 'base64'));
  return { shoot, save };
};
export { f, clamp, mix, rnd, rr, pick, times, P, L, R, G, DOWN, ACROSS, scatter, n2, mottle, stones };
