// Unit tests for the shared field rules. Run: node --no-warnings --test field-server/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../field-app/core/model.js';

test('volume: 1,900 ft² × 5 in = 29.32 yd³ vs 30 ticketed, 0.68 yd³ / 2.26%', () => {
  const v = M.volumeSummary({}, [{ id: 'a', areaFt2: 1900, thicknessIn: 5 }], [], [{ yd3: 10 }, { yd3: 10 }, { yd3: 10 }], {});
  assert.equal(v.geometric.toFixed(2), '29.32');
  assert.equal(v.diff.toFixed(2), '0.68');
  assert.equal(v.pct.toFixed(2), '2.26');
  assert.equal(v.needsExplanation, true);
  assert.equal(v.geometric, 1900 * 5 / 324, 'full precision kept');
  const dup = M.volumeSummary({}, [{ id: 'a', areaFt2: 1900, thicknessIn: 5 }, { id: 'a', areaFt2: 1900, thicknessIn: 5 }], [], [{ yd3: 30 }], {});
  assert.equal(dup.geometric, v.geometric, 'same area is not counted twice');
  const ex = M.volumeSummary({}, [{ id: 'a', areaFt2: 1900, thicknessIn: 5 }], [], [{ yd3: 30 }], { explanation: 'Returned 0.5 yd³' });
  assert.equal(ex.needsExplanation, false);
});

test('clock gates: an in-transit truck cannot stamp finishing; T2 can only after placement', () => {
  const ev = [
    { loadId: 'T1', type: 'arrival' }, { loadId: 'T1', type: 'placement_start', areaId: 'B' },
    { loadId: 'T2', type: 'arrival' }, { loadId: 'T2', type: 'discharge_start' },
  ];
  const T3 = { id: 'T3', truckId: 'T3' }, T2 = { id: 'T2', truckId: 'T2' }, T1 = { id: 'T1', truckId: 'T1' };
  assert.equal(M.loadStatus(T3, ev), 'in_transit');
  const g = M.eventGate('bleed_end', { load: T3, areaId: 'B' }, ev);
  assert.equal(g.ok, false); assert.equal(g.overridable, false);
  assert.equal(M.eventGate('bleed_end', { load: T1, areaId: 'B' }, ev).ok, true);
  assert.equal(M.eventGate('bleed_end', { load: T2, areaId: 'B' }, ev).overridable, true);
  assert.equal(M.eventGate('bleed_end', { load: T1, areaId: null }, ev).ok, false);
  assert.equal(M.eventGate('arrival', { load: T1 }, ev).ok, false);
  assert.equal(M.eventGate('discharge_start', { load: T3 }, ev).overridable, true);
});

test('corrections: void and retime preserve the original', () => {
  const e = [{ id: 'e1', type: 'arrival', eventAt: '2026-01-01T10:00:00Z' }, { id: 'e2', type: 'screed', eventAt: '2026-01-01T10:30:00Z' }];
  const c = [{ targetId: 'e1', action: 'retime', newEventAt: '2026-01-01T09:55:00Z', enteredAt: '2026-01-01T11:00:00Z' }, { targetId: 'e2', action: 'void', enteredAt: '2026-01-01T11:01:00Z' }];
  const out = M.effectiveEvents(e, c);
  assert.equal(out.length, 1);
  assert.equal(out[0].eventAt, '2026-01-01T09:55:00Z');
  assert.equal(e[0].eventAt, '2026-01-01T10:00:00Z', 'original untouched');
});

test('readings: both slump values kept, flagged, never averaged', () => {
  const g = M.readingGroups([
    { id: 'r1', type: 'slump', loadId: 'T1', value: '5.5', unit: 'in', eventAt: '2026-01-01T10:00:00Z', samplingPoint: 'Discharge, middle third' },
    { id: 'r2', type: 'slump', loadId: 'T1', value: '6.0', unit: 'in', eventAt: '2026-01-01T10:06:00Z', samplingPoint: 'Discharge, middle third' },
    { id: 'r3', type: 'conc_temp', loadId: 'T1', value: '14.4', unit: '°C', eventAt: '2026-01-01T10:06:00Z' },
    { id: 'r4', type: 'conc_temp', loadId: 'T1', value: '57.92', unit: '°F', eventAt: '2026-01-01T10:07:00Z' },
  ]);
  const s = g.find(x => x.type === 'slump');
  assert.equal(s.discrepancy, true); assert.equal(s.difference, 0.5); assert.equal(s.comparable, true);
  assert.equal(s.readings.length, 2);
  assert.equal(g.find(x => x.type === 'conc_temp').discrepancy, false, 'unit conversion compares raw values fairly');
});

test('FCI: incomplete ratings never produce a score; complete v0.1 stays pending', () => {
  const r = { referenceMix: 'Ref', ratings: {} };
  for (const [id] of M.FCI_CATS.slice(0, 5)) r.ratings[id] = { status: 'rated', value: 3 };
  let a = M.assessRating(r);
  assert.equal(a.complete, false); assert.equal(a.score, null);
  for (const [id] of M.FCI_CATS.slice(5)) r.ratings[id] = { status: 'rated', value: 4 };
  a = M.assessRating(r);
  assert.equal(a.complete, false, 'reasons required when not 3');
  for (const [id] of M.FCI_CATS.slice(5)) r.ratings[id].reason = 'Observed';
  r.ratings.labor = { status: 'na', reason: 'Not observed' };
  a = M.assessRating(r);
  assert.equal(a.complete, true); assert.equal(a.scoreStatus, 'pending'); assert.equal(a.score, null);
  assert.equal(M.assessRating({ ...r, referenceMix: '' }).complete, false);
});

test('specimen ages: nominal and actual kept apart', () => {
  assert.equal(M.ageLabel(56, '2026-10-02T12:00:00Z', '2026-11-30T12:00:00Z'), 'Nominal 56 d · Tested at 59 d');
  assert.equal(M.ageLabel(28, '2026-10-02T12:00:00Z', null), 'Nominal 28 d · not tested');
});

test('evaporation needs valid inputs and a documented method', () => {
  assert.equal(M.evaporation({ concF: 58, airF: 44, rh: '', windMph: 5 }), null);
  const e = M.evaporation({ concF: 70, airF: 70, rh: 50, windMph: 10 });
  assert.ok(e.lbft2h > 0.08 && e.lbft2h < 0.12, String(e.lbft2h));
  assert.match(e.method, /ACI 305R/);
});

test('transitions and permissions', () => {
  assert.equal(M.checkTransition('submit', 'draft', 'crew_lead').ok, true);
  assert.equal(M.checkTransition('approve', 'submitted', 'reviewer').ok, false);
  assert.equal(M.checkTransition('release', 'approved', 'reviewer').ok, false);
  assert.equal(M.can('finisher', 'labtest'), false);
  assert.equal(M.can('lab', 'labtest'), true);
});

test('CSV keeps values, units and notes in separate, escaped columns', () => {
  const c = M.toCSV([{ v: 5.5, u: 'in', n: 'crew, "field"' }], ['v', 'u', 'n']);
  assert.equal(c, 'v,u,n\r\n5.5,in,"crew, ""field"""\r\n');
});
