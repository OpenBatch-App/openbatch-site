/* Checks map/community.csv, the reviewed contributions to OpenMap. The build stops on a row that map.js would skip or show wrong.
   This file is public: it holds what the map shows, never who sent it. */
const fs = require('node:fs');
const COLUMNS = ['action', 'id', 'category', 'type', 'name', 'address', 'city', 'state', 'zip', 'lat', 'lon', 'pin', 'website', 'phone', 'about', 'date', 'mix', 'results', 'source', 'checked'];
const CATEGORIES = ['Projects', 'Materials', 'Producers', 'Distributors and equipment', 'Builders', 'Designers', 'Testing', 'Sustainability', 'Owners and agencies', 'Knowledge and labor'];
const STATES = ['WA', 'OR', 'ID', 'MT', 'UT', 'NV', 'CA', 'AK'];

function parse(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell);
  return rows.filter(r => r.length > 1 || r[0]);
}

function check(text, known) {
  const [head, ...rows] = parse(text.replace(/^\uFEFF/, '')), bad = [], seen = new Set(known);
  if (head?.join() !== COLUMNS.join()) return ['map/community.csv  its first line must be: ' + COLUMNS.join()];
  rows.forEach((cells, i) => {
    const r = Object.fromEntries(COLUMNS.map((c, n) => [c, cells[n] || ''])), say = m => bad.push(`map/community.csv  row ${i + 2} (${r.name || r.id || 'no name'})  ${m}`);
    const given = c => r[c] && r[c] !== '-';
    if (cells.length !== COLUMNS.length) return say(`has ${cells.length} cells and needs ${COLUMNS.length}; put quotes around text that holds a comma`);
    if (!['add', 'change', 'confirm', 'remove'].includes(r.action)) say('action must be add, change, confirm or remove');
    if (!/^[a-z0-9-]+$/.test(r.id)) say('needs an id of small letters, numbers and hyphens');
    if (r.action === 'add') {
      if (seen.has(r.id)) say(`the id ${r.id} is taken; add the street or a number to it`);
      for (const c of ['category', 'type', 'name', 'city', 'state', 'lat', 'lon', 'pin']) if (!given(c)) say(`needs a ${c}`);
      seen.add(r.id);
    } else if (!seen.has(r.id)) say(`no listing has the id ${r.id} any more; look it up by name`);
    if (r.action === 'remove') seen.delete(r.id);
    if (r.category && !CATEGORIES.includes(r.category)) say(`"${r.category}" is not one of the map's categories`);
    if (['name', 'city', 'state', 'type', 'lat', 'lon', 'pin', 'category', 'checked'].some(c => r[c] === '-')) say('name, type, city, state and the pin can be replaced but not emptied');
    if (given('state') && !STATES.includes(r.state)) say(`the map doesn't cover "${r.state}" yet`);
    if (given('zip') && !/^\d{5}$/.test(r.zip)) say('a ZIP code has five digits');
    if (!r.lat !== !r.lon) say('needs both lat and lon');
    if (given('lat') && !(+r.lat >= 28 && +r.lat <= 72 && +r.lon >= -172 && +r.lon <= -100)) say('the pin is outside the map');
    if (given('pin') && !['exact', 'approximate'].includes(r.pin)) say('pin must be exact or approximate');
    if (given('website') && !/^https?:\/\/([a-z0-9-]+\.)+[a-z]{2,24}(\/|$)/i.test(r.website)) say('website must start with https:// and hold a real address');
    if (!/^20\d\d-\d\d-\d\d$/.test(r.checked) || isNaN(Date.parse(r.checked)) || Date.parse(r.checked) > Date.now() + 864e5) say('the last column needs the day someone at OpenBatch checked it, like 2026-12-30');
    for (const c of COLUMNS) {
      if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(r[c])) say(`${c} holds an email address; this file is public`);
      if (/^[=@]/.test(r[c])) say(`${c} starts with ${r[c][0]}, which a spreadsheet would run`);
    }
  });
  return bad;
}

const table = file => { const [head, ...rows] = parse(fs.readFileSync(file, 'utf8')); return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || '']))); };

/* The hand-checked projects in map/locations.csv. Each needs a place on the map, a source someone can open and the day it was read. */
function checkProjects(rows) {
  const bad = [], seen = new Set();
  for (const r of rows) {
    const say = m => bad.push(`map/locations.csv  ${r.name || r.id || 'a row with no name'}  ${m}`);
    if (!/^[a-z0-9-]+$/.test(r.id)) say('needs an id of small letters, numbers and hyphens');
    if (seen.has(r.id)) say(`repeats the id ${r.id}`); seen.add(r.id);
    if (!STATES.includes(r.state)) say(`needs a state the map covers, not "${r.state}"`);
    if (!(+r.lat >= 28 && +r.lat <= 72 && +r.lon >= -172 && +r.lon <= -100)) say('has a pin outside the map');
    if (!['exact', 'approximate'].includes(r.pin)) say('pin must be exact or approximate');
    if (r.layer !== 'projects') continue;
    for (const c of ['type', 'name', 'city', 'mix', 'evidence', 'source_name']) if (!r[c]) say(`needs a ${c}`);
    if (!/^https:\/\//.test(r.source_url)) say('needs a source with an https address');
    if (!/^20\d\d-\d\d-\d\d$/.test(r.checked)) say('needs the day it was checked');
  }
  return bad;
}
/* every project on the map, { id: name }, for OpenNews to link to */
const projects = () => Object.fromEntries([...table('map/locations.csv').filter(r => r.layer === 'projects'), ...table('map/community.csv').filter(r => r.action === 'add' && r.category === 'Projects')].map(r => [r.id, r.name]));

/* every listing on the map, projects and organizations, { id: name } */
const listings = () => ({ ...Object.fromEntries([...table('map/directory.csv'), ...table('map/community.csv').filter(r => r.action === 'add')].map(r => [r.id, r.name])), ...projects() });

const ids = file => parse(fs.readFileSync(file, 'utf8')).slice(1).map(r => r[0]);
module.exports = () => [...checkProjects(table('map/locations.csv')), ...check(fs.readFileSync('map/community.csv', 'utf8'), ['locations', 'directory', 'reference'].flatMap(f => ids(`map/${f}.csv`)))];
Object.assign(module.exports, { parse, check, checkProjects, projects, listings, STATES, table });
