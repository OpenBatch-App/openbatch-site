// The arithmetic behind the OpenWidgets. Run: node --test tools/widgets.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('../widget-kit/math.js');
const is = (a, b, by = .001) => assert.ok(Math.abs(a - b) <= by, `${a} should be ${b}`);

test('PourCount: a 30 by 20 foot slab 4 inches thick is 7.41 yards, and orders round up to a quarter yard', () => {
  const slab = { shape: 'slab', a: 30, b: 20, c: 4, qty: 1 }, r = M.pour({ parts: [slab], extra: 8, truck: 10, bag: .6 });
  is(r.plan, 7.4074); is(r.need, 8); is(r.order, 8); assert.equal(r.loads, 1); assert.equal(r.bags, 360);
  const more = M.pour({ parts: [slab, { shape: 'footing', a: 100, b: 24, c: 12, qty: 1 }, { shape: 'round', a: 12, b: 4, qty: 6 }, { shape: 'wall', a: 27, b: 8, c: 6, qty: 2 }], extra: 0, truck: 10, bag: .6 });
  is(more.each[1], 7.4074); is(more.each[2], .6981); is(more.each[3], 8); is(more.order, 23.75); assert.equal(more.loads, 3); is(more.last, 3.75);
  is(M.pour({ parts: [slab], extra: 0, truck: 10, bag: .6, metric: true }).order / M.YD3_PER_M3, 5.75);
});
test('JointPlan: NRMCA’s 4 inch example comes to 10 feet, 15 feet is the most, and panels stay near square', () => {
  const r = M.joints({ length: 60, width: 40, thick: 4, times: 30 }); is(r.limit, 10); assert.deepEqual([r.nx, r.ny, r.across, r.along], [6, 4, 5, 3]); is(r.cut, 380); is(r.depth, 1);
  const thick = M.joints({ length: 60, width: 60, thick: 8, times: 36 }); is(thick.limit, 15); assert.equal(thick.rule, 'top'); is(thick.depth, 2);
  const walk = M.joints({ length: 100, width: 4, thick: 4, times: 30 }); assert.ok(walk.ratio <= 1.5 + 1e-9); assert.equal(walk.ny, 1); assert.equal(walk.nx, 17);
  assert.equal(M.joints({ length: 60, width: 40, thick: 4, times: 30, cap: 8 }).rule, 'cap');
  is(M.joints({ length: 60, width: 60, thick: 8, times: 36, metric: true }).limit * .3048, 4.5);
});
test('TicketWater: wet sand counts, dry stone takes water back, and the tighter limit decides', () => {
  is(M.free({ wet: 1050, moist: 5, absorb: 1 }), 40); assert.ok(M.free({ wet: 1000, moist: .2, absorb: 1 }) < 0);
  const v = { cement: 5640, batched: 200, aggs: [{ wet: 13125, moist: 5, absorb: 1 }], truck: 10, max: .45, yards: 10 }, r = M.water(v);
  is(r.onAggs, 500); is(r.total, 2252.45); is(r.ratio, .39937); is(r.room, 285.55); is(r.gallons, 34.218); is(r.perYard, 3.4218); assert.equal(r.by, 'ratio');
  const d = M.water({ ...v, design: 28 }); assert.equal(d.by, 'design'); is(d.room, 28 * 10 * 8.345 - 2252.45); assert.ok(M.water({ ...v, truck: 60 }).room < 0);
});
test('SurfaceWatch: the published examples come out the same', () => {
  /* Concrete International, March 2007: 80°F air, 50%, 87°F concrete, 12 mph gives 0.24 */
  is(M.drying({ tc: 87, ta: 80, rh: 50, wind: 12 }), .24, .005);
  /* ACI 305.1-14, appendix A, as quoted: 90°F concrete, 100°F air, 56%, 18 mph gives 0.171 */
  is(M.drying({ tc: 90, ta: 100, rh: 56, wind: 18 }), .171, .0006);
  assert.equal(M.drying({ tc: 50, ta: 100, rh: 90, wind: 10 }), 0);
  const v = { tc: 87, ta: 80, rh: 50, wind: 12 }, r = M.relief(v, .2); is(M.drying({ ...v, wind: r.wind }), .2); is(M.drying({ ...v, tc: r.tc }), .2);
  assert.equal(M.relief({ tc: 120, ta: 60, rh: 10, wind: 20 }, .05).wind, null);
});
test('SurfaceWatch: reads the forecast, uses the stronger wind and finds the calm hours', () => {
  const at = (h, t, rh, w, unit = 'F') => ({ startTime: `2026-07-04T${String(h).padStart(2, '0')}:00:00-07:00`, temperature: t, temperatureUnit: unit, relativeHumidity: { unitCode: 'wmoUnit:percent', value: rh }, windSpeed: w });
  const h = M.hourly([at(6, 60, 90, '3 mph'), at(7, 62, 88, 'Calm'), at(14, 95, 20, '10 to 20 mph'), at(20, 70, 80, '5 mph'), at(21, 20, 80, '5 mph', 'C'), at(22, 70, null, '5 mph')], 80);
  assert.equal(h.length, 5); assert.equal(h[2].wind, 20); assert.equal(h[1].wind, 0); is(h[4].ta, 68); assert.equal(h[0].hour, 6);
  assert.deepEqual(M.calm(h, .2), [[0, 1], [3, 4]]);
});
test('BreakCheck: both ACI 318 rules, on each side of 5,000 psi', () => {
  const s = (tests, fc = 4000, metric) => M.breaks({ tests, fc, metric }).state;
  assert.equal(s([4200, 3600, 4300]), 'ok'); assert.equal(s([4200, 3500, 4300]), 'ok'); assert.equal(s([4200, 3499, 4600]), 'low'); assert.equal(s([3900, 3900, 4100]), 'under'); assert.equal(s([4100, 4200]), 'early'); assert.equal(s([4000, 4000, 4000]), 'ok');
  is(M.breaks({ tests: [5000], fc: 5000 }).floor, 4500); is(M.breaks({ tests: [6000], fc: 6000 }).floor, 5400); is(M.breaks({ tests: [4000, 4400], fc: 4000 }).sd, 282.843);
  is(M.breaks({ tests: [5000], fc: 35 * 145.0377377, metric: true }).floor / 145.0377377, 31.5);
});
test('BreakCheck: pasted numbers', () => {
  assert.deepEqual(M.numbers('4,520\n4310, 4480;4,600 abc').good, [4520, 4310, 4480, 4600]); assert.deepEqual(M.numbers('4520,4310').good, [4520, 4310]); assert.deepEqual(M.numbers('40.5 x').bad, ['x']);
});
test('YieldCheck: NRMCA CIP 8’s example is 7.9 yards, in US units and metric', () => {
  const r = M.made({ mats: [3620, 920, 14400, 11200, 2080], dens: [151], want: 8, cm: 4540 });
  is(r.total, 32220); is(r.yd3, 7.9029); is(r.diff, -.0971); is(r.pct, -1.2141); is(r.cm, 574.47, .01);
  is(M.made({ mats: [14640 / .45359237], dens: [2430 / 16.018463374] }).yd3 / M.YD3_PER_M3, 6.0247);
  const b = M.made({ mats: [29000], dens: [145] }); is(b.ft3, 200); is(b.yd3, 7.4074); assert.equal(b.diff, null); is(M.made({ mats: [29000], dens: [144, 145, 146] }).density, 145);
});
test('DoseConvert: every way of writing a rate agrees, and nothing crosses from volume to weight without a density', () => {
  const d = (rate, unit, against, more = {}) => M.dose({ rate, unit, against, dens: null, water: null, ...more });
  is(d(2, 'floz', 600).gal * 128, 12); assert.equal(d(2, 'floz', 600).lb, null); assert.equal(d(1, 'pct', 600).gal, null); is(d(1, 'pct', 600).lb, 6); is(d(16, 'ozw', 100).lb, 1); is(d(10, 'g', 100).lb, .01, 1e-9);
  is(d(65.1984, 'ml', 600).gal, d(1, 'floz', 600).gal, 1e-6); is(d(128, 'flozyd', 10).gal, d(1, 'galyd', 10).gal); is(d(4.951132, 'lm3', 10).gal, 10, 1e-4); is(d(.593276421, 'kgm3', 10).lb, 10, 1e-6);
  const w = d(1, 'galyd', 10, { dens: 9, water: 60 }); is(w.lb, 90); is(w.water, 54); assert.equal(d(1, 'galyd', 10, { dens: 9 }).water, null); assert.equal(d(1, 'galyd', 10, { water: 60 }).water, null);
});
test('WasteWatch: a gap stays a gap, and parts that add up to too much are caught', () => {
  const r = M.where({ delivered: 100, placed: 92, returned: 5, other: 0 }); assert.equal(r.left, 3); assert.equal(r.state, 'open'); is(r.share(r.left), 3);
  assert.equal(M.where({ delivered: 100, placed: 95, returned: 5, other: 0 }).state, 'closed'); assert.equal(M.where({ delivered: 100, placed: 97, returned: 5, other: 0 }).state, 'over'); assert.equal(M.where({ delivered: .3, placed: .1, returned: .2, other: 0 }).left, 0);
});
test('MixCompare: the brief’s two mixes, and an unknown never counts as zero', () => {
  const row = (kind, a, b) => ({ kind, a, b }), r = M.mixes([row('cement', 500, 350), row('scm', 100, 250), row('scm', null, null), row('water', 270, 270)]);
  assert.equal(r.rows.length, 3); is(r.a.scm, 16.6667); is(r.b.scm, 41.6667); is(r.a.ratio, .45); is(r.b.ratio, .45); assert.equal(r.rows[0].diff, -150); is(r.rows[0].pct, -30); is(r.b.total, 870);
  const u = M.mixes([row('cement', 500, 350), row('scm', null, 250), row('water', 270, 270)]); assert.deepEqual([u.a.cm, u.a.ratio, u.a.scm, u.a.total], [null, null, null, null]); is(u.b.ratio, .45); assert.equal(u.rows[1].diff, null);
  const z = M.mixes([row('cement', 500, 350), row('scm', 0, 250), row('water', null, 270)]); is(z.a.cm, 500); assert.equal(z.rows[1].pct, null); assert.equal(z.rows[1].diff, 250); assert.equal(z.a.ratio, null);
});
test('WorkabilityTrack: readings sort by time since batching, across midnight, and slump flow stays apart from slump', () => {
  const t = M.track({ start: '23:40', keys: ['slump', 'flow'], rows: [{ time: '00:20', slump: 4, flow: null }, { time: '23:55', slump: 6, flow: null }, { time: '', slump: 9, flow: null }, { time: '00:05', slump: null, flow: null, added: 'water' }] });
  assert.deepEqual(t.list.map(r => r.min), [15, 25, 40]); assert.deepEqual(t.series.map(s => s.k), ['slump']); assert.equal(t.series[0].change, -2); assert.equal(t.added.length, 1); assert.equal(M.clock('x'), null);
});
test('CarbonBudget: the worked example, and nothing unknown gets added', () => {
  const row = (vol, gwp, more = {}) => ({ vol, gwp, per: 'yd3', scope: 'a1a3', source: 'prod', ...more }), b = (rows, limit = 270000, kind = 'total') => M.budget({ rows, limit, kind });
  const r = b([row(100, 350), row(900, 250)]); is(r.total, 260000); is(r.avg, 260); is(r.room, 10000); assert.equal(r.state, 'in');
  assert.equal(b([row(100, 350), row(900, 250)], 250, 'avg').state, 'over'); is(b([row(100, 350), row(900, 250)], 270, 'avg').cap, 270000);
  for (const bad of [{ gwp: null }, { source: 'gone' }, { scope: '' }, { vol: null }]) { const x = b([row(100, 350), row(900, 250, bad)]); assert.equal(x.total, null); assert.equal(x.avg, null); assert.equal(x.state, 'open'); assert.equal(x.open.length, 1); }
  assert.equal(b([row(1000, 350), row(900, null)]).state, 'over'); assert.equal(b([row(100, 350)], null).state, 'sum'); is(b([row(M.YD3_PER_M3, 300, { per: 'm3' })]).total, 300, .01);
});
test('TestClock: the ASTM C39 windows, and both of their edges', () => {
  const H = 36e5, D = 24 * H, one = (days, done, now = 0) => M.ages({ cast: 0, now, rows: [{ days, done }] })[0];
  assert.deepEqual([1, 3, 7, 28, 90].map(d => one(d, null).allow), [.5, 2, 6, 20, 48]); is(one(56, null).allow, 56 * 24 * .02);
  assert.equal(one(7, 7 * D + 6 * H).state, 'done'); assert.equal(one(7, 7 * D + 6.1 * H).state, 'late'); assert.equal(one(7, 7 * D - 6.1 * H).state, 'early'); assert.equal(one(7, -H).state, 'before');
  assert.equal(one(7, null, 6 * D).state, 'ahead'); assert.equal(one(7, null, 7 * D).state, 'open'); assert.equal(one(7, null, 8 * D).state, 'missed');
});
test('BinderBalance: blended cement opens only on a stated amount', () => {
  const r = M.binder([{ cls: 'blend', lb: 400, scm: 0, lime: 10 }, { cls: 'scm', lb: 200 }, { cls: 'filler', lb: 50 }, { cls: 'other', lb: 30 }]); assert.equal(r.cm, 600); is(r.added, 33.3333); is(r.all, 33.3333); is(r.inLime, 40); assert.equal(r.filler, 50); assert.equal(r.loose, 30);
  const p = M.binder([{ cls: 'blend', lb: 400, scm: 25, lime: null }, { cls: 'scm', lb: 200 }]); is(p.all, 50); assert.equal(p.inLime, null); assert.equal(M.binder([{ cls: 'blend', lb: 400, scm: null, lime: null }, { cls: 'scm', lb: 200 }]).all, null);
});
test('SlopeCheck: every way of writing a slope agrees', () => {
  const s = (know, value, more = {}) => M.slope({ length: 10, know, value, ...more });
  is(s('pct', 2).fall * 12, 2.4); is(s('inft', .24).pct, 2); is(s('ratio', 50).pct, 2); is(s('drop', 2.4).pct, 2); is(s('inft', .25).pct, 2.0833); is(s('pct', 2).ratio, 50); assert.equal(s('pct', 0).ratio, null);
  const a = s('drop', 72, { along: true }); is(a.run, 8); is(a.pct, 75); assert.equal(s('drop', 130, { along: true }), null);
});
test('MixCost: prices meet their own units, and a missing one stays missing', () => {
  const r = M.cost([{ price: 160, unit: 'ton', a: 600, b: 400 }, { price: 130, unit: 'ton', a: 0, b: 200 }]); is(r.a, 48); is(r.b, 45); is(r.diff, -3);
  is(M.cost([{ price: 12.8, unit: 'gal', a: 10, b: 20 }]).b, 2); is(M.cost([{ price: 1000, unit: 'tonne', a: 1 / .45359237, b: 0 }]).a, 1); is(M.cost([{ price: 1, unit: 'l', a: 128, b: 0 }]).a, 3.7854);
  const u = M.cost([{ price: 160, unit: 'ton', a: 600, b: 400 }, { price: null, unit: 'ton', a: 0, b: 200 }]); assert.equal(u.b, null); assert.equal(u.diff, null); assert.equal(u.open.length, 1);
});
test('ColdWatch: hours under the plan, in runs, with the plan itself not counted', () => {
  const r = M.cold([41, 40, 39, 30, 42, 38].map(ta => ({ ta })), 40); assert.equal(r.under, 3); assert.deepEqual(r.runs, [[2, 3], [5, 5]]); assert.equal(r.low, 3); assert.equal(M.cold([{ ta: 45 }], 40).under, 0);
  const t = M.temps([{ startTime: '2027-01-05T06:00:00-08:00', temperature: 0, temperatureUnit: 'C' }]); is(t[0].ta, 32); assert.equal(t[0].hour, 6);
});
test('MaturityTrack: a log is read as written, and a gap stays a gap', () => {
  const r = M.readings('Time, Concrete\n1/5/2027 8:00 AM, 62, 41\n1/5/2027 10:00 AM, 66\nno idea\n1/5/2027 12:00 PM, 73\n1/6/2027 12:00 AM, 60'); assert.equal(r.list.length, 4); assert.deepEqual(r.bad, [5 - 1]); assert.equal(r.kind, 'date');
  const g = M.log(r.list); assert.equal(g.hours, 16); assert.equal(g.high.t, 73); assert.equal(g.low.t, 60); assert.deepEqual(g.gaps, [[4, 16]]); assert.equal(M.readings('0, 60\n0.5, 62\n1, 65').kind, 'hours');
});
test('PourPulse: a pour past midnight, and an unknown load stops the rate', () => {
  const p = M.pulse({ planned: 40, loads: [{ arr: '23:20', start: '23:30', end: '23:45', qty: 10 }, { arr: '23:50', start: '00:00', end: '00:15', qty: 10 }] }); assert.equal(p.placed, 20); assert.equal(p.list[1].wait, 10); assert.equal(p.gaps[0].min, 15); is(p.rate, 26.6667); assert.equal(p.left, 20); is(p.more, .75);
  const u = M.pulse({ planned: 40, loads: [{ arr: '', start: '7:00', end: '7:30', qty: null }, { arr: '', start: '7:30', end: '8:00', qty: 10 }] }); assert.equal(u.unknown, 1); assert.equal(u.rate, null); assert.equal(u.more, null);
});
