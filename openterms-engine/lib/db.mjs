/* One way to reach the database. With DATABASE_URL set it is that Postgres (Supabase or any other).
   Without it, it is a private Postgres inside this folder (PGlite), so everything can be tried with no account. */
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(import.meta.dirname);

export async function open({ url = process.env.DATABASE_URL, dir = path.join(here, '.local/db') } = {}) {
  if (url) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: url, max: 4 });
    return {
      kind: 'postgres', query: (q, p) => pool.query(q, p), exec: q => pool.query(q), close: () => pool.end(),
      async tx(fn) {
        const c = await pool.connect();
        try { await c.query('begin'); const r = await fn((q, p) => c.query(q, p)); await c.query('commit'); return r }
        catch (e) { await c.query('rollback').catch(() => {}); throw e }
        finally { c.release() }
      }
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  if (dir !== 'memory') fs.mkdirSync(dir, { recursive: true });
  const db = await PGlite.create(dir === 'memory' ? undefined : dir);
  return { kind: 'local', query: (q, p) => db.query(q, p), exec: q => db.exec(q), close: () => db.close(), tx: fn => db.transaction(t => fn((q, p) => t.query(q, p))) };
}

/* Supabase already has auth.users, auth.uid() and the anon and authenticated roles. Anywhere else, stand-ins are made for them. */
export async function migrate(db) {
  const has = (await db.query("select to_regclass('auth.users') is not null as yes")).rows[0].yes;
  if (!has) await db.exec(fs.readFileSync(path.join(here, 'supabase/stand-in.sql'), 'utf8'));
  await db.exec('create table if not exists public.ot_migrations (name text primary key, at timestamptz not null default now()); alter table public.ot_migrations enable row level security;');
  const dir = path.join(here, 'supabase/migrations'), done = new Set((await db.query('select name from public.ot_migrations')).rows.map(r => r.name)), ran = [];
  for (const f of fs.readdirSync(dir).sort()) {
    if (done.has(f)) continue;
    await db.exec(`begin;\n${fs.readFileSync(path.join(dir, f), 'utf8')}\ninsert into public.ot_migrations (name) values ('${f}');\ncommit;`).catch(async e => { await db.exec('rollback').catch(() => {}); e.message = `${f}: ${e.message}`; throw e });
    ran.push(f);
  }
  return ran;
}
