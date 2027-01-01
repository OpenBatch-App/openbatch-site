/* The small pictures beside each widget on /widgets/. The build draws them from made-up sample numbers with the widgets' own sums. */
const M = require('./math.js'), D = require('./draw.js');
const box = { w: 300, h: 200 }, wrap = body => `<svg viewBox="0 0 300 200" aria-hidden="true" focusable="false">${body}</svg>`;
const bar = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="fill:${fill}" ${more}/>`, word = (x, y, s, size = 22, c = 'var(--ink)', at = 'middle') => `<text x="${x}" y="${y}" text-anchor="${at}" font-family="Noto Sans,Arial,sans-serif" font-weight="800" font-size="${size}" style="fill:${c}">${s}</text>`;
const inside = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const SAMPLES = {
  'pour-count': () => { const r = M.pour({ parts: [{ shape: 'slab', a: 30, b: 20, c: 4, qty: 1 }, { shape: 'footing', a: 100, b: 24, c: 12, qty: 1 }, { shape: 'round', a: 24, b: 8, qty: 4 }], extra: 8, truck: 10, bag: .6 }); return wrap(word(150, 78, `${r.order} yd³`, 40) + inside(D.stack([...r.each, r.order - r.plan], { w: 250, h: 48 }), 25, 110, 250, 48)); },
  'joint-plan': () => D.plan(M.joints({ length: 60, width: 36, thick: 4, times: 30 }), 60, 36, box),
  'ticket-water': () => { const r = M.water({ cement: 5640, batched: 200, aggs: [{ wet: 13125, moist: 5, absorb: 1 }, { wet: 18000, moist: 1, absorb: .8 }], truck: 10, max: .45, yards: 10 }); return wrap(word(150, 78, `${r.ratio.toFixed(2)} of 0.45`, 36) + inside(D.gauge(r, { w: 250, h: 90 }), 25, 88, 250, 90)); },
  'surface-watch': () => D.bars(Array.from({ length: 24 }, (_, h) => { const s = Math.sin((h - 9) / 24 * 2 * Math.PI); return { hour: h, rate: M.drying({ tc: 82, ta: 74 + 13 * s, rh: 52 - 24 * s, wind: 7 + 5 * s }) }; }), .2, box),
  'break-check': () => { const t = [4380, 4610, 4240, 4520, 4150, 3760, 4330, 4690, 4560]; return D.chart(M.breaks({ tests: t, fc: 4000 }), t, 4000, box); },
  'site-reach': () => wrap(word(150, 78, '1 hr 24 min', 36) + bar(25, 112, 30, 44, '#7FB2C9') + bar(55, 112, 160, 44, 'light-dark(#2F665C,#5F958B)') + bar(215, 112, 60, 44, '#E0A64E')),
  'field-voice': () => wrap(['Easy', 'Sticky', 'Setting fast'].map((t, i) => bar(50, 26 + i * 52, 200, 42, i === 1 ? '#BDEB73' : 'var(--sf2)', 'stroke="var(--line)"') + word(150, 54 + i * 52, t, 19, i === 1 ? '#182523' : 'var(--ink)')).join(''))
};
module.exports = id => { if (!SAMPLES[id]) throw new Error(`widget-kit/samples.js has no picture for ${id}`); return SAMPLES[id](); };
