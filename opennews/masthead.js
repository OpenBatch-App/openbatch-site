/* The OpenNews masthead turns through this week's six projects, each photo with its own credit. The page picks the six (src/pages/opennews.njk) from src/_data/opennewsPhotos.json.
   The view moves through each photo the way it does at the top of the home page (field-photos/scene.js): the photo is drawn with its depth map (opennews/masthead/depth/, made by tools/photo-depth.py), so near things move more than far ones as the view drifts, pushes in or follows the mouse. Nothing in a photo is added or redrawn.
   Drawn with OGL 1.0.11 (Unlicense, https://github.com/oframe/ogl, field-photos/vendor/). A band of light carries one photo to the next (opennews/gl/light-wipe.js).
   Without WebGL, or on a device that can't keep up, the photos grow slowly and fade. A photo loads just before it is needed. It holds still when paused, out of sight or in another tab; with reduced motion only the Next project button changes it, with no effect. */
(() => {
  const mast = document.querySelector('.on-mast'); if (!mast) return;
  const art = mast.querySelector('.on-art'), pics = [...art.querySelectorAll('img')], credits = [...mast.querySelectorAll('.on-credit p')], pause = mast.querySelector('[data-pause]'), next = mast.querySelector('[data-next]'), count = mast.querySelector('[data-count]');
  if (pics.length < 2) return;
  const base = document.currentScript.src, still = matchMedia('(prefers-reduced-motion: reduce)'), HOLD = 9000, SWEEP = 1700; let at = 0, off = false, seen = true, busy = false, timer = 0, deep = null;
  const load = i => { const p = pics[i]; if (p.dataset.src) { if (p.dataset.srcset) p.srcset = p.dataset.srcset; p.src = p.dataset.src; delete p.dataset.src; delete p.dataset.srcset } return p.decode().then(() => deep?.ready(i)) };
  const moving = () => !off && seen && !document.hidden && !still.matches;
  const wait = () => { clearTimeout(timer); const run = moving(); art.classList.toggle('held', !run); if (run) timer = setTimeout(show, HOLD); deep?.run() };
  const tell = () => { count.textContent = `${at + 1} of ${pics.length} this week` };

  /* ---------- the view through a photo ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, p) => a + (b - a) * p;
  /* The moves take turns. from, to: how far the centre goes from the page's own crop (shares of the photo, right and down) and the zoom. z: the push into the depth, start and end. */
  const MOVES = [{ from: [0, 0, 1.05], to: [.07, .03, 1.3], z: [-.1, .1] }, { from: [.07, -.03, 1.3], to: [-.02, .02, 1.07], z: [.1, -.1] }, { from: [-.05, .02, 1.16], to: [.07, -.02, 1.22], z: [-.08, .1] }];
  const SHOT = 11.5, MID = .5, PAD = .024, SHAPE = 2000 / 960;
  async function setUp() {
    const O = await import(new URL('../field-photos/vendor/ogl.min.mjs', base)), R = new O.Renderer({ alpha: false, antialias: false, dpr: Math.min(1.5, devicePixelRatio || 1), powerPreference: 'high-performance' }), g = R.gl, fx = window.OBLightWipe; if (!g || !fx) return;
    const edge = { flipY: false, generateMipmaps: false, minFilter: g.LINEAR, magFilter: g.LINEAR, wrapS: g.CLAMP_TO_EDGE, wrapT: g.CLAMP_TO_EDGE }, flat = new O.Texture(g, { ...edge, image: new Uint8Array([128, 128, 128, 255]), width: 1, height: 1 });
    const quad = (fragment, uniforms) => { const program = new O.Program(g, { vertex: 'attribute vec2 uv,position;varying vec2 at;void main(){at=uv;gl_Position=vec4(position,0.,1.);}', fragment, uniforms, depthTest: false, depthWrite: false }); if (!g.getProgramParameter(program.program, g.LINK_STATUS)) throw 0; return new O.Mesh(g, { geometry: new O.Triangle(g), program }) };
    /* c: centre x, centre y, zoom, the depth that holds still. m: slide x, slide y, push. Past its edge the photo is mirrored, so the edge never smears */
    const U = { t: { value: flat }, d: { value: flat }, c: { value: [.5, .5, 1, MID] }, m: { value: [0, 0, 0] }, s: { value: [1, 1] } }, view = quad(`precision highp float;varying vec2 at;uniform sampler2D t,d;uniform vec4 c;uniform vec3 m;uniform vec2 s;
      void main(){vec2 p=c.xy+(vec2(at.x,1.-at.y)-.5)*s/c.z,q=p;for(int i=0;i<10;i++){float k=texture2D(d,q).r-c.w;q=mix(q,p-(m.xy+(p-c.xy)*m.z)*k,.7);}gl_FragColor=vec4(texture2D(t,1.-abs(1.-abs(q))).rgb,1.);}`, U);
    const W = { a: { value: flat }, b: { value: flat }, progress: { value: 0 }, ratio: { value: 1 }, direction: { value: fx.direction }, width: { value: fx.width }, intensity: { value: fx.intensity }, color: { value: fx.color } }, wipe = quad(`precision highp float;varying vec2 at;uniform sampler2D a,b;uniform float progress,ratio;
      vec4 getFromColor(vec2 v){return texture2D(a,v);}vec4 getToColor(vec2 v){return texture2D(b,v);}
      ${fx.glsl}
      void main(){gl_FragColor=transition(at);}`, W);
    const canvas = g.canvas; canvas.setAttribute('aria-hidden', 'true');
    const photos = [], times = pics.map(() => 0); let held = [], from = -1, part = 0, done = null, raf = 0, prev = 0, clock = 0, mx = 0, my = 0, px = 0, py = 0, vx = 0, vy = 0, n = 0, sum = 0, low = false;
    const ready = async i => { if (photos[i]) return; const d = new Image; d.src = pics[i].currentSrc.replace(/([^/]+)-color-\d+\.webp.*$/, 'depth/$1.webp'); await d.decode().catch(() => {}); if (photos[i]) return; const T = image => { const x = new O.Texture(g, { ...edge, image }); x.update(); return x }; photos[i] = [T(pics[i]), d.naturalWidth ? T(d) : flat] };
    /* the photo is cut to the frame the way the page's own CSS cuts it (object-fit:cover, 60% 45%), and both ends of a move stay inside it */
    const pose = i => {
      const w = art.clientWidth / art.clientHeight, s = w > SHAPE ? [1, SHAPE / w] : [w / SHAPE, 1], M = MOVES[i % MOVES.length], e = clamp(times[i] / SHOT, 0, 1), go = mix(e, e * e * (3 - 2 * e), .6);
      const end = (v, z) => [...[0, 1].map(k => { const half = s[k] / v[2] / 2 + PAD; return half >= .5 ? .5 : clamp((1 - s[k]) * [.6, .45][k] + s[k] / 2 + v[k], half, 1 - half) }), v[2], z], a = end(M.from, M.z[0]), b = end(M.to, M.z[1]), [x, y, zoom, push] = a.map((v, k) => mix(v, b[k], go));
      U.t.value = photos[i][0]; U.d.value = photos[i][1]; U.s.value = s; U.c.value = [x, y, zoom, MID]; U.m.value = [px * .03 + Math.sin(clock * .5) * .012, py * .018 + Math.cos(clock * .41) * .006, push];
    };
    const room = () => { const w = g.drawingBufferWidth, h = g.drawingBufferHeight; if (held[0]?.width === w && held[0].height === h) return; for (const o of held) { g.deleteFramebuffer(o.buffer); g.deleteTexture(o.texture.texture) }
      held = [0, 1].map(() => { const texture = new O.Texture(g, { ...edge, width: w, height: h }), buffer = g.createFramebuffer(); texture.update(); R.bindFramebuffer({ target: g.FRAMEBUFFER, buffer }); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, texture.texture, 0); R.bindFramebuffer(); return { target: g.FRAMEBUFFER, buffer, texture, width: w, height: h } }) };
    const draw = () => { if (from < 0) { pose(at); R.render({ scene: view }); return } room(); [from, at].forEach((i, k) => { pose(i); R.render({ scene: view, target: held[k] }) }); W.a.value = held[0].texture; W.b.value = held[1].texture; W.ratio.value = held[0].width / held[0].height; W.progress.value = part; R.render({ scene: wipe }) };
    const size = () => { R.setSize(art.clientWidth, art.clientHeight); canvas.style.width = canvas.style.height = ''; draw() };
    const stop = () => { cancelAnimationFrame(raf); watch.disconnect(); deep = null; canvas.remove(); art.classList.remove('deep'); done?.() };
    const tick = now => {
      const dt = Math.min(.1, (now - prev) / 1000); prev = now; const go = moving();
      if (go) { clock += dt; times[at] += dt; if (from >= 0) times[from] += dt; for (let k = 0, w = 5, h = dt / 4; k < 4; k++) { vx += ((mx - px) * w * w - 2 * w * vx) * h; vy += ((my - py) * w * w - 2 * w * vy) * h; px += vx * h; py += vy * h } } // the view swings after the mouse like a weight on a spring
      if (from >= 0 && (part += dt * 1000 / SWEEP) >= 1) { from = -1; done(); done = null }
      draw();
      /* slower than about 22 frames a second: fewer pixels first. Still under 15 after that: the plain photos */
      sum += dt; if (++n >= 45) { const f = sum / n; n = sum = 0; if (!mast.dataset.keep) { if (low && f > .066) { stop(); return } if (!low && f > .045) { low = true; R.dpr = .7; size() } } }
      raf = go || from >= 0 ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (!raf && (moving() || from >= 0)) { prev = performance.now(); raf = requestAnimationFrame(tick) } }, watch = new ResizeObserver(size);
    mast.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = mast.getBoundingClientRect(); mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1) });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (deep) stop() });
    while (busy || !photos[at]) { await ready(at); if (busy) await new Promise(ok => setTimeout(ok, 200)) } // not in the middle of a change
    art.append(canvas); watch.observe(art); size(); canvas.animate([{ opacity: 0 }, { opacity: 1 }], 700).finished.then(() => { if (deep) art.classList.add('deep') }, () => {});
    deep = { ready, run, has: i => !!photos[i], sweep: (a, b) => new Promise(ok => { times[b] = 0; from = a; at = b; part = 0; done = ok; run() }), seek(s, x = 0, y = 0) { times[at] = s; px = mx = x; py = my = y; draw() } }; run();
  }

  async function show() {
    if (busy) return; busy = true; const from = at, to = (at + 1) % pics.length;
    const name = () => { credits.forEach((c, i) => c.classList.toggle('on', i === to)); tell() };
    const swap = () => pics.forEach((p, i) => { p.classList.toggle('was', i === from); p.classList.toggle('on', i === to); if (i === to) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true') });
    try {
      await load(to); art.classList.toggle('cut', still.matches);
      if (deep?.has(to) && !still.matches && !document.hidden) { const s = deep.sweep(from, to); setTimeout(name, SWEEP * .45); await s; swap() } else { at = to; swap(); name(); deep?.seek(0) }
      load((to + 1) % pics.length).catch(() => {});
    } catch { /* a photo that doesn't load leaves the current one up */ }
    busy = false; wait();
  }
  pause.addEventListener('click', () => { off = !off; pause.textContent = off ? 'Play' : 'Pause'; wait() });
  next.addEventListener('click', show); next.hidden = count.hidden = false; tell();
  const calm = () => { pause.hidden = still.matches; if (!still.matches && !setUp.asked) { setUp.asked = true; load(at).then(setUp).catch(() => {}) } wait() };
  still.addEventListener('change', calm); document.addEventListener('visibilitychange', wait);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wait() }).observe(art);
  calm(); window.__obMast = { seek: (...a) => deep?.seek(...a), get deep() { return !!deep } };
})();
