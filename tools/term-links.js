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
/* The same for a finished page listed in src/_data/pageTerms.json: each listed word is marked once, at its first place in a paragraph, list
   item or definition. Headings, links, buttons, tables, forms and drawings are passed over, and every other byte of the page stays as it was. */
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/, SKIP = /^(head|header|footer|nav|a|button|label|select|option|summary|form|table|h[1-6]|svg|script|style|template|noscript|dialog|figure)$/, IN = /^(p|li|dd)$/;
function markPage(html, terms, where) {
  const left = Object.entries(terms).map(([slug, words]) => ({ slug, words })), stack = []; let out = '', at = 0, main = false;
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)(?:"[^"]*"|'[^']*'|[^'">])*>/g)) {
    let text = html.slice(at, m.index);
    if (main && left.length && stack.some(t => IN.test(t)) && !stack.some(t => SKIP.test(t))) {
      const hits = [];
      for (const t of [...left].sort((x, y) => y.words.length - x.words.length)) { const i = spot(text, t.words); if (i < 0 || hits.some(h => i < h.i + h.t.words.length && h.i < i + t.words.length)) continue; hits.push({ i, t }); left.splice(left.indexOf(t), 1) }
      for (const { i, t } of hits.sort((x, y) => y.i - x.i)) text = `${text.slice(0, i)}<a class="otd" href="/terms/${t.slug}/" data-term="${t.slug}">${t.words}</a>${text.slice(i + t.words.length)}`;
    }
    out += text + m[0]; at = m.index + m[0].length;
    if (!m[3]) continue; const tag = m[3].toLowerCase();
    if (m[2]) { const i = stack.lastIndexOf(tag); if (i >= 0) stack.length = i; if (tag === 'main') main = false }
    else { if (tag === 'main') main = true; if (!VOID.test(tag) && !m[0].endsWith('/>')) { if (IN.test(tag) && stack.at(-1) === tag) stack.pop(); stack.push(tag) } }
  }
  if (left.length) throw new Error(`pageTerms.json  ${where} no longer says ${left.map(t => `"${t.words}"`).join(', ')} in a paragraph. Change the words there, or take the term out`);
  return out + html.slice(at);
}
module.exports = { linkTerms, termProblems, markPage };
