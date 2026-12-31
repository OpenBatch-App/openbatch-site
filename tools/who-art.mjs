/* Draws the six pictures under "What is OpenBatch?" on the home page into who-art/, whole and in layers. yard/who.js moves the layers,
   and repeats the lane, the drum and the places given here to at(), so change both files together.
   Each one looks straight down at the work of one group, and the same lime sample tag turns up in all six: one new material, passed
   from hand to hand. The drawing libraries and their licenses are listed in tools/art-kit.mjs; the logo is from scene-kit/kit.js.
   Illustration only: no names, numbers, products or results, and one place in the researchers' tray stays empty on purpose.
     npm install --no-save d3-delaunay@6.0.6 simplex-noise@4.0.3 fast-2d-poisson-disk-sampling@1.0.3 d3-contour@4.0.3
     node tools/who-art.mjs [name ...] */
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { f, mix, rnd, rr, pick, times, P, L, R, G, DOWN, ACROSS, scatter, mottle, stones, saver } from './art-kit.mjs';

const W = 600, H = 400, ALL = [0, 0, W, H], INK = '#123B32', LIME = '#BDEB73', SH = '#1C2A24';
const C = (x, y, r, c, o = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${o}/>`, ring = (x, y, r, c, w, o = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
const at = (x, y, s, r, a) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${a}</g>`;
const shade = (d, x = 7, y = 9, o = .28) => P(d, SH, `opacity="${o}" transform="translate(${x} ${y})"`);
const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;
const DEFS = `<defs>${G('wood', DOWN, [0, '#E3B87C'], [.55, '#CB9A5B'], [1, '#A87440'])}${G('woodx', ACROSS, [0, '#E3B87C'], [.55, '#CB9A5B'], [1, '#A87440'])}${G('steel', 'x1="0" y1="0" x2="1" y2=".5"', [0, '#E6EBE6'], [.35, '#B4BFB9'], [.6, '#D8DFD9'], [1, '#8E9B95'])}${G('bench', 'x1="0" y1="0" x2="1" y2="1"', [0, '#D3DCD5'], [.5, '#BAC7C0'], [1, '#9FAFA7'])}
${G('drum', DOWN, [0, '#FDFCF4'], [.45, '#E3E3D6'], [1, '#A9AFA3'])}${G('broomed', DOWN, [0, '#D9DDD3'], [1, '#CDD2C8'])}<radialGradient id="glow" cx=".15" cy=".02" r="1.15"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".42"/><stop offset=".55" stop-color="#FFE9B0" stop-opacity="0"/><stop offset="1" stop-color="#12302A" stop-opacity=".26"/></radialGradient></defs>`;
const GLOW = R(0, 0, W, H, 'url(#glow)');

/* ---------- the tag that ties the six together ---------- */
const tag = (x, y, s, r, cord = '') => `${cord ? L(cord, '#8A5A2E', 2.6) : ''}${at(x, y, s, r, `${shade('M-15 -30L0 -42L15 -30V26H-15z', 4, 5, .3)}${P('M-15 -30L0 -42L15 -30V26H-15z', LIME)}${P('M8 -36L15 -30V26H8z', '#9FCF5B')}${C(0, -30, 3.6, INK)}${P('M0 -15L12 1L0 17L-12 1z', INK)}`)}`;

/* ---------- hands, all seen from above ---------- */
const LEATHER = ['#DDB873', '#B58E4B', '#8E6C36'], NITRILE = ['#5FA3A8', '#3F7F86', '#2B626A'], SKINS = { deep: ['#8A5A3C', '#6A4229', '#A9744F', '#C99B77'], mid: ['#C08B65', '#A06C49', '#D6A680', '#EBC7A6'] };
/* a hand closed over a handle that lies across it; the arm leaves at the bottom */
const fist = (c, cuff, arm) => {
  const fin = (x, w, top, len) => { const d = `M${x} ${top + w * .5}Q${x} ${top} ${x + w / 2} ${top}T${x + w} ${top + w * .5}V${top + len}H${x}z`; return P(d, c[0]) + P(`M${x + w * .68} ${top + 3}Q${x + w} ${top + 3} ${x + w} ${top + w * .5}V${top + len + 12}Q${x + w * .8} ${top + len * .7} ${x + w * .68} ${top + 3}z`, c[1]) + L(`M${x + 6} ${top + len * .47}q${w / 2 - 6} 6 ${w - 12} 0`, c[2], 1.8, 'opacity=".7"') + L(`M${x} ${top + len - 8}V${top + w * .5}Q${x} ${top} ${x + w / 2} ${top}T${x + w} ${top + w * .5}V${top + len - 8}`, c[2], 1.8, 'opacity=".6"') };
  return `${shade('M-74 20C-78 120 -70 200 -96 520H132C104 200 92 120 78 20z', 16, 14, .26)}${P('M-62 170C-66 260 -84 330 -104 560H136C108 330 88 260 82 170z', arm[0])}${P('M42 170C52 260 62 340 78 560H136C108 330 88 260 82 170z', arm[1])}
  ${P('M-82 10C-84 58 -74 104 -58 146Q12 160 78 146C84 104 84 60 82 10z', c[0])}${P('M82 34C82 74 68 118 50 153Q66 150 78 146C84 108 84 70 82 34z', c[1])}${L('M-34 58Q-30 92 -20 118M4 60Q6 92 10 120M42 56Q40 90 36 116', c[1], 3, 'opacity=".8"')}
  ${P('M-62 140Q10 156 82 140L90 192Q12 210 -72 192z', cuff[0])}${P('M46 151Q68 148 82 140L90 192Q70 200 50 202z', cuff[1])}
  ${fin(-82, 40, -42, 82)}${fin(-42, 42, -50, 90)}${fin(0, 42, -48, 88)}${fin(42, 40, -38, 78)}${P('M-80 78C-104 74 -122 50 -128 26Q-130 8 -114 8Q-102 8 -96 22C-90 38 -76 44 -66 50z', c[0])}${P('M-80 78C-104 74 -122 50 -128 26C-114 46 -92 60 -68 64z', c[1])}`;
};
/* a hand writing; the tip of the pen is at 0 0 and the arm leaves to the right */
const writing = (c, sleeve, pen) => `<g transform="translate(-8 -66.500)">${P('M62 70C110 40 170 40 330 80L640 120V330C200 200 130 190 84 156z', SH, 'opacity=".24" transform="translate(8 16)"')}
 ${P('M168 38C240 30 330 40 700 110V330C320 214 240 186 160 160z', sleeve[0])}${P('M160 160C240 186 320 214 700 330V262C320 172 240 150 164 124z', sleeve[1])}${P('M160 36L184 34L176 166L152 158z', sleeve[2])}
 <g transform="rotate(-38 28 66)">${R(26, 57, 124, 19, pen[0], 4)}${R(26, 69, 124, 7, pen[1], 3)}${P('M28 58L14 62V71L28 75z', INK)}${P('M14 62.500L7 65V69L14 70.500z', pen[0])}${R(120, 57, 30, 19, INK, 4)}</g>
 ${P('M156 48C130 40 104 44 92 56C78 70 84 84 74 100C70 112 82 118 92 110L104 98C108 120 122 142 154 150z', c[0])}${P('M154 150C122 142 108 120 104 98C120 118 140 124 156 124z', c[1])}
 ${P('M156 50C128 32 92 26 66 46Q54 56 62 64Q70 70 82 62C94 56 104 62 112 72z', c[2])}${P('M66 46Q54 56 62 64Q66 66 70 60Q66 54 74 47z', c[3])}${L('M82 62C94 56 104 62 112 72M92 110Q98 104 104 98', c[1], 2.2)}${P('M112 116C96 122 82 126 76 138Q74 150 88 148C108 146 126 148 142 146z', c[1])}</g>`;
/* a right hand from above, resting its fingertips on something round; the middle of the thing is at 0 0 with radius 52.
   Drawn with the arm leaving to the right, then turned toward the lower right. Each finger is a curve that narrows to its tip */
const holding = (c, cuff, arm) => {
  const finger = (pts, w0, w1, joints) => {
    const [a, m, b] = pts, at2 = t => [0, 1].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * m[k] + t * t * b[k]), n = 14, up = [], dn = [];
    const edge = (t, s) => { const p = at2(t), q = at2(Math.min(1, t + .01)), o = at2(Math.max(0, t - .01)), l = Math.hypot(q[0] - o[0], q[1] - o[1]), w = mix(w0, w1, t) / 2 * (1 + .05 * joints.reduce((v, j) => v + Math.exp(-(((t - j) / .07) ** 2)), 0)); return [p[0] - (q[1] - o[1]) / l * w * s, p[1] + (q[0] - o[0]) / l * w * s] };
    for (let i = 0; i <= n; i++) { up.push(edge(i / n, 1)); dn.push(edge(i / n, -1)) }
    const xy = p => p.map(f).join(' '), r = f(w1 / 2), line = l => l.map(xy).join('L'), d = `M${line(up)}A${r} ${r} 0 0 0 ${xy(dn[n])}L${line([...dn].reverse().slice(1))}`;
    const mid = i => [mix(up[i][0], dn[i][0], .34), mix(up[i][1], dn[i][1], .34)];
    return `${P(d + 'z', c[0])}${P(`M${line(up)}L${line(up.map((_, i) => mid(i)).reverse())}z`, c[1], 'opacity=".55"')}${L(d, c[2], 1.7, 'opacity=".75"')}
     ${L(`M${line(dn.slice(3, n).map((p, i) => [mix(p[0], up[i + 3][0], .26), mix(p[1], up[i + 3][1], .26)]))}`, '#fff', 2.2, 'opacity=".24"')}${joints.map(j => { const u = edge(j, .5), v = edge(j, -.42), p = at2(j + .05); return L(`M${xy(u)}Q${xy(p)} ${xy(v)}`, c[2], 1.6, 'opacity=".5"') }).join('')}`;
  };
  const back = 'M122 -44C112 -40 108 -30 108 -20C104 -8 103 6 106 18C106 32 110 42 118 42C128 50 134 58 146 64C164 70 184 58 198 44C206 37 214 33 224 32V-30C206 -31 192 -36 176 -42C158 -49 138 -50 122 -44z';
  const thumb = finger([[166, 44], [130, 76], [84, 62]], 34, 24, [.66]);
  const four = finger([[134, -30], [96, -45], [64, -41]], 25, 18.5, [.62]) + finger([[128, -12], [78, -25], [36, -20]], 27, 20.5, [.56]) + finger([[130, 28], [82, 36], [38, 28]], 28, 21.5, [.56]) + finger([[128, 8], [72, 5], [26, 4]], 28, 21.5, [.56]);
  return `<g transform="rotate(17) scale(.88)">${shade('M36 -34Q120 -62 224 -34L460 -50V60L224 36Q190 76 140 74Q104 78 84 66Q30 30 36 -34z', 13, 6, .26)}
   ${P('M236 -44L470 -60V66L236 46z', arm[0])}${P('M236 14L470 20V66L236 46z', arm[1])}${P('M236 -46Q246 0 236 48L250 49Q260 0 250 -47z', arm[1], 'opacity=".7"')}
   ${thumb}${four}${P(back, c[0])}${P('M140 60C162 58 180 40 196 26C206 17 214 14 224 14V32C214 33 206 37 198 44C184 58 164 70 146 64z', c[1], 'opacity=".7"')}
   ${L('M122 -44C138 -50 158 -49 176 -42C192 -36 206 -31 224 -30M224 32C214 33 206 37 198 44C190 52 180 59 170 63M118 42C124 47 129 53 135 58', c[2], 1.7, 'opacity=".75"')}${L('M122 -34Q146 -30 172 -20M118 -13Q146 -11 174 -7M118 9Q146 9 174 6', c[1], 2.4, 'opacity=".6"')}
   ${[[124, -32], [117, -12], [115, 9], [119, 30]].map(([x, y]) => L(`M${x + 2} ${y + 6}q6 4 13 1`, c[1], 1.8, 'opacity=".7"')).join('')}
   ${P('M218 -36Q226 0 218 38L240 41Q249 0 240 -39z', cuff[0])}${P('M223 14Q222 28 218 38L240 41Q244 28 245 14z', cuff[1])}${L('M240 -39Q249 0 240 41', c[2], 3)}${L('M225 -36Q232 0 225 38', c[2], 1.4, 'opacity=".6"')}</g>`;
};

