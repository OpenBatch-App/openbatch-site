/* Extra shapes for the two-route scene: a ready-mix truck, a batch plant, a material handler, masons, trees, cars and a gate.
   Built in code, like products-3d/models.js, which supplies the materials, the mobile plant, the buggy, the forms and the sacks.
   Generic equipment, no maker's marks, not to scale. The truck and the plant still need a look from someone who knows the equipment. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
const { group, box, cyl, bar, mesh, tube, M, rr, rnd } = K, TAU = Math.PI * 2, V = (...a) => new T.Vector3(...a);
const m = (color, roughness = .6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
export const C = { white: m('#F6F6F0', .4, .05), forest: m('#1D5546', .45), yellow: m('#E0A93B', .5), road: m('#3C4644', .95), line: m('#E9E7D8', .8), kerb: m('#C9CABF', .85),
  grass: m('#7E9C68', 1), grass2: m('#6C8B5A', 1), dirt: m('#8C7453', 1), dirt2: m('#6F5A40', 1), gravel: M.soil, trunk: m('#5C4632', 1), fir: [m('#3F6B52', .95), m('#4F7E5D', .95), m('#345C48', .95)],
  sky: m('#7FA6A8', .2, .1), red: m('#C4553A', .5), skin: [m('#D9A07A', .8), m('#8A5A3C', .8), m('#EBBF9C', .8)], pants: m('#33413E', .9), boot: m('#4A3626', .9), vest: m('#C7F272', .7), vest2: m('#F0873A', .7), sand: m('#D9C49A', 1), stone: m('#A7AAA0', 1) };
const wheel = (x, z, r = .24, w = .16) => { const g = group(cyl(r, r, w, M.rubber, 0, 0, 0, 32), cyl(r * .55, r * .55, w + .015, M.galv, 0, 0, 0, 20), cyl(r * .2, r * .2, w + .05, M.dark, 0, 0, 0, 12)); g.rotation.x = Math.PI / 2; g.position.set(x, r, z); return g };

/* spiral stripes, so the drum can be seen turning */
function stripes() { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#F4F4EC'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1D5546';
  for (let k = -3; k < 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 40, 0); g.lineTo(k * 128 + 40 + 256, 256); g.lineTo(k * 128 + 256, 256); g.fill() }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, roughness: .42 }) }

/* ready-mix truck, facing right, about 3.1 long; the origin is under the drum */
export function truck() { const s = new T.Shape(); s.moveTo(-.3, 0); s.lineTo(.36, 0); s.lineTo(.36, .34); s.lineTo(.27, .82); s.lineTo(-.3, .82); s.closePath();
  const cab = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }).translate(1.28, .42, -.37), C.white); cab.castShadow = cab.receiveShadow = true;
  const shield = box(.02, .36, .66, M.glass, 1.625, 1.0, 0, .01); shield.rotation.z = .19;
  const g = group(cab, shield, box(.34, .28, .78, M.glass, 1.32, 1.02, 0, .02), box(.5, .16, .8, C.forest, 1.3, .62, 0, .02), box(.08, .16, .8, M.dark, 1.69, .42, 0, .02), box(2.9, .12, .42, M.dark, .1, .46, 0, .01),
    ...[-.95, -.45, 1.2].flatMap(x => [wheel(x, -.4), wheel(x, .4)]), box(1.12, .05, .2, C.forest, -.7, .56, .4, .02), box(1.12, .05, .2, C.forest, -.7, .56, -.4, .02),
    bar([.72, .5, 0], [.62, 1.12, 0], .1, C.forest, 1), bar([-1.0, .5, .2], [-.86, 1.34, .1], .05, C.forest, 1), bar([-1.0, .5, -.2], [-.86, 1.34, -.1], .05, C.forest, 1), cyl(.13, .13, .62, C.white, .84, .74, 0, 24));
  const drum = mesh(new T.LatheGeometry([[0, -.98], [.18, -.97], [.34, -.86], [.52, -.32], [.57, .02], [.5, .42], [.34, .84], [.29, 1.0], [.33, 1.03], [.33, 1.07], [.26, 1.07], [.25, .96], [0, .9]].map(p => new T.Vector2(...p)), 48), stripes()), dp = group(drum);
  dp.rotation.z = Math.PI / 2 - .2; dp.position.set(-.14, 1.22, 0);
  const hop = mesh(new T.CylinderGeometry(.3, .14, .3, 4, 1, true, Math.PI / 4), C.white, -1.3, 1.68, 0); hop.material = C.white.clone(); hop.material.side = T.DoubleSide;
  const chute = group(box(.95, .04, .22, M.galv, -.42, 0, 0, .01), box(.95, .1, .02, M.galv, -.42, .05, .11, .005), box(.95, .1, .02, M.galv, -.42, .05, -.11, .005)); chute.position.set(-1.2, 1.12, 0); chute.rotation.z = .62;
  g.add(dp, hop, chute, bar([-1.24, .5, 0], [-1.24, 1.1, 0], .05, M.dark)); return Object.assign(g, { drum, chute }) }

