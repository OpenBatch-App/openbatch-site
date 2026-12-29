/* The press, the cooler, the test cylinders and the shelf. Built in code from simple shapes, like products-3d/models.js.
   Generic equipment with no maker's marks, not to scale and not checked by a testing laboratory. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
const { group, box, cyl, mesh, bar, M, clamp } = K, V = (...a) => new T.Vector3(...a);
export const RAD = .25, TRAY = .13;
const m = (color, roughness = .6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
const steel = m('#E4E9E6', .3, .55), dull = m('#C3CBC7', .45, .45), paint = m('#1D5546', .42), paint2 = m('#123B32', .5), ply = m('#D9B98A', .7);

/* a formed face: smooth paste with a few small air holes */
function paste() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#A9B0AA'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 700; i++) { g.globalAlpha = K.rr(.03, .11); g.fillStyle = i % 2 ? '#8A948E' : '#C6CCC5'; g.beginPath(); g.ellipse(K.rr(0, 1024), K.rr(0, 512), K.rr(8, 60), K.rr(6, 34), K.rr(0, 3), 0, 7); g.fill() } for (let i = 0; i < 260; i++) { g.globalAlpha = K.rr(.35, .8); g.fillStyle = '#59625D'; g.beginPath(); g.ellipse(K.rr(0, 1024), K.rr(0, 512), K.rr(.8, 3.6), K.rr(.8, 3), 0, 0, 7); g.fill() }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t }

/* the pieces of one broken cylinder, from tools/journey-break.mjs: a few large ones that barely move, and small bits that fall */
export async function pieces(here) {
  const get = async f => { const r = await fetch(here + f); if (!r.ok) throw new Error(f); return r }, [buf, img] = await Promise.all([get('break.bin?v=2').then(r => r.arrayBuffer()), get('cut.webp').then(r => r.blob()).then(async b => { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i })]);
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let at = 4 + n; const take = k => { const a = new Int16Array(buf.slice(at, at + k * 2)); at += k * 2; return a };
  const cut = new T.CanvasTexture(img); cut.colorSpace = T.SRGBColorSpace; cut.wrapS = cut.wrapT = T.RepeatWrapping; cut.anisotropy = 8;
  const skin = m('#fff', .74, 0, { map: paste() }), inner = m('#fff', .92, 0, { map: cut }), mats = [skin, inner], dark = m('#3A403C', 1);
  const parts = head.parts.map(p => { const k = p.skin + p.cut, q = take(k * 3), pos = new Float32Array(k * 3), nor = new Float32Array(k * 3), uv = new Float32Array(k * 2), a = V(), b = V(), c = V(), e = V();
    for (let i = 0; i < k * 3; i++) pos[i] = q[i] / 30000;
    for (let i = 0; i < k; i += 3) { a.fromArray(pos, i * 3); b.fromArray(pos, i * 3 + 3); c.fromArray(pos, i * 3 + 6); e.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); const ax = Math.abs(e.x), ay = Math.abs(e.y), az = Math.abs(e.z);
      for (let j = 0; j < 3; j++) { const w = i + j, x = pos[w * 3] + p.c[0], y = pos[w * 3 + 1] + p.c[1], z = pos[w * 3 + 2] + p.c[2], r = Math.hypot(x, z) || 1, round = i < p.skin && ay < .6;
        (round ? [x / r, 0, z / r] : e.toArray()).forEach((v, d) => { nor[w * 3 + d] = v }); const s = i < p.skin ? 1 : 1.75; uv.set(round ? [Math.atan2(z, x) / Math.PI / 2 * 1.57 * .5, y * .5] : ay > ax && ay > az ? [x * s, z * s] : ax > az ? [z * s, y * s] : [x * s, y * s], w * 2) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.addGroup(0, p.skin, 0); g.addGroup(p.skin, p.cut, 1);
    /* crack lines lie just outside the face, in the order they appear */
    const ends = take(p.line * 6), info = take(p.line * 2), born = [], lp = [], ln = []; for (let i = 0; i < p.line; i++) { born.push(info[i * 2] / 30000); const h = info[i * 2 + 1] / 1e6, P = [0, 3].map(o => { const x = ends[i * 6 + o] / 30000 + p.c[0], z = ends[i * 6 + o + 2] / 30000 + p.c[2], r = (RAD + .0011) / (Math.hypot(x, z) || 1); return V(x * r - p.c[0], ends[i * 6 + o + 1] / 30000, z * r - p.c[2]) });
      e.set(P[0].x + P[1].x + 2 * p.c[0], 0, P[0].z + P[1].z + 2 * p.c[2]).normalize(); const t = P[1].clone().sub(P[0]).normalize(), w = e.clone().cross(t).normalize().multiplyScalar(h), A = P[0].addScaledVector(t, -h * .5), B = P[1].addScaledVector(t, h * .5), q = [A.clone().sub(w), B.clone().sub(w), B.clone().add(w), A.clone().add(w)]; for (const j of [0, 1, 2, 0, 2, 3]) { lp.push(...q[j].toArray()); ln.push(e.x, 0, e.z) } }
    const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); l.setAttribute('normal', new T.Float32BufferAttribute(ln, 3)); return { g, l, born } });
  const keys = take(head.frames * parts.length * 7), P = parts.length;
  /* one specimen. crack (0..1) lets the fine cracks run while the load climbs; play (0..1) is the break itself. The small bits are in
     .bits, apart from the rest, because they stay behind on the press */
  const specimen = turn => { const g = group(), bits = group(), lines = [], list = parts.map((q, i) => { const o = mesh(q.g, mats), l = new T.Mesh(q.l.clone(), dark); l.receiveShadow = true; o.add(l); lines.push(l); (i < head.fixed ? g : bits).add(o); return o }), whole = mesh(new T.CylinderGeometry(RAD, RAD, 1, 72).translate(0, .5, 0), skin); g.add(whole); g.rotation.y = bits.rotation.y = turn; const q0 = new Quat(), q1 = new Quat(); let was = -1, ran = -1;
    g.crack = c => { if (c === ran) return; ran = c; lines.forEach((l, i) => { const b = parts[i].born; let n = 0; while (n < b.length && b[n] < c * 1.001) n++; l.visible = n > 0; l.geometry.setDrawRange(0, n * 6) }); seen() };
    const seen = () => { whole.visible = ran <= 0 && was <= 0; for (const o of list) o.visible = !whole.visible };
    g.play = f => { f = clamp(f); if (f === was) return; was = f; seen(); const at = f * (head.frames - 1), k = Math.min(head.frames - 2, Math.floor(at)), u = at - k; list.forEach((o, i) => { const a = (k * P + i) * 7, b = a + P * 7; for (const [d, x] of [['x', 0], ['y', 1], ['z', 2]]) o.position[d] = K.mix(keys[a + x], keys[b + x], u) / 16000; q0.fromArray(keys, a + 3); q1.fromArray(keys, b + 3); o.quaternion.copy(q0.normalize().slerp(q1.normalize(), u)) }) }; g.bits = bits; g.crack(0); g.play(0); return g };
  return { specimen, skin } }
