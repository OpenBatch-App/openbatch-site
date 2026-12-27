/* The practice copy: the real site, the real database rules and the sample research, on this computer only.
   node dev-server.mjs, then open http://localhost:8787/terms/. Nothing here is reachable from outside or uses the network. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { open, migrate } from './lib/db.mjs';
import { rpc } from './lib/rpc.mjs';
import { importTerms, createRun, work } from './lib/engine.mjs';
import { mock } from './lib/providers.mjs';

const root = path.join(import.meta.dirname, '..'), local = path.join(import.meta.dirname, '.local'), site = path.join(local, 'site'), PORT = +(process.env.PORT || 8787), SAMPLES = [['openterms.allow_samples', 'on']];
export const PEOPLE = { 'editor@example.com': ['Sample editor', 'editor'], 'moderator@example.com': ['Sample moderator', 'moderator'], 'reviewer@example.com': ['Sample reviewer', 'technical_reviewer'], 'admin@example.com': ['Sample administrator', 'admin'] };

export async function sample(db) {
  await migrate(db); await importTerms(db, JSON.parse(fs.readFileSync(path.join(root, 'src/_data/openTerms.json'), 'utf8')));
  const who = {};
  const person = async (email, name, trade) => { const id = randomUUID(); await db.query('insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())', [id, email]); await rpc(db, id, 'ot_save_profile', { p_name: name, p_role: trade || 'not_disclosed' }); return id };
  for (const [mail, [name, role]] of Object.entries(PEOPLE)) { who[role] = await person(mail, name); await db.query('insert into openterms.roles (user_id, role, qualification) values ($1, $2, $3)', [who[role], role, role === 'technical_reviewer' ? 'Made up for practice' : null]) }
  const provider = mock(), ids = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'pilot/terms.json'), 'utf8')).map(t => t.id);
  await work(db, (await createRun(db, { provider: 'mock', ids, maxCalls: 150 })).id, provider);
  const results = (await db.query("select id, term_id, result from openterms.research_results where outcome = 'supported_draft' and term_id <> 'CL-1184' order by term_id")).rows, versions = {};
  for (const r of results) { versions[r.term_id] = await rpc(db, who.editor, 'ot_create_version', { p_term: r.term_id, p_definition: r.result.definition, p_content: r.result, p_note: 'First version, from research', p_result: r.id }); await rpc(db, who.editor, 'ot_publish', { p_version: versions[r.term_id], p_reason: 'Sources opened and checked' }, SAMPLES) }
  await rpc(db, who.technical_reviewer, 'ot_review', { p_version: versions['CL-0252'], p_decision: 'approve', p_rationale: 'Matches normal mixture design practice.', p_scope: 'concrete mixture design', p_conflict: 'None' }, SAMPLES);
  const trades = ['concrete_finisher', 'engineer', 'contractor', 'inspector'], crew = [];
  for (let i = 0; i < 12; i++) crew.push(await person(`sample${i}@example.com`, `Sample person ${i + 1}`, trades[i % 4]));
  for (const [i, p] of crew.entries()) { await rpc(db, p, 'ot_vote', { p_version: versions['CL-0252'], p_vote: i < 11 ? 1 : -1 }); if (i < 6) await rpc(db, p, 'ot_vote', { p_version: versions['CL-0243'], p_vote: i < 4 ? 1 : -1 }) }
  const post = (i, term, type, body, more = {}) => rpc(db, crew[i], 'ot_contribute', { p_key: randomUUID(), p_term: term, p_version: versions[term] || null, p_type: type, p_body: body, ...more });
  const a = await post(0, 'CL-0243', 'alternative_or_regional_usage', 'We say “a five” and everyone knows it means five inches of slump.', { p_context: 'Finishing crew, sample region' }), b = await post(1, 'CL-0243', 'technical_correction', 'Say that it is measured to the displaced original center, not the highest point.', { p_proposed: 'How far the center of a cone of fresh concrete drops once its mold is lifted off.' });
  await rpc(db, who.moderator, 'ot_resolve', { p_contribution: a.id, p_state: 'visible', p_reason: 'Thanks. This is useful field language.', p_public: true });
  await rpc(db, who.moderator, 'ot_resolve', { p_contribution: b.id, p_state: 'under_review', p_reason: 'An editor is checking the source.', p_public: true });
  await post(2, 'CL-1184', 'suggested_improvement', 'It’s the chalky stuff you have to grind off before an overlay.', { p_proposed: 'A chalky, weak skin on a slab that has to come off before anything will stick to it.' });
  await rpc(db, crew[3], 'ot_suggest_term', { p_key: randomUUID(), p_label: 'Fat mix', p_context: 'A mix with plenty of paste that closes up easily under the trowel.' });
  return { who, crew, versions };
}

export async function serve({ port = PORT, dir = 'memory', build = true } = {}) {
  const db = await open({ url: '', dir }), made = await sample(db), snap = path.join(local, 'snapshot.json');
  fs.mkdirSync(local, { recursive: true }); fs.writeFileSync(snap, JSON.stringify(await rpc(db, null, 'ot_snapshot')));
  if (build) execFileSync(process.execPath, [path.join(root, 'node_modules/@11ty/eleventy/cmd.cjs'), '--quiet'], { cwd: root, env: { ...process.env, OPENTERMS_PRACTICE: snap }, stdio: 'inherit' }); // eleventy.config.js sends it to .local/site
  const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', ico: 'image/x-icon' }, sessions = new Map();
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://localhost'), reply = (status, d) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(d ?? null)) };
    if (!u.pathname.startsWith('/practice/')) {
      const f = path.join(site, path.normalize(decodeURIComponent(u.pathname)), u.pathname.endsWith('/') ? 'index.html' : '');
      if (!f.startsWith(site) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end('Not found') }
      res.writeHead(200, { 'content-type': (TYPES[f.split('.').pop()] || 'application/octet-stream') + '; charset=utf-8' }); return fs.createReadStream(f).pipe(res);
    }
    let raw = ''; for await (const c of req) { raw += c; if (raw.length > 1e6) return reply(413, { message: 'Too large' }) }
    const p = u.pathname.slice(9), tok = (req.headers.authorization || '').replace('Bearer ', '');
    try {
      const body = raw ? JSON.parse(raw) : {}, session = id => { const a = randomUUID(); sessions.set(a, id); return { access_token: a, refresh_token: a, expires_in: 3600 } };
      if (p === '/auth/v1/otp') { console.log(`Code for ${body.email}: 000000`); return reply(200, {}) }
      if (p === '/auth/v1/verify') { if (body.token !== '000000') return reply(403, { msg: 'Token has expired or is invalid' }); const r = await db.query('insert into auth.users (email, email_confirmed_at) values (lower($1), now()) on conflict (email) do update set email_confirmed_at = now() returning id', [body.email]); return reply(200, session(r.rows[0].id)) }
      if (p === '/auth/v1/token') return sessions.has(body.refresh_token) ? reply(200, session(sessions.get(body.refresh_token))) : reply(400, { msg: 'Invalid refresh token' });
      if (p === '/auth/v1/logout') { sessions.delete(tok); return reply(200, {}) }
      if (p.startsWith('/rest/v1/rpc/')) { if (tok && !sessions.has(tok)) return reply(401, { message: 'JWT expired' }); return reply(200, await rpc(db, sessions.get(tok), p.slice(13), body, SAMPLES)) }
      reply(404, { message: 'Not found' });
    } catch (e) { const s = /^PT(\d{3})$/.exec(e.code)?.[1]; reply(s ? +s : e.code === '42501' ? 403 : 400, { message: s ? e.message : 'Please check what you typed.', code: e.code }) }
  });
  await new Promise(r => server.listen(port, '127.0.0.1', r));
  return { db, server, ...made };
}
if (process.argv[1] === import.meta.filename) { await serve(); console.log(`Practice copy: http://localhost:${PORT}/terms/\nReview desk:   http://localhost:${PORT}/terms/review/\nSign in with ${Object.keys(PEOPLE).join(', ')} or any address. The code is always 000000.`) }
