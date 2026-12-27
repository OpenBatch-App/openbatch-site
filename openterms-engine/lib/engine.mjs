/* The research queue. Jobs live in the database, so a run can stop at any point and pick up where it was. A call is paid for in the
   books before it is made, and the database itself refuses to go past the call limit or the budget. */
import { createHash, randomUUID } from 'node:crypto';
import { PROMPT_VERSION, POLICY_VERSION, query, followUp } from './providers.mjs';
import { gather, passages, readPage, tier, owner } from './sources.mjs';
import { assess } from './assess.mjs';

const LEASE = '5 minutes', TRIES = 3, TROUBLE = 5;
export const hash = (provider, t) => createHash('sha256').update([provider, query(t)].join('\n')).digest('hex');
const one = async (q, sql, p) => (await q(sql, p)).rows[0];

/* writes new and renamed terms and touches nothing else; running it twice changes nothing */
export async function importTerms(db, list) {
  const bad = list.filter(t => !/^CL-\d{4,}$/.test(t.id) || !t.term || !/^[a-z0-9-]+$/.test(t.slug));
  if (bad.length) throw new Error(`These records can't be imported: ${bad.slice(0, 5).map(t => t.id || t.term).join(', ')}`);
  for (const k of ['id', 'slug']) if (new Set(list.map(t => t[k])).size !== list.length) throw new Error(`The list repeats a${k === 'id' ? 'n ID' : ' slug'}`);
  const r = await one(db.query, `with src as (select * from jsonb_to_recordset($1::jsonb) as x(id text, term text, slug text, discipline text, aliases text)),
    up as (insert into openterms.terms as t (id, label, slug, discipline, aliases) select id, term, slug, discipline, coalesce(aliases, '') from src
      on conflict (id) do update set label = excluded.label, slug = excluded.slug, discipline = excluded.discipline, aliases = excluded.aliases, updated_at = now()
      where (t.label, t.slug, t.discipline, t.aliases) is distinct from (excluded.label, excluded.slug, excluded.discipline, excluded.aliases) returning (xmax = 0) as fresh)
    select (select count(*)::int from up where fresh) as added, (select count(*)::int from up where not fresh) as changed,
      (select coalesce(jsonb_agg(id), '[]') from openterms.terms t where origin = 'glossary' and not exists (select 1 from src where src.id = t.id)) as missing`, [JSON.stringify(list)]);
  return { ...r, total: (await one(db.query, 'select count(*)::int n from openterms.terms')).n };
}

export async function createRun(db, { provider, ids, maxCalls, budget = null, price = 0, approvedBy = null, retryFailed = false }) {
  if (provider !== 'mock' && (budget === null || !approvedBy)) throw new Error('A live run needs a budget and the name of the person who approved it.');
  return db.tx(async q => {
    const run = await one(q, 'insert into openterms.research_runs (provider, max_calls, budget_usd, price_per_call_usd, approved_by) values ($1, $2, $3, $4, $5) returning *', [provider, maxCalls, budget, price, approvedBy]);
    let queued = 0;
    for (const [i, id] of ids.entries()) {
      const t = await one(q, 'select * from openterms.terms where id = $1', [id]);
      if (!t) throw new Error(`${id} isn't in the database. Run "import" first.`);
      /* finished research is left alone; work another run left behind is taken over */
      const r = await q(`insert into openterms.research_jobs as j (run_id, term_id, prompt_version, search_policy_version, input_hash, position) values ($1, $2, $3, $4, $5, $6)
        on conflict (term_id, prompt_version, search_policy_version, input_hash) do update set run_id = $1, position = $6, state = 'queued', retry_after = null, updated_at = now(), attempts = case when j.state = 'failed' then 0 else j.attempts end
        where j.state in ('queued', 'retry_wait', 'canceled') and (select status from openterms.research_runs where id = j.run_id) <> 'running' or (j.state = 'failed' and $7) returning id`, [run.id, id, PROMPT_VERSION, POLICY_VERSION, hash(provider, t), i, retryFailed]);
      queued += r.rows.length;
    }
    return { ...run, queued, skipped: ids.length - queued };
  });
}

