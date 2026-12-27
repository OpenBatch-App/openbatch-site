/* Calls a public.ot_* function the way Supabase's API does: as the visitor's database role, with their verified ID.
   Used by the practice server and the tests, so both go through the same permissions as the real thing. */
const shapes = new WeakMap();

export async function rpc(db, user, name, args = {}, extra = []) {
  if (!/^ot_[a-z_]+$/.test(name)) throw Object.assign(new Error('Unknown function'), { code: 'PT404' });
  let all = shapes.get(db);
  if (!all) shapes.set(db, all = new Map());
  if (!all.has(name)) {
    const r = (await db.query(`select p.proargnames as names, array(select format_type(x, null) from unnest(p.proargtypes) with ordinality as a(x, n) order by n) as types
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`, [name])).rows[0];
    if (!r) throw Object.assign(new Error('Unknown function'), { code: 'PT404' });
    all.set(name, new Map((r.names || []).map((k, i) => [k, r.types[i]])));
  }
  const shape = all.get(name), keys = Object.keys(args);
  for (const k of keys) if (!shape.has(k)) throw Object.assign(new Error(`${name} has no ${k}`), { code: 'PT404' });
  const values = keys.map(k => shape.get(k) === 'jsonb' && args[k] !== null ? JSON.stringify(args[k]) : args[k]);
  return db.tx(async q => {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(user ? { sub: user, role: 'authenticated' } : { role: 'anon' })]);
    for (const [k, v] of extra) await q('select set_config($1, $2, true)', [k, v]);
    await q(`set local role ${user ? 'authenticated' : 'anon'}`);
    return (await q(`select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}::${shape.get(k)}`).join(', ')}) as r`, values)).rows[0].r;
  });
}
