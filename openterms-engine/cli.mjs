#!/usr/bin/env node
/* OpenTerminology from the command line. "node cli.mjs help" lists the commands; README.md explains them. Practice mode is the default. */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { open, migrate } from './lib/db.mjs';
import { importTerms, createRun, work, report, reopen, addDraft } from './lib/engine.mjs';
import { mock, serpapi, query } from './lib/providers.mjs';

const root = path.join(import.meta.dirname, '..'), GLOSSARY = path.join(root, 'src/_data/openTerms.json'), PUBLISHED = path.join(root, 'src/_data/openTermsPublished.json');
const { values: o, positionals: [cmd = 'help', ...rest] } = parseArgs({ allowPositionals: true, options: {
  pilot: { type: 'boolean' }, ids: { type: 'string' }, limit: { type: 'string' }, requested: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, 'retry-failed': { type: 'boolean' }, resume: { type: 'string' },
  live: { type: 'boolean' }, 'approved-by': { type: 'string' }, budget: { type: 'string' }, price: { type: 'string' }, 'max-calls': { type: 'string' }, concurrency: { type: 'string' }, out: { type: 'string' }, to: { type: 'string' }, days: { type: 'string' } } });
const json = f => JSON.parse(fs.readFileSync(f, 'utf8')), num = (v, d) => { if (v === undefined) return d; const n = Number(v); if (!Number.isFinite(n) || n < 0) throw new Error(`"${v}" isn't a usable number.`); return n };
const pilot = () => json(path.join(import.meta.dirname, 'pilot/terms.json'));
const csv = rows => rows.map(r => r.map(v => { let s = v === null || v === undefined ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }).join(',')).join('\n') + '\n';

