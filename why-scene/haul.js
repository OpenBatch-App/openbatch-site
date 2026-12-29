/* The haul-distance chart as a piece of SVG text, so the page, the slide and the PDF all draw the same picture.
   Colors come from the CSS around it (.hl-*). miles: where the marker stands. */
(root => {
  const sums = typeof module === 'object' && module.exports ? require('./sums.js') : root.__obWhySums, MAX = 90, LO = 180, HI = 260;
  function chart({ w = 900, h = 440, miles = 45, size = 15, marker = true }) {
    const r = sums.haul(miles), small = w < 560, L = size * 2.9, R = w - (small ? 10 : size * 10.4), T = size * 2.6, B = h - size * 3.6, x = m => L + (R - L) * m / MAX, y = v => B - (B - T) * (v - LO) / (HI - LO), n = v => v.toFixed(1), t = (X, Y, s, c = '', a = '') => `<text x="${n(X)}" y="${n(Y)}" class="${c}" ${a}>${s}</text>`;
    const at = m => sums.haul(m).ready, end = Math.min(MAX, (HI - r.base) / r.perMile), low = miles < r.tie, my = r.ready, up = Math.abs(y(my) - y(r.site)) < size * 1.7;
    let s = `<g class="hl-grid">`; for (const v of [180, 200, 220, 240, 260]) s += `<path d="M${n(L)} ${n(y(v))}H${n(R)}"/>`; s += '</g>';
    for (const v of [180, 200, 220, 240, 260]) s += t(L - 9, y(v) + size * .34, v, 'hl-ax', 'text-anchor="end"'); for (const m of small ? [0, 30, 60, 90] : [0, 15, 30, 45, 60, 75, 90]) s += t(x(m), B + size * 1.5, m, 'hl-ax', 'text-anchor="middle"');
    s += t(0, size, 'kg CO₂e per yd³, through delivery', 'hl-ax') + t((L + R) / 2, h - size * .5, 'One-way ready-mix haul, miles', 'hl-ax', 'text-anchor="middle"');
    /* where each route is lower */
    s += `<path class="hl-fill rm" d="M${n(x(0))} ${n(y(at(0)))}L${n(x(r.tie))} ${n(y(r.site))}H${n(x(0))}Z"/><path class="hl-fill os" d="M${n(x(r.tie))} ${n(y(r.site))}L${n(x(end))} ${n(y(at(end)))}V${n(y(r.site))}Z"/>`;
    s += `<path class="hl-line os" d="M${n(x(0))} ${n(y(r.site))}H${n(x(MAX))}"/><path class="hl-line rm" d="M${n(x(0))} ${n(y(at(0)))}L${n(x(end))} ${n(y(at(end)))}"/>`;
    s += small ? t(x(90), y(at(80)) - size * 1.9, 'Ready-mix', 'hl-name', 'text-anchor="end"') + t(x(90), y(r.site) + size * 1.5, 'Mixed on site', 'hl-name', 'text-anchor="end"') : t(x(end) + 12, y(at(end)) + size * .34, 'Ready-mix', 'hl-name') + t(x(90) + 12, y(r.site) + size * .34, 'Mixed on site', 'hl-name');
    s += `<path class="hl-tie" d="M${n(x(r.tie))} ${n(y(r.site))}V${n(B)}"/><circle class="hl-dot" cx="${n(x(r.tie))}" cy="${n(y(r.site))}" r="${n(size * .42)}"/>` ; const left = marker && miles > r.tie && x(miles) < x(r.tie) + size * 9; s += t(x(r.tie) + (left ? -8 : 8), B - size * .7, `Equal at ${r.tie.toFixed(1)} mi`, 'hl-tl', left ? 'text-anchor="end"' : '');
    if (marker) { s += `<path class="hl-now" d="M${n(x(miles))} ${n(T - size * .4)}V${n(B)}"/><circle class="hl-pt rm" cx="${n(x(miles))}" cy="${n(y(my))}" r="${n(size * .5)}"/><circle class="hl-pt os" cx="${n(x(miles))}" cy="${n(y(r.site))}" r="${n(size * .5)}"/>` }
    return { svg: `<svg class="hl" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="font-size:${size}px" aria-hidden="true" focusable="false">${s}</svg>`, toMiles: X => Math.max(0, Math.min(MAX, (X - L) / (R - L) * MAX)), r, low, up } }
  function words(miles) { const r = sums.haul(miles), d = r.ready - r.site, a = Math.abs(d).toFixed(1), m = `${miles} mile${+miles === 1 ? '' : 's'}`;
    return Math.abs(d) < .37 ? `At ${m}, the two routes are about even.` : `At ${m}, ${d < 0 ? 'ready-mix' : 'mixing on site'} is lower by ${a} kg CO₂e per yd³.` }
  const api = { chart, words, MAX }; if (typeof module === 'object' && module.exports) module.exports = api; else root.__obHaul = api;
})(typeof window === 'object' ? window : globalThis);
