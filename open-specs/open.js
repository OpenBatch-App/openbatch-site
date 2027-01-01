/* OpenSpecs: moves the three pictures under "That's the Open in OpenSpecs", drawn in src/_data/specOpen.js. Anime.js 5 (MIT, the copy in start-scene/vendor/) holds the timing.
   Each plays once, one after another, when it comes on screen, and ends exactly on the picture the page was built with; pointing at one, or tapping it, plays it again. Nothing loops and each is under
   five seconds, so there is no pause button. Without this script, or with reduced motion, the finished pictures stay still. */
(() => {
  const box = document.getElementById('osOpen'); if (!box || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ANIME = new URL('../start-scene/vendor/anime.esm.min.js', document.currentScript?.src || new URL('/open-specs/open.js', location.href)).href;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = p => p * p * (3 - 2 * p), at = (t, a, b) => ease(clamp((t - a) / (b - a))), mix = (a, b, p) => a + (b - a) * p, f = n => Math.round(n * 100) / 100;
  /* settles a little past its place and comes back */
  const land = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p === 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2; };
  const see = (e, o) => e.setAttribute('opacity', f(clamp(o))), put = (e, x, y, sx = 1, sy = sx, r = 0) => e.setAttribute('transform', `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${sx === 1 && sy === 1 ? '' : ` scale(${f(sx)} ${f(sy)})`}`);
  const draw = (e, p) => { e.style.strokeDasharray = p < 1 ? `${f(p * 100)} 200` : ''; e.style.visibility = p > 0 ? '' : 'hidden'; };
  const path = (k, t) => { let i = k.findIndex(p => p[0] > t); if (i < 0) return k[k.length - 1].slice(1); if (!i) return k[0].slice(1); const a = k[i - 1], b = k[i], p = ease((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], p)); };

  const PLAY = {
    /* a finding arrives, and its source comes off the shelf, turns to face us and is named on the finding */
    sources: { len: 3.9, frame($, t) {
      const inn = land(t, .1, .75); put($.slip, mix(-190, 0, inn), 0);
      const up = at(t, .9, 1.35), turn = at(t, 1.35, 2.05), fwd = at(t, 1.3, 2.3);
      see($.spine, t < 1.36 ? 1 : 0); put($.spine, 0, -12 * up);
      see($.book, t < 1.35 ? 0 : 1); const sx = mix(.21, 1, turn), s = mix(.72, 1, fwd); put($.book, mix(245, 228, fwd), mix(60, 41, fwd) - 10 * Math.sin(Math.PI * fwd), sx * mix(.95, 1, fwd), s);
      see($.shade, .3 * fwd); [11, 12].forEach((n, i) => put($['sp' + n], (i ? 1 : -1) * 2 * Math.sin(Math.PI * at(t, .85, 1.6)), 0));
      draw($.tie, at(t, 2.4, 2.95)); see($.tip, t > 2.88 ? 1 : 0); see($.src, at(t, 3, 3.5)); } },
    /* the cover sheet turns up over the clip, and the glass goes down what was under it */
    rules: { len: 4.7, frame($, t) {
      const p = at(t, .35, 1.25), sy = mix(1, -.45, p); see($.front, sy > 0 ? 1 : 0); see($.sheet, 1 - clamp((p - .78) / .22)); $.sheet.setAttribute('transform', `translate(0 ${f(62 * (1 - sy))}) scale(1 ${f(sy)})`);
      const [x, y] = path([[0, 82, 124], [1.05, 82, 124], [1.65, 300, 96], [2.3, 300, 134], [2.95, 300, 172], [3.15, 300, 172], [4.2, 82, 124]], t); put($.lens, x, y);
      see($.seen, 1 - at(t, 1.05, 1.25) + at(t, 3.95, 4.3)); [1.35, 2.05, 2.7].forEach((a, i) => { see($['row' + i], at(t, a, a + .35)); put($['row' + i], mix(-8, 0, at(t, a, a + .4)), 0); }); } },
    /* three people send notes, and the rule is put right in pen */
    correction: { len: 4.8, frame($, t) {
      [[58, 46], [64, 106], [57, 166]].forEach(([x, y], i) => { const q = land(t, .1 + i * .3, .65 + i * .3); put($['n' + i], mix(-70, x, q), mix(y + 24, y, q), 1, 1, (1 - q) * -14); });
      const s = at(t, 1.5, 1.85), c = at(t, 2, 2.2), w = clamp((t - 2.35) / 1.45); draw($.strike, s); draw($.caret, c);
      const L = $.word._len ||= $.word.getTotalLength(); $.word.style.strokeDasharray = w < 1 ? `${f(w * L)} ${f(L * 2)}` : ''; $.word.style.visibility = w > 0 ? '' : 'hidden';
      let x, y; if (t < 1.5) [x, y] = path([[0, 292, 196], [1, 292, 196], [1.5, 233, 112]], t); else if (t < 1.85) [x, y] = [mix(233, 279, s), mix(112, 108, s)]; else if (t < 2.35) [x, y] = path([[1.85, 279, 108], [2, 251, 128], [2.1, 256, 120], [2.2, 261, 128], [2.35, 233.9, 92.5]], t);
      else if (w < 1) { const q = $.word.getPointAtLength(w * L); [x, y] = [233 + q.x * .86, 97 + q.y * .86]; } else [x, y] = path([[3.8, 320.6, 92.5], [4.5, 292, 196]], t);
      put($.pen, x, y); const d = land(t, 4.05, 4.5); see($.done, at(t, 4, 4.2)); put($.done, 0, mix(8, 0, d)); } }
  };
  const all = [...box.querySelectorAll('[data-open]')].map(el => { const $ = {}; el.querySelectorAll('[data-k]').forEach(e => $[e.dataset.k] = e); return { el, $, ...PLAY[el.dataset.open] }; });
  let anime, queue = Promise.resolve();
  const play = s => { if (!anime || s.on) return Promise.resolve(); s.on = true; const c = { t: 0 }; return new Promise(done => anime.animate(c, { t: s.len, duration: s.len * 1000, ease: 'linear', onUpdate: () => s.frame(s.$, c.t), onComplete: () => { s.frame(s.$, s.len); s.on = false; done(); } })); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const near = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; near.disconnect();
    import(ANIME).then(m => { anime = m; const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); const s = all.find(s => s.el === e.target); queue = queue.then(() => { play(s); return wait(1100); }); }), { threshold: .6 });
      all.forEach(s => { const r = s.el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) return; s.frame(s.$, 0); seen.observe(s.el); });
      all.forEach(s => { const li = s.el.closest('li'); li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(s); }); s.el.addEventListener('click', () => play(s)); }); }).catch(() => {}); }, { rootMargin: '700px' });
  near.observe(box); box._scenes = all;
})();
