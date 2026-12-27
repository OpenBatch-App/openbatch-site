/* Votes, contributions, reviews and access, run through the real database permissions */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, refused, key, SAMPLE } from './helpers.mjs';

test('VOTE-01 only confirmed members vote, and only once each', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed), a = await t.person();
  await refused(t.as(null, 'ot_vote', { p_version: v, p_vote: 1 }), '42501');
  await refused(t.as(await t.person(null, false), 'ot_vote', { p_version: v, p_vote: 1 }), 'PT403');
  await Promise.all(Array.from({ length: 6 }, () => t.as(a, 'ot_vote', { p_version: v, p_vote: 1 })));
  assert.equal((await t.as(null, 'ot_term', { p_term: 'CL-0243' })).votes.total, 1);
  await refused(t.as(a, 'ot_vote', { p_version: v, p_vote: 5 }), 'PT400');
  await t.db.close();
});

test('VOTE-02 change, take back, and percentages only from ten votes', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed), people = [];
  for (let i = 0; i < 10; i++) people.push(await t.person());
  let r = await t.as(people[0], 'ot_vote', { p_version: v, p_vote: -1, p_reason: 'incomplete' });
  assert.deepEqual([r.votes.up, r.votes.down, r.myVote.reason], [0, 1, 'incomplete']);
  r = await t.as(people[0], 'ot_vote', { p_version: v, p_vote: 1 });
  assert.deepEqual([r.votes.up, r.votes.down, r.myVote.reason], [1, 0, null]);
  r = await t.as(people[0], 'ot_vote', { p_version: v, p_vote: null });
  assert.deepEqual([r.votes.total, r.myVote], [0, null]);
  for (const [i, p] of people.entries()) {
    await t.as(p, 'ot_save_profile', { p_name: `Person ${i}`, p_role: i % 2 ? 'engineer' : 'concrete_finisher' });
    r = await t.as(p, 'ot_vote', { p_version: v, p_vote: i < 8 ? 1 : -1 });
    if (i === 8) assert.equal(r.votes.percent, null);
  }
  assert.deepEqual([r.votes.percent, r.votes.supported], [80, true]);
  // one open technical correction is enough to hold the label back
  await t.as(people[0], 'ot_contribute', { p_key: key(), p_term: 'CL-0243', p_version: v, p_type: 'technical_correction', p_body: 'The cone height matters here.' });
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0243' });
  assert.deepEqual([now.votes.percent, now.votes.supported], [80, false]);
  assert.equal(now.version.reviewed, null, 'votes never make a definition technically reviewed');
  await t.db.close();
});

test('VOTE-02 ten votes from one trade are not enough for the community label', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed); let r;
  for (let i = 0; i < 10; i++) { const p = await t.person(); if (i < 5) await t.as(p, 'ot_save_profile', { p_name: null, p_role: 'engineer' }); r = await t.as(p, 'ot_vote', { p_version: v, p_vote: 1 }) }
  assert.deepEqual([r.votes.percent, r.votes.supported], [100, false]);
  await t.db.close();
});

test('VOTE-03 and REVIEW-02 a new version starts at zero and the old one keeps its words and votes', async () => {
  const t = await fresh(), ed = await t.person('editor'), a = await t.person(), v1 = await t.publish(ed);
  await t.as(a, 'ot_vote', { p_version: v1, p_vote: 1 });
  const v2 = await t.publish(ed, 'CL-0243', 'The drop in height of a cone of fresh concrete once the mold is lifted.');
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0243' });
  assert.equal(now.version.number, 2); assert.equal(now.votes.total, 0);
  assert.deepEqual(now.history.map(h => [h.number, h.votes.total, h.current]), [[2, 0, true], [1, 1, false]]);
  await refused(t.as(a, 'ot_vote', { p_version: v1, p_vote: 1 }), 'PT409');
  await assert.rejects(t.db.query("update openterms.versions set definition = 'Something else entirely' where id = $1", [v2]), /keeps its history/);
  await assert.rejects(t.db.query('delete from openterms.versions where id = $1', [v1]), /keeps its history/);
  await t.as(ed, 'ot_publish', { p_version: v1, p_reason: 'Going back to the first wording' });
  const back = await t.as(null, 'ot_term', { p_term: 'CL-0243' });
  assert.deepEqual([back.version.number, back.votes.total], [1, 1]);
  await t.db.close();
});