/* ---------- 1. Material makers: a scoop of something new goes on the balance ---------- */
function makers() {
  const powder = ['#C9D5A6', '#E6EDC9', '#A6B682'];
  const sack = at(142, 176, 1.24, -7, `${shade('M-104 -92Q0 -104 106 -90Q116 0 108 84Q0 94 -106 86Q-114 0 -104 -92z', 10, 12, .3)}${P('M-104 -92Q0 -104 106 -90Q116 0 108 84Q0 94 -106 86Q-114 0 -104 -92z', '#F6F1E0')}${P('M106 -90Q116 0 108 84Q80 88 74 86Q88 0 74 -94z', '#D6D0B8')}${P('M-80 -66Q0 -78 80 -66Q90 0 82 56Q0 66 -82 58Q-90 -4 -80 -66z', '#67786A')}${P('M-74 -50Q-20 -66 30 -56Q80 -48 78 6Q80 50 30 54Q-40 60 -74 48Q-86 0 -74 -50z', powder[0])}${P('M-60 -24Q-26 -56 22 -42Q50 -30 34 -8Q0 -20 -30 8Q-62 16 -60 -24z', powder[1])}${P('M-60 40Q0 20 70 34Q50 54 0 55Q-50 56 -60 40z', powder[2], 'opacity=".6"')}${times(46, () => C(rr(-66, 68), rr(-44, 46), rr(.8, 1.8), pick(powder), 'opacity=".9"'))}${L('M-104 -92L-80 -66M106 -90L80 -66M108 84L82 56M-106 86L-82 58', '#C4BDA3', 2)}${L('M-92 -78Q0 -90 94 -77', '#C4BDA3', 1.4, 'stroke-dasharray="5 4"')}`);
  const PX = 432, PY = 142, jar = (x, y, r, c, lid) => shade(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, 7, 9) + C(x, y, r, c) + C(x, y, r * .74, lid) + ring(x, y, r * .74, '#fff', 1.6, 'opacity=".5"') + L(`M${x - r * .5} ${y - r * .15}Q${x - r * .4} ${y - r * .5} ${x} ${y - r * .54}`, '#fff', 3, 'opacity=".55"');
  const fibers = `${shade(box(272, 34, 62, 78, 6))}${P(box(272, 34, 62, 78, 6), '#F4F2E6')}${P(box(278, 40, 50, 66, 4), '#33594F')}${times(46, () => { const x = rr(284, 322), y = rr(48, 98), a = rr(-.6, .6) + (rnd() < .3 ? 1.2 : 0), l = rr(9, 15); return L(`M${f(x - l * Math.cos(a) / 2)} ${f(y - l * Math.sin(a) / 2)}L${f(x + l * Math.cos(a) / 2)} ${f(y + l * Math.sin(a) / 2)}`, pick(['#F6F3E6', '#DDE3D9', '#C3CFC8']), 2) })}`;
  const base = `${R(0, 0, W, H, 'url(#bench)')}${times(70, () => L(`M${f(rr(-60, 560))} ${f(rr(0, H))}h${f(rr(40, 190))}`, pick(['#fff', '#8FA097']), .8, 'opacity=".22"'))}${sack}${fibers}${jar(556, 56, 30, '#8A5A2E', '#C98A3F')}${jar(556, 336, 24, '#33594F', '#E8EEE6')}
  ${shade(box(PX - 96, PY - 92, 192, 216, 20), 9, 12, .3)}${P(box(PX - 96, PY - 92, 192, 216, 20), INK)}${P(box(PX - 91, PY - 87, 182, 206, 16), '#1D5145')}${R(PX - 44, PY + 92, 88, 18, '#DDEBC4', 5)}${times(4, i => R(PX - 34 + i * 18, PY + 98, 12, 6, '#5F7F55', 2))}${C(PX + 66, PY + 101, 7, LIME)}${C(PX - 66, PY + 101, 7, '#0C2A23')}
  ${C(PX + 5, PY + 7, 80, SH, 'opacity=".35"')}${C(PX, PY, 80, 'url(#steel)')}${ring(PX, PY, 79, '#F8FAF6', 2.4)}${ring(PX, PY, 68, '#8E9B95', 1.6, 'opacity=".6"')}${tag(236, 344, 1.25, -12, 'M250 270Q236 280 229 300')}`;
  const heap = `<g>${P('M-50 6Q-46 -30 -14 -36Q30 -44 46 -10Q56 22 22 36Q-30 46 -50 6z', '#7D8C64', 'opacity=".45" transform="translate(5 7)"')}${P('M-50 6Q-46 -30 -14 -36Q30 -44 46 -10Q56 22 22 36Q-30 46 -50 6z', powder[0])}${P('M-36 -2Q-30 -28 -4 -28Q22 -30 26 -14Q4 -18 -10 2Q-28 18 -36 -2z', powder[1])}${times(34, () => { const a = rr(0, 6.28), q = rr(6, 60); return C(q * Math.cos(a), q * .8 * Math.sin(a), rr(.9, 2.2), pick(powder)) })}</g>`;
  /* the scoop lies across the hand: its bowl to the left at -190, its handle under the fingers */
  const full = `${P('M-262 -30Q-196 -56 -150 -34Q-140 0 -152 32Q-200 50 -258 28Q-272 0 -262 -30z', powder[0])}${P('M-250 -16Q-210 -40 -170 -28Q-190 -10 -214 -2Q-246 12 -250 -16z', powder[1])}`;
  const scoop = `<g>${shade('M-272 -48Q-190 -60 -138 -40Q-122 0 -138 40Q-190 60 -272 48Q-286 0 -272 -48z', 12, 14, .24)}${P('M-272 -48Q-190 -62 -138 -42Q-122 0 -138 42Q-190 62 -272 48Q-286 0 -272 -48z', 'url(#steel)')}${P('M-264 -38Q-190 -50 -146 -34Q-134 0 -146 34Q-190 50 -264 38Q-276 0 -264 -38z', '#83918B')}@F${L('M-272 -48Q-190 -62 -138 -42Q-122 0 -138 42', '#F8FAF6', 2.6)}${R(-134, -9, 60, 18, '#8E9B95', 6)}${R(-92, -15, 200, 30, 'url(#wood)', 15)}${L('M-80 -9H90', '#F3D6A4', 3, 'opacity=".8"')}${fist(NITRILE, [NITRILE[1], NITRILE[2]], ['#F4F3EA', '#CFD3C6'])}</g>`;
  const place = a => at(486, 278, .62, 14, a);
  return { still: base + at(PX, PY, 1, 0, heap) + place(scoop.replace('@F', '')) + GLOW, layers: { base: [base, ALL, 1040], heap: [heap, [-70, -60, 140, 120], 240], scoop: [scoop.replace('@F', ''), [-300, -80, 460, 640], 520], full: [full, [-280, -60, 150, 110], 170] } };
}

