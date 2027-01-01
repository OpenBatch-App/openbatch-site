/* What OpenTerms has besides names. openTermsPublished.json holds the published definitions (written by "node cli.mjs snapshot").
   openTermsService.json holds the address and public key of the voting service: while they are empty, voting, sign-in and the
   review desk are not on the site at all. The two OPENTERMS_ variables are for the practice copy (openterms-engine/dev-server.mjs). */
const practice = !!process.env.OPENTERMS_PRACTICE;
const published = practice ? JSON.parse(require('fs').readFileSync(process.env.OPENTERMS_PRACTICE, 'utf8')) : require('./openTermsPublished.json');
/* definitions AI wrote that nobody has confirmed (written by "node cli.mjs ai"). They show on /terms/ with that label and get no page of their own.
   A published definition always takes the place of one of these. OPENTERMS_AI points at another file, for a preview. */
const drafts = practice ? { entries: [] } : process.env.OPENTERMS_AI ? JSON.parse(require('fs').readFileSync(process.env.OPENTERMS_AI, 'utf8')) : require('./openTermsAi.json');
const service = practice ? { url: '/practice', key: 'practice' } : require('./openTermsService.json');
const names = new Map(require('./openTerms.json').map(t => [t.id, t]));
/* the four small marks beside a term, in the order they are explained on /terms/. "ai" (shown as "First draft") covers every definition AI wrote, credited or not. */
const MARKS = [['community', 'Community', 'Written by a person'], ['discussed', 'Discussed', 'People have weighed in'], ['confirmed', 'Confirmed', 'Checked by a reviewer'], ['ai', 'First draft', '']];
/* industry lists our definitions follow, best source first. "basis" on an entry in openTermsAi.json names them; the wording is always our own. */
const LISTS = {
  aci: { name: 'ACI', title: 'ACI Concrete Terminology (ACI CT-25), reworded', url: 'https://www.concrete.org' },
  icri: { name: 'ICRI', title: 'ICRI Concrete Repair Terminology (2022), reworded', url: 'https://www.icri.org' }
};
/* "via" on an entry is the document its last list says the meaning comes from, such as ACI 562-21 */
const credit = (k, last, via) => ({ key: k, ...LISTS[k], ...(last && via ? { title: LISTS[k].title.replace(', reworded', `, citing ${via}, reworded`) } : {}) });
const markOf = (v, votes) => v.reviewed ? 'confirmed' : v.provenance !== 'ai_research' ? 'community' : votes?.total ? 'discussed' : 'ai';
const USAGE = { standardized: 'Standard term', technical_common: 'Common technical use', trade_field: 'Field use', regional: 'Regional use', product_specific: 'Product use', unverified: 'Not confirmed' };
const REL = { related: 'Related', broader: 'Wider term', narrower: 'Narrower term', often_confused_with: 'Not the same as' };
const day = d => d && new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const cut = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
const entries = published.entries.map(e => {
  const t = names.get(e.id), v = e.version, related = v.related.map(r => ({ ...r, slug: names.get(r.id)?.slug, kind: REL[r.relationship] || 'Related' }));
  return { ...e, ...v, id: e.id, versionId: v.id, term: t?.term, slug: t?.slug, discipline: t?.discipline, also: [...new Set([t?.aliases, ...v.aliases.map(a => a.label)].filter(Boolean))].join(', '),
    mark: markOf(v, e.votes), published: true, reviewedOn: day(v.reviewed?.on), publishedOn: day(v.published), researchedOn: day(v.researched),
    senses: v.senses.map(s => ({ ...s, usageName: USAGE[s.usage] || 'Not confirmed' })), related: related.filter(r => r.relationship !== 'often_confused_with'), confused: related.filter(r => r.relationship === 'often_confused_with'),
    sources: v.sources.map(s => ({ ...s, accessedOn: day(s.accessed) })), history: (e.history || []).map(h => ({ ...h, createdOn: day(h.created) })), title: `${t?.term}: Concrete Term`, description: cut(`${t?.term}: ${v.definition}`, 160) };
});
const byId = Object.fromEntries(entries.map(e => [e.id, e])), ai = drafts.entries.filter(d => !byId[d.id] && names.has(d.id));
for (const d of ai) byId[d.id] = { id: d.id, definition: d.definition, sources: d.sources || [], basis: Object.keys(LISTS).filter(k => d.basis?.includes(k)).map((k, i, all) => credit(k, i === all.length - 1, d.via)), mark: 'ai' };
for (const e of Object.values(byId)) e.markName = MARKS.find(m => m[0] === e.mark)[1];
const on = !!(service.url && service.key);
module.exports = { practice, service: on ? service : null, desk: on ? ['desk'] : [], entries, byId, refreshed: published.refreshed,
  marks: MARKS.map(([key, name, means]) => ({ key, name, means, count: Object.values(byId).filter(e => e.mark === key).length })),
  lists: Object.keys(LISTS).map(k => ({ key: k, ...LISTS[k], count: Object.values(byId).filter(e => e.basis?.some(b => b.key === k)).length })).filter(l => l.count),
  counts: { total: names.size, defined: entries.length + ai.length, generated: ai.length, awaiting: names.size - entries.length - ai.length, ai: entries.filter(e => e.provenance === 'ai_research').length } };
