/* Finds the same thing listed twice on OpenCalendar, OpenMap and OpenNews. tools/duplicates.js runs it on everything in this
   repository, tools/check-events.mjs on each event a feed brings in, and the private OpenNews finder on each story it finds.
   Spelling is compared with fuzzball 2.2.6 (MIT, https://github.com/nol13/fuzzball.js), which scores two texts from 0 to 100.
   Spelling alone isn't enough: two architects on one street score 90, and one class runs in two cities. So each list also
   compares what makes its records different: place and dates, address and phone, or sources and names.
   Every match is { a, b, why, sure }. sure: false is a note for a person and never stops the build. */
const fuzz = require('fuzzball'), { SHORT } = require('./calendar-lib.js');
const sort = (a, b) => fuzz.token_sort_ratio(a, b, { full_process: false }), set = (a, b) => fuzz.token_set_ratio(a, b, { full_process: false });

/* plain lowercase words. Initials become one word, so "D.T.I.", "D T I" and "DTI" are the same */
const fold = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['\u2019]s?\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\b[a-z](?: [a-z]\b)+/g, m => m.replace(/ /g, ''));
const without = (s, drop) => s.split(' ').filter(w => w && !drop.has(w)).join(' ');
const bag = s => new Set(s.split(' ').filter(Boolean));
/* numbers that tell two things apart: Local 29 and Local 516, Part 1 and Part 2. Years don't */
const numbers = s => (s.match(/\b\d+\b/g) || []).filter(n => !/^(19|20)\d\d$/.test(n)).sort().join();
const clash = (a, b) => { const x = numbers(a), y = numbers(b); return !!x && !!y && x !== y };
const link = u => { try { const x = new URL(u); return x.host.replace(/^www\./, '') + x.pathname.replace(/\/$/, '') + [...x.searchParams].filter(([k]) => !/^(utm_|fbclid|gclid|mc_)/.test(k)).map(p => p.join('=')).sort().join('&') } catch { return '' } };
function pairs(list, compare, group = () => '') {
  const groups = new Map(), out = [];
  for (const r of list) { const g = group(r); groups.has(g) ? groups.get(g).push(r) : groups.set(g, [r]) }
  for (const g of groups.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const m = compare(g[i], g[j]); if (m) out.push({ a: g[i], b: g[j], ...m }) }
  return out;
}

/* ---- OpenCalendar: the same days, the same place and nearly the same title */
const YEAR = /\b20\d\d\b/g, FULL = Object.entries(SHORT).filter(([, s]) => /^[A-Za-z]{2,6}$/.test(s)).map(([n, s]) => [fold(n), fold(s)]);
const title = e => { let t = ` ${fold(e.title).replace(YEAR, ' ')} `; for (const [name, short] of FULL) t = t.replace(` ${name} `, ` ${short} `); return without(t.trim(), new Set(['the', 'a', 'an', 'of', 'at', 'in', 'and', 'for', 'annual'])) };
const town = e => without(fold(e.city).replace(/\b(place )?not listed\b|\bonline\b/g, ''), new Set(['area', 'region', 'greater', 'downtown', 'near', ...(e.states || []).map(s => s.toLowerCase())]));
function event(a, b) {
  const gap = Math.abs(Date.parse(a.start) - Date.parse(b.start)) / 864e5, overlap = a.start <= (b.end || b.start) && b.start <= (a.end || a.start);
  if (!overlap && gap > 3) return;
  const x = title(a), y = title(b), p = town(a), q = town(b), here = !p || !q || set(p, q) >= 90;
  if (!here || clash(x, y)) return;
  const like = sort(x, y), close = set(x, y), days = overlap ? 'the same days' : `dates ${gap} days apart`;
  /* a class on two days in one week is two events when one organizer lists both */
  if (!overlap && a.organizer === b.organizer && link(a.url) === link(b.url)) return;
  if (like >= 88 || (close >= 90 && Math.min(bag(x).size, bag(y).size) >= 2)) return { sure: true, why: `nearly the same title, ${days}, the same place` };
  const venue = fold(a.venue), same = venue && a.start === b.start && a.from && a.from === b.from && sort(venue, fold(b.venue)) >= 90;
  if (same) return { sure: true, why: 'the same venue, day and starting time' };
}
const events = list => pairs(list, event);

/* ---- OpenMap: nearly the same name once the trade words are gone, at the same address or with nothing to tell them apart */
const LEGAL = 'inc incorporated llc ltd limited co company corp corporation pllc pc ps lp llp pa aia se pe the a an of and in at dba'.split(' ');
const TRADE = new Set([...LEGAL, ...'concrete cement ready mix readymix premix architecture architects architect architectural construction constructors masonry engineering engineers engineer asphalt paving rentals rental design designs public works materials material associates assoc gravel sand products product supply rock department dept machinery solutions structural consulting consultants consultant group pumping services service terminal cutting custom ready studio studios plant precast contractors contractor contracting builders building testing geotechnical civil planning office branch association industries equipment drilling coatings restoration maintenance systems quality quarry pit plants inspection laboratory labs lab northwest nw usa us interiors interior landscape urban general commercial lifting lifted repair partnership residential american america western west central north south coast'.split(' ')]);
const STATE = { WA: 'washington', OR: 'oregon', ID: 'idaho', MT: 'montana', UT: 'utah', NV: 'nevada', CA: 'california', AK: 'alaska' };
const km = (a, b) => { if (!a.lat || !b.lat) return Infinity; const r = Math.PI / 180; return 6371 * Math.hypot((b.lon - a.lon) * r * Math.cos((+a.lat + +b.lat) / 2 * r), (b.lat - a.lat) * r) };
const WAY = new Set('n s e w ne nw se sw north south east west street st avenue ave road rd boulevard blvd drive dr lane ln way highway hwy us u state route sr court ct place pl parkway pkwy circle cir loop'.split(' '));
function prepare(r) {
  if (r._) return r._;
  const full = without(fold(r.name), new Set([...LEGAL, (r.state || '').toLowerCase()])), places = new Set([...fold(r.city).split(' '), STATE[r.state]]);
  const [, number = '', rest = ''] = /^(\d+)[a-z]?\b\s*(.*)$/.exec(String(r.address || '').toLowerCase().replace(/(\s|,)+(ste|suite|unit|apt|fl|floor|bldg|#).*$/, '').trim()) || [];
  const street = without(fold(rest.replace(/\bu\.?\s?s\.?\b/g, 'us')), WAY);
  const value = { full, core: without(full, new Set([...TRADE, ...places])), number, street, city: fold(r.city), phone: String(r.phone || '').replace(/\D/g, '').slice(-10), host: link(r.website).split('/')[0] };
  Object.defineProperty(r, '_', { value });
  return value;
}
function sameName(p, q) {
  if (clash(p.full, q.full)) return false;
  if (!p.core || !q.core) return sort(p.full, q.full) >= 92;
  if (p.core.replace(/ /g, '') === q.core.replace(/ /g, '') || sort(p.core, q.core) >= 90) return true;
  const [s, l] = [bag(p.core), bag(q.core)].sort((x, y) => x.size - y.size);
  return [...s].join('').length >= 4 && [...s].every(w => l.has(w)) && 'part'; /* "Seco" and "JLA (Seco)" */
}
function place(a, b) {
  const p = prepare(a), q = prepare(b), far = km(a, b), city = p.city && p.city === q.city;
  if (!city && !(far <= 1)) return;
  const number = !!p.number && p.number === q.number, street = number && (!p.street || !q.street ? p.street === q.street : set(p.street, q.street) >= 85);
  if (a.layer === 'projects' || b.layer === 'projects') { /* a project is only ever a second copy of another project */
    if (a.layer !== b.layer) return;
    if (!clash(p.full, q.full) && (sort(p.full, q.full) >= 85 || set(p.full, q.full) >= 95)) return { sure: true, why: 'nearly the same project name in the same place' };
    if (link(a.source_url) && link(a.source_url) === link(b.source_url) && far <= .5) return { sure: true, why: 'the same source and nearly the same spot' };
    return;
  }
  const phone = !!p.phone && p.phone === q.phone, name = sameName(p, q);
  if (!name) return street && p.host && p.host === q.host ? { sure: true, why: 'the same address and website under two names' } : street && phone ? { sure: true, why: 'the same address and phone under two names' } : undefined;
  if (street) return { sure: true, why: 'nearly the same name at the same address' };
  if (number && city) return { sure: true, why: 'nearly the same name and street number in one town' };
  if (!p.number || !q.number) { /* less to go on, so the name has to start the same and the trade has to match */
    if (!city || (name === 'part' && p.core.split(' ')[0] !== q.core.split(' ')[0])) return;
    return { sure: a.type === b.type || !!(a.layer || b.layer), why: 'nearly the same name in one town, and one has no street address' };
  }
  if (far <= .1) return { sure: true, why: 'nearly the same name on nearly the same spot' };
  return city && { sure: false, why: `the same company at two addresses in one town: ${a.address} and ${b.address}` };
}
const places = rows => pairs(rows, place, r => r.state || 'WA');

/* ---- OpenNews: the same source, or the same names and figures within a few weeks */
const COMMON = new Set([...TRADE, ...'to for on with its from by as is are was has have that this be it new now into than less more more plans plan gets get says say will can low lower carbon makes made make opens first project million us american patent patents'.split(' ')]);
const when = s => s.date ? Date.parse(s.date.length === 7 ? s.date + '-15' : s.date) : NaN;
const sources = s => (s.sources ? s.sources.map(x => x.url) : [s.url]).map(link).filter(Boolean);
function story(a, b) {
  const shared = sources(a).find(u => sources(b).includes(u));
  if (shared) return { sure: true, why: `the same source: ${shared}` };
  if (Math.abs(when(a) - when(b)) / 864e5 > 60) return; /* an undated story is compared with every other */
  const x = without(fold(a.title), COMMON), y = without(fold(b.title), COMMON), both = [...bag(x)].filter(w => bag(y).has(w)).length;
  const like = set(x, y), text = s => without(fold(`${s.title} ${s.summary || s.note || ''}`), COMMON), all = set(text(a), text(b));
  if (sort(fold(a.title), fold(b.title)) >= 88 || (both >= 2 && like >= 75) || (both >= 2 && set(fold(a.title), fold(b.title)) >= 70) || (both >= 2 && all >= 75)) return { sure: true, why: 'nearly the same story, close in time' };
}
const stories = list => pairs(list, story);

const COMPARE = { calendar: event, map: place, news: story };
/* the listed records one new record repeats */
const repeats = (kind, record, list) => list.flatMap(b => { const m = COMPARE[kind](record, b); return m?.sure ? [{ a: record, b, ...m }] : [] });
module.exports = { events, places, stories, repeats, link };
