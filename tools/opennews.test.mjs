import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { problems, view, onMap } = createRequire(import.meta.url)('./opennews-lib.js');
const { checkProjects } = createRequire(import.meta.url)('./map-community.js');
const now = new Date('2027-01-10T12:00:00Z');
const brief = (over = {}) => ({ id: 'ON-2027-001', slug: 'a-test', title: 'A test', summary: 'A made-up record for this test.', desk: 'cement', regions: ['us'], date: '2027-01-05', happened: 'x', matters: 'x', unknown: 'x', watch: 'x', place: { name: 'Reno', lat: 39.5, lon: -119.8 },
  sources: [{ publisher: 'P', title: 'T', url: 'https://example.com/a', kind: 'official', published: null, checked: '2027-01-06' }], approved: { by: 'A Person', at: '2027-01-07T09:00:00-08:00' }, published: '2027-01-07T10:00:00-08:00', ...over });
const says = (over, re) => assert.match(problems([brief(over)], { now }).join('\n'), re);
test('a complete brief passes, and so does an empty list', () => { assert.deepEqual(problems([brief()], { now }), []); assert.deepEqual(problems([]), []) });
test('nothing is published without a named approval first', () => { says({ approved: undefined }, /not been approved/); says({ approved: { by: '', at: '2027-01-07T09:00:00-08:00' } }, /not been approved/); says({ published: '2027-01-07T08:00:00-08:00' }, /before it was approved/) });
test('dates are real, and never in the future', () => { says({ date: '2027-02-30' }, /needs the date/); says({ date: '2027-01-20' }, /future/); assert.deepEqual(problems([brief({ date: '2026-12' })], { now }), []) });
test('every brief has a source of a known kind', () => { says({ sources: [] }, /at least one source/); says({ sources: [{ ...brief().sources[0], url: 'http://example.com' }] }, /https/); says({ sources: [{ ...brief().sources[0], kind: 'rumor' }] }, /unknown kind/) });
test('our own news is always marked as ours', () => { says({ desk: 'openbatch' }, /together/); says({ sources: [{ ...brief().sources[0], kind: 'openbatch' }] }, /together/) });
test('private notes can’t slip into the public file', () => says({ lead_notes: 'x' }, /isn't allowed/));
test('newest news comes first, whatever day we published it', () => { const v = view([brief({ date: '2026-12-01' }), brief({ id: 'ON-2027-002', slug: 'b', date: '2027-01-05', published: '2027-01-06T10:00:00-08:00' })]); assert.deepEqual(v.all.map(a => a.slug), ['b', 'a-test']) });
test('a chart needs a source and figures above zero', () => { const bars = [{ label: 'a', text: '1', value: 1 }, { label: 'b', text: '2', value: 2 }], c = { title: 't', unit: 'u', source: 's', bars }; assert.deepEqual(problems([brief({ chart: c })], { now }), []); says({ chart: { ...c, source: '' } }, /chart without/); says({ chart: { ...c, bars: [bars[0], { ...bars[1], value: 0 }] } }, /chart without/) });
test('bars are drawn to scale', async () => { const { chart } = createRequire(import.meta.url)('./opennews-art.js'); const w = [...(await chart({ title: 't', unit: 'u', bars: [{ label: 'a', text: '1', value: 100 }, { label: 'b', text: '2', value: 25 }] })).matchAll(/<rect[^>]* width="([\d.]+)"/g)].map(m => +m[1]); assert.equal(w.length, 4); assert.ok(Math.abs(w[0] / w[1] - 4) < .01) });
test('a story is breaking for four hours from its announcement, then joins the rest', () => {
  const list = [brief(), brief({ id: 'ON-2027-002', slug: 'b', date: '2027-01-10', announced: '2027-01-10T01:30:00-08:00' })];
  assert.deepEqual(problems(list, { now }), []);
  const soon = view(list, { now }), later = view(list, { now: new Date('2027-01-10T13:30:00Z') });
  assert.deepEqual([soon.breaking.map(a => a.slug), soon.lead.slug], [['b'], 'a-test']);
  assert.deepEqual([later.breaking.length, later.lead.slug], [0, 'b']);
  says({ announced: 'today' }, /full time/); says({ announced: '2027-01-11T09:00:00Z' }, /in the future/); says({ announced: '2027-01-01T09:00:00Z' }, /match its date/);
});
test('the ticker only repeats figures the brief states', () => { assert.deepEqual(problems([brief({ happened: 'It rose 4.3 percent.', tape: [{ label: 'x', value: '4.3%' }] })], { now }), []); says({ tape: [{ label: 'x', value: '9%' }] }, /isn't in the brief: 9/); says({ tape: [{ label: 'x', value: '' }] }, /without a label/) });
test('every story has a real place, and a head office says so', () => {
  says({ place: undefined }, /needs a place/); says({ place: { name: 'Reno', lat: 139, lon: 0 } }, /needs a place/); says({ place: { lat: 1, lon: 1 } }, /needs a place/); says({ place: { ...brief().place, hq: '' } }, /needs a place/);
  const v = view([brief(), brief({ id: 'ON-2027-002', slug: 'b', place: { ...brief().place, hq: 'P' } })], { now });
  assert.deepEqual(v.globe.map(a => a.spot), ['Reno', 'Headquarters: Reno']);
});
test('early news says who reported it, stays out of the ticker, and is confirmed with a date', () => {
  const early = { from: 'A group', confirming: 'the new rule' }, tape = [{ label: 'x', value: '4%' }], a = brief({ early, tape, happened: 'Up 4%.' });
  assert.deepEqual(problems([a], { now }), []); assert.equal(view([a], { now }).tape.length, 0);
  says({ early: { from: 'A group' } }, /early news, so it needs/); says({ early, confirmed: '2027-01-08' }, /at once/); says({ confirmed: '2027-02-08' }, /day it was confirmed/);
  assert.equal(view([brief({ confirmed: '2027-01-08' })], { now }).all[0].confirmedDay, 'January 8, 2027');
});
test('a filing says what it is, and our view stays apart from the record', () => {
  const filing = { kind: 'patent', number: 'US 1 B2', owner: 'A Co.', filed: '2024-01-02', granted: '2027-01-05' }, outlook = { means: 'x', chances: 'x' }, a = { desk: 'patents', filing, outlook };
  assert.deepEqual(problems([brief(a)], { now }), []);
  says({ desk: 'patents', filing }, /together/); says({ filing, outlook }, /together/);
  says({ ...a, filing: { ...filing, kind: 'application' } }, /grant date only/); says({ ...a, filing: { ...filing, granted: undefined } }, /grant date only/); says({ ...a, filing: { ...filing, filed: '2024-02-31' } }, /real dates/);
  says({ ...a, outlook: { means: 'x' } }, /"means" and "chances"/);
  const { granted, ...asked } = filing, row = f => view([brief({ ...a, filing: f })], { now }).all[0].filingRows[0][1];
  assert.deepEqual([row(filing), row({ ...asked, kind: 'application' })], ['Patent granted', 'Patent application, not granted']);
});
test('the small map shows the picture of its own place, and a place without one shows none', () => { const { placeMap, hasMap } = createRequire(import.meta.url)('./opennews-place.js'), here = { name: 'Stafford, Texas', lat: 29.62, lon: -95.56 }; assert.ok(hasMap(here)); assert.match(placeMap(here), /src="\/opennews\/maps\/29\.62_-95\.56\.webp"[^>]+alt="Map showing Stafford, Texas"/); assert.equal(placeMap({ name: 'Nowhere', lat: 0, lon: 0 }), '') });
test('a brief and its project on OpenMap link to each other', () => {
  const places = { bridge: 'A bridge' }, a = brief({ map: ['bridge'] });
  assert.deepEqual(problems([a], { now, places }), []);
  assert.match(problems([brief({ map: ['nowhere'] })], { now, places }).join(), /isn't on OpenMap: nowhere/);
  const v = view([a], { places });
  assert.deepEqual(v.all[0].places, [{ name: 'A bridge', url: '/map/#bridge' }]);
  assert.deepEqual(onMap(v.all), { bridge: [{ title: 'A test', url: '/opennews/a-test/' }] });
});
test('a project needs a state, a pin and a source before it is mapped', () => {
  const row = { id: 'bridge', layer: 'projects', type: 'Bridge', name: 'A bridge', city: 'Boise', state: 'ID', lat: '43.6', lon: '-116.2', pin: 'exact', mix: 'x', evidence: 'x', source_name: 'x', source_url: 'https://example.com', checked: '2026-12-31' };
  assert.deepEqual(checkProjects([row]), []);
  for (const [over, re] of [[{ state: 'TX' }, /state the map covers/], [{ lat: '0' }, /outside the map/], [{ source_url: '' }, /https address/], [{ mix: '' }, /needs a mix/]]) assert.match(checkProjects([{ ...row, ...over }]).join(), re);
});

test('an update or correction to a published story carries a note with its real time', () => {
  const live = list => problems(list, { now }), base = brief({ published: '2026-12-31T17:25:00-08:00', approved: { by: 'A Person', at: '2026-12-31T17:22:00-08:00' } });
  const note = { at: '2027-01-05T09:30:00-08:00', kind: 'correction', what: 'The load size was wrong.' }, withNotes = updates => [{ ...base, updates }];
  assert.deepEqual(live(withNotes([note])), []);
  assert.equal(view(withNotes([{ ...note, at: '2027-01-02T09:30:00-08:00', kind: 'update' }, note]), { now }).all[0].updates[0].name, 'OpenBatch correction');
  assert.equal(view(withNotes([note]), { now }).all[0].updates[0].when, 'January 5, 2027, 9:30 AM Pacific time');
  for (const wrong of [[], [{ ...note, at: '2027-01-05' }], [{ ...note, at: '2026-01-05T09:30:00-08:00' }], [{ ...note, at: '2027-03-05T09:30:00-08:00' }], [{ ...note, kind: 'edit' }], [{ ...note, what: ' ' }]]) assert.ok(live(withNotes(wrong)).length, JSON.stringify(wrong));
});
