/* The OpenNews masthead turns through this week's six projects, each photo with its own credit. The page picks the six (src/pages/opennews.njk) from src/_data/opennewsPhotos.json.
   A band of light carries one photo to the next (opennews/gl/light-wipe.js); without WebGL they fade.
   A photo loads just before it is needed. It holds still when paused, out of sight or in another tab; with reduced motion only the Next project button changes it, with no effect. */
(() => {
  const mast = document.querySelector('.on-mast'); if (!mast) return;
  const art = mast.querySelector('.on-art'), pics = [...art.querySelectorAll('img')], credits = [...mast.querySelectorAll('.on-credit p')], pause = mast.querySelector('[data-pause]'), next = mast.querySelector('[data-next]'), count = mast.querySelector('[data-count]');
  if (pics.length < 2) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), HOLD = 9000, SWEEP = 1700; let at = 0, off = false, seen = true, busy = false, timer = 0;
  const load = i => { const p = pics[i]; if (p.dataset.src) { if (p.dataset.srcset) p.srcset = p.dataset.srcset; p.src = p.dataset.src; delete p.dataset.src; delete p.dataset.srcset } return p.decode() };
  const wait = () => { clearTimeout(timer); const run = !off && seen && !document.hidden && !still.matches; art.classList.toggle('held', !run); if (run) timer = setTimeout(show, HOLD) };
  const tell = () => { count.textContent = `${at + 1} of ${pics.length} this week` };

  let gl, sweep = null;
  function setUp() {
    const canvas = document.createElement('canvas'), fx = window.OBLightWipe; gl = fx && canvas.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return;
    const part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s }, prog = gl.createProgram();
    /* each photo is cut to the frame the way the page's own CSS cuts it (object-fit:cover, 60% 45%), at the size it had grown to */
    gl.attachShader(prog, part(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 at;void main(){at=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, part(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 at;uniform sampler2D a,b;uniform float progress,ratio,grown;
      vec4 cut(sampler2D t,vec2 v,float z){v=(v-.5)/z+.5;float r=${2000 / 960};vec2 s=ratio>r?vec2(1.,r/ratio):vec2(ratio/r,1.);return texture2D(t,vec2((1.-s.x)*.6,(1.-s.y)*.55)+v*s);}
      vec4 getFromColor(vec2 v){return cut(a,v,grown);}vec4 getToColor(vec2 v){return cut(b,v,1.);}
      ${fx.glsl}
      void main(){gl_FragColor=transition(at);}`));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);  
    const u = n => gl.getUniformLocation(prog, n), slot = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2fv(u('direction'), fx.direction); gl.uniform1f(u('width'), fx.width); gl.uniform1f(u('intensity'), fx.intensity); gl.uniform3fv(u('color'), fx.color); gl.uniform1i(u('b'), 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v) }
    canvas.hidden = true; canvas.setAttribute('aria-hidden', 'true'); art.append(canvas);
    sweep = (from, to, swap) => new Promise(done => {
      const scale = Math.min(1.5, devicePixelRatio || 1), w = art.clientWidth, h = art.clientHeight; canvas.width = w * scale; canvas.height = h * scale; gl.viewport(0, 0, canvas.width, canvas.height);
      [from, to].forEach((p, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, p) });
      gl.uniform1f(u('ratio'), w / h); gl.uniform1f(u('grown'), new DOMMatrix(getComputedStyle(from).transform).a || 1);
      let start = 0; const step = now => {
        start ||= now; const t = Math.min(1, (now - start) / SWEEP); gl.uniform1f(u('progress'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.hidden = false;
        if (t < 1 && !gl.isContextLost()) requestAnimationFrame(step); else { swap(); requestAnimationFrame(() => { canvas.hidden = true; done() }) }
      }; requestAnimationFrame(step);
    });
  }

  async function show() {
    if (busy) return; busy = true; const from = at, to = (at + 1) % pics.length;
    const name = () => { credits.forEach((c, i) => c.classList.toggle('on', i === to)); at = to; tell() };
    const swap = () => pics.forEach((p, i) => { p.classList.toggle('was', i === from); p.classList.toggle('on', i === to); if (i === to) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true') });
    try {
      await load(to); if (gl === undefined && !still.matches) { try { setUp() } catch { gl = null } }
      const light = sweep && !still.matches && !document.hidden; art.classList.toggle('cut', !!light || still.matches);
      if (light) { const s = sweep(pics[from], pics[to], swap); setTimeout(name, SWEEP * .45); await s } else swap();
      if (at !== to) name(); load((to + 1) % pics.length).catch(() => {});
    } catch { /* a photo that doesn't load leaves the current one up */ }
    busy = false; wait();
  }
  pause.addEventListener('click', () => { off = !off; pause.textContent = off ? 'Play' : 'Pause'; wait() });
  next.addEventListener('click', show); next.hidden = count.hidden = false; tell();
  const calm = () => { pause.hidden = still.matches; wait() };
  still.addEventListener('change', calm); document.addEventListener('visibilitychange', wait);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wait() }).observe(art);
  calm();
})();
