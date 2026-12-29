/* What the busiest-day and last-yard scenes share: a renderer on a clear ground, evening light with shadows, and a camera that
   backs off until everything fits. Draws only when asked, so a scene at rest costs nothing. */
import * as T from '../products-3d/vendor/three.min.js';
const V = (...a) => new T.Vector3(...a);
export function stage(host, { dir, tallDir = dir, room = [.97, .9], pose, after = () => {} }) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true }); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.06; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.setClearColor(0, 0);
  const cv = gl.domElement, S = new T.Scene(), cam = new T.PerspectiveCamera(20, 1.6, 1, 900), pm = new T.PMREMGenerator(gl); cv.setAttribute('aria-hidden', 'true'); host.prepend(cv); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); S.environmentIntensity = .42;
  const sun = new T.DirectionalLight('#FFE9C4', 2.7), fill = new T.DirectionalLight('#BFE3E0', .5); sun.castShadow = true; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; fill.position.set(-20, 14, -10);
  const floor = new T.Mesh(new T.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .34, color: '#020C09' })); floor.receiveShadow = true; S.add(sun, sun.target, fill, floor);
  let W = 0, H = 0, asked = 0, tall = false;
  function fit(pts) { const d0 = (tall ? tallDir : dir).clone().normalize(), c = pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length); let d = 60;
    for (let i = 0; i < 9; i++) { cam.position.copy(c).addScaledVector(d0, d); cam.lookAt(c); cam.updateMatrixWorld(); let a = 9, b = -9, e = 9, g = -9; for (const p of pts) { const q = p.clone().project(cam); a = Math.min(a, q.x); b = Math.max(b, q.x); e = Math.min(e, q.y); g = Math.max(g, q.y) }
      const k = Math.max((b - a) / (2 * room[0]), (g - e) / (2 * room[1])), hh = Math.tan(cam.fov * Math.PI / 360) * d, r = V().setFromMatrixColumn(cam.matrixWorld, 0), up = V().setFromMatrixColumn(cam.matrixWorld, 1); c.addScaledVector(r, (a + b) / 2 * hh * cam.aspect).addScaledVector(up, (e + g) / 2 * hh); d *= k }
    cam.position.copy(c).addScaledVector(d0, d); cam.lookAt(c); cam.near = d / 20; cam.far = d * 6; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const box = new T.Vector3(), lo = pts.reduce((a, p) => a.min(p), V(1e9, 1e9, 1e9)), hi = pts.reduce((a, p) => a.max(p), V(-1e9, -1e9, -1e9)), mid = lo.clone().add(hi).multiplyScalar(.5), R = box.subVectors(hi, lo).length() / 2 + 1; sun.target.position.copy(mid); sun.position.copy(mid).add(V(-.42, .78, .55).multiplyScalar(R * 2.2)); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: .5, far: R * 5 }); sun.shadow.camera.updateProjectionMatrix() }
  const at = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
  const draw = () => { asked = 0; if (!W) return; fit(pose(tall)); gl.render(S, cam); after({ at, tall, W, H }) }, ask = () => { asked ||= requestAnimationFrame(draw) };
  new ResizeObserver(() => { W = host.clientWidth; H = host.clientHeight; if (!W) return; tall = H > W * .92; const r = Math.min(2, devicePixelRatio || 1); gl.setPixelRatio(r); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const s = W < 700 ? 2048 : 4096; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null } ask() }).observe(host);
  return { S, V, ask, canvas: cv, floor, lost: fn => cv.addEventListener('webglcontextlost', fn) } }
