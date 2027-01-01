/* Draws the six pictures under "Which pour should we study next?" on /why-openbatch/ into next-art/. They are still pictures.
   Each one is a block cut out of the ground, seen from a corner, and each has one place marked in dashed lime: the next pour, or the
   part of it that group would bring. Keep that place empty. Illustration only: no names, numbers, products or results.
   The ground, stones, stone wall and planting use the drawing libraries listed, with their licenses, in tools/art-kit.mjs; the logo is from
   scene-kit/kit.js.
     npm install --no-save d3-delaunay@6.0.6 simplex-noise@4.0.3 fast-2d-poisson-disk-sampling@1.0.3 d3-contour@4.0.3
     node tools/next-art.mjs [name ...] */
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { Delaunay } from 'd3-delaunay';
import { f, mix, rnd, rr, pick, times, P, L, R, G, DOWN, ACROSS, scatter, mottle, stones, saver } from './art-kit.mjs';

const W = 600, H = 456, S = 300, DEEP = 50, INK = '#123B32', LIME = '#BDEB73', SH = '#1C2A24', C30 = Math.cos(Math.PI / 6);
const OX = 300, OY = 98;
/* x runs down to the right, y down to the left, z up */
const p3 = (x, y, z = 0) => [OX + (x - y) * C30, OY + (x + y) / 2 - z];
const path = a => 'M' + a.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + 'z', poly = (a, c, o = '') => P(path(a.map(q => p3(...q))), c, o), seg = (a, c, w = 1, o = '') => L('M' + a.map(q => p3(...q).map(f).join(' ')).join('L'), c, w, o);
/* flat art laid on a face: T on a level surface, F on a face toward the lower left, E on a face toward the lower right */
const M = (a, b, c, d, [x, y], art) => `<g transform="matrix(${a} ${b} ${c} ${d} ${f(x)} ${f(y)})">${art}</g>`;
const T = (x, y, z, art) => M(.866, .5, -.866, .5, p3(x, y, z), art), F = (x, y, z, art) => M(.866, .5, 0, 1, p3(x, y, z), art), E = (x, y, z, art) => M(.866, -.5, 0, 1, p3(x, y, z), art);
let ids = 0; const clip = (d, art) => `<clipPath id="k${++ids}"><path d="${d}"/></clipPath><g clip-path="url(#k${ids})">${art}</g>`, rect = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const box = (x, y, z, w, d, h, [t, l, r], edge = '#fff') => poly([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]], l) + poly([[x + w, y + d, z + h], [x + w, y, z + h], [x + w, y, z], [x + w, y + d, z]], r) + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t)
  + (edge ? seg([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y, z + h]], edge, 1.1, 'opacity=".45"') : '');
const rx = r => r * 1.2247, ry = r => r * .7071;
const disc = (x, y, z, r, c, o = '') => { const [a, b] = p3(x, y, z); return `<ellipse cx="${f(a)}" cy="${f(b)}" rx="${f(rx(r))}" ry="${f(ry(r))}" fill="${c}" ${o}/>` };
/* a round body: bottom radius r, top radius q */
const cyl = (x, y, z, r, h, c, top, q = r) => { const [a, b] = p3(x, y, z), t = b - h; return P(`M${f(a - rx(r))} ${f(b)}A${f(rx(r))} ${f(ry(r))} 0 0 0 ${f(a + rx(r))} ${f(b)}L${f(a + rx(q))} ${f(t)}A${f(rx(q))} ${f(ry(q))} 0 0 1 ${f(a - rx(q))} ${f(t)}z`, c) + (top ? disc(x, y, z + h, q, top) : '') };
/* shadows fall to the right. All of a picture's shadows are joined before they are laid down, so they never double up */
const hull = a => path([...Delaunay.from(a).hullPolygon()].slice(0, -1));
const cast = (list, z = 0) => `<g opacity=".25">${list.map(([x, y, w, d, h, lift = 0]) => P(hull([[x, y], [x + w, y], [x + w, y + d], [x, y + d]].flatMap(([a, b]) => [p3(a + lift * .6, b - lift * .12, z), p3(a + (h + lift) * .6, b - (h + lift) * .12, z)])), SH)).join('')}</g>`;
const round = (x, y, r, h, lift) => [x - r * .8, y - r * .8, r * 1.6, r * 1.6, h, lift];

const WOOD = ['#E7BF86', '#CF9F61', '#A06D3C'], CONC = ['#DADED5', '#BCC4BC', '#98A49D'], STEEL = ['#DCE3DE', '#B3BFB9', '#83918B'], TEAL = ['#3F7F78', '#27605A', '#17443D'], WHITE = ['#FBFAF3', '#E6E7DD', '#BFC6BD'];
const DEFS = `<defs>${G('soilL', DOWN, [0, '#B08D62'], [1, '#8C6A47'])}${G('soilR', DOWN, [0, '#84663F'], [1, '#62492F'])}${G('turfT', 'x1="0" y1="0" x2="1" y2="1"', [0, '#C3D49A'], [.55, '#A3BD7E'], [1, '#86A568'])}${G('tank', ACROSS, [0, '#E4E7DC'], [.24, '#FDFCF5'], [.6, '#D6DBD1'], [1, '#94A098'])}
${G('conc', ACROSS, [0, '#C9CFC6'], [.28, '#E4E7DF'], [.65, '#B6BFB7'], [1, '#87948D'])}${G('concB', ACROSS, [0, '#B4C2A2'], [.28, '#D6E0C4'], [.65, '#A3B391'], [1, '#76876A'])}${G('metal', ACROSS, [0, '#A7B4AE'], [.28, '#F1F5F1'], [.62, '#A9B6B0'], [1, '#697872'])}${G('green', ACROSS, [0, '#2B6B60'], [.3, '#4A8F83'], [1, '#143F38'])}${G('gold', ACROSS, [0, '#D9A545'], [.3, '#F6D689'], [1, '#9C6B22'])}
${G('fir', ACROSS, [0, '#6F9B62'], [.45, '#4F7F54'], [.52, '#38664A'], [1, '#274F3D'])}<radialGradient id="leaf" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#B2CB7F"/><stop offset=".5" stop-color="#7DA25F"/><stop offset="1" stop-color="#47744B"/></radialGradient>${G('water', DOWN, [0, '#A9D3D2'], [1, '#6FAEB2'])}</defs>`;

