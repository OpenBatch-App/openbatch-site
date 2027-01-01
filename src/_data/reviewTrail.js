/* The figures a visitor can follow under "How a number earns its place" on /research/#follow (src/_includes/review-trail.html).
   Nothing is written here that the records don't say: every value, source, note, date and reason is taken from src/js/data.js, and
   each quoted sentence is looked up there. If a record changes or goes, the build stops and names what to update. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
  const OB = vm.runInContext('OB', ctx), P = OB.phase1, stop = what => { throw new Error(`reviewTrail.js: src/js/data.js no longer has ${what}`) };
  const one = (list, test, what) => { const f = list.filter(test); return f.length === 1 ? f[0] : stop(what) };
  const result = id => one(P.results, r => r.id === id, `the result "${id}"`);
  const num = r => r.value.toLocaleString('en-US'), psi = r => `${num(r)} ${r.unit}`;
  const row = name => one(P.record, r => r[0] === name, `the record "${name}"`);
  const fix = start => one(P.corrections, c => c[1].startsWith(start), `the correction "${start}"`);
  /* whole sentences only, word for word */
  const quote = (text, ...parts) => parts.map(s => text.includes(s) && /[.!?]$/.test(s) ? s : stop(`the words "${s}"`)).join(' ');
  const label = k => ({ kind: OB.tags[k][0], name: OB.tags[k][1], says: OB.tags[k][2] });
  const status = (id, s) => result(id).status === s ? result(id) : stop(`"${id}" marked ${s}`);

  const day = d => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }), brief = d => new Date(d + 'T00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  /* oldest first: the first entry is the bottom of the core */
  const entries = [...OB.revisions].reverse().map(([rev, date, change, reason], i) => ({ n: i + 1, rev, date, day: day(date), brief: brief(date), change, reason }));
  const entry = (rev, start) => one(entries, e => e.rev === rev && e.change.startsWith(start), `revision ${rev}, "${start}"`).n;
  const shown = entry('1.5', 'Display: figures that need source confirmation');

  const flex = result('flexural-day-14'), check = one(OB.libView['MTC 26B168-MOR'].facts, f => f[0] === 'Check', 'the beam check'), beam = row('Fiber in the ASTM C78 flexural beam');
  const slump = row('Fresh slump'), s1 = status('slump-summary', 'under review'), s2 = status('slump-mtc', 'under review');
  const now = status('strength-day-59', 'under review'), was = status('strength-withdrawn-4505', 'withdrawn'), typo = fix('Strength: 4,505 psi');
  const co2 = status('carbon-withdrawn-77-6', 'withdrawn'), model = OB.carbon.withdrawn;
  if (flex.status !== 'reported' || row('Flexural strength (MOR)')[2] !== 'prim') stop('the beam result as a primary report');

  const figures = [
    { id: 'beam', state: 'On a primary report', measure: 'Flexural strength', values: [{ v: psi(flex), at: `at ${flex.age_days} days` }],
      from: [flex.source], label: label('prim'), check: [`${check[1]}.`], open: beam[3], on: [entry('1.2', 'Adopted EPD 607'), entry('1.3', 'Added flexural strength'), entry('1.4', 'Fiber-free baseline')], first: 0 },
    { id: 'slump', state: 'Sources disagree', measure: 'Fresh slump', values: [{ v: `${s1.value} ${s1.unit}.*` }, { v: `${s2.value} ${s2.unit}.*` }], or: true,
      from: [`${s1.value} in.: ${s1.source.toLowerCase()}`, `${s2.value} in.: ${s2.source}`], label: label(slump[2]), open: slump[3], on: [entry('1.3', 'Added flexural strength, fresh properties'), shown], first: 1 },
    { id: 'strength', state: 'Corrected', measure: 'Compressive strength', values: [{ v: psi(was), gone: 'Withdrawn' }, { v: `${psi(now)}*`, at: `at ${now.age_days} days` }],
      from: [now.source], label: label('tp'), check: [typo[1].replace(/^Strength: /, ''), quote(typo[2], 'The earlier figure is withdrawn.')], open: quote(row('Compressive strength, 59 days')[3], 'No laboratory report is on file yet.'),
      on: [entry('1.3', 'Previously circulated 56-day strength'), entry('1.4', 'Strength: transcription error'), shown, entry('1.6', 'Testing laboratory')], first: 1 },
    { id: 'carbon', state: 'Withdrawn', measure: 'Carbon reduction, earlier estimate', values: [{ v: model[0], gone: 'Withdrawn' }],
      from: [co2.source], withdrawn: quote(model[1], 'No current reduction has been established.'), check: [quote(model[1], 'The earlier model used a 30 yd³ basis.')], open: quote(model[1], 'The team is reconciling the actual quantities, fiber use and benchmark.'),
      on: [entry('1.3', 'Production volume 30'), entry('1.4', 'Carbon: the 30 yd³ calculation'), shown, entry('1.8', 'Mobile plant model corrected')], first: 1 }
  ].map(f => ({ ...f, start: f.on[f.first], marked: f.values.some(x => x.v.endsWith('*')), trail: f.on.map(n => entries[n - 1]) }));
  return { figures, entries, count: entries.length, oldest: entries[0], newest: entries[entries.length - 1] };
};
