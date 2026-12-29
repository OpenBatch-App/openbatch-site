import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), { problems, view } = need('./openvote-lib.js'), sample = need('./openvote-sample.json');
const copy = (i, over = {}) => { const { sample: _, ...p } = structuredClone(sample[i]); return { ...p, ...over } };
const says = (p, re) => assert.match(problems([p]).join('\n'), re);
test('good records pass, and an empty list is fine', () => { assert.deepEqual(problems([]), []); assert.deepEqual(problems([copy(0), copy(1)]), []) });
test('made-up examples can never be published', () => assert.equal(problems(sample).filter(m => /sample/.test(m)).length, 2));
test('drafts, missing polls and voter details stop the build', () => {
  says(copy(0, { status: 'draft' }), /Drafts stay out/); says(copy(0, { poll: null }), /LinkedIn poll/); says(copy(0, { poll: 'https://example.com/feed/update/1' }), /LinkedIn poll/); says(copy(0, { voters: [] }), /isn't allowed/);
  const p = copy(1); p.options[0].names = ['A']; says(p, /who voted/);
});
test('votes appear only with published results, and must be exact', () => {
  const p = copy(0); p.options[0].votes = 3; says(p, /before its results/);
  const q = copy(1); q.options[0].votes = 31.5; says(q, /exact vote total/); q.options[0].votes = null; says(q, /exact vote total/);
});
test('LinkedIn limits hold', () => { says(copy(0, { question: 'x'.repeat(141) }), /140/); const p = copy(0); p.options.push({ label: 'Fifth' }); says(p, /two to four/); p.options[4].label = 'x'.repeat(31); says(p, /30 characters/) });
test('shares come from the counts', () => { const p = view([copy(1)]).all[0]; assert.equal(p.total, 128); assert.deepEqual(p.options.map(o => o.share), ['24.2', '37.5', '21.1', '17.2']); assert.deepEqual(p.options.map(o => o.most), [false, true, false, false]) });
test('a question past its closing time stops offering a vote', () => { const v = view([copy(0, { closes: '2027-01-04T09:00:00-08:00' })], new Date('2027-01-04T17:00:01Z')); assert.equal(v.open, null); assert.equal(v.all[0].status, 'closed') });
