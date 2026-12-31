/* OpenSpecs: the limits, the checker's phrases and the Word file. Run by "npm run build". */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), R = need('../open-specs/rules.js'), D = need('../open-specs/draft.js'), W = need('../open-specs/docx.js');
const ids = t => R.check(t).found.map(f => f.rule.id);
const K = o => ({ name: 'Footings', psi: 5000, age: 28, agg: '3/4', f: 'F0', s: 'S0', w: 'W0', c: 'C0', steel: 'rebar', ...o });

test('every rule finds its own example and names a real source', () => {
  for (const r of R.RULES) { if (r.old) assert.ok(ids(r.old).includes(r.id), r.id); for (const s of [...r.src]) assert.ok(R.SOURCES[s], r.id); }
  for (const m of R.MISSING) for (const s of m.src) assert.ok(R.SOURCES[s], m.id);
});
test('ordinary current wording is left alone', () => {
  for (const t of ['Cement: ASTM C150, ASTM C595 or ASTM C1157.', 'Hot weather: comply with ACI 305.1.', 'Cold weather: comply with ACI 306.1.', 'Comply with ACI SPEC-301.', 'Slump: as selected by Contractor and stated in the submittal.', 'Cure for 7 days.', 'Slag cement: ASTM C989.', 'Submit an EPD for each mixture.', 'Mixing water: ASTM C1602, potable or recycled.'])
    assert.deepEqual(ids(t), [], t);
});
test('common variants are found', () => {
  const has = (t, id) => assert.ok(ids(t).includes(id), `${id}: ${t}`);
  has('Provide not less than 517 lbs. of cement per cubic yard.', 'min-cement'); has('Fly ash is not permitted.', 'scm-cap'); has('Do not use fly ash in exposed concrete.', 'scm-cap'); has('Use up to 20% fly ash.', 'scm-cap');
  has('Discharge within 1-1/2 hours.', 'time'); has('W/C ratio: 0.45 max.', 'wcm'); has('Perform work in accordance with ACI 318.', 'code-ref'); has('ACI 305R', 'guides'); has('Slump shall be 4" +/- 1".', 'slump'); has('Minimum 25 percent slag cement.', 'scm-min');
});
test('missing items are listed only for a long enough text', () => {
  assert.equal(R.check('Concrete.').missing.length, 0);
  assert.equal(R.check('Concrete work here. '.repeat(100)).missing.length, R.MISSING.length);
});
test('limits follow the exposure classes', () => {
  const l = (o, c) => { const x = D.limits(K(o), c); return [x.f, x.wcm, x.psi, x.air, x.chloride]; };
  assert.deepEqual(l({}, '25'), ['F0', 0, 2500, 0, 1]);
  assert.deepEqual(l({ f: 'F1' }, '25'), ['F1', .55, 3500, 5, 1]);
  assert.deepEqual(l({ f: 'FD', c: 'C2' }, '25'), ['F2', .4, 5000, 6, .15]);
  assert.deepEqual(l({ f: 'FD', c: 'C1' }, '19'), ['F3', .4, 5000, 6, .3]);
  assert.deepEqual(l({ f: 'FD', c: 'C2', steel: 'none' }, '19'), ['F3', .45, 4500, 6, 0]);
  assert.deepEqual(l({ f: 'F2', agg: '3/8', w: 'W2', s: 'S1', steel: 'pre' }, '25'), ['F2', .45, 4500, 7.5, .06]);
  assert.equal(D.limits(K({ f: '' }), '25').open, true);
});
const base = { code: '25', codeSure: true, kind: 'building', carbon: 'epd', classes: [K()] }, all = o => D.text(D.draft({ ...base, ...o }));
test('open choices stay in brackets and are listed', () => {
  const r = D.draft({ ...base, classes: [K({ f: '', psi: '' })] }), t = D.text(r);
  assert.match(t, /\[F\?\]/); assert.ok(r.todo.some(x => /freezing exposure/.test(x.what))); assert.ok(r.todo.some(x => /set the specified strength/.test(x.what)));
  assert.ok(D.draft({ ...base, classes: [K({ psi: 3000, c: 'C2' })] }).todo.some(x => /3,000 psi is below the 5,000 psi/.test(x.what)));
});
test('F3 limits appear only for ACI 318-19 with deicing salt', () => {
  const salt = [K({ f: 'FD', c: 'C2' })];
  assert.match(all({ code: '19', classes: salt }), /exposure class F3, limit the share/); assert.doesNotMatch(all({ code: '25', classes: salt }), /F3/);
});
test('the draft passes its own checker, whatever is chosen', () => {
  for (const kind of ['building', 'paving']) for (const carbon of ['epd', 'budget', 'class']) {
    const t = all({ kind, carbon, newer: true, trial: true, onsite: true, shrink: true, classes: [K({ f: 'F2', s: 'S3', w: 'W2', c: 'C2', age: 56 })] }), c = R.check(t);
    assert.deepEqual(c.found.map(f => [f.rule.id, f.quotes]), []); assert.deepEqual(c.missing.map(m => m.id), []); assert.doesNotMatch(t, /undefined|NaN|null/);
  }
});
test('a Word file can be written and read back', async () => {
  const r = D.draft({ ...base, project: 'Pier 5 <A & B>' }), back = await W.read(W.write(D.flat(r)));
  assert.match(back, /SECTION 03 30 00/); assert.match(back, /Pier 5 <A & B>/); assert.match(back, /END OF SECTION/);
});