/* ---------- 2. Owners and road builders: the lane is marked on the site plan ---------- */
const LANE = 'M78 298C150 306 176 262 214 222S300 168 362 184';
function owners() {
  const planks = times(6, i => R(0, i * 70 - 12, W, 69, ['#B98B5A', '#AF8152', '#C09363'][i % 3]) + L(`M0 ${i * 70 - 12}H${W}`, '#7C5735', 2) + times(4, () => L(`M${f(rr(-40, 500))} ${f(i * 70 + rr(4, 46))}q${f(rr(40, 90))} ${f(rr(-7, 7))} ${f(rr(110, 240))} 0`, '#8C6238', 1.4, 'opacity=".5"')));
  const roof = (x, y, w, h, r, c) => at(x, y, 1, r, shade(box(0, 0, w, h), 6, 8, .22) + R(0, 0, w, h / 2, c[0]) + R(0, h / 2, w, h / 2, c[1]) + L(`M0 ${h / 2}H${w}`, '#fff', 1.6, 'opacity=".6"'));
  const tree = (x, y, r) => C(x + r * .3, y + r * .4, r, '#3A4A2C', 'opacity=".22"') + C(x, y, r, '#6F9A6A') + C(x - r * .2, y - r * .22, r * .62, '#93B983') + C(x - r * .3, y - r * .34, r * .26, '#B7D3A2');
  const paper = `${shade(box(-10, -6, 500, 344), 9, 12, .32)}${R(-10, -6, 500, 344, '#FBFAF1')}<g clip-path="url(#site)">${R(6, 10, 468, 312, '#E6EDD6')}${mottle(6, 10, 470, 312, 120, 1, [.05, .5], '#D3E0BC', .7)}
   ${L('M-20 300C40 316 60 300 92 296V340M78 -20C70 80 96 190 78 298S60 330 62 350', '#CDD2CA', 34)}${L('M78 -20C70 80 96 190 78 298S60 330 62 350', '#fff', 2.4, 'stroke-dasharray="10 9"')}
   ${L(LANE, '#A9B79A', 34, 'stroke-dasharray="7 7" opacity=".55"')}${L(LANE, '#E6EDD6', 30)}
   ${roof(330, 206, 96, 62, 8, ['#D88A5B', '#B9693F'])}${roof(246, 262, 58, 40, -6, ['#7FA6A0', '#5B857E'])}${roof(140, 50, 84, 52, -4, ['#E2C48E', '#C6A264'])}${roof(258, 44, 62, 44, 6, ['#7FA6A0', '#5B857E'])}${roof(388, 60, 58, 76, 3, ['#D9DCD2', '#B9BFB4'])}
   ${[[122, 150, 13], [146, 172, 17], [118, 190, 11], [348, 128, 12], [330, 112, 16], [222, 128, 15], [246, 118, 10], [198, 306, 14], [220, 292, 10], [444, 176, 14], [452, 206, 10], [30, 60, 16], [26, 96, 11], [34, 200, 14], [28, 230, 10], [446, 298, 14], [240, 20, 10], [356, 30, 11]].map(a => tree(...a)).join('')}</g>${L('M6 10H474V322H6z', INK, 2)}
   ${R(330, 282, 150, 46, '#FBFAF1')}${L('M330 322V282H474', INK, 2)}${R(332, 284, 32, 36, INK)}@LOGO${R(374, 292, 80, 7, INK, 3)}${R(374, 305, 58, 5, '#8FA39A', 2.5)}`;
  const ruler = at(410, 14, 1, 9, `${shade(box(0, 0, 230, 34, 3), 5, 7)}${R(0, 0, 230, 34, '#EBC374', 3)}${R(0, 26, 230, 8, '#C99A4C', 3)}${times(22, i => L(`M${8 + i * 10} 1v${i % 5 ? 7 : 13}`, '#6B4B26', 1.5))}`);
  const mug = `${C(566, 122, 35, SH, 'opacity=".3" transform="translate(7 9)"')}${L('M566 88q-2 -22 -20 -20', '#1D4940', 11)}${C(566, 120, 35, '#2F665C')}${C(566, 120, 28, '#1D4940')}${C(566, 121, 26, '#5A3822')}${P('M546 112Q552 98 570 98Q556 104 552 120z', '#8A5F42')}`;
  const clip = `<clipPath id="site"><path d="M6 10H474V322H6z"/></clipPath>`, TILT = [40, 44, 1, -4];
  const base = `${clip}${planks}${ruler}${mug}${at(...TILT, paper)}${tag(50, 92, 1.1, 12, 'M58 34Q64 48 57 60')}${at(62, 32, 1, -4, shade(box(-14, -12, 28, 26, 4), 3, 4) + R(-14, -12, 28, 26, 'url(#steel)', 4) + L('M-10 -8H10', '#fff', 2, 'opacity=".7"'))}`;
  const lane = L(LANE, '#6F9A3A', 24) + L(LANE, LIME, 20) + L(LANE, '#fff', 2, 'stroke-dasharray="9 8"');
  const hand = writing(SKINS.deep, ['#C96B3C', '#A04F28', '#DE8A5C'], [LIME, '#8FBF4B']);
  return { still: base + at(...TILT, lane) + at(402, 203, .92, 6, hand) + GLOW, layers: { base: [base, ALL, 1040], hand: [hand, [-10, -80, 440, 360], 680] } };
}