test('COMMUNITY-01 contributions stay private until a moderator shows them, agreeing or not', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed), a = await t.person(), b = await t.person(), mod = await t.person('moderator'), k = key();
  const send = () => t.as(a, 'ot_contribute', { p_key: k, p_term: 'CL-0243', p_version: v, p_type: 'general_comment', p_body: 'On our crew it means something else. <img src=x onerror=alert(1)>' });
  const c = await send();
  assert.equal((await send()).id, c.id, 'pressing Send twice makes one contribution');
  assert.equal((await t.as(b, 'ot_term', { p_term: 'CL-0243' })).mine.length, 0);
  assert.equal((await t.as(null, 'ot_feedback', { p_term: 'CL-0243' })).length, 0);
  assert.equal((await t.as(a, 'ot_term', { p_term: 'CL-0243' })).mine.length, 1);
  await refused(t.as(b, 'ot_withdraw', { p_contribution: c.id }), 'PT409');
  await refused(t.as(a, 'ot_resolve', { p_contribution: c.id, p_state: 'visible', p_reason: 'I like it', p_public: true }), 'PT403');
  await refused(t.as(mod, 'ot_resolve', { p_contribution: c.id, p_state: 'visible', p_reason: '', p_public: true }), 'PT400');
  await t.as(mod, 'ot_resolve', { p_contribution: c.id, p_state: 'declined', p_reason: 'Regional use, noted.', p_public: true });
  const [seen] = await t.as(null, 'ot_feedback', { p_term: 'CL-0243' });
  assert.deepEqual([seen.state, seen.reply, seen.name], ['declined', 'Regional use, noted.', 'OpenTerminology member']);
  assert.ok(!JSON.stringify(seen).includes('@') && !JSON.stringify(seen).includes(a), 'no email or account ID is shown');
  await t.db.close();
});

test('COMMUNITY-02 bad links, copies and floods are turned away', async () => {
  const t = await fresh(), a = await t.person(), send = (body, urls = [], type = 'general_comment') => t.as(a, 'ot_contribute', { p_key: key(), p_term: 'CL-0240', p_version: null, p_type: type, p_body: body, p_urls: urls });
  for (const u of ['javascript:alert(1)', 'https://localhost/x', 'http://192.168.0.1/', 'https://a.com/"><script>']) await refused(send('See this', [u]), 'PT400');
  await refused(send('No link given', [], 'source_reference'), 'PT400');
  await send('Water rises to the top.', ['https://www.nrmca.org/bleeding']);
  await refused(send('Water rises to the top.'), 'PT409');
  for (let i = 0; i < 9; i++) await send(`Another note ${i}`);
  await refused(send('One too many'), 'PT429');
  await t.db.close();
});

test('COMMUNITY-02 reports: an upheld one hides a comment or marks a definition for revision', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed), a = await t.person(), mod = await t.person('moderator');
  await t.as(a, 'ot_report', { p_type: 'version', p_id: v, p_reason: 'The unit is wrong' });
  const [r] = await t.as(mod, 'ot_queue', { p_kind: 'reports' });
  await t.as(mod, 'ot_resolve_report', { p_id: r.id, p_uphold: true, p_reason: 'Confirmed, unit is wrong' });
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0243' });
  assert.equal(now.revisionNeeded, true); assert.ok(now.version, 'the wording stays readable while it is revised');
  await t.db.close();
});

test('new terms: same names are pointed out, accepted ones get the next ID and their own address', async () => {
  const t = await fresh(), ed = await t.person('editor'), a = await t.person(), mod = await t.person('moderator');
  const dup = await t.as(a, 'ot_suggest_term', { p_key: key(), p_label: 'SLUMP', p_context: 'Heard on site' });
  assert.deepEqual(dup.duplicates, ['CL-0243']);
  await refused(t.as(mod, 'ot_resolve_suggestion', { p_id: dup.id, p_state: 'accepted', p_reason: 'Second meaning', p_discipline: 'Concrete' }), 'PT403');
  assert.equal(await t.as(ed, 'ot_resolve_suggestion', { p_id: dup.id, p_state: 'accepted', p_reason: 'Second meaning', p_discipline: 'Concrete' }), 'CL-0244');
  const s = (await t.as(null, 'ot_snapshot')).newTerms;
  assert.deepEqual(s, [{ id: 'CL-0244', term: 'SLUMP', slug: 'slump-2', discipline: 'Concrete', aliases: '' }]);
  await t.db.close();
});