export async function work(db, runId, provider, { concurrency = 2, sleep = ms => new Promise(r => setTimeout(r, ms)), random = Math.random, say = () => {}, stopWhen = () => false } = {}) {
  const read = provider.read || readPage, worker = randomUUID();
  const run = await one(db.query, 'select * from openterms.research_runs where id = $1', [runId]);
  if (!run) throw new Error('There is no such run.');
  if (run.provider !== provider.name) throw new Error(`This run uses ${run.provider}, not ${provider.name}.`);
  let trouble = 0;
  const pause = why => db.query("update openterms.research_runs set status = 'paused', status_reason = $2 where id = $1 and status = 'running'", [runId, why]);
  const set = (job, state, extra = {}) => db.query('update openterms.research_jobs set state = $2, last_error = $3, retry_after = $4, lease_owner = null, lease_expires_at = null, updated_at = now() where id = $1 and lease_owner = $5', [job.id, state, extra.error || null, extra.after || null, worker]);

  const claim = () => one(db.query, `update openterms.research_jobs j set state = 'running', lease_owner = $2, lease_expires_at = now() + interval '${LEASE}', updated_at = now() where j.id = (
      select x.id from openterms.research_jobs x join openterms.research_runs r on r.id = x.run_id and r.status = 'running' where x.run_id = $1
        and (x.state = 'queued' or (x.state = 'retry_wait' and x.retry_after <= now()) or (x.state = 'running' and x.lease_expires_at < now())) order by x.position limit 1 for update of x skip locked) returning j.*`, [runId, worker]);
  /* books the call first. No row back means the run was paused, or the next call would pass a limit. */
  const book = job => db.tx(async q => {
    const r = await one(q, `update openterms.research_runs set calls = calls + 1, spend_usd = spend_usd + price_per_call_usd where id = $1 and status = 'running' and calls < max_calls and (budget_usd is null or spend_usd + price_per_call_usd <= budget_usd) returning price_per_call_usd as price`, [runId]);
    if (!r) return null;
    const j = await one(q, 'update openterms.research_jobs set attempts = attempts + 1 where id = $1 and attempts < $2 returning attempts', [job.id, TRIES]);
    if (!j) throw Object.assign(new Error('tries'), { code: 'tries' });
    return { attempt: j.attempts, price: r.price };
  });
  async function ask(job, term, q) {
    const b = await book(job).catch(e => { if (e.code === 'tries') return 'tries'; throw e });
    if (!b) { const r = await one(db.query, 'select status from openterms.research_runs where id = $1', [runId]); return r.status === 'running' ? 'limit' : 'halted' }
    if (b === 'tries') return b;
    const row = await one(db.query, 'insert into openterms.research_calls (job_id, attempt, provider, query, cost_usd) values ($1, $2, $3, $4, $5) returning id', [job.id, b.attempt, provider.name, q, b.price]);
    const note = (what, id) => db.query('update openterms.research_calls set outcome = $2, request_id = $3 where id = $1', [row.id, what, id || null]);
    try { const a = await provider.search({ term, query: q, attempt: b.attempt }); await note('answered', a.id); return { ...a, attempt: b.attempt } }
    catch (e) { e.attempt = b.attempt; await note(e.code || 'error'); throw e }
  }

  async function handle(job) {
    const term = await one(db.query, 'select * from openterms.terms where id = $1', [job.term_id]), queries = [query(term)];
    try {
      let a = await ask(job, term, queries[0]);
      if (a === 'halted') return set(job, 'queued');
      if (a === 'limit') { await set(job, 'queued'); return pause('The next search would pass the call limit or the budget.') }
      if (a === 'tries') return set(job, 'failed', { error: 'out_of_attempts' });
      trouble = 0;
      /* one narrower question when the first answer cites nothing usable */
      if (!a.references.length && a.attempt < TRIES && provider.name !== 'mock') {
        const b = await ask(job, term, followUp(term));
        if (typeof b === 'object') { queries.push(followUp(term)); a = { ...b, answer: a.answer + '\n' + b.answer } }
      }
      await save(db, { job, term, provider: provider.name, queries, evidence: { answer: a.answer, ...(await gather(a.references, [term.label, term.aliases], read)) }, draft: provider.draft ? provider.draft(term) : null });
      const r = await one(db.query, 'select outcome from openterms.research_results where job_id = $1', [job.id]);
      say(`${term.id} ${term.label}: ${r.outcome}`);
      return set(job, r.outcome === 'supported_draft' ? 'complete' : 'needs_review');
    } catch (e) {
      const code = e.code || 'error';
      if (e.kind === 'stop') { await set(job, 'queued', { error: code }); return pause(e.message) }
      if (++trouble >= TROUBLE) await pause(`${TROUBLE} searches in a row failed (${code}).`);
      if (e.kind === 'retry' && e.attempt < TRIES) {
        const ms = e.retryAfter ? e.retryAfter * 1000 : Math.round(2000 * 2 ** (e.attempt - 1) * (0.5 + random()));
        return set(job, 'retry_wait', { error: code, after: new Date(Date.now() + ms).toISOString() });
      }
      say(`${term.id} ${term.label}: failed (${code})`);
      return set(job, 'failed', { error: code });
    }
  }
  const lane = async () => {
    while (!stopWhen()) {
      const job = await claim();
      if (job) { await handle(job); continue }
      const w = await one(db.query, `select count(*) filter (where j.state in ('retry_wait', 'running'))::int as waiting, min(case j.state when 'retry_wait' then j.retry_after when 'running' then j.lease_expires_at end) as next, r.status
        from openterms.research_runs r left join openterms.research_jobs j on j.run_id = r.id where r.id = $1 group by r.status`, [runId]);
      if (w.status !== 'running' || !w.waiting) return;
      await sleep(Math.min(Math.max(new Date(w.next) - Date.now(), 50), 5000));
    }
  };
  await Promise.all(Array.from({ length: concurrency }, lane));
  await db.query(`update openterms.research_runs set status = 'done', ended_at = now() where id = $1 and status = 'running' and not exists (select 1 from openterms.research_jobs where run_id = $1 and state in ('queued', 'running', 'retry_wait'))`, [runId]);
  return report(db, runId);
}