const Quat = new T.Object3D().quaternion.constructor;

/* the mould: a plastic sleeve and a clear lid with ribs */
export function mould() { const s = mesh(new T.CylinderGeometry(RAD + .022, RAD + .018, 1.0, 48, 1, true), m('#3C4A55', .5, 0, { side: T.DoubleSide }), 0, .5, 0), lid = group(mesh(new T.CylinderGeometry(RAD + .03, RAD + .03, .035, 48), m('#E7EEEE', .2, 0, { transparent: true, opacity: .72 }), 0, 1.015, 0), mesh(new T.TorusGeometry(RAD + .026, .012, 8, 56).rotateX(Math.PI / 2), m('#F5F8F7', .3), 0, 1.03, 0)); for (let i = 0; i < 4; i++) { const r = box(RAD * 2, .008, .012, m('#F5F8F7', .3), 0, 1.036, 0, .002); r.rotation.y = i * Math.PI / 4; r.castShadow = false; lid.add(r) } return Object.assign(group(s, lid), { lid }) }

/* a white cooler with its lid up, sized for four cylinders */
export function cooler() { const w = 1.42, d = 1.36, h = .8, t = .08, c = m('#F3F3EE', .38), g = group(box(w, t, d, c, 0, t / 2, 0, .03), box(w, h, t, c, 0, h / 2, d / 2 - t / 2, .035), box(w, h, t, c, 0, h / 2, -d / 2 + t / 2, .035), box(t, h, d, c, w / 2 - t / 2, h / 2, 0, .035), box(t, h, d, c, -w / 2 + t / 2, h / 2, 0, .035), box(w * .5, .1, .03, paint, 0, h * .52, d / 2 + .008, .01));
  const lid = group(box(w + .04, .1, d + .04, c, 0, 0, (d + .04) / 2, .04)); lid.position.set(0, h + .02, -d / 2); lid.rotation.x = -2.35; g.add(lid); for (const s of [-1, 1]) g.add(box(.05, .06, .42, M.dark, s * (w / 2 + .02), h * .72, 0, .02)); return Object.assign(g, { lid }) }