/* ---------- 3. Ready-mix producers: their own truck, with a pallet of the new material beside the silos ---------- */
const STRIPES = '<path d="M-58 -60L-26 60M-14 -60L18 60M30 -60L62 60M74 -60L106 60M118 -60L150 60M162 -60L194 60M206 -60L238 60" stroke="#C96B3C" stroke-width="13" fill="none"/>';
const DRUM = 'M16 -20Q18 -30 34 -33L92 -42Q120 -46 146 -40L180 -30Q190 -24 190 0Q190 24 180 30L146 40Q120 46 92 42L34 33Q18 30 16 20z';
function producers() {
  const silo = (x, y, r, top) => `${P(`M${x - r * .7} ${y + r * .7}L${x + r * .7} ${y - r * .7}l74 90l${-r * 1.4} ${r * 1.4}z`, SH, 'opacity=".2"')}${C(x, y, r, '#8E9B95')}${C(x, y, r - 4, top)}${P(`M${x} ${y}L${x + (r - 4) * .7} ${y - (r - 4) * .7}A${r - 4} ${r - 4} 0 0 1 ${x - (r - 4) * .7} ${y + (r - 4) * .7}z`, SH, 'opacity=".13"')}${times(8, i => L(`M${x} ${y}L${f(x + (r - 5) * Math.cos(i * .785))} ${f(y + (r - 5) * Math.sin(i * .785))}`, '#8E9B95', 1.4, 'opacity=".7"'))}${ring(x, y, r - 2, '#F8FAF6', 2)}${C(x, y, 11, '#59645F')}${C(x - 2, y - 2, 6, '#B4BFB9')}`;
  const pile = (x, y, r, c) => `${C(x + 8, y + 10, r, SH, 'opacity=".2"')}${C(x, y, r, c[1])}${P(`M${x} ${y}L${x - r} ${y}A${r} ${r} 0 0 1 ${x + r * .3} ${y - r * .95}z`, c[0])}${P(`M${x} ${y}L${x + r} ${y}A${r} ${r} 0 0 1 ${x - r * .3} ${y + r * .95}z`, c[2])}${times(60, () => { const a = rr(0, 6.28), q = r * Math.sqrt(rnd()) * 1.12; return C(x + q * Math.cos(a), y + q * Math.sin(a), rr(1, 2.6), pick(c)) })}`;
  const wall = (x, y, w, h) => shade(box(x, y, w, h), 6, 8, .25) + R(x, y, w, h, '#D9DCD2') + R(x, y + h - 3, w, 3, '#A5ADA4');
  const small = (x, y) => at(x, y, 1, 0, `${P('M-25 -19Q0 -23 25 -19Q28 0 25 19Q0 23 -25 19Q-28 0 -25 -19z', '#F6F1E0')}${P('M12 -21Q26 -20 25 -19Q28 0 25 19L10 21z', '#D6D0B8')}${P('M0 -12L9 0L0 12L-9 0z', '#5F8F2F')}${L('M-22 -14Q-24 0 -22 14', '#C4BDA3', 1.6)}`);
  const pallet = `${shade(box(48, 292, 126, 92), 8, 10)}${times(5, i => R(48, 292 + i * 19.5, 126, 14, 'url(#wood)'))}${small(81, 316)}${small(139, 317)}${small(82, 359)}${small(140, 360)}`;
  const base = `${R(0, 0, W, H, '#C9BC97')}${mottle(0, 0, W, H, 100, 1, [.1, .55], '#B5A67C', .45)}${times(220, () => C(rr(0, W), rr(0, H), rr(.8, 2.6), pick(['#8F8566', '#E2D8B8', '#A9A186'])))}
   ${R(-10, 146, 620, 124, '#B9C0B5')}${mottle(0, 146, 600, 124, 90, 2, [.2], '#A9B1A6', .5)}${times(6, i => L(`M${60 + i * 104} 146V270`, '#98A197', 2))}${L('M0 146H600', '#EDF0E8', 2)}${L('M0 270H600', '#8D968B', 3)}
   ${silo(96, 64, 50, '#E8EBE2')}${silo(212, 64, 50, '#E8EBE2')}${silo(328, 64, 50, '#D5E3DC')}${wall(404, -10, 10, 122)}${wall(498, -10, 10, 122)}${wall(404, -6, 210, 10)}${pile(456, 58, 35, ['#E3CE9C', '#CDB37A', '#AF945C'])}${pile(556, 58, 37, ['#C3C9C2', '#A3ACA5', '#7E8983'])}
   ${pallet}${tag(214, 350, 1.15, 12, 'M172 330Q190 312 205 314')}${pile(470, 350, 30, ['#B9BFB4', '#98A197', '#747E77'])}${pile(552, 334, 40, ['#E3CE9C', '#CDB37A', '#AF945C'])}`;
  /* 0 0 is the back of the truck, on its middle line; it faces right */
  const wheel = (x, y) => R(x, y, 40, 13, '#232C2A', 4) + R(x + 3, y + 3, 34, 3, '#48534F', 1.5);
  const truck = d => `<g>${shade('M-34 -14H10V-46H196L214 -52H300Q318 -52 318 -30V30Q318 52 300 52H214L196 46H10V14H-34z', 10, 16, .34)}${[[26, -56], [72, -56], [118, -56], [250, -58], [26, 43], [72, 43], [118, 43], [250, 45]].map(a => wheel(...a)).join('')}${R(0, -40, 230, 80, '#33473F', 6)}${R(6, -34, 200, 68, '#22322E', 4)}
   ${P('M-40 -9L4 -16V16L-40 9z', 'url(#steel)')}${L('M-40 -9L4 -16M-40 9L4 16', '#6A7772', 2)}${d}${P('M-8 -23H20V23H-8z', '#59645F')}${P('M-3 -18H15V18H-3z', '#2B3733')}${L('M-8 -23H20', '#B4BFB9', 2)}
   ${R(196, -45, 20, 90, '#8E9B95', 4)}${R(198, -40, 7, 80, '#D8DFD9', 3)}${P('M216 -50H290Q318 -48 318 -24V24Q318 48 290 50H216Q212 0 216 -50z', '#2F665C')}${P('M216 26Q262 34 317 22V24Q318 48 290 50H216z', '#1D4940')}${P('M258 -44Q282 -42 284 -36V36Q282 42 258 44Q270 0 258 -44z', '#CFE4E2')}${P('M264 -40Q280 -38 282 -34V-6L270 -8Q270 -28 264 -40z', '#fff', 'opacity=".7"')}${P('M222 -44H250Q260 0 250 44H222z', '#4E8779')}${P('M222 -44H250Q253 -30 254.500 -16H222z', '#76A79A')}${R(228, -12, 18, 24, '#2F665C', 3)}${R(262, -66, 8, 17, '#22322E', 3)}${R(262, 49, 8, 17, '#22322E', 3)}${R(312, -36, 7, 15, '#FFF3C8', 3)}${R(312, 21, 7, 15, '#FFF3C8', 3)}</g>`;
  const drum = `<clipPath id="inDrum"><path d="${DRUM}"/></clipPath>${P(DRUM, 'url(#drum)')}<g clip-path="url(#inDrum)">${STRIPES}${R(0, 8, 200, 50, SH, 0, 'opacity=".2"')}${R(0, -34, 200, 10, '#fff', 5, 'opacity=".5"')}</g>${L(DRUM, '#6A7772', 1.6)}`;
  return { still: base + at(150, 208, 1.18, 0, truck(drum)) + GLOW, layers: { base: [base, ALL, 1040], truck: [truck(P(DRUM, 'url(#drum)')), [-50, -80, 390, 170], 800] } };
}

