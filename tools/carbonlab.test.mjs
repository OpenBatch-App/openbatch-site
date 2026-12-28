// The arithmetic and the evidence rules behind /carbonlab/. Run: node --test tools/carbonlab.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('../carbonlab/model.js');

const base = { volume: 100, oneWay: 15, mpg: 3.5, load: 8, tons: 1.87, milesA: 30, milesB: 60, ingredientsA: 170, ingredientsB: 170, plant: 5, prep: 12, siteFuel: .5, mobilize: 40, siteMove: 0, mixedIn: 'truck', recordA: null, recordB: null };
const at = (x = {}) => ({ ...base, ...x }), is = (a, b) => assert.ok(Math.abs(a - b) <= .001, `${a} should be ${b}`);
const T20 = .8 * 269.49;

test('the starting example adds up through production and delivery', () => {
  const { a, b, difference } = M.compare(at());
  is(a.production, 188.716386); is(b.production, 212.0582); is(a.delivery, 7.6575); is(b.delivery, 0); is(a.delivered, 196.373886); is(difference, 15.684314);
});
test('the routes match at 36.5 miles one way, and the lower route changes there', () => {
  const d = M.distance(at()); assert.equal(d.type, 'cross'); is(d.at, 36.506405);
  const c = M.compare(at({ oneWay: d.at })); is(c.a.delivered, 212.0582); is(c.difference, 0);
  assert.ok(M.compare(at({ oneWay: 36 })).difference > 0); assert.ok(M.compare(at({ oneWay: 37 })).difference < 0);
});
test('a plant 60 miles away', () => {
  const { a, b, difference } = M.compare(at({ oneWay: 60 })); is(a.production, 198.561743); is(a.delivered, 229.191743); is(b.delivered, 212.0582);
  assert.ok(Math.abs(100 * difference / a.delivered + 7.48) < .01);
});
test('break-even volume', () => {
  assert.deepEqual(M.volume(at()), { type: 'never', lower: 'a' });
  const v = M.volume(at({ oneWay: 60 })); is(v.at, 19.248223); is(M.compare(at({ oneWay: 60, volume: v.at })).difference, 0);
  assert.equal(M.volume(at({ mobilize: 0 })).lower, 'a'); assert.equal(M.volume(at({ mobilize: 0, oneWay: 60 })).lower, 'b');
});
test('production targets, and whole yards and miles on the safe side', () => {
  const t = M.targets(at(), T20); is(t.volume.at, 53.611279); assert.equal(t.volume.whole, 54); is(t.miles.at, 70.159853); assert.equal(t.miles.whole, 70);
  const made = x => M.against(M.onSite(at(x)).production, T20);
  assert.deepEqual([made({ volume: 53 }), made({ volume: 54 }), made({ milesB: 70 }), made({ milesB: 71 })], ['above', 'below', 'below', 'above']);
  assert.equal(M.targets(at({ prep: 90 }), T20).volume.type, 'none'); assert.equal(M.targets(at({ prep: 90 }), T20).miles.type, 'none');
  assert.equal(M.targets(at({ mobilize: 0 }), T20).volume.type, 'any');
});
test('the other examples', () => {
  const small = M.onSite(at({ volume: 30 })).production; is(small, 221.587533); assert.equal(M.against(small, T20), 'above');
  is(M.onSite(at({ milesB: 300 })).production, 295.535); is(M.readyMix(at({ ingredientsA: 230 })).production, 248.716386);
  const central = M.readyMix(at({ mixedIn: 'plant' })); is(central.production, 185.4346); is(central.delivered, 196.373886);
});
test('three editions of the industry average give three different answers', () => {
  const { a, b } = M.compare(at()), say = e => [a, b].map(r => M.against(r.production, .8 * M.AVERAGES[e].pnw[1])).join();
  assert.deepEqual([say(2020), say('air'), say('plain')], ['below,below', 'below,above', 'above,above']);
});
test('on-site already lower at zero miles, and equal at zero miles', () => {
  assert.deepEqual(M.distance(at({ ingredientsB: 100 })), { type: 'never', lower: 'b' });
  const level = M.readyMix(at({ oneWay: 0 })).delivered - M.onSite(at()).delivered; assert.equal(M.distance(at({ ingredientsB: 170 + level })).at, 0);
});
test('a record replaces production and nothing is counted twice', () => {
  const r = delivery => at({ recordA: { value: 200, delivery } });
  assert.equal(M.readyMix(r(null)).production, 200); assert.equal(M.compare(r(null)).difference, null); assert.equal(M.distance(r(null)).type, 'blocked');
  is(M.readyMix(r('trip')).delivered, 207.6575); assert.equal(M.distance(r(9)).type, 'blocked');
  const d = M.distance(r('trip')); is(M.compare({ ...r('trip'), oneWay: d.at }).difference, 0);
  const b = at({ recordB: { value: 190, delivery: 0 } }); assert.equal(M.volume(b).type, 'blocked'); assert.equal(M.targets(b, T20).miles.type, 'blocked'); assert.equal(M.distance(b).type, 'cross');
  is(M.perYard(100, 'm3'), 76.45549);
});

const epd = { kind: 'epd', value: 200, scope: 'a1a3', reference: 'EPD 1', version: '1', place: 'Plant 2, Everett', mix: 'Mix 7', until: '2031-01-01', review: 'verified', design: 'Mix 7 sheet' };
const ask = x => M.screen({ production: 200, average: 269.49, band: 57.3, option: 1, volume: 100, use: 'nonstructural', novel: true, novelSource: 'Data sheet', shared: true, today: '2026-12-28', record: epd, ...x });
test('choosing a record type is not evidence', () => {
  for (const kind of ['epd', 'lca', 'mix']) { const s = ask({ production: 188.7, volume: 30, record: { kind } }); assert.equal(s.state, 'papers'); assert.ok(s.lacks.includes('the whole-mix value')); }
  for (const k of Object.keys(epd).filter(k => !['kind', 'design'].includes(k))) assert.equal(ask({ record: { ...epd, [k]: k === 'value' ? NaN : '' } }).state, 'papers', k);
  assert.equal(ask({ record: { ...epd, until: '2026-12-27' } }).state, 'papers');
});
test('the best answer is ready for review, and only with everything on file', () => {
  assert.equal(ask().state, 'review'); assert.equal(ask({ shared: false }).state, 'papers'); assert.equal(ask({ novel: false }).state, 'papers'); assert.equal(ask({ novelSource: ' ' }).state, 'papers');
  assert.equal(ask({ production: 215.592 }).carbon, 'at'); assert.equal(ask({ production: 216 }).state, 'above');
});
test('each option keeps its own rules', () => {
  const mix = { kind: 'mix', value: 200, scope: 'a1a3', mix: 'Mix 7', reference: 'LCA software 4.1' };
  assert.equal(ask({ record: mix }).state, 'review'); assert.equal(ask({ option: 2, production: 50, record: mix }).state, 'papers');
  assert.equal(ask({ option: 2, production: 50, novel: false }).state, 'review'); assert.equal(ask({ option: 2, production: 58 }).state, 'above');
  assert.ok(Math.abs(M.bandA(4000).actual - 27.58) < .005); assert.equal(M.bandA(4000).mpa, 25);
});
test('installed minimums stand apart from carbon', () => {
  const s = (volume, use) => ask({ volume, use }).enough;
  assert.deepEqual([s(14.99, 'structural'), s(15, 'structural'), s(29.99, 'nonstructural'), s(30, 'nonstructural')], [false, true, false, true]);
  assert.equal(ask({ volume: 29.99 }).state, 'short');
});
