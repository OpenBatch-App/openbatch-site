/* Stops the build when OpenCalendar, OpenMap or OpenNews lists the same thing twice. duplicates-lib.js holds the rules.
   node tools/duplicates.js                    everything listed; exits 1 on a match nobody has looked at
   node tools/duplicates.js --all              also the matches that are waiting, and companies with two addresses in one town
   node tools/duplicates.js --news <file>      a private file of stories or drafts, against each other and what is published
   A person settles each match once, in tools/duplicates-settled.json: remove the second copy, or add the pair there.
   "different" means we looked and they are two things. "waiting" means it may be a second copy and Kevin decides.
   That file is public, so "why" holds only what the listings show. */
const fs = require('node:fs'), path = require('node:path'), lib = require('./duplicates-lib.js');
const root = path.join(__dirname, '..'), json = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const SETTLED = json('tools/duplicates-settled.json'), key = (list, a, b) => [list, ...[a, b].sort()].join(' '), known = new Map(SETTLED.map(s => [key(s.list, s.a, s.b), s]));
const settled = (list, a, b) => known.get(key(list, a, b));

/* every listing the map shows: its files, with the reviewed contributions laid over them as map.js does */
function mapped() {
  const { parse } = require('./map-community.js'), table = f => { const [head, ...rows] = parse(fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, '')); return rows.map(r => Object.fromEntries(head.map((k, i) => [k, r[i] || '']))) };
  const all = new Map(['locations', 'directory', 'reference'].flatMap(f => table(`map/${f}.csv`)).map(r => [r.id, r]));
  for (const { action, ...r } of table('map/community.csv')) {
    if (action === 'remove') all.delete(r.id);
    else if (action === 'add') all.set(r.id, r.category === 'Projects' ? { ...r, layer: 'projects', source_url: r.source } : r);
    else if (action === 'change' && all.has(r.id)) all.set(r.id, { ...all.get(r.id), ...Object.fromEntries(Object.entries(r).filter(([, v]) => v).map(([k, v]) => [k, v === '-' ? '' : v])) });
  }
  return [...all.values()];
}
const LISTS = {
  calendar: { name: 'OpenCalendar', find: () => lib.events(json('src/_data/events.json')), say: e => `${e.title}, ${e.start}, ${e.city} (${e.id})` },
  map: { name: 'OpenMap', find: () => lib.places(mapped()), say: r => `${r.name}, ${r.address || 'no street address'}, ${r.city} (${r.id})` },
  news: { name: 'OpenNews', find: () => lib.stories(json('src/_data/opennewsBriefs.json')), say: s => `${s.title} (${s.id || s.url})` }
};
/* { fresh, waiting, notes }: matches nobody has looked at, matches that wait for a decision, and second addresses */
function check() {
  const out = { fresh: [], waiting: [], notes: [] };
  for (const [list, l] of Object.entries(LISTS)) for (const m of l.find()) {
    const s = settled(list, m.a.id, m.b.id), line = `${l.name}  ${l.say(m.a)}\n    and ${l.say(m.b)}\n    ${m.why}`;
    if (s?.is === 'different') continue;
    (!m.sure ? out.notes : s ? out.waiting : out.fresh).push({ list, line, ...m });
  }
  return out;
}
function broken() {
  return SETTLED.filter(s => !LISTS[s.list] || !s.a || !s.b || !['different', 'waiting'].includes(s.is) || !s.why).map(s => `tools/duplicates-settled.json  ${s.a} and ${s.b} need a list, two ids, "is" and "why"`);
}
module.exports = { check, settled, mapped };

if (require.main === module) {
  const args = process.argv.slice(2), at = args.indexOf('--news');
  if (at >= 0) {
    const mine = JSON.parse(fs.readFileSync(path.resolve(args[at + 1]), 'utf8')), live = json('src/_data/opennewsBriefs.json');
    const ids = new Set(mine.map(s => s.id).filter(Boolean)), found = [...lib.stories(mine), ...mine.flatMap(s => lib.repeats('news', s, live.filter(b => !ids.has(b.id))))].filter(m => settled('news', m.a.id, m.b.id)?.is !== 'different');
    for (const m of found) console.log(`${LISTS.news.say(m.a)}\n    and ${LISTS.news.say(m.b)}\n    ${m.why}\n`);
    console.log(`${found.length} possible repeats in ${mine.length} stories`);
  } else {
    const bad = broken(), { fresh, waiting, notes } = check();
    if (args.includes('--all')) for (const [t, l] of [['Waiting for a decision', waiting], ['Two addresses in one town', notes]]) console.log(`${t}: ${l.length}\n\n${l.map(m => m.line).join('\n\n')}\n`);
    for (const m of fresh) bad.push(m.line);
    if (fresh.length) bad.push(`${fresh.length} listed twice, it seems. Remove the second copy. If they are two different things, add the pair to tools/duplicates-settled.json.`);
    if (bad.length) { console.error(bad.join('\n\n')); process.exit(1) }
    console.log(`No new duplicates on OpenCalendar, OpenMap or OpenNews. ${waiting.length} waiting for a decision.`);
  }
}
