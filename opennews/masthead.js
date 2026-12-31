/* Draws the OpenNews masthead: a jobsite photograph as dots (opennews/masthead/stipple.js) that settle into place once, from left to right like a screed. */
(() => {
  const c = document.getElementById('onArt'), art = window.onStipple;
  if (!c || !art) return;
  const raw = Uint8Array.from(atob(art.d), x => x.charCodeAt(0)), v = new DataView(raw.buffer), n = raw.length / 6, g = c.getContext('2d');
  const X = new Float32Array(n), Y = new Float32Array(n), R = new Float32Array(n), late = new Float32Array(n), groups = [[], []];
  for (let i = 0; i < n; i++) { X[i] = v.getUint16(i * 6, true) / 65535 * art.w; Y[i] = v.getUint16(i * 6 + 2, true) / 65535 * art.h; R[i] = raw[i * 6 + 4] / 255 * 2.35; late[i] = X[i] / art.w * .62 + (i * .618 % 1) * .12; groups[raw[i * 6 + 5]].push(i) }
  let scale, dx, dy, dpr;
  const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); const w = c.clientWidth, h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; scale = Math.max(w / art.w, h / art.h) * dpr; dx = c.width - art.w * scale; dy = (c.height - art.h * scale) * .55 };
  const draw = t => { /* t runs from 0 to 1; at 1 every dot is in place */
    g.clearRect(0, 0, c.width, c.height);
    groups.forEach((list, k) => {
      g.fillStyle = k ? '#BDEB73' : '#DCE7E0'; g.beginPath();
      for (const i of list) {
        const p = t >= 1 ? 1 : Math.min(1, Math.max(0, (t - late[i]) / .26)); if (!p) continue;
        const e = 1 - (1 - p) ** 3, r = R[i] * scale * e, x = X[i] * scale + dx, y = (Y[i] - (1 - e) * 46) * scale + dy;
        if (p < 1) g.rect(x - r, y - r, r * 2, r * 2); else { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832) }
      }
      g.fill();
    });
  };
  let done = matchMedia('(prefers-reduced-motion: reduce)').matches, start = 0;
  const step = now => { start ||= now; const t = (now - start) / 1900; draw(t); if (t < 1) requestAnimationFrame(step); else done = true };
  fit(); if (done) draw(1); else requestAnimationFrame(step);
  new ResizeObserver(() => { if (Math.abs(c.width - c.clientWidth * dpr) < 1 && Math.abs(c.height - c.clientHeight * dpr) < 1) return; fit(); if (done) draw(1) }).observe(c);
})();