/* ---------- the ground ---------- */
const cut = (side, art = '') => { // one cut face, S wide
  const l = side === 'l', edge = times(31, i => `L${i * 10} ${f(7 + rr(-1.6, 2.6))}`);
  return (l ? a => F(0, S, 0, a) : a => E(S, S, 0, a))(clip(rect(0, 0, S, DEEP), `${R(0, 0, S, DEEP, `url(#soil${l ? 'L' : 'R'})`)}${mottle(0, 0, S, DEEP, 46, 2.6, [.45], l ? '#7A5A3B' : '#4E3A26', .3)}<g ${l ? '' : 'style="filter:brightness(.74)"'}>${stones(S, DEEP + 10, 13, (x, y) => y > 14 ? .4 : 0)}</g>${R(0, 34, S, 1.2, l ? '#7A5A3B' : '#4E3A26', 0, 'opacity=".35"')}${P(`M0 -2V7${edge}V-2z`, l ? '#8FAE66' : '#5F8250')}${art}`));
};
const tufts = keep => scatter(S - 16, S - 16, 21).map(([x, y]) => [x + 8, y + 8]).filter(q => keep(...q) && rnd() < .8).sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(q => { const [x, y] = p3(...q); return L(`M${f(x - 3)} ${f(y - 3.5)}Q${f(x - 1)} ${f(y - 2)} ${f(x)} ${f(y)}Q${f(x + .4)} ${f(y - 4)} ${f(x + 1)} ${f(y - 6)}M${f(x)} ${f(y)}Q${f(x + 2)} ${f(y - 2)} ${f(x + 4)} ${f(y - 3)}`, pick(['#6C9152', '#7FA45F', '#5D8449']), 1.3) }).join('');
const ground = (left = '', right = '', keep = () => 1) => P(hull([p3(0, S, -DEEP), p3(S, S, -DEEP), p3(S, 0, -DEEP)].flatMap(([x, y]) => [[x, y + 2], [x + 8, y + 9]])), SH, 'opacity=".16"') + cut('l', left) + cut('r', right)
  + poly([[0, 0], [S, 0], [S, S], [0, S]], 'url(#turfT)') + T(0, 0, 0, clip(rect(0, 0, S, S), mottle(0, 0, S, S, 90, 1, [.35], '#7F9F5C', .28) + mottle(0, 0, S, S, 120, 1, [.5], '#DDE6AE', .35))) + tufts(keep) + seg([[0, S], [S, S], [S, 0]], '#E4EDBF', 1.6, 'opacity=".7"');
/* layers of a slab where the block is cut: concrete over crushed rock */
const slabCut = (u, w, side, c = CONC) => R(u, 0, w, 13, side === 'l' ? c[1] : c[2]) + clip(rect(u, 0, w, 13), `<g transform="translate(${u} -3)" ${side === 'l' ? '' : 'style="filter:brightness(.8)"'}>${stones(w, 18, 6.5, () => .6)}</g>`) + R(u - 3, 13, w + 6, 13, side === 'l' ? '#9A9C8F' : '#6F736A') + clip(rect(u - 3, 13, w + 6, 13), `<g transform="translate(${u - 3} 11)" ${side === 'l' ? '' : 'style="filter:brightness(.72)"'}>${stones(w + 6, 18, 8, () => 1)}</g>`);
const paving = (x, y, w, d, joints = [], c = '#D6DBD2') => T(0, 0, 0, `${R(x - 4, y - 4, w + 8, d + 8, '#B7AE90')}${R(x, y, w, d, c)}${clip(rect(x, y, w, d), mottle(x, y, w, d, 40, 1, [.3], '#B4BDB4', .5) + mottle(x, y, w, d, 60, 1, [.45], '#fff', .4))}${joints.map(j => L(j, '#8E9A92', 1.6) + L(j, '#fff', 1, 'opacity=".5" transform="translate(1.4 1.4)"')).join('')}`);

/* the place for the next pour: formed, steel laid out, nothing in it. o.steel 0 leaves the steel out */
const board = (x, y, w, d) => box(x, y, 0, w, d, 1.5, WOOD);
const next = (x, y, w, d) => { const z = -13;
  return poly([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]], '#7C7F70') + `<clipPath id="k${++ids}"><path d="${path([[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(q => p3(...q)))}"/></clipPath><g clip-path="url(#k${ids})">${poly([[x, y, 0], [x, y + d, 0], [x, y + d, z], [x, y, z]], WOOD[2])}${poly([[x, y, 0], [x + w, y, 0], [x + w, y, z], [x, y, z]], WOOD[1])}${T(x, y, z, `${R(0, 0, w, d, '#B9BAAC')}${clip(rect(0, 0, w, d), stones(w, d, 9, () => .9))}`)}
  ${times(Math.floor(w / 15), i => seg([[x + 8 + i * 15, y, z + 5], [x + 8 + i * 15, y + d, z + 5]], '#6E4630', 1.7))}${times(Math.floor(d / 15), i => seg([[x, y + 8 + i * 15, z + 6], [x + w, y + 8 + i * 15, z + 6]], '#99623F', 1.7))}</g>`
  + board(x - 6, y - 6, w + 12, 6) + board(x - 6, y, 6, d) + board(x + w, y, 6, d) + board(x - 6, y + d, w + 12, 6) + lime([[x, y, 1.5], [x + w, y, 1.5], [x + w, y + d, 1.5], [x, y + d, 1.5]]) };
const dash = (d, w = 3) => L(d, INK, w + 3.4) + L(d, LIME, w, 'stroke-dasharray="9 7"');
const lime = a => { const d = path(a.map(q => p3(...q))); return P(d, '#D6F59A', 'opacity=".3"') + dash(d) };

/* ---------- things that stand on it ---------- */
const tree = (x, y, s, z = 0) => { const [a, b] = p3(x, y, z); return `<g transform="translate(${f(a)} ${f(b)}) scale(${s})">${P('M-3 0V-14H3V0Q0 2 -3 0z', '#6F4E33')}${[[0, 21, 26], [15, 17.5, 25], [30, 13.5, 23], [44, 9, 20]].map(([u, w, h]) => P(`M0 ${-10 - u - h}Q${w * .35} ${-10 - u - h * .4} ${w} ${-10 - u}Q${w * .5} ${-5 - u} 0 ${-4.5 - u}Q${-w * .5} ${-5 - u} ${-w} ${-10 - u}Q${-w * .35} ${-10 - u - h * .4} 0 ${-10 - u - h}z`, 'url(#fir)')).join('')}</g>` };
const bush = (x, y, s, z = 0) => { const [a, b] = p3(x, y, z); return `<g transform="translate(${f(a)} ${f(b)}) scale(${s})">${[[-8, -7, 9], [8, -6, 9], [0, -13, 11], [2, -4, 8]].map(([u, v, r]) => `<circle cx="${u}" cy="${v}" r="${r}" fill="url(#leaf)"/>`).join('')}</g>` };
const win = (u, v, w, h) => R(u - 2, v - 2, w + 4, h + 4, '#fff') + R(u, v, w, h, '#4F7F86') + P(`M${u} ${v + h}L${u + w * .7} ${v}H${u + w}V${v + h * .3}L${u + w * .4} ${v + h}z`, '#8FBAC0', 'opacity=".7"') + L(`M${u + w / 2} ${v}v${h}`, '#fff', 1.4);
/* a gabled house, ridge along x */
const house = (x, y, z, w, d, h, r, wall, roof, l = '', e = '') => { const o = 7, m = y + d / 2, k = r / (d / 2);
  return poly([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]], wall[1]) + F(x, y + d, z + h, l) + poly([[x + w, y + d, z], [x + w, y + d, z + h], [x + w, m, z + h + r], [x + w, y, z + h], [x + w, y, z]], wall[2]) + E(x + w, y + d, z + h, e)
   + poly([[x - o, m, z + h + r + 3], [x + w + o, m, z + h + r + 3], [x + w + o, y - o, z + h - o * k + 3], [x - o, y - o, z + h - o * k + 3]], roof[2]) + poly([[x - o, m, z + h + r + 3], [x + w + o, m, z + h + r + 3], [x + w + o, y + d + o, z + h - o * k + 3], [x - o, y + d + o, z + h - o * k + 3]], roof[0])
   + times(4, i => { const t = (i + 1) / 5, yy = mix(m, y + d + o, t), zz = mix(h + r, h - o * k, t) + z + 3; return seg([[x - o, yy, zz], [x + w + o, yy, zz]], roof[1], 1.5, 'opacity=".7"') }) + seg([[x + w + o, y + 3, z + h + 3 * k + 1], [x + w + o, m, z + h + r + 1], [x + w + o, y + d + o, z + h - o * k + 1], [x - o, y + d + o, z + h - o * k + 1]], '#FBFAF3', 3.2) };
const cylinder = (x, y, z, c = 'conc', s = 1) => disc(x + 2, y, z, 8.6 * s, SH, 'opacity=".25"') + cyl(x, y, z, 7.6 * s, 30 * s, `url(#${c})`, c === 'conc' ? '#EEF0E9' : '#E3EBD3');
const cone = (x, y, z, s = 1) => disc(x, y, z, 17 * s, '#8E9B95') + cyl(x, y, z + 1, 12 * s, 36 * s, 'url(#metal)', '#5E6D67', 6 * s) + disc(x, y, z + 37 * s, 4.6 * s, '#33433D');
const pallet = (x, y, w, d) => times(3, i => box(x, y + i * (d - 7) / 2, 0, w, 7, 5, WOOD, 0)) + box(x, y, 5, w, d, 3, WOOD) + times(5, i => seg([[x + (i + 1) * w / 6, y, 8], [x + (i + 1) * w / 6, y + d, 8]], '#8F6638', 1.5));
/* a filled paper sack lying flat */
const sack = (x, y, z, w, d, c = WHITE) => { const h = 11, b = 3, q = (a, e, k) => p3(x + a, y + e, z + k).map(f).join(' ');
  return P(`M${q(0, d, 2)}Q${q(w / 2, d + b, -1)} ${q(w, d, 2)}L${q(w, d, h - 2)}Q${q(w / 2, d + b, h + 2)} ${q(0, d, h - 2)}z`, c[1]) + P(`M${q(w, d, 2)}Q${q(w + b, d / 2, -1)} ${q(w, 0, 2)}L${q(w, 0, h - 2)}Q${q(w + b, d / 2, h + 2)} ${q(w, d, h - 2)}z`, c[2]) + P(`M${q(0, 0, h - 2)}Q${q(w / 2, 0, h + 2)} ${q(w, 0, h - 2)}Q${q(w + 1, d / 2, h + 3)} ${q(w, d, h - 2)}Q${q(w / 2, d + 1, h + 3)} ${q(0, d, h - 2)}Q${q(-1, d / 2, h + 3)} ${q(0, 0, h - 2)}z`, c[0]) };
const mark = (cx, cy, r) => P(`M${cx} ${cy - r}L${cx + r * .72} ${cy}L${cx} ${cy + r}L${cx - r * .72} ${cy}z`, INK);
const stake = (x, y) => box(x, y, 0, 4, 4, 9, WOOD, 0);
const barrow = (x, y, z) => { // handles to the left, wheel to the right
  const a = (u, v, w) => [x + u, y + v, z + w]; const [wx, wy] = p3(x + 64, y + 14, z + 9);
  return seg([a(18, 3, 18), a(16, 3, 0)], '#33473F', 3) + seg([a(-14, 3, 21), a(64, 12, 9)], WOOD[2], 4) + `<ellipse cx="${f(wx)}" cy="${f(wy)}" rx="8.6" ry="10.500" fill="#22302B" transform="rotate(-10 ${f(wx)} ${f(wy)})"/><ellipse cx="${f(wx - 1.5)}" cy="${f(wy)}" rx="4" ry="5.400" fill="#C5CEC8"/>`
   + poly([a(8, 25, 17), a(46, 25, 17), a(58, 29, 36), a(0, 29, 36)], TEAL[1]) + poly([a(46, 25, 17), a(46, 3, 17), a(58, -1, 36), a(58, 29, 36)], TEAL[2]) + poly([a(0, -1, 36), a(58, -1, 36), a(58, 29, 36), a(0, 29, 36)], '#CDD3CA') + T(x, y, z + 36, clip(rect(3, 2, 52, 24), stones(56, 28, 8, () => .4))) + seg([a(0, -1, 36), a(58, -1, 36), a(58, 29, 36), a(0, 29, 36), a(0, -1, 36)], '#69A79C', 2.6)
   + seg([a(18, 25, 18), a(16, 25, 0)], '#33473F', 3.4) + seg([a(-14, 25, 21), a(60, 17, 10)], WOOD[0], 4.4) + seg([a(-16, 25, 21.4), a(-5, 24, 19.6)], INK, 6) };
/* a ready-mix truck pulling away to the lower right. No name on the door: it stands for any producer's */
const truck = (x, y) => { const q = (u, v, w) => [x + u, y + v, w], wheel = u => { const c = p3(...q(u, 42, 10)), el = (r, k, dx = 0) => `<ellipse cx="0" cy="0" rx="${r}" ry="${r}" fill="${k}" transform="matrix(.866 .5 0 1 ${f(c[0] + dx)} ${f(c[1])})"/>`; return el(10.5, '#1C2823', 3.4) + el(10.5, '#2C3A34') + el(5.4, '#C9D2CC') + el(2, '#59675F') };
  const ring = (u, zc, r, a0 = 0, a1 = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return p3(...q(u, 21 + r * Math.cos(a), zc + r * Math.sin(a))) });
  const sta = u => [mix(50, 44, u / 104), u < 34 ? mix(12, 24, u / 34) : u < 70 ? 24 : mix(24, 15, (u - 70) / 34)], at = u => [u + 6, ...sta(u)];
  /* the side of the drum we see runs from top to bottom; a stripe winds as it goes */
  const stripe = (u, w) => { const e = k => Array.from({ length: 21 }, (_, i) => { const a = (108 - i * 8.6) * Math.PI / 180, v = Math.max(0, Math.min(104, u + k + i * .85)), [X, zc, r] = at(v); return p3(...q(X, 21 + r * Math.cos(a), zc + r * Math.sin(a))) }); return P(path([...e(0), ...e(w).reverse()]), '#D0693C') };
  const drum = hull([0, 12, 24, 34, 52, 70, 82, 94, 104].flatMap(u => ring(...at(u))));
  return box(x + 2, y + 5, 11, 158, 32, 7, ['#33473F', '#22332C', '#17241F'], 0) + [22, 46, 138].map(wheel).join('') + box(x + 6, y + 40, 21, 56, 5, 3, STEEL, 0)
   + seg([q(4, 14, 18), q(4, 14, 58)], '#59675F', 3.4) + poly([q(2, 30, 44), q(2, 16, 44), q(-22, 16, 25), q(-22, 30, 25)], STEEL[0]) + poly([q(2, 30, 47), q(2, 30, 40), q(-22, 30, 21), q(-22, 30, 28)], STEEL[1]) + seg([q(4, 32, 18), q(4, 32, 58)], '#7F8F88', 3.4)
   + poly([q(-6, 32, 74), q(14, 32, 74), q(10, 28, 56), q(1, 28, 56)], STEEL[1]) + poly([q(-6, 10, 74), q(14, 10, 74), q(14, 32, 74), q(-6, 32, 74)], '#5F706A') + seg([q(-6, 32, 74), q(14, 32, 74)], '#EEF2EE', 1.6)
   + P(drum, '#EDEDE2') + clip(drum, `${stripe(16, 11)}${stripe(46, 11)}${stripe(76, 11)}${P(hull([0, 34, 70, 104].flatMap(u => { const [X, z, r] = at(u); return ring(X, z - r * .62, r * .8) })), SH, 'opacity=".17"')}${L('M' + [6, 34, 70, 100].map(u => { const [X, z, r] = at(u); return p3(...q(X, 21 + r * .62, z + r * .74)).map(f).join(' ') }).join('L'), '#fff', 5, 'opacity=".6"')}`)
   + box(x + 122, y + 2, 14, 38, 38, 26, TEAL) + poly([q(122, 40, 40), q(156, 40, 40), q(150, 38, 66), q(122, 38, 66)], TEAL[1]) + poly([q(160, 40, 40), q(160, 2, 40), q(150, 4, 66), q(150, 38, 66)], TEAL[2]) + poly([q(122, 4, 66), q(150, 4, 66), q(150, 38, 66), q(122, 38, 66)], TEAL[0]) + poly([q(128, 39.6, 42), q(152, 39.6, 42), q(147, 38.300, 61), q(128, 38.300, 61)], '#A9CDD0') + poly([q(159, 36, 43), q(159, 6, 43), q(152, 7, 62), q(152, 35, 62)], '#7FAEB4') + poly([q(159, 36, 43), q(159, 26, 43), q(152, 17, 62), q(152, 27, 62)], '#CFE4E5', 'opacity=".7"')
   + E(x + 160, y + 40, 38, R(3, 9, 7, 5, '#F6E6A8', 1.5) + R(28, 9, 7, 5, '#F6E6A8', 1.5) + R(13, 6, 12, 10, '#0F2F29', 1) + R(0, 19, 38, 5, '#C5CEC8', 1)) + F(x + 122, y + 40, 40, L('M4 2V22M36 2V22', '#17443D', 1.2) + R(8, 5, 7, 2.4, '#DCE3DE', 1)) };