/* ---------- 4. Engineers and specifiers: a magnifier goes down the record, line by line ---------- */
function engineers() {
  const tick = y => R(24, y, 26, 26, '#EEF3E6', 4) + L(`M30 ${y + 13}l6 7l11 -15`, '#2F8F5B', 4.4);
  const row = (y, m) => `${m ? tick(y) : R(24, y, 26, 26, '#E4EADB', 4)}${R(64, y + 3, [104, 88, 112][(y - 78) / 46], 8, '#4F6B61', 4)}${R(64, y + 17, [66, 100, 58][(y - 78) / 46], 6, '#C2CCC4', 3)}`;
  const sheet = m => `${R(0, 0, 330, 440, '#FBFAF3')}${R(0, 0, 330, 54, INK)}${R(24, 16, 120, 9, '#fff', 4)}${R(24, 32, 76, 7, '#8FB5A8', 3)}${[78, 124, 170].map(y => row(y, m)).join('')}
   ${L('M200 82V196H312', '#8FA39A', 2.4)}${L('M202 194C214 150 232 128 256 116S292 102 310 98', '#2F665C', 4.4)}${[[218, 152], [244, 122], [292, 103]].map(([x, y]) => C(x, y, 6.500, LIME) + ring(x, y, 6.500, INK, 2.4)).join('')}
   ${times(4, i => R(24, 232 + i * 20, [270, 246, 282, 190][i], 6, '#D3DAD2', 3))}`;
  const PL = [120, 38, 1.06, -5], desk = `${R(0, 0, W, H, '#285A4F')}${mottle(0, 0, W, H, 160, 1, [.1, .5], '#2F665A', .7)}
   ${at(330, -30, 1, 11, `${shade(box(0, 0, 330, 330), 8, 10, .3)}${R(0, 0, 330, 330, '#CFE0DE')}${times(16, i => L(`M0 ${i * 20}H330M${i * 20} 0V330`, '#B4CCCA', 1))}${R(60, 150, 210, 62, '#EEF3EE')}${L('M60 150H270V212H60zM60 190H270M80 200H250M60 150V130M270 150V130M60 138H270', '#33635C', 2.4)}${times(9, i => C(76 + i * 22, 200, 3.4, '#33635C'))}`)}`;
  /* a hard hat from above, its peak toward the page */
  const hat = at(46, 330, 1.06, -34, `${P('M-70 0C-70 -44 -36 -62 0 -62C38 -62 58 -48 84 -28Q98 0 84 28C58 48 38 62 0 62C-36 62 -70 44 -70 0z', SH, 'opacity=".34" transform="translate(4 14)"')}${P('M-70 0C-70 -44 -36 -62 0 -62C38 -62 58 -48 84 -28Q98 0 84 28C58 48 38 62 0 62C-36 62 -70 44 -70 0z', '#D9DCD2')}${L('M58 -44Q74 -36 84 -28Q98 0 84 28', '#fff', 2.4)}<ellipse cx="-4" rx="59" ry="53" fill="#FDFCF4"/>${P('M-60 14Q-10 40 54 12Q44 53 -4 53Q-48 53 -60 14z', '#DADDD2')}${P('M-60 -9Q0 -15 56 -9V9Q0 15 -60 9z', '#ECEEE5')}${L('M-60 -9Q0 -15 56 -9', '#fff', 3)}${L('M-60 9Q0 15 56 9', '#BFC4B8', 3)}${L('M-44 -28Q0 -36 40 -27M-44 28Q0 36 40 27', '#C9CDC1', 2.6)}`);
  const base = `${desk}${at(...PL, `${shade(box(0, 0, 330, 440), 9, 12, .36)}${sheet(0)}`)}${hat}${tag(478, 66, 1.12, 24)}`;
  const page = sheet(1), LX = 212, LY = 226, RR = 74;
  const rim = `${ring(6, 10, RR, SH, 15, 'opacity=".3"')}${at(0, 0, 1, 42, `${R(RR - 2, -10, 30, 20, 'url(#steel)', 4)}${R(RR + 24, -15, 150, 30, 'url(#wood)', 14)}${L(`M${RR + 36} -9H${RR + 150}`, '#F3D6A4', 3, 'opacity=".8"')}`)}${ring(0, 0, RR, '#8E9B95', 13)}${ring(0, 0, RR + 1, '#E6EBE6', 5)}${P('M-54 -14Q-46 -48 -12 -54Q-34 -38 -38 -6z', '#fff', 'opacity=".5"')}${at(130, 117, .56, 0, fist(SKINS.mid.concat(), ['#F4F3EA', '#CFD3C6'], ['#3E566E', '#2B3E52']).replace(/<path d="M-34 58[^>]*>/, ''))}`;
  const lens = `<clipPath id="lens"><circle cx="${LX}" cy="${LY}" r="${RR}"/></clipPath><g clip-path="url(#lens)">${R(0, 0, W, H, '#285A4F')}<g transform="translate(${LX} ${LY}) scale(1.55) translate(${-LX} ${-LY})">${at(...PL, page)}</g></g>`;
  return { still: base + at(...PL, [78, 124, 170].map(tick).join('')) + lens + at(LX, LY, 1, 0, rim) + GLOW, layers: { base: [base, ALL, 1040], page: [page, [0, 0, 330, 440], 660], rim: [rim, [-90, -90, 380, 400], 640] } };
}

