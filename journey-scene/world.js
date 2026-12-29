/* One journey, drawn from one number. t runs from 0 to 12: four stops on the slab, four in the press, four on the shelf.
   Every position is worked out from t alone, so it can be dragged both ways. Draws only when something moves. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
import * as X from './models.js';
import { slab, W } from './slab.js';
const { group, box, clamp, smooth, mix, M } = K, V = (...a) => new T.Vector3(...a), here = new URL('.', import.meta.url).href;
const FLOOR = .12, COOL = [3.05, .28], RACK = 6.15, GAP = .66, PRESS = 8.95, BED = .5 + X.TRAY + FLOOR, SHELF = 12.1, STEP = 1.42, HIGH = .3 + FLOOR, PLACE = [0, 1, 2, 4], GHOST = 3, TURN = [-.15, .6, -1, 2.9];
const at = i => SHELF + i * STEP, LAST = at(4);

export async function world(host, { onFrame }) {
  const set = await X.pieces(here), gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), cv = gl.domElement;
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.04; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.setClearColor(0, 0); cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(15, 2, 1, 120), pm = new T.PMREMGenerator(gl); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); S.environmentIntensity = .55;
  const sun = new T.DirectionalLight('#FFF6E8', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -6.2, right: 6.2, top: 5, bottom: -4, near: 1, far: 30 }); const fill = new T.DirectionalLight('#CFE6E2', .7); fill.position.set(9, 6, 4); S.add(sun, sun.target, fill);

  /* the path underfoot, with the line that joins the three places */
  const x0 = -2.55, x1 = LAST + 1.15, base = box(x1 - x0, FLOOR, 4.1, new T.MeshStandardMaterial({ color: '#DCDDD6', roughness: .9 }), (x0 + x1) / 2, FLOOR / 2, .1, .05); base.castShadow = false;
  const LZ = 1.62, la = -1.85, lb = LAST, line = (c, h, k) => { const o = box(1, h, .07, new T.MeshStandardMaterial({ color: c, roughness: .6, emissive: c, emissiveIntensity: k }), 0, FLOOR, LZ, .001); o.castShadow = false; S.add(o); return (a, b) => { o.visible = b > a + .01; o.scale.x = Math.max(.01, b - a); o.position.x = (a + b) / 2 } }, faint = line('#C9C8BB', .012, 0), lit = line('#8FC63F', .02, .25); faint(la, lb);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .2, color: '#182523' })); floor.receiveShadow = true; S.add(base, floor);

  const pave = slab(); pave.position.y = FLOOR; S.add(pave);
  const cool = X.cooler(), rack = X.bench(GAP * 3 + .85), press = X.press(); rack.position.set(RACK, FLOOR, -.35); press.position.set(PRESS, FLOOR, -.2); S.add(cool, rack, press);
  const ptray = X.tray(.47); ptray.position.set(PRESS, BED, -.2); S.add(ptray);
  S.add(box(STEP * 5 + .1, .3, 1.75, new T.MeshStandardMaterial({ color: '#ECEDE7', roughness: .8 }), SHELF + STEP * 2, FLOOR + .15, -.2, .03));
  const lamp = new T.MeshStandardMaterial({ color: '#BDEB73', emissive: '#BDEB73', emissiveIntensity: .5 }), glow = new T.Mesh(new T.TorusGeometry(.655, .022, 10, 90).rotateX(Math.PI / 2), lamp); S.add(glow);
  for (let i = 0; i < 5; i++) { const x = at(i); if (i !== GHOST) { const t = X.tray(); t.position.set(x, HIGH + X.TRAY, .08); S.add(t); const s = X.sheet(i !== 4); s.position.set(x, HIGH, -.8); S.add(s) } else { const g = X.ghost(); g.position.set(x, HIGH + .01, .08); S.add(g) } }
  const cyls = TURN.map((r, i) => { const g = set.specimen(r), c = X.mould(); S.add(g, g.bits, c); g.bits.position.set(PRESS, BED, -.2); return { g, c } });

  /* ---------- where everything is at t ---------- */
  const p = (t, a, b) => clamp((t - a) / (b - a)), ease = x => smooth(smooth(x)) * .5 + smooth(x) * .5, arc = (a, b, u, h) => V(mix(a.x, b.x, ease(u)), mix(a.y, b.y, ease(u)) + h * Math.sin(Math.PI * ease(u)), mix(a.z, b.z, ease(u)));
  /* one test, in parts of a stop: the platen touches, the load climbs, it peaks and falls away as the cylinder fails, and only then does the platen lift */
  const TEST = i => i ? { set: [.24, .42], down: .37, touch: .47, peak: .78, fail: .855, off: .885, up: .965 } : { set: [.52, .65], down: .6, touch: .69, peak: .88, fail: .93, off: .95, up: .995 };
  const loadAt = (u, c) => u < c.peak ? .97 * p(u, c.touch, c.peak) ** 1.25 + .03 * smooth(p(u, c.touch, c.touch + .02)) : 1 - .45 * smooth(p(u, c.peak, c.peak + (c.fail - c.peak) * .35)) - .55 * smooth(p(u, c.peak + (c.fail - c.peak) * .3, c.off));
  let slow = 0, was = 0, sharp = 1, t = 0, W0 = 0, H0 = 0, asked = 0, tall = false; const look = { x: 0, y: .6, w: 5.2, h: 3 };
  function pose() {
    pave.set(Math.min(t, 5)); lit(la, t <= 4 ? mix(la, W / 2, t / 4) : t <= 8 ? mix(W / 2, PRESS + .6, p(t, 4, 5) * .62 + p(t, 5, 8) * .38) : mix(PRESS + .6, lb, p(t, 8, 9)));
    const trip = ease(p(t, 4, 4.34)); cool.position.set(mix(COOL[0], RACK - 2.35, trip), FLOOR + .06 * Math.sin(Math.PI * trip), mix(COOL[1], -.6, trip)); cool.lid.rotation.x = -2.35 * (1 - ease(p(t, 4.55, 4.66)));
    let drop = 0, load = 0, most = 0;
    cyls.forEach(({ g, c }, i) => { const k = 4 + i, u = t - k, inside = V(cool.position.x + (i % 2 ? .31 : -.31), cool.position.y + .09, cool.position.z + (i < 2 ? -.3 : .3)), wait = V(RACK + (i - 1.5) * GAP, FLOOR + .445, -.35), bed = V(PRESS, BED, -.2), shelf = V(at(PLACE[i]), HIGH + X.TRAY, .08);
      const out = p(t, 4.3 + i * .05, 4.43 + i * .05), T1 = TEST(i), inn = p(u, ...T1.set), done = p(t, k + 1.02, k + 1.32);
      let q = out < 1 ? arc(inside, wait, out, 1.0) : wait; if (inn > 0) { const front = V(PRESS, BED + .25, 1.15); q = inn < .62 ? arc(wait, front, inn / .62, .45) : arc(front, bed, (inn - .62) / .38, .04) } if (done > 0) { q = arc(bed, shelf, done, .7); q.z += 1.35 * Math.sin(Math.PI * Math.sqrt(ease(done))) } g.position.copy(q);
      const lift = p(t, 4.45 + i * .04, 4.55 + i * .04); c.visible = lift < 1; c.position.copy(q).add(V(0, lift * .9, 0)); c.scale.setScalar(1.0001 - .999 * smooth(clamp(lift * 1.6 - .6)));
      /* fine cracks run in the last third of the climb. The small bits stay on the lower platen and are brushed off before the next test */
      const now = loadAt(u, T1); g.crack(u < T1.peak ? p(now, .66, 1) : 1); g.play(p(u, T1.peak, T1.fail)); g.bits.visible = u > T1.peak - .2; g.bits.scale.setScalar(Math.max(.0001, 1 - smooth(p(t, k + 1.05, k + 1.2))));
      drop = Math.max(drop, smooth(p(u, T1.down, T1.touch)) * (1 - smooth(p(u, T1.off, T1.up)))); if (u > 0 && u < 1.02) { load = now; most = i && u < .2 ? 1 - smooth(p(u, .05, .2)) : u < T1.peak ? now : 1 } else if (i === 3 && u >= 1.02) most = 1 });
    press.ram.position.y = mix(1.92, BED - FLOOR + 1.0, drop); press.hand.rotation.y = (.78 - 1.1 * load) * Math.PI; press.peak.rotation.y = (.78 - 1.1 * most) * Math.PI;
    const s = t > 8.6 ? (t < 9.5 ? -1 : t < 10.5 ? 2 : t < 11.5 ? 4 : GHOST) : -1; glow.visible = s >= 0; if (s >= 0) glow.position.set(at(s), HIGH + .012, .08) }
  /* what the camera frames: centre, width that must fit, height that must fit */
  const VIEW = [[0, .3, .45, 4.7, 2.7, .56], [3.2, .3, .45, 4.7, 2.7, .56], [4, 1, .5, 5.6, 2.9, .5], [4.4, 5.4, 1.35, 6.4, 3.8, .36], [4.66, 7.7, 1.62, 5, 3.9, .34], [8, 7.8, 1.62, 5, 3.9, .34], [8.35, 9.4, 1.5, 6, 3.8, .34], [9, SHELF + STEP * 2, 1.02, 7.3, 3.2, .32], [9.5, SHELF + STEP * 2, 1.02, 7.3, 3.2, .32], [10, at(2) + .1, 1.02, 4.5, 3, .32], [11, at(4) - .7, 1.02, 4.5, 3, .32], [12, at(3), 1.02, 4.5, 3, .32]];
  function frame() { let i = 0; while (i < VIEW.length - 2 && t > VIEW[i + 1][0]) i++; const a = VIEW[i], b = VIEW[i + 1], u = smooth(clamp((t - a[0]) / (b[0] - a[0]))), [x, y, w, h, pitch] = [1, 2, 3, 4, 5].map(k => mix(a[k], b[k], u));
    const yaw = -.2, tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / 2 / tan * 1.08, w / 2 / tan / cam.aspect * 1.04) + 1, c = V(x, y + FLOOR, 0); cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(c); cam.updateMatrixWorld();
    sun.position.set(x - 5.5, 10, 7.5); sun.target.position.set(x, .5, 0) }
  const px = (x, y, z) => { const v = V(x, y, z).project(cam); return [(v.x + 1) / 2 * W0, (1 - v.y) / 2 * H0] };
  const size = () => { gl.setPixelRatio(Math.max(1, Math.min(W0 < 700 ? 1.75 : 2, devicePixelRatio || 1) * sharp)); gl.setSize(W0, H0, false) };
  function draw(n) { asked = 0; if (!W0) return;
    /* a device that can't keep up gets a softer picture, not a jerky one */
    if (n) { const gap = n - was; was = n; if (gap < 200) slow = slow * .9 + gap * .1; if (slow > 32 && sharp > .5) { sharp *= .75; slow = 0; size() } } pose(); frame(); gl.render(S, cam);
    onFrame({ W: W0, H: H0, t, rack: cyls.map(({ g }, i) => { const u = t - 4 - i; return { p: px(g.position.x, g.position.y + 1.13, g.position.z), on: t > 4.62 && u < TEST(i).set[0] + .001 } }), shelf: [0, 1, 2, 3, 4].map(i => px(at(i), HIGH - .15, .68)), shelfOn: t > 8.55 }) }
  const ask = () => { asked ||= requestAnimationFrame(draw) };
  new ResizeObserver(() => { W0 = host.clientWidth; H0 = host.clientHeight; if (!W0) return; size(); cam.aspect = W0 / H0; cam.updateProjectionMatrix(); ask() }).observe(host);
  W0 = host.clientWidth; H0 = host.clientHeight; size(); cam.aspect = W0 / H0; cam.updateProjectionMatrix(); draw();
  return { canvas: cv, time(v) { t = v; ask() }, now: v => { t = v; draw() }, lost: fn => cv.addEventListener('webglcontextlost', fn) } }
