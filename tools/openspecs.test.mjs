/* OpenSpecs: the limits, the checker's phrases and the Word file. Run by "npm run build". */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), R = need('../open-specs/rules.js'), D = need('../open-specs/draft.js'), W = need('../open-specs/docx.js');
const P = need('../open-specs/report.js'), F = need('../open-specs/pdf.js');
import fs from 'node:fs';
const ids = (t, scope) => R.review(t, scope).found.map(f => f.id), sample = n => fs.readFileSync(new URL(`./fixtures/openspecs/${n}`, import.meta.url));

test('every check has a rule, a real source and the four things a reviewer needs', () => {
  for (const r of [...R.CHECKS, ...R.MISSING]) { assert.ok(R.RULES[r.rule], r.id); assert.ok(r.src.length, r.id); for (const s of r.src) assert.ok(R.SOURCES[s], r.id); for (const k of ['title', 'why', 'first', 'next', 'draft', 'who']) assert.ok(r[k], `${r.id} ${k}`); if (r.old) assert.ok(ids(r.old).includes(r.id), r.id); }
  for (const s of Object.values(R.SOURCES)) { for (const k of ['title', 'by', 'edition', 'role', 'read']) assert.ok(s[k], s.title); assert.match(s.url, /^https:\/\//); }
  for (const l of [...Object.values(R.LENSES), ...Object.values(R.PROGRAMS)]) for (const s of l.src) assert.ok(R.SOURCES[s]);
  assert.equal(Object.keys(R.RULES).filter(k => /^OS-R-0(?:0\d|1\d|20)$/.test(k)).length, 20);
});
test('no rule tells anyone to delete a clause, or claims compliance', () => {
  for (const r of [...R.CHECKS, ...R.MISSING]) assert.doesNotMatch(`${r.why} ${r.first} ${r.next}`, /\b(?:delete it|remove (?:it|the)|is compliant|is approved)\b/i, r.id);
});
test('ordinary current wording is left alone', () => {
  for (const t of ['Cement: ASTM C150-22, ASTM C595-21 or ASTM C1157-20.', 'Hot weather: comply with ACI 305.1-14.', 'Cold weather: comply with ACI 306.1-90.', 'Comply with ACI SPEC-301-20.', 'Slump: as selected by Contractor and stated in the submittal.', 'Cure for 7 days.', 'Submit an EPD for each mixture.', 'Mixing water: ASTM C1602-22, potable or recycled.', 'Do not use admixtures containing calcium chloride.', 'Maximum GWP, stages A1 to A3: 250 kg CO2e per cubic yard.', 'Coordinate with LEED v5 requirements.', 'Strength: 4,000 psi at 56 days.'])
    assert.deepEqual(ids(t), [], t);
});
test('common variants are found', () => {
  const has = (t, id) => assert.ok(ids(t).includes(id), `${id}: ${t}`);
  has('Provide not less than 517 lbs. of cement per cubic yard.', 'min-cement'); has('Concrete shall contain not less than 600 lb of portland cement per cubic yard.', 'min-cement'); has('Fly ash is not permitted.', 'scm-cap'); has('Do not use fly ash in exposed concrete.', 'scm-cap'); has('Use up to 20% fly ash.', 'scm-cap');
  has('Discharge within 1-1/2 hours.', 'time'); has('W/C ratio: 0.45 max.', 'wcm'); has('W/C ratio: 0.45 max.', 'wc-name'); has('Perform work in accordance with ACI 318.', 'code-ref'); has('ACI 305R', 'guides'); has('Slump shall be 4" +/- 1".', 'slump'); has('Minimum 25 percent slag cement.', 'scm-min');
  has('Compressive strength: 5,000 psi.', 'no-age'); has('Admixtures are not permitted.', 'admix-ban'); has('Recycled concrete aggregate is not permitted.', 'recycled'); has('Synthetic fibers may be used in lieu of welded wire reinforcement.', 'fiber-swap'); has('Forms: do not begin form removal without approval.', 'early'); has('Geopolymer cements are not permitted.', 'binder-ban');
  has('GWP shall not exceed 300.', 'gwp-basis'); has('Reduce embodied carbon by 20 percent.', 'carbon-claim'); has('Meet LEED requirements.', 'leed-version'); has('Fly ash: ASTM C618.', 'no-edition');
});
test('values that differ are reported with both places', () => {
  const f = R.review('2.2 MIXES\nA. Footings: w/cm ratio 0.45.\nB. Slabs: w/cm ratio 0.50.').found.find(x => x.id === 'v-wcm');
  assert.deepEqual(f.hits.map(h => h.where), ['2.2 A', '2.2 B']); assert.equal(f.result, 'differ'); assert.ok(!ids('A. w/cm ratio 0.45.\nB. w/cm ratio .45.').includes('v-wcm'));
});
test('editions are listed as written, never updated', () => {
  assert.deepEqual(R.review('Comply with ACI 318-14 and ASTM C94/C94M-17a.').standards.map(s => [s.name, s.editions]), [['ACI 318', ['14']], ['ASTM C94/C94M', ['17a']]]);
});
test('a program is looked for only when it’s selected', () => {
  assert.ok(ids('Concrete.', { programs: ['envision'] }).includes('f-envision')); assert.ok(!ids('Concrete.').some(i => /^f-/.test(i))); assert.ok(!ids('Envision v3 credit CR1.1', { programs: ['envision'] }).includes('f-envision'));
});
test('Architecture 2030 is a voluntary goal the project adopts, with its baseline left open', () => {
  assert.ok(ids('Concrete.', { programs: ['arch2030'] }).includes('f-arch2030')); assert.ok(!ids('Goal: Architecture 2030 challenge.', { programs: ['arch2030'] }).includes('f-arch2030'));
  const t = all({ goal2030: true }); assert.match(t, /voluntary embodied carbon challenge/); assert.match(t, /\[baseline and its date\]/); assert.doesNotMatch(all({}), /2030/);
  assert.equal(D.draft({ ...base, goal2030: true }).todo.filter(x => /Architecture 2030 goal/.test(x.what)).length, 2);
});
test('missing items are listed only for a long enough text', () => {
  assert.equal(R.review('Concrete.').found.length, 0); assert.equal(R.review('Concrete work here. '.repeat(100)).found.length, R.MISSING.length);
});
test('Word numbering, tables and tracked changes are read', async () => {
  const w = await W.read(sample('sample.docx')), at = id => R.review(w.paras).found.find(f => f.id === id).hits[0].where, all = w.paras.map(p => p.text).join('\n');
  assert.equal(at('min-cement'), '2.2 B'); assert.equal(at('slump'), '2.2 C.1'); assert.equal(at('time'), '3.1 A'); assert.match(all, /Slabs \| 3,500 psi/); assert.doesNotMatch(all, /Old deleted/); assert.ok(w.notes.some(n => /tracked changes/.test(n)));
});
test('files that can’t be read safely are refused', async () => {
  await assert.rejects(W.read(Uint8Array.of(0xD0, 0xCF, 0x11, 0xE0)), /old or locked/); await assert.rejects(W.read(new Uint8Array(400)), /not a Word file/);
});
test('PDF lines become clauses, without running headers', () => {
  const page = (n, t) => [{ text: 'Project 12 spec', y: 780, h: 10 }, ...t.map((x, i) => ({ text: x, y: 700 - i * 12, h: 10 })), { text: `03 30 00 - ${n}`, y: 20, h: 10 }];
  const r = F.paras([page(1, ['2.2 MIXES', 'A. Minimum cementitious content: 564 lb', 'per cubic yard.']), page(2, ['B. Slump: 4 inches.', 'More words to fill the page.']), page(3, ['C. Cure for seven days and keep records.']), []]);
  assert.deepEqual(r.paras.map(p => p.text), ['2.2 MIXES', 'A. Minimum cementitious content: 564 lb per cubic yard.', 'B. Slump: 4 inches. More words to fill the page.', 'C. Cure for seven days and keep records.']);
  assert.equal(R.review(r.paras).found.find(f => f.id === 'min-cement').hits[0].where, 'page 1, 2.2 A'); assert.ok(r.notes.some(n => /Page 4 has no readable text/.test(n)));
});
test('the report and the data keep the clause, the decision, the source and the statement', async () => {
  const r = R.review('2.2 MIXES\nB. Minimum cementitious content: 564 lb per cubic yard.\nC. Slump: 4 inches maximum.'), m = { file: 'x <&>.docx', hash: 'ab', kind: 'master', code: '19', programs: ['leed5'], when: '2026-12-31T00:00:00Z', notes: ['Note.'], reviewer: '' }, d = { 'min-cement': { choice: 'change', draft: 'New words.', by: '', note: 'Because' } };
  const t = (await W.read(W.write(P.word(r, m, d)))).paras.map(p => p.text).join('\n'), j = P.data(r, m, d);
  for (const x of ['DRAFT FOR PROFESSIONAL REVIEW', 'not affiliated with', '564 lb per cubic yard', 'Draft revision, not approved: New words.', 'Reason: Because', 'Confirmed by: [responsible design professional]', 'Reviewer | Not recorded', '2PE004-26', 'x <&>.docx']) assert.ok(t.includes(x), x);
  assert.equal(j.findings[0].decision, 'change'); assert.equal(j.findings[1].decision, 'pending'); assert.equal(j.findings[1].draft_revision, null); assert.match(j.independence, /not affiliated/); assert.equal(j.document.sha256, 'ab');
  assert.doesNotMatch(P.mail(r, m, d, { name: 'A', email: 'a@example.com' }).join('\n'), /564/);
});
const K = o => ({ name: 'Footings', psi: 5000, age: 28, agg: '3/4', f: 'F0', s: 'S0', w: 'W0', c: 'C0', steel: 'rebar', ...o });
test('limits follow the exposure classes', () => {
  const l = (o, c) => { const x = D.limits(K(o), c); return [x.f, x.wcm, x.psi, x.air, x.chloride]; };
  assert.deepEqual(l({}, '25'), ['F0', 0, 2500, 0, 1]);
  assert.deepEqual(l({ f: 'F1' }, '25'), ['F1', .55, 3500, 5, 1]);
  assert.deepEqual(l({ f: 'FD', c: 'C2' }, '25'), ['F2', .4, 5000, 6, .15]);
  assert.deepEqual(l({ f: 'FD', c: 'C1' }, '19'), ['F3', .4, 5000, 6, .3]);
  assert.deepEqual(l({ f: 'FD', c: 'C2', steel: 'none' }, '19'), ['F3', .45, 4500, 6, 0]);
  assert.deepEqual(l({ f: 'F2', agg: '3/8', w: 'W2', s: 'S1', steel: 'pre' }, '25'), ['F2', .45, 4500, 7.5, .06]);
  assert.equal(D.limits(K({ f: '' }), '25').open, true);
});
const base = { code: '25', codeSure: true, kind: 'building', carbon: 'epd', classes: [K()] }, all = o => D.text(D.draft({ ...base, ...o }));
test('open choices stay in brackets and are listed', () => {
  assert.match(D.text(D.draft({ ...base, classes: [{ name: 'Slab' }] })), /\[____\]\t\[____\]\t\[F\?\]/);
  const r = D.draft({ ...base, classes: [K({ f: '', psi: '' })] }), t = D.text(r);
  assert.match(t, /\[F\?\]/); assert.ok(r.todo.some(x => /freezing exposure/.test(x.what))); assert.ok(r.todo.some(x => /set the specified strength/.test(x.what)));
  assert.ok(D.draft({ ...base, classes: [K({ psi: 3000, c: 'C2' })] }).todo.some(x => /3,000 psi is below the 5,000 psi/.test(x.what)));
});
test('F3 limits appear only for ACI 318-19 with deicing salt', () => {
  const salt = [K({ f: 'FD', c: 'C2' })];
  assert.match(all({ code: '19', classes: salt }), /exposure class F3, limit the share/); assert.doesNotMatch(all({ code: '25', classes: salt }), /F3/);
});
test('the draft passes its own checker, whatever is chosen', () => {
  for (const kind of ['building', 'paving']) for (const carbon of ['epd', 'budget', 'class']) {
    const t = all({ kind, carbon, goal2030: true, newer: true, trial: true, onsite: true, shrink: true, classes: [K({ f: 'F2', s: 'S3', w: 'W2', c: 'C2', age: 56 })] }), c = R.review(t).found.filter(f => !['age', 'early'].includes(f.id));
    assert.deepEqual(c.map(f => [f.id, f.hits]), []); assert.doesNotMatch(t, /undefined|NaN|null/);
  }
});
test('a Word file can be written and read back', async () => {
  const r = D.draft({ ...base, project: 'Pier 5 <A & B>' }), back = (await W.read(W.write(D.flat(r)))).paras.map(p => p.text).join('\n');
  assert.match(back, /SECTION 03 30 00/); assert.match(back, /Pier 5 <A & B>/); assert.match(back, /END OF SECTION/);
});

test('every line worth a second look has a picture with both states', () => {
  const L = need('../src/_data/specPictures.js');
  assert.deepEqual(Object.keys(L).sort(), R.CHECKS.filter(c => c.shown).map(c => c.id).sort());
  for (const [id, l] of Object.entries(L)) assert.ok(l.now && l.ask && l.img.every(p => fs.existsSync(new URL(`../open-specs/pictures/${p}.webp`, import.meta.url))) && /class="go"/.test(l.art) && /data-pen="M[^"]*"/.test(l.art) && !/NaN|undefined/.test(l.art), id);
});
test('the three "Open" pictures name a real source, and every part their script moves is drawn', () => {
  const O = need('../src/_data/specOpen.js'), js = fs.readFileSync(new URL('../open-specs/open.js', import.meta.url), 'utf8');
  for (const [id, art] of Object.entries(O)) { assert.ok(!/NaN|undefined/.test(art), id); for (const [, n] of art.matchAll(/href="\/([^"]+)"/g)) assert.ok(fs.existsSync(new URL('../' + n, import.meta.url)), n); }
  const drawn = Object.values(O).join(''); for (const [, k] of js.matchAll(/\$\.([a-z]+)\b/g)) assert.ok(drawn.includes(`data-k="${k}"`), k);
  assert.ok(O.sources.includes(R.SOURCES.nrmca.edition) && R.CHECKS.find(c => c.id === 'age').src.includes('nrmca'));
});
test('the sample sheet on the page shows what the review really says', async () => {
  const { default: specs } = await import('../src/_data/specs.js');
  const found = R.review('2.2 CONCRETE MIXTURES\n' + specs.sample.map(c => `${c.letter}. ${c.text.join('')}`).join('\n')).found;
  assert.deepEqual(found.map(f => [f.id, f.result]).sort(), specs.sample.map(c => [c.id, c.result]).sort());
});
