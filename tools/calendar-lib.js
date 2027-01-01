/* OpenCalendar: what the page, the calendar feeds and the weekly check share. Records are in src/_data/events.json. */
const LEVELS = { national: 'National', regional: 'Regional', state: 'State', local: 'Local' };
const TOPICS = { concrete: 'Concrete', materials: 'Materials and admixtures', sustainability: 'Sustainability', training: 'Certification and training', structural: 'Structural engineering', building: 'Building design and construction' };
const PLACES = { WA: 'Washington', OR: 'Oregon', ID: 'Idaho', BC: 'British Columbia', CA: 'California' };
const NORTHWEST = ['WA', 'OR', 'ID', 'BC'];
const KINDS = { conference: 'Conference', show: 'Trade show', meeting: 'Chapter meeting', tour: 'Tour', workshop: 'Workshop', course: 'Course', certification: 'Certification', webinar: 'Webinar', social: 'Social' };
const ZONE = 'America/Los_Angeles'; /* times are local to the place. Outside Pacific time, a record names its own zone. */
const ZONES = { 'America/Los_Angeles': '', 'America/Denver': 'Mountain time', 'America/Chicago': 'Central time', 'America/New_York': 'Eastern time', 'America/Toronto': 'Eastern time' };
const FIELDS = ['id', 'title', 'organizer', 'start', 'end', 'from', 'to', 'zone', 'online', 'source', 'kind', 'level', 'states', 'city', 'venue', 'topics', 'url', 'note', 'checked'];

/* the feeds people can subscribe to. Keep each id for good: it is in the address their calendar app checks. */
const FEEDS = [
  { id: 'all', name: 'Every event', keep: () => true },
  { id: 'national', name: 'National events', keep: e => e.level === 'national' },
  { id: 'northwest', name: 'Pacific Northwest events', keep: e => e.states.some(s => NORTHWEST.includes(s)) },
  { id: 'washington', name: 'Washington events', keep: e => e.states.includes('WA') },
  { id: 'oregon', name: 'Oregon events', keep: e => e.states.includes('OR') },
  { id: 'sustainability', name: 'Sustainability events', keep: e => e.topics.includes('sustainability') },
  { id: 'training', name: 'Certification and training', keep: e => e.topics.includes('training') }
];

/* the organizations people can pick on /calendar/. SHORT adds the initials people know them by, and JOINT splits an organizer
   line that names more than one. An id is in links people share, so keep the initials once they are set. */
const SHORT = {
  'American Coal Ash Association': 'ACAA', 'American Concrete Institute': 'ACI', 'American Concrete Pavement Association': 'ACPA', 'American Shotcrete Association': 'ASA', 'Concrete Sawing and Drilling Association': 'CSDA',
  'Deep Foundations Institute': 'DFI', 'International Concrete Repair Institute': 'ICRI', 'International Living Future Institute': 'ILFI', 'National Concrete Pavement Technology Center': 'CP Tech Center', 'National Precast Concrete Association': 'NPCA',
  'National Ready Mixed Concrete Association': 'NRMCA', 'Oregon Concrete & Aggregate Producers Association': 'OCAPA', 'Post-Tensioning Institute': 'PTI', 'Precast/Prestressed Concrete Institute': 'PCI', 'Slag Cement Association': 'SCA',
  'Structural Engineers Association of Washington': 'SEAW', 'Washington Aggregates & Concrete Association': 'WACA', 'Informa': 'World of Concrete, Greenbuild',
  'Building Industry Association of Washington': 'BIAW', 'Home Building Association of Greater Portland': 'HBA', 'Master Builders Association of King and Snohomish Counties': 'MBAKS', 'Portland Building Enclosure Council': 'Portland BEC',
  'Seattle Building Enclosure Council': 'SeaBEC', 'Specification Consultants in Independent Practice': 'SCIP', 'Spokane Home Builders Association': 'SHBA', 'Structural Engineers Association of California': 'SEAOC',
  'Structural Engineers Association of Northern California': 'SEAONC', 'Urban Land Institute': 'ULI',
  'Concrete Masonry & Hardscapes Association': 'CMHA', 'Concrete Paving Association of Minnesota': 'CPAM', 'Design-Build Institute of America': 'DBIA', 'National Association of Home Builders': 'NAHB',
  'National Concrete Bridge Council': 'NCBC', 'Transportation Research Board': 'TRB'
};
const JOINT = { 'IEEE-IAS and American Cement Association': ['IEEE-IAS', 'American Cement Association'], 'SEAOC Central California and ACI Northern California': ['Structural Engineers Association of California', 'ACI Northern California Chapter'] };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const org = name => ({ id: slug(name === 'Informa' ? name : SHORT[name] || name), name: SHORT[name] ? `${name} (${SHORT[name]})` : name });
const orgs = e => (JOINT[e.organizer] || [e.organizer]).map(org);
/* every organization with an event in the list, and each one we follow that has none yet, with its page */
function orgList(events, sources) {
  const all = new Map();
  for (const e of events) for (const o of orgs(e)) all.set(o.id, { ...o, count: (all.get(o.id)?.count || 0) + 1 });
  for (const s of sources) { const o = org(s.organizer || s.name); all.set(o.id, { count: 0, ...o, ...all.get(o.id), page: s.page }) }
  return [...all.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const last = e => e.end || e.start;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date());
const day = d => new Date(d + 'T00:00:00Z');
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(day(d)) && day(d).toISOString().slice(0, 10) === d;
const isTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const fmt = (d, o) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(day(d));
const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}` };

/* a local date and time as the moment it happens */
function moment(d, t, zone = ZONE) {
  const guess = new Date(`${d}T${t}:00Z`);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(guess).map(x => [x.type, x.value]));
  return new Date(2 * guess - Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`));
}