/* checks a draft against its evidence and stores the result. Page text is not kept, only the passages that mention the term. */
export async function save(db, { job, term, provider, queries, evidence, draft }) {
  const known = new Map((await db.query('select id, label from openterms.terms')).rows.map(t => [t.id, t]));
  const same = (await db.query("select id, label from openterms.terms where norm = $1 and norm <> '' and id <> $2", [term.norm, term.id])).rows;
  const research = { run_id: job.run_id, job_id: job.id, provider, researched_at: new Date().toISOString(), prompt_version: job.prompt_version, search_policy_version: job.search_policy_version, queries, is_fixture: provider === 'mock' };
  const result = assess({ term, research, draft, evidence, known, sameName: same });
  const kept = { answer: evidence.answer, dropped: evidence.dropped, sources: evidence.sources.map(({ text, ...s }) => s) };
  await db.query(`insert into openterms.research_results (job_id, term_id, outcome, result, evidence, is_fixture) values ($1, $2, $3, $4, $5, $6)
    on conflict (job_id) do update set outcome = excluded.outcome, result = excluded.result, evidence = excluded.evidence, updated_at = now()`, [job.id, term.id, result.outcome, JSON.stringify(result), JSON.stringify(kept), research.is_fixture]);
  return result;
}

/* tries again the cited pages that couldn't be opened, without a new search. Returns the hosts that still can't be reached. */
export async function reopen(db, runId, read = readPage) {
  const rows = (await db.query("select r.id, r.evidence, r.result, j.id as job, j.run_id, j.prompt_version, j.search_policy_version, to_jsonb(t) as term from openterms.research_results r join openterms.research_jobs j on j.id = r.job_id join openterms.terms t on t.id = r.term_id where j.run_id = $1 and r.result ->> 'definition' is null order by j.position", [runId])).rows;
  let opened = 0; const shut = new Map(), LANES = 6, queue = [...rows];
  const one = async r => {
    const sources = await Promise.all(r.evidence.sources.map(async s => {
      if (s.access_state !== 'unavailable') return s;
      const p = await read(s.url); if (p.access_state === 'accessible') opened++; else if (p.access_state === 'unavailable') shut.set(new URL(s.url).hostname, p.limitations);
      return { ...s, title: p.title || s.title, access_state: p.access_state, limitations: p.limitations || null, unsafe: !!p.unsafe, accessed_at: p.access_state === 'accessible' ? new Date().toISOString() : null, text: p.text || '', passages: passages(p.text || '', [r.term.label, r.term.aliases]) };
    }));
    await save(db, { job: { ...r, id: r.job }, term: r.term, provider: r.result.research.provider, queries: r.result.research.queries, evidence: { ...r.evidence, sources }, draft: null });
  };
  await Promise.all(Array.from({ length: LANES }, async () => { for (let r; (r = queue.shift());) await one(r) }));
  return { opened, shut: [...shut].sort() };
}

