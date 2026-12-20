import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseTicket, corrections, summarizeMaterials, toNumber } from '../../field-app/core/ticket.js';

const text = readFileSync(new URL('./fixtures/ticket-sample.txt', import.meta.url), 'utf8');

test('parses header fields with their source lines', () => {
  const r = parseTicket(text);
  const v = k => r.fields[k] && r.fields[k].value;
  assert.equal(v('producer'), 'Sample Ready Mix');
  assert.equal(v('plant'), '04 North Yard');
  assert.equal(v('ticketNo'), '558812');
  assert.equal(v('truckNo'), '217');
  assert.equal(v('batchDate'), '10/02/2026');
  assert.equal(v('batchTime'), '07:42');
  assert.equal(v('mixId'), 'SSC-4000-F');
  assert.equal(Number(v('batchYd3')), 9.5);
  assert.equal(Number(v('jobsiteWaterGal')), 8);
  assert.match(v('mixWater'), /^290 gal$/);
  assert.match(r.fields.ticketNo.raw, /Ticket No/);
});

test('uses the batched column, not design or required', () => {
  const r = parseTicket(text);
  const by = n => r.materials.find(m => m.name.toUpperCase().startsWith(n));
  assert.equal(by('SLAG').qty, 4925); assert.equal(by('SLAG').unit, 'lb'); assert.equal(by('SLAG').group, 'cementitious');
  assert.equal(by('SAND').qty, 12880); assert.equal(by('SAND').group, 'aggregate');
  assert.equal(by('#57').qty, 17050);
  assert.equal(by('AIR').qty, 7.6); assert.equal(by('AIR').group, 'admixture');
  assert.equal(by('HRWR').qty, 38.5);
  assert.equal(by('MACRO').qty, 47.5); assert.equal(by('MACRO').group, 'fiber');
  const s = summarizeMaterials(r.materials);
  assert.match(s.cementitious, /SLAG CEMENT GGBFS 4925 lb/);
  assert.match(s.admixtures, /HRWR 38.5 oz/);
});

test('missing fields stay null, never zero', () => {
  const r = parseTicket('Ticket: 1234\nsome unreadable smudge');
  assert.equal(r.fields.ticketNo.value, '1234');
  assert.equal(r.fields.batchYd3, undefined);
  assert.ok(r.missing.includes('batchYd3'));
  assert.ok(r.missing.includes('jobsiteWaterGal'));
  assert.deepEqual(parseTicket('').materials, []);
});

test('records corrections between read and accepted values', () => {
  const c = corrections({ ticketNo: '55881Z', batchYd3: '9.50', plant: null }, { ticketNo: '558812', batchYd3: '9.50', plant: '04' });
  assert.deepEqual(c, [{ field: 'ticketNo', read: '55881Z', accepted: '558812' }, { field: 'plant', read: null, accepted: '04' }]);
});

test('number reading handles thousands separators and O/0 confusion', () => {
  assert.equal(toNumber('12,880 lb'), 12880);
  assert.equal(toNumber('1O5'), 105);
  assert.equal(toNumber('none'), null);
});

test('real Tesseract output (single-spaced columns, "1b" for lb) parses the same values', () => {
  const r = parseTicket(readFileSync(new URL('./fixtures/ticket-ocr-tesseract.txt', import.meta.url), 'utf8'));
  const v = k => r.fields[k] && r.fields[k].value;
  assert.equal(v('ticketNo'), '558812');
  assert.equal(v('truckNo'), '217');
  assert.equal(v('mixId'), 'SSC-4000-F');
  const by = n => r.materials.find(m => m.name.toUpperCase().startsWith(n));
  assert.deepEqual([by('SLAG').name, by('SLAG').qty, by('SLAG').unit], ['SLAG CEMENT GGBFS', 4925, 'lb']);
  assert.deepEqual([by('SAND').name, by('SAND').qty], ['SAND', 12880]);
  assert.deepEqual([by('#57').name, by('#57').qty], ['#57 STONE', 17050]);
  assert.equal(by('MACRO').unit, 'lb');
});