/* fixed plant: two silos over the loading bay, a belt and bins of stone and sand; the bay is at the origin */
export function batchPlant() { const g = group();
  for (const x of [-.46, .46]) g.add(cyl(.42, .42, 1.9, C.white, x, 3.55, 0, 40), cyl(.42, .1, .5, M.galv, x, 2.35, 0, 40), cyl(.08, .42, .2, C.white, x, 4.6, 0, 40), cyl(.426, .426, .16, C.forest, x, 4.05, 0, 40), cyl(.43, .43, .04, M.galv, x, 3.1, 0, 40));
  for (const x of [-.95, .95]) for (const z of [-.72, .72]) g.add(box(.12, 2.7, .12, C.forest, x, 1.35, z, .01));
  g.add(box(2.1, .1, 1.6, M.galv, 0, 2.72, 0, .01), bar([-.95, .3, -.72], [.95, 2.4, -.72], .03, C.forest), bar([.95, .3, -.72], [-.95, 2.4, -.72], .03, C.forest), cyl(.24, .16, .4, M.dark, 0, 2.02, 0, 28));
  for (const z of [-.78, .78]) g.add(bar([-1.04, 3.1, z], [1.04, 3.1, z], .016, M.galv)); for (const x of [-1.04, 0, 1.04]) for (const z of [-.78, .78]) g.add(bar([x, 2.74, z], [x, 3.1, z], .014, M.galv));
  const belt = group(bar([-3.0, .5, -1.0], [-.7, 2.95, -.45], .13, M.galv, 1), bar([-3.0, .62, -1.0], [-.7, 3.07, -.45], .07, M.dark, 1), bar([-2.2, 0, -1.0], [-2.0, 1.55, -.78], .04, C.forest, 1)); g.add(belt);
  const heap = (x, z, mat, r = .62) => { const h = mesh(new T.CylinderGeometry(0, r, r * .8, 26, 4), mat, x, r * .4, z), p = h.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + .06 * Math.sin(i * 2.1))); h.geometry.computeVertexNormals(); return h };
  g.add(heap(-2.2, -1.75, C.stone), heap(-3.5, -1.75, C.sand), ...[-1.5, -2.85, -4.2].map(x => box(.1, .72, 1.3, C.kerb, x, .36, -1.75, .01)), box(2.8, .72, .1, C.kerb, -2.85, .36, -2.4, .01));
  g.add(box(1.0, .72, .8, C.white, -2.1, .36, 1.35, .02), box(1.1, .06, .9, C.forest, -2.1, .75, 1.35, .01), box(.3, .26, .02, M.glass, -2.3, .45, 1.76, .01), box(.2, .5, .02, C.forest, -1.8, .28, 1.76, .01)); return g }

/* material handler with a boom, facing right; it holds one sack */
export function handler() { const g = group(box(1.75, .32, .64, C.yellow, 0, .5, 0, .06), box(.6, .3, .52, C.yellow, -.55, .76, -.08, .05), box(.52, .5, .38, M.glass, -.12, .96, .2, .03), box(.58, .06, .44, C.yellow, -.12, 1.24, .2, .02));
  for (const x of [-.55, .58]) for (const z of [-.42, .42]) g.add(wheel(x, z, .3, .2)); g.add(bar([-.8, 1.02, -.1], [1.0, 1.95, -.1], .12, C.yellow, 1), bar([.4, 1.64, -.1], [1.72, 2.32, -.1], .085, M.steel, 1), box(.07, .26, .36, M.dark, 1.76, 2.3, -.1, .01));
  const s = K.sack(); s.label.visible = false; s.scale.setScalar(.56); s.position.set(1.95, 1.28, -.1); g.add(s); for (const x of [-.1, .1]) for (const z of [-.1, .1]) g.add(bar([1.9 + x, 2.3, -.1 + z], [1.95 + x * 2, 2.22, -.1 + z * 2], .01, M.strap)); return g }

export const sack = (x, z, s = .62, r = 0) => { const a = K.sack(), p = K.pallet(); a.label.visible = false; a.position.y = .22; const g = group(p, a); g.scale.setScalar(s); g.position.set(x, 0, z); g.rotation.y = r; return g };

