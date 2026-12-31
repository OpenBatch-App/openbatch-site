/* Draws the two pictures on the Mission and Vision cards on /partners/ into mission-art/. The site loads only the finished .webp files.
   Mission is a pour seen from straight above; Vision is the road that comes of it, seen to the horizon.
   Stones are Voronoi cells from d3-delaunay (ISC, https://github.com/d3/d3-delaunay) around points from fast-2d-poisson-disk-sampling
   (MIT, https://github.com/kchapelier/fast-2d-poisson-disk-sampling), which also spaces the trees. Shading, ridges and fields come from
   simplex-noise (MIT, https://github.com/jwagner/simplex-noise.js) through d3-contour (ISC, https://github.com/d3/d3-contour).
   People, trees and the logo are from scene-kit/kit.js. Illustration only: no names, numbers or results.
     npm install --no-save d3-delaunay@6.0.6 simplex-noise@4.0.3 fast-2d-poisson-disk-sampling@1.0.3 d3-contour@4.0.3
     node tools/mission-art.mjs */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { Delaunay } from 'd3-delaunay';
import { createNoise2D } from 'simplex-noise';
import { contours } from 'd3-contour';
import Poisson from 'fast-2d-poisson-disk-sampling';
import { chromium } from 'playwright-core';

const W = 960, H = 540, OUT = 'mission-art';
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

/* ---------- Mission: overhead, one hand finishing, one hand writing it down ---------- */
function mission(K) {
  const GLOVE = ['#DDB873', '#B58E4B', '#8E6C36'], VEST = ['#C8EA7C', '#97BF50'], S = 62; /* S: where the slab starts, in the tilted frame */
  /* the tilted frame is 1200 x 900 with its origin at -120,-160 */
  const T = [430, 246], C = [430, 956], ring = (r0, r1, a0, a1) => { const p = (r, a) => `${f(C[0] + r * Math.sin(a))} ${f(C[1] - r * Math.cos(a))}`; return `M${p(r0, a0)}A${r0} ${r0} 0 0 1 ${p(r0, a1)}L${p(r1, a1)}A${r1} ${r1} 0 0 0 ${p(r1, a0)}z` };
  const r0 = 640, r1 = 763, done = (x, y) => { const r = Math.hypot(x - C[0], y - C[1]), a = Math.atan2(x - C[0], C[1] - y); return a < -.04 && r > 500 && r < r1 };
  const arcs = e => times(30, i => { const r = r0 + 4 + i * 4.05; return `<path d="${ring(r, r, -.95, e || -.2).split('L')[0]}" fill="none" stroke="${i % 3 ? '#F4F6EF' : '#87908A'}" stroke-width="${f(rr(.8, 2))}" opacity="${f(rr(.18, .5) * 10) / 10}"/>` });
  const fresh = whole => `${R(-200, S, 1400, 900, '#A3ABA3')}${mottle(-200, S, 1400, 700, 120, 1, [.15, .55], '#8A938C', .26)}${mottle(-200, S, 1400, 700, 80, 1.4, [.5], '#C3C8BD', .24)}
  <g transform="translate(-160 ${S + 6})">${stones(1300, 620, 17, (x, y) => whole && done(x - 160, y + S + 6) ? 0 : .13 + .16 * n2(x / 90, y / 90))}</g>${times(900, () => { const x = rr(-160, 1120), y = rr(S + 8, 680); return whole && done(x, y) ? '' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr(.7, 2))}" fill="${pick(['#6F7A74', '#D3D6CA', '#7E8882', '#C4BDA6'])}" opacity=".75"/>` })}
