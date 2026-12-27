import { randomUUID } from 'node:crypto';
import { open, migrate } from '../lib/db.mjs';
import { rpc } from '../lib/rpc.mjs';

export const SAMPLE = {
  outcome: 'supported_draft', categories: ['fresh_concrete'], researched_at: '2026-12-27T00:00:00Z',
  sources: [{ source_id: 's1', url: 'https://example.org/slump', title: 'Slump', organization: 'Example', tier: 'agency', access_state: 'accessible', verification_state: 'claim_support_checked' }],
  quality: { source_conflict: false }
};
/* a fresh database with three terms and a person for each kind of access */
export async function fresh() {
  /* TEST_DATABASE_URL points at a throwaway Postgres; without it the tests use the built-in one */
  const url = process.env.TEST_DATABASE_URL, db = await open(url ? { url } : { url: '', dir: 'memory' });
  if (url) await db.exec('drop schema if exists openterms cascade; drop schema if exists auth cascade; drop table if exists public.ot_migrations; do $$ declare f record; begin for f in select oid::regprocedure s from pg_proc where proname like \'ot\\_%\' loop execute \'drop function \' || f.s; end loop; end $$;');
  await migrate(db);
  await db.query(`insert into openterms.terms (id, label, slug, discipline) values ('CL-0243', 'Slump', 'slump', 'Concrete'), ('CL-0240', 'Bleeding', 'bleeding', 'Concrete'), ('CL-0038', 'Clinker', 'clinker', 'Cement')`);
  const person = async (role, confirmed = true) => {
    const id = randomUUID();
    await db.query('insert into auth.users (id, email, email_confirmed_at) values ($1, $2, $3)', [id, `${id}@example.com`, confirmed ? new Date().toISOString() : null]);
    if (role) await db.query('insert into openterms.roles (user_id, role, qualification) values ($1, $2, $3)', [id, role, role === 'technical_reviewer' ? 'PE, test only' : null]);
    return id;
  };
  const t = { db, person, as: (user, name, args) => rpc(db, user, name, args) };
  t.publish = async (editor, term = 'CL-0243', definition = 'How far fresh concrete settles when a cone is lifted off it.', content = SAMPLE) => {
    const id = await t.as(editor, 'ot_create_version', { p_term: term, p_definition: definition, p_content: content, p_note: 'First wording' });
    await t.as(editor, 'ot_publish', { p_version: id, p_reason: 'Checked against the source' });
    return id;
  };
  return t;
}
export const refused = (promise, code) => promise.then(() => { throw new Error(`expected ${code}, but it was allowed`) }, e => { if (e.code !== code) throw Object.assign(new Error(`expected ${code}, got ${e.code}: ${e.message}`), { cause: e }) });
export const key = randomUUID;
