/* OpenCalendar's weekly check. Reads the organizers' calendar feeds, looks for each listed date on its organizer's page,
   and writes what changed into src/_data/events.json for a person to review. It never publishes anything itself.
   node tools/check-events.mjs [--dry] [--feed <id>=<file>] [--report <file>]
   --dry changes no files. --feed reads a saved feed instead of the web. Exits 0 when the check ran, whatever it found. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
process.env.TZ = 'America/Los_Angeles'; /* set before any date is made: feed days are read in local time */
const require = createRequire(import.meta.url);
const ical = require('node-ical'), lib = require('./calendar-lib.js');
const FILE = new URL('../src/_data/events.json', import.meta.url), sources = require('../src/_data/eventSources.json');
const args = process.argv.slice(2), dry = args.includes('--dry'), opt = n => args.flatMap((a, i) => a === n ? [args[i + 1]] : []);
const saved = Object.fromEntries(opt('--feed').map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
const today = lib.today(), events = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const found = { added: [], moved: [], gone: [], unseen: [], unread: [] };

/* text from other people's sites: plain words only, and short */
const ENT = { amp: '&', quot: '"', apos: '\'', lt: '<', gt: '>', nbsp: ' ' };
const clean = (s, n = 160) => String(s?.val ?? s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(?:#(\d+)|([a-z]+));/gi, (m, d, w) => d ? String.fromCodePoint(Math.min(+d, 0x10ffff)) : ENT[w.toLowerCase()] ?? m).replace(/[<>`\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const key = u => { try { const x = new URL(u); return x.host.replace(/^www\./, '') + x.pathname.replace(/\/$/, '') + x.search } catch { return '' } };
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const hm = d => [d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OpenCalendarCheck/1.0)' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
const why = e => clean(e.cause?.code || e.message, 80);

/* organizers with a feed: compare every future event with ours */
for (const s of sources.filter(s => s.feed)) {
  let list;
  try {
    const text = saved[s.id] ? fs.readFileSync(saved[s.id], 'utf8') : await get(s.feed);
    if (!/BEGIN:VCALENDAR/.test(text)) throw new Error('not a calendar feed');
    list = Object.values(ical.sync.parseICS(text)).filter(x => x.type === 'VEVENT' && x.start);
  } catch (e) { found.unread.push(`${s.name}, calendar feed: ${why(e)}`); continue }
  const held = new Set((s.hold || []).map(h => key(h.url))), seen = new Set();
  for (const x of list) {
    const allDay = x.datetype === 'date', start = iso(x.start), endAt = x.end ? new Date(+x.end - (allDay ? 432e5 : 0)) : x.start, end = iso(endAt) < start ? start : iso(endAt);
    const url = String(x.url?.val ?? x.url ?? '').trim(), k = key(url);
    if (!k || end < today) continue;
    seen.add(k);
    if (held.has(k)) continue;
    /* a timed event over several days is listed by its days alone */
    const time = allDay || start !== end ? {} : { from: hm(x.start), ...(hm(endAt) !== hm(x.start) ? { to: hm(endAt) } : {}) };
    const mine = events.find(e => key(e.url) === k);
    if (mine) {
      if (mine.start !== start || lib.last(mine) !== end) { found.moved.push(`${mine.title}: ${lib.when(mine)} is now ${lib.when({ start, end })}. ${mine.url}`); Object.assign(mine, { start, end }); delete mine.from; delete mine.to; Object.assign(mine, time) }
      mine.checked = today; continue;
    }
    const title = clean(x.summary), place = clean(x.location, 120), city = place.match(/([A-Z][A-Za-z. ]+), (?:([A-Z]{2})\b|United States)/);
    const st = city?.[2] || s.states?.[0] || '';
    const rec = { id: `${s.id}-${title}`.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/-$/, '') + '-' + start, title, organizer: s.name, start, end, ...time, source: s.id, level: city ? 'local' : 'state', states: st ? [st] : [], city: city ? `${city[1].trim()}, ${st}` : 'Place not listed', venue: '', topics: [/technician|certif|training|course/i.test(title) ? 'training' : 'concrete'], url: url.replace(/^http:/, 'https:'), note: 'Details are on the organizer’s page.', checked: today };
    if (lib.problems([rec]).length || events.some(e => e.id === rec.id)) { found.unread.push(`${s.name}: could not turn “${title}” into a listing. ${rec.url}`); continue }
    events.push(rec); found.added.push(`${title}: ${lib.when(rec)}. ${rec.url}`);
  }
  for (const e of events) if (e.source === s.id && lib.last(e) >= today && !seen.has(key(e.url))) found.gone.push(`${e.title}, ${lib.when(e)}. ${e.url}`);
}

/* everyone else: is our date still written on the organizer's page? */
const pages = new Map();
for (const e of events.filter(e => !e.source && lib.last(e) >= today)) {
  if (!pages.has(e.url)) pages.set(e.url, saved.none ? Promise.reject(new Error('skipped')) : get(e.url));
  let text;
  try { text = clean(await pages.get(e.url), 5e6) } catch (x) { const m = `${new URL(e.url).host}: ${why(x)}`; if (!found.unread.includes(m)) found.unread.push(m); continue }
  const d = +e.start.slice(8), [y, m] = e.start.split('-'), long = lib.fmt(e.start, { month: 'long' });
  const words = new RegExp(`\\b(?:${long}|${long.slice(0, 3)}|${long.slice(0, 4)})\\.?,?\\s*0?${d}(?!\\d)`, 'i'), numbers = new RegExp(`\\b0?${+m}/0?${d}/(?:${y}|${y.slice(2)})\\b|${e.start}`);
  if (words.test(text) || numbers.test(text)) e.checked = today; else found.unseen.push(`${e.title}, ${lib.when(e)}. ${e.url}`);
}

const part = (t, l) => l.length ? `### ${t}\n\n${l.map(x => '- ' + x.replace(/@/g, '@\u200b')).join('\n')}\n` : '';
const hand = sources.filter(s => !s.feed);
const report = ['## OpenCalendar weekly check, ' + today + '\n',
  part('New, from organizer feeds (check the level, topic and wording)', found.added), part('Dates that moved', found.moved), part('No longer in the organizer’s feed: canceled or renamed?', found.gone),
  part('Our date wasn’t found on the organizer’s page', found.unseen), part('Couldn’t be read', found.unread),
  part('No feed: look here for new events by hand', hand.map(s => `[${s.name}](${s.page})`)), part('Held back until the organizer’s dates agree', sources.flatMap(s => (s.hold || []).map(h => `${h.url}: ${h.why}`)))].filter(Boolean).join('\n');
console.log(report);
for (const f of opt('--report')) fs.writeFileSync(f, report);
const act = found.added.length + found.moved.length + found.gone.length + found.unseen.length;
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `review=${act > 0}\n`);
events.sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
const bad = lib.problems(events);
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
if (!dry) fs.writeFileSync(FILE, '[\n' + events.map(e => ' ' + JSON.stringify(e)).join(',\n') + '\n]\n');
