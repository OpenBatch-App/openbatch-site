/* The twelve stops under "What is OpenBatch?" on the home page: four each for Place, Test and Publish (src/_includes/journey.html).
   Every figure, time, note and label comes from src/js/data.js, and each quoted sentence is looked up there word for word. If a
   record changes or goes, the build stops and names what to update here. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
  const OB = vm.runInContext('OB', ctx), P = OB.phase1, stop = what => { throw new Error(`journey.js: src/js/data.js no longer has ${what}`) };
  const one = (list, test, what) => { const f = list.filter(test); return f.length === 1 ? f[0] : stop(what) };
  const result = (id, status) => one(P.results, r => r.id === id && r.status === status, `the result "${id}" marked ${status}`);
  const row = name => one(P.record, r => r[0] === name, `the record "${name}"`);
  const line = (label, a, b) => one(P.timeline, t => t[0] === label && t[1] === a && t[2] === b, `"${label}" from ${a} to ${b} minutes in the crew timeline`);
  const quote = (text, ...parts) => parts.map(s => text.includes(s) && /[.!?]$/.test(s) ? s : stop(`the words "${s}"`)).join(' ');
  const tag = k => ({ kind: OB.tags[k][0], name: OB.tags[k][1] }), clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const psi = r => `${r.value.toLocaleString('en-US')} ${r.unit}${r.status === 'under review' ? '*' : ''}`;

  const screed = line('Screeding (initial ≤0:15, second ≤1:00)', 0, 60), bleed = line('Visible bleeding', 0, 90), float = line('Floating (initial, secondary)', 90, 120), edge = line('Edging / Fresno', 135, 135), broom = line('Broom finishing (about 2:30)', 150, 150);
  const place = [
    { tab: 'Screeding', big: `By ${clock(screed[2])}`, text: ['The first pass was done by 0:15 and the second by 1:00.'] },
    { tab: 'Floating', big: `${clock(float[1])} to ${clock(float[2])}`, text: [`Bleed water was visible on the surface until about ${clock(bleed[2])}.`] },
    { tab: 'Edging', big: clock(edge[1]), text: ['The crew’s timeline lists edging and the fresno pass together.'] },
    { tab: 'Brooming', big: `About ${clock(broom[1])}`, text: [quote(row('Broom finishing')[3], 'A brooming window, not a precise time.')] }
  ].map(s => ({ ...s, tag: tag('rep') }));

  const notes = { 7: 'Fiber-free cylinders, reported as MTC series 8843.', 14: 'Replaces an earlier project note of 2,100 psi.', 28: 'The laboratory report stays private until MTC approves publication.', 59: 'No laboratory report is on file yet.' };
  const tests = [['strength-day-7', 'reported'], ['strength-day-14-b', 'under review'], ['strength-day-28', 'under review'], ['strength-day-59', 'under review']].map(a => result(...a));
  const test = tests.map(r => { const rec = row(`Compressive strength, ${r.age_days} days`); if (rec[1] !== psi(r)) stop(`${psi(r)} at ${r.age_days} days in both places`); return { tab: `${r.age_days} days`, big: psi(r), text: [quote(rec[3], notes[r.age_days])], tag: tag(rec[2]), missing: r.age_days === 59 } });

  const gone = result('strength-withdrawn-4505', 'withdrawn'), typo = one(P.corrections, c => c[1] === 'Strength: 4,505 psi was a transcription error.', 'the 4,505 psi correction'), r28 = tests[2], r59 = tests[3];
  const from = r28.source.match(/^(MTC Inc\.) \((series \d+)\), (as reported by the project lead)$/) || stop('the source of the strength results');
  const publish = [
    { tab: 'Sources', big: from[1], text: [`The strength results name the laboratory and its ${from[2]}, ${from[3]}.`], tag: tag('rep') },
    { tab: 'Fell short', big: psi(r28), at: `at ${r28.age_days} days`, text: [quote(row('Compressive strength, 28 days')[3], 'This is 890 psi below the 4,000 psi study target at 28 days; strength continued to develop afterward.')], tag: tag('tp') },
    { tab: 'Missing', big: 'No report yet', text: [`The ${r59.age_days}-day result, ${psi(r59)}, is listed without one.`, quote(row('Compressive strength, 59 days')[3], 'No laboratory report is on file yet.')], tag: tag('open') },
    { tab: 'Withdrawn', big: psi(gone), gone: true, at: `at ${gone.age_days} days`, text: [`${typo[1].replace('Strength: ', '')}`, quote(typo[2], 'The earlier figure is withdrawn.')], tag: { kind: 'open', name: 'Withdrawn' } }
  ];
  /* left to right on the shelf */
  const shelf = [tests[0], tests[1], tests[2], gone, tests[3]].map(r => ({ age: `${r.age_days} days`, value: psi(r), gone: r === gone }));
  return { place, test, publish, shelf };
};
