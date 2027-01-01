/* Checks map/careers.csv, the jobs pages OpenMap links to and where each one showed open jobs. The build stops on a row the map would show wrong. */
const fs = require('node:fs');
const { STATES, table } = require('./map-community.js');

/* `names` holds the checked listings as {name, state}; `cities` is the same list the map measures distance with */
function check(rows, names, cities) {
  const bad = [], taken = new Map();
  for (const r of rows) {
    const say = m => bad.push(`map/careers.csv  ${r.company || 'a row with no company'}  ${m}`), split = s => (s || '').split(';').map(x => x.trim()).filter(Boolean);
    if (!r.company || !split(r.listings).length) say('needs a company and how its listings’ names begin');
    const mine = names.filter(p => split(r.listings).some(s => p.name.startsWith(s)));
    for (const s of split(r.listings)) {
      if (!names.some(p => p.name.startsWith(s))) say(`no checked listing’s name begins with "${s}"`);
      if (taken.has(s)) say(`"${s}" is also in the row for ${taken.get(s)}`); taken.set(s, r.company);
    }
    if (!/^https:\/\/([a-z0-9-]+\.)+[a-z]{2,24}\//i.test(r.careers)) say('needs the address of its own jobs page, starting with https://');
    if (!/^20\d\d-\d\d-\d\d$/.test(r.seen) || isNaN(Date.parse(r.seen)) || Date.parse(r.seen) > Date.now() + 864e5) say('needs the day the page was read, like 2026-12-31');
    for (const job of split(r.jobs)) {
      const state = job.slice(-2), city = job.slice(0, -3);
      if (!STATES.includes(state) || (city && job.at(-3) !== ' ')) say(`"${job}" should be a city and state, like Seattle WA, or a state alone`);
      else if (city && !cities[state][city]) say(`map/towns.json has no ${city} in ${state}; use the nearest town it has, or the state alone`);
    }
    if (split(r.jobs).length && !mine.some(p => split(r.jobs).some(j => j.slice(-2) === p.state))) say('shows jobs only in states where it has no checked listing');
  }
  return bad;
}
const names = () => [...table('map/locations.csv').filter(r => r.layer !== 'projects'), ...table('map/directory.csv').filter(r => !r.source.startsWith('Overture'))].map(r => ({ name: r.name, state: r.state || 'WA' }));
module.exports = () => check(table('map/careers.csv'), names(), JSON.parse(fs.readFileSync('map/towns.json', 'utf8')).cities);
module.exports.check = check;
