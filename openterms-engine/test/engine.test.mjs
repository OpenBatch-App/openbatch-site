/* The research engine: evidence checks, limits, retries and picking up after a stop. No test touches the network. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fresh } from './helpers.mjs';
import { importTerms, createRun, work, addDraft, report, reopen } from '../lib/engine.mjs';
import { mock, serpapi, failure } from '../lib/providers.mjs';
import { problems, copied } from '../lib/assess.mjs';
import { safeUrl, publicIp, readPage, gather } from '../lib/sources.mjs';

const glossary = JSON.parse(fs.readFileSync(new URL('../../src/_data/openTerms.json', import.meta.url), 'utf8'));
const extra = Array.from({ length: 12 }, (_, i) => ({ id: `CL-${9001 + i}`, term: i === 0 ? 'Derby' : i === 3 ? 'Curling' : `Creep ${i}`, slug: `test-${i}`, discipline: 'Test', aliases: i > 0 && i !== 3 ? 'Creep' : '' }));
const quick = { sleep: () => new Promise(r => setTimeout(r, 20)), random: () => 0 };
async function ready(ids, more = {}) {
  const t = await fresh(); await t.db.query('delete from openterms.terms'); await importTerms(t.db, [...glossary, ...extra]);
  const run = await createRun(t.db, { provider: 'mock', ids, maxCalls: ids.length * 3, ...more });
  t.run = run; t.go = (p = mock(), opt = {}) => work(t.db, run.id, p, { ...quick, ...opt });
  t.result = async id => (await t.db.query('select result from openterms.research_results where term_id = $1', [id])).rows[0]?.result;
  t.job = async id => (await t.db.query('select * from openterms.research_jobs where term_id = $1', [id])).rows[0];
  return t;
}

test('IMPORT-01 every name comes in unchanged, and a second import changes nothing', async () => {
  const t = await fresh(); await t.db.query('delete from openterms.terms');
  assert.deepEqual(await importTerms(t.db, glossary), { added: glossary.length, changed: 0, missing: [], total: glossary.length });
  assert.deepEqual(await importTerms(t.db, glossary), { added: 0, changed: 0, missing: [], total: glossary.length });
  const rows = (await t.db.query('select id, label, slug, aliases from openterms.terms order by id')).rows, want = [...glossary].sort((a, b) => a.id < b.id ? -1 : 1);
  assert.deepEqual(rows, want.map(g => ({ id: g.id, label: g.term, slug: g.slug, aliases: g.aliases })));
  await importTerms(t.db, [...glossary.slice(1), { ...glossary[0], term: 'Renamed' }]);
  assert.deepEqual((await importTerms(t.db, glossary.slice(1))).missing, [glossary[0].id], 'a name missing from the file is reported, never deleted');
  await assert.rejects(importTerms(t.db, [glossary[0], { ...glossary[1], slug: glossary[0].slug }]), /repeats/);
  await t.db.close();
});

test('RESEARCH-01, 02 and 03: what gets through and what does not', async () => {
  const ids = ['CL-0442', 'CL-0252', 'CL-0243', 'CL-0240', 'CL-1184', 'CL-1925', 'CL-0028', 'CL-0038', 'CL-9001', 'CL-9002', 'CL-9003', 'CL-9004', 'CL-9005', 'CL-9006', 'CL-9007', 'CL-9008', 'CL-9012'];
  const t = await ready(ids), r = await t.go();
  assert.equal(r.status, 'done'); assert.equal(r.calls, ids.length); assert.equal(r.spend, 0);
  const got = {}; for (const id of ids) { const x = await t.result(id); assert.deepEqual(problems(x), [], id); assert.equal(x.research.is_fixture, true); got[id] = x }
  for (const id of ['CL-0442', 'CL-0252', 'CL-0243', 'CL-1184', 'CL-0028']) assert.equal(got[id].outcome, 'supported_draft', `${id}: ${got[id].review_reasons}`);
  assert.equal(got['CL-0243'].quality.evidence_strength, 'strong'); assert.equal(got['CL-1184'].quality.evidence_strength, 'moderate');
  const why = (id, outcome, text) => { assert.equal(got[id].outcome, outcome, `${id}: ${got[id].review_reasons}`); if (text) assert.match(got[id].review_reasons.join(' '), text) };
  why('CL-0240', 'needs_manual_review', /more than one meaning/); assert.equal(got['CL-0240'].senses.length, 2); assert.ok(got['CL-0240'].senses.every(s => s.source_ids.length));
  why('CL-1925', 'needs_manual_review', /someone in the trade/);
  why('CL-0038', 'unresolved', /no sample/);
  why('CL-9001', 'out_of_scope', /racing/);
  why('CL-9002', 'unresolved', /aren’t on the page/);
  why('CL-9003', 'needs_manual_review', /disagree/);
  why('CL-9004', 'unresolved', /instructions to AI tools/);
  why('CL-9005', 'unresolved', /nobody has read|wasn’t found/);
  why('CL-9006', 'unresolved', /wasn’t readable/);
  why('CL-9007', 'unresolved');
  why('CL-9008', 'unresolved', /number its quotes don’t \(30\)/);
  why('CL-9012', 'unresolved', /contained code/);
  for (const x of Object.values(got)) if (['unresolved', 'out_of_scope'].includes(x.outcome)) assert.equal(x.definition, null);
  assert.equal((await createRun(t.db, { provider: 'mock', ids, maxCalls: 9 })).queued, 0, 'finished research is not repeated');
  await t.db.close();
});

test('RESEARCH-04 waits and retries, gives up after three tries, and stops the run when searches run out', async () => {
  const t = await ready(['CL-9009', 'CL-9010', 'CL-9011', 'CL-0243']), r = await t.go();
  assert.deepEqual([r.status, r.reason], ['paused', 'out_of_searches']);
  await t.db.query("update openterms.research_runs set status = 'running' where id = $1", [t.run.id]); await t.db.query("update openterms.research_jobs set state = 'skipped' where term_id = 'CL-9011'");
  assert.equal((await t.go()).status, 'done');
  assert.deepEqual([(await t.job('CL-9009')).attempts, (await t.job('CL-9009')).state], [3, 'complete']);
  assert.deepEqual([(await t.job('CL-9010')).attempts, (await t.job('CL-9010')).state, (await t.job('CL-9010')).last_error], [3, 'failed', 'timeout']);
  const calls = (await t.db.query('select count(*)::int n from openterms.research_calls')).rows[0].n;
  assert.equal(calls, (await report(t.db, t.run.id)).calls, 'every attempt is on the books, failed ones too');
  await t.db.close();
});

test('RESEARCH-04 never passes the call limit or the budget, even with several workers', async () => {
  const ids = glossary.slice(0, 12).map(t => t.id), t = await ready(ids, { provider: 'serpapi_google_ai_mode', maxCalls: 30, budget: 0.05, price: 0.01, approvedBy: 'Test' });
  let n = 0; const fake = { name: 'serpapi_google_ai_mode', read: async () => ({ access_state: 'unavailable' }), search: async () => { n++; return { id: String(n), answer: 'x', references: [{ link: 'https://example.com/a' }] } } };
  const r = await t.go(fake, { concurrency: 4 });
  assert.deepEqual([n, r.calls, r.spend, r.status], [5, 5, 0.05, 'paused']);
  await assert.rejects(t.db.query('update openterms.research_runs set spend_usd = 9 where id = $1', [t.run.id]), /within_budget/);
  await assert.rejects(createRun(t.db, { provider: 'serpapi_google_ai_mode', ids, maxCalls: 5 }), /budget/);
  await assert.rejects(t.db.query("insert into openterms.research_runs (provider, max_calls) values ('serpapi_google_ai_mode', 5)"), /live_needs_approval/);
  await t.db.close();
});

test('RESEARCH-04 a crashed worker loses nothing: its term is picked up when the lease ends', async () => {
  const ids = ['CL-0442', 'CL-0243', 'CL-1184'], t = await ready(ids); let n = 0;
  await t.go(mock(), { concurrency: 1, stopWhen: () => n++ > 0 });
  assert.equal((await t.db.query("select count(*)::int n from openterms.research_results")).rows[0].n, 1);
  await t.db.query("update openterms.research_jobs set state = 'running', attempts = 1, lease_owner = 'gone', lease_expires_at = now() - interval '1 second' where term_id = 'CL-0243'");
  assert.equal((await t.go()).status, 'done');
  assert.equal((await t.db.query("select count(*)::int n from openterms.research_results")).rows[0].n, 3);
  await t.db.close();
});

test('RESEARCH-05 practice mode never uses the network, and practice results can’t be published', async () => {
  const real = globalThis.fetch; globalThis.fetch = () => { throw new Error('network used') };
  try {
    const t = await ready(['CL-0243']); await t.go();
    const ed = await t.person('editor'), res = (await t.db.query('select id, result from openterms.research_results')).rows[0];
    const v = await t.as(ed, 'ot_create_version', { p_term: 'CL-0243', p_definition: res.result.definition, p_content: res.result, p_note: 'From research', p_result: res.id });
    await assert.rejects(t.as(ed, 'ot_publish', { p_version: v, p_reason: 'Try it' }), /practice result/);
    await t.db.close();
  } finally { globalThis.fetch = real }
});

test('live results wait for a person to write the definition, then every quote is looked up again', async () => {
  const t = await ready(['CL-0243'], { provider: 'serpapi_google_ai_mode', maxCalls: 3, budget: 1, price: 0, approvedBy: 'Test' });
  const page = 'Slump is the vertical distance that a cone of freshly mixed concrete settles after the mold is lifted away.';
  const read = async () => ({ access_state: 'accessible', final: 'https://www.fhwa.dot.gov/slump', title: 'Slump', text: page });
  await t.go({ name: 'serpapi_google_ai_mode', read, search: async () => ({ id: '1', answer: 'Google said something.', references: [{ link: 'https://www.fhwa.dot.gov/slump' }] }) });
  let x = await t.result('CL-0243'); assert.deepEqual([x.outcome, x.definition, (await t.job('CL-0243')).state], ['needs_manual_review', null, 'needs_review']);
  const draft = { definition: 'How far a cone of wet concrete drops once its mold comes off.', categories: ['fresh_concrete'], senses: [{ sense_id: 'm1', domain: 'Fresh concrete', meaning: 'Drop of a molded cone.', usage_type: 'technical_common' }], claims: [{ text: 'A cone of fresh concrete settles after the mold is lifted.', sense_id: 'm1', quotes: [{ source_id: 's1', quote: 'a cone of freshly mixed concrete settles after the mold is lifted away' }] }] };
  x = await addDraft(t.db, 'CL-0243', draft, read); assert.equal(x.outcome, 'supported_draft', String(x.review_reasons)); assert.equal(x.research.is_fixture, false);
  x = await addDraft(t.db, 'CL-0243', { ...draft, definition: page }, read); assert.equal(x.outcome, 'needs_manual_review'); assert.match(x.review_reasons.join(), /too close/);
  await t.db.close();
});

test('SerpApi: the key never shows up in an error, and each kind of failure is told apart', async () => {
  const reply = (status, body, h = {}) => async () => ({ status, ok: status < 300, headers: new Headers(h), json: async () => body });
  const kind = async (...a) => serpapi('SECRET', { get: reply(...a) }).search({ query: 'x' }).then(() => 'ok', e => { assert.ok(!e.message.includes('SECRET')); return [e.kind, e.code, e.retryAfter] });
  assert.deepEqual(await kind(429, { error: 'Slow down' }, { 'retry-after': '30' }), ['retry', 'rate_limited', 30]);
  assert.deepEqual(await kind(429, { error: 'Your account has run out of searches.' }), ['stop', 'out_of_searches', undefined]);
  assert.deepEqual(await kind(429, { error: 'Slow down' }), ['stop', 'rate_limited', undefined], 'an hourly limit pauses the run');
  assert.deepEqual(await kind(401, {}), ['stop', 'bad_key', undefined]);
  assert.deepEqual(await kind(503, null), ['retry', 'http_503', undefined]);
  assert.deepEqual(await kind(400, {}), ['job', 'http_400', undefined]);
  await assert.rejects(serpapi('SECRET', { get: async () => { throw new Error('https://serpapi.com/?api_key=SECRET') } }).search({ query: 'x' }), e => e.kind === 'retry' && !JSON.stringify([e.message, e.cause]).includes('SECRET'));
  assert.throws(() => serpapi(''), /SERPAPI_API_KEY/);
  const a = await serpapi('k', { get: reply(200, { search_metadata: { id: 'q1' }, text_blocks: [{ type: 'paragraph', snippet: 'One' }, { type: 'list', list: [{ title: 'A', snippet: 'Two' }] }], references: [{ link: 'https://a.com', title: 'T', source: 'S' }] }) }).search({ query: 'x' });
  assert.deepEqual(a, { id: 'q1', answer: 'One\nA Two', references: [{ link: 'https://a.com', title: 'T', source: 'S' }] });
});

test('RESEARCH-03 only public pages are opened, and every redirect is checked again', async () => {
  for (const u of ['http://localhost/', 'http://127.0.0.1/', 'http://[::1]/', 'http://169.254.169.254/latest', 'https://user:pass@a.com/', 'ftp://a.com/', 'https://a.com:8080/', 'https://db.internal/', 'http://2130706433/', 'file:///etc/passwd', 'javascript:alert(1)', 'nonsense']) assert.equal(safeUrl(u), null, u);
  assert.ok(safeUrl('https://www.nrmca.org/x'));
  for (const ip of ['10.1.2.3', '172.20.0.1', '192.168.1.1', '127.0.0.1', '100.64.0.1', '169.254.169.254', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', '64:ff9b::a00:1', '2002:a00:1::']) assert.equal(publicIp(ip), false, ip);
  for (const ip of ['8.8.8.8', '2606:4700::1111']) assert.equal(publicIp(ip), true, ip);
  const pub = async () => [{ address: '93.184.216.34' }], page = (status, headers = {}, body = '') => async () => ({ status, headers, body });
  assert.equal((await readPage('https://a.com/', { lookup: async () => [{ address: '10.0.0.5' }], get: () => assert.fail('was fetched') })).unsafe, true);
  let hops = 0; const r = await readPage('https://a.com/', { lookup: pub, get: async () => { hops++; return { status: 302, headers: { location: 'http://169.254.169.254/' }, body: '' } } }); assert.deepEqual([r.unsafe, hops], [true, 1]);
  assert.equal((await readPage('https://www.concrete.org/term', { lookup: () => assert.fail('was looked up') })).access_state, 'not_checked');
  assert.equal((await readPage('https://a.com/', { lookup: pub, get: page(403) })).access_state, 'paywalled');
  assert.equal((await readPage('https://a.com/', { lookup: pub, get: page(200, { 'content-type': 'application/pdf' }) })).access_state, 'not_checked');
  const ok = await readPage('https://a.com/', { lookup: pub, get: page(200, { 'content-type': 'text/html' }, '<title>T &amp; U</title><script>evil()</script><p>Slump&nbsp;is a <b>test</b>.</p>') });
  assert.deepEqual([ok.title, ok.text.includes('Slump is a test .') || ok.text.includes('Slump is a test.'), ok.text.includes('evil')], ['T & U', true, false]);
  const g = await gather([{ link: 'https://www.a.com/x' }, { link: 'https://a.com/x/' }, { link: 'http://10.0.0.1/' }], ['x'], async u => ({ access_state: 'accessible', final: u, text: 'x' })); assert.deepEqual([g.sources.length, g.dropped], [1, 2]);
  assert.equal(copied('the quick brown fox jumps over the lazy dog today', 'Yes: the quick brown fox jumps over the lazy dog today!'), true);
  assert.equal(copied('a cone of fresh concrete drops', 'a cone of fresh concrete settles'), false);
  assert.equal(failure('job', 'x', 'y').kind, 'job');
});

test('cited pages the network blocked are opened later without a new search', async () => {
  const t = await ready(['CL-0243'], { provider: 'serpapi_google_ai_mode', maxCalls: 3, budget: 1, price: 0, approvedBy: 'Test' }), url = 'https://www.fhwa.dot.gov/slump';
  let open = false;
  const read = async () => open ? { access_state: 'accessible', final: url, title: 'Slump', text: 'Slump is the vertical distance that a cone of freshly mixed concrete settles.' } : { access_state: 'unavailable', final: url, limitations: 'Blocked' };
  const run = async () => (await t.db.query('select id, calls from openterms.research_runs')).rows[0];
  await t.go({ name: 'serpapi_google_ai_mode', read, search: async () => ({ id: '1', answer: 'Words.', references: [{ link: url }] }) });
  const before = await run();
  assert.deepEqual((await reopen(t.db, before.id, read)).shut, [['www.fhwa.dot.gov', 'Blocked']]);
  open = true; assert.equal((await reopen(t.db, before.id, read)).opened, 1);
  const s = (await t.db.query('select evidence from openterms.research_results')).rows[0].evidence.sources[0];
  assert.equal(s.access_state, 'accessible'); assert.equal(s.passages.length, 1); assert.equal((await run()).calls, before.calls);
  await t.db.close();
});

test('robots.txt is obeyed', async () => {
  const { robotsAllow, readPage } = await import('../lib/sources.mjs');
  const rules = 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /private\nAllow: /private/open\nDisallow: /*.pdf$\n';
  assert.deepEqual(['/a', '/private/x', '/private/open/x', '/a.pdf', '/a.pdf?x'].map(p => robotsAllow(rules, p)), [true, false, true, false, true]);
  assert.equal(robotsAllow('User-agent: *\nDisallow:', '/a'), true);
  const asked = [], get = async u => { asked.push(u.pathname); return { status: 200, headers: { 'content-type': 'text/plain' }, body: u.pathname === '/robots.txt' ? rules : 'Text' } };
  const p = await readPage('https://www.example.org/private/x', { lookup: async () => [{ address: '93.184.216.34' }], get, robots: true });
  assert.match(p.limitations, /asks robots not to/); assert.deepEqual(asked, ['/robots.txt']);
  const site = (robots, body, type = 'text/html') => readPage('https://www.example.org/x', { lookup: async () => [{ address: '93.184.216.34' }], robots: true, get: async u => u.pathname === '/robots.txt' ? { status: 200, headers: { 'content-type': 'text/plain' }, body: robots } : { status: 200, headers: { 'content-type': type }, body } });
  assert.match((await site('User-agent: ClaudeBot\nDisallow: /\n\nUser-agent: *\nDisallow:', 'Text')).limitations, /asks robots not to/);
  const c = await site('', '<title>Checking your browser - reCAPTCHA</title><p>Wait</p>');
  assert.equal(c.access_state, 'not_checked'); assert.match(c.limitations, /check for robots/);
});
