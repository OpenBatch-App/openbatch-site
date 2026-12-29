/* The busiest day (/why-openbatch/#capacity): sacks on hand, a mobile plant and a lane being poured.
   One sack stands for five cubic yards of materials. The colored edge is the lane poured: lime at the plant's full output,
   teal at the pace of deliveries, and the outline is what the plant could have made. All sums come from sums.js. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
import * as X from './models.js';
import { stage } from './stage.js';
const { clamp, smooth, group, box, mesh, M, rr } = K, { C } = X, SACK = 5, LANE = 15, X0 = 2.9;
export function day(host, onFrame) {
  let v = { output: 40, supply: 25, stock: 60, hours: 10 }, r = null, h = 10;
  const st = stage(host, { dir: new T.Vector3(-.2, .56, .84), tallDir: new T.Vector3(.95, .78, .5), room: [.985, .86], pose, after: f => onFrame({ ...f, stockAt: [-8.4, -.5, D / 2], paceAt: [Math.max(X0 + 1.5, X0 + made(h) * k()), -.5, D / 2] }) }), { S, V } = st; st.floor.position.y = -1.55;
  const flat = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o }), D = 6.4, L = -12.6, R = X0 + LANE + 1.1, W = R - L, mid = (L + R) / 2;
  S.add(box(W, .2, D, C.grass, mid, -.1, 0, .001), box(W, .42, D - .02, C.dirt, mid, -.41, 0, .001), box(W, .5, D - .04, C.dirt2, mid, -.87, 0, .001), box(W - .5, .03, D - .7, C.gravel, mid, 0, -.05, .001), box(9.6, .03, 1.5, C.road, L + 4.9, .012, -2.1, .001));
  /* stock: up to 30 sacks, two high */
  const spots = []; for (let y = 0; y < 2; y++) for (let x = 0; x < 5; x++) for (let z = 0; z < 3; z++) spots.push([-10.9 + x * 1.32, y * 1.02, -.55 + z * 1.22]);
  const sacks = spots.map(([x, y, z], i) => { const s = X.sack(x, z, .6, rr(-.08, .08)); s.position.y = y; S.add(s); return s });
  const plant = K.plant(); plant.scale.setScalar(1.3); plant.position.set(-.9, 0, -.6); const hand = X.handler(); hand.position.set(-4.1, 0, 1.15); hand.rotation.y = .5; S.add(plant, hand);
  const wagon = X.truck(); { const m = K.mark(.36); m.position.set(1.25, .95, .402); wagon.add(m); } /* our logo on the door */ wagon.drum.parent.visible = wagon.chute.visible = false; for (const c of wagon.children) if (c.geometry?.type === 'CylinderGeometry' && c.position.x < -1) c.visible = false; const load = group(box(2.1, .08, .84, M.wood, -.35, .66, 0, .01), ...[-1.05, -.35, .35].map(x => { const s = X.sack(x, 0, .42); s.position.y = .7; return s })); wagon.add(load); wagon.scale.setScalar(1.2); S.add(wagon);
  /* the lane */
  const wood = [-1, 1].map(s => box(LANE, .24, .07, M.wood, X0 + LANE / 2, .1, s * 1.55 + .2, .005)); S.add(...wood, box(LANE, .04, 3.0, M.soil, X0 + LANE / 2, .03, .2, .005));
  const wet = mesh(new T.BoxGeometry(1, .15, 3.0), M.fresh), cured = mesh(new T.BoxGeometry(1, .006, 2.98), M.conc); S.add(wet, cured);
  const edge = c => { const f = new T.Mesh(new T.BoxGeometry(1, .34, .08), flat(c)), t = new T.Mesh(new T.BoxGeometry(1, .035, .36), flat(c)); f.position.set(0, -.17, D / 2 + .04); t.position.set(0, .012, D / 2 - .12); S.add(f, t); return [f, t] }, full = edge('#BDEB73'), slow = edge('#62C3B2'), gap = new T.InstancedMesh(new T.BoxGeometry(.24, .05, .08), flat('#F2F7E3'), 40), o = new T.Object3D(); gap.frustumCulled = false; S.add(gap);
  const lay = (ms, a, b) => { for (const m of ms) { m.visible = b - a > .02; m.scale.x = Math.max(.02, b - a); m.position.x = (a + b) / 2 } };
  const crew = [['rake', 0, 1, .7, 1.5], ['kneel', 1, 0, -.4, 1.95], ['float', 0, 2, -1.9, .1], ['stand', 1, 1, 1.3, -.9]].map(([pose, vest, skin, dx, z]) => { const p = X.mason({ pose, vest, skin }); p.scale.setScalar(1.2); S.add(p); return [p, dx, z] }), bg = K.buggy(); bg.scale.setScalar(1.15); S.add(bg);
  const k = () => LANE / Math.max(r?.full || 1, 1), made = t => !r || r.note ? 0 : r.empty === null || t <= r.empty ? v.output * t : v.output * r.empty + v.supply * (t - r.empty), left = t => !r || r.note ? 0 : Math.max(0, v.stock - r.draw * t);
  function pose() { const q = made(h) * k(), knee = r && r.empty !== null ? Math.min(h, r.empty) * v.output * k() : q, on = Math.ceil(left(h) / SACK - .001); sacks.forEach((s, i) => { const show = clamp(left(h) / SACK - i); s.visible = i < on; s.scale.set(.6, .6 * (.35 + .65 * show), .6) });
    lay([wet], X0, X0 + q); wet.position.set(X0 + q / 2, .13, .2); lay([cured], X0, X0 + Math.max(0, q - 1.4)); cured.position.y = .21; cured.position.z = .2; lay(full, X0, X0 + knee); lay(slow, X0 + knee, X0 + q); let n = 0; for (let x = X0 + q + .3; x < X0 + v.output * h * k() - .1 && n < 40; x += .46) { o.position.set(x, -.03, D / 2 + .04); o.updateMatrix(); gap.setMatrixAt(n++, o.matrix) } gap.count = n; gap.instanceMatrix.needsUpdate = true; gap.visible = n > 0;
    for (const [p, dx, z] of crew) p.position.set(clamp(X0 + q + dx, X0 - .5, X0 + LANE + .6), 0, z + .2); const trip = (h * Math.max(2, Math.min(v.output, r?.steady || 0) / 8)) % 1, go = trip < .5 ? trip * 2 : 2 - trip * 2, bx = K.OUT[0] * 1.3 - .9; bg.position.set(bx + (Math.max(bx, X0 + q - 1.2) - bx) * smooth(go), 0, h > 0 && h < v.hours ? -.0 : .3); bg.load.visible = trip < .5; bg.load.scale.set(.38, .15, .33); bg.load.position.y = .4; bg.position.z = q > 1 ? 2.35 : .3;
    const w = (h * Math.max(.4, v.supply / 24)) % 1, into = v.supply ? smooth(clamp(w * 2.4)) - smooth(clamp((w - .62) * 2.7)) : 0; wagon.visible = v.supply > 0; wagon.position.set(L + 1.9 + 4.6 * into, 0, -2.1); load.visible = w < .62;
    return [V(L, -1, D / 2), V(L, 2.6, -D / 2), V(L, -1, -D / 2), V(R, -1, D / 2), V(R, .9, -D / 2), V(-1, 3.1, -1.4)] }
  return { set(nv, nr) { v = nv; r = nr; st.ask() }, time(t) { h = t; st.ask() }, made, left, lost: st.lost } }
