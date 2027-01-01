/* Map OpenNews: turns the list of placed stories into a globe that visits each one.
   The map code (d3-geo) and the shapes (world-atlas) load only when the globe is near the screen. */
(() => {
  const box = document.getElementById('onGlobe'); if (!box || !window.IntersectionObserver) return;
  const cv = box.querySelector('canvas'), cx = cv.getContext('2d'), list = document.getElementById('onPlaces'), items = [...list.children], ctl = box.querySelector('.on-turn'), hold = ctl.querySelector('[data-hold]'), count = ctl.querySelector('span');
  const met = {}, at = items.map(li => { /* stories from one place sit side by side, so each has a dot to see and tap */
    const k = li.dataset.lon + ',' + li.dataset.lat, n = met[k] = (met[k] ?? -1) + 1; return [+li.dataset.lon - n * 1.8, +li.dataset.lat] }), still = matchMedia('(prefers-reduced-motion: reduce)');
  let G, land, borders, grid, proj, path, W = 0, H = 0, i = 0, rot = at[0], play = !still.matches && items.length > 1, seen = false, over = false, raf = 0, timer = 0, drag = null;
  const load = () => Promise.all([new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/opennews/globe/geo.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) }), fetch('/opennews/globe/world.json').then(r => { if (!r.ok) throw r.status; return r.json() })]).then(([, w]) => start(w)).catch(() => {}); /* the list stays if either file fails */
  function start(w) {
    G = window.OnGeo; land = G.feature(w, w.objects.land); borders = G.mesh(w, w.objects.countries, (a, b) => a !== b); grid = G.geoGraticule10();
    proj = G.geoOrthographic().precision(.4); path = G.geoPath(proj, cx);
    box.classList.add('on'); ctl.hidden = items.length < 2; name(); face(); new ResizeObserver(size).observe(box); size(); arm();
  }
  function size() {
    const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  function draw() {
    const phone = W < 560, R = phone ? W * .62 : Math.min(H * .86, W * .5), x = phone ? W / 2 : W * .76, y = phone ? W * .62 + 30 : H * .6;
    proj.scale(R).translate([x, y]).rotate([-rot[0] - (phone ? 6 : 7), -rot[1] + (phone ? 6 : 4)]); cx.clearRect(0, 0, W, H);
    const paint = (g, fill, line) => { cx.beginPath(); path(g); if (fill) { cx.fillStyle = fill; cx.fill() } if (line) { cx.strokeStyle = line; cx.lineWidth = 1; cx.stroke() } };
    const glow = (r0, stops) => { const g = cx.createRadialGradient(x - R * .33, y - R * .38, R * r0, x, y, R); stops.forEach((c, n) => g.addColorStop(n, c)); return g };
    paint({ type: 'Sphere' }, glow(.1, ['#1d5244', '#0f332a'])); paint(grid, 0, 'rgba(255,255,255,.07)'); paint(land, '#8FB3A2'); paint(borders, 0, '#17453a');
    paint({ type: 'Sphere' }, glow(.35, ['rgba(6,22,17,0)', 'rgba(6,22,17,.62)']), 'rgba(189,235,115,.35)');
    if (phone) { const g = cx.createLinearGradient(0, H * .42, 0, H * .62); g.addColorStop(0, 'rgba(11,38,32,0)'); g.addColorStop(1, 'rgba(11,38,32,.92)'); cx.fillStyle = g; cx.fillRect(0, H * .42, W, H) }
    else { const g = cx.createLinearGradient(W * .24, 0, W * .6, 0); g.addColorStop(0, '#0B2620'); g.addColorStop(.45, 'rgba(11,38,32,.86)'); g.addColorStop(1, 'rgba(11,38,32,0)'); cx.fillStyle = g; cx.fillRect(W * .2, 0, W * .8, H) } /* keeps a long headline clear of the globe's edge */
    const dot = (p, r, c) => { cx.beginPath(); cx.arc(p[0], p[1], r, 0, 7); cx.fillStyle = c; cx.fill(); cx.strokeStyle = '#0B2620'; cx.lineWidth = 1.5; cx.stroke() };
    at.forEach((p, n) => { if (n !== i && front(p)) dot(proj(p), 5, '#fff') });
    if (front(at[i])) { const p = proj(at[i]); cx.beginPath(); cx.arc(p[0], p[1], 13, 0, 7); cx.strokeStyle = '#BDEB73'; cx.lineWidth = 2; cx.stroke(); dot(p, 7, '#BDEB73') }
  }
  const front = p => G.geoDistance(p, proj.invert(proj.translate())) < 1.5;
  function name() { items.forEach((li, n) => { li.hidden = n !== i }); count.textContent = `${i + 1} of ${items.length}` }
  function go(n) {
    i = (n + items.length) % items.length; name(); cancelAnimationFrame(raf);
    const f = G.geoInterpolate(rot, at[i]), T = still.matches ? 0 : 900 + G.geoDistance(rot, at[i]) * 900; let t0;
    if (!T) { rot = at[i]; draw() } else raf = requestAnimationFrame(function turn(t) { t0 ??= t; const u = Math.min(1, (t - t0) / T); rot = f(u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2); draw(); if (u < 1) raf = requestAnimationFrame(turn) });
    arm();
  }
  /* it moves on by itself only while it is on screen and nobody is reading or using it */
  function arm() { clearTimeout(timer); if (G && play && seen && !over && !drag && !document.hidden) timer = setTimeout(() => go(i + 1), 6500) }
  function face() { hold.setAttribute('aria-label', play ? 'Pause the globe' : 'Play the globe'); hold.querySelector('path').setAttribute('d', play ? 'M7 4v12M13 4v12' : 'M7 4l8 6-8 6z'); list.setAttribute('aria-live', play ? 'off' : 'polite') }
  hold.onclick = () => { play = !play; face(); arm() };
  ctl.querySelectorAll('[data-turn]').forEach(b => { b.onclick = () => { play = false; face(); go(i + +b.dataset.turn) } });
  for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) list.addEventListener(e, () => { over = v; arm() });
  document.addEventListener('visibilitychange', arm);
  cv.addEventListener('pointerdown', e => { if (!G) return; drag = { x: e.clientX, y: e.clientY, rot, far: false }; cancelAnimationFrame(raf); clearTimeout(timer); cv.setPointerCapture(e.pointerId) });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) drag.far = true; if (drag.far) { rot = [drag.rot[0] - dx * .3, Math.max(-80, Math.min(80, drag.rot[1] + dy * .3))]; draw() } });
  cv.addEventListener('pointerup', e => { /* a tap on a dot opens that story's headline */
    if (!drag) return; const tap = !drag.far; drag = null;
    if (tap) { const r = cv.getBoundingClientRect(), d = at.map(p => { if (!front(p)) return 1e9; const q = proj(p); return Math.hypot(q[0] - e.clientX + r.left, q[1] - e.clientY + r.top) }), n = d.indexOf(Math.min(...d)); if (d[n] < 22) { play = false; face(); return go(n) } }
    arm() });
  cv.addEventListener('pointercancel', () => { drag = null; arm() });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; arm() }, { threshold: .3 }).observe(box);
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load() } }, { rootMargin: '600px' }); near.observe(box);
})();
