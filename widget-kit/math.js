/* All the arithmetic behind the OpenWidgets, and nothing else. Every value is in US units (feet, inches, pounds, gallons, °F, mph, psi);
   widget-kit/kit.js converts at the edges. Where a source gives its own metric limit, pass metric: true to use it.
   tools/widgets.test.mjs checks these sums on every build. Used in the browser (window.OBMath) and in the build. */
(function (root, make) { typeof module === 'object' && module.exports ? module.exports = make() : root.OBMath = make(); })(typeof self === 'undefined' ? this : self, () => {
  'use strict';
  const EPS = 1e-9, up = n => Math.ceil(n - EPS), LB_PER_GAL = 8.345, YD3_PER_M3 = 1 / 0.764554857984, KG_M2 = 4.882427636; /* kg/m² in a lb/ft² */

  /* PourCount. Each part: shape, qty and its sizes. Thicknesses, widths of footings and diameters are in inches, the rest in feet. Result in yd³. */
  const SHAPES = {
    slab: p => p.a * p.b * p.c / 12, footing: p => p.a * (p.b / 12) * (p.c / 12), wall: p => p.a * p.b * p.c / 12, round: p => Math.PI * (p.a / 24) ** 2 * p.b
  };
  const pour = ({ parts, extra, truck, bag, metric = false }) => {
    const each = parts.map(p => SHAPES[p.shape](p) * p.qty / 27), plan = each.reduce((a, b) => a + b, 0), need = plan * (1 + extra / 100);
    const step = metric ? .25 * YD3_PER_M3 : .25, order = up(need / step) * step, loads = up(order / truck), last = loads ? order - (loads - 1) * truck : 0;
    return { each, plan, need, order, loads, last, bags: up(need * 27 / bag) };
  };

  /* JointPlan. NRMCA CIP 6: joints no more than 24 to 36 thicknesses apart and no more than 15 ft (4.5 m), panels no longer than
     1.5 times their width, grooves at least a quarter of the thickness and never under 1 in. (25 mm). */
  const joints = ({ length, width, thick, times, cap, metric = false }) => {
    const top = metric ? 4.5 / .3048 : 15, by = times * thick / 12, limit = Math.min(by, top, cap || Infinity);
    let nx = Math.max(1, up(length / limit)), ny = Math.max(1, up(width / limit));
    for (let px = length / nx, py = width / ny; Math.max(px, py) / Math.min(px, py) > 1.5 + EPS; px = length / nx, py = width / ny) px > py ? nx++ : ny++;
    const px = length / nx, py = width / ny, least = metric ? 25 / 25.4 : 1;
    return { limit, rule: limit === cap ? 'cap' : limit === top && by > top ? 'top' : 'times', nx, ny, px, py, panels: nx * ny, across: nx - 1, along: ny - 1, cut: (nx - 1) * width + (ny - 1) * length, depth: Math.max(thick / 4, least), early: least, ratio: Math.max(px, py) / Math.min(px, py) };
  };

  /* TicketWater. Aggregate weights are as batched (wet). Free water is the dry weight times moisture less absorption; dry aggregate gives a minus. */
  const free = a => a.wet / (1 + a.moist / 100) * (a.moist - a.absorb) / 100;
  const water = ({ cement, batched, aggs, truck, max, yards, design }) => {
    const plant = batched * LB_PER_GAL, onAggs = aggs.reduce((s, a) => s + free(a), 0), added = truck * LB_PER_GAL, total = plant + onAggs + added;
    const byRatio = max * cement, byDesign = design ? design * yards * LB_PER_GAL : Infinity, limit = Math.min(byRatio, byDesign), room = limit - total;
    return { plant, onAggs, added, total, ratio: total / cement, limit, by: byDesign < byRatio ? 'design' : 'ratio', room, gallons: room / LB_PER_GAL, perYard: room / LB_PER_GAL / yards };
  };

  /* SurfaceWatch. Uno's equation in US units (ACI Materials Journal, 1998), lb/ft² an hour. Never below zero: a cold slab gathers water. */
  const pull = (tc, ta, rh) => Math.max(0, tc) ** 2.5 - rh / 100 * Math.max(0, ta) ** 2.5;
  const drying = ({ tc, ta, rh, wind }) => Math.max(0, pull(tc, ta, rh) * (1 + .4 * wind) * 1e-6);
  /* what would bring the rate down to the limit, changing one thing at a time; null when that alone can't do it */
  const relief = (v, limit) => {
    const p = pull(v.tc, v.ta, v.rh), w = p > 0 ? (limit / (p * 1e-6) - 1) / .4 : Infinity, tc = (limit / ((1 + .4 * v.wind) * 1e-6) + v.rh / 100 * Math.max(0, v.ta) ** 2.5) ** .4;
    return { wind: w >= 0 ? w : null, tc: tc >= 50 ? tc : null };
  };
  /* The National Weather Service's hourly forecast: the strongest wind it names, and the hour on the clock at the site. */
  const hourly = (periods, tc) => periods.flatMap(p => {
    const t = p.temperature && typeof p.temperature === 'object' ? p.temperature.value : p.temperature, c = p.temperatureUnit === 'C' || /degC/.test(p.temperature?.unitCode || ''), rh = p.relativeHumidity?.value;
    const w = typeof p.windSpeed === 'string' ? (/^calm$/i.test(p.windSpeed.trim()) ? [0] : (p.windSpeed.match(/\d+(\.\d+)?/g) || []).map(Number)) : [];
    if (!Number.isFinite(t) || !Number.isFinite(rh) || !w.length) return [];
    const ta = c ? t * 1.8 + 32 : t, wind = Math.max(...w) * (/km/i.test(p.windSpeed) ? 1 / 1.609344 : 1);
    return [{ date: p.startTime.slice(0, 10), hour: +p.startTime.slice(11, 13), ta, rh, wind, rate: drying({ tc, ta, rh, wind }) }];
  });
  /* stretches of hours in a row at or under the limit, as [first, last] places in the list */
  const calm = (hours, limit) => hours.reduce((runs, h, i) => { if (h.rate <= limit + EPS) { const r = runs[runs.length - 1]; r && r[1] === i - 1 ? r[1] = i : runs.push([i, i]); } return runs; }, []);

  /* BreakCheck. ACI 318: every average of three tests in a row reaches f'c, and no test is under it by more than 500 psi (3.5 MPa),
     or by more than 10% when f'c is over 5,000 psi (35 MPa). */
  const breaks = ({ tests, fc, metric = false }) => {
    const edge = metric ? 35 * 145.0377377 : 5000, drop = metric ? 3.5 * 145.0377377 : 500, floor = fc <= edge + EPS ? fc - drop : .9 * fc, near = 1e-6;
    const threes = tests.map((_, i) => i < 2 ? null : (tests[i] + tests[i - 1] + tests[i - 2]) / 3);
    const low = tests.flatMap((t, i) => t < floor - near ? [i] : []), under = threes.flatMap((t, i) => t !== null && t < fc - near ? [i] : []), n = tests.length, mean = tests.reduce((a, b) => a + b, 0) / n;
    const sd = n > 1 ? Math.sqrt(tests.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : null;
    return { floor, threes, low, under, mean, sd, lowest: Math.min(...tests), state: low.length ? 'low' : under.length ? 'under' : n < 3 ? 'early' : 'ok' };
  };
  /* results pasted from a report or a spreadsheet; 4,520 is one number, "4520, 4310" is two */
  const numbers = text => { const parts = text.replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?![\d,])/g, n => n.replace(/,/g, '')).split(/[\s,;]+/).filter(Boolean); return { good: parts.map(Number).filter(n => Number.isFinite(n) && n > 0), bad: parts.filter(p => !(Number(p) > 0)) }; };

  return { pour, joints, free, water, drying, relief, hourly, calm, breaks, numbers, LB_PER_GAL, KG_M2, YD3_PER_M3 };
});