const commands = {
  help: () => console.log(`node cli.mjs <command>
  setup                       create or update the tables (DATABASE_URL, or a private local database without it)
  import                      bring in the names from src/_data/openTerms.json
  estimate [--price 0.015]    how many searches a pilot and the full list need
  run --pilot                 practise on the 50 pilot terms (no network, no cost)
      --ids CL-0243,CL-0240 | --limit 100 | --requested    other choices of terms
      --dry-run               show what would run and stop
      --live --approved-by NAME --budget USD --price USD --max-calls N    real searches; needs SERPAPI_API_KEY
      --resume RUN            carry on a paused or interrupted run          --retry-failed   try failed terms again
  pause RUN | cancel RUN | status [RUN]
  export RUN                  results as JSON and a review sheet as CSV, in out/
  pages RUN                   open again the cited pages that couldn't be reached (no new searches)
  evidence RUN                what a writer needs to draft each definition, in out/
  draft FILE                  check drafts ({"CL-0243": {...}}) against their sources and store them; "read_also": [addresses] adds pages you chose
  ai FILE [--to PATH]         write AI definitions nobody has confirmed ("CL-0243|text" on each line) into the website's data,
                              with the sources whose claims were checked; a check stops copied wording and wrong names
  snapshot                    write the published definitions into the website's data
  first-admin EMAIL           give the first administrator access (after they have signed in once)
  purge --days 30             delete the stored AI answers of older research`),

  setup: async db => { const ran = await migrate(db); console.log(ran.length ? 'Added ' + ran.join(', ') : 'Already up to date.') },
  import: async db => { const r = await importTerms(db, json(GLOSSARY)); console.log(`${r.added} added, ${r.changed} changed, ${r.total} in the database.`); if (r.missing.length) console.log(`In the database but not in the file (left alone): ${r.missing.join(', ')}`) },
  estimate: () => { const n = json(GLOSSARY).length, p = num(o.price); const row = (name, terms) => console.log(`${name}: ${terms.toLocaleString('en-US')} searches at least, ${(terms * 3).toLocaleString('en-US')} at most${p === undefined ? '' : ` ($${(terms * p).toFixed(2)} to $${(terms * 3 * p).toFixed(2)})`}`); row('Pilot', pilot().length); row('Full list', n) },

  run: async db => {
    let run, provider;
    if (o.resume) { run = (await db.query('select * from openterms.research_runs where id = $1', [o.resume])).rows[0]; if (!run) throw new Error('There is no such run.'); if (['done', 'canceled'].includes(run.status)) throw new Error('That run has ended.'); if (run.provider !== 'mock' && !o.live) throw new Error('This is a live run. Add --live to carry on with real searches.') }
    const live = run ? run.provider !== 'mock' : !!o.live;
    provider = live ? serpapi(process.env.SERPAPI_API_KEY) : mock();
    if (!run) {
      const ids = o.pilot ? pilot().map(t => t.id) : o.ids ? o.ids.split(',').map(s => s.trim()).filter(Boolean) : o.requested ? (await db.query('select id from openterms.terms where research_requested_at is not null and current_version_id is null order by research_requested_at limit 250')).rows.map(r => r.id)
        : o.limit ? (await db.query("select id from openterms.terms t where not exists (select 1 from openterms.research_results r where r.term_id = t.id and not r.is_fixture) order by id limit $1", [num(o.limit)])).rows.map(r => r.id) : null;
      if (!ids?.length) throw new Error('Choose terms with --pilot, --ids, --requested or --limit.');
      if (live && ids.length > 250) throw new Error('A live run covers 250 terms at most.');
      const maxCalls = num(o['max-calls'], live ? undefined : ids.length * 3), budget = num(o.budget, live ? undefined : null), price = num(o.price, live ? undefined : 0);
      if (o['dry-run']) { console.log(`${ids.length} terms with ${provider.name}. First question:\n${query((await db.query('select * from openterms.terms where id = $1', [ids[0]])).rows[0])}`); return }
      if (live) {
        for (const k of ['approved-by', 'budget', 'price', 'max-calls']) if (o[k] === undefined) throw new Error(`A live run needs --${k}. Nothing was searched.`);
        const done = (await db.query('select count(*)::int n from openterms.research_results where not is_fixture')).rows[0].n;
        if (!done && !o.pilot) throw new Error('Run the 50-term pilot first (--pilot).');
      }
      if (live) await enough(provider, maxCalls);
      run = await createRun(db, { provider: provider.name, ids, maxCalls, budget, price, approvedBy: o['approved-by'], retryFailed: o['retry-failed'] });
      console.log(`Run ${run.id}: ${run.queued} terms queued${run.skipped ? `, ${run.skipped} already done` : ''}.`);
    } else {
      if (live) await enough(provider, run.max_calls - run.calls);
      await db.query("update openterms.research_runs set status = 'running', status_reason = null where id = $1", [run.id]);
    }
    let stop = false; const halt = () => { if (stop) process.exit(130); stop = true; console.log('Finishing the searches under way. Press again to quit now.') }; process.on('SIGINT', halt);
    const r = await work(db, run.id, provider, { concurrency: num(o.concurrency, 2), say: live ? console.log : () => {}, stopWhen: () => stop });
    process.off('SIGINT', halt); show(r); if (r.status !== 'done') console.log(`Carry on with: node cli.mjs run --resume ${r.run}${live ? ' --live' : ''}`);
  },
  pause: (db, id) => control(db, id, 'paused'), cancel: (db, id) => control(db, id, 'canceled'),
  status: async (db, id) => { if (id) return show(await report(db, id)); for (const r of (await db.query('select id from openterms.research_runs order by started_at desc limit 5')).rows) show(await report(db, r.id)) },

  export: async (db, id) => {
    const r = await report(db, id), why = new Map(pilot().map(t => [t.id, t.why]));
    const rows = (await db.query('select j.term_id, t.label, t.discipline, j.state, j.last_error, j.attempts, r.result from openterms.research_jobs j join openterms.terms t on t.id = j.term_id left join openterms.research_results r on r.job_id = j.id where j.run_id = $1 order by j.position', [id])).rows;
    const dir = out(), name = path.join(dir, `${r.provider === 'mock' ? 'practice' : 'research'}-${id.slice(0, 8)}`);
    fs.writeFileSync(name + '.json', JSON.stringify({ summary: r, results: rows.map(x => x.result).filter(Boolean) }, null, 1));
    fs.writeFileSync(name + '.csv', csv([['ID', 'Term', 'Discipline', 'Why it is in the pilot', 'Sample only', 'State', 'Error', 'Searches', 'Outcome', 'Definition', 'Meanings', 'Evidence', 'Independent sources', 'Sources', 'What needs a person', 'Correct? (yes/no)', 'Reviewer notes'],
      ...rows.map(({ result: x, ...j }) => [j.term_id, j.label, j.discipline, why.get(j.term_id), x?.research.is_fixture ? 'yes' : '', j.state, j.last_error, j.attempts, x?.outcome, x?.definition, x?.senses.map(s => `${s.domain}: ${s.meaning}`).join('\n'), x?.quality.evidence_strength, x?.quality.verified_independent_source_count, x?.sources.map(s => `${s.url} (${s.verification_state})`).join('\n'), x?.review_reasons.join('\n'), '', ''])]));
    show(r); console.log(`Wrote ${name}.json and ${name}.csv`);
  },
  pages: async (db, id) => { const r = await reopen(db, id); console.log(`${r.opened} more pages opened.`); for (const [h, why] of r.shut) console.log(`  ${h}: ${why}`) },
  evidence: async (db, id) => {
    const rows = (await db.query("select r.term_id, t.label, t.aliases, t.discipline, r.outcome, r.evidence from openterms.research_results r join openterms.research_jobs j on j.id = r.job_id join openterms.terms t on t.id = r.term_id where j.run_id = $1 and r.result ->> 'definition' is null order by j.position", [id])).rows;
    const f = path.join(out(), `evidence-${id.slice(0, 8)}.json`); fs.writeFileSync(f, JSON.stringify(rows, null, 1)); console.log(`Wrote ${rows.length} terms to ${f}. Private: it holds the AI answers. Don't commit or publish it.`);
  },
  draft: async (db, file) => { for (const [id, d] of Object.entries(json(file))) { const r = await addDraft(db, id, d); console.log(`${id} ${r.term}: ${r.outcome}${r.review_reasons.length ? '\n   ' + r.review_reasons.join('\n   ') : ''}`) } },

  ai: async (db, file) => {
    const { copied } = await import('./lib/assess.mjs'), names = new Map(json(GLOSSARY).map(t => [t.id, t])), to = o.to ? path.resolve(o.to) : path.join(root, 'src/_data/openTermsAi.json'), entries = new Map(), bad = [];
    const found = new Map((await db.query('select distinct on (term_id) term_id, evidence, result from openterms.research_results where not is_fixture order by term_id, updated_at desc')).rows.map(r => [r.term_id, r]));
    const add = (id, text, sources) => { const why = !names.has(id) ? 'is not on the list' : entries.has(id) ? 'is there twice' : !text || text.length > 420 ? 'is empty or too long' : /[<>{}$\\]/.test(text) ? 'holds code' : copied(text, found.get(id)?.evidence.answer || '') ? 'is too close to the AI answer' : ''; if (why) bad.push(`${id} ${names.get(id)?.term || ''} ${why}`); else entries.set(id, { id, definition: text, ...(sources.length ? { sources } : {}) }) };
    for (const [id, { result: r }] of found) if (r.definition) add(id, r.definition, r.sources.filter(s => s.verification_state === 'claim_support_checked').map(s => ({ title: credit(s), url: s.url })));
    for (const line of fs.readFileSync(file, 'utf8').split('\n').filter(l => l.trim())) { const i = line.indexOf('|'); add(line.slice(0, i).trim(), line.slice(i + 1).trim(), []) }
    if (bad.length) throw new Error(`Nothing was written. ${bad.length} to fix: ${bad.slice(0, 40).join('; ')}`);
    const list = [...entries.values()].sort((a, b) => a.id < b.id ? -1 : 1); fs.writeFileSync(to, '{\n "entries": [\n' + list.map(e => JSON.stringify(e)).join(',\n') + '\n]\n}\n');
    console.log(`${list.length} AI definitions, ${list.filter(e => e.sources).length} with a credited source, in ${to}.`);
  },
  snapshot: async db => {
    const s = (await db.query('select public.ot_snapshot() as s')).rows[0].s, list = json(GLOSSARY), have = new Set(list.map(t => t.id));
    if (s.entries.some(e => e.version.sample)) throw new Error('The database holds sample definitions, so nothing was written. Use the real database.');
    const fresh = s.newTerms.filter(t => !have.has(t.id)), write = (f, d) => { fs.writeFileSync(f + '.tmp', JSON.stringify(d, null, 1) + '\n'); fs.renameSync(f + '.tmp', f) };
    const old = fs.existsSync(PUBLISHED) ? json(PUBLISHED).entries.length : 0;
    write(PUBLISHED, { refreshed: s.refreshed, entries: s.entries });
    if (fresh.length) fs.writeFileSync(GLOSSARY, fs.readFileSync(GLOSSARY, 'utf8').trimEnd().replace(/\s*\]$/, '') + fresh.map(t => ',\n' + JSON.stringify({ id: t.id, term: t.term, slug: t.slug, discipline: t.discipline, aliases: t.aliases, status: 'requested' })).join('') + '\n]\n');
    console.log(`${s.entries.length} published definitions (${old} before), ${fresh.length} new terms. Now run "npm run build" in the site folder and open a pull request. To undo, revert that commit.`);
  },
  'first-admin': async (db, email) => {
    if ((await db.query("select 1 from openterms.roles where role = 'admin'")).rows.length) throw new Error('There is already an administrator. They can add others on the review desk.');
    const u = (await db.query('select id from auth.users where lower(email) = lower($1) and email_confirmed_at is not null', [email || ''])).rows[0]; if (!u) throw new Error('Nobody has signed in with that address yet.');
    await db.tx(async q => { await q("insert into openterms.roles (user_id, role) values ($1, 'admin')", [u.id]); await q("insert into openterms.events (action, target, reason) values ('role_granted', $1, 'First administrator, from the command line')", [u.id]) }); console.log('Done.');
  },
  purge: async db => { const d = num(o.days); if (d === undefined) throw new Error('Say how old, for example --days 30.'); console.log(`${(await db.query("update openterms.research_results set evidence = evidence - 'answer' where evidence ? 'answer' and updated_at < now() - make_interval(days => $1) returning 1", [d])).rows.length} answers deleted.`) }
};
const CREDIT = { 'nrmca.org': 'National Ready Mixed Concrete Association', 'concrete.org.uk': 'The Concrete Society', 'epa.gov': 'U.S. Environmental Protection Agency', 'highways.dot.gov': 'Federal Highway Administration', 'txdot.gov': 'Texas Department of Transportation', 'shotcrete.org': 'American Shotcrete Association', 'ascconline.org': 'American Society of Concrete Contractors', 'osti.gov': 'U.S. Department of Energy, OSTI', 'pavementinteractive.org': 'Pavement Interactive', 'mdpi.com': 'MDPI', 'chrysoinc.com': 'Chryso' };
const credit = s => { const h = new URL(s.url).hostname.replace(/^www\./, ''), org = CREDIT[h] || s.organization || h; return s.title && !s.title.includes('.') && !s.title.includes(' | ') && s.title.length < 90 && !/untitled|powerpoint/i.test(s.title) ? `${s.title}, ${org}` : org };
const out = () => { const d = path.resolve(o.out || path.join(import.meta.dirname, 'out')); fs.mkdirSync(d, { recursive: true }); return d };
const show = r => console.log(`${r.run}  ${r.provider}  ${r.status}${r.reason ? `: ${r.reason}` : ''}\n  searches ${r.calls} of ${r.maxCalls}, cost $${r.spend.toFixed(2)}${r.budget === null ? '' : ` of $${r.budget.toFixed(2)}`}, ${r.seconds} s\n  jobs ${JSON.stringify(r.jobs)}\n  outcomes ${JSON.stringify(r.outcomes)}`);
/* asks SerpApi what is left (free of charge) so a run never starts that the plan can't finish */
async function enough(provider, calls) { const a = await provider.account(); console.log(`SerpApi: ${a.plan}, ${a.left} searches left, ${a.perHour} an hour.`); if (!(a.left >= calls)) throw new Error(`This run may need ${calls} searches and the account has ${a.left}. Nothing was searched.`) }
async function control(db, id, status) { const r = await db.query("update openterms.research_runs set status = $2, status_reason = 'From the command line' where id = $1 and status in ('running', 'paused') returning 1", [id, status]); if (!r.rows.length) throw new Error('No such run, or it has ended.'); if (status === 'canceled') await db.query("update openterms.research_jobs set state = 'canceled', updated_at = now() where run_id = $1 and state in ('queued', 'retry_wait')", [id]); console.log('Done.') }

if (!commands[cmd]) { console.error(`There is no "${cmd}" command.`); commands.help(); process.exit(1) }
let db;
try { if (!['help', 'estimate'].includes(cmd)) db = await open(); await commands[cmd](db, ...rest) }
catch (e) { console.error(e.code === '42P01' || e.code === '3F000' ? 'The tables aren’t there yet. Run "node cli.mjs setup", then "node cli.mjs import".' : String(e.message).split('\n')[0]); process.exitCode = 1 }
finally { await db?.close() }
