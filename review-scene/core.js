/* The record as a concrete core: one layer for each entry in the revision history, oldest at the bottom.
   Layers slide out when they belong to the figure being followed. The number of layers comes from the page, so a new revision adds
   one by itself. The cut face (core-color.webp, core-detail.webp) is drawn by tools/review-core.mjs; it isn't a project core.
   three.js is the copy in products-3d/vendor/ and Anime.js the one in start-scene/vendor/. Draws only when something moves. */
import * as T from '../products-3d/vendor/three.min.js';
import { animate, stagger } from '../start-scene/vendor/anime.esm.min.js';
const here = new URL('.', import.meta.url).href, TALL = 5.3, GAP = .026, BEVEL = .014, SEG = 112, V = (...a) => new T.Vector3(...a), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const picture = async f => { const r = await fetch(here + f); if (!r.ok) throw new Error(f); const i = new Image(); i.src = URL.createObjectURL(await r.blob()); await i.decode(); return i };

/* one layer: a disc with worn edges. The side carries its own band of the picture, so closed layers read as one piece of concrete */
function disc(y0, h) {
  const pos = [], nor = [], uv = [], idx = [], side = [[1 - BEVEL, 0, .7, -.7], [1, BEVEL, 1, 0], [1, h - BEVEL, 1, 0], [1 - BEVEL, h, .7, .7]];
  for (const [r, y, nr, ny] of side) for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(r * c, y, r * s); nor.push(nr * c, ny, nr * s); uv.push(1 - i / SEG, (y0 + y) / TALL) }
  for (let k = 0; k < 3; k++) for (let i = 0; i < SEG; i++) { const a = k * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1) }
  for (const up of [1, 0]) { const c0 = pos.length / 3, y = up ? h : 0, r = 1 - BEVEL, off = y0 * .37 + up * .11; pos.push(0, y, 0); nor.push(0, up ? 1 : -1, 0); uv.push(.5 + off, .5);
    for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; pos.push(c, y, s); nor.push(0, up ? 1 : -1, 0); uv.push(.5 + off + c / (2 * Math.PI), .5 + s / TALL) }
    for (let i = 1; i <= SEG; i++) up ? idx.push(c0, c0 + i + 1, c0 + i) : idx.push(c0, c0 + i, c0 + i + 1) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