/* the words a visitor reads for the date */
function when(e) {
  const a = e.start, b = last(e), long = { weekday: 'short', month: 'short', day: 'numeric' };
  let s = !e.end ? `Starts ${fmt(a, long)}` : a === b ? fmt(a, long) : `${fmt(a, long)} to ${fmt(b, long)}`;
  s += ', ' + b.slice(0, 4);
  if (e.from) s += e.to ? `, ${clock(e.from)} to ${clock(e.to)}` : `, from ${clock(e.from)}`;
  if (e.from && ZONES[e.zone]) s += ' ' + ZONES[e.zone];
  return s;
}
/* the large date beside each event: 21–24, or Jan 31–Feb 3 */
function days(e) {
  const a = e.start, b = last(e), n = d => String(+d.slice(8));
  return a === b ? n(a) + (e.end ? '' : '+') : a.slice(0, 7) === b.slice(0, 7) ? `${n(a)}–${n(b)}` : `${n(a)}–${fmt(b, { month: 'short', day: 'numeric' })}`;
}

/* everything wrong with the records, as sentences */
function problems(events) {
  const bad = [], seen = new Set();
  for (const e of events) {
    const say = m => bad.push(`events.json  ${e.id || e.title || 'a record'} ${m}`);
    const extra = Object.keys(e).filter(k => !FIELDS.includes(k));
    if (extra.length) say('has unknown fields: ' + extra.join(', '));
    if (!/^[a-z0-9-]+$/.test(e.id || '')) say('needs an id in lowercase letters, numbers and hyphens');
    if (seen.has(e.id)) say('repeats an id'); seen.add(e.id);
    for (const k of ['title', 'organizer', 'city', 'note']) if (!e[k]) say('needs ' + k);
    if (!isDay(e.start || '') || (e.end !== null && !isDay(e.end || '')) || !isDay(e.checked || '')) say('has a date that is not a real YYYY-MM-DD day');
    else if (last(e) < e.start) say('ends before it starts');
    if ((e.from && !isTime(e.from)) || (e.to && !isTime(e.to)) || (e.to && !e.from)) say('has a time that is not HH:MM');
    if (e.zone && !(e.zone in ZONES)) say('has an unknown time zone');
    if (!KINDS[e.kind]) say('has an unknown kind');
    if (!LEVELS[e.level]) say('has an unknown level');
    if (!Array.isArray(e.states) || !e.states.every(s => /^[A-Z]{2}$/.test(s))) say('needs states as two-letter codes');
    if (!Array.isArray(e.topics) || !e.topics.length || !e.topics.every(t => TOPICS[t])) say('needs at least one known topic');
    if (!/^https:\/\/[^\s"<>]+$/.test(e.url || '')) say('needs an https link to the organizer');
  }
  return bad;
}
module.exports = { LEVELS, TOPICS, PLACES, KINDS, NORTHWEST, FEEDS, SHORT, orgs, orgList, last, today, day, fmt, clock, moment, when, days, problems };
