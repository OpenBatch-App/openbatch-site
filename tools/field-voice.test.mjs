// Rules behind OpenFieldVoice. Run: node --test tools/field-voice.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../field-voice/core/model.js';

const now = '2026-12-27T20:00:00.000Z', ctx = { trial_id: 'SAMPLE-001', batch_id: 'Truck 1', consent_at: now };
const make = (kind, answers, extra = {}) => M.makeRecord({ id: 'x', kind, context: ctx, answers, now, tz: 'UTC', ...extra });

test('codes work however people type them, and unknown codes open nothing', () => {
  assert.equal(M.findTrial(' sample 001 ').code, 'SAMPLE-001');
  assert.equal(M.findTrial('SAMPLE-009'), null);
  assert.equal(M.findTrial(''), null);
});
test('a note says how sure we are which load it is about', () => {
  assert.equal(M.association(ctx), 'confirmed');
  assert.equal(M.association({ trial_id: 'SAMPLE-001', batch_id: 'Truck 9' }), 'unconfirmed');
  assert.equal(M.association({ trial_id: 'SAMPLE-001', batch_id: null }), 'unconfirmed');
  assert.equal(M.association({ trial_id: 'SAMPLE-001', batch_id: null, whole_pour: true }), 'confirmed');
  assert.equal(M.association({}), 'unknown');
});
test('"Worked normally" and "Not sure" clear the other choices', () => {
  const f = M.KINDS.finish.fields.find(x => x.id === 'saw');
  assert.deepEqual(M.toggle(f, ['sticky', 'tore'], 'normal'), ['normal']);
  assert.deepEqual(M.toggle(f, ['normal'], 'sticky'), ['sticky']);
});
test('answers to questions no longer showing are dropped', () => {
  assert.equal('baseline' in make('finish', { op: 'float', feel: 'not_observed', baseline: 'Our mix' }).answers, false);
  assert.equal('baseline' in make('work', { op: 'first', against: 'previous', feel: 'harder', baseline: 'Our mix' }).answers, false);
});
test('missing and impossible answers are caught', () => {
  assert.deepEqual(M.problems(make('finish', {})).map(p => p[0]), ['op', 'feel']);
  assert.deepEqual(M.problems(make('snap', {})).map(p => p[0]), ['media']);
  assert.deepEqual(M.problems(make('end', {})).map(p => p[0]), ['worked']);
  const late = { event_time: '2026-12-28T20:00:00.000Z', event_time_source: 'entered' };
  assert.deepEqual(M.problems(make('finish', { op: 'float', feel: 'same' }, late), Date.parse(now)).map(p => p[0]), ['time']);
  assert.deepEqual(M.problems(make('finish', { op: 'float', feel: 'same' }, { event_time: '', event_time_source: 'entered' })).map(p => p[0]), ['time']);
});
test('nothing is ever marked received, submitted, reviewed or published', () => {
  const r = make('finish', { op: 'float', feel: 'same' });
  assert.equal(r.server_received_time, null); assert.equal(r.record_status, 'saved'); assert.equal(M.toFile([r], now).submitted, false);
});
test('edits log what changed but never the removed words', () => {
  const r = make('finish', { op: 'float', feel: 'same' }, { note: 'Secret Name was here' });
  const e = M.editRecord({ ...r, record_status: 'exported' }, { answers: r.answers, note: '' }, now);
  assert.deepEqual(e.edits, [{ at: now, changed: ['note'] }]); assert.equal(e.record_status, 'saved');
  assert.ok(!JSON.stringify(e).includes('Secret Name'));
  assert.equal(M.editRecord(r, { answers: r.answers, note: r.note }, now), r);
});
test('spreadsheet cells can’t run as formulas', () => {
  assert.equal(M.csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  for (const s of ['+1', '-1', '@a', ' =1']) assert.ok(M.csvCell(s).startsWith("'"));
  assert.equal(M.csvCell('Stiffer, then fine'), '"Stiffer, then fine"');
});
test('the summary only compares like with like and shows what it left out', () => {
  const a = { op: 'float', baseline: 'Our mix' };
  const { groups, left } = M.summarize([make('finish', { ...a, feel: 'harder', saw: ['sticky'] }), make('finish', { ...a, feel: 'easier' }), make('finish', { op: 'float', feel: 'harder' }), make('finish', { op: 'float', feel: 'no_baseline' }), make('finish', { ...a, op: 'edge', feel: 'same' }),
    make('finish', { ...a, feel: 'same' }, { context: { consent_at: now } }), make('work', { op: 'first', against: 'previous', feel: 'harder' })]);
  const g = groups.find(x => x.op === 'float');
  assert.deepEqual([g.notes, g.compared, g.feel], [4, 2, { easier: 1, same: 0, harder: 1 }]);
  assert.deepEqual(left, { no_trial: 1, no_comparison: 1, no_baseline: 1 });
  assert.equal(groups.length, 3);
  assert.ok(!JSON.stringify(groups).includes('role'));
});
