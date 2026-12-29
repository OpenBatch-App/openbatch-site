/* Checks for why-scene/sums.js, from the "Numerical checks for development" table in the December 28, 2026 brief.
   Run: node --test tools/why-sums.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import sums from '../why-scene/sums.js';
const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);

test('working time: 60 and 115 minutes left, 55 apart', () => {
  /* the brief's 15 minutes of "other elapsed time" is a 10-minute wait and a 5-minute move to the forms */
  const r = sums.clock({ drive: 45, wait: 10, move: 5, limit: 120 });
  assert.equal(r.ready, 60); assert.equal(r.site, 5); assert.equal(r.readyLeft, 60); assert.equal(r.siteLeft, 115); assert.equal(r.siteLeft - r.readyLeft, 55);
});
test('no working time entered: age only, nothing left over is shown', () => {
  const r = sums.clock({ drive: 45, wait: 10, move: 5, limit: '' });
  assert.equal(r.ready, 60); assert.equal(r.readyLeft, null); assert.equal(r.siteLeft, null);
});
test('a blank drive time gives no ready-mix age, not a zero', () => {
  const r = sums.clock({ drive: '', wait: 10, move: 5, limit: 120 });
  assert.equal(r.ready, null); assert.equal(r.gap, null); assert.equal(r.readyLeft, null); assert.equal(r.site, 5);
});
test('unknown water-contact time: no age, labelled unconfirmed', () => {
  assert.equal(sums.age({ water: null, now: 600 }).age, null);
  assert.match(sums.age({ water: null, now: 600 }).note, /unconfirmed/);
  assert.equal(sums.age({ water: 540, now: 600, confirmed: false }).age, null);
  assert.equal(sums.age({ water: 540, now: 600 }).age, 60);
  assert.equal(sums.age({ water: 610, now: 600 }).age, null);
});
test('2% and 5% surplus', () => {
  assert.equal(sums.surplus({ needed: 10000, percent: 2 }), 200); assert.equal(sums.surplus({ needed: 10000, percent: 5 }), 500);
  assert.equal(sums.surplus({ needed: 100, percent: 2 }), 2); assert.equal(sums.surplus({ needed: 100000, percent: 5 }), 5000);
  assert.equal(sums.surplus({ needed: '', percent: 5 }), null);
});
test('crew of 20 at $85 an hour for 30 minutes: $850', () => {
  assert.equal(sums.crew({ people: 20, rate: 85, minutes: 30 }), 850); assert.equal(sums.crew({ people: 20, rate: 85, minutes: 60 }), 1700);
  assert.equal(sums.crew({ people: 20, rate: 85, minutes: 1200 }), 34000); assert.equal(sums.crew({ people: 20, rate: '', minutes: 30 }), null);
});
test('production comparison: 36.6 kg, about 14.7%', () => {
  const r = sums.carbon({ a: 248.7, b: 212.1 }); near(r.diff, 36.6, 1e-6); assert.equal(r.percent.toFixed(1), '14.7');
});
test('40 out, 25 in: stock falls 15 an hour, then 25 is the limit', () => {
  const r = sums.day({ output: 40, supply: 25, stock: 60, hours: 10 });
  assert.equal(r.draw, 15); assert.equal(r.empty, 4); assert.equal(r.steady, 25); assert.equal(r.made, 40 * 4 + 25 * 6);
  const enough = sums.day({ output: 40, supply: 25, stock: 200, hours: 10 }); assert.equal(enough.empty, null); assert.equal(enough.made, 400); assert.equal(enough.left, 50);
  assert.equal(sums.day({ output: 20, supply: 25, stock: 60, hours: 10 }).steady, 20);
});
test('missing or zero denominators give a message and no figure', () => {
  const r = sums.carbon({ a: 0, b: 212.1 }); assert.equal(r.percent, null); assert.ok(r.note);
  assert.ok(sums.day({ output: 0, supply: 25, stock: 60, hours: 10 }).note); assert.equal(sums.day({ output: 0, supply: 25, stock: 60, hours: 10 }).made, undefined);
});
test('haul distance: the two routes tie at 36.5 miles one way', () => {
  const r = sums.haul(15); near(r.base, 185.4346, 1e-4); near(r.site, 212.0582, 1e-4); near(r.perMile, .7293, 1e-4); near(r.tie, 36.5064, 1e-3);
  assert.ok(r.ready < r.site); assert.ok(sums.haul(60).ready > r.site); assert.equal(sums.haul('').ready, null);
});
test('the haul inputs are the ones CarbonLab uses', async () => {
  const fs = await import('node:fs'), js = ['compare.js', 'model.js'].map(f => new URL('../carbonlab/' + f, import.meta.url)).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (const s of ['DIESEL = 10.21', 'TON_MILE = .186']) assert.ok(js.includes(s), s);
});
