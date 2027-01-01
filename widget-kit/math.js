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

  /* YieldCheck. ASTM C94 and NRMCA CIP 8: the weight of everything batched, divided by the average density of the fresh concrete (ASTM C138). */
  const made = ({ mats, dens, want, cm = 0 }) => {
    const total = mats.reduce((a, b) => a + b, 0), density = dens.reduce((a, b) => a + b, 0) / dens.length, ft3 = total / density, yd3 = ft3 / 27;
    return { total, density, ft3, yd3, cm: cm / yd3, diff: want ? yd3 - want : null, pct: want ? (yd3 / want - 1) * 100 : null };
  };

  /* DoseConvert. Each way a rate is written: what it's counted against (cm, pounds of cementitious material, or yd, cubic yards), what it
     measures (gal or lb), and how many of those one unit is for each pound or yard. */
  const GAL_L = 3.785411784, LB_KG = .45359237;
  const RATES = {
    floz: ['cm', 'gal', 1 / 12800], ml: ['cm', 'gal', LB_KG / 1e5 / GAL_L], ozw: ['cm', 'lb', 1 / 1600], pct: ['cm', 'lb', .01], g: ['cm', 'lb', 1e-5],
    flozyd: ['yd', 'gal', 1 / 128], galyd: ['yd', 'gal', 1], lm3: ['yd', 'gal', 1 / GAL_L / YD3_PER_M3], lbyd: ['yd', 'lb', 1], kgm3: ['yd', 'lb', 1 / LB_KG / YD3_PER_M3]
  };
  /* against: pounds or yards the rate applies to. dens is the product's lb/gal; without it, volume never turns into weight. water is a percent by weight. */
  const dose = ({ rate, unit, against, dens, water }) => {
    const [per, kind, k] = RATES[unit], n = rate * k * against, gal = kind === 'gal' ? n : dens ? n / dens : null, lb = kind === 'lb' ? n : dens ? n * dens : null;
    return { per, kind, gal, lb, water: lb === null || water === null || water === undefined ? null : lb * water / 100 };
  };

  /* WasteWatch. What was delivered, less everything accounted for. A minus means the parts add up to more than came. */
  const where = ({ delivered, placed, returned, other }) => {
    const left = delivered - placed - returned - other, near = .005;
    return { left: Math.abs(left) < near ? 0 : left, share: v => v / delivered * 100, state: left < -near ? 'over' : left < near ? 'closed' : 'open' };
  };

  /* MixCompare. Each row: kind (cement, scm, filler, water, agg, other) and its weight in a and b, null when it isn't recorded.
     A total is null as soon as one of its parts is recorded in one mix and missing from the other. */
  const mixes = rows => {
    const used = rows.filter(r => r.a !== null || r.b !== null), sum = (side, kinds) => { const p = used.filter(r => kinds.includes(r.kind)); return !p.length || p.some(r => r[side] === null) ? null : p.reduce((s, r) => s + r[side], 0); };
    const side = s => { const cm = sum(s, ['cement', 'scm']), water = sum(s, ['water']), hasCement = used.some(r => r.kind === 'cement' && r[s] !== null), scm = used.some(r => r.kind === 'scm') ? sum(s, ['scm']) : 0; return { cm: hasCement ? cm : null, water, ratio: hasCement && cm > 0 && water !== null ? water / cm : null, scm: hasCement && cm > 0 && scm !== null ? scm / cm * 100 : null, total: sum(s, used.map(r => r.kind)) }; };
    return { rows: used.map(r => ({ ...r, diff: r.a === null || r.b === null ? null : r.b - r.a, pct: r.a === null || r.b === null || r.a === 0 ? null : (r.b / r.a - 1) * 100 })), a: side('a'), b: side('b') };
  };

  /* WorkabilityTrack. Readings in order of minutes since the water went in; a clock that passes midnight keeps counting. */
  const clock = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? m[1] * 60 + +m[2] : null; };
  const track = ({ start, rows, keys }) => {
    const t0 = clock(start), list = rows.filter(r => clock(r.time) !== null).map(r => ({ ...r, min: (clock(r.time) - t0 + 1440) % 1440 })).sort((a, b) => a.min - b.min);
    return { list, series: keys.flatMap(k => { const pts = list.filter(r => r[k] !== null && r[k] !== undefined); return pts.length ? [{ k, pts, first: pts[0], last: pts[pts.length - 1], change: pts.length > 1 ? pts[pts.length - 1][k] - pts[0][k] : null }] : []; }), added: list.filter(r => r.added) };
  };

  /* CarbonBudget. Each row: vol in yd³, gwp as the EPD gives it (kg CO₂e per yd³, or per m³ when per is 'm3'), scope and source. A row without
     a volume, without a GWP, with a scope other than A1 to A3, or from a withdrawn EPD can't be added, so the total stays open until it's fixed. */
  const budget = ({ rows, limit, kind }) => {
    const each = rows.map(r => { const gwp = r.gwp === null ? null : r.per === 'm3' ? r.gwp / YD3_PER_M3 : r.gwp, why = r.source === 'gone' ? 'gone' : r.scope !== 'a1a3' ? 'scope' : gwp === null ? 'gwp' : r.vol === null ? 'vol' : ''; return { ...r, gwp, why, kg: why ? null : gwp * r.vol }; });
    const open = each.filter(r => r.why), known = each.reduce((a, r) => a + (r.kg ?? 0), 0), vol = each.some(r => r.vol === null) ? null : each.reduce((a, r) => a + r.vol, 0), cap = limit === null ? null : kind === 'total' ? limit : vol === null ? null : limit * vol, near = 1e-6;
    const state = !each.length ? 'empty' : cap !== null && known > cap * (1 + near) ? 'over' : open.length ? 'open' : cap === null ? 'sum' : 'in';
    return { each, open, known, vol, cap, total: open.length ? null : known, avg: open.length || !vol ? null : known / vol, room: cap === null ? null : cap - known, state };
  };

  /* TestClock. The age window ASTM C39 allows, in hours either side: a few listed ages, and 2% of any other. Times are in milliseconds. */
  const HR = 36e5, LISTED = { 1: .5, 3: 2, 7: 6, 28: 20, 90: 48 }, allow = days => LISTED[days] ?? days * 24 * .02;
  const ages = ({ cast, rows, now }) => rows.map(r => {
    const due = cast + r.days * 24 * HR, w = allow(r.days) * HR, lo = due - w, hi = due + w, at = r.done ?? null;
    return { ...r, due, lo, hi, allow: w / HR, age: at === null ? null : (at - cast) / HR, state: at !== null ? (at < cast ? 'before' : at < lo - 1 ? 'early' : at > hi + 1 ? 'late' : 'done') : now > hi ? 'missed' : now >= lo ? 'open' : 'ahead' };
  });

  /* BinderBalance. Binder is cement, blended cement and SCMs. Fillers and anything unclassified stay outside it. What is inside a blended
     cement counts only when its SCM or limestone percent is given; null means not stated, never zero. */
  const binder = rows => {
    const used = rows.filter(r => r.lb !== null), missing = rows.length - used.length, sum = (...c) => used.filter(r => c.includes(r.cls)).reduce((a, r) => a + r.lb, 0), blends = used.filter(r => r.cls === 'blend'), part = k => blends.some(r => r[k] === null) ? null : blends.reduce((a, r) => a + r.lb * r[k] / 100, 0);
    const cement = sum('cement'), blend = sum('blend'), scm = sum('scm'), cm = cement + blend + scm, inScm = part('scm'), inLime = part('lime');
    return { cement, blend, scm, cm, missing, filler: sum('filler'), loose: sum('other'), inScm, inLime, added: cm ? scm / cm * 100 : null, all: cm && inScm !== null ? (scm + inScm) / cm * 100 : null, share: r => cm && ['cement', 'blend', 'scm'].includes(r.cls) ? r.lb / cm * 100 : null };
  };

  /* SlopeCheck. Everything in feet. A run taped along the slope is a little longer than the level distance. */
  const slope = ({ length, along, know, value }) => {
    const p = know === 'pct' ? value / 100 : know === 'inft' ? value / 12 : know === 'ratio' ? 1 / value : null, drop = p === null ? value / 12 : null;
    if (drop !== null && along && drop >= length) return null;
    const run = !along ? length : p === null ? Math.sqrt(length ** 2 - drop ** 2) : length / Math.sqrt(1 + p * p), fall = p === null ? drop : run * p;
    return { run, fall, pct: fall / run * 100, inft: fall / run * 12, ratio: fall > 0 ? run / fall : null, surface: Math.hypot(run, fall) };
  };

  /* MixCost. Prices by weight go with lb/yd³ and prices by volume with fl oz/yd³. Result in dollars a cubic yard. null when a price or an amount is missing. */
  const PRICES = { ton: ['lb', 1 / 2000], tonne: ['lb', LB_KG / 1000], lb: ['lb', 1], kg: ['lb', LB_KG], gal: ['floz', 1 / 128], l: ['floz', GAL_L / 128] };
  const cost = rows => {
    const used = rows.filter(r => r.a !== null || r.b !== null).map(r => { const k = PRICES[r.unit][1], c = n => n === 0 ? 0 : n === null || r.price === null ? null : n * k * r.price, a = c(r.a), b = c(r.b); return { ...r, ca: a, cb: b, diff: a === null || b === null ? null : b - a }; });
    const sum = k => !used.length || used.some(r => r[k] === null) ? null : used.reduce((t, r) => t + r[k], 0), a = sum('ca'), b = sum('cb');
    return { rows: used, a, b, diff: a === null || b === null ? null : b - a, open: used.filter(r => r.ca === null || r.cb === null) };
  };

  /* ColdWatch. The hourly forecast as temperatures, and the stretches colder than the planning temperature. */
  const temps = periods => periods.flatMap(p => { const t = p.temperature && typeof p.temperature === 'object' ? p.temperature.value : p.temperature, c = p.temperatureUnit === 'C' || /degC/.test(p.temperature?.unitCode || ''); return Number.isFinite(t) ? [{ date: p.startTime.slice(0, 10), hour: +p.startTime.slice(11, 13), ta: c ? t * 1.8 + 32 : t }] : []; });
  const cold = (hours, plan) => ({ under: hours.filter(h => h.ta < plan - EPS).length, runs: calm(hours.map(h => ({ rate: h.ta < plan - EPS ? 0 : 1 })), 0), low: hours.reduce((a, h, i) => a === null || h.ta < hours[a].ta ? i : a, null) });

  /* MaturityTrack. Lines of time, concrete temperature and, if it was logged, air temperature. Times are a date with a clock time, or hours
     since the start. Nothing between readings is filled in: a gap is a step more than twice the usual one. */
  const stamp = s => {
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})[T\s,]+(\d{1,2}):(\d{2})(?::\d{2})?/.exec(s); if (m) return [Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) / HR, m[0].length, 'date'];
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})[\s,]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?/i.exec(s); if (m) { const h = m[6] ? +m[4] % 12 + (/p/i.test(m[6]) ? 12 : 0) : +m[4]; return [Date.UTC(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[1] - 1, +m[2], h, +m[5]) / HR, m[0].length, 'date']; }
    m = /^(\d+(?:\.\d+)?)(?=[\s,;])/.exec(s); return m ? [+m[1], m[0].length, 'hours'] : null;
  };
  const readings = text => {
    const list = [], bad = []; let kind = null;
    text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach((l, i) => { const t = stamp(l), n = t ? l.slice(t[1]).split(/[,;\s]+/).filter(Boolean).map(Number) : []; if (!t || !n.length || n.length > 2 || n.some(x => !Number.isFinite(x)) || (kind && kind !== t[2])) { if (i || t) bad.push(i + 1); return; } kind = t[2]; list.push({ at: t[0], t: n[0], air: n[1] ?? null }); });
    list.sort((a, b) => a.at - b.at); return { list, bad, kind };
  };
  const log = list => {
    const t0 = list[0].at, pts = list.map(r => ({ ...r, h: r.at - t0 })), steps = pts.slice(1).map((r, i) => r.h - pts[i].h), mid = [...steps].sort((a, b) => a - b)[Math.floor((steps.length - 1) / 2)] ?? 0, pickBy = f => pts.reduce((a, r) => f(r, a) ? r : a), both = pts.filter(r => r.air !== null);
    return { pts, hours: pts[pts.length - 1].h, step: mid, high: pickBy((r, a) => r.t > a.t), low: pickBy((r, a) => r.t < a.t), gaps: steps.flatMap((s, i) => mid > 0 && s > 2 * mid + 1e-6 ? [[pts[i].h, pts[i + 1].h]] : []), twice: steps.filter(s => s < 1e-9).length, spread: both.length ? both.reduce((a, r) => Math.abs(r.t - r.air) > Math.abs(a.t - a.air) ? r : a) : null };
  };

  /* PourPulse. Loads in the order they started. Clock times count on past midnight. A quantity nobody wrote down stays unknown. */
  const pulse = ({ loads, planned }) => {
    const first = loads.map(l => clock(l.arr) ?? clock(l.start)).filter(x => x !== null); if (!first.length) return { list: [], placed: 0, unknown: 0, gaps: [], rate: null, left: null, more: null, hours: null, end: null };
    const t0 = first[0], go = x => x === null ? null : ((x - t0 + 1440 + 720) % 1440) - 720, fix = (x, after) => x !== null && after !== null && x < after - 1e-9 ? x + 1440 : x;
    const list = loads.map(l => { const arr = go(clock(l.arr)), start = fix(go(clock(l.start)), arr), end = fix(go(clock(l.end)), start ?? arr); return { ...l, arr, start, end, wait: arr === null || start === null ? null : start - arr, took: start === null || end === null ? null : end - start }; }).sort((a, b) => (a.start ?? a.arr ?? 1e9) - (b.start ?? b.arr ?? 1e9));
    const done = list.filter(l => l.end !== null), placed = done.reduce((a, l) => a + (l.qty ?? 0), 0), unknown = done.filter(l => l.qty === null).length, gaps = []; let end = null;
    list.filter(l => l.start !== null).forEach(l => { if (end !== null && l.start > end) gaps.push({ from: end, to: l.start, min: l.start - end }); if (l.end !== null) end = Math.max(end ?? -1e9, l.end); });
    const begun = Math.min(...list.filter(l => l.start !== null && l.end !== null).map(l => l.start)), hours = end === null || !Number.isFinite(begun) ? null : (end - begun) / 60, rate = hours > 0 && !unknown && placed > 0 ? placed / hours : null, left = planned === null || unknown ? null : Math.max(0, planned - placed);
    return { list, t0, placed, unknown, gaps, hours, end, rate, left, more: rate && left !== null ? left / rate : null };
  };

  return { budget, ages, allow, binder, slope, cost, PRICES, temps, cold, readings, log, pulse, made, dose, RATES, where, mixes, clock, track, pour, joints, free, water, drying, relief, hourly, calm, breaks, numbers, LB_PER_GAL, KG_M2, YD3_PER_M3 };
});
