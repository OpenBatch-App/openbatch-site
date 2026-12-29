/* The arithmetic behind the route comparison and the break-even calculator on /carbonlab/. No page code in here, so the cards,
   graph, exports and tools/carbonlab.test.mjs all use the same formulas. Figures are kg CO2e per cubic yard unless a name says otherwise. */
(root => {
  const METHOD = { version: '2.0', date: 'December 28, 2026' };
  /* EPA emission factors hub, 2025: kg CO2 per US gallon of diesel, and per short ton-mile by truck. Combustion only. */
  const DIESEL = 10.21, TON_MILE = .186;
  /* NSF 1112-26: share of mixer truck fuel counted in production when the truck does the mixing */
  const MIXING_SHARE = .3;
  const M3_PER_YD3 = .7645549, MPA_PER_PSI = .00689476, OPTION_1 = .8;
  /* Industry averages, A1-A3, at 3,000 / 4,000 / 5,000 psi. 2020: NRMCA Version 3 regional report, tables E5 and E1.
     2026: NRMCA Version 4, per cubic yard results, tables 65, 66, 38 and 39. */
  const PSI = [3000, 4000, 5000];
  const EDITIONS = { 2020: 'April 2020', air: 'October 2026, air-entrained', plain: 'October 2026, not air-entrained' };
  const REGIONS = { pnw: 'Pacific Northwest', us: 'United States' };
  const AVERAGES = {
    2020: { pnw: [222.32, 269.49, 329.12], us: [222.44, 261.83, 310.59] },
    air: { pnw: [201.97, 242.64, 293.96], us: [188.50, 220.81, 261.51] },
    plain: { pnw: [185.87, 217.08, 268.26], us: [174.55, 199.04, 240.22] }
  };
  /* GCCA band A ceilings, kg CO2e per m³. Each strength uses the listed class at or below it, which is a cautious stand-in. */
  const GCCA = [{ mpa: 20, ceiling: 68 }, { mpa: 25, ceiling: 75 }, { mpa: 30, ceiling: 83 }];
  const MINIMUM = { nonstructural: 30, structural: 15 };
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

  const bandA = psi => { const g = GCCA[PSI.indexOf(psi)]; return { ...g, actual: psi * MPA_PER_PSI, limit: g.ceiling * M3_PER_YD3 }; };
  const perYard = (value, unit) => unit === 'm3' ? value * M3_PER_YD3 : value;

  /* i.volume, oneWay, mpg, load, tons, milesA, milesB, ingredientsA, ingredientsB, plant, prep, siteFuel, mobilize, siteMove, mixedIn ('truck' or 'plant').
     recordA and recordB, when set, are { value, delivery }: a documented A1-A3 total, and what delivery adds outside it.
     delivery is null (not known), 'trip' (the truck trip above, ready-mix only) or a number. */
  const truck = i => 2 * i.oneWay * DIESEL / (i.mpg * i.load);
  const share = i => i.mixedIn === 'truck' ? MIXING_SHARE : 0;
  const readyMix = i => {
    const trip = truck(i), rec = i.recordA;
    const rows = rec ? [['Production total from your record', 'A1–A3', rec.value]] : [['Ingredients', 'A1', i.ingredientsA], ['Freight to the plant', 'A2', i.tons * TON_MILE * i.milesA], ['Plant energy', 'A3', i.plant], ['Truck fuel used for mixing', 'A3', share(i) * trip]];
    return total(rows, !rec || rec.delivery === 'trip' ? (1 - share(i)) * trip : rec.delivery, 'Delivery by mixer truck');
  };
  const onSite = i => {
    const rec = i.recordB;
    const rows = rec ? [['Production total from your record', 'A1–A3', rec.value]] : [['Ingredients', 'A1', i.ingredientsB], ['Freight to the jobsite', 'A2', i.tons * TON_MILE * i.milesB], ['Drying, bagging and packaging', 'A1–A3', i.prep], ['Site production and lifting', 'A3', i.siteFuel * DIESEL], ['Bringing the plant to site', 'A3', i.mobilize * DIESEL / i.volume]];
    return total(rows, rec ? rec.delivery : i.siteMove, 'Moving finished concrete on site');
  };
  const total = (rows, delivery, name) => {
    const production = rows.reduce((s, r) => s + r[2], 0);
    return { rows, deliveryRow: [name, 'A4', delivery], production, delivery, delivered: delivery === null ? null : production + delivery };
  };
  const compare = i => { const a = readyMix(i), b = onSite(i); return { a, b, difference: a.delivered === null || b.delivered === null ? null : b.delivered - a.delivered }; };

  /* Answers: { type: 'cross', at }, { type: 'never', lower: 'a' | 'b' | 'equal' } or { type: 'blocked', why } */
  const blocked = why => ({ type: 'blocked', why });
  const lower = (a, b) => near(a, b) ? 'equal' : a < b ? 'a' : 'b';
  const distance = i => {
    const { a, b } = compare(i);
    if (a.delivered === null || b.delivered === null) return blocked('Add the delivery basis for each carbon record first.');
    if (i.recordA && i.recordA.delivery !== 'trip') return blocked('Your ready-mix delivery figure is fixed. A new distance would need a new figure.');
    const zero = readyMix({ ...i, oneWay: 0 }).delivered, slope = readyMix({ ...i, oneWay: 1 }).delivered - zero;
    if (!(slope > 0)) return { type: 'never', lower: lower(zero, b.delivered) };
    const at = (b.delivered - zero) / slope;
    if (near(b.delivered, zero)) return { type: 'cross', at: 0 };
    return at < 0 ? { type: 'never', lower: 'b' } : { type: 'cross', at };
  };
  const volume = i => {
    const { a, b } = compare(i);
    if (i.recordB) return blocked('The plant’s trip is inside your on-site record. Another pour size would need a new record.');
    if (a.delivered === null) return blocked('Add the delivery basis for the ready-mix record first.');
    const M = i.mobilize * DIESEL, base = b.delivered - M / i.volume, room = a.delivered - base;
    if (M === 0) return { type: 'never', lower: lower(a.delivered, base) };
    return room > 0 && !near(a.delivered, base) ? { type: 'cross', at: M / room } : { type: 'never', lower: 'a' };
  };
  /* What on-site production needs to stay at or under a production target. Nothing to do with the delivered crossover. */
  const targets = (i, target) => {
    if (i.recordB) { const b = blocked('These need the estimate. Your on-site record already fixes its freight and plant trip.'); return { volume: b, miles: b }; }
    const M = i.mobilize * DIESEL, k = i.tons * TON_MILE, made = onSite(i).production, room = target - (made - M / i.volume), left = target - (made - k * i.milesB);
    return {
      volume: M === 0 ? { type: near(room, 0) || room > 0 ? 'any' : 'none' } : room > 0 && !near(room, 0) ? { type: 'min', at: M / room, whole: Math.ceil(M / room - 1e-9) } : { type: 'none' },
      miles: left < 0 && !near(left, 0) ? { type: 'none' } : k === 0 ? { type: 'any' } : { type: 'max', at: Math.max(0, left / k), whole: Math.floor(Math.max(0, left / k) + 1e-9) }
    };
  };
  const against = (value, target) => near(value, target) ? 'at' : value < target ? 'below' : 'above';

  /* What a carbon record still lacks. kind: 'none', 'epd', 'lca' or 'mix' (a mix design checked with third-party factors, Option 1 only) */
  const missing = (r, option, today) => {
    if (r.kind === 'none') return ['a carbon record'];
    const need = [[Number.isFinite(r.value), 'the whole-mix value']], has = (k, what) => need.push([!!(r[k] || '').trim(), what]);
    if (r.kind === 'mix') {
      if (option === 2) return ['an EPD or verified LCA (Option 2 doesn’t accept a mix design alone)'];
      has('mix', 'the mix record'); has('reference', 'the source of the third-party factors');
    } else {
      has('reference', 'the report number'); has('version', 'its version'); has('place', 'the plant and location'); has('mix', 'the mix name');
      need.push([!!r.until, 'the end date'], [!r.until || !today || r.until >= today, 'a record that hasn’t expired'], [r.review === 'verified', 'third-party verification']);
      if (option === 2) has('design', 'the mix design');
    }
    need.push([r.scope === 'a1a3', 'confirmation that it covers the whole mix, A1–A3']);
    return need.filter(n => !n[0]).map(n => n[1]);
  };
  /* A screen, never an award. The best it can say is that the papers are ready for a professional to review. */
  const screen = s => {
    const limit = s.option === 2 ? s.band : s.average * OPTION_1, carbon = against(s.production, limit);
    const enough = s.volume >= MINIMUM[s.use], lacks = missing(s.record, s.option, s.today);
    const novel = s.option === 2 ? 'notNeeded' : s.novel && (s.novelSource || '').trim() ? 'documented' : 'needed';
    const state = carbon === 'above' ? 'above' : !enough ? 'short' : lacks.length || novel === 'needed' || !s.shared ? 'papers' : 'review';
    return { limit, carbon, enough, minimum: MINIMUM[s.use], lacks, novel, state };
  };

  const api = { METHOD, DIESEL, TON_MILE, MIXING_SHARE, M3_PER_YD3, OPTION_1, PSI, EDITIONS, REGIONS, AVERAGES, MINIMUM, bandA, perYard, truck, readyMix, onSite, compare, distance, volume, targets, against, missing, screen, near };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.CarbonModel = api;
})(typeof window === 'object' ? window : globalThis);
