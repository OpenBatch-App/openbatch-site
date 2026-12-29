/* Draws how a test cylinder comes apart (journey-scene/break.bin). Run once when the drawing changes; visitors only get the result.
   three-pinata (MIT, https://github.com/dgreenheck/three-pinata) cuts a cylinder into pieces, and Rapier (Apache-2.0,
   https://github.com/dimforge/rapier) lets them fall into a tray. It is an illustration of a break, not a record of one.
     npm install --no-save three@0.188.0 @dgreenheck/three-pinata@2.0.1 @dimforge/rapier3d-compat@0.21.0
     node tools/journey-break.mjs journey-scene/break.bin */
import * as T from 'three'; import { DestructibleMesh, FractureOptions } from '@dgreenheck/three-pinata'; import R from '@dimforge/rapier3d-compat'; import fs from 'node:fs'; import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js';
const out = process.argv[2] || 'break.bin', RAD = .25, TALL = 1, FPS = 30, FRAMES = 54, V = (x, y, z) => new T.Vector3(x, y, z);
let s = 91; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
/* seeds: two on the axis leave a cone at each end; the rest crowd round the waist */
const seeds = [V(.01, .24, 0), V(-.01, -.24, .01)];
for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + rr(-.2, .2), y = i % 2 ? .1 : -.1; seeds.push(V(.3 * Math.cos(a), y + rr(-.05, .05), .3 * Math.sin(a))) }
for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + rr(-.3, .3); seeds.push(V(.38 * Math.cos(a), .3 + rr(-.06, .06), .38 * Math.sin(a))) }
for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .5 + rr(-.3, .3); seeds.push(V(.38 * Math.cos(a), -.28 + rr(-.06, .06), .38 * Math.sin(a))) }
const geo = new T.CylinderGeometry(RAD, RAD, TALL, 56, 1), mesh = new DestructibleMesh(geo, new T.MeshBasicMaterial(), new T.MeshBasicMaterial());
const parts = mesh.fracture(new FractureOptions({ fractureMethod: 'voronoi', fragmentCount: seeds.length, seed: 7, voronoiOptions: { mode: '3D', seedPoints: seeds } }));
await R.init(); const w = new R.World({ x: 0, y: -26, z: 0 }); w.timestep = 1 / 240;
const fixed = d => w.createCollider(d, w.createRigidBody(R.RigidBodyDesc.fixed()));
fixed(R.ColliderDesc.cylinder(.05, .3).setTranslation(0, -.05, 0).setFriction(.8)); fixed(R.ColliderDesc.cylinder(.03, .56).setTranslation(0, -.13, 0).setFriction(.95));
for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; fixed(R.ColliderDesc.cuboid(.03, .8, .075).setTranslation(.575 * Math.cos(a), .6, .575 * Math.sin(a)).setRotation({ x: 0, y: Math.sin(-a / 2), z: 0, w: Math.cos(-a / 2) })) }
/* every piece of a Voronoi cut is convex, so its hull is the piece with the fewest triangles */
const hull = p => { const a = p.geometry.attributes.position, seen = new Set(), pts = []; for (let k = 0; k < a.count; k++) { const v = V(0, 0, 0).fromBufferAttribute(a, k), id = v.toArray().map(x => x.toFixed(3)).join(); if (!seen.has(id)) { seen.add(id); pts.push(v) } } const o = []; for (const f of new ConvexHull().setFromPoints(pts).faces) { let e = f.edge; do { o.push(...e.head().point.toArray()); e = e.next } while (e !== f.edge) } return new T.Float32BufferAttribute(o, 3) };
const list = parts.map((p, i) => { p.updateMatrix(); const src = hull(p), n = src.count, pos = []; const bb = new T.Box3(), v = V(0, 0, 0);
  for (let k = 0; k < n; k++) { v.fromBufferAttribute(src, k).applyMatrix4(p.matrix); v.y += TALL / 2; bb.expandByPoint(v); pos.push(v.x, v.y, v.z) }
  const c = bb.getCenter(V(0, 0, 0)), size = bb.getSize(V(0, 0, 0)); for (let k = 0; k < n; k++) { pos[k * 3] -= c.x; pos[k * 3 + 1] -= c.y; pos[k * 3 + 2] -= c.z } return { pos: new Float32Array(pos), c, size, n } });
