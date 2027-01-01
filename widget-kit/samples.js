/* The small pictures beside each widget on /widgets/. The build draws them from made-up sample numbers with the widgets' own sums. */
const M = require('./math.js'), D = require('./draw.js');
const box = { w: 300, h: 200 }, wrap = body => `<svg viewBox="0 0 300 200" aria-hidden="true" focusable="false">${body}</svg>`;
const bar = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="fill:${fill}" ${more}/>`, word = (x, y, s, size = 22, c = 'var(--ink)', at = 'middle') => `<text x="${x}" y="${y}" text-anchor="${at}" font-family="Noto Sans,Arial,sans-serif" font-weight="800" font-size="${size}" style="fill:${c}">${s}</text>`;
const inside = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const pairs = (list, max) => wrap(list.map(([a, b], i) => { const y = 22 + i * (160 / list.length); return bar(24, y, a / max * 252, 20, 'light-dark(#2F665C,#5F958B)') + bar(24, y + 24, b / max * 252, 20, '#BDEB73', 'stroke="#123B32"'); }).join(''));
const SAMPLES = {
  'yield-check': () => wrap(word(150, 78, '7.9 of 8 yd³', 36) + bar(25, 104, 250, 26, 'var(--line)') + bar(25, 138, 247, 26, '#BDEB73', 'stroke="#123B32"')),
  'dose-convert': () => wrap('<path d="M104 30h92M116 30v128a16 16 0 0 0 16 16h36a16 16 0 0 0 16-16V30" fill="none" style="stroke:var(--ink)" stroke-width="6" stroke-linecap="round"/><path d="M120 96h60v60a14 14 0 0 1-14 14h-32a14 14 0 0 1-14-14z" fill="#BDEB73"/><path d="M184 60h-20M184 84h-30M184 108h-20M184 132h-30" style="stroke:var(--ink)" stroke-width="4"/>'),
  'waste-watch': () => wrap(word(150, 78, '92 of 100 yd³', 34) + inside(D.split([[92, 'light-dark(#2F665C,#5F958B)'], [5, '#7FB2C9'], [3, '#E0A64E']], { w: 250, h: 48 }), 25, 108, 250, 48)),
  'trial-ready': () => wrap([1, 1, 1, 0].map((d, i) => `<rect x="52" y="${24 + i * 40}" width="28" height="28" rx="6" style="fill:${d ? '#BDEB73' : 'var(--sf2)'};stroke:${d ? '#123B32' : 'var(--mut)'}" stroke-width="2.5"/>${d ? `<path d="M58 ${38 + i * 40}l6 7 11-13" fill="none" stroke="#123B32" stroke-width="4" stroke-linecap="round"/>` : ''}` + bar(98, 31 + i * 40, [140, 104, 126, 84][i], 14, 'var(--line)')).join('')),
  'mix-compare': () => pairs([[500, 350], [100, 250], [270, 270]], 520),
  'workability-track': () => D.lanes(M.track({ start: '8:00', keys: ['slump', 'temp'], rows: [['8:20', 6, 64], ['8:45', 5, 66], ['9:10', 4, 67], ['9:35', 5.5, 68, 1], ['10:00', 4.5, 69]].map(([time, slump, temp, added]) => ({ time, slump, temp, added })) }), { w: 300 }),
  'pour-count': () => { const r = M.pour({ parts: [{ shape: 'slab', a: 30, b: 20, c: 4, qty: 1 }, { shape: 'footing', a: 100, b: 24, c: 12, qty: 1 }, { shape: 'round', a: 24, b: 8, qty: 4 }], extra: 8, truck: 10, bag: .6 }); return wrap(word(150, 78, `${r.order} yd³`, 40) + inside(D.stack([...r.each, r.order - r.plan], { w: 250, h: 48 }), 25, 110, 250, 48)); },
  'joint-plan': () => D.plan(M.joints({ length: 60, width: 36, thick: 4, times: 30 }), 60, 36, box),
  'ticket-water': () => { const r = M.water({ cement: 5640, batched: 200, aggs: [{ wet: 13125, moist: 5, absorb: 1 }, { wet: 18000, moist: 1, absorb: .8 }], truck: 10, max: .45, yards: 10 }); return wrap(word(150, 78, `${r.ratio.toFixed(2)} of 0.45`, 36) + inside(D.gauge(r, { w: 250, h: 90 }), 25, 88, 250, 90)); },
  'surface-watch': () => D.bars(Array.from({ length: 24 }, (_, h) => { const s = Math.sin((h - 9) / 24 * 2 * Math.PI); return { hour: h, rate: M.drying({ tc: 82, ta: 74 + 13 * s, rh: 52 - 24 * s, wind: 7 + 5 * s }) }; }), .2, box),
  'break-check': () => { const t = [4380, 4610, 4240, 4520, 4150, 3760, 4330, 4690, 4560]; return D.chart(M.breaks({ tests: t, fc: 4000 }), t, 4000, box); },
  'site-reach': () => wrap(word(150, 78, '1 hr 24 min', 36) + bar(25, 112, 30, 44, '#7FB2C9') + bar(55, 112, 160, 44, 'light-dark(#2F665C,#5F958B)') + bar(215, 112, 60, 44, '#E0A64E')),
  'field-voice': () => wrap(['Easy', 'Sticky', 'Setting fast'].map((t, i) => bar(50, 26 + i * 52, 200, 42, i === 1 ? '#BDEB73' : 'var(--sf2)', 'stroke="var(--line)"') + word(150, 54 + i * 52, t, 19, i === 1 ? '#182523' : 'var(--ink)')).join(''))
};
module.exports = id => { if (!SAMPLES[id]) throw new Error(`widget-kit/samples.js has no picture for ${id}`); return SAMPLES[id](); };