/* ---------- 5. Contractors and finishers: a broom is pulled across the slab ---------- */
function finishers() {
  const S = 84, lines = (x, w) => times(Math.round(w / 3.1), i => { const X = x + i * 3.1 + rr(-.6, .6); return L(`M${f(X)} ${S}V${H + 10}`, i % 3 ? '#EEF0E8' : '#A2AAA1', f(rr(.9, 1.8)), `opacity="${f(rr(.3, .7))}"`) });
  const pass = (x, w) => `${R(x, S, w, H, 'url(#broomed)')}${lines(x, w)}${L(`M${x + w} ${S}V${H}`, '#8E978F', 1.6, 'opacity=".5"')}`;
  const smooth = `${R(0, S, W, H, '#AEB6AD')}${mottle(0, S, W, 330, 130, 1.3, [.1, .5], '#98A198', .4)}${mottle(0, S, W, 330, 90, 1.8, [.5], '#C6CCC2', .4)}`;
  const land = `${R(0, 0, W, S, '#8DA868')}${mottle(0, -20, W, 100, 70, 1.4, [0, .5], '#789457', .5)}${times(70, () => { const x = rr(0, W), y = rr(2, 40); return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(rr(.7, 1.2))})">${P('M-5 0Q-5 -8 -9 -12Q-3 -9 -2 -3Q-1 -12 1 -17Q3 -10 2 -3Q5 -9 9 -11Q5 -6 5 0z', pick(['#5F8A52', '#A9C07B', '#6B8F4F']))}</g>` })}${R(0, 44, W, 20, '#BBAA7E')}${times(110, () => C(rr(0, W), rr(45, 62), rr(1, 2.6), pick(['#8F8566', '#E2D8B8', '#A9A186'])))}`;
  const form = `${R(0, 58, W, 27, 'url(#wood)')}${times(9, i => L(`M${-30 + i * 74} ${f(rr(64, 80))}q${f(rr(24, 50))} ${f(rr(-3, 3))} ${f(rr(60, 120))} 0`, '#99713F', 1.2, 'opacity=".55"'))}${L(`M0 59H${W}`, '#F3D6A4', 2)}${L(`M0 ${S + 1}H${W}`, '#6B4B26', 2.6)}${R(0, S + 2, W, 7, SH, 0, 'opacity=".2"')}${[92, 330, 548].map(x => shade(box(x, 38, 22, 22, 2), 4, 5, .25) + R(x, 38, 22, 22, '#C99A5C', 2) + R(x + 14, 38, 8, 22, '#94683A', 2)).join('')}`;
  const base = `${land}${smooth}${pass(-8, 104)}${pass(96, 122)}${form}${tag(476, 44, 1.05, -16)}`, track = pass(218, 150);
  /* 0 0 is the middle of the bristles */
  const broom = `${shade(box(-80, -16, 160, 34, 6), 9, 13, .3)}${P('M-76 -22H76L80 4H-80z', '#E9C46A')}${times(50, i => L(`M${-75 + i * 3.06} -20L${f(-78 + i * 3.18)} 3`, i % 2 ? '#C99F44' : '#F5DD98', 1.4))}${R(-80, 0, 160, 25, 'url(#wood)', 5)}${L('M-74 4H74', '#F3D6A4', 2.4, 'opacity=".9"')}${at(0, 14, 1, 58, `${R(0, -4, 420, 14, SH, 7, 'opacity=".22" transform="translate(9 9)"')}${R(-8, -11, 34, 22, 'url(#steel)', 5)}${R(18, -7, 420, 14, 'url(#wood)', 7)}${L('M26 -3H430', '#F3D6A4', 2.4, 'opacity=".8"')}${at(150, 0, .56, -34, fist(LEATHER, ['#2F665C', '#1D4940'], ['#C8EA7C', '#97BF50']))}`)}`;
  const top = `<clipPath id="cut">${R(0, 0, W, 236, '#000')}</clipPath>`;
  return { still: `${base}${top}<g clip-path="url(#cut)">${track}</g>${form}${tag(476, 44, 1.05, -16)}${at(293, 236, .97, 0, broom)}${GLOW}`, layers: { base: [base, ALL, 1040], track: [track + R(214, S + 2, 160, 7, SH, 0, 'opacity=".2"'), [214, S, 160, 320], 320], broom: [broom, [-100, -40, 420, 470], 720] } };
}

/* ---------- 6. Researchers and laboratories: cut cores in a tray, with one place still to fill ---------- */
function researchers() {
  let n = 0;
  const core = (x, y, r, mortar) => { const id = `core${n++}`; return at(x, y, 1, 0, `${C(6, 9, r, SH, 'opacity=".32"')}<clipPath id="${id}"><circle r="${r}"/></clipPath>${C(0, 0, r, mortar[0])}<g clip-path="url(#${id})">${mottle(-r, -r, 2 * r, 2 * r, 40, 1, [.2], mortar[1], .5)}<g transform="translate(${-r} ${-r})">${stones(2 * r, 2 * r, 13, () => .9)}${stones(2 * r, 2 * r, 9, () => .25)}</g>${times(16, () => C(rr(-r, r), rr(-r, r), rr(.9, 2), '#3F4A46', 'opacity=".6"'))}</g>${ring(0, 0, r - 1, '#fff', 2.4, 'opacity=".55"')}${L(`M${-r * .72} ${-r * .3}Q${-r * .5} ${-r * .75} ${-r * .05} ${-r * .8}`, '#fff', 4, 'opacity=".45"')}`) };
  const well = (x, y, r) => C(x, y, r + 5, '#0E2F28') + C(x + 2, y + 3, r + 3, '#184A3F'), X = [112, 250, 388], Y = [116, 268], r = 52;
  const mortars = [['#B9BFB4', '#A5ACA2'], ['#C9BFA6', '#B5A98C'], ['#A9B5B3', '#94A3A0'], ['#D3D2C4', '#BDBCAC']];
  const slot = (i, j) => [X[i], Y[j]], label = (x, y, m) => R(x - 30, y + 62, 60, 13, '#FBFAF3', 3) + R(x - 23, y + 66, m, 5, '#4F6B61', 2.5);
  const graph = `${at(486, -8, 1, 7, `${shade(box(0, 0, 150, 190, 5), 8, 10, .25)}${R(0, 0, 150, 190, '#FBFAF3', 5)}${times(9, i => L(`M10 ${20 + i * 18}H140`, '#D6E2DA', 1.4))}${L('M14 20C40 24 46 60 72 74S110 82 136 84', '#2F665C', 4)}${L('M14 20C36 40 48 96 74 112S112 122 136 124', '#C96B3C', 4)}${L('M14 20C32 60 46 130 70 148', '#6F9A3A', 4)}${L('M80 153C96 160 116 163 136 164', '#6F9A3A', 4, 'stroke-dasharray="2 9"')}`)}`;
  const base = `${R(0, 0, W, H, '#E3E8DF')}${mottle(0, 0, W, H, 150, 1, [.1, .5], '#D3DBD1', .6)}${graph}${shade(box(36, 34, 428, 326, 18), 9, 12, .3)}${P(box(36, 34, 428, 326, 18), INK)}${P(box(41, 39, 418, 316, 15), '#1D5145')}${[0, 1, 2].map(i => [0, 1].map(j => well(...slot(i, j), r)).join('')).join('')}
   ${core(...slot(0, 0), r, mortars[0])}${core(...slot(1, 0), r, mortars[1])}${core(...slot(2, 0), r, mortars[2])}${core(...slot(0, 1), r, mortars[3])}${[0, 1, 2].map(i => label(X[i], Y[0], [40, 30, 46][i])).join('')}${label(X[0], Y[1], 36)}${label(X[2], Y[1], 32)}
   ${ring(...slot(1, 1), 40, LIME, 3.4, 'stroke-dasharray="9 9" stroke-linecap="round"')}${tag(40, 350, 1.1, -10)}`;
  const held = core(0, 0, r, ['#C3CBBE', '#AEB8A8']), hand = holding(NITRILE, [NITRILE[1], NITRILE[2]], ['#F4F3EA', '#CFD3C6']);
  return { still: base + at(...slot(2, 1), 1, 0, held + hand) + GLOW, layers: { base: [base, ALL, 1040], core: [held, [-60, -60, 126, 130], 260], hand: [hand, [-40, -70, 360, 360], 600] } };
}

/* ---------- draw and save ---------- */
const only = process.argv.slice(2), browser = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.setContent('<body></body>'); await page.addScriptTag({ content: fs.readFileSync('scene-kit/kit.js', 'utf8') });
const logo = await page.evaluate(() => window.__obArt.logo(334, 287, .3)), { shoot, save } = saver(page, 'who-art', '');
for (const [name, make] of Object.entries({ makers, owners, producers, engineers, finishers, researchers })) {
  const { still, layers } = make(); if (only.length && !only.includes(name)) continue;
  const art = a => DEFS + a.replaceAll('@LOGO', logo), png = await shoot(art(still), ALL, 0, false);
  await save(`${name}-1040`, png, 1040, H / W, .84); await save(`${name}-600`, png, 600, H / W, .82);
  for (const [k, [a, b, px]] of Object.entries(layers)) await save(`${name}-${k}`, await shoot(art(a), b, px, true), px, b[3] / b[2], .82);
}
await browser.close();