`, swath = e => `${P(ring(500, 648, -1.0, e || -.04), '#B9BFB6')}${P(ring(500, 648, -1.0, e || -.04), 'url(#sheen)', 'opacity=".5"')}${P(ring(r0, r1, -1.0, e || -.2), '#C9CEC4')}${P(ring(r0, r1, -1.0, e || -.2), 'url(#sheen)', 'opacity=".85"')}${arcs(e)}
  ${L(ring(r1, r1, -1, e || -.2).split('L')[0], '#7D8780', 5, 'opacity=".55"')}${L(ring(r1 - 4, r1 - 4, -1, e || -.2).split('L')[0], '#F2F4EC', 2.5)}${L(ring(r0, r0, -1, e || -.2).split('L')[0], '#8D968F', 2.5, 'opacity=".6"')}`;
  const ground = `${R(-200, -260, 1400, 330, '#C2AF84')}${mottle(-200, -260, 1400, 340, 90, 1, [.1, .55], '#A8936A', .4)}${times(150, () => { const r = rr(1.2, 4.2); return `<ellipse cx="${f(rr(-190, 1180))}" cy="${f(rr(-250, S - 40))}" rx="${f(r * 1.3)}" ry="${f(r)}" fill="${pick(['#8A7A58', '#E2D6B4', '#9C9684', '#D2C39A'])}"/>` })}`;
  const form = `${R(-200, S - 34, 1400, 40, '#5B472B', 0, 'opacity=".28" transform="translate(0 10)"')}${R(-200, S - 34, 1400, 36, 'url(#wood)')}${times(16, i => L(`M${-200 + i * 92} ${f(S - 34 + rr(6, 30))}q${f(rr(30, 60))} ${f(rr(-5, 5))} ${f(rr(80, 170))} 0`, '#99713F', 1.3, 'opacity=".55"'))}${L(`M-200 ${S - 33}H1200`, '#F3D6A4', 2)}${L(`M-200 ${S + 2}H1200`, '#6B4B26', 2.4)}${[20, 300, 610, 900].map(x => R(x, S - 62, 26, 28, '#C99A5C', 2) + R(x + 17, S - 62, 9, 28, '#94683A', 2)).join('')}`;
  /* test cylinders from above, filled and struck off */
  const mould = (x, y, r) => `<circle cx="${x + 9}" cy="${y + 11}" r="${r + 1}" fill="#5B472B" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F3F2E8"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#B9BDB0" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r - 6}" fill="#9BA49D"/><path d="M${x - r + 9} ${y + 6}A${r - 8} ${r - 8} 0 0 1 ${x + 6} ${y - r + 9}Q${x - 8} ${y - 6} ${x - r + 9} ${y + 6}z" fill="#C6CCC2"/>${times(7, () => { const a = rr(0, 6.28), q = rr(2, r - 13); return `<circle cx="${f(x + q * Math.cos(a))}" cy="${f(y + q * Math.sin(a))}" r="${f(rr(1.2, 2.6))}" fill="#7B857E"/>` })}`;
  /* an open sack of the new material, from above */
  const sack = `<g transform="translate(196 -40) scale(.72) rotate(-5)">${P('M-104 -92Q0 -104 106 -90Q116 0 108 84Q0 94 -106 86Q-114 0 -104 -92z', '#5B472B', 'opacity=".3" transform="translate(12 14)"')}${P('M-104 -92Q0 -104 106 -90Q116 0 108 84Q0 94 -106 86Q-114 0 -104 -92z', '#F6F3E6')}${P('M106 -90Q116 0 108 84Q80 88 74 86Q88 0 74 -94z', '#D3D0BE')}${P('M-80 -66Q0 -78 80 -66Q90 0 82 56Q0 66 -82 58Q-90 -4 -80 -66z', '#6F7F76')}${P('M-72 -46Q-20 -66 30 -52Q82 -44 78 6Q80 46 30 52Q-40 58 -72 44Q-86 0 -72 -46z', '#C9D5C6')}${P('M-60 -24Q-26 -52 22 -38Q50 -28 34 -6Q0 -18 -30 8Q-62 16 -60 -24z', '#E6EDE0')}${L('M-104 -92L-80 -66M106 -90L80 -66M108 84L82 56M-106 86L-82 58', '#BDBAA8', 2)}
   <g transform="translate(26 6) rotate(28)">${P('M-26 -30Q-30 26 0 34Q30 26 26 -30z', '#5C6B66')}${P('M-20 -28Q-23 20 0 27Q23 20 20 -28z', '#DDE3D9')}${P('M-20 -28Q-23 20 0 27Q-10 6 -6 -28z', '#AEB8AF')}${R(-7, -92, 14, 64, 'url(#wood)', 7)}</g></g>`;
  /* the trowel and the hand on it: a right hand seen from above, fingers over the handle, thumb along the near side */
  const finger = (x, w, top, len) => { const d = `M${x} ${top + w * .5}Q${x} ${top} ${x + w / 2} ${top}T${x + w} ${top + w * .5}V${top + len}H${x}z`; return P(d, GLOVE[0]) + P(`M${x + w * .66} ${top + 3}Q${x + w} ${top + 3} ${x + w} ${top + w * .5}V${top + len}H${x + w * .72}z`, GLOVE[1]) + L(`M${x + 6} ${top + len * .47}q${w / 2 - 6} 6 ${w - 12} 0M${x + 7} ${top + len * .47 + 6}q${w / 2 - 7} 5 ${w - 14} 0`, GLOVE[2], 1.8, 'opacity=".7"') + L(d.replace(/H\S+z$/, ''), GLOVE[2], 1.6, 'opacity=".55"') };
  const trowelArt = `<g transform="rotate(3)">
   ${P('M-190 -56H176Q200 -54 200 -34V36Q200 56 178 58H-190Q-202 56 -202 44V-44Q-202 -56 -190 -56z', '#2E3A36', 'opacity=".34" transform="translate(12 16)"')}${P('M-190 -56H176Q200 -54 200 -34V36Q200 56 178 58H-190Q-202 56 -202 44V-44Q-202 -56 -190 -56z', 'url(#steel)')}${P('M-190 -56H-60L-150 58H-190Q-202 56 -202 44V-44Q-202 -56 -190 -56zM20 -56H70L-20 58H-70z', '#fff', 'opacity=".34"')}${L('M-190 -55H176Q199 -53 199 -34', '#F8FAF6', 2.4)}${L('M-190 57H178Q199 55 199 36', '#6A7772', 2.4)}
   ${R(-150, -9, 300, 18, '#7C8984', 8)}${R(-150, -9, 300, 6, '#C9D0CA', 3)}${[-128, -100, 100, 128].map(x => `<circle cx="${x}" r="4.4" fill="#4E5B56"/><circle cx="${x - 1}" cy="-1" r="1.7" fill="#DDE3DC"/>`).join('')}
   ${R(-116, -18, 236, 46, '#2E3A36', 20, 'opacity=".3" transform="translate(6 10)"')}${R(-116, -20, 236, 40, 'url(#wood)', 18)}${L('M-98 -13H100', '#F3D6A4', 3, 'opacity=".8"')}
   ${P('M-66 60C-62 130 -58 170 -92 420L118 420C84 190 76 130 80 60z', '#2E3A36', 'opacity=".26" transform="translate(16 12)"')}
   <g>${P('M-62 176C-66 260 -84 330 -100 470H128C108 330 88 260 82 176z', VEST[0])}${P('M44 176C52 260 62 340 74 470H128C108 330 88 260 82 176z', VEST[1])}${P('M-68 232Q8 250 88 232L94 262Q8 282 -74 262z', '#EEF1EB')}${P('M50 242L88 232L94 262L54 272z', '#C3CAC2')}${L('M-50 200Q-20 214 -8 204M30 214Q52 216 66 202', VEST[1], 3)}</g>
   ${P('M-86 14C-92 58 -76 104 -58 142Q12 158 78 142C88 104 92 60 86 14z', GLOVE[0])}${P('M50 14C56 62 48 110 40 151Q62 148 78 142C88 104 92 60 86 14z', GLOVE[1])}
   ${P('M-60 140Q10 156 80 140L88 190Q12 208 -70 190z', '#2F665C')}${P('M46 151Q66 148 80 140L88 190Q70 198 50 200z', '#1D4940')}${L('M-62 156Q12 172 82 156M-65 172Q12 189 85 172', '#4E8779', 2.4)}
   ${P('M-44 36C-46 70 -34 96 -20 116Q12 124 42 114C54 92 60 64 58 36z', '#2F665C')}${P('M30 36C34 70 32 96 26 119L42 114C54 92 60 64 58 36z', '#1D4940')}${K.logo(-19, 52, .48)}
   ${finger(-82, 40, -42, 82)}${finger(-42, 42, -50, 90)}${finger(0, 42, -48, 88)}${finger(42, 40, -38, 78)}
   ${P('M-80 78C-104 74 -122 50 -128 26Q-130 8 -114 8Q-102 8 -96 22C-90 38 -76 44 -66 50z', GLOVE[0])}${P('M-80 78C-104 74 -122 50 -128 26C-114 46 -92 60 -68 64z', GLOVE[1])}${L('M-122 26Q-114 20 -104 24', GLOVE[2], 1.8, 'opacity=".7"')}</g>`;
  const trowel = `<g transform="translate(${T[0]} ${T[1]})">${trowelArt}</g>`;
  /* the record: a clipboard held at its edge, with lines and ticks but nothing to read */
  const tick = (x, y) => R(x, y, 18, 18, '#EEF3E6', 3) + L(`M${x + 4} ${y + 9}l4 5l8 -11`, '#2F8F5B', 3.4);
  const AT = 'translate(806 92) scale(.94) rotate(17)', board = marks => `<g transform="${AT}">
   ${R(-118, -150, 236, 306, '#2E3A36', 12, 'opacity=".32" transform="translate(12 16)"')}${R(-118, -150, 236, 306, '#A9784A', 12)}${R(-118, -150, 236, 8, '#CB9C67', 4)}${R(-103, -128, 206, 270, '#FBFAF3', 3)}
   ${R(-103, -128, 206, 50, '#123B32', 3)}${K.logo(-92, -119, .32)}${R(-50, -110, 96, 9, '#fff', 4)}${R(-50, -95, 62, 6, '#8FB5A8', 3)}
   ${[0, 1, 2, 3].map(i => marks ? tick(-90, -62 + i * 32) + R(-60, -60 + i * 32, [126, 104, 134, 92][i], 6, '#5F7A71', 3) + R(-60, -49 + i * 32, [80, 112, 70, 54][i], 5, '#C2CCC4', 2.5) : R(-90, -62 + i * 32, 18, 18, '#E4EADB', 3)).join('')}
   ${marks ? P('M-88 122L-60 84H72L44 122z', '#D8DED3') + L('M-88 122L-60 84H72L44 122zM-44 122L-16 84M0 122L28 84', '#2F665C', 2.4) : ''}
   ${R(-46, -166, 92, 30, 'url(#steel)', 6)}${R(-22, -176, 44, 18, '#8A9791', 7)}${L('M-42 -164H42', '#fff', 2)}</g>`;
  const SK = ['#A06C49', '#7F5134', '#C08B65'];
  const pen = `<g>
   ${P('M62 70C110 40 170 40 330 80V250C200 200 130 190 84 156z', '#2E3A36', 'opacity=".24" transform="translate(8 16)"')}
   ${P('M168 38C240 30 330 40 420 60V240C320 214 240 186 160 160z', '#4E8683')}${P('M160 160C240 186 320 214 420 240V190C320 172 240 150 164 124z', '#366663')}${P('M160 36L184 34L176 166L152 158z', '#6BA19C')}${P('M155 122L179 128L176 166L152 158z', '#4A7F7B')}
   <g transform="rotate(-38 28 66)">${R(28, 61, 118, 11, '#E6B344', 2)}${R(28, 68, 118, 4, '#B98629')}${P('M28 61L8 66.500L28 72z', '#EBD3A8')}${P('M14 64.700L8 66.500L14 68.400z', '#26322E')}</g>
   ${P('M156 48C130 40 104 44 92 56C78 70 84 84 74 100C70 112 82 118 92 110L104 98C108 120 122 142 154 150z', SK[0])}${P('M154 150C122 142 108 120 104 98C120 118 140 124 156 124z', SK[1])}
   ${P('M156 50C128 32 92 26 66 46Q54 56 62 64Q70 70 82 62C94 56 104 62 112 72z', SK[2])}${P('M66 46Q54 56 62 64Q66 66 70 60Q66 54 74 47z', '#E3BD9C')}${L('M82 62C94 56 104 62 112 72M92 110Q98 104 104 98', SK[1], 2.2)}
   ${P('M112 116C96 122 82 126 76 138Q74 150 88 148C108 146 126 148 142 146z', SK[1])}</g>`;
  const defs = `<defs>${G('sheen', ACROSS, [0, '#B4BBB2'], [.45, '#DCE0D6'], [.8, '#F1F3EB'], [1, '#D5DAD0'])}${G('wood', DOWN, [0, '#E3B87C'], [.55, '#CB9A5B'], [1, '#A87440'])}${G('steel', 'x1="0" y1="0" x2="1" y2=".5"', [0, '#DEE4DE'], [.35, '#AEB9B3'], [.6, '#D3DAD4'], [1, '#8E9B95'])}
  <radialGradient id="glow" cx=".18" cy=".05" r="1.1"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".5"/><stop offset=".55" stop-color="#FFE9B0" stop-opacity="0"/><stop offset="1" stop-color="#12302A" stop-opacity=".3"/></radialGradient></defs>`, glow = R(0, 0, W, H, 'url(#glow)');
  const tilt = a => `<g transform="translate(0 150) rotate(-7)">${a}</g>`, things = `${form}${sack}${mould(404, -26, 34)}${mould(488, -32, 34)}${mould(572, -24, 34)}`;
  /* the finished picture, and the pieces yard/cards.js moves: [art, view box, width in pixels] */
  return { still: `${defs}${tilt(`${ground}${fresh(1)}${swath(0)}${things}${trowel}${board(1)}<g transform="${AT}">${pen}</g>`)}${glow}`, layers: {
    base: [`${defs}${tilt(`${ground}${fresh(0)}`)}`, [0, 0, W, H], 1440], swath: [`${defs}${tilt(swath(.001))}`, [0, 0, W, H], 1440], things: [`${defs}${tilt(things)}`, [0, 0, W, H], 1440],
    trowel: [`${defs}${trowelArt}`, [-230, -80, 460, 550], 690], board: [`${defs}${board(0).replace(AT, '')}`, [-130, -190, 280, 370], 420], pen: [`${defs}${pen}`, [0, 20, 430, 250], 640] } };
}