/* the two end cones stay standing, everything else is loose */
const cone = list.map((p, i) => [Math.hypot(p.c.x, p.c.z) + (p.size.y < .3 ? 1 : 0), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]);
const bodies = list.map((p, i) => { const core = cone.includes(i), a = Math.atan2(p.c.z, p.c.x), waist = 1 - Math.abs(p.c.y - .5) * 2;
  const d = core ? R.RigidBodyDesc.fixed() : R.RigidBodyDesc.dynamic().setLinearDamping(.25).setAngularDamping(1.2); d.setTranslation(p.c.x, p.c.y, p.c.z); const b = w.createRigidBody(d);
  const h = R.ColliderDesc.convexHull(p.pos.map(x => x * .985)); w.createCollider(h.setFriction(.85).setRestitution(.04).setDensity(2), b);
  if (!core) { const f = .35 + .75 * waist; b.setLinvel({ x: Math.cos(a) * f, y: rr(-.1, .3) * waist, z: Math.sin(a) * f }, true); b.setAngvel({ x: rr(-2, 2), y: rr(-1, 1), z: rr(-2, 2) }, true) } return b });
const keys = []; for (let f = 0; f < FRAMES; f++) { keys.push(bodies.map((b, i) => { const t = b.translation(), q = b.rotation(); return [t.x, t.y, t.z, q.x, q.y, q.z, q.w] })); for (let k = 0; k < 240 / FPS; k++) w.step() }
/* no piece may start its last frame outside the tray */
keys[FRAMES - 1].forEach((k, i) => { const r = Math.hypot(k[0], k[2]); if (r > .58 || k[1] < -.12) console.log('stray piece', i, r.toFixed(2), k[1].toFixed(2)) });
/* outside faces keep the round of the mould; cut faces are flat */
const chunks = [], head = { fps: FPS, frames: FRAMES, parts: [] }; let at = 0; const push = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); chunks.push(b); at += b.length };
for (const p of list) { const skin = [], cut = []; for (let k = 0; k < p.n; k += 3) { const tri = p.pos.subarray(k * 3, k * 3 + 9), round = [0, 1, 2].every(j => Math.abs(Math.hypot(tri[j * 3] + p.c.x, tri[j * 3 + 2] + p.c.z) - RAD) < .0035), flat = [0, 1, 2].every(j => { const y = tri[j * 3 + 1] + p.c.y; return Math.abs(y) < 1e-3 || Math.abs(y - TALL) < 1e-3 }); (round || flat ? skin : cut).push(...tri) }
  const q = Int16Array.from([...skin, ...cut], x => Math.round(x * 30000)); head.parts.push({ skin: skin.length / 3, cut: cut.length / 3, c: [p.c.x, p.c.y, p.c.z] }); push(q) }
const k16 = new Int16Array(FRAMES * list.length * 7); keys.flat(2).forEach((v, i) => { k16[i] = Math.round(v * (i % 7 < 3 ? 16000 : 32000)) }); push(k16);
const h = Buffer.from(JSON.stringify(head)), len = Buffer.alloc(4), pad = Buffer.alloc((4 - h.length % 4) % 4, 32); len.writeUInt32LE(h.length + pad.length); fs.writeFileSync(out, Buffer.concat([len, h, pad, ...chunks]));
console.log(list.length, 'pieces', list.reduce((a, p) => a + p.n, 0), 'vertices', fs.statSync(out).size, 'bytes; cones', cone, cone.map(i => list[i].size.toArray().map(x => +x.toFixed(2))));