test('REVIEW-01 publishing needs a checked source; review needs a qualified, independent person', async () => {
  const t = await fresh(), ed = await t.person('editor'), rev = await t.person('technical_reviewer'), admin = await t.person('admin'), a = await t.person();
  const make = (who, content) => t.as(who, 'ot_create_version', { p_term: 'CL-0038', p_definition: 'Nodules that come out of a cement kiln.', p_content: content, p_note: 'First wording' });
  await refused(make(a, SAMPLE), 'PT403');
  const bare = await make(ed, { sources: [{ ...SAMPLE.sources[0], verification_state: 'unverified' }] });
  await refused(t.as(ed, 'ot_publish', { p_version: bare, p_reason: 'Looks right' }), 'PT409');
  const torn = await make(ed, { ...SAMPLE, quality: { source_conflict: true } });
  await refused(t.as(ed, 'ot_publish', { p_version: torn, p_reason: 'Looks right' }), 'PT409');
  const v = await make(ed, SAMPLE), review = (who, more = {}) => t.as(who, 'ot_review', { p_version: v, p_decision: 'approve', p_rationale: 'Matches normal use in the plant.', p_scope: 'Cement manufacturing', p_conflict: 'None', ...more });
  await refused(t.as(admin, 'ot_publish', { p_version: v, p_reason: 'I am in charge' }), 'PT403');
  await t.as(ed, 'ot_publish', { p_version: v, p_reason: 'Source opened and checked' });
  for (const who of [a, ed, admin]) await refused(review(who), 'PT403');
  await refused(review(rev, { p_conflict: '' }), 'PT400');
  await review(rev);
  assert.equal((await t.as(null, 'ot_term', { p_term: 'CL-0038' })).version.reviewed.scope, 'Cement manufacturing');
  await review(rev, { p_decision: 'decline', p_rationale: 'New evidence changes this.' });
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0038' });
  assert.deepEqual([now.version.reviewed, now.revisionNeeded], [null, true]);
  await t.db.query("insert into openterms.roles (user_id, role, qualification) values ($1, 'technical_reviewer', 'PE, test only')", [ed]);
  await refused(review(ed), 'PT409');
  await t.db.close();
});

test('REVIEW-01 nobody gives themselves access, and every change of access is recorded', async () => {
  const t = await fresh(), admin = await t.person('admin'), a = await t.person(), set = (who, user, role, q) => t.as(who, 'ot_set_role', { p_user: user, p_role: role, p_on: true, p_reason: 'Joined the team', p_qualification: q ?? null });
  await refused(set(a, a, 'admin'), 'PT403');
  await refused(set(admin, admin, 'technical_reviewer', 'PE'), 'PT409');
  await refused(set(admin, a, 'technical_reviewer'), 'PT400');
  await t.as(a, 'ot_save_profile', { p_name: 'Sam', p_role: 'engineer' });
  assert.deepEqual((await t.as(a, 'ot_me')).access, [], 'saying you are an engineer gives no access');
  await set(admin, a, 'technical_reviewer', 'PE 12345, structural');
  assert.deepEqual((await t.as(a, 'ot_me')).access, ['technical_reviewer']);
  assert.equal((await t.as(admin, 'ot_audit'))[0].action, 'role_granted');
  await t.db.close();
});

