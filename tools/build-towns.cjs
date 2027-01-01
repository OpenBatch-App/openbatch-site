/* Makes map/towns.json: where towns and ZIP codes are, so "Who's hiring" on OpenMap can measure distance in the visitor's own browser.
   Only needed again when the map covers another state. The two data packages aren't site dependencies, so install them somewhere else first:
     mkdir /tmp/geo && cd /tmp/geo && npm init -y && npm i --ignore-scripts all-the-cities@3.1.0 us-zips@2022.09.1
     node tools/build-towns.cjs /tmp/geo/node_modules */
const fs = require('node:fs'), path = require('node:path');
const from = path.resolve(process.argv[2] || ''), round = n => Math.round(n * 1000) / 1000;
const { STATES } = require('./map-community.js');
/* the first digits of each state's ZIP codes */
const ZIP = /^(59|8[3479]|9[0-9])/, NOT = /^(87|88[0-8]|96)/;
const cities = Object.fromEntries(STATES.map(s => [s, {}])), zips = {};
for (const c of require(path.join(from, 'all-the-cities'))) {
  if (c.country !== 'US' || !cities[c.adminCode] || !/^PPL/.test(c.featureCode) || c.featureCode === 'PPLX') continue;
  const at = cities[c.adminCode], [lon, lat] = c.loc.coordinates;
  if (!at[c.name] || at[c.name][2] < c.population) at[c.name] = [round(lat), round(lon), c.population];
}
for (const [zip, p] of Object.entries(require(path.join(from, 'us-zips/object')).default || require(path.join(from, 'us-zips/object')))) if (ZIP.test(zip) && !NOT.test(zip)) zips[zip] = [round(p.latitude), round(p.longitude)];
fs.writeFileSync(path.join(__dirname, '../map/towns.json'), JSON.stringify({ cities, zips }));
console.log(Object.entries(cities).map(([s, c]) => `${s} ${Object.keys(c).length}`).join(', '), '| ZIP codes', Object.keys(zips).length);
