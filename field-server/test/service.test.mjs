// Integration tests for the pilot service. Run: node --no-warnings --test field-server/test/
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDb, createService, seedPilot, backup, restore } from '../server.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'obfr-'));
const db = openDb(path.join(tmp, 'a.db'));
process.env.FIELD_PW = 'pilot-local-only';
seedPilot(db);
const srv = http.createServer(createService({ db, filesDir: path.join(tmp, 'files') }));
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;
test.after(() => srv.close());

async function api(method, p, body, token, headers = {}) {
  const r = await fetch(base + p, { method, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(body && !Buffer.isBuffer(body) ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? (Buffer.isBuffer(body) ? body : JSON.stringify(body)) : undefined });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { status: r.status, body: j };
}
const login = async e => (await api('POST', '/api/auth/login', { email: e, password: 'pilot-local-only' })).body.token;
const T = {};
for (const k of ['lead', 'tech', 'finisher', 'plant', 'lab', 'review', 'approve', 'outsider']) T[k] = await login(k + '@pilot.test');
const P = '/api/projects/pilot-test';
let n = 0; const op = (kind, id, data, extra = {}) => ({ opId: 'op-' + (++n) + '-' + Date.now(), kind, id, data, enteredAt: new Date().toISOString(), ...extra });

test('sign-in is required and wrong passwords fail', async () => {
  assert.equal((await api('GET', '/api/me')).status, 401);
  assert.equal((await api('POST', '/api/auth/login', { email: 'lead@pilot.test', password: 'nope' })).status, 401);
  const me = await api('GET', '/api/me', null, T.lead);
  assert.equal(me.status, 200);
  assert.deepEqual(me.body.projects[0].roles, ['crew_lead']);
});

test('roles: permitted and denied actions', async () => {
  const pour = await api('POST', P + '/ops', { ops: [op('pour', 'pour-1', { name: 'Fictional pour', deliveryMode: 'ready-mix' })] }, T.lead);
  assert.equal(pour.body.results[0].status, 'applied');
  const denied = await api('POST', P + '/ops', { ops: [op('labtest', 'lt-x', { specimenId: 's1' })] }, T.finisher);
  assert.equal(denied.body.results[0].status, 'denied');
  const labOk = await api('POST', P + '/ops', { ops: [op('labtest', 'lt-1', { specimenId: 's1', testedAt: new Date().toISOString() })] }, T.lab);
  assert.equal(labOk.body.results[0].status, 'applied');
  // a finisher cannot release a photo
  const rel = await api('POST', P + '/ops', { ops: [op('media', 'm-1', { caption: 'x', release: { status: 'released', scope: 'site' } })] }, T.finisher);
  assert.equal(rel.body.results[0].status, 'denied');
  // asking for a role you do not hold is refused
  assert.equal((await api('POST', P + '/ops', { role: 'approver', ops: [] }, T.lead)).status, 403);
});

test('project isolation: another project member cannot read or write', async () => {
  assert.equal((await api('GET', P + '/snapshot', null, T.outsider)).status, 404);
  assert.equal((await api('POST', P + '/ops', { ops: [op('event', 'ev-o', {})] }, T.outsider)).status, 404);
  const other = await api('POST', '/api/projects/other-test/ops', { ops: [op('pour', 'pour-1', { name: 'hijack' })] }, T.outsider);
  assert.equal(other.body.results[0].status, 'denied');
});

test('lost response: replaying the same operation ID applies it once', async () => {
  const o = op('event', 'ev-1', { pourId: 'pour-1', type: 'arrival', loadId: 'l1', eventAt: new Date().toISOString() });
  const a = await api('POST', P + '/ops', { ops: [o] }, T.lead);
  const b = await api('POST', P + '/ops', { ops: [o] }, T.lead);
  assert.equal(a.body.results[0].status, 'applied');
  assert.equal(b.body.results[0].duplicate, true);
  const snap = await api('GET', P + '/snapshot', null, T.lead);
  assert.equal(snap.body.entries.filter(e => e.id === 'ev-1').length, 1);
});

test('observations are immutable; corrections are linked entries', async () => {
  const r = await api('POST', P + '/ops', { ops: [op('event', 'ev-1', { type: 'arrival', eventAt: new Date().toISOString() }, { baseRev: 1 })] }, T.lead);
  assert.equal(r.body.results[0].status, 'rejected');
  const c = await api('POST', P + '/ops', { ops: [op('correction', 'cor-1', { targetId: 'ev-1', action: 'void', reason: 'Wrong truck' })] }, T.lead);
  assert.equal(c.body.results[0].status, 'applied');
  const snap = await api('GET', P + '/snapshot', null, T.lead);
  assert.ok(snap.body.entries.find(e => e.id === 'ev-1'), 'original survives');
});

test('two devices edit one record: both versions survive and a reviewer reconciles', async () => {
  await api('POST', P + '/ops', { ops: [op('volume', 'vol-1', { pourId: 'pour-1', returned: 0.25 })] }, T.lead);
  const a = await api('POST', P + '/ops', { ops: [op('volume', 'vol-1', { pourId: 'pour-1', returned: 0.5, explanation: 'Device A' }, { baseRev: 1 })] }, T.lead);
  const b = await api('POST', P + '/ops', { ops: [op('volume', 'vol-1', { pourId: 'pour-1', returned: 0.4, explanation: 'Device B' }, { baseRev: 1 })] }, T.tech);
  assert.equal(a.body.results[0].status, 'applied');
  assert.equal(b.body.results[0].status, 'conflict');
  const snap = await api('GET', P + '/snapshot', null, T.review);
  const c = snap.body.conflicts.find(x => x.entry_id === 'vol-1');
  assert.equal(c.incoming.explanation, 'Device B');
  assert.equal(snap.body.entries.find(e => e.id === 'vol-1').explanation, 'Device A');
  assert.equal((await api('POST', `${P}/conflicts/${c.id}/resolve`, { choice: 'incoming', reason: '' }, T.review)).status, 400);
  assert.equal((await api('POST', `${P}/conflicts/${c.id}/resolve`, { choice: 'incoming', reason: 'x' }, T.lead)).status, 403);
  const ok = await api('POST', `${P}/conflicts/${c.id}/resolve`, { choice: 'incoming', reason: 'Lab ticket confirms 0.4' }, T.review);
  assert.equal(ok.body.rev, 3);
  const h = await api('GET', P + '/history/vol-1', null, T.review);
  assert.deepEqual(h.body.revisions.map(r => r.data.explanation), [undefined, 'Device A', 'Device B']);
  assert.match(h.body.revisions[2].reason, /Lab ticket/);
});

test('blind ratings: no one else can read a rating before or during drafting', async () => {
  const mk = (tok, id, submitted) => api('POST', P + '/ops', { ops: [op('rating', id, { pourId: 'pour-1', referenceMix: 'Ref', ratings: { place: { status: 'rated', value: 4, reason: 'easy' } }, submittedAt: submitted ? new Date().toISOString() : null })] }, tok);
  await mk(T.lead, 'rat-lead', false);
  await mk(T.finisher, 'rat-fin', true);
  const lead = await api('GET', P + '/snapshot', null, T.lead);
  assert.deepEqual(lead.body.entries.filter(e => e.kind === 'rating').map(e => e.id), ['rat-lead']);
  const fin = await api('GET', P + '/snapshot', null, T.finisher);
  assert.deepEqual(fin.body.entries.filter(e => e.kind === 'rating').map(e => e.id), ['rat-fin']);
  const rev = await api('GET', P + '/snapshot', null, T.review);
  assert.deepEqual(rev.body.entries.filter(e => e.kind === 'rating').map(e => e.id), ['rat-fin']);
  assert.equal((await api('GET', P + '/history/rat-lead', null, T.finisher)).status, 404);
  const edit = await api('POST', P + '/ops', { ops: [op('rating', 'rat-lead', { referenceMix: 'x' }, { baseRev: 1 })] }, T.finisher);
  assert.equal(edit.body.results[0].status, 'denied');
  const fin2 = await api('POST', P + '/ops', { ops: [op('rating', 'rat-fin', { referenceMix: 'x' }, { baseRev: 1 })] }, T.finisher);
  assert.equal(fin2.body.results[0].status, 'rejected', 'submitted ratings are final');
});

test('review workflow: Draft → Submitted → Technical review → Approved → Released, with denials', async () => {
  const tr = (tok, action, reason) => api('POST', P + '/transition', { pourId: 'pour-1', action, reason }, tok);
  assert.equal((await tr(T.lead, 'approve')).status, 403);
  assert.equal((await tr(T.lead, 'submit')).body.state, 'submitted');
  assert.equal((await tr(T.lead, 'start_review')).status, 403);
  assert.equal((await tr(T.review, 'start_review')).body.state, 'review');
  assert.equal((await tr(T.review, 'return')).status, 400);
  assert.equal((await tr(T.review, 'approve')).body.state, 'approved');
  assert.equal((await tr(T.review, 'release')).status, 403);
  const blocked = await tr(T.approve, 'release');
  assert.equal(blocked.status, 409, 'release refused while items block verification');
  assert.match(blocked.body.error, /Volume cannot be reconciled/);
  // complete and verify the quantities (record is locked for crew edits, so the approver returns it first)
  assert.equal((await tr(T.approve, 'return', 'Complete the quantities')).body.state, 'draft');
  await api('POST', P + '/ops', { ops: [op('area', 'area-1', { pourId: 'pour-1', name: 'A', areaFt2: 1900, thicknessIn: 5 }), op('load', 'load-1', { pourId: 'pour-1', truckId: 'T1', tripNo: 1, yd3: 29.32, water: { at: new Date().toISOString(), source: 'ticket' } })] }, T.lead);
  const snapV = (await api('GET', P + '/snapshot', null, T.review)).body.entries.find(e => e.id === 'vol-1');
  const ver = await api('POST', P + '/ops', { ops: [op('volume', 'vol-1', { ...snapV, verified: { by: 'Pilot reviewer', role: 'reviewer', at: new Date().toISOString() } }, { baseRev: snapV.rev })] }, T.review);
  assert.equal(ver.body.results[0].status, 'applied');
  for (const [tok, a] of [[T.lead, 'submit'], [T.review, 'start_review'], [T.review, 'approve']]) assert.equal((await tr(tok, a)).status, 200, a);
  const r = await tr(T.approve, 'release');
  assert.equal(r.body.state, 'released');
  assert.equal(r.body.release.version, 1);
  const h = await api('GET', P + '/history/pour-1', null, T.review);
  assert.deepEqual(h.body.transitions.map(t => t.by_role), ['crew_lead', 'reviewer', 'reviewer', 'approver', 'crew_lead', 'reviewer', 'reviewer', 'approver']);
});

test('public export holds no private data; internal export is reviewer-only', async () => {
  const pub = await api('GET', P + '/export?scope=public', null, T.lead);
  const s = JSON.stringify(pub.body);
  for (const bad of ['createdBy', 'evaluatorId', 'Pilot crew lead', 'Pilot finisher', '@pilot.test']) assert.ok(!s.includes(bad), 'leaked ' + bad);
  assert.ok(!pub.body.entries.some(e => e.kind === 'media'), 'unreleased photos absent');
  const vf = pub.body.figures.find(f => f.id === 'volume-ticketed');
  assert.equal(vf.verified, true); assert.equal(vf.value, 29.32);
  assert.ok(pub.body.figures.every(f => f.verified || f.note), 'every unverified figure has a note');
  // The released pour converts into Platform records without retyping; sample data is refused.
  const { convert } = await import('../../tools/field-release-to-platform.mjs');
  const c = convert(pub.body);
  assert.deepEqual(c.errs, []);
  const vm = c.out.measurements.find(m => m.id === 'fr-volume-ticketed');
  assert.equal(vm.value, 29.32); assert.equal(vm.unit, 'yd³'); assert.equal(typeof vm.value, 'number');
  assert.ok(c.out.measurements.every(m => m.status === 'verified' || m.note));
  assert.match(convert({ ...pub.body, sample: true }).errs.join(' '), /Sample/);
  assert.match(convert({ ...pub.body, entries: [{ createdBy: { name: 'x' } }] }).errs.join(' '), /Private field "createdBy"/);
  assert.equal((await api('GET', P + '/export?scope=internal', null, T.lead)).status, 403);
  assert.equal((await api('GET', P + '/export?scope=internal', null, T.review)).status, 200);
  const csv = await api('GET', P + '/export?scope=internal&format=csv', null, T.review);
  assert.match(csv.body, /^id,type,value,unit/);
});

test('attachments are private, idempotent and type-checked', async () => {
  const img = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  const put = await api('PUT', P + '/attachments/att-1', img, T.lead, { 'content-type': 'image/jpeg' });
  assert.equal(put.status, 200);
  assert.equal((await api('PUT', P + '/attachments/att-1', img, T.lead, { 'content-type': 'image/jpeg' })).body.duplicate, true);
  assert.equal((await api('PUT', P + '/attachments/att-2', img, T.lead, { 'content-type': 'text/html' })).status, 415);
  assert.equal((await api('GET', P + '/attachments/att-1', null, T.outsider)).status, 404);
  assert.equal((await fetch(base + P + '/attachments/att-1')).status, 401);
});

test('audit and revisions are append-only', () => {
  assert.throws(() => db.exec("DELETE FROM audit"), /append-only/);
  assert.throws(() => db.exec("UPDATE revisions SET data='{}'"), /append-only/);
});

test('backup restores into a separate test environment', async () => {
  const bk = backup(db, path.join(tmp, 'files'));
  const db2 = restore(bk, path.join(tmp, 'restored.db'), path.join(tmp, 'files2'));
  const c = t => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
  const c2 = t => db2.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
  for (const t of ['entries', 'revisions', 'audit', 'transitions', 'releases', 'attachments', 'memberships']) assert.equal(c2(t), c(t), t);
  assert.ok(fs.existsSync(path.join(tmp, 'files2', 'pilot-test', 'att-1')));
  assert.throws(() => restore(bk, path.join(tmp, 'restored.db'), path.join(tmp, 'files3')), /separate/);
  // the restored copy serves a working login
  const srv2 = http.createServer(createService({ db: db2, filesDir: path.join(tmp, 'files2') }));
  await new Promise(r => srv2.listen(0, '127.0.0.1', r));
  const r = await fetch(`http://127.0.0.1:${srv2.address().port}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'review@pilot.test', password: 'pilot-local-only' }) });
  assert.equal(r.status, 200);
  srv2.close();
});

test('crew import, password change and disable: temporary passwords shown once, sessions revoked', async () => {
  const { importCrew, setDisabled, setPassword } = await import('../server.mjs');
  const r = importCrew(db, 'email,name,role\nnew.lead@crew.test,New lead (fictional),crew_lead\nlead@pilot.test,Pilot crew lead,crew_lead\n', 'pilot-test');
  assert.equal(r.length, 2);
  assert.ok(r[0].temporaryPassword && r[0].temporaryPassword.length >= 10);
  assert.equal(r[1].temporaryPassword, null, 'existing account keeps its password');
  assert.throws(() => importCrew(db, 'email,name,role\nx@crew.test,X,boss\n', 'pilot-test'), /Unknown role/);
  const t1 = (await api('POST', '/api/auth/login', { email: 'new.lead@crew.test', password: r[0].temporaryPassword })).body.token;
  const t2 = (await api('POST', '/api/auth/login', { email: 'new.lead@crew.test', password: r[0].temporaryPassword })).body.token;
  assert.equal((await api('POST', '/api/auth/password', { current: 'wrong', next: 'a-new-password-1' }, t1)).status, 403);
  assert.equal((await api('POST', '/api/auth/password', { current: r[0].temporaryPassword, next: 'short' }, t1)).status, 400);
  assert.equal((await api('POST', '/api/auth/password', { current: r[0].temporaryPassword, next: 'a-new-password-1' }, t1)).status, 200);
  assert.equal((await api('GET', '/api/me', null, t1)).status, 200, 'the session that changed it stays signed in');
  assert.equal((await api('GET', '/api/me', null, t2)).status, 401, 'other sessions are signed out');
  assert.equal((await api('POST', '/api/auth/login', { email: 'new.lead@crew.test', password: 'a-new-password-1' })).status, 200);
  setDisabled(db, 'new.lead@crew.test', true);
  assert.equal((await api('GET', '/api/me', null, t1)).status, 401);
  assert.equal((await api('POST', '/api/auth/login', { email: 'new.lead@crew.test', password: 'a-new-password-1' })).status, 401);
  setDisabled(db, 'new.lead@crew.test', false); setPassword(db, 'new.lead@crew.test', 'reset-by-admin-1');
  assert.equal((await api('POST', '/api/auth/login', { email: 'new.lead@crew.test', password: 'reset-by-admin-1' })).status, 200);
});