test('SECURITY-01 no table can be read or written directly, and private functions are closed', async () => {
  const t = await fresh(), a = await t.person();
  const tables = (await t.db.query("select tablename from pg_tables where schemaname = 'openterms'")).rows.map(r => 'openterms.' + r.tablename).concat('public.ot_migrations');
  assert.ok(tables.length > 15);
  for (const role of ['anon', 'authenticated']) for (const table of tables)
    for (const what of ['select', 'insert', 'update', 'delete']) assert.equal((await t.db.query('select has_table_privilege($1, $2, $3) and has_schema_privilege($1, split_part($2, \'.\', 1), \'usage\') as yes', [role, table, what])).rows[0].yes, false, `${role} can ${what} ${table}`);
  const open = (await t.db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where (n.nspname = 'openterms' or p.proname like 'ot\\_%') and has_function_privilege('anon', p.oid, 'execute') order by 1")).rows.map(r => r.proname);
  assert.deepEqual(open, ['ot_feedback', 'ot_snapshot', 'ot_term']);
  const inner = (await t.db.query("select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'openterms' and has_function_privilege('authenticated', p.oid, 'execute')")).rows[0].n;
  assert.equal(inner, 0);
  const loose = (await t.db.query("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.prosecdef and (n.nspname = 'openterms' or p.proname like 'ot\\_%') and not coalesce(p.proconfig::text, '') like '%search_path%'")).rows;
  assert.deepEqual(loose, []);
  for (const f of ['ot_dashboard', 'ot_research', 'ot_audit']) await refused(t.as(a, f), 'PT403');
  await refused(t.as(a, 'ot_find_member', { p_email: 'x@example.com' }), 'PT403');
  await t.db.close();
});

test('PRIVACY-01 leaving removes the person and keeps only what was published, without a name', async () => {
  const t = await fresh(), ed = await t.person('editor'), v = await t.publish(ed), a = await t.person(), mod = await t.person('moderator');
  await refused(t.as(a, 'ot_save_profile', { p_name: 'sam@example.com', p_role: 'engineer' }), 'PT400');
  await t.as(a, 'ot_save_profile', { p_name: 'Sam', p_role: 'engineer' }); await t.as(a, 'ot_vote', { p_version: v, p_vote: 1 });
  const post = body => t.as(a, 'ot_contribute', { p_key: key(), p_term: 'CL-0243', p_version: v, p_type: 'general_comment', p_body: body });
  const shown = await post('Published note'); await post('Private note');
  await t.as(mod, 'ot_resolve', { p_contribution: shown.id, p_state: 'visible', p_reason: 'Useful', p_public: true });
  await t.as(a, 'ot_leave');
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0243' }), list = await t.as(null, 'ot_feedback', { p_term: 'CL-0243' });
  assert.deepEqual([now.votes.total, list.map(c => c.name + ': ' + c.body)], [0, ['OpenTerminology member: Published note']]);
  assert.equal((await t.db.query('select count(*)::int n from openterms.contributions where author_id = $1 or body = $2', [a, 'Private note'])).rows[0].n, 0);
  await t.db.close();
});

test('UI-02 and OPS-01 feedback can be switched off, votes from a burst set aside, and publishing undone', async () => {
  const t = await fresh(), ed = await t.person('editor'), admin = await t.person('admin'), mod = await t.person('moderator'), v = await t.publish(ed), many = [];
  for (let i = 0; i < 8; i++) { many.push(await t.person()); await t.as(many[i], 'ot_vote', { p_version: v, p_vote: -1 }) }
  const [burst] = (await t.as(mod, 'ot_dashboard')).bursts;
  assert.equal(burst.votes, 8);
  assert.equal(await t.as(mod, 'ot_void_votes', { p_version: v, p_since: burst.since, p_until: burst.until, p_valid: false, p_reason: 'Eight new accounts in a minute' }), 8);
  assert.equal((await t.as(null, 'ot_term', { p_term: 'CL-0243' })).votes.total, 0);
  await t.as(many[0], 'ot_vote', { p_version: v, p_vote: null });
  assert.equal((await t.as(many[0], 'ot_vote', { p_version: v, p_vote: -1 })).votes.total, 0, 'a vote that was set aside can’t be cast again');
  await t.as(admin, 'ot_set_settings', { p_values: { writes_open: false }, p_reason: 'Maintenance' });
  await refused(t.as(many[0], 'ot_vote', { p_version: v, p_vote: 1 }), 'PT503');
  await t.as(ed, 'ot_unpublish', { p_term: 'CL-0243', p_reason: 'Wrong meaning' });
  const now = await t.as(null, 'ot_term', { p_term: 'CL-0243' });
  assert.deepEqual([now.version, now.history.length], [null, 1]);
  await t.db.close();
});
