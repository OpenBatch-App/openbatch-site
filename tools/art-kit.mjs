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

/* a right hand writing; the tip of the pencil is at 0 0 and the arm leaves to the lower right.
   The pencil lies back across the hand. The first finger bends down onto it, the thumb presses from below and the other
   fingers curl underneath, seen through the gap. c = [skin, shade, line, nail, light]; sleeve = [cloth, shade, cuff];
   pencil is drawn along the x axis from its tip, 170 long */
const WRITE_TURN = -12;
const writingHand = (c, sleeve, pencil) => {
  const line = (d, w = 1.9, o = .85) => L(d, c[2], w, `opacity="${o}"`);
  const backEdge = 'M150 88C142 70 138 50 136 28C135 14 131 7 122 2', top = 'M122 2C105 -8 88 -17 72 -25Q66 -28 59 -26C46 -22 32 -17 22 -12C13 -8 12 1 19 6C26 11 42 8 53 5C60 3 65 3 70 4';
  const thumbOut = 'M27 16C28 28 31 38 37 49C45 64 56 80 70 92C82 102 97 107 112 122', thumbIn = 'M27 16C25 6 37 3 41 11C44 19 48 27 54 34C61 43 70 51 81 50C89 49 93 44 95 38';
  return `<g transform="rotate(${WRITE_TURN})">${P('M20 30C40 60 70 100 112 128L520 560L700 470L152 84L130 20L60 10z', '#2E3A36', 'opacity=".24" transform="translate(2 15)"')}
   ${P('M156 78C240 150 420 270 700 440V640H560C400 460 230 270 114 126z', sleeve[0])}${P('M136 104C230 220 400 400 610 640H560C400 460 230 270 114 126z', sleeve[1])}
   ${P('M36 18C22 16 13 24 17 32C21 40 34 40 46 36z', c[1])}${line('M29 19C18 19 13 26 17 32C20 38 28 39 35 38')}
   ${P(backEdge + top.replace('M122 2', '') + 'L88 30L95 38L81 50L54 34L27 16C28 28 31 38 37 49C45 64 56 80 70 92C82 102 97 107 112 122L122 130L156 94z', c[0])}
   ${P('M122 2C131 7 135 14 136 28C138 50 142 70 150 88L156 94L146 106C136 92 126 66 126 42C126 24 128 12 122 2z', c[1], 'opacity=".65"')}
   ${P('M70 4C78 10 84 18 90 25Q97 32 95 38C93 44 89 49 81 50C70 51 61 43 54 34L36 14L50 4z', c[1])}
   ${P('M70 4C78 10 84 18 90 25L80 34L52 24L46 8z', c[2], 'opacity=".28"')}${line('M61 8Q56 16 58 36M76 10Q68 24 71 46M88 24Q82 36 84 49', 1.7, .8)}
   ${line('M70 4C78 10 84 18 90 25Q97 32 95 38')}${line(backEdge)}
   <g transform="rotate(18)">${P('M52 5H143L142 11H52z', c[2], 'opacity=".3"')}${pencil}</g>
   ${P('M96 -12L72 -25Q66 -28 59 -26C46 -22 32 -17 22 -12C13 -8 12 1 19 6C26 11 42 8 53 5C60 3 65 3 70 4L88 6z', c[0])}
   ${P('M16 3C24 5 40 2 52 -2C60 -4 66 -3 70 4C65 3 60 3 53 5C42 8 26 11 19 6z', c[1], 'opacity=".7"')}
   ${L('M27 -9C38 -14 48 -17 58 -20', c[4], 3, 'opacity=".55"')}${L('M78 -17C92 -10 104 -4 114 2', c[4], 3, 'opacity=".45"')}${line(top)}${line('M63 -20Q67 -15 66 -9M44 -17Q47 -13 46 -9', 1.5, .6)}
   ${P(thumbIn + 'L100 84L80 98L70 92C56 80 45 64 37 49C31 38 28 28 27 16z', c[0])}${P('M28 24C30 32 32 40 37 49C45 64 56 80 70 92C82 102 97 107 112 122L122 118C108 104 92 98 80 88C62 74 48 56 40 40C36 32 32 27 28 24z', c[1], 'opacity=".6"')}
   ${line(thumbIn)}${line(thumbOut)}${L('M46 33C54 46 64 56 76 62', c[4], 3, 'opacity=".5"')}<g transform="translate(34.500 14.500) rotate(66)">${R(-6, -4.500, 13, 9, c[3], 4.500)}</g>${line('M40 33Q44 33 47 30M43 39Q48 38 51 35M78 72Q84 68 91 69M112 14Q118 18 119 26', 1.5, .6)}
   ${P('M151 72Q138 104 107 122L121 139Q154 122 169 87z', sleeve[2])}${P('M130 107Q120 116 107 122L121 139Q136 132 145 123z', sleeve[1], 'opacity=".6"')}</g>`;
};

/* draws SVG in the page and saves it as .webp */
export const saver = (page, OUT, defs) => {
  fs.mkdirSync(OUT, { recursive: true });
  const shoot = async (art, [x, y, w, h], px, clear) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:none"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${defs}</defs>${art}</svg></body>`); return (await page.screenshot({ omitBackground: clear })).toString('base64') };
  const save = async (file, png, w, r, q) => fs.writeFileSync(`${OUT}/${file}.webp`, Buffer.from(await page.evaluate(async ([src, w, q, r]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * r); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q).split(',')[1] }, [png, w, q, r]), 'base64'));
  return { shoot, save };
};
export { f, clamp, mix, rnd, rr, pick, times, P, L, R, G, DOWN, ACROSS, scatter, n2, mottle, stones, writingHand };
