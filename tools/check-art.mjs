/* Draws the four still pictures in "Check our math" on /widgets/ into check-art/: a slab worked out by hand beside PourCount's answer,
   then a link that carries the numbers, a widget inside another company's page, and a plan being reviewed.
   The sums on the pad are PourCount's own worked example on /pour-count/. Change them in both places.
   The pencil letters are EMS Tech (SIL Open Font License 1.1) from widget-scene/vendor/. The pencil lines are Rough.js (MIT,
   https://github.com/rough-stuff/rough). The other drawing libraries are listed, with their licenses, in tools/art-kit.mjs.
     npm install --no-save @fontsource-variable/noto-sans@5 roughjs@4.6.6 d3-delaunay@6.0.6 simplex-noise@4.0.3 fast-2d-poisson-disk-sampling@1.0.3 d3-contour@4.0.3
     node tools/check-art.mjs [name ...] */
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import rough from 'roughjs';
import { f, rr, pick, times, P, L, R, G, DOWN, mottle, writingHand, saver } from './art-kit.mjs';

const EMS = (0, eval)(`(${fs.readFileSync('widget-scene/vendor/ems-tech.js', 'utf8').replace(/^[\s\S]*?export default/, '').replace(/;\s*$/, '')})`);
const INK = '#123B32', LIME = '#BDEB73', SH = '#1C2A24', LEAD = '#3B4643';
const C = (x, y, r, c, o = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${o}/>`;
const at = (x, y, s, r, a) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${a}</g>`;
const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
/* two soft edges, one tight and one wide, so things sit on the table */
const shade = (d, x = 7, y = 9, o = .3) => P(d, SH, `opacity="${o * .6}" transform="translate(${x * 1.7} ${y * 1.7})" filter="url(#soft)"`) + P(d, SH, `opacity="${o}" transform="translate(${x * .6} ${y * .6})" filter="url(#near)"`);
let ids = 0; const clip = (d, a) => `<clipPath id="c${++ids}"><path d="${d}"/></clipPath><g clip-path="url(#c${ids})">${a}</g>`;
const T = (x, y, s, t, c, w = 700, o = '') => `<text x="${x}" y="${y}" font-family="OB" font-size="${s}" font-weight="${w}" fill="${c}" ${o}>${t}</text>`;

/* ---------- pencil ---------- */
const gen = rough.generator(); let seed = 11;
const sketch = (shape, c = LEAD, w = 2, o = {}) => gen.toPaths(shape({ seed: seed++, roughness: .9, bowing: .7, ...o })).map(p => L(p.d, c, w, 'opacity=".85"')).join('');
const line = (x1, y1, x2, y2, c, w, o) => sketch(q => gen.line(x1, y1, x2, y2, q), c, w, o);
const wide = (t, s) => [...t].reduce((a, ch) => a + (ch === '³' ? EMS[3][0] * .52 : EMS[ch][0] + (ch === '.' ? 70 : 0)) * s / 1000, 0);
const write = (t, x, y, s, c = LEAD, w = s * .072) => { let out = '', up = '', dot = ''; for (const ch of t) { const cube = ch === '³', [adv, ...str] = EMS[cube ? '3' : ch], k = s / 1000 * (cube ? .52 : 1), lift = cube ? s * .4 : 0, j = rr(-.012, .012) * s; if (ch === '.') dot += C(x + .14 * s, y - .03 * s, w * .78, c);
  for (const q of str) { let d = ''; for (let i = 0; i < q.length; i += 2) d += `${i ? 'L' : 'M'}${f(x + q[i] * k)} ${f(y + j - lift - q[i + 1] * k)}`; cube ? up += d : out += d } x += adv * k + (ch === '.' ? .07 * s : 0) } return `<g opacity=".92">${L(out, c, f(w))}${up && L(up, c, f(w * .85))}${dot}</g>` };

/* ---------- things on the table ---------- */
const planks = (w, h, n, tones, seam) => times(n, i => { const y = i * h / n; return R(0, y, w, h / n + 1, tones[i % tones.length]) + times(7, () => L(`M${f(rr(-60, w * .8))} ${f(y + rr(6, h / n - 6))}q${f(rr(50, 110))} ${f(rr(-6, 6))} ${f(rr(160, 340))} 0`, seam, 1.3, 'opacity=".32"')) + L(`M0 ${f(y)}H${w}`, seam, 2, 'opacity=".75"') + L(`M0 ${f(y + 2)}H${w}`, '#fff', 1, 'opacity=".16"') });
const WOOD = ['#B98B5A', '#AF8152', '#C09363'];
const glow = (w, h) => R(0, 0, w, h, 'url(#glow)');
/* PourCount as it looks on a phone, w wide */
const screen = (w, h, big = 0) => { const k = w / 190, p = 14 * k; return `${R(0, 0, w, h, '#F3F5EC')}${R(0, 0, w, 40 * k, INK)}<path transform="translate(${p} ${11 * k}) scale(${.18 * k})" fill="${LIME}" d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/>${T(p + 25 * k, 25.5 * k, 14 * k, 'PourCount', '#fff')}
  ${[['Length', '30 ft'], ['Width', '20 ft'], ['Thickness', '4 in.']].map(([a, b], i) => { const y = (52 + i * 33) * k; return T(p, y + 17 * k, 11.5 * k, a, '#4A5F57', 600) + R(w - p - 76 * k, y, 76 * k, 25 * k, '#fff', 5 * k, `stroke="#B9C7BC" stroke-width="${1.2 * k}"`) + T(w - p - 66 * k, y + 17.5 * k, 12.5 * k, b, '#182523') }).join('')}
  ${R(p, 158 * k, w - 2 * p, 78 * k, '#DDF0B6', 7 * k)}${R(p, 158 * k, 5 * k, 78 * k, '#2F8F5B', 2 * k)}${T(p + 15 * k, 185 * k, 20 * k, 'Order 8 yd³', INK)}${T(p + 15 * k, 205 * k, 10.6 * k, '7.41 yd³ from the', '#35574C', 600)}${T(p + 15 * k, 220 * k, 10.6 * k, 'plan plus 8% extra', '#35574C', 600)}
  ${big ? '' : `${R(p, 250 * k, 92 * k, 26 * k, INK, 6 * k)}${T(p + 11 * k, 267.5 * k, 11.5 * k, 'Copy a link', '#fff')}${times(2, i => R(p, (292 + i * 14) * k, [148, 104][i] * k, 5.5 * k, '#CDD6CB', 2.7 * k))}`}` };
const phone = (w, h) => `${shade(box(-9, -9, w + 18, h + 18, 24), 9, 12, .42)}${P(box(-9, -9, w + 18, h + 18, 24), '#131C19')}${P(box(-7, -7, w + 14, h + 14, 22), '#33413B')}${P(box(-5, -5, w + 10, h + 10, 20), '#0C1311')}${clip(box(0, 0, w, h, 16), screen(w, h) + P(`M${w * .62} 0H${w}V${h * .5}z`, '#fff', 'opacity=".10"'))}`;
const pencil = len => `${P(`M14 -6L2 -1.500Q0 0 2 1.500L14 6L40 9V-9z`, '#EBCB98')}${P('M14 -6L2 -1.500Q0 0 2 1.500L14 6Q11 0 14 -6z', LEAD)}${P(`M40 -9Q35 -6 40 -3Q34 0 40 3Q35 6 40 9H${len}V-9z`, '#3F7F78')}${R(38, -3, len - 38, 6, '#5B9C94')}${R(38, 3, len - 38, 6, '#27605A')}${R(len, -9.500, 20, 19, '#C9CFC6')}${R(len + 4, -9.500, 3, 19, '#8E9B95')}${R(len + 11, -9.500, 3, 19, '#8E9B95')}${R(len, 3, 20, 6.500, '#6F7C76', 0, 'opacity=".5"')}${P(`M${len + 20} -9.500h12q7 0 7 9.500t-7 9.500h-12z`, '#D88A6B')}`;

/* ---------- the pad: PourCount's worked example, by hand ---------- */
function sheet() {
  const PW = 590, PH = 560, g = 20, I = (x, y, z = 0) => [250 + (x * .86 - y * .8), 78 + (x * .24 + y * .36) - z];
  const grid = `${times(Math.floor(PW / g), i => L(`M${i * g} 52V${PH}`, '#BFD2A6', i % 5 ? .7 : 1.3, `opacity="${i % 5 ? .7 : .9}"`))}${times(Math.floor((PH - 52) / g) + 1, i => L(`M0 ${52 + i * g}H${PW}`, '#BFD2A6', i % 5 ? .7 : 1.3, `opacity="${i % 5 ? .7 : .9}"`))}`;
  const a = I(0, 0), b = I(300, 0), c = I(300, 150), d = I(0, 150), dn = ([x, y]) => [x, y + 24], seg = (p, q, w = 2.3, o) => line(...p, ...q, LEAD, w, o);
  const off = ([x, y], dx, dy) => [x + dx, y + dy], dim = (p, q) => seg(p, q, 1.4) + [p, q].map(([x, y]) => line(x - 5, y + 5, x + 5, y - 5, LEAD, 1.8)).join('');
  const face = pts => sketch(q => gen.polygon(pts, { ...q, stroke: 'none', fill: LEAD, fillStyle: 'hachure', hachureAngle: 62, hachureGap: 7.5, fillWeight: 1 }), LEAD, 1.1, { roughness: .8 });
  const slab = `${P(`M${[a, b, c, d].map(p => p.map(f).join(' ')).join('L')}z`, '#F8FAEC', 'opacity=".8"')}${face([d, c, dn(c), dn(d)])}${[[a, b], [b, c], [c, d], [d, a], [d, dn(d)], [c, dn(c)], [b, dn(b)], [dn(d), dn(c)], [dn(c), dn(b)]].map(s => seg(...s)).join('')}
    ${dim(off(a, 10, -17), off(b, 10, -17))}${dim(off(dn(b), 24, 14), off(dn(c), 24, 14))}${dim(off(d, -17, 0), off(dn(d), -17, 0))}`;
  const ans = '7.41 yd³', x0 = 42, s = 43, y2 = 410, ax = x0 + wide('200 ÷ 27 = ', s), aw = wide(ans, s);
  const pad = `${shade(box(0, 0, PW, PH, 4), 11, 14, .42)}${R(5, 7, PW, PH, '#D3DDB9', 4)}${R(3, 4, PW, PH, '#DFE7C8', 4)}${R(0, 0, PW, PH, '#EEF3DA', 4)}${clip(box(0, 0, PW, PH, 4), `${grid}${R(0, 0, PW, 20, '#27605A')}${R(0, 20, PW, 4, '#17443D')}${times(30, i => C(10 + i * 20, 10, 1.6, '#17443D'))}${L(`M0 76H${PW}`, '#8FAE7A', 2)}`)}
   ${write('Slab, 30 ft × 20 ft, 4 in. thick', 42, 62, 29)}<g transform="translate(-4 42)">${slab}${write('30 ft', I(150, 0)[0] + 2, I(150, 0)[1] - 30, 27)}${write('20 ft', I(300, 75)[0] + 34, I(300, 75)[1] + 66, 27)}${write('4 in.', d[0] - 92, d[1] + 21, 27)}</g>
   ${write('length × width × thickness', x0, 306, 27, '#5E6E68')}
   ${write('30 × 20 × 4/12 = 200 ft³', x0, 354, s)}${write('200 ÷ 27 = ' + ans, x0, y2, s)}${line(ax - 2, y2 + 13, ax + aw, y2 + 11, LEAD, 2.6)}${line(ax + 2, y2 + 20, ax + aw - 3, y2 + 18, LEAD, 2.6)}
   ${write('Add 8% for waste', x0, 464, 27, '#5E6E68')}${P(`M${x0 - 8} 480q120 -9 ${wide('7.41 × 1.08 = 8.00 yd³', s) + 14} -3l4 41q-170 9 ${-wide('7.41 × 1.08 = 8.00 yd³', s) - 12} 4z`, LIME, 'opacity=".62"')}${write('7.41 × 1.08 = 8.00 yd³', x0, 514, s)}`;
  const tape = `${shade(box(0, 0, 420, 32), 5, 7, .34)}${R(0, 0, 420, 32, '#F0CB62')}${R(0, 0, 420, 7, '#F9E39A')}${R(0, 26, 420, 6, '#C9A03E')}${times(41, i => L(`M${10 + i * 10} 32v${i % 10 === 0 ? -19 : i % 5 ? -7 : -12}`, '#3A2F14', 1.5))}${[1, 2, 3].map(n => T(13 + n * 100, 15, 14, n, '#3A2F14')).join('')}${P('M-4 -3H8V35H-4z', '#B4BFB9')}${L('M-4 -3V35', '#6F7C76', 2)}`;
  return { w: 900, h: 640, art: `${planks(900, 640, 7, WOOD, '#7C5735')}${at(662, 588, 1, -2.5, tape)}${at(34, 44, 1, -1.6, pad)}${at(664, 92, 1, 3, phone(190, 338))}${at(640, 500, 1, 14, shade(box(8, -9, 230, 18), 5, 8, .4) + pencil(210))}${glow(900, 640)}`, cuts: { sheet: [[0, 0, 900, 640], 900, 1800], 'sheet-s': [[10, 20, 646, 620], 720, 720] } };
}

/* ---------- a link opens with the numbers in it: from the job to the office ---------- */
function link() {
  const ply = `${R(0, 0, 320, 400, '#D9B27C')}${mottle(0, 0, 320, 400, 60, 5, [.15, .5], '#C49A62', .35)}${times(26, () => L(`M${f(rr(-20, 260))} ${f(rr(0, 400))}q60 ${f(rr(-10, 10))} ${f(rr(90, 200))} 0`, '#A97F4B', 1.2, 'opacity=".35"'))}`;
  const desk = `${R(0, 0, 600, 400, '#285A4F')}${mottle(0, 0, 600, 400, 160, 1, [.1, .5], '#2F665A', .7)}`;
  const tab = `${shade(box(-13, -13, 256, 322, 18), 9, 12, .42)}${P(box(-13, -13, 256, 322, 18), '#C9D0CA')}${P(box(-10, -10, 250, 316, 15), '#101816')}${clip(box(0, 0, 230, 296, 5), screen(230, 296, 1) + P('M150 0H230V150z', '#fff', 'opacity=".10"'))}`;
  const chain = `${L('M-4 5L-11 12A7.500 7.500 0 0 1 -22 1L-12 -9A7.500 7.500 0 0 1 -1 -9M4 -5L11 -12A7.500 7.500 0 0 1 22 -1L12 9A7.500 7.500 0 0 1 1 9', INK, 4.6)}`;
  return { w: 600, h: 400, art: `${desk}${P('M0 0H300L262 400H0z', SH, 'opacity=".35" transform="translate(9 4)" filter="url(#near)"')}${clip('M0 0H300L262 400H0z', ply)}${L('M300 0L262 400', '#F0D5A6', 3)}${[[18, 20], [18, 380], [272, 20]].map(([x, y]) => C(x, y, 4.500, '#8E9B95') + L(`M${x - 2.5} ${y}h5`, '#55635D', 1.4)).join('')}
   ${at(54, 62, .86, -3, phone(190, 338))}${at(338, 56, 1, 0, tab)}
   ${L('M150 280C216 284 232 220 262 206M300 200C316 196 320 190 330 184', INK, 9)}${L('M150 280C216 284 232 220 262 206M300 200C316 196 320 190 330 184', LIME, 5, 'stroke-dasharray="11 9"')}${C(284, 208, 34, SH, 'opacity=".32" filter="url(#near)"')}${C(281, 203, 32, INK)}${C(281, 203, 28.500, LIME)}${at(281, 203, .86, -8, chain)}${glow(600, 400)}`, cuts: { link: [[0, 0, 600, 400], 600, 1040] } };
}

/* ---------- a widget inside a producer's own page; the company is made up and has no name ---------- */
function site() {
  const NAVY = '#33506B', w = 452, h = 282;
  const page = `${R(0, 0, w, h, '#fff')}${R(0, 0, w, 24, '#E3E7E4')}${['#D88A6B', '#E5C062', '#8DB87A'].map((c, i) => C(14 + i * 13, 12, 4, c)).join('')}${R(64, 5, 300, 14, '#fff', 7)}${R(74, 10, 96, 4, '#B9C4BD', 2)}
   ${R(0, 24, w, 38, NAVY)}${P('M18 50V36l9 6v-6l9 6v-6l9 6v8z', '#fff')}${R(54, 40, 66, 7, '#fff', 3.5)}${times(4, i => R(248 + i * 48, 41, 34, 5, '#B9C8D6', 2.5))}
   ${clip(box(0, 62, w, h - 62), `${R(0, 62, w, 250, '#F4F5F1')}${R(20, 82, 152, 11, NAVY, 5)}${R(20, 100, 112, 11, NAVY, 5)}${times(4, i => R(20, 126 + i * 13, [166, 150, 170, 96][i], 5.5, '#BFC9CC', 2.7))}${R(20, 184, 78, 22, '#C4694A', 5)}${R(32, 192.500, 54, 5, '#fff', 2.5)}
     ${clip(box(20, 222, 172, 100, 5), `${R(20, 222, 172, 60, '#CFE0E0')}${P('M20 262L60 240L92 256L132 234L192 260V330H20z', '#8FAE9A')}${P('M84 258H122L192 330H20z', '#D3D7CD')}${L('M103 258L106 330', '#A5ADA3', 1.6)}`)}`)}
   ${shade(box(268, 74, 162, 230, 8), 4, 6, .24)}${clip(box(268, 74, 162, 230, 8), `<g transform="translate(268 74)">${screen(162, 230, 1)}</g>`)}${P(box(265, 71, 168, 236, 10), 'none', `stroke="${INK}" stroke-width="6.400"`)}${P(box(265, 71, 168, 236, 10), 'none', `stroke="${LIME}" stroke-width="3.400" stroke-dasharray="10 8"`)}`;
  const top = `${P(box(56, 24, 488, 316, 16), SH, 'opacity=".3" transform="translate(12 16)" filter="url(#soft)"')}${P(box(56, 24, 488, 316, 16), '#AEB9B2')}${P(box(58, 26, 484, 312, 14), '#111917')}${C(300, 34, 2, '#4A5751')}<g transform="translate(74 43)">${clip(box(0, 0, w, h, 3), page + P(`M330 0H${w}V${h * .8}z`, '#fff', 'opacity=".07"'))}</g>`;
  const base = `${P('M14 338H586L596 362Q596 370 584 370H16Q4 370 4 362z', SH, 'opacity=".4" transform="translate(4 10)" filter="url(#near)"')}${P('M22 336H578L594 360H6z', '#D7DED8')}${P('M6 360H594Q594 370 582 370H18Q6 370 6 360z', '#93A099')}${P('M252 360H348Q346 366 338 366H262Q254 366 252 360z', '#6F7C76')}${L('M22 336H578', '#8E9B95', 2)}`;
  const wall = `${R(0, 0, 600, 400, '#E9DDC3')}${mottle(0, 0, 600, 330, 200, 1, [.2], '#F4EBD6', .6)}${R(0, 318, 600, 82, '#B98B5A')}${times(12, () => L(`M${f(rr(-40, 480))} ${f(rr(326, 396))}q60 3 ${f(rr(110, 220))} 0`, '#8C6238', 1.3, 'opacity=".4"'))}${L('M0 318H600', '#7C5735', 2)}`;
  return { w: 600, h: 400, art: `${wall}${top}${base}${glow(600, 400)}`, cuts: { site: [[0, 0, 600, 400], 600, 1040] } };
}

/* ---------- the plan, the specification and a person who marks it up; the widget is off to one side ---------- */
function judge() {
  const plan = `${shade(box(0, 0, 450, 330), 9, 12, .36)}${R(0, 0, 450, 330, '#FBFAF1')}${times(22, i => L(`M${i * 20 + 14} 14V316`, '#DCE7E6', 1))}${times(15, i => L(`M14 ${i * 20 + 14}H436`, '#DCE7E6', 1))}${L('M14 14H436V316H14z', INK, 2.2)}
   ${R(52, 50, 268, 156, '#E4EAE2')}${L('M52 50H320V206H52z', INK, 3)}${L('M141 50V206M231 50V206M52 128H320', '#33635C', 1.8, 'stroke-dasharray="9 6"')}${L('M52 34H320M52 29V40M320 29V40M36 50V206M31 50H42M31 206H42', '#33635C', 1.8)}${[[52, 50], [320, 50], [52, 206], [320, 206], [141, 50], [231, 50]].map(([x, y]) => R(x - 6, y - 6, 12, 12, INK)).join('')}
   ${R(52, 236, 268, 18, '#D3D7CD')}${R(52, 254, 268, 13, '#C9B48C')}${L('M52 236H320M52 254H320M52 267H320', INK, 1.8)}${times(13, i => C(64 + i * 20, 246, 2, INK))}${R(340, 236, 96, 80, INK)}${R(350, 246, 54, 6, '#fff', 3)}${times(3, i => R(350, 262 + i * 14, [74, 60, 68][i], 4.500, '#8FB5A8', 2))}${times(6, i => R(344, 54 + i * 15, [80, 66, 76, 52, 78, 60][i], 4.500, '#C2CCC4', 2))}`;
  /* green pencil: a ring round one joint and a line out to a note */
  const mark = sketch(q => gen.ellipse(231, 128, 62, 54, q), '#2F8F5B', 3.6, { roughness: 1.3 }) + line(260, 114, 331, 160, '#2F8F5B', 3.2);
  const spec = `${shade(box(0, 0, 150, 196, 4), 8, 10, .36)}${R(4, 4, 150, 196, '#E8E6D8', 4)}${R(0, 0, 150, 196, '#1D5145', 4)}${R(0, 0, 16, 196, INK, 4)}${R(34, 34, 92, 60, '#F3F1E2', 3)}${R(46, 48, 66, 8, INK, 4)}${R(46, 64, 48, 6, '#8FA39A', 3)}${R(46, 77, 58, 6, '#8FA39A', 3)}${P('M118 -3h13v38l-6.500 -7l-6.500 7z', LIME)}`;
  const skin = ['#8A5A3C', '#6A4229', '#4A2C1B', '#C99B77', '#B98260'], green = `<g transform="scale(1)">${P('M14 -5L2 -1.500Q0 0 2 1.500L14 5L30 7V-7z', '#EBCB98')}${P('M10 -3.500L2 -1.500Q0 0 2 1.500L10 3.500z', '#2F8F5B')}${R(28, -7, 130, 14, '#2F8F5B')}${R(28, -7, 130, 4.500, '#63B784')}${R(28, 3, 130, 4, '#1F6B43')}${R(158, -7, 9, 14, INK, 2)}</g>`;
  return { w: 600, h: 400, art: `${R(0, 0, 600, 400, '#A9BBB3')}${mottle(0, 0, 600, 400, 170, 1, [.1, .5], '#B9C8C0', .8)}${at(462, 24, 1, 5, spec)}${at(28, 40, 1, -3, plan + mark + write('Ask the', 336, 172, 21, '#2F8F5B', 2.2) + write('engineer', 336, 195, 21, '#2F8F5B', 2.2))}${at(20, 262, .5, -9, phone(190, 300))}${at(456, 238, .82, 0, writingHand(skin, ['#E8E4D4', '#C9C5B2', '#F7F4E8'], green))}${glow(600, 400)}`, cuts: { judge: [[0, 0, 600, 400], 600, 1040] } };
}

const font = fs.readFileSync('node_modules/@fontsource-variable/noto-sans/files/noto-sans-latin-wght-normal.woff2').toString('base64');
const DEFS = `<style>@font-face{font-family:OB;src:url(data:font/woff2;base64,${font});font-weight:100 900}</style><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="near" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter><radialGradient id="glow" cx=".12" cy="0" r="1.2"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".34"/><stop offset=".55" stop-color="#FFE9B0" stop-opacity="0"/><stop offset="1" stop-color="#12302A" stop-opacity=".24"/></radialGradient>`;
const only = process.argv.slice(2), browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ deviceScaleFactor: 3 }), { shoot, save } = saver(page, 'check-art', DEFS);
for (const [n, draw] of Object.entries({ sheet, link, site, judge })) { const { art, cuts } = draw(); if (only.length && !only.includes(n)) continue; await shoot(art, [0, 0, 10, 10]); await page.evaluate(() => document.fonts.ready);
  for (const [name, [view, ...sizes]] of Object.entries(cuts)) { const png = await shoot(art, view); for (const w of new Set(sizes)) await save(`${name}-${w}`, png, w, view[3] / view[2], .88) } }
await browser.close();
