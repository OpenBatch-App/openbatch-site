#!/usr/bin/env node
// OpenBatch Field Record pilot service.
// Node 22+ only, no third-party packages: node:http, node:sqlite, node:crypto.
// Serves the website statically (so /field-app/ is same-origin) and the private API under /api/.
//
//   node --no-warnings field-server/server.mjs serve   [--db path] [--files dir] [--port 8787]
//   node --no-warnings field-server/server.mjs add-user  <email> <name>      (password from FIELD_PW)
//   node --no-warnings field-server/server.mjs add-project <id> <name> <tz>
//   node --no-warnings field-server/server.mjs add-member <email> <projectId> <role>
//   node --no-warnings field-server/server.mjs backup  <out.json>
//   node --no-warnings field-server/server.mjs restore <in.json> --db <new.db> --files <newdir>
//   node --no-warnings field-server/server.mjs seed-pilot   (fictional pilot users for local testing)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { can, checkTransition, ROLES, redact, toCSV, assessRating, RUBRIC, pourData, releaseBlockers, figures, openItems } from '../field-app/core/model.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const nowISO = () => new Date().toISOString();
const rid = (p = '') => p + crypto.randomBytes(12).toString('base64url');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

// Observations are never edited in place. Changes to them are separate correction entries.
const IMMUTABLE = new Set(['event', 'reading', 'labtest', 'custody', 'correction', 'env']);
const KINDS = new Set(['project', 'pour', 'area', 'load', 'event', 'correction', 'reading', 'env', 'ticket', 'lot', 'volume', 'specimen', 'custody', 'labtest', 'rating', 'media', 'note', 'sample', 'addition', 'issue']);
const SESSION_DAYS = 14;
const MAX_BODY = 25 * 1024 * 1024;

export function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
  const done = new Set(db.prepare('SELECT version FROM schema_migrations').all().map(r => r.version));
  for (const f of fs.readdirSync(path.join(HERE, 'migrations')).filter(f => /^\d+_.*\.sql$/.test(f)).sort()) {
    const v = parseInt(f, 10);
    if (done.has(v)) continue;
    db.exec('BEGIN');
    try {
      db.exec(fs.readFileSync(path.join(HERE, 'migrations', f), 'utf8'));
      db.prepare('INSERT INTO schema_migrations VALUES (?,?)').run(v, nowISO());
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  return db;
}

// ------------------------------------------------------------------ accounts
function hashPw(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 32).toString('hex') };
}
export function addUser(db, email, name, pw) {
  if (!pw || pw.length < 10) throw new Error('Password must be at least 10 characters');
  const { salt, hash } = hashPw(pw);
  const id = rid('u_');
  db.prepare('INSERT INTO users (id,email,name,pw_salt,pw_hash,created_at) VALUES (?,?,?,?,?,?)').run(id, email, name, salt, hash, nowISO());
  audit(db, null, null, 'user.create', id, { email });
  return id;
}
export function setPassword(db, email, pw) {
  if (!pw || pw.length < 10) throw new Error('Password must be at least 10 characters');
  const u = db.prepare('SELECT id FROM users WHERE email=?').get(String(email).toLowerCase());
  if (!u) throw new Error('No user ' + email);
  const { salt, hash } = hashPw(pw);
  db.prepare('UPDATE users SET pw_salt=?, pw_hash=? WHERE id=?').run(salt, hash, u.id);
  db.prepare('UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL').run(nowISO(), u.id);
  audit(db, null, null, 'user.password_reset', u.id, null);
}
export function setDisabled(db, email, disabled) {
  const r = db.prepare('UPDATE users SET disabled=? WHERE email=?').run(disabled ? 1 : 0, String(email).toLowerCase());
  if (!r.changes) throw new Error('No user ' + email);
  const u = db.prepare('SELECT id FROM users WHERE email=?').get(String(email).toLowerCase());
  if (disabled) db.prepare('UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL').run(nowISO(), u.id);
  audit(db, null, null, disabled ? 'user.disable' : 'user.enable', u.id, null);
}
// Crew list import: CSV with a header row "email,name,role". Each new person gets a random temporary
// password, returned once for the organizer to hand over in person; it is never written to disk.
export function importCrew(db, csvText, projectId) {
  const rows = String(csvText).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const head = rows.shift().toLowerCase().split(',').map(s => s.trim());
  const ix = k => head.indexOf(k);
  if (ix('email') < 0 || ix('name') < 0 || ix('role') < 0) throw new Error('CSV header must include email,name,role');
  const out = [];
  for (const line of rows) {
    const c = line.split(',').map(s => s.trim());
    const email = c[ix('email')].toLowerCase(), name = c[ix('name')], role = c[ix('role')];
    if (!ROLES[role]) throw new Error(`Unknown role "${role}" for ${email}`);
    let temp = null;
    if (!db.prepare('SELECT id FROM users WHERE email=?').get(email)) { temp = crypto.randomBytes(9).toString('base64url'); addUser(db, email, name, temp); }
    if (!db.prepare('SELECT 1 FROM memberships m JOIN users u ON u.id=m.user_id WHERE u.email=? AND m.project_id=? AND m.role=?').get(email, projectId, role)) addMember(db, email, projectId, role);
    out.push({ email, role, temporaryPassword: temp });
  }
  return out;
}
export function addProject(db, id, name, tz) {
  db.prepare('INSERT INTO projects (id,name,tz,created_at) VALUES (?,?,?,?)').run(id, name, tz, nowISO());
  audit(db, null, id, 'project.create', id, { name });
}
export function addMember(db, email, projectId, role) {
  if (!ROLES[role]) throw new Error('Unknown role ' + role);
  const u = db.prepare('SELECT id FROM users WHERE email=?').get(email);
  if (!u) throw new Error('No user ' + email);
  db.prepare('INSERT OR IGNORE INTO memberships VALUES (?,?,?,?)').run(u.id, projectId, role, nowISO());
  audit(db, null, projectId, 'membership.add', u.id, { role });
}
function audit(db, userId, projectId, action, target, detail) {
  db.prepare('INSERT INTO audit (at,user_id,project_id,action,target,detail) VALUES (?,?,?,?,?,?)')
    .run(nowISO(), userId, projectId, action, target, detail ? JSON.stringify(detail) : null);
}

