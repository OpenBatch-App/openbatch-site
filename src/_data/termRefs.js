/* The terms other pages can explain in place, from openTermsPilot.json: a picked list, each with a page of its own at /terms/<slug>/.
   "related" and "apart" (easily confused with) are chosen by hand. Definitions always come from OpenTerms, never from this list.
   specTerms.json says which terms go with each OpenSpecs finding. A news brief names its own, in "terms". */
const pilot = require('./openTermsPilot.json'), spec = require('./specTerms.json'), briefs = require('./opennewsBriefs.json');
const pageTerms = require('./pageTerms.json'), { lessons } = require('./onboarding.js');
const say = require('../../openterms/say.js'), { byId, entries } = require('./openTermsSite.js');
const names = new Map(require('./openTerms.json').map(t => [t.slug, t])), picked = new Set(pilot.map(p => p.slug)), published = new Set(entries.map(e => e.slug));
const SITE = require('./site.json').url;
const at = slug => picked.has(slug) || published.has(slug) ? `/terms/${slug}/` : `/terms/#term-${slug}`;
const one = slug => {
  const n = names.get(slug), d = n && byId[n.id];
  if (!d) throw new Error(`openTermsPilot.json  ${slug} has no definition in OpenTerms`);
  const basis = d.basis || [], t = { slug, id: n.id, term: n.term, also: d.also || n.aliases || '', area: n.discipline, def: d.definition, mark: d.mark, markName: d.markName, basis, sources: d.sources || [], from: basis.map(b => b.name), url: at(slug) };
  return { ...t, text: say.text(t), by: say.by(t), copy: say.copy(t, SITE + t.url), cite: say.cite(t, SITE + t.url).replace(/ Accessed .*$/, '') };
};
const list = pilot.map(p => ({ ...one(p.slug), related: (p.related || []).map(one), apart: (p.apart || []).map(one),
  news: briefs.filter(b => b.terms?.some(t => t.slug === p.slug)).map(b => ({ title: b.title, url: `/opennews/${b.slug}/` })),
  pages: Object.entries(pageTerms).filter(([, g]) => g.terms[p.slug]).slice(0, 4).map(([url, g]) => ({ url, name: g.name, section: g.section }))
    .concat(lessons.filter(l => l.marked.includes(p.slug)).slice(0, 2).map(l => ({ url: l.url, name: l.title, section: 'Onboarding' }))),
  spec: Object.values(spec).some(s => s.includes(p.slug)) }));
const bySlug = Object.fromEntries(list.map(t => [t.slug, t]));
for (const [k, s] of Object.entries(spec)) for (const x of s) if (!bySlug[x]) throw new Error(`specTerms.json  ${k} names ${x}, which isn't in openTermsPilot.json`);
for (const [u, g] of Object.entries(pageTerms)) { const n = Object.keys(g.terms); if (!n.length || n.length > 5) throw new Error(`pageTerms.json  ${u} explains ${n.length} terms; keep it between 1 and 5`); for (const x of n) if (!bySlug[x]) throw new Error(`pageTerms.json  ${u} names ${x}, which isn't in openTermsPilot.json`) }
/* what a page carries so its cards open without asking a server anything */
const small = t => ({ term: t.term, also: t.also, def: t.def, from: t.from, mark: t.mark, markName: t.markName, url: t.url, text: t.text, image: `/cards/terms-${t.slug}.jpg` });
const pack = (slugs, rules) => JSON.stringify({ terms: Object.fromEntries([...new Set(slugs)].map(s => [s, small(bySlug[s])])), ...(rules && { rules }) }).replace(/</g, '\\u003c');
/* an onboarding lesson explains its words the way the course does; "Read more" and Share go to OpenTerms. A word OpenTerms doesn't hold has
   its meaning only */
const forLesson = l => JSON.stringify({ terms: Object.fromEntries(l.words.filter(w => l.marked.includes(w.slug)).map(w => {
  const t = bySlug[w.slug]; if (!t && w.link) throw new Error(`onboarding.js  ${l.id} marks ${w.slug}; add it to openTermsPilot.json so it has a page`);
  return [w.slug, { term: w.w, def: w.d, ...(t && { url: t.url, text: t.text, image: `/cards/terms-${t.slug}.jpg` }) }];
})) }).replace(/</g, '\\u003c');
module.exports = { forLesson, bySlug, picked: Object.fromEntries(list.map(t => [t.slug, true])), pages: list.filter(t => !published.has(t.slug)), forSpecs: pack(Object.values(spec).flat(), spec), pack };
