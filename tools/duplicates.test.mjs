/* The duplicate checker: what it must catch, and what it must leave alone. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { events, places, stories, repeats } = require('./duplicates-lib.js'), { check, mapped } = require('./duplicates.js');
const sure = l => l.filter(m => m.sure).length;
const event = x => ({ id: 'a', title: 'NRMCA Annual Convention', organizer: 'National Ready Mixed Concrete Association', start: '2027-03-07', end: '2027-03-10', city: 'Dallas, TX', states: ['TX'], venue: '', url: 'https://nrmca.org/a', ...x });
const spot = x => ({ id: 'a', type: 'Ready-mix concrete', name: 'Harbor Ready Mix', address: '120 Mill Street', city: 'Tacoma', state: 'WA', lat: '47.25', lon: '-122.44', website: '', phone: '', ...x });
const brief = x => ({ id: 'a', title: 'Brimstone wins back a $189 million federal award', summary: '', date: '2026-12-21', sources: [{ url: 'https://www.example.com/news/award?utm_source=x' }], ...x });

test('one event from two organizers, under another name', () => {
  assert.equal(sure(events([event(), event({ id: 'b', title: 'National Ready Mixed Concrete Association 2027 Annual Convention', organizer: 'WACA', url: 'https://waca.org/b' })])), 1);
  assert.equal(sure(events([event(), event({ id: 'b', organizer: 'WACA', url: 'https://waca.org/b', start: '2027-03-08' })])), 1, 'organizers disagree on the day');
});
test('a class in two cities, two dates or two levels is not one event', () => {
  const c = x => event({ title: 'ACI Concrete Field Testing Technician Grade 1', city: 'Seattle area, WA', states: ['WA'], end: '2027-03-07', ...x });
  assert.equal(sure(events([c(), c({ id: 'b', city: 'Spokane area, WA' }), c({ id: 'c', start: '2027-03-14', end: '2027-03-14' }), c({ id: 'd', title: 'ACI Concrete Field Testing Technician Grade 2' })])), 0);
});
test('one company under two spellings of its name or address', () => {
  for (const x of [{ name: 'Harbor Ready-Mix Co., Inc.', address: '120 Mill St.' }, { address: '120 N Mill St Ste 4', lat: '47.28' }, { name: 'H.A.R.B.O.R. Ready Mix' }, { address: '', lat: '47.20' }]) assert.equal(sure(places([spot(), spot({ id: 'b', ...x })])), 1, JSON.stringify(x));
});
test('companies that share an address, and one company in two places, stay', () => {
  assert.equal(places([spot(), spot({ id: 'b', name: 'Cascade Testing Laboratory', type: 'Testing laboratory' })]).length, 0);
  assert.equal(sure(places([spot(), spot({ id: 'b', address: '900 Port Road', lat: '47.30' })])), 0);
  assert.equal(places([spot({ name: 'Iron Workers Local 29' }), spot({ id: 'b', name: 'Iron Workers Local 516' })]).length, 0);
  assert.equal(places([spot(), spot({ id: 'b', layer: 'projects', name: 'Harbor Ready Mix' })]).length, 0, 'a project is not a company');
});
test('one project under two names', () => {
  const p = x => spot({ layer: 'projects', name: 'Bellevue 600, Amazon', source_url: 'https://example.org/case', ...x });
  assert.equal(sure(places([p(), p({ id: 'b', name: 'Amazon Bellevue 600 Tower' })])), 1);
  assert.equal(sure(places([p(), p({ id: 'b', name: 'Downtown office tower' })])), 1, 'same source, same spot');
});
test('one story from one source, or told twice', () => {
  assert.equal(sure(stories([brief(), brief({ id: 'b', title: 'Another headline', sources: [{ url: 'http://example.com/news/award/' }] })])), 1);
  const u = { sources: [{ url: 'https://other.org/1' }] };
  assert.equal(sure(stories([brief(), brief({ id: 'b', title: 'Federal award of $189 million restored to Brimstone', ...u })])), 1);
  assert.equal(sure(stories([brief(), brief({ id: 'b', title: 'Brimstone opens an office in Reno', ...u })])), 0);
});
test('a new record is checked against the list', () => assert.equal(repeats('calendar', event({ id: 'new' }), [event(), event({ id: 'c', title: 'Slab school' })]).length, 1));
test('a second copy of any real listing is caught', () => {
  const all = mapped(), some = all.filter((r, i) => i % 40 === 0 && r.address);
  const missed = some.filter(r => !repeats('map', { ...r, id: 'copy', name: r.name.toUpperCase() + ' LLC' }, [r]).length);
  assert.ok(some.length > 50); assert.deepEqual(missed.map(r => r.name), []);
  for (const [kind, list] of [['calendar', require('../src/_data/events.json')], ['news', require('../src/_data/opennewsBriefs.json')]]) for (const r of list) assert.ok(repeats(kind, { ...r, id: 'copy' }, [r]).length, r.id);
});
test('nothing is listed twice without a decision', () => assert.deepEqual(check().fresh.map(m => m.line), []));
