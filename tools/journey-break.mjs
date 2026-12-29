/* Draws how a test cylinder fails (journey-scene/break.bin). Run once when the drawing changes; visitors only get the result.
     node tools/journey-break.mjs journey-scene/break.bin
   It follows the common shape of a cone-and-split break (ASTM C39 Type 2) and photographs of broken cylinders: the ends stay
   flat, uneven cracks run down the sides, one crosses on a slant, a little of the face comes away at the top edge, and the
   cylinder keeps its height and shape. It is an illustration of a break, not a record of one.
   The cylinder is cut into 1,300 small convex cells, so that every crack is rough. Cells that stay together become one
   large piece, and the faces between them are left out. */
import fs from 'node:fs';
const out = process.argv[2] || 'break.bin', RAD = .25, SIDES = 72, FPS = 30, FRAMES = 36, CELLS = 1300, G = 15;
let s = 4127; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = len(a) || 1; return a.map(x => x / l) };

/* ---------- small cells: a prism with SIDES sides, clipped half-way to each neighbour ---------- */
const seeds = []; while (seeds.length < CELLS) { let best = null, far = -1; for (let k = 0; k < 7; k++) { const a = rr(0, 6.2832), r = RAD * Math.sqrt(rnd()), p = [r * Math.cos(a), rr(0, 1), r * Math.sin(a)]; let d = 9; for (const q of seeds) d = Math.min(d, len(add(p, q, -1))); if (d > far) { far = d; best = p } } seeds.push(best) }
const ring = y => Array.from({ length: SIDES }, (_, i) => { const a = i / SIDES * 2 * Math.PI; return [RAD * Math.cos(a), y, RAD * Math.sin(a)] }), lo = ring(0), hi = ring(1);
const prism = () => [{ n: -2, p: [...lo] }, { n: -2, p: [...hi].reverse() }, ...lo.map((_, i) => { const j = (i + 1) % SIDES; return { n: -1, p: [lo[i], hi[i], hi[j], lo[j]] } })];
function clip(faces, n, d, id) { const next = [], rim = []; for (const f of faces) { const p = [], m = f.p.length; for (let i = 0; i < m; i++) { const a = f.p[i], b = f.p[(i + 1) % m], u = dot(a, n) - d, v = dot(b, n) - d; if (u <= 0) p.push(a); if (u < 0 && v > 0 || u > 0 && v < 0) { const c = add(a, add(b, a, -1), u / (u - v)); p.push(c); rim.push(c) } } if (p.length > 2) next.push({ n: f.n, p }) }
  if (rim.length > 2) { const c = rim.reduce((a, b) => add(a, b), [0, 0, 0]).map(x => x / rim.length), e = unit(add(rim[0], c, -1)), g = cross(n, e), q = rim.map(p => { const v = add(p, c, -1); return [Math.atan2(dot(v, g), dot(v, e)), p] }).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((p, i, l) => len(add(p, l[(i + 1) % l.length], -1)) > 1e-7); if (q.length > 2) next.push({ n: id, p: q }) } return next }
const cells = seeds.map((a, i) => { let f = prism(); const near = seeds.map((b, j) => [len(add(b, a, -1)), j]).filter(x => x[1] !== i).sort((x, y) => x[0] - y[0]); for (const [d, j] of near) { const R = Math.max(...f.flatMap(q => q.p.map(p => len(add(p, a, -1))))); if (d / 2 > R) break; const n = unit(add(seeds[j], a, -1)); f = clip(f, n, dot(n, add(a, seeds[j]).map(x => x / 2)), j) } return f });

/* ---------- which piece each cell belongs to ---------- */
const wob = (y, k) => .13 * Math.sin(y * 7.1 + k * 2.3) + .07 * Math.sin(y * 17 + k * 5.1) + .035 * Math.sin(y * 41 + k), wrap = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
/* angles are measured from the front of the drawing. Four long cracks, unevenly spaced */
const CUTS = [-2.35, -.62, .5, 2.05], ang = p => wrap(Math.PI / 2 - Math.atan2(p[2], p[0]));
const wedge = p => { const a = ang(p); let w = 3; CUTS.forEach((c, k) => { if (a > c + wob(p[1], k)) w = k }); return w };
const group = seeds.map(p => { const [x, y, z] = p, r = Math.hypot(x, z), a = ang(p), w = wedge(p);
  /* the shallow place at the top edge where the face comes away, beside a crack */
  const da = (a - .3) / .5, dy = (y - 1) / .25; if (r > .185 && da * da + dy * dy < 1) return 'loose';
  const eb = (a - .56 - wob(y, 2)) / .15, ey = (y - .5) / .085; if (r > .205 && eb * eb + ey * ey < 1) return 'loose';
  if (r < .225 * (y - .5) / .5) return 'cone';
  /* the slanting crack crosses one side only */
  if (w === 1) return y > .36 + .42 * (a + .6) + .03 * Math.sin(a * 21) ? 'w1' : 'w1b';
  return 'w' + w });