const silo = (x, y, r, h) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => seg([[x + a * r * .66, y + b * r * .66, 0], [x + a * r * .66, y + b * r * .66, 40]], b > 0 ? '#667770' : '#46564F', 4)).join('') + cyl(x, y, 16, 4, 24, 'url(#metal)', 0, r) + cyl(x, y, 40, r, h, 'url(#tank)', '#EFF0E7') + [.3, .62].map(t => { const [a, b] = p3(x, y, 40 + h * t); return L(`M${f(a - rx(r))} ${f(b)}A${f(rx(r))} ${f(ry(r))} 0 0 0 ${f(a + rx(r))} ${f(b)}`, '#8E9A93', 1.2) }).join('') + cyl(x, y, 40 + h, r, 9, 'url(#tank)', '#F8F8F0', r * .35) + cyl(x, y, 49 + h, 4, 7, 'url(#metal)', '#DCE3DE');
/* a stone wall on a face toward the lower left: Voronoi cells, pulled in and rounded */
const rubble = (w, h, gap) => { const pts = scatter(w, h, gap), v = Delaunay.from(pts).voronoi([0, 0, w, h]); return R(0, 0, w, h, '#6F746A') + pts.map((p, i) => { const c = v.cellPolygon(i).slice(0, -1).map(a => [mix(p[0], a[0], .93), mix(p[1], a[1], .93)]), m = c.map((a, j) => { const b = c[(j + 1) % c.length]; return [(a[0] * .75 + b[0] * .25), (a[1] * .75 + b[1] * .25), a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75] }), d = `M${f(m[0][0])} ${f(m[0][1])}` + m.map((s, j) => { const n = m[(j + 1) % m.length], k = c[(j + 1) % c.length]; return `L${f(s[2])} ${f(s[3])}Q${f(k[0])} ${f(k[1])} ${f(n[0])} ${f(n[1])}` }).join('') + 'z', q = pick(['#B9BCAF', '#A8ADA1', '#C6C2B0', '#98A097', '#B3A995']); return P(d, q) + `<g transform="translate(${f(p[0])} ${f(p[1])}) scale(.6) translate(${f(-p[0] - 3)} ${f(-p[1] - 4)})">${P(d, '#fff', 'opacity=".22"')}</g>` }).join('') };

