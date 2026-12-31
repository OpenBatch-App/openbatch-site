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

/* one finger seen from above: a curve [knuckle, bend, tip] that narrows from w0 to w1, with a crease at each joint; c = [skin, shade, line].
   lit: the shade lies on the other side and fades out before the knuckle, for a finger drawn over the back of the hand */
const digit = c => (pts, w0, w1, joints, lit = false) => {
  const [a, m, b] = pts, at2 = t => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * m[k] + t * t * b[k]), n = 14, up = [], dn = [];
  const edge = (t, s) => { const p = at2(t), q = at2(Math.min(1, t + .01)), o = at2(Math.max(0, t - .01)), l = Math.hypot(q[0] - o[0], q[1] - o[1]), w = mix(w0, w1, t) / 2 * (1 + .05 * joints.reduce((v, j) => v + Math.exp(-(((t - j) / .07) ** 2)), 0)); return [p[0] - (q[1] - o[1]) / l * w * s, p[1] + (q[0] - o[0]) / l * w * s] };
  for (let i = 0; i <= n; i++) { up.push(edge(i / n, 1)); dn.push(edge(i / n, -1)) }
  const xy = p => p.map(f).join(' '), r = f(w1 / 2), line = l => l.map(xy).join('L'), d = `M${line(up)}A${r} ${r} 0 0 0 ${xy(dn[n])}L${line([...dn].reverse().slice(1))}`;
  const dark = lit ? dn : up, pale = lit ? up : dn, deep = i => .34 * (lit ? clamp((i - 1) / 6) * clamp((n - i) / 3) : 1), mid = i => [mix(dark[i][0], pale[i][0], deep(i)), mix(dark[i][1], pale[i][1], deep(i))];
  return `${P(d + 'z', c[0])}${P(`M${line(dark)}L${line(dark.map((_, i) => mid(i)).reverse())}z`, c[1], 'opacity=".55"')}${L(d, c[2], 1.7, 'opacity=".75"')}
   ${L(`M${line(pale.slice(3, n).map((p, i) => [mix(p[0], dark[i + 3][0], .26), mix(p[1], dark[i + 3][1], .26)]))}`, '#fff', 2.2, 'opacity=".24"')}${joints.map(j => { const u = edge(j, .5), v = edge(j, -.42), p = at2(j + .05); return L(`M${xy(u)}Q${xy(p)} ${xy(v)}`, c[2], 1.6, 'opacity=".5"') }).join('')}`;
};
/* a right hand writing, seen from above; the tip of the pencil is at 0 0 and the arm leaves to the right.
   The pencil lies in the web between thumb and first finger; the other fingers curl under it and rest on the paper.
   c = [skin, shade, line, nail]; sleeve = [cloth, shade, cuff]; pencil is drawn along the x axis from its tip */
const WRITE_TURN = -15;
const writingHand = (c, sleeve, pencil) => {
  const finger = digit(c), nail = (x, y, r, w, h) => `<g transform="translate(${x} ${y}) rotate(${r})">${R(-w / 2, -h / 2, w, h, c[3], h / 2)}</g>`;
  const back = 'M122 -46C142 -56 168 -52 190 -40C204 -33 216 -29 232 -28V40C216 42 206 48 192 56C172 66 146 66 132 54C116 44 106 34 104 16C104 2 121 -10 122 -28z';
  return `<g transform="rotate(${WRITE_TURN})">${P('M34 18C44 -14 100 -40 150 -42L236 -20L560 90L960 274V446L560 236C430 150 310 80 236 52C200 76 150 74 96 64C64 60 40 44 34 18z', '#2E3A36', 'opacity=".24" transform="translate(9 17)"')}
   ${P('M226 -40C300 -44 400 -4 560 70L960 254V440L560 230C430 146 310 78 226 52z', sleeve[0])}${P('M226 16C310 34 430 96 560 176L960 386V440L560 230C430 146 310 78 226 52z', sleeve[1])}
   ${finger([[160, 44], [120, 62], [84, 46]], 25, 18, [.6], true)}${finger([[156, 26], [104, 42], [58, 32]], 27, 19.5, [.56], true)}${finger([[150, 0], [96, 4], [38, 15]], 27, 19.5, [.56], true)}
   ${P(back, c[0])}${P('M232 14V40C216 42 206 48 192 56C172 66 146 66 132 54C150 56 170 50 186 38C200 28 214 18 232 14z', c[1], 'opacity=".6"')}
   ${L('M122 -28C121 -10 104 2 104 16', c[2], 1.7, 'opacity=".75"')}${L('M136 -51C152 -54 172 -50 190 -40C204 -33 216 -29 232 -28M232 40C216 42 206 48 192 56C178 63 160 66 146 62', c[2], 1.7, 'opacity=".75"')}
   <g transform="rotate(1)">${pencil}</g>
   ${finger([[154, -35], [94, -50], [45, -12]], 29, 19, [.4, .74], true)}${nail(51, -18, -36, 12, 9)}
   ${finger([[182, 27], [116, 42], [68, 14]], 35, 22, [.6], true)}${nail(75, 15, 28, 13, 10)}
   ${P('M222 -36Q230 6 222 48L246 53Q254 6 246 -42z', sleeve[2])}${P('M228 20Q227 36 222 48L246 53Q250 36 250 22z', sleeve[1], 'opacity=".7"')}</g>`;
};

/* draws SVG in the page and saves it as .webp */
export const saver = (page, OUT, defs) => {
  fs.mkdirSync(OUT, { recursive: true });
  const shoot = async (art, [x, y, w, h], px, clear) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:none"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${defs}</defs>${art}</svg></body>`); return (await page.screenshot({ omitBackground: clear })).toString('base64') };
  const save = async (file, png, w, r, q) => fs.writeFileSync(`${OUT}/${file}.webp`, Buffer.from(await page.evaluate(async ([src, w, q, r]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * r); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q).split(',')[1] }, [png, w, q, r]), 'base64'));
  return { shoot, save };
};
export { f, clamp, mix, rnd, rr, pick, times, P, L, R, G, DOWN, ACROSS, scatter, n2, mottle, stones, digit, writingHand };