const names = ['cone', 'w0', 'w1', 'w1b', 'w2', 'w3'], loose = group.flatMap((g, i) => g === 'loose' ? [i] : []);
/* most of the loose cells leave as a few small flakes and the rest as crumbs */
const high = i => seeds[i][1] > .68, tops = loose.filter(high), hubs = [tops[1], tops[Math.floor(tops.length / 2)], tops[tops.length - 2]]; loose.forEach((c, k) => { if (!hubs.includes(c) && (k % 3 === 2 || !high(c))) { group[c] = 'c' + c; return } const h = hubs.map(q => [len(add(seeds[q], seeds[c], -1)), q]).sort((a, b) => a[0] - b[0])[0]; group[c] = 'f' + h[1] });
for (const g of new Set(group)) if (!names.includes(g)) names.push(g);
const FIXED = 6;

/* ---------- triangles, and the crack lines on the outside ---------- */
const TOP = 30000, parts = names.map(() => ({ skin: [], cut: [], line: [] })), at = Object.fromEntries(names.map((n, i) => [n, i]));
const fan = (to, p) => { for (let i = 1; i < p.length - 1; i++) to.push(...p[0], ...p[i], ...p[i + 1]) };
const edge = cells.map((f, i) => f.some(q => q.n >= 0 && group[q.n] !== group[i]));
const minor = seeds.map((p, i) => { const a = ang(p); return Math.floor((a + 9 + wob(p[1], 9) * .9) / .31) });
cells.forEach((faces, i) => { const P = parts[at[group[i]]]; for (const f of faces) { if (f.n < 0) fan(P.skin, f.p); else if (group[f.n] !== group[i]) fan(P.cut, f.p) }
  /* a crack line where two pieces meet on the round face, and some fine ones that never open */
  for (const f of faces) if (f.n >= 0 && f.n > i) { const main = group[f.n] !== group[i], y = (seeds[i][1] + seeds[f.n][1]) / 2, m = Math.min(minor[i], minor[f.n]), fine = !main && !edge[i] && !edge[f.n] && minor[i] !== minor[f.n] && ((m * 37) % 10) < 6 && y > ((m * 13) % 7) / 14 && y < .45 + ((m * 29) % 9) / 16; if (!main && !fine) continue;
    for (let k = 0; k < f.p.length; k++) { const a = f.p[k], b = f.p[(k + 1) % f.p.length], ra = Math.hypot(a[0], a[2]), rb = Math.hypot(b[0], b[2]); if (ra < RAD * .9985 || rb < RAD * .9985 || len(add(a, b, -1)) < 1e-5) continue;
      const bit = [i, f.n].some(q => at[group[q]] >= FIXED), home = main ? .52 : .3 + ((m * 7) % 5) / 10, born = bit ? rr(.93, 1) : Math.min(1, Math.abs(y - home) / .56 * .82 + (main ? 0 : .12) + rr(0, .05)); P.line.push({ born, a, b, h: (main ? .0021 : .0012) * rr(.6, 1.35) }) } } });

