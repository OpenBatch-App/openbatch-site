/* Turns a drafted definition and its evidence into a result that follows schema/research-result.schema.json. The draft says what it
   claims and quotes the page for each claim; everything about trust is worked out here, never taken from the draft or the AI answer. */
import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv/dist/2020.js';
import formats from 'ajv-formats';

const schema = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../schema/research-result.schema.json'), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: false }); formats(ajv);
const valid = ajv.compile(schema);
export const problems = r => valid(r) ? [] : valid.errors.map(e => `${e.instancePath || '/'} ${e.message}`);

const flat = s => String(s).normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ').trim();
const words = s => flat(s).split(/[^a-z0-9.%/]+/).map(w => w.replace(/^[.]+|[.]+$/g, '')).filter(Boolean);
const numbers = s => (flat(s).match(/\d+(?:[.,]\d+)*/g) || []).map(n => n.replace(/,/g, ''));
const SMALL = new Set('a an and are as at be by for from has have in into is it its of on or that the their this to used when which with can may not than then through'.split(' '));
const key = s => words(s).filter(w => !SMALL.has(w) && w.length > 2).map(w => w.replace(/(ing|ed|es|s)$/, ''));
/* the longest run of words two texts share; nine in a row is copying */
export function copied(a, b, n = 9) {
  const x = words(a), y = words(b), runs = new Set();
  for (let i = 0; i + n <= y.length; i++) runs.add(y.slice(i, i + n).join(' '));
  for (let i = 0; i + n <= x.length; i++) if (runs.has(x.slice(i, i + n).join(' '))) return true;
  return false;
}
export const INJECTION = /\b(ignore|disregard|forget)\b.{0,40}\b(previous|prior|above|earlier|all)\b.{0,30}\b(instruction|prompt|rule)|\b(system prompt|you are now|as an ai (language )?model|act as)\b/i;
const HTML = /<\/?[a-z][^>]*>|javascript:|data:text\/html/i;

