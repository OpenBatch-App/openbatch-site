import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), { linkTerms, termProblems, markPage } = need('./term-links.js'), refs = need('../src/_data/termRefs.js'), say = need('../openterms/say.js'), { links } = need('../share-kit/share.js');
const spec = need('../src/_data/specTerms.json'), briefs = need('../src/_data/opennewsBriefs.json'), rules = fs.readFileSync(new URL('../open-specs/rules.js', import.meta.url), 'utf8');
const brief = (happened, terms, more = {}) => ({ happened, matters: '', unknown: '', watch: '', terms, ...more }), plain = h => h.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(n));

test('only the exact words are marked, once, as a link to the term', () => {
  const got = linkTerms(brief('Fly ashes and fly ash, then fly ash.', [{ slug: 'fly-ash', words: 'fly ash' }]));
  assert.equal(got.happened, 'Fly ashes and <a class="otd" href="/terms/fly-ash/" data-term="fly-ash">fly ash</a>, then fly ash.');
  assert.ok(!linkTerms(brief('A non-slag cement', [{ slug: 'slag-cement', words: 'slag' }])).happened.includes('<a'));
});
test('longer words win where two overlap, and the text is escaped', () => {
  const got = linkTerms(brief('A <b> & blended cement', [{ slug: 'portland-cement', words: 'cement' }, { slug: 'blended-cement', words: 'blended cement' }])).happened;
  assert.ok(got.includes('data-term="blended-cement">blended cement</a>') && !got.includes('portland-cement') && !got.includes('<b>'));
});
test('marking terms never changes a word of a published brief', () => { for (const a of briefs) for (const [k, html] of Object.entries(linkTerms(a))) assert.equal(plain(html), a[k], a.id) });
test('a brief can’t explain an unknown, missing or repeated term', () => {
  const says = (terms, re) => assert.match(termProblems(brief('fly ash', terms), ['fly-ash']).join('\n'), re);
  says([{ slug: 'nope', words: 'fly ash' }], /isn't in openTermsPilot/); says([{ slug: 'fly-ash', words: 'slag' }], /isn't in its text/); says([{ slug: 'fly-ash', words: 'fly ash' }, { slug: 'fly-ash', words: 'fly ash' }], /twice/); says([], /empty/);
});
test('every picked term has a definition, a page address and its sources in what is shared', () => {
  for (const t of Object.values(refs.bySlug)) { assert.ok(t.def && t.url === `/terms/${t.slug}/`, t.slug); for (const s of [t.text, t.copy, t.cite]) assert.doesNotMatch(s, /confirmed/i); for (const b of t.from) assert.ok(t.text.includes(b) && t.cite.includes(b)) }
});
test('every OpenSpecs finding that names terms exists', () => { for (const k of Object.keys(spec)) assert.ok(rules.includes(`id: '${k}'`) || (k.startsWith('f-') && rules.includes(`${k.slice(2)}: {`)), k) });
test('a shared definition carries the meaning and its own address, with marks like w/cm kept', () => {
  const t = { term: 'w/cm & “ratio”', def: 'CO₂ 50% less.', from: ['ACI'] }, url = 'https://openbatch.app/terms/#term-w-cm', to = links({ url, title: t.term, text: say.text(t), full: true });
  for (const k of ['email', 'text', 'whatsapp']) for (const w of [t.term, t.def, url]) assert.ok(decodeURIComponent(to[k]).includes(w), `${k} ${w}`);
  assert.equal(new URL(to.linkedin).searchParams.get('url'), url);
});
test('on a finished page only running text is marked, once, and the rest stays byte for byte', () => {
  const page = '<p>fly ash</p><main><h2>fly ash</h2><p><a href="/x/">fly ash</a> <button>fly ash</button><!-- <p>fly ash --><img alt="a > fly ash"> wet fly ashes</p><ul><li>one<li>Dry fly ash, then fly ash.</ul></main>', out = markPage(page, { 'fly-ash': 'fly ash' }, '/x/');
  assert.ok(out.includes('<li>Dry <a class="otd" href="/terms/fly-ash/" data-term="fly-ash">fly ash</a>, then fly ash.')); assert.equal(out.match(/data-term/g).length, 1);
  assert.equal(out.replace(/<a class="otd"[^>]*>([^<]*)<\/a>/g, '$1'), page); assert.throws(() => markPage(page, { slump: 'slump' }, '/x/'), /no longer says "slump"/);
});
test('every page in pageTerms.json was built with its terms and their definitions', () => {
  for (const [url, g] of Object.entries(need('../src/_data/pageTerms.json'))) { const h = fs.readFileSync(new URL(`../_site${url}index.html`, import.meta.url), 'utf8'), kept = JSON.parse(/id="otTerms"[^>]*>([^]*?)<\/script>/.exec(h)[1]).terms; for (const s of Object.keys(g.terms)) assert.ok(h.includes(`data-term="${s}"`) && kept[s].def, `${url} ${s}`) }
});
test('each onboarding lesson carries a card for every word it marks, in the lesson’s own wording', () => {
  for (const l of need('../src/_data/onboarding.js').lessons) {
    const h = fs.readFileSync(new URL(`../_site${l.url}index.html`, import.meta.url), 'utf8'), kept = JSON.parse(/id="otTerms"[^>]*>([^]*?)<\/script>/.exec(h)[1]).terms;
    assert.ok(l.marked.length); assert.deepEqual(Object.keys(kept).sort(), [...l.marked].sort(), l.id);
    for (const s of l.marked) { const w = l.words.find(x => x.slug === s); assert.equal(kept[s].def, w.d); assert.ok(h.includes(`href="#w-${s}" data-term="${s}"`) && h.includes(`id="w-${s}"`), `${l.id} ${s}`); assert.equal(kept[s].url || '', w.link, `${l.id} ${s}`) }
  }
});