// ------------------------------------------------------------------ http helpers
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const send = (res, status, obj, headers = {}) => {
  const body = typeof obj === 'string' || Buffer.isBuffer(obj) ? obj : JSON.stringify(obj);
  res.writeHead(status, { 'content-type': typeof obj === 'object' && !Buffer.isBuffer(obj) ? 'application/json' : 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
  res.end(body);
};
function readBody(req, limit = MAX_BODY) {
  return new Promise((ok, bad) => {
    const chunks = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > limit) { bad(new HttpError(413, 'Too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', bad);
  });
}
const json = async req => { const b = await readBody(req, 2e6); try { return JSON.parse(b.toString('utf8') || '{}'); } catch { throw new HttpError(400, 'Bad JSON'); } };

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
function serveStatic(req, res) {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  if (p === '/field-app/config.json') return send(res, 200, { mode: 'pilot', apiBase: '/api', offlineAuthHours: 72 });
  if (p.startsWith('/field-server/')) return send(res, 404, 'Not found');
  let f = path.normalize(path.join(SITE, p));
  if (!f.startsWith(SITE + path.sep) && f !== SITE) return send(res, 403, 'Forbidden');
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) || path.basename(f).startsWith('.')) return send(res, 404, 'Not found');
  const headers = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' };
  if (p.endsWith('/sw.js')) headers['service-worker-allowed'] = '/field-app/';
  res.writeHead(200, headers);
  fs.createReadStream(f).pipe(res);
}

// ------------------------------------------------------------------ service
export function createService({ db, filesDir }) {
  fs.mkdirSync(filesDir, { recursive: true });
  const loginFails = new Map();

  function auth(req) {
    const h = req.headers.authorization || '';
    const m = /^Bearer ([A-Za-z0-9_\-]{20,})$/.exec(h);
    if (!m) throw new HttpError(401, 'Sign in required');
    const s = db.prepare('SELECT s.user_id, s.expires_at, s.revoked_at, u.name, u.email, u.disabled FROM sessions s JOIN users u ON u.id=s.user_id WHERE token_hash=?').get(sha(m[1]));
    if (!s || s.revoked_at || s.disabled || s.expires_at < nowISO()) throw new HttpError(401, 'Session expired');
    return { id: s.user_id, name: s.name, email: s.email, tokenHash: sha(m[1]) };
  }
  function rolesIn(userId, projectId) {
    return db.prepare('SELECT role FROM memberships WHERE user_id=? AND project_id=?').all(userId, projectId).map(r => r.role);
  }
  // A user acts in one role per request; it must be one of their memberships.
  function member(user, projectId, wanted) {
    const roles = rolesIn(user.id, projectId);
    if (!roles.length) throw new HttpError(404, 'Not found'); // do not reveal other projects
    const role = wanted && roles.includes(wanted) ? wanted : wanted ? null : roles[0];
    if (!role) throw new HttpError(403, 'Not a member in that role');
    return { roles, role };
  }
  const getEntry = id => { const e = db.prepare('SELECT * FROM entries WHERE id=?').get(id); return e && { ...e, data: JSON.parse(e.data) }; };

  function writeRevision(e, data, user, reason, opId, enteredAt) {
    db.prepare('INSERT INTO revisions VALUES (?,?,?,?,?,?,?,?,?,?)').run(e.id, e.rev, e.project_id, e.kind, JSON.stringify(data), user.id, reason || null, opId || null, enteredAt || null, nowISO());
  }

  // Apply one client operation. Returns {opId, status, rev?, why?}. Never throws for business errors.
  function applyOp(user, projectId, role, op) {
    const prior = db.prepare('SELECT result FROM ops WHERE op_id=?').get(op.opId);
    if (prior) return { ...JSON.parse(prior.result), duplicate: true };
    const result = (() => {
      if (!op.opId || !op.id || !KINDS.has(op.kind) || typeof op.data !== 'object') return { status: 'rejected', why: 'Malformed operation' };
      const isRelease = op.kind === 'media' && op.data && op.data.release && op.data.release.status !== 'private';
      if (isRelease ? !can(role, 'release') : !can(role, op.kind)) return { status: 'denied', why: `${ROLES[role]} cannot record ${op.kind}` };
      const cur = getEntry(op.id);
      const data = { ...op.data, id: op.id, kind: op.kind, projectId };
      delete data.status; delete data.sync; // record state only changes through transitions
      if (op.kind === 'rating') { data.evaluatorId = user.id; }
      if (!cur) {
        if (op.baseRev) return { status: 'conflict', why: 'Entry does not exist on the server' };
        data.createdBy = { userId: user.id, name: user.name, role };
        if (op.kind === 'pour') data.state = 'draft';
        data.serverAt = nowISO();
        const e = { id: op.id, project_id: projectId, kind: op.kind, rev: 1 };
        db.prepare('INSERT INTO entries VALUES (?,?,?,?,?,?,?,?)').run(e.id, projectId, op.kind, 1, JSON.stringify(data), user.id, nowISO(), nowISO());
        writeRevision(e, data, user, op.reason, op.opId, op.enteredAt);
        return { status: 'applied', rev: 1, serverAt: data.serverAt };
      }
      if (cur.project_id !== projectId) return { status: 'denied', why: 'Not found' };
      if (cur.kind !== op.kind) return { status: 'rejected', why: 'Kind cannot change' };
      if (IMMUTABLE.has(op.kind)) return { status: 'rejected', why: 'Original observations cannot be edited. Record a correction.' };
      if (op.kind === 'rating') {
        if (cur.data.evaluatorId !== user.id) return { status: 'denied', why: 'Ratings belong to their evaluator' };
        if (cur.data.submittedAt) return { status: 'rejected', why: 'Submitted ratings are final' };
      }
      if (op.kind === 'pour' && cur.data.state && cur.data.state !== 'draft') return { status: 'rejected', why: 'Record is locked while in review' };
      data.createdBy = cur.data.createdBy;
      data.state = cur.data.state;
      if (op.kind === 'volume') {
        // Any change to quantities after verification clears the verification.
        const Q = ['delivered', 'returned', 'wasted', 'sampled', 'overEx', 'actualThk', 'measuredYield', 'density', 'explanation'];
        const changed = Q.some(k => String(cur.data[k] ?? '') !== String(data[k] ?? ''));
        const reverify = data.verified && (!cur.data.verified || data.verified.at !== cur.data.verified.at);
        if (changed && !reverify) data.verified = null;
        if (reverify && !['crew_lead', 'reviewer'].includes(role)) return { status: 'denied', why: 'Only a crew lead or technical reviewer can verify quantities' };
      }
      if (op.baseRev !== cur.rev) {
        const cid = rid('c_');
        db.prepare('INSERT INTO conflicts (id,project_id,entry_id,base_rev,current_rev,incoming,author_id,reason,created_at) VALUES (?,?,?,?,?,?,?,?,?)')
          .run(cid, projectId, cur.id, op.baseRev ?? null, cur.rev, JSON.stringify({ ...data, editedBy: { userId: user.id, name: user.name, role }, enteredAt: op.enteredAt }), user.id, op.reason || null, nowISO());
        audit(db, user.id, projectId, 'conflict.open', cur.id, { cid, baseRev: op.baseRev, currentRev: cur.rev });
        return { status: 'conflict', conflictId: cid, currentRev: cur.rev, why: 'Changed on another device. Both versions kept for review.' };
      }
      const rev = cur.rev + 1;
      data.editedBy = { userId: user.id, name: user.name, role };
      db.prepare('UPDATE entries SET rev=?, data=?, updated_at=? WHERE id=?').run(rev, JSON.stringify(data), nowISO(), cur.id);
      writeRevision({ ...cur, rev }, data, user, op.reason, op.opId, op.enteredAt);
      return { status: 'applied', rev };
    })();
    result.opId = op.opId;
    if (result.status === 'applied' || result.status === 'conflict') {
      db.prepare('INSERT INTO ops VALUES (?,?,?,?,?)').run(op.opId, projectId, user.id, nowISO(), JSON.stringify(result));
      audit(db, user.id, projectId, 'op.' + result.status, op.id, { kind: op.kind, opId: op.opId, role });
    } else audit(db, user.id, projectId, 'op.' + result.status, op.id || null, { kind: op.kind, why: result.why, role });
    return result;
  }

  // Entries a member may see. Ratings are blind: an evaluator sees only their own;
  // reviewers see submitted ratings only. Drafts of others never leave the server.
  function visibleEntries(user, projectId, roles) {
    const rows = db.prepare('SELECT * FROM entries WHERE project_id=?').all(projectId);
    const reviewer = roles.includes('reviewer') || roles.includes('approver');
    const out = [];
    for (const r of rows) {
      const d = JSON.parse(r.data);
      if (r.kind === 'rating' && d.evaluatorId !== user.id) {
        if (!(reviewer && d.submittedAt)) continue;
      }
      out.push({ ...d, rev: r.rev });
    }
    return out;
  }

  function buildPublicDataset(projectId, pourId, version) {
    const all = db.prepare('SELECT kind, data FROM entries WHERE project_id=?').all(projectId).map(r => JSON.parse(r.data));
    const pour = all.find(e => e.id === pourId);
    const ofPour = all.filter(e => e.pourId === pourId);
    const specIds = new Set(ofPour.filter(e => e.kind === 'specimen').map(e => e.id));
    const rows = [...ofPour, ...all.filter(e => (e.kind === 'labtest' || e.kind === 'custody') && specIds.has(e.specimenId))];
    const d = pourData(all, pourId);
    const out = { schema: 'openbatch.field-record.public/1', rubric: RUBRIC, project: projectId, pour: redact(pour), version, releasedAt: nowISO(),
      figures: figures(d), openItems: openItems(d).map(i => ({ severity: i.severity, text: i.text, ref: i.ref })), entries: [] };
    for (const e of rows) {
      if (e.kind === 'note' && ['productivity', 'cost'].includes(e.subtype)) continue; // cost and workforce data stay private
      if (e.kind === 'rating') {
        if (!e.submittedAt) continue;
        const a = assessRating(e);
        out.entries.push({ kind: 'rating', id: e.id, evaluatorRole: e.role, referenceMix: e.referenceMix, rubric: e.rubric, ratings: e.ratings, complete: a.complete, scoreStatus: a.scoreStatus });
        continue;
      }
      if (e.kind === 'media') {
        const rel = e.release || {};
        if (rel.status !== 'released' || !rel.publicAttachmentId) continue;
        out.entries.push({ kind: 'media', id: e.id, caption: e.caption, areaId: e.areaId, scope: rel.scope, publicAttachmentId: rel.publicAttachmentId });
        continue;
      }
      if (e.kind === 'ticket') { const t = redact(e); delete t.photoId; out.entries.push(t); continue; }
      if (e.kind === 'labtest') { const t = redact(e); if (t.attachmentRights !== 'public') delete t.reportAttachmentId; out.entries.push(t); continue; }
      out.entries.push(redact(e));
    }
    return out;
  }

  const routes = [];
  const route = (method, re, fn) => routes.push({ method, re, fn });

  route('POST', /^\/api\/auth\/login$/, async req => {
    const { email, password } = await json(req);
    const key = String(email || '').toLowerCase();
    const f = loginFails.get(key) || { n: 0, until: 0 };
    if (f.until > Date.now()) throw new HttpError(429, 'Too many attempts. Wait a few minutes.');
    const u = db.prepare('SELECT * FROM users WHERE email=?').get(key);
    const ok = u && !u.disabled && crypto.timingSafeEqual(Buffer.from(hashPw(String(password || ''), u.pw_salt).hash, 'hex'), Buffer.from(u.pw_hash, 'hex'));
    if (!ok) {
      f.n++; if (f.n >= 5) { f.until = Date.now() + 5 * 60e3; f.n = 0; } loginFails.set(key, f);
      audit(db, null, null, 'auth.fail', key, null);
      throw new HttpError(401, 'Email or password not recognized');
    }
    loginFails.delete(key);
    const token = crypto.randomBytes(32).toString('base64url');
    const exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
    db.prepare('INSERT INTO sessions VALUES (?,?,?,?,NULL)').run(sha(token), u.id, nowISO(), exp);
    audit(db, u.id, null, 'auth.login', u.id, null);
    return { token, expiresAt: exp, user: { id: u.id, name: u.name } };
  });
  route('POST', /^\/api\/auth\/password$/, async req => {
    const u = auth(req);
    const { current, next } = await json(req);
    const row = db.prepare('SELECT * FROM users WHERE id=?').get(u.id);
    const ok = crypto.timingSafeEqual(Buffer.from(hashPw(String(current || ''), row.pw_salt).hash, 'hex'), Buffer.from(row.pw_hash, 'hex'));
    if (!ok) { audit(db, u.id, null, 'auth.password_fail', u.id, null); throw new HttpError(403, 'Current password not recognized'); }
    if (String(next || '').length < 10) throw new HttpError(400, 'Use at least 10 characters');
    const { salt, hash } = hashPw(String(next));
    db.prepare('UPDATE users SET pw_salt=?, pw_hash=? WHERE id=?').run(salt, hash, u.id);
    db.prepare('UPDATE sessions SET revoked_at=? WHERE user_id=? AND token_hash<>? AND revoked_at IS NULL').run(nowISO(), u.id, u.tokenHash);
    audit(db, u.id, null, 'auth.password_change', u.id, null);
    return { ok: true };
  });
  route('POST', /^\/api\/auth\/logout$/, async req => {
    const u = auth(req);
    db.prepare('UPDATE sessions SET revoked_at=? WHERE token_hash=?').run(nowISO(), u.tokenHash);
    audit(db, u.id, null, 'auth.logout', u.id, null);
    return { ok: true };
  });
  route('GET', /^\/api\/me$/, async req => {
    const u = auth(req);
    const ms = db.prepare('SELECT m.project_id, m.role, p.name, p.tz FROM memberships m JOIN projects p ON p.id=m.project_id WHERE m.user_id=?').all(u.id);
    const projects = {};
    for (const m of ms) (projects[m.project_id] ||= { id: m.project_id, name: m.name, tz: m.tz, roles: [] }).roles.push(m.role);
    return { user: { id: u.id, name: u.name }, projects: Object.values(projects), serverTime: nowISO() };
  });
  route('GET', /^\/api\/projects\/([\w-]+)\/snapshot$/, async (req, m) => {
    const u = auth(req); const { roles } = member(u, m[1]);
    const conflicts = roles.includes('reviewer')
      ? db.prepare('SELECT * FROM conflicts WHERE project_id=? AND resolved_at IS NULL').all(m[1]).map(c => ({ ...c, incoming: JSON.parse(c.incoming) }))
      : db.prepare('SELECT id, entry_id, created_at FROM conflicts WHERE project_id=? AND resolved_at IS NULL AND author_id=?').all(m[1], u.id);
    return { entries: visibleEntries(u, m[1], roles), conflicts, roles, serverTime: nowISO() };
  });
  route('POST', /^\/api\/projects\/([\w-]+)\/ops$/, async (req, m) => {
    const u = auth(req); const body = await json(req);
    const { role } = member(u, m[1], body.role);
    if (!Array.isArray(body.ops) || body.ops.length > 500) throw new HttpError(400, 'ops must be an array of at most 500');
    const results = [];
    for (const op of body.ops) {
      db.exec('BEGIN IMMEDIATE');
      try { results.push(applyOp(u, m[1], role, op)); db.exec('COMMIT'); }
      catch (e) { db.exec('ROLLBACK'); results.push({ opId: op && op.opId, status: 'failed', why: 'Server error' }); console.error(e); }
    }
    return { results, serverTime: nowISO() };
  });
  route('POST', /^\/api\/projects\/([\w-]+)\/transition$/, async (req, m) => {
    const u = auth(req); const b = await json(req);
    const { role } = member(u, m[1], b.role);
    const pour = getEntry(b.pourId);
    if (!pour || pour.project_id !== m[1] || pour.kind !== 'pour') throw new HttpError(404, 'Not found');
    const state = pour.data.state || 'draft';
    const t = checkTransition(b.action, state, role);
    if (!t.ok) { audit(db, u.id, m[1], 'transition.denied', pour.id, { action: b.action, why: t.why }); throw new HttpError(403, t.why); }
    if ((b.action === 'return') && !String(b.reason || '').trim()) throw new HttpError(400, 'A reason is required to return a record');
    if (b.action === 'release') {
      const all = db.prepare('SELECT data FROM entries WHERE project_id=?').all(m[1]).map(r => JSON.parse(r.data));
      const open = db.prepare('SELECT COUNT(*) n FROM conflicts WHERE project_id=? AND resolved_at IS NULL').get(m[1]).n;
      const blockers = releaseBlockers(pourData(all, pour.id));
      if (open) blockers.push({ text: open + ' unresolved conflict(s)' });
      if (blockers.length) { audit(db, u.id, m[1], 'transition.blocked', pour.id, { blockers: blockers.map(x => x.text) }); throw new HttpError(409, 'Cannot release while items block verification: ' + blockers.map(x => x.text).join('; ')); }
    }
    if (b.rev != null && b.rev !== pour.rev) throw new HttpError(409, 'Record changed since you opened it');
    db.exec('BEGIN IMMEDIATE');
    try {
      const rev = pour.rev + 1;
      const data = { ...pour.data, state: t.to };
      db.prepare('UPDATE entries SET rev=?, data=?, updated_at=? WHERE id=?').run(rev, JSON.stringify(data), nowISO(), pour.id);
      writeRevision({ ...pour, rev }, data, u, b.reason || b.action, null, null);
      db.prepare('INSERT INTO transitions (project_id,pour_id,action,from_state,to_state,pour_rev,by_user,by_role,reason,at) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .run(m[1], pour.id, b.action, state, t.to, rev, u.id, role, b.reason || null, nowISO());
      let release = null;
      if (b.action === 'release') {
        const v = (db.prepare('SELECT MAX(version) v FROM releases WHERE pour_id=?').get(pour.id).v || 0) + 1;
        const ds = buildPublicDataset(m[1], pour.id, v);
        release = { id: rid('r_'), version: v };
        db.prepare('INSERT INTO releases VALUES (?,?,?,?,?,?,?,?)').run(release.id, m[1], pour.id, v, rev, JSON.stringify(ds), u.id, nowISO());
      }
      audit(db, u.id, m[1], 'transition.' + b.action, pour.id, { from: state, to: t.to, rev, role });
      db.exec('COMMIT');
      return { state: t.to, rev, release };
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  });
  route('GET', /^\/api\/projects\/([\w-]+)\/history\/([\w-]+)$/, async (req, m) => {
    const u = auth(req); member(u, m[1]);
    const e = getEntry(m[2]);
    if (!e || e.project_id !== m[1]) throw new HttpError(404, 'Not found');
    if (e.kind === 'rating' && e.data.evaluatorId !== u.id) throw new HttpError(404, 'Not found');
    const revs = db.prepare('SELECT r.rev, r.data, r.reason, r.server_at, r.client_entered_at, u.name FROM revisions r JOIN users u ON u.id=r.author_id WHERE entry_id=? ORDER BY rev').all(m[2]);
    const transitions = e.kind === 'pour' ? db.prepare('SELECT t.*, u.name FROM transitions t JOIN users u ON u.id=t.by_user WHERE pour_id=? ORDER BY seq').all(m[2]) : [];
    return { revisions: revs.map(r => ({ ...r, data: JSON.parse(r.data) })), transitions };
  });
  route('POST', /^\/api\/projects\/([\w-]+)\/conflicts\/([\w-]+)\/resolve$/, async (req, m) => {
    const u = auth(req); const b = await json(req);
    const { role } = member(u, m[1], 'reviewer');
    if (!String(b.reason || '').trim()) throw new HttpError(400, 'A reason is required');
    const c = db.prepare('SELECT * FROM conflicts WHERE id=? AND project_id=?').get(m[2], m[1]);
    if (!c || c.resolved_at) throw new HttpError(404, 'Not found');
    const e = getEntry(c.entry_id);
    const incoming = JSON.parse(c.incoming);
    const chosen = b.choice === 'incoming' ? incoming : b.choice === 'custom' ? { ...e.data, ...(b.data || {}) } : e.data;
    db.exec('BEGIN IMMEDIATE');
    try {
      const rev = e.rev + 1;
      const data = { ...chosen, id: e.id, kind: e.kind, projectId: m[1], createdBy: e.data.createdBy, resolvedConflict: c.id };
      db.prepare('UPDATE entries SET rev=?, data=?, updated_at=? WHERE id=?').run(rev, JSON.stringify(data), nowISO(), e.id);
      writeRevision({ ...e, rev }, data, u, 'Conflict resolved: ' + b.reason, null, null);
      db.prepare('UPDATE conflicts SET resolved_by=?, resolved_at=?, resolution=?, resolution_reason=?, resolved_rev=? WHERE id=?').run(u.id, nowISO(), b.choice, b.reason, rev, c.id);
      audit(db, u.id, m[1], 'conflict.resolve', e.id, { cid: c.id, choice: b.choice, rev, role });
      db.exec('COMMIT');
      return { rev };
    } catch (err) { db.exec('ROLLBACK'); throw err; }
  });
  route('PUT', /^\/api\/projects\/([\w-]+)\/attachments\/([\w-]+)$/, async (req, m) => {
    const u = auth(req); const { role } = member(u, m[1], req.headers['x-role']);
    if (!can(role, 'media') && !can(role, 'ticket') && !can(role, 'labtest') && !can(role, 'release')) throw new HttpError(403, 'Not permitted');
    const mime = String(req.headers['content-type'] || '');
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(mime)) throw new HttpError(415, 'Only JPEG, PNG, WebP or PDF');
    const prior = db.prepare('SELECT * FROM attachments WHERE id=?').get(m[2]);
    const buf = await readBody(req);
    if (prior) {
      if (prior.project_id !== m[1]) throw new HttpError(404, 'Not found');
      return { id: prior.id, sha256: prior.sha256, duplicate: true };
    }
    const h = sha(buf);
    const dir = path.join(filesDir, m[1]); fs.mkdirSync(dir, { recursive: true });
    const p = path.join(dir, m[2]);
    fs.writeFileSync(p, buf);
    db.prepare('INSERT INTO attachments VALUES (?,?,?,?,?,?,?,?,?)').run(m[2], m[1], req.headers['x-entry-id'] || null, h, mime, buf.length, path.relative(filesDir, p), u.id, nowISO());
    audit(db, u.id, m[1], 'attachment.put', m[2], { bytes: buf.length, sha256: h });
    return { id: m[2], sha256: h };
  });
  route('GET', /^\/api\/projects\/([\w-]+)\/attachments\/([\w-]+)$/, async (req, m, res) => {
    const u = auth(req); member(u, m[1]);
    const a = db.prepare('SELECT * FROM attachments WHERE id=? AND project_id=?').get(m[2], m[1]);
    if (!a) throw new HttpError(404, 'Not found');
    res.writeHead(200, { 'content-type': a.mime, 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
    res.end(fs.readFileSync(path.join(filesDir, a.path)));
    return null;
  });
  route('GET', /^\/api\/projects\/([\w-]+)\/export$/, async (req, m, res) => {
    const u = auth(req); const { roles } = member(u, m[1]);
    const q = new URL(req.url, 'http://x').searchParams;
    const scope = q.get('scope') || 'public', format = q.get('format') || 'json';
    let rows, meta;
    if (scope === 'internal') {
      if (!roles.some(r => r === 'reviewer' || r === 'approver')) throw new HttpError(403, 'Internal exports are for reviewers');
      rows = visibleEntries(u, m[1], roles);
      meta = { schema: 'openbatch.field-record.internal/1', scope, exportedAt: nowISO(), project: m[1] };
      audit(db, u.id, m[1], 'export.internal', null, { format });
    } else {
      const r = db.prepare('SELECT dataset FROM releases WHERE project_id=? ORDER BY at DESC LIMIT 1').get(m[1]);
      if (!r) throw new HttpError(404, 'Nothing released yet');
      const ds = JSON.parse(r.dataset); rows = ds.entries; meta = { ...ds, entries: undefined };
    }
    if (format === 'csv') {
      const meas = rows.filter(e => e.kind === 'reading').map(e => ({ id: e.id, type: e.type, value: e.value, unit: e.unit, load: e.loadId, source: e.sourceLabel, method: e.method, eventAt: e.eventAt, status: e.status || 'reported', note: e.note || '' }));
      res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' });
      res.end(toCSV(meas, ['id', 'type', 'value', 'unit', 'load', 'source', 'method', 'eventAt', 'status', 'note']));
      return null;
    }
    return { ...meta, entries: rows };
  });
  route('GET', /^\/api\/projects\/([\w-]+)\/audit$/, async (req, m) => {
    const u = auth(req); member(u, m[1], 'reviewer');
    return { audit: db.prepare('SELECT seq, at, user_id, action, target, detail FROM audit WHERE project_id=? ORDER BY seq DESC LIMIT 500').all(m[1]) };
  });

  // Cross-origin use (app on openbatch.app, service on its own host) is allowed only for listed origins.
  const ALLOWED = (process.env.FIELD_ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean);
  return async function handler(req, res) {
    try {
      const u = new URL(req.url, 'http://x');
      const origin = req.headers.origin;
      if (origin && ALLOWED.includes(origin) && u.pathname.startsWith('/api/')) {
        res.setHeader('access-control-allow-origin', origin);
        res.setHeader('vary', 'origin');
        res.setHeader('access-control-allow-headers', 'authorization, content-type, x-role, x-entry-id');
        res.setHeader('access-control-allow-methods', 'GET, POST, PUT');
        res.setHeader('access-control-expose-headers', 'date');
        if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
      }
      if (!u.pathname.startsWith('/api/')) return serveStatic(req, res);
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = r.re.exec(u.pathname);
        if (!m) continue;
        const out = await r.fn(req, m, res);
        if (out !== null) send(res, 200, out);
        return;
      }
      send(res, 404, { error: 'Not found' });
    } catch (e) {
      if (e instanceof HttpError) return send(res, e.status, { error: e.message });
      console.error(e);
      send(res, 500, { error: 'Server error' });
    }
  };
}

// ------------------------------------------------------------------ backup / restore
export function backup(db, filesDir) {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name);
  const out = { format: 'openbatch.field-server.backup/1', at: nowISO(), tables: {}, files: {} };
  for (const t of tables) out.tables[t] = db.prepare(`SELECT * FROM "${t}"`).all();
  for (const a of out.tables.attachments || []) out.files[a.path] = fs.readFileSync(path.join(filesDir, a.path)).toString('base64');
  return out;
}
export function restore(bk, dbFile, filesDir) {
  if (fs.existsSync(dbFile)) throw new Error('Restore target exists. Restore only into a new, separate database.');
  const db = openDb(dbFile);
  db.exec('BEGIN');
  for (const [t, rows] of Object.entries(bk.tables)) {
    if (t === 'schema_migrations' || t === 'sqlite_sequence') continue;
    for (const r of rows) {
      const cols = Object.keys(r);
      db.prepare(`INSERT INTO "${t}" (${cols.map(c => '"' + c + '"').join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map(c => r[c]));
    }
  }
  db.exec('COMMIT');
  for (const [p, b64] of Object.entries(bk.files)) {
    const f = path.join(filesDir, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(b64, 'base64'));
    const a = bk.tables.attachments.find(x => x.path === p);
    if (a && sha(fs.readFileSync(f)) !== a.sha256) throw new Error('Checksum mismatch for ' + p);
  }
  return db;
}

// ------------------------------------------------------------------ fictional pilot seed (local testing only)
export function seedPilot(db) {
  const pw = process.env.FIELD_PW || 'pilot-local-only';
  addProject(db, 'pilot-test', 'Local pilot test project (fictional)', 'America/Los_Angeles');
  addProject(db, 'other-test', 'Second fictional project (isolation test)', 'America/Los_Angeles');
  const users = [['lead@pilot.test', 'Pilot crew lead', 'crew_lead'], ['tech@pilot.test', 'Pilot field tech', 'field_tech'], ['finisher@pilot.test', 'Pilot finisher', 'finisher'],
    ['plant@pilot.test', 'Pilot plant', 'plant'], ['lab@pilot.test', 'Pilot lab', 'lab'], ['review@pilot.test', 'Pilot reviewer', 'reviewer'], ['approve@pilot.test', 'Pilot approver', 'approver']];
  for (const [e, n, r] of users) { addUser(db, e, n, pw); addMember(db, e, 'pilot-test', r); }
  addUser(db, 'outsider@pilot.test', 'Other project member', pw); addMember(db, 'outsider@pilot.test', 'other-test', 'crew_lead');
}

// ------------------------------------------------------------------ CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, ...args] = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
  const dbFile = opt('db', process.env.FIELD_DB || path.join(HERE, 'data', 'field.db'));
  const filesDir = opt('files', process.env.FIELD_FILES || path.join(HERE, 'data', 'files'));
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  if (cmd === 'restore') {
    const bk = JSON.parse(fs.readFileSync(args[0], 'utf8'));
    restore(bk, dbFile, filesDir); console.log('Restored into', dbFile, filesDir);
  } else {
    const db = openDb(dbFile);
    if (cmd === 'serve' || !cmd) {
      const port = Number(opt('port', process.env.PORT || 8787));
      http.createServer(createService({ db, filesDir })).listen(port, opt('host', '127.0.0.1'), () => console.log(`Field Record pilot service on http://127.0.0.1:${port}/field-app/`));
    } else if (cmd === 'add-user') { if (!process.env.FIELD_PW) throw new Error('Set FIELD_PW'); console.log(addUser(db, args[0], args[1], process.env.FIELD_PW)); }
    else if (cmd === 'add-project') addProject(db, args[0], args[1], args[2]);
    else if (cmd === 'add-member') addMember(db, args[0], args[1], args[2]);
    else if (cmd === 'backup') { fs.writeFileSync(args[0], JSON.stringify(backup(db, filesDir))); console.log('Backup written', args[0]); }
    else if (cmd === 'import-crew') { const r = importCrew(db, fs.readFileSync(args[0], 'utf8'), args[1]); for (const x of r) console.log(`${x.email}\t${x.role}\t${x.temporaryPassword ? 'temporary password: ' + x.temporaryPassword : 'existing account, membership added'}`); console.log('Hand each temporary password over in person. Each person changes it in Menu > Change password.'); }
    else if (cmd === 'set-password') { if (!process.env.FIELD_PW) throw new Error('Set FIELD_PW'); setPassword(db, args[0], process.env.FIELD_PW); console.log('Password reset; their sessions are signed out.'); }
    else if (cmd === 'disable-user') { setDisabled(db, args[0], true); console.log('Disabled; sessions revoked.'); }
    else if (cmd === 'enable-user') { setDisabled(db, args[0], false); console.log('Enabled.'); }
    else if (cmd === 'verify-backup') {
      const bk = JSON.parse(fs.readFileSync(args[0], 'utf8'));
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'obfr-verify-'));
      restore(bk, path.join(tmp, 'v.db'), path.join(tmp, 'files'));
      const v = openDb(path.join(tmp, 'v.db'));
      const counts = Object.fromEntries(['users', 'projects', 'entries', 'revisions', 'attachments', 'releases', 'audit'].map(t => [t, v.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n]));
      v.close(); fs.rmSync(tmp, { recursive: true, force: true });
      console.log('Backup restores cleanly:', JSON.stringify(counts));
    }
    else if (cmd === 'seed-pilot') { seedPilot(db); console.log('Seeded fictional pilot users'); }
    else { console.error('Unknown command'); process.exit(1); }
  }
}
