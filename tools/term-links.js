/* Marks the terms a news brief names, where each one first appears in its text. The text itself never changes: only the exact words an
   editor listed get a link, once each. Nothing is matched by guesswork. */
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const PARTS = ['happened', 'matters', 'unknown', 'watch'], MOST = 5;
const spot = (text, words) => { const m = new RegExp(`(?<![\\p{L}\\p{N}-])${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}-])`, 'u').exec(text); return m ? m.index : -1 };
/* problems with a brief's "terms", for tools/opennews-lib.js */
function termProblems(a, known) {
  if (a.terms === undefined) return [];
  if (!Array.isArray(a.terms) || !a.terms.length) return ['has an empty "terms" list. Leave it out instead'];
  const bad = [], seen = new Set();
  if (a.terms.length > MOST) bad.push(`explains ${a.terms.length} terms; keep it to ${MOST}`);
  for (const t of a.terms) {
    if (!t.slug || !t.words || Object.keys(t).some(k => !['slug', 'words'].includes(k))) { bad.push('has a term without a slug and words, or with a field that isn’t allowed'); continue }
    if (seen.has(t.slug)) bad.push(`explains ${t.slug} twice`); seen.add(t.slug);
    if (!known.includes(t.slug)) bad.push(`explains ${t.slug}, which isn't in openTermsPilot.json`);
    if (!PARTS.some(k => spot(a[k] || '', t.words) >= 0)) bad.push(`explains "${t.words}", which isn't in its text`);
  }
  return bad;
}
/* { happened, matters, unknown, watch } as HTML */
function linkTerms(a) {
  const out = {}, left = [...(a.terms || [])];
  for (const k of PARTS) {
    const text = a[k] || '', hits = [];
    /* longest words first, so "blended cement" wins over "cement" */
    for (const t of [...left].sort((x, y) => y.words.length - x.words.length)) { const i = spot(text, t.words); if (i < 0 || hits.some(h => i < h.i + h.t.words.length && h.i < i + t.words.length)) continue; hits.push({ i, t }); left.splice(left.indexOf(t), 1) }
    let at = 0, html = '';
    for (const { i, t } of hits.sort((x, y) => x.i - y.i)) { html += esc(text.slice(at, i)) + `<a class="otd" href="/terms/${t.slug}/" data-term="${t.slug}">${esc(t.words)}</a>`; at = i + t.words.length }
    out[k] = html + esc(text.slice(at));
  }
  return out;
}
module.exports = { linkTerms, termProblems };
