/* The sums behind /why-openbatch/ and the home page feature. Plain functions with no page in them, so
   `node --test tools/why-sums.test.mjs` can check them. Rules to keep:
   a blank stays blank (null), never zero; a sum that can't be done says why; nothing here is a field result. */
(root => {
  /* '' and null are "not known". Anything that isn't a usable number is too. */
  const num = v => { if (v === null || v === undefined || String(v).trim() === '') return null; const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null };

  /* Minutes since first water contact when the concrete reaches the forms.
     Ready-mix: water goes in at the plant, so the drive, the wait and the last move all count.
     On site: water waits until the crew is ready, so only the last move counts.
     limit: the working time the visitor's own mix allows. Never filled in for them. */
  function clock({ drive, wait, move, limit }) {
    const d = num(drive), w = num(wait), m = num(move), l = num(limit), known = (...a) => a.every(x => x !== null) ? a.reduce((x, y) => x + y, 0) : null;
    const ready = known(d, w, m), site = known(m), left = a => a === null || l === null ? null : l - a;
    return { ready, site, gap: ready === null || site === null ? null : ready - site, limit: l, readyLeft: left(ready), siteLeft: left(site) };
  }

  /* Age of concrete from two times of day (minutes). An unconfirmed first-water time gives no age. */
  function age({ water, now, confirmed = true }) {
    const a = num(water), b = num(now);
    if (a === null || !confirmed) return { age: null, note: 'First water contact is unconfirmed, so there is no age to show.' };
    if (b === null) return { age: null, note: 'Add the time you are measuring to.' };
    if (b < a) return { age: null, note: 'That time is before the water went in. Check the order.' };
    return { age: b - a, note: '' };
  }

  /* A day at a plant that can make more than its materials keep up with. Everything in cubic yards of concrete. */
  function day({ output, supply, stock, hours }) {
    const o = num(output), s = num(supply), k = num(stock), h = num(hours);
    if ([o, s, k, h].some(v => v === null)) return { note: 'Fill in every box to see the day.' };
    if (!o || !h) return { note: 'Plant output and hours have to be more than zero.' };
    const draw = o - s, empty = draw > 0 ? k / draw : null, runs = empty !== null && empty < h;
    const made = runs ? o * empty + s * (h - empty) : o * h;
    return { note: '', draw: Math.max(0, draw), empty: runs ? empty : null, steady: Math.min(o, s), made, full: o * h, left: runs ? 0 : k - Math.max(0, draw) * h };
  }

  /* Ordered beyond what the forms take. Surplus is not automatically waste. */
  function surplus({ needed, percent }) { const n = num(needed), p = num(percent); return n === null || p === null ? null : n * p / 100 }

  /* What a waiting crew costs while it waits. Gross exposure, not money saved. */
  function crew({ people, rate, minutes }) { const p = num(people), r = num(rate), m = num(minutes); return [p, r, m].some(v => v === null) ? null : p * r * m / 60 }

  /* Difference between two production estimates, kg CO2e per cubic yard, on the figures as shown. */
  function carbon({ a, b }) {
    const x = num(a), y = num(b);
    if (x === null || y === null) return { diff: null, percent: null, note: 'Both figures are needed.' };
    if (!x) return { diff: null, percent: null, note: 'The first figure has to be more than zero.' };
    return { diff: x - y, percent: (x - y) / x * 100, note: '' };
  }

  /* Haul distance and the two routes through delivery (A1 to A4), kg CO2e per cubic yard, same recipe both ways.
     The inputs are CarbonLab's example (carbonlab/compare.js): change them there and here together. Illustrative, not a field result. */
  const HAUL = { diesel: 10.21, tonMile: .186, mpg: 3.5, load: 8, volume: 100, recipe: 170, tons: 1.87, plantMiles: 30, plantEnergy: 5, siteMiles: 60, siteEnergy: 12, siteGal: .5, moveGal: 40 };
  function haul(miles, o = HAUL) {
    const base = o.recipe + o.tons * o.plantMiles * o.tonMile + o.plantEnergy, perMile = 2 * o.diesel / (o.mpg * o.load), site = o.recipe + o.tons * o.siteMiles * o.tonMile + o.siteEnergy + (o.siteGal + o.moveGal / o.volume) * o.diesel, m = num(miles);
    return { base, perMile, site, tie: (site - base) / perMile, ready: m === null ? null : base + perMile * m };
  }

  const api = { num, clock, age, day, surplus, crew, carbon, haul, HAUL };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.__obWhySums = api;
})(typeof window === 'object' ? window : globalThis);
