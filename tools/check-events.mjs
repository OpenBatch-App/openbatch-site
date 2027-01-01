/* OpenCalendar's daily scan of the organizations in src/_data/eventSources.json. "feed" reads a calendar feed and drafts
   listings. "page" reads one page of dates and reports lines it hasn't seen before (tools/calendar-seen.json remembers them).
   "hand" is never fetched: the site's terms say no, so a person looks. It also looks for each listed date on its organizer's
   page. robots.txt is obeyed everywhere. What changed goes into src/_data/events.json for a person to review; nothing is published.
   node tools/check-events.mjs [--dry] [--feed <id>=<file>] [--report <file>]
   --dry changes no files. --feed reads a saved feed instead of the web. Exits 0 when the check ran, whatever it found. */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
process.env.TZ = 'America/Los_Angeles'; /* set before any date is made: feed days are read in local time */
const require = createRequire(import.meta.url);
const ical = require('node-ical'), lib = require('./calendar-lib.js'), { repeats } = require('./duplicates-lib.js'), { settled } = require('./duplicates.js');
const FILE = new URL('../src/_data/events.json', import.meta.url), sources = require('../src/_data/eventSources.json');
const SEEN = new URL('./calendar-seen.json', import.meta.url), seenAll = fs.existsSync(SEEN) ? JSON.parse(fs.readFileSync(SEEN, 'utf8')) : {};
const args = process.argv.slice(2), dry = args.includes('--dry'), opt = n => args.flatMap((a, i) => a === n ? [args[i + 1]] : []);
const saved = Object.fromEntries(opt('--feed').map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
const today = lib.today(), events = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const found = { fresh: [], added: [], twice: [], moved: [], gone: [], unseen: [], unread: [] };

/* text from other people's sites: plain words only, and short */
const ENT = { amp: '&', quot: '"', apos: '\'', lt: '<', gt: '>', nbsp: ' ' };
const clean = (s, n = 160) => String(s?.val ?? s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(?:#(\d+)|([a-z]+));/gi, (m, d, w) => d ? String.fromCodePoint(Math.min(+d, 0x10ffff)) : ENT[w.toLowerCase()] ?? m).replace(/[<>`\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const key = u => { try { const x = new URL(u); return x.host.replace(/^www\./, '') + x.pathname.replace(/\/$/, '') + x.search } catch { return '' } };
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const hm = d => [d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
const AGENT = 'CalendarCheck', byHand = sources.flatMap(s => s.hosts || []), onHost = (u, h) => { const x = new URL(u).host; return x === h || x.endsWith('.' + h) };
const ask = url => fetch(url, { headers: { 'User-Agent': `Mozilla/5.0 (compatible; ${AGENT}/1.0)` }, signal: AbortSignal.timeout(15000) });
/* what a site's robots.txt lets us read. No file means yes; a file we can't fetch means no. */
const rules = new Map();
async function allowed(url) {
  const u = new URL(url);
  if (!rules.has(u.host)) rules.set(u.host, ask(u.origin + '/robots.txt').then(async r => {
    if (r.status >= 400 && r.status < 500) return [];
    if (!r.ok) throw new Error('robots.txt: HTTP ' + r.status);
    const groups = []; let g = null, open = false;
    for (const line of (await r.text()).split(/\r?\n/)) {
      const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line); if (!m) continue;
      const k = m[1].toLowerCase(), v = m[2].trim();
      if (k === 'user-agent') { if (!open) groups.push(g = { who: [], rules: [] }); g.who.push(v.toLowerCase()); open = true } else if (g) { open = false; if (v) g.rules.push([k === 'allow', v]) }
    }
    const own = groups.filter(x => x.who.some(w => w === AGENT.toLowerCase()));
    return (own.length ? own : groups.filter(x => x.who.includes('*'))).flatMap(x => x.rules);
  }));
  const path = u.pathname + u.search, hits = (await rules.get(u.host)).filter(([, p]) => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')).test(path));
  hits.sort((a, b) => b[1].length - a[1].length || b[0] - a[0]);
  return !hits.length || hits[0][0];
}
async function get(url) {
  if (byHand.some(h => onHost(url, h))) throw new Error('its terms ask us not to scan it');
  if (!await allowed(url)) throw new Error('robots.txt says no');
  const r = await ask(url);
  if (byHand.some(h => onHost(r.url, h))) throw new Error('moved to a site we don\u2019t scan');
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
const why = e => clean(e.cause?.code || e.message, 80);

/* organizers with a feed: compare every future event with ours */
for (const s of sources.filter(s => s.scan === 'feed')) {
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
    const st = city?.[2] || s.states?.[0] || '', learn = /technician|certif|training|course|class/i.test(title);
    const rec = { id: `${s.id}-${title}`.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/-$/, '') + '-' + start, title, organizer: s.name, start, end, ...time, source: s.id, kind: /webinar/i.test(title) ? 'webinar' : /technician|certif/i.test(title) ? 'certification' : learn ? 'course' : /workshop/i.test(title) ? 'workshop' : /meeting|dinner|lunch/i.test(title) ? 'meeting' : 'conference', level: s.level || 'local', states: st ? [st] : [], city: city ? `${city[1].trim()}, ${st}` : 'Place not listed', venue: '', topics: [learn ? 'training' : s.topic || 'concrete'], url: url.replace(/^http:/, 'https:'), note: 'Details are on the organizer’s page.', checked: today };
    if (lib.problems([rec]).length || events.some(e => e.id === rec.id)) { found.unread.push(`${s.name}: could not turn “${title}” into a listing. ${rec.url}`); continue }
    /* another organizer may already have this event on the calendar, under another name or link */
    const twin = repeats('calendar', rec, events).find(m => !settled('calendar', rec.id, m.b.id));
    if (twin) { found.twice.push(`${title}, ${lib.when(rec)}, ${rec.url} looks like \u201c${twin.b.title}\u201d, ${lib.when(twin.b)}, ${twin.b.url} (${twin.why}). Not added. If it is the same event, put its link in this source\u2019s \u201chold\u201d list. If not, add ${rec.id} and ${twin.b.id} to tools/duplicates-settled.json as \u201cdifferent\u201d.`); continue }
    events.push(rec); found.added.push(`${title}: ${lib.when(rec)}. ${rec.url}`);
  }
  for (const e of events) if (e.source === s.id && lib.last(e) >= today && !seen.has(key(e.url))) found.gone.push(`${e.title}, ${lib.when(e)}. ${e.url}`);
}

/* organizers without a feed: lines with a date that weren't on the page last time */
const DATE = /\b(?:jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?!\d)|\b\d{1,2}\/\d{1,2}\/20\d\d\b/i;
for (const s of sources.filter(s => s.scan === 'page')) {
  try {
    const html = saved[s.id] ? fs.readFileSync(saved[s.id], 'utf8') : await get(s.page);
    const lines = html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(?:p|div|li|ul|ol|tr|table|h[1-6]|br|section|article|dt|dd)\b[^>]*>/gi, '\n').split('\n').map(x => clean(x, 200)).filter(x => DATE.test(x));
    const marks = new Map(lines.map(x => [createHash('sha256').update(x.toLowerCase()).digest('hex').slice(0, 12), x])), before = seenAll[s.id];
    if (!marks.size) { found.unread.push(`${s.name}: no dates on ${s.page}. The page may need a browser, or it changed.`); continue }
    if (before) for (const [h, x] of marks) if (!before.includes(h)) found.fresh.push(`${s.name}: \u201c${x}\u201d ${s.page}`);
    if (!before) found.fresh.push(`${s.name}: first reading, ${marks.size} dated lines remembered. ${s.page}`);
    seenAll[s.id] = [...new Set([...marks.keys(), ...(before || [])])].slice(0, 600);
  } catch (e) { found.unread.push(`${s.name}: ${why(e)}`) }
}

/* everyone else: is our date still written on the organizer's page? */
const pages = new Map();
for (const e of events.filter(e => !e.source && lib.last(e) >= today && !byHand.some(h => onHost(e.url, h)))) {
  if (!pages.has(e.url)) pages.set(e.url, saved.none ? Promise.reject(new Error('skipped')) : get(e.url));
  let text;
  try { text = clean(await pages.get(e.url), 5e6) } catch (x) { const m = `${new URL(e.url).host}: ${why(x)}`; if (!found.unread.includes(m)) found.unread.push(m); continue }
  const d = +e.start.slice(8), [y, m] = e.start.split('-'), long = lib.fmt(e.start, { month: 'long' });
  const words = new RegExp(`\\b(?:${long}|${long.slice(0, 3)}|${long.slice(0, 4)})\\.?,?\\s*0?${d}(?!\\d)`, 'i'), numbers = new RegExp(`\\b0?${+m}/0?${d}/(?:${y}|${y.slice(2)})\\b|${e.start}`);
  if (words.test(text) || numbers.test(text)) e.checked = today; else found.unseen.push(`${e.title}, ${lib.when(e)}. ${e.url}`);
}

const part = (t, l) => l.length ? `### ${t}\n\n${l.map(x => '- ' + x.replace(/@/g, '@\u200b')).join('\n')}\n` : '';
const hand = sources.filter(s => s.scan === 'hand'), manual = events.filter(e => lib.last(e) >= today && byHand.some(h => onHost(e.url, h)));
const report = ['## OpenCalendar daily scan, ' + today + '\n',
  part('New, from organizer feeds (check the level, topic and wording)', found.added), part('Left out: looks like an event already listed', found.twice), part('New dates on organizers\u2019 pages (add the ones that are events)', found.fresh), part('Dates that moved', found.moved), part('No longer in the organizer’s feed: canceled or renamed?', found.gone),
  part('Our date wasn’t found on the organizer’s page', found.unseen), part('Couldn’t be read', found.unread),
  part('Look by hand: these sites aren\u2019t scanned', [...hand.map(s => `[${s.name}](${s.page}): ${s.why}`), ...manual.map(e => `Recheck ${e.title}, ${lib.when(e)}. ${e.url}`)]), part('Held back, with the reason', sources.flatMap(s => (s.hold || []).map(h => `${h.url}: ${h.why}`)))].filter(Boolean).join('\n');
console.log(report);
for (const f of opt('--report')) fs.writeFileSync(f, report);
const act = found.fresh.length + found.added.length + found.twice.length + found.moved.length + found.gone.length + found.unseen.length;
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `review=${act > 0}\n`);
events.sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
const bad = lib.problems(events);
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
if (!dry) fs.writeFileSync(SEEN, JSON.stringify(seenAll, null, 1) + '\n');
if (!dry) fs.writeFileSync(FILE, '[\n' + events.map(e => ' ' + JSON.stringify(e)).join(',\n') + '\n]\n');
