/* The two-route scene: the age of the concrete drawn as a length of ground.
   Both strips end at the forms, on the right. Walk left from there and each step is a minute since the water went in, so
   a longer strip is older concrete. The sweep of light is "now", at the same moment on both strips. Every length comes from
   why-scene/sums.js through set(); nothing in the drawing is a field result. three.js is the copy in products-3d/vendor/. */
import * as T from '../products-3d/vendor/three.min.js';
import * as K from '../products-3d/models.js';
import * as X from './models.js';
const { mix, clamp, smooth, group, box, mesh, M, rr } = K, { C } = X, V = (...a) => new T.Vector3(...a);
const DEEP = 4.3, WIDE = 4.75, NARROW = 3.0, SITE = 4.6, YARD = [5.3, 6.7], BIG = 1.16;
/* world length for an age in minutes: grows more slowly than the minutes so a long haul still fits. Both strips use the same scale. */
const reach = min => 23 * Math.pow(Math.max(min, 8) / 60, .52);
const flat = (color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const BAND = { drive: flat('#BDEB73'), wait: flat('#F2F7E3'), move: flat('#62C3B2') };

export function world(host, { onFrame }) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.06; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.setClearColor(0, 0);
  const cv = gl.domElement; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(20, 1.6, 1, 300), pm = new T.PMREMGenerator(gl); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); S.environmentIntensity = .42;
  const sun = new T.DirectionalLight('#FFE9C4', 2.7); sun.castShadow = true; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; const fill = new T.DirectionalLight('#BFE3E0', .5); fill.position.set(-20, 14, -10); S.add(sun, sun.target, fill);

  /* ---------- one strip of ground ---------- */
  function strip(ready) { const g = group(), top = box(1, .2, DEEP, C.grass, 0, -.1, 0, .001), d1 = box(1, .42, DEEP - .02, C.dirt, 0, -.41, 0, .001), d2 = box(1, .5, DEEP - .04, C.dirt2, 0, -.87, 0, .001), site = box(1, .03, DEEP - .5, C.gravel, 0, .0, -.1, .001), road = box(1, .03, 2.1, C.road, 0, .008, .15, .001);
    /* boxes are one unit long and stretched from a to b */
    const lay = (o, a, b) => { o.visible = b - a > .02; o.scale.x = Math.max(.02, b - a); o.position.x = (a + b) / 2 }, z = DEEP / 2;
    const bands = Object.fromEntries(Object.entries(BAND).map(([k, mat]) => { const f = new T.Mesh(new T.BoxGeometry(1, .34, .07), mat), t = new T.Mesh(new T.BoxGeometry(1, .035, .34), mat); f.position.set(0, -.17, z + .035); t.position.set(0, .012, z - .1); g.add(f, t); return [k, { set(a, b) { lay(f, a, b); lay(t, a, b) } }] }));
    const dash = new T.InstancedMesh(new T.BoxGeometry(.5, .012, .05), C.line, 60), o = new T.Object3D();
    const many = (im, xs, y, zz) => { im.count = xs.length; xs.forEach((x, i) => { o.position.set(x, y, zz); o.updateMatrix(); im.setMatrixAt(i, o.matrix) }); im.instanceMatrix.needsUpdate = true }; dash.frustumCulled = false; dash.receiveShadow = true;
    g.add(top, d1, d2, site); if (ready) g.add(road, dash);
    const yard = group(), forms = group(), f = K.forms(3.4, 2.5); f.position.set(2.0, 0, -.1); forms.add(f); g.add(yard, forms);
    const crew = [[.55, 1.5, 'rake', 0, 0, .55], [3.1, 1.75, 'kneel', 1, 1, 2.5], [4.05, -.5, 'float', 0, 2, Math.PI], [1.4, -1.75, 'stand', 1, 0, -1.2]].map(([x, zz, pose, vest, skin, r]) => { const p = X.mason({ pose, vest, skin }); p.scale.setScalar(1.12); p.position.set(x, 0, zz); p.rotation.y = r; forms.add(p); return p });
    forms.add(X.cone(-.1, 1.75), X.cone(4.35, 1.75));
    const bg = K.buggy(); bg.scale.setScalar(BIG); g.add(bg); return { g, lay, top, d1, d2, site, road, bands, dash, many, yard, forms, f, crew, bg, L: 0 } }
  const A = strip(true), B = strip(false); S.add(A.g, B.g);

  /* ready-mix: plant yard, road, gate, truck */
  const plant = X.batchPlant(); plant.position.z = .15; A.yard.add(plant, box(YARD[0] - .2, .025, DEEP - .4, C.gravel, -YARD[0] / 2 + 1.35, .004, 0, .001));
  const truck = X.truck(); truck.scale.setScalar(BIG); const queue = [X.truck(), X.truck()]; queue.forEach(q => q.scale.setScalar(BIG)); const gate = X.gate(); A.g.add(truck, ...queue, gate);
  const props = []; const put = (o, x, z, r = 0) => { o.position.set(x, 0, z); o.rotation.y = r; A.g.add(o); props.push([o, x, o.scale.x]) };
  for (let i = 0; i < 26; i++) { const x = -5 - i * 1.55 - rr(0, .7); put(X.fir(rr(1.2, 2.2), i), x, -1.68 + rr(-.18, .12)); if (i % 3 === 1) put(X.fir(rr(.75, 1.1), i + 1), x - .7, 1.62) }
  const cars = ['#5E8F9A', '#D9D6C8', '#B5573A', '#3F5E72'].map((c, i) => { const o = X.car(c); o.scale.setScalar(BIG); o.rotation.y = Math.PI; A.g.add(o); return o }), ahead = X.car('#C9A24A'); ahead.scale.setScalar(BIG); A.g.add(ahead);

  /* on site: the materials are already here, with the mobile plant and the water */
  const mob = K.plant(), hand = X.handler(); mob.scale.setScalar(1.2); mob.position.set(-K.OUT[0] * 1.2, 0, -.95); hand.position.set(-6.15, 0, .55); hand.rotation.y = .36;
  const tote = group(box(.72, .62, .72, new T.MeshStandardMaterial({ color: '#CFE4E6', roughness: .3, transparent: true, opacity: .8 }), 0, .47, 0, .06), box(.66, .36, .66, M.water, 0, .36, 0, .04), box(.8, .12, .8, M.wood2, 0, .06, 0, .01)); tote.position.set(-3.6, 0, 1.35);
  const hose = K.tube([[-3.6, .3, .98], [-3.2, .06, .7], [-2.5, .08, .4], [-2.1, .9, -.3]], .035, X.C.forest, 40);
  B.yard.add(mob, hand, tote, hose, X.sack(-5.1, -1.55, .6), X.sack(-6.05, -1.5, .6, .1), X.sack(-5.0, 1.6, .56, -.1), X.sack(-6.0, 1.68, .56));
  const wet = K.fall(80, .055, M.fresh), pour = K.fall(60, .05, M.fresh); A.g.add(pour); B.g.add(wet);

  /* the sweep of light: now */
  const now = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;varying vec2 u;void main(){gl_FragColor=vec4(.80,1.,.52,a*(.34*pow(1.-u.y,2.2)+.02));}' }));
  now.rotation.y = Math.PI / 2; const edge = new T.Mesh(new T.BoxGeometry(.05, .02, 1), flat('#E9FFC4', { transparent: true })); S.add(now, edge);
  const floor = new T.Mesh(new T.PlaneGeometry(160, 60).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .34, color: '#020C09' })); floor.position.y = -1.7; floor.receiveShadow = true; S.add(floor);

  /* ---------- lengths ---------- */
  const goal = { drive: 45, wait: 10, move: 5 }, cur = { ...goal }; let tall = false, LANE = WIDE, lens = { a: 23, b: 2 }, u = .4;
  function shape() { const { drive, wait, move } = cur, ta = drive + wait + move; u = reach(ta) / Math.max(ta, 8); const mv = move * u, wt = wait * u, la = Math.max(ta * u, .01), lb = mv; lens = { a: la, b: lb };
    for (const [s, L, y] of [[A, la, YARD[0]], [B, lb, YARD[1]]]) { for (const o of [s.top, s.d1, s.d2]) s.lay(o, -L - y, SITE); s.yard.position.x = -L; s.L = L; s.bands.move.set(-mv, 0) }
    A.lay(A.site, -mv - wt - .3, SITE - .2); B.lay(B.site, -lb - YARD[1] + .25, SITE - .2); A.lay(A.road, -la - 2.6, -mv + .2); A.bands.drive.set(-la, -mv - wt); A.bands.wait.set(-mv - wt, -mv); B.bands.drive.set(0, 0); B.bands.wait.set(0, 0);
    const d = []; for (let x = -mv - wt - .8; x > -la + 1.4 && d.length < 60; x -= 1.15) d.push(x); A.many(A.dash, d, .03, .15);
    for (const [o, x, s] of props) { const k = smooth(clamp((x + la - 1.9) / 1.4)) * smooth(clamp((-mv - wt - .9 - x) / 1)); o.visible = k > .01; o.scale.setScalar(s * Math.max(k, .01)) }
    gate.position.set(-mv - wt, 0, .1); gate.visible = wait > .5 || drive > .5 }

  /* ---------- the run: t is minutes before the concrete is placed, from -longest to 0 ---------- */
  let t = 0, live = false;
  function pose() { const { drive, wait, move } = cur, mv = move * u, wt = wait * u, { a: la, b: lb } = lens, x = t * u, tw = -move - wait;
    /* truck: loads, drives, creeps up the queue, then hands over to the buggy */
    const stop = -mv - .2 * BIG, tx = Math.min(x, stop - .55), end = clamp((t + move + .01) / Math.max(move, .5)); truck.position.set(Math.max(-la, tx), 0, .62); truck.drum.rotation.y = -(t + 200) * .55; truck.chute.rotation.y = 0;
    const wq = clamp((t - tw) / Math.max(wait, .01)); queue.forEach((q, i) => { const room = wt > 4.6 * (i + 1) + 1, x0 = Math.max(tx + 3.9 * (i + 1), -mv - wt + 3.4 + 3.9 * i); q.visible = room && wait > .5 && x0 < -mv - 1.2; q.position.set(x0, 0, .62); q.drum.rotation.y = truck.drum.rotation.y + i }); gate.arm.rotation.x = -1.35 * smooth(clamp((t - tw + 1) / 2 + (wait < .5 ? 1 : 0)));
    const lane = Math.max(la - mv - wt - 4, .1); cars.forEach((c, i) => { const p = ((i * .27 + .1 - (t + 200) * .021) % 1 + 1) % 1; c.position.set(-la + 2.6 + lane * p, 0, -.38); c.visible = drive > 3 && lane > 3.5 * (i + 1) }); ahead.position.set(tx + 5.4, 0, .62); ahead.visible = ahead.position.x < -mv - wt - 1.6 && lane > 6;
    /* both buggies carry the last move */
    for (const s of [A, B]) { const p = clamp((t + move) / Math.max(move, .01)), go = move < .3 ? (t >= -.01 ? 1 : 0) : p, tip = smooth(clamp((go - .86) / .14)); s.bg.position.set(mix(-mv - .1, -.62, go), 0, s === A ? -.35 : -.1); s.bg.tub.rotation.z = -.95 * tip; const load = (t >= -move - .01 ? 1 : 0) * (1 - .8 * tip); s.bg.load.visible = load > .02; s.bg.load.scale.set(.27 + .12 * load, .04 + .12 * load, .22 + .12 * load); s.bg.load.position.y = mix(.08, .4, load); s.f.lay(.34 + .3 * tip, .2) }
    A.bg.visible = move >= .3 || t > -.3; const w = clamp((t + move + Math.min(1.4, .3 + move * .15)) / Math.min(1.4, .3 + move * .15)); wet.pour([-lb, 1.25, -.1], [-lb - .1, .62, -.1], live && w < 1 ? w : 0, .05); pour.pour([stop - 1.6, .55, .3], [stop - 1.4, .4, .0], 0, .05);
    A.crew.concat(B.crew).forEach((p, i) => { p.position.y = live ? .012 * Math.sin(t * 1.7 + i) : 0 });
    const show = live || t < -.05; now.visible = edge.visible = show; now.position.set(x, 1.55, 0); now.scale.set(LANE * 2 + DEEP, 3.1, 1); edge.position.set(x, .06, 0); edge.scale.z = LANE * 2 + DEEP }

  /* ---------- camera: finds the distance that fits both strips ---------- */
  const seen = { d: 60, c: V() };
  function frame() { const la = Math.max(lens.a + YARD[0], tall ? 20 : 26), side = tall ? -1 : 1; LANE = tall ? NARROW : WIDE; A.g.position.z = -LANE * side; B.g.position.z = LANE * side;
    const dir = tall ? V(Math.cos(.62) * Math.cos(.16), Math.sin(.62), Math.cos(.62) * Math.sin(.16)) : V(-.15, Math.sin(.56), Math.cos(.56)).normalize(), za = A.g.position.z, zb = B.g.position.z, H = DEEP / 2, pts = [];
    for (const [z, x0, h] of [[za, -la, 5.2], [zb, -lens.b - YARD[1] + .4, 2.6]]) for (const zz of [z - H, z + H]) pts.push(V(x0, -1.1, zz), V(x0, h * .92, zz), V(SITE, -1.1, zz), V(SITE, 1.2, zz));
    const c = V(-la / 2 + 2, 0, 0); let d = 60; const px = tall ? .97 : .985, [y0, y1] = tall ? [-.97, .9] : [-.95, .72];
    for (let i = 0; i < 9; i++) { cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld(); let a = 9, b = -9, e = 9, g = -9; for (const p of pts) { const q = p.clone().project(cam); a = Math.min(a, q.x); b = Math.max(b, q.x); e = Math.min(e, q.y); g = Math.max(g, q.y) }
      const k = Math.max((b - a) / (2 * px), (g - e) / (y1 - y0)), hh = Math.tan(cam.fov * Math.PI / 360) * d, r = V().setFromMatrixColumn(cam.matrixWorld, 0), up = V().setFromMatrixColumn(cam.matrixWorld, 1); c.addScaledVector(r, (a + b) / 2 * hh * cam.aspect).addScaledVector(up, ((e + g) / 2 - (y0 + y1) / 2) * hh); d *= k }
    cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld();
    const mid = V((SITE - la) / 2, 0, 0), half = (SITE + la) / 2 + 1; sun.target.position.copy(mid); sun.position.copy(mid).add(tall ? V(9, 17, 12) : V(-9, 17, 12)); Object.assign(sun.shadow.camera, { left: -half - 2, right: half + 2, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.camera.updateProjectionMatrix() }

  let W = 0, H = 0, asked = 0;
  const at = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
  function draw() { asked = 0; if (!W) return; shape(); pose(); frame(); gl.render(S, cam); const za = A.g.position.z, zb = B.g.position.z, f = DEEP / 2, mv = cur.move * u, wt = cur.wait * u;
    onFrame({ at, za, zb, front: f, la: lens.a, lb: lens.b, mv, wt, px: (a, b, z) => { const p = at(a, 0, z), q = at(b, 0, z); return Math.hypot(q[0] - p[0], q[1] - p[1]) }, tall, truck: truck.position.x }) }
  const ask = () => { asked ||= requestAnimationFrame(draw) };
  new ResizeObserver(() => { W = host.clientWidth; H = host.clientHeight; if (!W) return; tall = H > W * 1.05; const r = Math.min(2, devicePixelRatio || 1); gl.setPixelRatio(r); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const s = Math.min(gl.capabilities.maxTextureSize, W < 700 ? 2048 : 4096); if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s / 2); sun.shadow.map?.dispose(); sun.shadow.map = null } ask() }).observe(host);
  let easing = 0;
  /* lengths ease to their new values unless motion is reduced */
  function set(v, jump) { Object.assign(goal, v); cancelAnimationFrame(easing); if (jump) { Object.assign(cur, goal); return ask() } let was = performance.now();
    const step = n => { const k = 1 - Math.exp(-(n - was) / 130); was = n; let far = 0; for (const i in goal) { cur[i] += (goal[i] - cur[i]) * k; far = Math.max(far, Math.abs(goal[i] - cur[i])) } if (far < .05) Object.assign(cur, goal); ask(); if (far >= .05) easing = requestAnimationFrame(step) }; easing = requestAnimationFrame(step) }
  return { canvas: cv, set, time(v, on) { t = v; live = on; ask() }, lost: fn => cv.addEventListener('webglcontextlost', fn) };
}