/* ---------- Vision: the finished road, out to where people live ---------- */
function vision(K) {
  const HY = 262, CAM = 300, X0 = 470, put = (X, z) => [X0 + X * 300 / z, HY + CAM / z];
  const mid = z => -.62 + 1.35 * Math.sin((z - 1) * .62) * Math.min(1, z / 3) + (z - 1) * .16, HALF = .56;
  const zs = Array.from({ length: 90 }, (_, i) => 1 / mix(1 / .9, 1 / 13, i / 89)), edge = (o, list = zs) => list.map(z => put(mid(z) + o, z).map(f).join(' '));
  const strip = (a, b) => 'M' + edge(a).join('L') + 'L' + edge(b).reverse().join('L') + 'z';
  const ridge = (y, amp, size, k) => { let d = `M0 ${H}`; for (let x = 0; x <= W; x += 6) d += `L${x} ${f(y - amp * (.5 + .5 * n2(x / size, k)) - amp * .28 * n2(x / size * 3.1, k + 9) - amp * .1 * n2(x / size * 9, k + 20))}`; return d + `L${W} ${H}z` };
  const fields = mottle(0, HY + 2, W, H - HY + 20, 210, 3.4, [-.25, .2, .62], '#8DA868', .34) + mottle(0, HY + 2, W, H - HY + 20, 260, 4.2, [.42], '#E2CF8C', .55);
  const joints = zs.length && Array.from({ length: 26 }, (_, i) => 1.02 + i * .42 * (1 + i * .02)).map(z => { const a = put(mid(z) - HALF, z), b = put(mid(z) + HALF, z); return L(`M${a.map(f).join(' ')}L${b.map(f).join(' ')}`, '#8B958D', Math.max(.5, 3 / z), 'opacity=".75"') + L(`M${f(a[0])} ${f(a[1] + 2.4 / z)}L${f(b[0])} ${f(b[1] + 2.4 / z)}`, '#FBFBF4', Math.max(.4, 1.6 / z), 'opacity=".8"') }).join('');
  const bed = P(strip(-HALF - .16, HALF + .16), '#A99A6E'), grit = `${P(strip(-HALF, HALF), '#978A66')}${mottle(0, HY, W, H - HY, 60, 3, [.2], '#B5A67C', .5).replaceAll('<path', '<path clip-path="url(#bedc)"')}<clipPath id="bedc"><path d="${strip(-HALF, HALF)}"/></clipPath>`;
  const road = `${P(strip(-HALF - .05, HALF + .05), '#7E8A82')}${P(strip(-HALF, HALF), 'url(#road)')}${joints}${L('M' + edge(-HALF).join('L'), '#fff', 1.6, 'opacity=".8"')}`;
  /* trees, spaced evenly at random over the ground, never on the road or in the town */
  const town = [604, 806], trees = scatter(15, 11, .62).map(([a, b]) => [a - 7.5, b + 1.55]).filter(([X, z]) => { const [x] = put(X, z); return Math.abs(X - mid(z)) > 1.15 && x > -60 && x < W + 60 && !(z > 3.6 && x > town[0] - 40 && x < town[1] + 60) && !(z < 6 && x > 480 && X > mid(z)) && n2(X * .3, z * .34) > -.25 }).sort((a, b) => b[1] - a[1])
    .map(([X, z]) => { const [x, y] = put(X, z), h = clamp(rr(230, 330) / z, 14, 190), far = clamp((z - 2) / 9); return `<ellipse cx="${f(x + h * .16)}" cy="${f(y)}" rx="${f(h * .3)}" ry="${f(h * .035)}" fill="#3A4A2C" opacity=".22"/><g transform="translate(${f(x)} ${f(y)})">${K.fir[Math.min(2, Math.floor(far * 3))](h)}</g>` }).join('');
  const house = (x, y, w, h, wall, roof, o = '') => { const d = w * .34; return P(`M${x - 2} ${y}h${w + d + 10}l8 4h${-w - d - 10}z`, '#3A4A2C', 'opacity=".25"') + R(x, y - h, w, h, wall[0]) + P(`M${x + w} ${y - h}h${d}v${h - 1}h${-d}z`, wall[1]) + P(`M${x - 4} ${y - h}L${x + w / 2} ${f(y - h - w * .42)}L${x + w + 4} ${y - h}z`, wall[0]) + P(`M${x + w / 2} ${f(y - h - w * .46)}h${f(d)}L${f(x + w + d + 5)} ${y - h + 2}H${x + w + 4}z`, roof[0]) + L(`M${x - 5} ${y - h + 1}L${x + w / 2} ${f(y - h - w * .46)}L${x + w + 4} ${y - h + 1}`, roof[1], 3) + R(x + w * .16, y - h * .66, w * .22, h * .34, '#F9DD94') + R(x + w * .6, y - h * .56, w * .22, h * .56, roof[1]) + o };
  const CR = ['#FBF6E6', '#D9D3BE'], TN = ['#EBCB95', '#C39F68'], GR = ['#8DB0A0', '#668B7B'], DK = ['#2F665C', '#1D4940'], RU = ['#B9693F', '#8C4A2A'];
  const car = (x, y, d, c) => `<g transform="translate(${x} ${y}) scale(${d} 1)">${P('M-14 0H14V2H-14z', '#33302A', 'opacity=".3"')}${P('M-14 -2V-7Q-13 -9 -9 -9L-5 -14H4L9 -9Q14 -8 14 -5V-2z', c)}${P('M-7 -9L-4 -13H0V-9zM1 -13H4L7 -9H1z', '#DCEBE6')}<circle cx="-8" cy="-2" r="3" fill="#20282A"/><circle cx="8" cy="-2" r="3" fill="#20282A"/></g>`;
  const T = `<g>${house(700, 296, 24, 17, TN, DK)}${house(748, 297, 22, 16, CR, RU)}${house(786, 298, 24, 16, GR, DK)}
   ${house(646, 300, 54, 22, CR, DK)}
   ${house(722, 306, 32, 21, GR, RU)}${house(772, 308, 34, 22, TN, DK)}${house(616, 306, 30, 20, TN, RU)}
   ${house(826, 299, 24, 16, CR, DK)}${house(862, 298, 22, 15, TN, RU)}${house(822, 309, 34, 22, CR, RU)}${house(876, 309, 32, 21, GR, DK)}
   ${[[640, 312, 34], [714, 311, 30], [766, 313, 36], [866, 313, 38], [922, 312, 46], [938, 309, 36], [908, 304, 30]].map(([x, y, h]) => `<g transform="translate(${x} ${y})">${K.fir[0](h)}</g>`).join('')}
   </g>`;
  const sun = [664, 134], rays = `<circle cx="${sun[0]}" cy="${sun[1]}" r="330" fill="url(#halo)"/><circle cx="${sun[0]}" cy="${sun[1]}" r="34" fill="#FFF8DF"/>`;
  /* the record at the roadside, big enough for anyone to walk up and read */
  const marks = `${[0, 1, 2].map(i => L(`M14 ${36 + i * 18}l4 4l7 -9`, '#2F8F5B', 2.8) + R(32, 31 + i * 18, [44, 36, 48][i], 5, '#5F7A71', 2.5) + R(32, 39 + i * 18, [30, 44, 24][i], 3.6, '#C2CCC4', 1.8)).join('')}${L('M97 76Q108 48 122 44T152 36', '#2F665C', 3.6)}`;
  const sign = m => `<g transform="translate(650 352)">${P('M8 158h170l26 8H22z', '#3A4A2C', 'opacity=".28"')}${R(14, 20, 11, 142, '#8A5F35')}${R(21, 20, 4, 142, '#6B4726')}${R(141, 20, 11, 142, '#8A5F35')}${R(148, 20, 4, 142, '#6B4726')}${R(0, -8, 168, 104, '#0E2F28', 5)}${R(5, -3, 158, 94, '#FBFAF3', 2)}${R(5, -3, 158, 24, '#123B32', 2)}${K.logo(11, 1, .155)}${R(34, 6, 62, 6, '#fff', 3)}
   ${L('M94 30V80H154', '#8FA39A', 2)}${m ? marks : ''}</g>`;
  const grass = times(90, () => { const x = rr(-10, W), y = rr(468, 545); const z = CAM / (y - HY), X = (x - X0) * z / 300; if (Math.abs(X - mid(z)) < .8) return ''; const s = rr(.8, 1.7); return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${P('M-5 0Q-5 -8 -9 -12Q-3 -9 -2 -3Q-1 -12 1 -17Q3 -10 2 -3Q5 -9 9 -11Q5 -6 5 0z', pick(['#5F8A52', '#7FA35E', '#A9B76B']))}</g>` });
  const defs = `<defs>${G('sky', DOWN, [0, '#7FB0B6'], [.25, '#BFD2C5'], [.44, '#F6E2B4'], [.52, '#FAD79C'])}${G('land', DOWN, [.46, '#C9CE98'], [.62, '#B4C07E'], [1, '#7E9A58'])}${G('road', DOWN, [0, '#EDEBDD'], [.4, '#D5D8CC'], [1, '#B9C0B5'])}
  <radialGradient id="halo"><stop offset="0" stop-color="#FFF3C8" stop-opacity=".95"/><stop offset=".4" stop-color="#FFE7A8" stop-opacity=".45"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>`;
  const sky = `${R(-40, 0, W + 80, H, 'url(#sky)')}${rays}`, far = P(ridge(214, 120, 260, 3), '#A9C2BE') + P(ridge(232, 86, 210, 12), '#8AABA3'), near = P(ridge(250, 54, 170, 23), '#6E958A') + P(ridge(264, 26, 130, 35), '#8FAE86');
  const lane = `${P('M520 324Q690 312 960 322V329Q700 320 520 334z', '#7E8A82')}${P('M520 323Q690 311 960 321V326.500Q700 318 520 332z', '#DDDED1')}`, land = `${P(`M0 ${HY}H${W}V${H}H0z`, 'url(#land)')}${fields}${bed}${lane}`;
  const all = [0, 0, W, H], layer = a => [defs + a, all, 1440];
  return { still: `${defs}${sky}${K.clouds}${far}${near}${land}${road}${car(700, 326, 1, '#B9693F')}${car(846, 326, -1, '#5B7A92')}${T}${trees}${sign(1)}${K.pair}${grass}`,
    layers: { sky: [defs + sky, all, 720], far: layer(far), near: layer(near), land: layer(land + grit), road: layer(road), front: layer(T + trees + sign(0)), grass: layer(grass) } };
}

/* ---------- draw and save ---------- */
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent('<body style="margin:0"></body>');
await page.addScriptTag({ content: fs.readFileSync('scene-kit/kit.js', 'utf8') });
const kit = await page.evaluate(() => {
  const A = window.__obArt, { figure, pose, FIG } = A.people('mv'), box = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.innerHTML = figure('p', -1, { skin: 's3', top: 'rust', sleeve: 'rust', pants: 'denim', cut: 'long', hair: '#2A1C14' }) + figure('c', -1, { skin: 's4', top: 'teal', sleeve: 'teal', pants: 'khaki', hair: '#17110E' }); document.body.append(box);
  const G = 0, el = {}; for (const e of box.querySelectorAll('[id]')) el[e.id] = e;
  for (const id of ['p', 'c']) { const q = k => el[`mv-${id}${k}`]; FIG[id].el = { root: q(''), t: q('t'), hd: q('hd'), ab: q('ab'), af: q('af'), lb: q('lb'), lf: q('lf'), hbe: q('hb'), hfe: q('hf'), fbe: q('fb'), ffe: q('ff'), sh: q('sh'), tool: q('tool') } }
  pose('p', { hip: [0, -82.5], lean: -2, head: 0, hf: [-44, -118], hb: [-10, -74], ff: [-8, G], fb: [10, G - 1] });
  pose('c', { hip: [0, -82.5], lean: 1, head: 6, hf: [4, -72], hb: [-8, -74], ff: [-7, G], fb: [8, G - 1] });
  const out = id => document.getElementById('mv-' + id).outerHTML;
  A.reseed(5);
  return { defs: [...document.querySelectorAll('svg defs')].map(d => d.innerHTML).join(''), p: out('p'), c: out('c'),
    logo: A.logo(0, 0, 1).replace('translate(0 0) scale(1)', '@T').replace('#BDEB73', '@C'),
    firs: [['#6F9A72', '#2F5647'], ['#7FA57A', '#3F6A55'], ['#9DB899', '#6C917F']].map(c => A.firArt(100, c)), clouds: A.cloud(190, 74, 1.1) + A.cloud(800, 104, .8) };
});
const K = { logo: (x, y, s, c = '#BDEB73') => kit.logo.replace('@T', `translate(${x} ${y}) scale(${s})`).replace('@C', c), fir: kit.firs.map(a => h => `<g transform="scale(${f(h) / 100})">${a}</g>`), clouds: kit.clouds,
  pair: `<g transform="translate(862 520) scale(1.02)">${kit.p}</g><g transform="translate(908 524) scale(.7)">${kit.c}</g>` };
fs.mkdirSync(OUT, { recursive: true });
const shoot = async (art, [x, y, w, h], px, clear) => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:none"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="display:block"><defs>${kit.defs}</defs>${art}</svg></body>`); return (await page.screenshot({ omitBackground: clear })).toString('base64') };
const save = async (file, png, w, r, q) => fs.writeFileSync(`${OUT}/${file}.webp`, Buffer.from(await page.evaluate(async ([src, w, q, r]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * r); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q).split(',')[1] }, [png, w, q, r]), 'base64'));
for (const [name, { still, layers }] of [['mission', mission(K)], ['vision', vision(K)]]) {
  const png = await shoot(still, [0, 0, W, H], 0, false);
  await save(`${name}-1600`, png, 1600, H / W, .86); await save(`${name}-800`, png, 800, H / W, .84);
  for (const [k, [art, box, px]] of Object.entries(layers)) await save(`${name}-${k}`, await shoot(art, box, px, true), px, box[3] / box[2], .84);
}
await browser.close();