/* ---------- the six ---------- */
const PICS = {
  /* a lane that stops short, and one narrow bridge to reach it */
  placement: { art: () => { const y0 = 128, d = 62, cx = 222, cw = 36;
    const creek = `M${cx + 6} 0C${cx - 6} 60 ${cx + 16} 110 ${cx} 160S${cx + 8} 250 ${cx} 300H${cx + cw}C${cx + cw + 8} 250 ${cx + cw - 10} 210 ${cx + cw} 160S${cx + cw - 6} 60 ${cx + cw + 6} 0z`;
    return ground(P(`M${cx - 5} -2H${cx + cw + 5}L${cx + cw} 14Q${cx + cw / 2} 24 ${cx} 14z`, '#D9C79A') + P(`M${cx} 5H${cx + cw}V13Q${cx + cw / 2} 22 ${cx} 13z`, 'url(#water)'), slabCut(S - y0 - d, d, 'r'), (x, y) => (y < y0 - 10 || y > y0 + d + 12) && (x < cx - 8 || x > cx + cw + 14))
     + T(0, 0, 0, clip(rect(0, 0, S, S), P(creek, '#D9C79A', 'stroke="#D9C79A" stroke-width="10"') + P(creek, 'url(#water)') + L(`M${cx + 14} 20q6 30 2 56M${cx + 20} 214q-6 30 -1 62M${cx + 30} 40q5 20 1 40`, '#E8F5F3', 2, 'opacity=".8"')))
     + paving(cx + cw - 2, y0, S - cx - cw + 2, d) + paving(136, y0, cx - 136 + 4, d, [`M178 ${y0}v${d}`])
     + cast([[14, 34, 74, 62, 64], round(120, 60, 9, 60), round(150, 28, 9, 50), round(176, 74, 8, 44), round(28, 232, 9, 56), round(66, 262, 8, 48), round(278, 40, 9, 56), round(284, 88, 7, 40), round(280, 232, 7, 36), [150, 236, 4, 34, 40]])
     + tree(150, 28, 1) + tree(120, 60, 1.14) + tree(176, 74, .82) + tree(278, 40, 1.08) + tree(284, 88, .74)
     + house(14, 34, 0, 74, 62, 36, 33, ['#F2E6CB', '#EBD9B4', '#C9AE80'], ['#C4694A', '#A9543A', '#8E422C'], win(9, 9, 15, 15) + win(50, 9, 15, 15) + R(31, 9, 13, 27, INK), win(24, 4, 14, 15))
     + box(cx - 4, y0 - 5, 0, cw + 8, 5, 9, WOOD) + box(cx - 4, y0, 0, cw + 8, d, 1.5, CONC, 0) + box(cx - 4, y0 + d, 0, cw + 8, 5, 9, WOOD)
     + next(20, y0, 112, d)
     + bush(200, 214, .7) + tree(28, 232, 1.04) + tree(66, 262, .86) + bush(104, 236, .8) + bush(280, 232, .9)
     + seg([[152, 240, 0], [152, 240, 34]], WOOD[2], 4) + seg([[152, 276, 0], [152, 276, 34]], WOOD[2], 4) + E(153, 282, 50, R(0, 0, 48, 30, INK, 2) + '@LOGO12,4,.22@') } },
  /* a producer's plant, its truck, one panel placed and one waiting beside it */
  'scm-host': { art: () => { const px = 26, w = 112, y0 = 214, d = 66;
    return ground('', '', (x, y) => y > 176 && (y > 288 || x > 280 || x < 14)) + T(0, 0, 0, `${R(0, 0, S, 88, '#D8C9A2')}${clip(rect(0, 0, S, 88), mottle(0, 0, S, 88, 50, 1, [.3], '#BFAE85', .5) + stones(S, 88, 15, () => .16))}`) + paving(0, 94, S, 74, ['M100 94v74', 'M200 94v74']) + E(S, S, 0, slabCut(S - 168, 74, 'r'))
     + cast([round(38, 40, 21, 100), round(92, 40, 21, 100), [150, 14, 128, 56, 22], [70, 108, 158, 40, 58]])
     + silo(38, 40, 21, 54) + silo(92, 40, 21, 54)
     + box(146, 12, 0, 134, 5, 28, CONC) + [[172, ['#D9BC7C', '#B99654']], [214, ['#B4BBB2', '#8B958E']], [257, ['#8E9A94', '#66736D']]].map(([x, c]) => { const [a, b] = p3(x, 44); return P(`M${f(a - 25)} ${f(b + 2)}Q${f(a - 9)} ${f(b - 25)} ${f(a)} ${f(b - 27)}Q${f(a + 9)} ${f(b - 25)} ${f(a + 25)} ${f(b + 2)}Q${f(a)} ${f(b + 17)} ${f(a - 25)} ${f(b + 2)}z`, c[0]) + P(`M${f(a)} ${f(b - 27)}Q${f(a + 9)} ${f(b - 25)} ${f(a + 25)} ${f(b + 2)}Q${f(a + 14)} ${f(b + 11)} ${f(a + 3)} ${f(b + 12)}Q${f(a + 9)} ${f(b - 8)} ${f(a)} ${f(b - 27)}z`, c[1]) }).join('') + [146, 190, 234, 276].map(x => box(x, 17, 0, 5, 50, 22, CONC)).join('')
     + truck(76, 110)
     + board(px - 6, y0 - 6, w + 12, 6) + paving(px, y0, w, d) + T(px, y0, 0, times(27, i => L(`M${3 + i * 4} 3V${d - 3}`, '#A9B3AA', .8, 'opacity=".7"'))) + board(px - 6, y0, 6, d) + board(px + w, y0, 6, d) + board(px - 6, y0 + d, w + 12, 6)
     + next(px + w + 22, y0, w, d) } },
  /* a new material on its pallet, the mixer, and the form it is meant for */
  materials: { art: () => ground('', '', (x, y) => !(x > 18 && x < 288 && y > 22 && y < 178) && !(x > 78 && y > 186 && y < 284))
     + T(0, 0, 0, `${R(18, 22, 266, 152, '#D8C9A2', 10)}${clip(rect(18, 22, 266, 152), mottle(18, 22, 266, 152, 50, 1, [.3], '#BFAE85', .5))}`)
     + cast([[34, 38, 84, 78, 58], [208, 36, 56, 56, 70], round(170, 120, 24, 62), round(24, 226, 9, 60), round(48, 262, 8, 44)])
     + pallet(34, 38, 84, 78) + times(4, k => times(2, j => times(2, i => sack(36 + i * 41, 40 + j * 38, 8 + k * 11.5, 39, 36)))) + [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => T(36 + i * 41, 40 + j * 38, 55, R(9, 7, 21, 22, LIME, 2) + mark(19.5, 18, 8))).join('') + times(3, k => times(2, i => F(36 + i * 41, 116, 28 + k * 11.5 - 9, R(12, 0, 15, 5, LIME, 1)))) 
     + pallet(208, 36, 56, 56) + box(211, 39, 8, 50, 50, 50, WHITE) + F(211, 89, 58, L('M2 5H48', '#BFC6BD', 1.5) + R(12, 13, 26, 26, LIME, 2) + mark(25, 26, 9)) + E(261, 89, 58, L('M2 5H48M25 8V48', '#9CA69D', 1.4)) + T(211, 39, 58, R(5, 5, 40, 40, '#D5CDB4', 8) + mottle(8, 8, 34, 34, 20, 1, [.2], '#fff', .6)) + [[211, 39], [261, 39], [211, 89], [261, 89]].map(([a, b]) => { const [u, v] = p3(a, b, 58); return L(`M${f(u - 6)} ${f(v + 1)}Q${f(u - 3)} ${f(v - 19)} ${f(u + 1)} ${f(v - 18)}Q${f(u + 5)} ${f(v - 17)} ${f(u + 6)} ${f(v + 1)}`, '#4A8F83', 3.6) }).join('')
     + [[150, 104], [190, 104], [150, 142], [190, 142]].map(([a, b]) => seg([[a, b, 0], [a, b, 26]], b > 110 ? '#59675F' : '#3B4943', 5)).join('') + cyl(170, 122, 22, 28, 28, 'url(#green)', '#BFCBC4') + disc(170, 122, 50, 25, '#6A7771') + disc(170, 123, 47, 23, '#C9CEC2') + T(170, 122, 47, L('M-15 -9L15 9M-15 9L15 -9', '#7D8A83', 5)) + disc(170, 122, 50, 4.5, '#33473F') + seg([[143, 122, 50], [197, 122, 50]], '#17443D', 5) + box(163, 115, 50, 14, 14, 16, TEAL) + poly([[176, 148, 32], [190, 144, 32], [190, 166, 16], [178, 168, 16]], STEEL[1])
     + next(96, 196, 172, 76) + tree(24, 226, 1) + tree(48, 264, .8) + bush(74, 238, .7) },
  /* steps between two levels, with one narrow way in */
  'finishing-help': { art: () => { const HI = 50, Y = 128, x = 126, w = 74, n = 5, rise = HI / n, run = 20;
    const step = (i, c) => box(x, Y, 0, w, run * (n - i), rise * (i + 1), c); // drawn from the lowest up
    const ghost = i => { const yf = Y + run * (n - i), z0 = rise * i, z1 = rise * (i + 1); return [[x, yf, z0], [x, yf, z1], [x, yf - run, z1], [x + w, yf - run, z1], [x + w, yf, z1], [x + w, yf, z0]] };
    return ground('', '', (a, b) => b > Y + 6 && !(a > x - 34 && a < x + w + 40 && b < 296))
     + paving(x - 22, Y + n * run, w + 44, S - Y - n * run) + F(0, S, 0, slabCut(x - 22, w + 44, 'l'))
     + cast([[x + w, Y, 8, 100, 14], round(256, 196, 9, 50), round(36, 214, 11, 20), round(66, 176, 9, 16)])
     + F(0, Y, HI, rubble(S, HI, 17)) + P(path([p3(0, Y, 14), p3(S, Y, 14), p3(S, Y, 0), p3(0, Y, 0)]), SH, 'opacity=".12"')
     + E(S, Y, HI, clip(rect(0, 0, Y, HI), R(0, 0, Y, HI, 'url(#soilR)') + mottle(0, 0, Y, HI, 46, 2.6, [.45], '#4E3A26', .3) + `<g style="filter:brightness(.74)">${stones(Y, HI, 14, (a, b) => b > 14 ? .35 : 0)}${R(0, 0, 15, HI, '#8F958A')}</g>` + P(`M0 -2V6${times(13, i => `L${i * 10} ${f(7 + rr(-1.6, 2.6))}`)}V-2z`, '#5F8250')))
     + poly([[0, 0, HI], [S, 0, HI], [S, Y, HI], [0, Y, HI]], 'url(#turfT)') + T(0, 0, HI, clip(rect(0, 0, S, Y), mottle(0, 0, S, Y, 80, 1, [.35], '#7F9F5C', .28) + R(x - 4, 62, w + 8, Y, '#D8C9A2'))) + box(0, Y - 9, HI, x - 4, 11, 4, ['#D2D3C6', '#AEB3A7', '#8D948A']) + box(x + w + 4, Y - 9, HI, S - x - w - 4, 11, 4, ['#D2D3C6', '#AEB3A7', '#8D948A'])
     + cast([[8, 30, 104, 54, 50], round(252, 58, 11, 60)], HI)
     + house(8, 30, HI, 104, 54, 34, 29, ['#DDE6E1', '#C4D3CD', '#8FA69E'], ['#5F7F78', '#456660', '#2F4F49'], win(12, 9, 17, 17) + win(74, 9, 17, 17) + R(43, 7, 14, 27, '#C4694A'), win(20, 5, 15, 17))
     + tree(230, 30, 1.0, HI) + tree(262, 62, 1.18, HI) + `<g transform="translate(${p3(158, 88, HI).map(f).join(' ')}) scale(.8) translate(${p3(158, 88, HI).map(v => f(-v)).join(' ')})">${barrow(132, 74, HI)}</g>` + bush(226, 98, .8, HI)
     + `<g>${poly([[x, Y, 0], [x, Y, HI], [x, Y + n * run, rise], [x, Y + n * run, 0]], WOOD[2])}${T(x, Y, .5, R(0, 0, w, n * run, '#8F8F80') + clip(rect(0, 0, w, n * run), stones(w, n * run, 9, () => .8)))}${step(0, CONC)}${step(1, CONC)}</g>`
     + [2, 3, 4].map(i => { const a = ghost(i), z1 = a[1][2]; return poly([[x, a[0][1], a[0][2]], [x + w, a[0][1], a[0][2]], [x + w, a[0][1], z1], [x, a[0][1], z1]], LIME, 'opacity=".62"') + poly([[x, a[0][1], z1], [x + w, a[0][1], z1], [x + w, a[0][1] - run, z1], [x, a[0][1] - run, z1]], '#DDF6AE', 'opacity=".72"') }).join('')
     + [2, 3, 4].map(i => { const a = ghost(i); return dash('M' + [a[0], a[5], a[4], a[1]].map(q => p3(...q).map(f).join(' ')).join('L') + 'z', 2.4) }).join('') + dash('M' + [[x + w, Y, HI], ...[4, 3, 2].flatMap(i => [[x + w, Y + run * (n - i), rise * (i + 1)], [x + w, Y + run * (n - i), rise * i]])].map(q => p3(...q).map(f).join(' ')).join('L'), 2.4)
     + poly([[x + w, Y, 0], [x + w, Y + n * run, 0], [x + w, Y + n * run, rise * 1], [x + w, Y + (n - 1) * run, rise], [x + w, Y + (n - 1) * run, rise * 2], [x + w, Y + (n - 2) * run, rise * 2], [x + w, Y, rise * 2]], CONC[2])
     + tree(256, 196, .95) + bush(36, 214, 1.1) + bush(66, 176, .9) + bush(24, 262, .7) + bush(270, 250, .7)
     + `${box(x - 12, 254, 0, 40, 13, 3, WOOD)}${seg([[x + 0, 260.500, 3], [x + 0, 260.500, 9], [x + 16, 260.500, 9], [x + 16, 260.500, 3]], INK, 3)}` + cyl(x + w + 4, 262, 0, 9, 18, 'url(#tank)', '#5F8E92', 11) } },
  /* two rows of the same cylinders, tested on the same machine; the last one is still to come */
  constructability: { art: () => { const row = (y, c) => box(36, y, 0, 196, 34, 9, WOOD) + times(4, i => c === 'concB' && i === 3 ? '' : cylinder(62 + i * 48, y + 17, 9, c, 1.12));
    const [gx, gy] = p3(62 + 144, 247 + 17, 9), r = 8.5, h = 33.6;
    return ground(slabCut(0, S, 'l'), slabCut(0, S, 'r'), () => 0) + T(0, 0, 0, `${R(0, 0, S, S, '#D6DBD2')}${clip(rect(0, 0, S, S), mottle(0, 0, S, S, 70, 1, [.3], '#B4BDB4', .45) + mottle(0, 0, S, S, 90, 1, [.45], '#fff', .45))}${L('M150 0V300M0 150H300', '#97A39B', 1.6)}`) + seg([[0, S, 0], [S, S, 0], [S, 0, 0]], '#fff', 1.6, 'opacity=".7"')
     + cast([[104, 34, 84, 64, 117], [36, 178, 196, 34, 9], [36, 247, 196, 34, 9], [226, 60, 40, 34, 56], round(44, 110, 14, 34), ...[0, 1, 2, 3].flatMap(i => [round(62 + i * 48, 195, 8, 34, 9), ...(i < 3 ? [round(62 + i * 48, 264, 8, 34, 9)] : [])])])
     /* the press */
     + box(104, 34, 0, 84, 64, 26, TEAL) + F(104, 98, 26, R(8, 7, 68, 12, '#17443D', 2)) + cyl(114, 66, 26, 6, 72, 'url(#metal)') + cyl(146, 66, 26, 17, 7, 'url(#metal)', '#DCE3DE') + cylinder(146, 66, 33, 'conc', 1.12) + cyl(146, 66, 67, 15, 9, 'url(#metal)', '#DCE3DE') + cyl(146, 66, 76, 9, 22, 'url(#metal)') + cyl(178, 66, 26, 6, 72, 'url(#metal)') + box(100, 48, 98, 92, 36, 22, TEAL) + F(100, 84, 120, R(8, 9, 76, 4, '#4A8F83', 2))
     + box(226, 60, 0, 40, 34, 40, TEAL) + `<g>${E(266, 94, 40, `<circle cx="17" cy="17" r="12" fill="#FBFAF3" stroke="#0F2F29" stroke-width="2.500"/>` + L('M9 21A9 9 0 1 1 25 21', '#8E9A93', 1.6) + L('M17 17L22 10', '#C4694A', 2.4))}</g>` + F(226, 94, 40, R(6, 7, 28, 12, '#BDD7C6', 1.5) + R(6, 24, 7, 7, LIME, 2) + R(17, 24, 7, 7, '#E6E7DD', 2)) + seg([[226, 78, 14], [207, 80, 6], [188, 76, 14]], '#22332C', 3.6)
     + cone(44, 112, 0, 1) + seg([[66, 128, 1.5], [22, 146, 1.5]], '#5E6D67', 4) + seg([[66, 128, 2.5], [22, 146, 2.5]], '#F1F5F1', 1.4)
     + row(178, 'conc') + row(247, 'concB')
     + P(`M${f(gx - rx(r))} ${f(gy)}A${f(rx(r))} ${f(ry(r))} 0 0 0 ${f(gx + rx(r))} ${f(gy)}V${f(gy - h)}A${f(rx(r))} ${f(ry(r))} 0 0 0 ${f(gx - rx(r))} ${f(gy - h)}z`, LIME, 'opacity=".5"') + dash(`M${f(gx - rx(r))} ${f(gy - h)}V${f(gy)}A${f(rx(r))} ${f(ry(r))} 0 0 0 ${f(gx + rx(r))} ${f(gy)}V${f(gy - h)}`, 2.4) + dash(`M${f(gx - rx(r))} ${f(gy - h)}A${f(rx(r))} ${f(ry(r))} 0 0 1 ${f(gx + rx(r))} ${f(gy - h)}A${f(rx(r))} ${f(ry(r))} 0 0 1 ${f(gx - rx(r))} ${f(gy - h)}z`, 2.4) } },
  /* a record laid open: blocks stacked for what each part adds, coins for what it costs, and one column nobody has filled */
  carbon: { art: () => { const cube = (x, y, z, c) => box(x, y, z, 30, 30, 26, c), D = ['#66736D', '#4A5751', '#303B36'], coin = (x, y, n) => times(n, i => cyl(x, y, i * 6, 13, 6, 'url(#gold)', '#F3D284') + disc(x, y, i * 6 + 6, 9.5, '#E3B95C')), cols = [[50, 4, D], [100, 2, TEAL], [150, 3, CONC]];
    return ground('', '', (x, y) => !(x > 14 && x < 286 && y > 14 && y < 286))
     + cast([[22, 22, 256, 256, 5]]) + box(22, 22, 0, 256, 256, 5, ['#1F5146', '#17443D', '#0F2F29']) + box(32, 32, 5, 236, 236, 3, ['#FDFCF6', '#DADCD0', '#B4BAB0'])
     + T(32, 32, 8, `${R(0, 0, 236, 30, INK)}${R(112, 9, 84, 5, '#FBFAF3', 2.5)}${R(144, 18, 52, 4, '#7FA79C', 2)}@LOGO208,5,.2@<g stroke="#D3DCD2" stroke-width="1.2">${times(9, i => `<path d="M8 ${46 + i * 21}H228"/>`)}</g>${L('M8 134H228', INK, 2.2)}${times(4, i => R(12, 146 + i * 21, [52, 40, 58, 34][i], 5, '#8FA097', 2.5) + (i < 3 ? L(`M206 ${149 + i * 21}l7 3l3 -15`, '#2F8F5B', 3.6) : `<rect x="205" y="${141 + i * 21}" width="15" height="14" rx="3" fill="none" stroke="#8FA097" stroke-width="1.8"/>`))}`)
     + cast([...cols.map(([x, n]) => [x, 84, 30, 30, n * 26]), round(152, 216, 13, 30), round(190, 198, 13, 18), [84, 196, 40, 56, 9]], 8)
     + `<g transform="translate(0 -8)">${cols.map(([x, n, c]) => times(n, k => cube(x, 84, k * 26, c))).join('')}
      ${times(3, k => { const z = k * 26; return lime([[200, 114, z], [200, 114, z + 26], [200, 84, z + 26], [230, 84, z + 26], [230, 84, z], [230, 114, z]]) + dash('M' + [[200, 114, z + 26], [230, 114, z + 26], [230, 84, z + 26]].map(q => p3(...q).map(f).join(' ')).join('L') + 'M' + [[230, 114, z + 26], [230, 114, z]].map(q => p3(...q).map(f).join(' ')).join('L')) })}
      ${coin(190, 198, 3)}${coin(152, 216, 5)}${box(84, 196, 0, 40, 56, 9, ['#33473F', '#22332C', '#17241F'])}${T(84, 196, 9, R(5, 5, 30, 12, '#C7DCCB', 1.5) + times(4, j => times(3, i => R(5 + i * 11, 22 + j * 8, 8, 5.5, i === 2 && j === 3 ? LIME : '#E6E7DD', 1.2))))}</g>` } }
};

const only = process.argv.slice(2), browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
await page.addScriptTag({ content: fs.readFileSync('scene-kit/kit.js', 'utf8') });
const logo = v => page.evaluate(v => window.__obArt.logo(...v), v), jobs = [];
for (const [n, q] of Object.entries(PICS)) { let a = q.art(); for (const m of a.matchAll(/@LOGO([\d.]+),([\d.]+),([\d.]+)@/g)) a = a.replace(m[0], await logo(m.slice(1).map(Number))); jobs.push([n, a]) }
const { shoot, save } = saver(page, 'next-art', '');
for (const [n, a] of jobs) if (!only.length || only.includes(n)) { const png = await shoot(DEFS + a, [0, 0, W, H], 0, true); for (const w of [600, 1040]) await save(`${n}-${w}`, png, w, H / W, .86) }
await browser.close();