/* ---------- how each piece moves. The large ones shift by about the width of a crack; only the small ones fall ---------- */
const box = p => { const l = [9, 9, 9], h = [-9, -9, -9]; for (let i = 0; i < p.length; i++) { l[i % 3] = Math.min(l[i % 3], p[i]); h[i % 3] = Math.max(h[i % 3], p[i]) } return l.map((x, i) => (x + h[i]) / 2) };
const quat = (axis, a) => { const u = unit(axis), k = Math.sin(a / 2); return [u[0] * k, u[1] * k, u[2] * k, Math.cos(a / 2)] }, qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], turn = (q, v) => { const u = q.slice(0, 3), c = cross(u, v), d = add(c, v, q[3]); return add(v, cross(u, d), 2) }, slerp = (q, u) => { const a = 2 * Math.acos(Math.min(1, Math.abs(q[3]))), k = Math.sin(a / 2) || 1, g = Math.sign(q[3]) || 1; return quat([q[0] * g / k, q[1] * g / k, q[2] * g / k], a * u) };
const SHIFT = { cone: [0, 0, 0], w0: [-1.5, .014, .008], w1: [-.1, .017, .010], w1b: [-.15, .006, -.004], w2: [1.27, .019, .012], w3: [3.0, .012, .007] };
const rest = [], move = parts.map((P, i) => { const all = [...P.skin, ...P.cut], c = box(all); P.c = c; const name = names[i];
  if (i < FIXED) { const [a, d, tilt] = SHIFT[name], o = [Math.sin(a), 0, Math.cos(a)], q = quat(cross([0, 1, 0], o), tilt), foot = [c[0], 0, c[2]], pos = u => { const Q = slerp(q, u); return [add(add(foot, turn(Q, add(c, foot, -1))), o, d * u), Q] }; return f => pos(1 - (1 - Math.min(1, f / FPS / .2)) ** 3) }
  /* lie on the largest flat side, near where it fell, on the lower platen */
  let big = [0, 1, 0], area = 0; for (let k = 0; k < all.length; k += 9) { const A = all.slice(k, k + 3), n = cross(add(all.slice(k + 3, k + 6), A, -1), add(all.slice(k + 6, k + 9), A, -1)); if (len(n) > area) { area = len(n); big = unit(n) } }
  const down = [0, -1, 0], ax = cross(big, down), q0 = len(ax) < 1e-6 ? [0, 0, 0, 1] : quat(ax, Math.acos(Math.max(-1, Math.min(1, dot(big, down))))), q = qm(quat([0, 1, 0], rr(-.7, .7)), q0); let low = 9, R = 0; for (let k = 0; k < all.length; k += 3) { const v = turn(q, add(all.slice(k, k + 3), c, -1)); low = Math.min(low, v[1]); R = Math.max(R, Math.hypot(v[0], v[2])) }
  let end; for (let k = 0; k < 400; k++) { const a = ang(c) + rr(-.3, .3) * (1 + k / 90), r = rr(.265 + R, Math.max(.27 + R, .425 - R * .4)); end = [r * Math.sin(a), -low, r * Math.cos(a)]; if (rest.every(o => Math.hypot(o[0] - end[0], o[2] - end[2]) > (o[3] + R) * .85)) break } rest.push([...end, R]);
  const wait = rr(.02, name[0] === 'f' ? .12 : .22), T = Math.sqrt(2 * (c[1] - end[1]) / G); return f => { const u = Math.max(0, Math.min(1, (f / FPS - wait) / T)); return [[c[0] + (end[0] - c[0]) * Math.min(1, u * 1.15), c[1] - (c[1] - end[1]) * u * u, c[2] + (end[2] - c[2]) * Math.min(1, u * 1.15)], slerp(q, u)] } });

/* ---------- the file: a header, then for each piece its outside, its broken faces, its crack lines, when each line appears and how wide it is; then the moves ---------- */
const chunks = [], head = { fps: FPS, frames: FRAMES, fixed: FIXED, parts: [] }, push = a => chunks.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); let tris = 0;
for (const P of parts) { P.line.sort((a, b) => a.born - b.born); const rel = a => a.map((x, i) => Math.round((x - P.c[i % 3]) * TOP)), v = Int16Array.from([...rel(P.skin), ...rel(P.cut), ...P.line.flatMap(l => rel([...l.a, ...l.b]))]); head.parts.push({ skin: P.skin.length / 3, cut: P.cut.length / 3, line: P.line.length, c: P.c.map(x => +x.toFixed(5)) }); tris += (P.skin.length + P.cut.length) / 9 + P.line.length * 2; push(v); push(Int16Array.from(P.line.flatMap(l => [Math.round(l.born * TOP), Math.round(l.h * 1e6)]))) }
const keys = []; for (let f = 0; f < FRAMES; f++) for (const m of move) { const [p, q] = m(f); keys.push(...p.map(x => Math.round(x * 16000)), ...q.map(x => Math.round(x * 32000))) } push(Int16Array.from(keys));
const h = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4), pad = Buffer.alloc((4 - h.length % 4) % 4, 32); n.writeUInt32LE(h.length + pad.length); fs.writeFileSync(out, Buffer.concat([n, h, pad, ...chunks]));
const vol = q => cells.reduce((a, f, i) => a + (q(group[i]) ? f.reduce((v, g) => { for (let k = 1; k < g.p.length - 1; k++) v += Math.abs(dot(add(g.p[0], seeds[i], -1), cross(add(g.p[k], seeds[i], -1), add(g.p[k + 1], seeds[i], -1)))) / 6; return v }, 0) : 0), 0);
console.log(names.length, 'pieces,', tris, 'triangles,', fs.statSync(out).size, 'bytes; came away:', (100 * vol(g => 'fc'.includes(g[0]) && g !== 'cone') / vol(() => 1)).toFixed(2) + '% of the volume in', names.length - FIXED, 'bits; whole', vol(() => 1).toFixed(4));
