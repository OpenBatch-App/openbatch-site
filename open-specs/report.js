/* OpenSpecs: a finished review as a Word report (blocks for docx.js), as data (JSON) and as a short email.
   Every one of them carries the draft label, the independence statement, the sources and what the review can't tell you. */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(require('./rules.js')); else root.OBSpecReport = make(root.OBSpecRules); })(typeof self === 'object' ? self : this, R => {
  'use strict';
  const DECISIONS = { pending: 'Not decided yet', keep: 'Keep as is', ask: 'Ask the engineer or owner', change: 'Propose a change', na: 'Doesn’t apply' };
  const WHO = { owner: 'Owner', architect: 'Architect', engineer: 'Engineer' }, SCOPE = { master: 'Master specification', project: 'Project specification' }, CODE = { '': 'Not confirmed', 19: 'ACI 318-19', 25: 'ACI 318-25', other: 'Another code or edition' };
  const of = (d, id) => ({ choice: 'pending', note: '', draft: '', by: '', ...d[id] });
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const cite = k => { const s = R.SOURCES[k]; return `${s.title}. ${s.by}. ${s.edition}. ${s.role}.`; };
  const tally = (r, d) => Object.keys(DECISIONS).map(k => [k, r.found.filter(f => of(d, f.id).choice === k).length]);
  /* m: { file, hash, kind, code, place, programs, reviewer, when, notes } */
  const facts = m => [['Document', m.file || 'Pasted text'], ['Type', SCOPE[m.kind] || 'Not stated'], ['Location or owner', m.place || 'Not stated'], ['Structural code', CODE[m.code || '']], ['Sustainability programs selected', (m.programs || []).map(p => R.PROGRAMS[p].name).join(', ') || 'None selected'], ['Reviewer', m.reviewer || 'Not recorded'], ['Review date', m.when.slice(0, 10)], ['Rules version', R.VERSION], ['Fingerprint of the reviewed file (SHA-256)', m.hash || 'Not available']];
  const word = (r, m, d) => {
    const out = [{ type: 'title', text: 'Concrete specification review' }, { type: 'note', text: 'DRAFT FOR PROFESSIONAL REVIEW. Made with OpenSpecs by OpenBatch. Nothing in the original document was changed.' }, { type: 'p0', text: R.INDEPENDENT }, { type: 'p0', text: R.LIMIT }];
    out.push({ type: 'h', text: 'What was reviewed' }, { type: 'table', head: ['Item', 'As given'], wide: [1, 2], rows: facts(m) });
    const notes = [...(m.notes || []), ...r.notes]; if (r.short) notes.push('This is a short extract, so the review didn’t list what a full section would normally cover.');
    if (notes.length) out.push({ type: 'a', text: 'Read this first' }, ...notes.map(t => ({ type: 'sub', text: `• ${t}` })));
    out.push({ type: 'h', text: 'Findings and decisions' }, { type: 'p0', text: `${plural(r.found.length, 'finding', 'findings')}. ${tally(r, d).filter(([, n]) => n).map(([k, n]) => `${DECISIONS[k]}: ${n}`).join('. ')}.` });
    if (r.found.length) out.push({ type: 'table', head: ['No.', 'Finding', 'Where', 'Decision'], wide: [.4, 2.4, 1.7, 1.4], rows: r.found.map(f => [String(f.n), f.title, places(f), DECISIONS[of(d, f.id).choice]]) });
    for (const f of r.found) {
      const x = of(d, f.id); out.push({ type: 'a', text: `${f.n}. ${f.title}` }, { type: 'p0', text: `Rule ${f.rule}, ${f.topic}. ${R.RESULTS[f.result]}. For the ${WHO[f.who].toLowerCase()}.` });
      f.hits.forEach(h => out.push({ type: 'sub', text: `${h.where[0].toUpperCase()}${h.where.slice(1)}: “${h.text}”` }));
      out.push({ type: 'p0', text: `Why flagged: ${f.why}` }, { type: 'p0', text: `Check first: ${f.first}` }, { type: 'p0', text: `Next step: ${f.next}` });
      if (f.src.length) out.push({ type: 'p0', text: `Source: ${f.src.map(k => `${R.SOURCES[k].title} (${R.SOURCES[k].role.toLowerCase()})`).join('; ')}.` });
      out.push({ type: 'p0', text: `Decision: ${DECISIONS[x.choice]}.${x.note ? ` Reason: ${x.note}` : ''}` });
      if (x.choice === 'change') out.push({ type: 'p0', text: `Draft revision, not approved: ${x.draft || '[to be written]'}` }, { type: 'p0', text: `Confirmed by: ${x.by || '[responsible design professional]'}` });
    }
    const open = r.found.filter(f => ['pending', 'ask'].includes(of(d, f.id).choice));
    if (open.length) out.push({ type: 'h', text: 'Still open' }, ...Object.keys(WHO).flatMap(w => { const mine = open.filter(f => f.who === w); return mine.length ? [{ type: 'a', text: WHO[w] }, ...mine.map(f => ({ type: 'sub', text: `${f.n}. ${f.title}: ${f.first}` }))] : []; }));
    if (r.standards.length) out.push({ type: 'h', text: 'Standards named in the document' }, { type: 'p0', text: 'Editions are listed as written. Compare them with the editions the building code adopts.' }, { type: 'table', head: ['Standard', 'Edition as written', 'Where'], wide: [1.2, 1.2, 2.6], rows: r.standards.map(s => [s.name, s.editions.join(', ') || 'None given', s.where.slice(0, 6).join('; ') + (s.where.length > 6 ? ` and ${s.where.length - 6} more` : '')]) });
    out.push({ type: 'h', text: 'What this review is aligned with' }, { type: 'table', head: ['Part of the review', 'Based on', 'What it does'], wide: [1.2, 1.8, 2.2], rows: Object.values(R.LENSES).map(l => [l.name, l.from, l.does]) });
    out.push({ type: 'a', text: 'Sources behind these findings' }, ...[...new Set(r.found.flatMap(f => f.src))].map(k => ({ type: 'sub', text: `• ${cite(k)} ${R.SOURCES[k].url}` })), { type: 'p0', text: `Sources last checked ${R.READ}. Confirm the edition your project uses.` });
    return out;
  };
  const places = f => f.hits.length ? [...new Set(f.hits.map(h => h.where))].slice(0, 4).join('; ') + (new Set(f.hits.map(h => h.where)).size > 4 ? ' and more' : '') : 'Whole document';
  const data = (r, m, d) => ({ format: 'openspecs-review', format_version: 1, status: 'Draft for professional review', independence: R.INDEPENDENT, limits: R.LIMIT, rules_version: R.VERSION, sources_checked: R.READ,
    document: { name: m.file || 'Pasted text', sha256: m.hash || null, type: m.kind || null, location_or_owner: m.place || null, structural_code: m.code || null, programs: m.programs || [], notes: [...(m.notes || []), ...r.notes], words: r.words }, reviewer: m.reviewer || null, reviewed_at: m.when,
    findings: r.found.map(f => { const x = of(d, f.id); return { number: f.n, id: f.id, rule: f.rule, topic: f.topic, category: f.kind, lens: f.lens, result: f.result, title: f.title, clauses: f.hits.map(h => ({ where: h.where, paragraph: h.i + 1, text: h.text })), why_flagged: f.why, check_first: f.first, next_step: f.next, for: f.who, sources: f.src, decision: x.choice, reason: x.note || null, draft_revision: x.choice === 'change' ? x.draft || null : null, confirmed_by: x.choice === 'change' ? x.by || null : null }; }),
    standards_named: r.standards.map(s => ({ name: s.name, editions_as_written: s.editions, where: s.where })), sources: Object.fromEntries([...new Set(r.found.flatMap(f => f.src))].map(k => [k, R.SOURCES[k]])) });
  /* the message that goes with the report. No clause text, so nothing is quoted that the visitor hasn't attached */
  const mail = (r, m, d, who) => [`Name: ${who.name}`, `Firm: ${who.firm || '—'}`, `Reply to: ${who.email}`, `Document type: ${SCOPE[m.kind] || 'Not stated'}`, `Structural code: ${CODE[m.code || '']}`, '', ...(who.message ? [who.message, ''] : []), `The review has ${plural(r.found.length, 'finding', 'findings')}:`, ...r.found.map(f => `${f.n}. ${f.title}${of(d, f.id).choice === 'pending' ? '' : ` (${DECISIONS[of(d, f.id).choice].toLowerCase()})`}`)];
  return { DECISIONS, WHO, CODE, SCOPE, of, places, tally, word, data, mail, plural };
});
