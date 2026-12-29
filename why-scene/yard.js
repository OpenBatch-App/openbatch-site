/* The last cubic yard (/why-openbatch/#last-yard): what a small percentage over looks like, one block to a cubic yard,
   beside a mason and a mixer truck at the same scale (one unit is one yard). */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
import * as X from './models.js';
import { stage } from './stage.js';
const { clamp, smooth, box, M } = K, { C } = X, MAX = 10000;
export function yard(host, onFrame) {
  let n = 0, was = 0, p = 1, wide = 6, wideWas = 6, raf = 0;
  const side = c => Math.max(1, Math.ceil(Math.cbrt(c * 1.6))), dims = c => { const w = Math.max(2, Math.ceil(Math.cbrt(Math.max(c, 1) * 3.4))), d = Math.max(1, Math.ceil(w * .62)); return [w, d, Math.max(1, Math.ceil(c / (w * d)))] };
  const st = stage(host, { dir: new T.Vector3(-.34, .4, .85), tallDir: new T.Vector3(-.3, .46, .84), room: [.93, .84], pose, after: f => onFrame({ ...f, top: [w0() / 2 + 1.6, hgt() + .3, 0] }) }), { S, V } = st; st.floor.position.y = 0; st.floor.material.opacity = .4;
  const geo = new T.RoundedBoxGeometry(.93, .93, .93, 2, .045), cubes = new T.InstancedMesh(geo, M.conc, MAX), o = new T.Object3D(); cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false; cubes.count = 0; S.add(cubes);
  const man = X.mason({ pose: 'stand', vest: 0, skin: 1 }), truck = X.truck(); man.scale.setScalar(1.95); truck.scale.setScalar(3.05); S.add(man, truck);
  const w0 = () => dims(n)[0], hgt = () => dims(n)[2];
  function pose() { const [w, d] = dims(n), size = Math.max(...dims(n)), from = Math.min(was, n), up = n >= was; cubes.count = Math.min(MAX, Math.max(n, up ? n : was));
    for (let i = 0; i < cubes.count; i++) { const y = Math.floor(i / (w * d)), k = i % (w * d), x = k % w, z = Math.floor(k / w), late = n > 1 ? i / n * .72 : 0, q = p >= 1 ? 1 : smooth(clamp((p - late) / .28)), on = i < n; o.position.set(x + .5 + 1.5, y + .5 + (1 - q) * (6 + size * .6), -z - .5 + d / 2); o.scale.setScalar(on ? Math.max(.001, q > 0 ? 1 : 0) : .001); o.updateMatrix(); cubes.setMatrixAt(i, o.matrix) }
    cubes.instanceMatrix.needsUpdate = true; man.position.set(.3, 0, d / 2 + .4); man.rotation.y = -.7; truck.position.set(-6.4, 0, 0); truck.visible = true;
    const e = smooth(clamp(p * 1.4)), W = wideWas + (Math.max(w + 2, 5) - wideWas) * e, h = Math.max(4.6, W * dims(n)[2] / Math.max(w, 1)); wide = W; return [V(-11.4, 0, 2), V(-11.4, 4.8, -2), V(W, 0, W * .31 + .6), V(W, h, -W * .31), V(W, 0, -W * .31), V(1.5, h, W * .31)] }
  return { set(c, jump) { c = Math.min(MAX, Math.round(c)); wideWas = wide; was = n; n = c; cancelAnimationFrame(raf); if (jump) { p = 1; return st.ask() } p = 0; const t0 = performance.now(), step = t => { p = Math.min(1, (t - t0) / 1500); st.ask(); if (p < 1) raf = requestAnimationFrame(step) }; raf = requestAnimationFrame(step) }, lost: st.lost } }
