/* The wording list, sources and choices on /open-specs/, from the same files the page's own tools use. */
const R = require('../../open-specs/rules.js');
const { OPTIONS } = require('../../open-specs/draft.js');
const LINES = require('./specPictures.js');
const src = k => ({ id: k, ...R.SOURCES[k] });
/* The sample sheet at the top of the page. Invented clauses; tools/openspecs.test.mjs checks that the review gives each one the result shown here. */
const SAMPLE = [
  { id: 'min-cement', lens: 'p2p', letter: 'A', ink: 'ring', text: ['Minimum cementitious content: ', '564 lb', ' per cubic yard.'], result: 'review', why: 'It fixes part of the recipe, not the result.', check: 'Code, exposure, floor finish, early strength', next: 'Ask the engineer if the limit is needed' },
  { id: 'age', lens: 'classes', letter: 'B', ink: 'line', text: ['Slabs: 4,000 psi at ', '28 days', '.'], result: 'review', why: 'Some lower-carbon mixes gain strength later.', check: 'When the slab is loaded, and the schedule', next: 'Set the test age for each class' },
  { id: 'wcm', lens: 'quality', letter: 'C', ink: 'tick', text: ['Maximum water-cementitious ratio: ', '0.45', '.'], result: 'protect', why: 'It can protect concrete from salt, frost and sulfate.', check: 'The exposure class and the adopted code', next: 'Keep it unless the engineer changes it' },
  { id: 'carbon-claim', lens: 'carbon', letter: 'D', ink: 'ask', text: ['Reduce embodied carbon by ', '20 percent', '.'], result: 'gap', why: 'It doesn’t say 20 percent of what.', check: 'The baseline, EPD type and life-cycle stages', next: 'Name the baseline to compare with' }
].map(c => ({ ...c, label: R.RESULTS[c.result] }));
/* The programs do different jobs, so the form asks about them by kind */
const GROUPS = [['Certifications', 'A third party reviews the project for credits or points.', ['leed5', 'leed4', 'envision']], ['Embodied carbon commitments', 'A firm or a project sets these for itself.', ['se2050', 'arch2030']], ['Procurement requirements', 'The law or the agency buying the work sets these.', ['buyclean']], ['Concrete ratings', 'These rate the concrete, not the building.', ['gcca']]];
module.exports = { open: require('./specOpen.js'), sample: SAMPLE, version: R.VERSION, rules: R.CHECKS.filter(r => r.shown).map(r => ({ ...r, label: R.RESULTS[r.result], pic: LINES[r.id] })), sources: Object.keys(R.SOURCES).map(src), independent: R.INDEPENDENT, limit: R.LIMIT, options: OPTIONS,
  topics: Object.entries(R.RULES).map(([id, [name]]) => ({ id, name, checks: [...R.CHECKS, ...R.MISSING].filter(c => c.rule === id).map(c => c.title) })),
  lenses: Object.entries(R.LENSES).map(([id, l]) => ({ ...l, sample: SAMPLE.find(c => c.lens === id), src: l.src.map(src) })), programs: Object.entries(R.PROGRAMS).map(([id, g]) => ({ id, ...g, src: g.src.map(src) })),
  programGroups: GROUPS.map(([name, hint, ids]) => ({ name, hint, programs: ids.map(id => ({ id, name: R.PROGRAMS[id].name })) })) };
