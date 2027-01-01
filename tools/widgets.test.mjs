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