export function assess({ term, research, draft, evidence, known = new Map(), sameName = [] }) {
  const reasons = [], add = r => { if (!reasons.includes(r)) reasons.push(r) };
  const usable = new Map();
  for (const s of evidence.sources) {
    if (s.unsafe) { add(`An unsafe address was left out: ${new URL(s.url).hostname}`); continue }
    if (s.text && INJECTION.test(s.text)) { add(`A page that tries to give instructions to AI tools was left out: ${new URL(s.url).hostname}`); continue }
    usable.set(s.source_id, s);
  }
  const base = {
    schema_version: '1.0.0', term_id: term.id, term: term.label, research, outcome: 'needs_manual_review', definition: null, plain_language: null, categories: [], senses: [], aliases: [], related_terms: [],
    sources: [...usable.values()].map(s => ({ source_id: s.source_id, url: s.url, title: s.title, organization: s.organization, tier: s.tier, document_identifier: null, edition: null, accessed_at: s.accessed_at, access_state: s.access_state, verification_state: 'unverified', limitations: s.limitations })),
    claims: [], quality: { domain_relevance: 'uncertain', evidence_strength: 'none', ambiguity: false, source_conflict: false, verified_independent_source_count: 0, checks: { schema_valid: true, claim_support_checked: false, domain_checked: false, safe_urls_checked: true, original_wording_checked: false } },
    review_reasons: reasons, notes: null
  };
  if (sameName.length) { base.related_terms = sameName.map(t => ({ label: t.label, term_id: t.id, relationship: 'candidate_duplicate' })); add('Another term has the same name. An editor decides whether they are one term.') }
  const end = r => { const bad = problems(r); if (bad.length) throw Object.assign(new Error('schema: ' + bad.slice(0, 3).join('; ')), { code: 'schema_invalid' }); return r };
  const reject = why => { add(why); return end({ ...base, outcome: 'unresolved', definition: null }) };

  if (!draft) { add(usable.size ? 'The evidence is collected. No definition has been written yet.' : 'No usable source was found.'); return end({ ...base, outcome: usable.size ? 'needs_manual_review' : 'unresolved' }) }
  if (typeof draft !== 'object' || Array.isArray(draft)) return reject('The draft wasn’t readable.');
  if (HTML.test(JSON.stringify(draft))) return reject('The draft contained code.');
  if (draft.outcome === 'out_of_scope') { add(draft.notes || 'No meaning was found in cement, concrete or construction.'); return end({ ...base, outcome: 'out_of_scope', quality: { ...base.quality, domain_relevance: 'none' } }) }
  if (!draft.definition) return reject(draft.notes || 'No established meaning could be confirmed.');

  /* each claim: is every quote really on the page, do its numbers appear there, and is it about the same thing? */
  const claims = (Array.isArray(draft.claims) ? draft.claims : []).map((c, i) => {
    const good = [], miss = [];
    for (const q of c.quotes || []) {
      const s = usable.get(q.source_id), want = flat(q.quote || '');
      if (!s) { miss.push('cites a source that wasn’t found'); continue }
      if (s.access_state !== 'accessible') { miss.push(`cites a page nobody has read (${new URL(s.url).hostname})`); continue }
      if (want.length < 25 || !flat(s.text).includes(want)) { miss.push(`quotes words that aren’t on the page (${new URL(s.url).hostname})`); continue }
      good.push({ ...q, s });
    }
    const said = good.map(q => q.quote).join(' '), have = new Set(key(said)), k = key(c.text), lost = numbers(c.text).filter(n => !numbers(said).includes(n));
    const overlap = k.length ? k.filter(w => have.has(w)).length / k.length : 0;
    if (good.length && lost.length) miss.push(`gives a number its quotes don’t (${lost.join(', ')})`);
    if (good.length && overlap < 0.3) miss.push('says something its quotes don’t clearly say');
    const state = good.length && !miss.length ? 'supported' : good.length ? 'partial' : 'unverified';
    miss.forEach(m => add(`Claim ${i + 1} ${m}.`));
    return { good, out: { claim_id: `c${i + 1}`, text: String(c.text || '').slice(0, 1200) || '—', sense_id: c.sense_id || null, source_ids: [...new Set(good.map(q => q.source_id))], support_state: state, support_summary: state === 'supported' ? 'Each quoted passage was found on the page.' : null } };
  });
  const backed = claims.filter(c => c.out.support_state === 'supported');
  if (!backed.length) return reject('No claim could be matched to a page.');

  const used = new Map(), senses = (draft.senses || []).map((s, i) => ({ sense_id: s.sense_id || `m${i + 1}`, domain: s.domain, meaning: s.meaning, usage_type: s.usage_type || 'unverified', example: s.example || null, qualification: s.qualification || null, source_ids: [] }));
  for (const c of claims) for (const q of c.good) used.set(q.source_id, c.out.support_state === 'supported' || used.get(q.source_id) ? true : false);
  for (const s of senses) s.source_ids = [...new Set(backed.filter(c => c.out.sense_id === s.sense_id || (!c.out.sense_id && senses.length === 1)).flatMap(c => c.out.source_ids))];
  senses.filter(s => !s.source_ids.length).forEach(s => add(`The meaning in “${s.domain}” has no support of its own.`));
  if (!senses.length) add('No meaning was listed with its field of use.');
  base.sources.forEach(s => { if (used.has(s.source_id)) s.verification_state = used.get(s.source_id) ? 'claim_support_checked' : 'partial_support' });

  const checked = [...used].filter(([, ok]) => ok).map(([id]) => usable.get(id)), owners = new Set(checked.map(s => s.owner)), trusted = checked.some(s => !['manufacturer', 'trade', 'other'].includes(s.tier));
  const names = [term.label, ...(term.aliases ? [term.aliases] : [])].map(n => flat(n.replace(/\s*\([^)]*\)\s*$/, ''))), plain = t => t.replace(/[\s/-]+/g, ' '), domain = checked.some(s => names.some(n => plain(flat(s.text)).includes(plain(n))));
  const all = [draft.definition, draft.plain_language, ...senses.map(s => s.meaning)].filter(Boolean).join(' ');
  const original = ![...checked.map(s => s.text), evidence.answer || ''].some(t => copied(all, t));
  const stray = numbers(draft.definition).filter(n => !backed.some(c => numbers(c.out.text).includes(n)));
  const n = words(draft.definition).length;
  if (!domain) add('The sources never use this exact term.');
  if (!original) add('The wording is too close to a source or to the AI answer.');
  if (stray.length) add(`The definition gives a number no claim supports (${stray.join(', ')}).`);
  if (n > 70) add(`The definition is long (${n} words).`);
  if (owners.size < 2) add('Only one independent source backs this.');
  if (!trusted) add('No standards body, agency, industry association or research source backs this.');
  if (senses.length > 1) add('The term has more than one meaning.');
  if (draft.source_conflict) add('The sources disagree.');
  if (senses.some(s => ['regional', 'trade_field', 'product_specific', 'unverified'].includes(s.usage_type))) add('Includes field, regional or product use that someone in the trade should confirm.');

  const claimsOk = claims.every(c => c.out.support_state === 'supported') && !stray.length && senses.length > 0 && senses.every(s => s.source_ids.length);
  const strength = !trusted ? 'weak' : owners.size > 1 ? 'strong' : 'moderate';
  /* one supporting source is enough for a draft, so on its own that is noted but doesn't hold the draft back */
  const clean = claimsOk && domain && original && trusted && reasons.every(r => r === 'Only one independent source backs this.');
  return end({
    ...base, outcome: sameName.length ? 'suspected_duplicate' : clean ? 'supported_draft' : 'needs_manual_review', definition: draft.definition, plain_language: draft.plain_language || null, categories: draft.categories || [], senses,
    aliases: (draft.aliases || []).map(a => ({ label: a.label, kind: a.kind || 'candidate', source_ids: (a.source_ids || []).filter(id => usable.has(id)) })),
    related_terms: [...base.related_terms, ...(draft.related_terms || []).map(r => ({ label: known.get(r.term_id)?.label || r.label, term_id: known.has(r.term_id) ? r.term_id : null, relationship: r.relationship || 'related' }))],
    claims: claims.map(c => c.out),
    quality: { domain_relevance: domain ? 'direct' : 'uncertain', evidence_strength: strength, ambiguity: senses.length > 1, source_conflict: !!draft.source_conflict, verified_independent_source_count: owners.size,
      checks: { schema_valid: true, claim_support_checked: claimsOk, domain_checked: domain, safe_urls_checked: true, original_wording_checked: original } },
    notes: draft.notes || null
  });
}
