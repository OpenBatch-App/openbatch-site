/* The rows of /field/data/, read from src/js/data.js so the page can't drift from the record. Nothing is typed twice:
   a row is either an id in OB.phase1.results or the name of a line in OB.phase1.record, with where that line came from.
   The build stops if a row is missing from data.js, or if a current result there isn't listed here. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROWS = [
  ['Strength', ['strength-day-7', 'strength-day-14-b', 'strength-day-28', 'strength-day-59', 'flexural-day-14']],
  ['Shrinkage and cracking', ['shrinkage', 'cracks']],
  ['Fresh concrete', ['slump-summary', 'slump-mtc', { record: 'Concrete temperature' }, 'air']],
  ['Finishing and setting', [{ step: 'Screeding' }, { record: 'Bleeding duration', from: 'Crew, as reported by the project team' }, { step: 'Floating' }, { step: 'Edging' }, { record: 'Broom finishing', from: 'Crew, as reported by the project team' }, { record: 'Paste set (Vicat), initial / final', from: 'Laboratory, as reported by the project team', unit: 'h:mm' }, { record: 'Working characteristics', from: 'Crew, as reported by the project team' }, { record: 'Constructability index', from: 'OpenBatch' }]],
  ['Mixture and fiber', [{ record: 'Binder', from: 'Project records' }, { record: 'Chemical admixtures', from: 'Project team' }, { record: 'Reported water/cement ratio, field', from: 'Project team' }, { record: 'Fiber in the pavement', from: 'Project lead' }, { record: 'Fiber in strength cylinders and shrinkage prisms', from: 'Project lead' }, { record: 'Fiber in the ASTM C78 flexural beam', from: 'No record yet' }]],
  ['Placement', ['area', 'volume', { record: 'Production method', from: 'Project team' }]]
];
const LINKS = { 'strength-day-7': '/research/library/MTC-CC-000001-04/', 'strength-day-14-b': '/research/library/MTC-CC-000001-04/', 'strength-day-28': '/research/library/MTC-CC-000001-04/', 'strength-day-59': '/research/library/MTC-CC-000001-04/', 'flexural-day-14': '/research/library/MTC-26B168-MOR/' };

module.exports = () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8'), ctx);
  const OB = vm.runInContext('OB', ctx), P = OB.phase1, n = v => v.toLocaleString('en-US', { maximumFractionDigits: 3 });
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const result = id => {
    const r = P.results.find(r => r.id === id);
    if (!r) throw new Error(`justData.js: data.js has no result "${id}"`);
    const v = r.value === undefined ? `${n(r.value_min)}–${n(r.value_max)}` : n(r.value);
    return { measure: r.measure, value: r.unit === 'count' ? v : r.unit === '%' ? v + '%' : `${v} ${r.unit === 'in' ? 'in.' : r.unit}`, age: r.age_days ? `${r.age_days} days` : '', status: cap(r.status), source: r.source, link: LINKS[id], note: r.note };
  };
  const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const line = x => {
    if (x.step) { /* crew-reported minutes after the start of placement */
      const t = P.timeline.find(t => t[0].startsWith(x.step));
      if (!t) throw new Error(`justData.js: data.js has no finishing step "${x.step}"`);
      return [{ measure: x.step, value: (t[1] === t[2] ? clock(t[1]) : `${clock(t[1])}–${clock(t[2])}`), age: '', status: 'Reported', source: 'Crew, as reported by the project team', note: 'Hours and minutes after the start of placement' }];
    }
    const r = P.record.find(r => r[0] === x.record);
    if (!r) throw new Error(`justData.js: data.js has no record "${x.record}"`);
    return r[1].split('\n').map(v => {
      const [value, from] = v.split(' — '), open = r[2] === 'open';
      return { measure: r[0].replace(/^Reported w/, 'W'), value: value.replace('*', '') + (x.unit ? ` ${x.unit}` : ''), age: '', status: open ? 'Awaiting data' : r[2] === 'none' ? 'Not rated' : value.includes('*') ? 'Under review' : 'Reported', source: x.from || cap(from), note: r[3].match(/^.*?\.(?= [A-Z]|$)/)[0].replace(/\.$/, '') };
    });
  };
  const groups = ROWS.map(([name, rows]) => ({ name, rows: rows.flatMap(x => typeof x === 'string' ? [result(x)] : line(x)) }));
  const c = OB.carbon.range;
  groups.push({ name: 'Carbon', rows: [{ measure: 'Modeled inventory for the placed pavement', value: `${n(c.low)}–${n(c.high)} ${c.unit}`, age: '', status: 'Under review', source: 'OpenBatch model', note: OB.carbon.status.replace(/\.$/, ''), link: '/field/#carbon' }] });
  const withdrawn = P.results.filter(r => r.status === 'withdrawn'), used = ROWS.flatMap(r => r[1]);
  for (const r of P.results) if (r.status !== 'withdrawn' && !used.includes(r.id)) throw new Error(`justData.js: "${r.id}" is in data.js but not on /field/data/`);
  return { groups, withdrawn: withdrawn.map(r => result(r.id)), count: groups.reduce((t, g) => t + g.rows.length, 0) };
};
