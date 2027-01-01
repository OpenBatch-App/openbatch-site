/* The pictures the OpenWidgets draw from their numbers: a joint plan, a drying forecast, a strength chart, a water gauge and a
   stacked order. The build uses them for the small samples on /widgets/, and each widget redraws its own as the numbers change.
   Every picture sits beside the same figures in words. */
(function (root, make) { typeof module === 'object' && module.exports ? module.exports = make() : root.OBDraw = make(); })(typeof self === 'undefined' ? this : self, () => {
  'use strict';
  const f = n => +n.toFixed(1), INK = 'var(--ink)', MUT = 'var(--mut)', LINE = 'var(--line)', EM = 'var(--em)', BLUE = '#7FB2C9', GOLD = '#E0A64E', RUST = '#B15A26', GREEN = 'light-dark(#2F665C,#5F958B)';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = (w, h, body) => `<svg viewBox="0 0 ${f(w)} ${f(h)}" aria-hidden="true" focusable="false">${body}</svg>`;
  const rect = (x, y, w, h, fill, more = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" style="fill:${fill}" ${more}/>`;
  const line = (x1, y1, x2, y2, c, w = 1, dash = '') => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" style="stroke:${c}" stroke-width="${w}"${dash && ` stroke-dasharray="${dash}"`} fill="none"/>`;
  const text = (x, y, s, { at = 'start', c = MUT, size = 14, bold = 500 } = {}) => `<text x="${f(x)}" y="${f(y)}" text-anchor="${at}" style="fill:${c}" font-size="${size}" font-weight="${bold}" font-family="Noto Sans,Arial,sans-serif">${esc(s)}</text>`;

  /* a slab from above, with its contraction joints, drawn to scale */
  const plan = (j, L, W, { w, h, labels }) => {
    const m = labels ? [30, 8, 10, 64] : [10, 10, 10, 10], k = Math.min((w - m[3] - m[1]) / L, (h - m[0] - m[2]) / W), sw = L * k, sh = W * k, x = m[3] + (w - m[3] - m[1] - sw) / 2, y = m[0] + (h - m[0] - m[2] - sh) / 2;
    let s = rect(x, y, sw, sh, '#CFCDC2', `rx="2" stroke="#123B32" stroke-width="2"`) + rect(x, y, sw / j.nx, sh / j.ny, '#BDEB73');
    const step = n => n > 120 ? Math.ceil(n / 120) : 1;
    for (let i = 1; i < j.nx; i += step(j.nx)) s += line(x + sw * i / j.nx, y, x + sw * i / j.nx, y + sh, '#123B32', 1.6);
    for (let i = 1; i < j.ny; i += step(j.ny)) s += line(x, y + sh * i / j.ny, x + sw, y + sh * i / j.ny, '#123B32', 1.6);
    if (labels) s += text(x + sw / 2, y - 10, labels[0], { at: 'middle', c: INK, bold: 700 }) + text(x - 10, y + sh / 2 + 5, labels[1], { at: 'end', c: INK, bold: 700 });
    return svg(w, h, s);
  };

  /* drying rate hour by hour against the limit */
  const bars = (hours, limit, { w, h, labels, unit = v => v.toFixed(2) }) => {
    const m = labels ? [26, 4, 46, 44] : [12, 10, 10, 10], top = Math.max(limit * 1.35, ...hours.map(x => x.rate)) * 1.02, bw = (w - m[3] - m[1]) / hours.length, y = v => h - m[2] - v / top * (h - m[0] - m[2]);
    let s = '';
    hours.forEach((x, i) => { const over = x.rate > limit + 1e-9, t = y(x.rate); s += rect(m[3] + i * bw + bw * .1, Math.min(t, h - m[2] - 2), bw * .8, Math.max(2, h - m[2] - t), over ? GOLD : GREEN, over ? `stroke="${RUST}" stroke-width="1.5"` : ''); });
    s += line(m[3], h - m[2], w - m[1], h - m[2], LINE) + line(m[3], y(limit), w - m[1], y(limit), INK, 2, '6 4');
    if (labels) {
      s += text(m[3] - 8, h - m[2] + 4, '0', { at: 'end' }) + text(m[3] - 8, y(limit) + 5, unit(limit), { at: 'end', c: INK, bold: 700 });
      const every = [3, 6, 12].find(n => n * bw > 46) || 12;
      hours.forEach((x, i) => { const cx = m[3] + (i + .5) * bw; if (x.hour % every === 0 && cx < w - 18) s += text(cx, h - m[2] + 19, x.label, { at: 'middle' }); if ((i === 0 && x.hour && (24 - x.hour) * bw > 84) || x.hour === 0) s += text(m[3] + i * bw, h - 5, x.day, { c: INK, bold: 700 }); });
    }
    return svg(w, h, s);
  };

  /* strength tests in order, the average of each three in a row, and the two limits */
  const chart = (r, tests, fc, { w, h, labels, unit = v => Math.round(v).toLocaleString('en-US') }) => {
    const m = labels ? [14, 14, 34, 56] : [14, 14, 14, 14], all = [...tests, r.floor, fc], lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .14 || 100, y = v => h - m[2] - (v - lo + pad) / (hi - lo + 2 * pad) * (h - m[0] - m[2]), n = tests.length, x = i => n === 1 ? (m[3] + w - m[1]) / 2 : m[3] + 10 + i / (n - 1) * (w - m[3] - m[1] - 20);
    let s = line(m[3], y(fc), w - m[1], y(fc), INK, 2) + line(m[3], y(r.floor), w - m[1], y(r.floor), RUST, 2, '6 4');
    const avg = r.threes.flatMap((v, i) => v === null ? [] : [`${f(x(i))} ${f(y(v))}`]);
    if (avg.length > 1) s += `<path d="M${avg.join('L')}" fill="none" style="stroke:${BLUE}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
    r.threes.forEach((v, i) => { if (v !== null) s += rect(x(i) - 5, y(v) - 5, 10, 10, r.under.includes(i) ? RUST : BLUE, 'stroke="#182523" stroke-width="1.5"'); });
    tests.forEach((v, i) => { s += r.low.includes(i) ? `<path d="M${f(x(i) - 6)} ${f(y(v) - 6)}l12 12m0 -12l-12 12" style="stroke:${RUST}" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${f(x(i))}" cy="${f(y(v))}" r="5.5" style="fill:#BDEB73" stroke="#123B32" stroke-width="2"/>`; });
    if (labels) {
      s += text(m[3] - 8, y(fc) + 5, unit(fc), { at: 'end', c: INK, bold: 700 }); if (Math.abs(y(r.floor) - y(fc)) > 16) s += text(m[3] - 8, y(r.floor) + 5, unit(r.floor), { at: 'end', c: INK });
      const every = Math.max(1, Math.ceil(n * 26 / (w - 70))); tests.forEach((_, i) => { if (i % every === 0) s += text(x(i), h - 10, i + 1, { at: 'middle' }); });
    }
    return svg(w, h, s);
  };

  /* where the water is, against the most the load can hold */
  const gauge = (r, { w, h }) => {
    const top = Math.max(r.limit, r.total) * 1.06, parts = [[r.plant + Math.min(0, r.onAggs), BLUE], [Math.max(0, r.onAggs), GREEN], [r.added, GOLD]], y = h * .32, bh = h * .36; let x = 0, s = rect(0, y, w, bh, LINE, 'rx="4"');
    for (const [v, c] of parts) { s += rect(x, y, v / top * w, bh, c); x += v / top * w; }
    const at = r.limit / top * w; return svg(w, h, s + line(at, y - h * .1, at, y + bh + h * .1, INK, 4));
  };

  /* an order as a stack of its parts */
  const stack = (sizes, { w, h }) => {
    const sum = sizes.reduce((a, b) => a + b, 0) || 1, shade = [GREEN, '#9DB7A6', BLUE, GOLD, '#C9BE9F']; let x = 0;
    return svg(w, h, sizes.map((v, i) => { const a = v / sum * w, s = rect(x, 0, a, h, i === sizes.length - 1 ? '#BDEB73' : shade[i % shade.length], 'stroke="var(--sf)" stroke-width="2"'); x += a; return s; }).join(''));
  };
  /* one bar split into named parts, [amount, color]; mark draws a line at that amount */
  const split = (parts, { w, h, mark }) => {
    const top = Math.max(mark || 0, parts.reduce((a, p) => a + p[0], 0)) * (mark ? 1.02 : 1) || 1, y = mark ? h * .14 : 0, bh = h - 2 * y; let x = 0, s = '';
    for (const [v, c] of parts) { s += rect(x, y, v / top * w, bh, c, 'stroke="var(--sf)" stroke-width="2"'); x += v / top * w; }
    return svg(w, h, s + (mark ? line(mark / top * w, 0, mark / top * w, h, INK, 4) : ''));
  };

  /* readings over time, a lane for each kind so different tests never share a scale. Dots only: nothing is drawn between readings. */
  const lanes = (t, { w, labels, names = {}, unit = (k, v) => v }) => {
    const m = labels ? [8, 26, 34, 14] : [14, 18, 14, 18], lane = labels ? 92 : (200 - 28) / t.series.length, h = m[0] + lane * t.series.length + m[2], end = Math.max(30, ...t.list.map(r => r.min)), x = v => m[3] + 8 + v / end * (w - m[3] - m[1] - 16), COLOR = { slump: GREEN, flow: BLUE, air: GOLD, temp: RUST };
    const halo = s => s.replace('<text ', '<text paint-order="stroke" stroke="var(--sf)" stroke-width="5" stroke-linejoin="round" ');
    let s = t.added.map(r => line(x(r.min), m[0], x(r.min), h - m[2], INK, 1.5, '5 4')).join('');
    t.series.forEach(({ k, pts }, i) => {
      const y0 = m[0] + i * lane, v = pts.map(p => p[k]), lo = Math.min(...v), hi = Math.max(...v), top = y0 + (labels ? 46 : 16), low = y0 + lane - (labels ? 14 : 16), y = n => hi === lo ? (top + low) / 2 : low - (n - lo) / (hi - lo) * (low - top);
      s += line(m[3], y0 + lane, w - m[1] + 12, y0 + lane, LINE); if (labels) s += text(m[3], y0 + 18, names[k], { c: INK, bold: 700 });
      let was = -99; pts.forEach(p => { const px = x(p.min), py = y(p[k]); s += `<circle cx="${f(px)}" cy="${f(py)}" r="${labels ? 6 : 9}" style="fill:${COLOR[k]}" stroke="var(--ink)" stroke-width="1.5"/>`; if (labels && px - was > 44) { s += halo(text(px, py - 11, unit(k, p[k]), { at: px < 40 ? 'start' : px > w - 50 ? 'end' : 'middle', c: INK, bold: 700 })); was = px; } });
    });
    if (labels) { const step = [5, 10, 15, 30, 60, 120, 240, 480].find(n => end / n * 46 < w - 60) || 480; for (let n = 0; n <= end; n += step) s += text(x(n), h - 12, n === 0 ? '0' : n, { at: 'middle' }); s += text(w, h - 12, 'min', { at: 'end' }); }
    return svg(w, h, s);
  };
  /* readings against time. pts are [x, y], null breaks the line; a series with line: false shows dots only. lines are levels drawn across, [y, label, color].
     ticks are [x, label]. bands are stretches of time shaded behind, [from, to, color]. */
  const graph = ({ series, lines = [], ticks = [], bands = [], lo, hi, end }, { w, h, labels, unit = v => Math.round(v) }) => {
    const m = labels ? [14, 14, 34, 58] : [14, 14, 14, 14], ys = [...series.flatMap(s => s.pts.filter(Boolean).map(p => p[1])), ...lines.map(l => l[0])], a = lo ?? Math.min(...ys), b = hi ?? Math.max(...ys), pad = lo === undefined ? (b - a) * .1 || 5 : 0, top = b + ((b - a) * .1 || 5), low = a - pad, far = end ?? Math.max(1e-6, ...series.flatMap(s => s.pts.filter(Boolean).map(p => p[0])));
    const x = v => m[3] + v / far * (w - m[3] - m[1]), y = v => h - m[2] - (v - low) / (top - low) * (h - m[0] - m[2]);
    let s = bands.map(([p, q, c]) => rect(x(p), m[0], x(q) - x(p), h - m[0] - m[2], c)).join('') + line(m[3], h - m[2], w - m[1], h - m[2], LINE);
    if (labels) { const n = 4, raw = (top - low) / n, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(k => k * mag).find(k => k >= raw) || raw; for (let v = Math.ceil(low / step) * step; v <= top; v += step) { if (lines.some(l => Math.abs(y(l[0]) - y(v)) < 15)) continue; s += line(m[3], y(v), w - m[1], y(v), LINE) + text(m[3] - 8, y(v) + 5, unit(v), { at: 'end' }); } }
    for (const [v, name, c] of lines) s += line(m[3], y(v), w - m[1], y(v), c || INK, 2, '6 4') + (labels ? text(m[3] - 8, y(v) + 5, name, { at: 'end', c: INK, bold: 700 }) : '');
    for (const { pts, c, line: draw = true, dots, size = 4 } of series) { if (draw) { let d = '', up = true; for (const p of pts) { if (!p) { up = true; continue; } d += `${up ? 'M' : 'L'}${f(x(p[0]))} ${f(y(p[1]))}`; up = false; } s += `<path d="${d}" fill="none" style="stroke:${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`; } if (dots) s += pts.filter(Boolean).map(p => `<circle cx="${f(x(p[0]))}" cy="${f(y(p[1]))}" r="${size}" style="fill:${c}" stroke="var(--ink)" stroke-width="1.2"/>`).join(''); }
    if (labels) { let was = -99; for (const [v, name] of ticks) { const px = x(v); if (px - was < 52 || px > w - 10) continue; s += text(px, h - 10, name, { at: px < m[3] + 20 ? 'start' : px > w - 34 ? 'end' : 'middle' }); was = px; } }
    return svg(w, h, s);
  };
  /* a slope from the side. Steepened to be seen, so the numbers carry the answer */
  const ramp = (r, { w, h, labels }) => {
    const x0 = labels ? 20 : 30, x1 = w - (labels ? 92 : 30), rise = r.fall > 0 ? Math.min(h * .5, h * .12 + r.pct * h * .02) : 0, base = labels ? rise + 34 : h - 34, y0 = base - rise; if (labels) h = base + 46;
    let s = `<path d="M${x0} ${f(y0)}L${x1} ${f(base)}V${f(base + 16)}H${x0}z" fill="#CFCDC2" stroke="#123B32" stroke-width="2" stroke-linejoin="round"/><path d="M${x0} ${f(y0)}L${x1} ${f(base)}" stroke="#7FA947" stroke-width="5" stroke-linecap="round"/>` + line(x0, y0, x1, y0, INK, 1.5, '6 4') + line(x1 + 10, y0, x1 + 10, base, INK, 2);
    if (labels) s += text((x0 + x1) / 2, y0 - 12, labels[0], { at: 'middle', c: INK, bold: 700 }) + text(x1 + 18, (y0 + base) / 2 + 5, labels[1], { c: INK, bold: 700 }) + text((x0 + x1) / 2, h - 8, labels[2], { at: 'middle' });
    return svg(w, h, s);
  };
  return { graph, ramp, plan, bars, chart, gauge, stack, split, lanes };
});