/* a compression machine: base, two columns, a crosshead, and a ram that comes down */
export function press() { const g = group(box(2.15, .46, 1.36, paint, 0, .23, 0, .05), box(1.7, .06, 1.22, dull, 0, .48, 0, .015)); for (const x of [-.86, .86]) g.add(cyl(.1, .1, 2.3, steel, x, 1.6, 0, 36), cyl(.15, .15, .12, paint2, x, .56, 0, 36), cyl(.15, .15, .14, paint2, x, 2.98, 0, 36), cyl(.07, .1, .1, dull, x, 3.1, 0, 6));
  g.add(box(2.15, .5, .9, paint, 0, 2.66, 0, .06), box(2.17, .05, .92, M.lime, 0, 2.45, 0, .01), cyl(.3, .3, .12, paint2, 0, 2.38, 0, 40));
  const ram = group(cyl(.17, .17, 1.2, steel, 0, .72, 0, 40), cyl(.2, .27, .08, dull, 0, .14, 0, 48), cyl(.31, .31, .1, steel, 0, .05, 0, 56)); g.add(ram, cyl(.32, .32, .1, steel, 0, .5 + TRAY - .05, 0, 56));
  /* the gauge has marks but no numbers: the readings are in the page */
  const face = group(cyl(.27, .27, .08, paint2, 0, 0, 0, 48), cyl(.23, .23, .09, m('#FBFBF5', .4), 0, 0, 0, 48)); for (let i = 0; i < 11; i++) { const a = (-.78 + i * .156) * Math.PI, k = box(.012, .006, i % 5 ? .03 : .055, paint2, .19 * Math.sin(a), .047, -.19 * Math.cos(a), .001); k.rotation.y = -a; k.castShadow = false; face.add(k) } /* the orange hand follows the load; the dark one stays at the most it reached */
  const needle = (c, y) => { const h = group(box(.014, .006, .17, m(c, .5), 0, y, -.075, .001)); face.add(h); return h }, peak = needle('#59645F', .05), hand = needle('#B5532A', .057); face.rotation.x = Math.PI / 2; face.position.set(0, 2.7, .47); g.add(face);
  return Object.assign(g, { ram, hand, peak }) }

/* shallow steel tray; the base plate is at the origin's level. In the press the plate is the lower platen, wide enough to catch small bits */
export function tray(plate = .3) { const g = group(mesh(new T.LatheGeometry([[0, -.1], [.5, -.1], [.565, -.09], [.6, -.0], [.615, 0], [.585, -.115], [.5, -.13], [0, -.13]].map(p => new T.Vector2(...p)), 72), m('#D3DAD6', .36, .5, { side: T.DoubleSide })), cyl(plate, plate, .1, steel, 0, -.05, 0, 64)); return g }
/* a sheet on a small stand: a page of writing, or an empty holder when the report isn't in */
export function sheet(full) { const g = group(); if (full) { const c = document.createElement('canvas'); c.width = 256; c.height = 330; const x = c.getContext('2d'); x.fillStyle = '#FFFEF8'; x.fillRect(0, 0, 256, 330); x.fillStyle = '#123B32'; x.fillRect(0, 0, 256, 46); x.fillStyle = '#BDEB73'; x.fillRect(20, 16, 14, 14); x.fillStyle = '#B9C2BB'; for (let i = 0; i < 9; i++) x.fillRect(22, 74 + i * 26, i % 4 === 3 ? 110 : 206 - i * 7 % 40, 8); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; g.add(box(.62, .8, .018, m('#FFFEF8', .7), 0, .44, 0, .004)); const f = mesh(new T.PlaneGeometry(.61, .79), m('#fff', .75, 0, { map: t }), 0, .44, .0105); f.castShadow = false; g.add(f) }
  else { const k = m('#B15A26', .6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(box(.02, .12, .02, k, s * .3, .13 + i * .205, 0, .004)); for (const y of [.05, .83]) for (let i = 0; i < 3; i++) g.add(box(.12, .02, .02, k, -.21 + i * .21, y, 0, .004)) }
  g.children.forEach(o => { o.position.y += .84 }); g.add(box(.7, .04, .12, ply, 0, .86, .03, .008), cyl(.022, .022, .86, steel, 0, .43, 0, 16), cyl(.17, .17, .03, steel, 0, .015, 0, 32)); return g }
/* the withdrawn figure has no cylinder behind it, so it is only an outline */
export function ghost() { const g = group(), k = m('#B15A26', .6), n = 22; for (const y of [0, 1]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = box(.045, .018, .018, k, RAD * Math.cos(a), y, RAD * Math.sin(a), .004); s.rotation.y = -a + Math.PI / 2; s.castShadow = false; g.add(s) } for (const a of [.2, .2 + Math.PI]) for (let i = 0; i < 9; i++) { const s = box(.018, .062, .018, k, RAD * Math.cos(a), .06 + i * .11, RAD * Math.sin(a), .004); s.castShadow = false; g.add(s) } return g }
export const bench = w => { const g = group(box(w, .09, .86, ply, 0, .4, 0, .015)); for (const x of [-w / 2 + .14, w / 2 - .14]) for (const z of [-.3, .3]) g.add(box(.09, .36, .09, M.wood2, x, .18, z, .01)); return g };
export { bar };