/* a definition someone wrote from the evidence: every cited page is opened again and each quote looked up on it.
   draft.read_also: addresses of further pages the writer chose. They're read the same way and numbered after the cited ones. */
export async function addDraft(db, termId, { read_also = [], ...draft }, read = readPage) {
  const r = await one(db.query, `select r.evidence, r.result, j.* from openterms.research_results r join openterms.research_jobs j on j.id = r.job_id where r.term_id = $1 and not r.is_fixture order by r.updated_at desc limit 1`, [termId]);
  if (!r) throw new Error(`${termId} has no live research to write from.`);
  const term = await one(db.query, 'select * from openterms.terms where id = $1', [termId]);
  const all = [...r.evidence.sources];
  for (const url of read_also) if (!all.some(s => s.url === url)) all.push({ source_id: `s${all.length + 1}`, url, title: new URL(url).hostname, organization: null, owner: owner(new URL(url).hostname), passages: [] });
  const sources = await Promise.all(all.map(async s => { const p = await read(s.url); return { ...s, title: p.title || s.title, tier: p.tier || tier(new URL(s.url).hostname), access_state: p.access_state, limitations: p.limitations || null, unsafe: !!p.unsafe, accessed_at: p.access_state === 'accessible' ? new Date().toISOString() : null, text: p.text || '' } }));
  const result = await save(db, { job: r, term, provider: r.result.research.provider, queries: r.result.research.queries, evidence: { ...r.evidence, sources }, draft });
  await db.query('update openterms.research_jobs set state = $2, updated_at = now() where id = $1', [r.id, result.outcome === 'supported_draft' ? 'complete' : 'needs_review']);
  return result;
}

export async function report(db, runId) {
  const run = await one(db.query, 'select *, extract(epoch from coalesce(ended_at, now()) - started_at)::float as seconds from openterms.research_runs where id = $1', [runId]);
  const count = async (sql) => Object.fromEntries((await db.query(sql, [runId])).rows.map(r => [r.k, r.n]));
  return { run: run.id, provider: run.provider, status: run.status, reason: run.status_reason, calls: run.calls, maxCalls: run.max_calls, spend: +run.spend_usd, budget: run.budget_usd === null ? null : +run.budget_usd, seconds: Math.round(run.seconds * 10) / 10,
    jobs: await count('select state as k, count(*)::int as n from openterms.research_jobs where run_id = $1 group by 1 order by 1'),
    outcomes: await count('select r.outcome as k, count(*)::int as n from openterms.research_results r join openterms.research_jobs j on j.id = r.job_id where j.run_id = $1 group by 1 order by 1') };
}