/* a mason about 1.0 high, facing +x. pose: stand, rake, kneel, float */
export function mason({ vest = 0, skin = 0, pose = 'stand' }) { const g = group(), v = vest ? C.vest2 : C.vest, k = C.skin[skin], L = (a, b, r, mat) => bar(a, b, r, mat);
  const P = { stand: { hip: [0, .47], neck: [.02, .82], feet: [[.08, .1], [-.08, -.1]], hands: [[.16, .5, .17], [.12, .5, -.17]] }, rake: { hip: [-.04, .45], neck: [.14, .77], feet: [[.14, .11], [-.18, -.09]], hands: [[.38, .56, .1], [.22, .66, -.06]] },
    float: { hip: [-.02, .46], neck: [.1, .8], feet: [[.12, .1], [-.16, -.1]], hands: [[.34, .6, .06], [.24, .54, -.08]] }, kneel: { hip: [-.1, .26], neck: [.14, .5], feet: [[.12, .1], [-.32, -.09]], hands: [[.36, .13, .12], [.3, .13, -.12]] } }[pose];
  const [hx, hy] = P.hip, [nx, ny] = P.neck, tr = bar([hx, hy, 0], [nx, ny - .04, 0], .115, v); tr.scale.z = 1.32; g.add(tr, bar([hx * .6 + nx * .4, hy * .6 + ny * .4, 0], [hx * .5 + nx * .5, hy * .5 + ny * .5, 0], .118, M.strap)); g.children[1].scale.z = 1.33;
  P.feet.forEach(([x, z], i) => { const kn = pose === 'kneel' ? [i ? hx - .02 : .1, i ? .06 : .28, z] : [(hx + x) / 2 + .05, hy * .52, z]; g.add(L([hx, hy, z * .7], kn, .062, C.pants), L(kn, [x, .07, z], .052, C.pants), box(.17, .08, .09, C.boot, x + .03, .04, z, .03)) });
  P.hands.forEach(([x, y, z], i) => { const sh = [nx - .01, ny - .08, i ? -.14 : .14], el = [(sh[0] + x) / 2 - .02, (sh[1] + y) / 2 - .06, (sh[2] + z) / 2 + (i ? -.05 : .05)]; g.add(L(sh, el, .045, C.pants), L(el, [x, y, z], .036, k), mesh(new T.SphereGeometry(.045, 14, 10), k, x, y, z)) });
  g.add(mesh(new T.SphereGeometry(.095, 24, 18), k, nx + .03, ny + .08, 0), mesh(new T.SphereGeometry(.112, 26, 12, 0, TAU, 0, Math.PI / 2), C.white, nx + .02, ny + .1, 0), cyl(.135, .135, .016, C.white, nx + .04, ny + .1, 0, 26));
  if (pose === 'rake') g.add(bar([.06, .86, -.14], [.92, .06, .18], .014, M.wood), box(.05, .09, .34, M.galv, .94, .05, .18, .01)); if (pose === 'float') g.add(bar([.16, .66, -.06], [1.5, .1, .08], .013, M.galv), box(.16, .03, .7, M.galv, 1.52, .08, .08, .01)); if (pose === 'kneel') g.add(box(.26, .02, .1, M.wood2, .36, .08, .12, .006)); return g }

export function fir(h, k = 0) { const g = group(cyl(.05 * h, .07 * h, .22 * h, C.trunk, 0, .1 * h, 0, 10)), mat = C.fir[k % 3]; for (let i = 0; i < 4; i++) { const c = mesh(new T.CylinderGeometry(0, h * (.3 - i * .055), h * .36, 9, 1), mat, 0, h * (.32 + i * .19), 0); c.rotation.y = i * 1.3 + k; g.add(c) } return g }
export function car(color) { const p = m(color, .35, .1); return group(box(1.05, .22, .5, p, 0, .27, 0, .07), box(.56, .2, .43, M.glass, -.04, .45, 0, .07), box(.46, .03, .4, p, -.04, .555, 0, .015), ...[-.32, .32].flatMap(x => [wheel(x, -.22, .11, .08), wheel(x, .22, .11, .08)])) }
export function gate() { const arm = group(box(.03, .07, 1.5, C.white, 0, 0, -.75, .01), ...[-.3, -.75, -1.2].map(z => box(.034, .074, .2, C.red, 0, 0, z, .01))); arm.position.set(0, .62, 1.0); return Object.assign(group(box(.2, .7, .2, C.yellow, 0, .35, 1.05, .02), arm), { arm }) }
export function cone(x, z) { const g = group(box(.17, .02, .17, C.red, 0, .01, 0, .005), cyl(.02, .065, .2, C.red, 0, .12, 0, 16), cyl(.043, .052, .04, C.white, 0, .12, 0, 16)); g.position.set(x, 0, z); return g }