export async function core(host, { count, onFrame }) {
  const [face, detail] = await Promise.all([picture('core-color.webp'), picture('core-detail.webp')]);
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), cv = gl.domElement;
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.setClearColor(0, 0); cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(11, 1, 1, 120), pm = new T.PMREMGenerator(gl); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); S.environmentIntensity = .5;
  const key = new T.DirectionalLight('#FFEBCB', 2.9); key.position.set(-6, 9, 8); key.target.position.set(.3, 2.4, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .022; key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -4.2, right: 4.2, top: 4.6, bottom: -4.6, near: 1, far: 26 });
  const rim = new T.DirectionalLight('#BFEFE0', 1.5); rim.position.set(6, 5, -7); S.add(key, key.target, rim);
  const tex = (img, srgb) => { const t = new T.CanvasTexture(img); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); return t };
  const map = tex(face, true), rough = tex(detail);

  const step = TALL / count, h = step - GAP, all = new T.Group(), LIT = new T.Color('#FFFFFF'), DIM = new T.Color('#A0A8A2'), PLAIN = new T.Color('#DADBD3'); S.add(all);
  const layers = Array.from({ length: count }, (_, i) => { const mat = new T.MeshPhysicalMaterial({ map, bumpMap: rough, bumpScale: 1.6, roughnessMap: rough, roughness: 1, clearcoat: .22, clearcoatRoughness: .38 }), m = new T.Mesh(disc(i * step, h), mat); m.castShadow = m.receiveShadow = true;
    const band = new T.Mesh(new T.CylinderGeometry(1.007, 1.007, Math.min(.05, h * .22), SEG, 1, true), new T.MeshBasicMaterial({ color: '#BDEB73', toneMapped: false, transparent: true })); band.position.y = h / 2; band.visible = false;
    const g = new T.Group(); g.add(m, band); all.add(g); return { g, m, band, mat, out: 0, pick: 0, hot: 0, drop: 0, dir: .25, tone: 0 } });
  const foot = new T.Mesh(new T.CylinderGeometry(1.22, 1.26, .12, 96), new T.MeshStandardMaterial({ color: '#C9D2CC', roughness: .34, metalness: .85 })); foot.position.y = -.075; foot.castShadow = foot.receiveShadow = true;
  const floor = new T.Mesh(new T.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .34, color: '#020C09' })); floor.position.y = -.136; floor.receiveShadow = true; S.add(foot, floor);

  let W = 0, H = 0, asked = 0, spin = .6, slide = .66; const state = { any: 0 };
  function draw() { asked = 0; if (!W) return;
    layers.forEach((l, i) => { const d = l.out * slide + l.pick * .2; l.g.position.set(Math.cos(l.dir) * d, i * step + GAP / 2 + l.drop, Math.sin(l.dir) * d); l.m.rotation.y = spin; l.g.visible = l.drop < 5.5;
      const on = clamp(Math.max(l.out, l.pick, l.hot * .8)); l.mat.color.copy(PLAIN).lerp(DIM, state.any * (1 - on)).lerp(LIT, on); l.band.visible = l.out > .02 || l.pick > .02; l.band.material.opacity = clamp(l.out * .55 + l.pick); l.band.material.color.set('#BDEB73') });
    gl.render(S, cam); onFrame(view()) }
  const ask = () => { asked ||= requestAnimationFrame(draw) };
  const px = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
  const box = (l, i) => { const p = l.g.position, a = px(p.x - 1, p.y + h / 2, p.z), b = px(p.x + 1, p.y + h / 2, p.z), t = px(p.x, p.y + h, p.z + 1), u = px(p.x, p.y, p.z + 1), back = px(p.x, p.y + h, p.z - 1); return { i, l: a[0], r: b[0], y: b[1], t: t[1], b: u[1], back: back[1], open: l.out + l.pick } };
  const view = () => ({ W, H, layers: layers.map(box), top: px(-1, TALL, 0), bottom: px(-1, .1, 0) });
  /* which layer is under the pointer: open ones are in front */
  const hit = (x, y) => { const q = layers.map(box), inside = b => { if (x < b.l || x > b.r) return false; const k = Math.sqrt(1 - Math.min(1, ((x - (b.l + b.r) / 2) / ((b.r - b.l) / 2)) ** 2)), mid = (b.t + b.back) / 2, lift = (b.t - b.back) / 2 * k; return y > mid - (b.open > .5 || b.i === count - 1 ? lift : -lift) && y < b.b - (b.t - b.back) / 2 * (1 - k) }; const o = q.filter(b => b.open > .5 && inside(b)), f = o.length ? o : q.filter(inside); return f.length ? f[f.length - 1].i : -1 };

  function fit() { const pitch = .33, narrow = W < 520, room = narrow ? .9 : .88, dir = V(0, Math.sin(pitch), Math.cos(pitch)), tan = Math.tan(cam.fov * Math.PI / 360), high = TALL * Math.cos(pitch) + 2.1 * Math.sin(pitch) + .3, wide = narrow ? 5.4 : 5.9, d = Math.max(high / room, wide / cam.aspect) / (2 * tan); slide = narrow ? .52 : .66;
    /* the core stands left of the middle, leaving the right side for the dates */
    const half = d * tan * cam.aspect, x = half - (narrow ? 1.62 : Math.max(2.05, half * .62)), c = V(x, TALL / 2 - .06, 0); cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld() }
  new ResizeObserver(() => { W = host.clientWidth; H = host.clientHeight; if (!W) return; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); fit(); ask() }).observe(host);

  /* moves: open the layers of one figure, bring one forward, and the first stacking up */
  const ease = { duration: 620, ease: 'outBack(1.15)', onUpdate: ask };
  function show(open, pick, jump) { const mid = (open.length - 1) / 2;
    layers.forEach((l, i) => { const k = open.indexOf(i), to = { out: k >= 0 ? 1 : 0, pick: i === pick ? 1 : 0 }; if (k >= 0) { to.dir = .26 + (mid - k) * .3 / Math.max(1, mid) } else if (i === pick && !l.out) to.dir = .26;
      if (jump) return Object.assign(l, to); animate(l, { ...to, ...ease, delay: k >= 0 && !l.out ? 120 + k * 70 : 0 }) });
    const a = open.length || pick >= 0 ? 1 : 0; if (jump) state.any = a; else animate(state, { any: a, duration: 400, ease: 'out(2)', onUpdate: ask }); ask() }
  function stack(done) { layers.forEach(l => { l.drop = 6 }); ask(); animate(layers, { drop: 0, duration: 560, delay: stagger(46), ease: 'out(3)', onUpdate: ask, onComplete: done }) }
  gl.render(S, cam); /* a device that can't draw this fails here, and the page keeps the still picture */
  let hot = -1; const hover = i => { if (i === hot) return; for (const [j, v] of [[hot, 0], [i, 1]]) if (j >= 0) animate(layers[j], { hot: v, duration: 180, ease: 'out(2)', onUpdate: ask }); hot = i };
  return { canvas: cv, show, stack, hit, hover, turn(by) { spin += by; ask() }, glide(v) { const s = { v }; animate(s, { v: 0, duration: 700, ease: 'out(3)', onUpdate: () => { spin += s.v; ask() } }) }, lost: fn => cv.addEventListener('webglcontextlost', fn) };
}
