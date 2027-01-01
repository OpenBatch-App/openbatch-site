/* OpenNews: the rules every published brief must meet, and what the pages show. The build stops on a problem.
   src/_data/opennewsBriefs.json is public, so it holds approved briefs only. Leads and drafts stay out of this repository. */
const { termProblems } = require('./term-links.js'), KNOWN = require('../src/_data/openTermsPilot.json').map(t => t.slug);
const DESKS = { cement: 'Cement and manufacturing', readymix: 'Ready-mix and precast', materials: 'Materials and technology', research: 'Research and field trials', campus: 'Colleges and universities', patents: 'Patents and trademarks', carbon: 'Carbon and sustainability', standards: 'Standards and specifications', markets: 'Markets and infrastructure', people: 'People and workforce', openbatch: 'From OpenBatch' };
const REGIONS = { northwest: 'Pacific Northwest', us: 'United States', world: 'International' };
/* what a source is, in the words a reader sees */
const KINDS = { official: 'Official record', research: 'Research report', company: 'Company announcement', association: 'Association announcement', university: 'University announcement', reporting: 'Independent reporting', openbatch: 'From OpenBatch' };
/* what a filing is, in the words a reader sees. Only a granted patent may say so */
const FILINGS = { patent: 'Patent granted', application: 'Patent application, not granted', trademark: 'Trademark application, not registered', challenge: 'Challenge to a granted patent, not decided', settlement: 'Proposed settlement, not yet approved by the court' };
const FILING_DAYS = { filed: 'Filed', published: 'Published', granted: 'Granted' };
const UPDATES = { update: 'OpenBatch update', correction: 'OpenBatch correction' };
const FIELDS = ['id', 'slug', 'title', 'summary', 'desk', 'regions', 'date', 'happened', 'matters', 'unknown', 'watch', 'chart', 'tape', 'announced', 'sources', 'map', 'place', 'early', 'confirmed', 'related', 'disclosure', 'filing', 'outlook', 'approved', 'published', 'updates', 'terms'];
const REQUIRED = ['title', 'summary', 'happened', 'matters', 'unknown', 'watch'];
const isDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s + 'T12:00Z')) && new Date(s + 'T12:00Z').toISOString().startsWith(s);
const isDate = s => isDay(s) || (typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s)); /* a month alone, when a source gives no day */
const isTime = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/.test(s) && !isNaN(new Date(s));
const day = s => s.length === 7 ? new Date(s + '-15T12:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }) : new Date(s.length === 10 ? s + 'T12:00Z' : s).toLocaleDateString('en-US', { timeZone: s.length === 10 ? 'UTC' : 'America/Los_Angeles', month: 'long', day: 'numeric', year: 'numeric' });
const clock = s => `${day(s)}, ${new Date(s).toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' })} Pacific time`;
/* a headline as HTML, with words like "ready-mix" and "222-foot" kept on one line */
const headline = s => s.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`).replace(/ready-mix|low(?:er)?-carbon|[\d,]+-(?:ton|foot)/gi, '<span class="keep">$&</span>');
/* a story counts as breaking for four hours from the time its source announced it */
const BREAKING = 4 * 3600e3;
const numbers = s => String(s).match(/\d+(?:[.,]\d+)*/g) || [];
const web = u => { try { return new URL(u).protocol === 'https:' } catch { return false } };

/* drafts: true reads a private file of drafts for a preview; publishing never does */
/* places: the names on OpenMap by ID, so a brief can't point at a project that isn't mapped */
function problems(list, { drafts = false, now = new Date(), places = {} } = {}) {
  const bad = [], ids = new Set(), slugs = new Set();
  for (const a of list) {
    const say = m => bad.push(`opennewsBriefs.json  ${a.id || 'a brief'} ${m}`);
    for (const k of Object.keys(a)) if (!FIELDS.includes(k)) say(`has a field that isn't allowed: ${k}`);
    if (!/^ON-\d{4}-\d{3}$/.test(a.id || '')) say('needs an ID like ON-2027-001');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug || '')) say('needs a slug of lowercase words and hyphens');
    if (ids.has(a.id)) say('repeats an ID'); ids.add(a.id);
    if (slugs.has(a.slug)) say('repeats a slug'); slugs.add(a.slug);
    for (const k of REQUIRED) if (typeof a[k] !== 'string' || !a[k].trim()) say(`needs "${k}"`);
    if ((a.title || '').length > 95) say('has a headline over 95 characters');
    if ((a.summary || '').length > 165) say('has a summary over 165 characters');
    const words = [a.happened, a.matters, a.unknown, a.watch].join(' ').split(/\s+/).length;
    if (words > 260) say(`runs to ${words} words; keep a brief under 260`);
    if (!DESKS[a.desk]) say('needs a subject from the list');
    if (!Array.isArray(a.regions) || !a.regions.length || a.regions.some(r => !REGIONS[r])) say('needs a region from the list');
    if (!isDate(a.date)) say('needs the date the news came out, as given by its source');
    else if (new Date(a.date.length === 7 ? a.date + '-01' : a.date) > now) say('is dated in the future');
    const src = Array.isArray(a.sources) ? a.sources : [];
    if (!src.length) say('needs at least one source');
    for (const s of src) {
      if (!s.publisher || !s.title || !web(s.url)) say('has a source without a publisher, title or https address');
      if (!KINDS[s.kind]) say(`has a source of an unknown kind: ${s.kind}`);
      if (s.published !== null && !isDate(s.published)) say('has a source date that is wrong. Use null when the source gives none');
      if (!isDay(s.checked)) say('has a source without the day it was opened');
    }
    if (a.chart) { /* only figures a listed source states */
      const c = a.chart, bars = Array.isArray(c.bars) ? c.bars : [];
      if (!c.title || !c.unit || !c.source || bars.length < 2 || bars.some(b => !b.label || !b.text || !(b.value > 0))) say('has a chart without a title, unit, source or two bars above zero');
      if (new Set(bars.map(b => b.label)).size !== bars.length) say('has two chart bars with one label');
    }
    if (a.announced !== undefined) {
      if (!isTime(a.announced)) say('needs "announced" as a full time with its zone, like 2027-01-05T09:30:00-08:00');
      else if (new Date(a.announced) > now) say('was announced in the future');
      else if (!drafts && Math.abs(new Date(a.announced) - new Date(a.date + 'T12:00Z')) > 36 * 3600e3) say('has an announced time that doesn’t match its date');
    }
    const said = new Set(numbers([a.title, a.summary, a.happened, a.matters].join(' ')));
    for (const t of a.tape || []) { /* the ticker repeats figures from the brief and never adds one */
      if (!t.label || !t.value || Object.keys(t).some(k => !['label', 'value', 'change', 'way', 'until'].includes(k)) || (t.way && !['up', 'down'].includes(t.way))) say('has a ticker line without a label and value, or with a field that isn’t allowed');
      for (const n of numbers(`${t.label} ${t.value} ${t.change || ''}`)) if (!said.has(n)) say(`has a ticker figure that isn't in the brief: ${n}`);
      if (t.until && !isDay(t.until)) say('has a ticker line with a wrong end date');
    }
    /* our own news is never dressed as outside coverage */
    if ((a.desk === 'openbatch') !== src.some(s => s.kind === 'openbatch')) say('is about OpenBatch: use the subject and a source kind of "openbatch", together');
    for (const r of a.related || []) if (!r.name || !/^\/([a-z0-9-]+\/)*(#[\w-]+)?$/.test(r.url || '')) say('has a related link that is not one of our pages');
    if (a.map !== undefined && !(Array.isArray(a.map) && a.map.length)) say('has an empty "map" list. Leave it out instead');
    /* where the maps put the story. A story with no single place uses the head office of the company, association or agency it features, and "hq" names it */
    { const p = a.place || {};
      if (typeof p.name !== 'string' || !p.name.trim() || typeof p.lat !== 'number' || typeof p.lon !== 'number' || Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180 || Object.keys(p).some(k => !['name', 'lat', 'lon', 'hq', 'wide'].includes(k)) || (p.wide !== undefined && p.wide !== true) || (p.hq !== undefined && (typeof p.hq !== 'string' || !p.hq.trim()))) say('needs a place with a name, "lat" and "lon". Add "hq" with the organization’s name when it is a head office');
    }
    /* early news: who reported it and what we are still confirming. Once it is confirmed, "confirmed" holds the day and "early" goes */
    if (a.early !== undefined && (!a.early?.from?.trim?.() || !a.early?.confirming?.trim?.() || Object.keys(a.early).some(k => !['from', 'confirming'].includes(k)))) say('is early news, so it needs "from" and "confirming", and nothing else');
    if (a.early && a.confirmed) say('can’t be early news and confirmed at once');
    /* a patent, trademark or other filing says exactly what it is, and keeps the record apart from our view of it */
    if ((a.desk === 'patents') !== (a.filing !== undefined) || (a.desk === 'patents') !== (a.outlook !== undefined)) say('is about a filing: use the subject "patents", "filing" and "outlook" together');
    if (a.filing) {
      const f = a.filing, days = Object.keys(FILING_DAYS).filter(k => f[k] !== undefined);
      if (!FILINGS[f.kind] || !f.number?.trim?.() || !f.owner?.trim?.() || Object.keys(f).some(k => !['kind', 'number', 'owner', ...Object.keys(FILING_DAYS)].includes(k))) say('needs a filing with a known kind, a number and an owner, and no other field');
      if (!days.length || days.some(k => !isDay(f[k]) || new Date(f[k]) > now)) say('needs the real dates of its filing');
      if ((f.kind === 'patent') !== Boolean(f.granted)) say('has a grant date only when the patent was granted');
    }
    if (a.outlook) {
      const o = a.outlook;
      if (!o.means?.trim?.() || !o.chances?.trim?.() || Object.keys(o).some(k => !['means', 'chances'].includes(k))) say('needs an outlook with "means" and "chances", and nothing else');
      else if (`${o.means} ${o.chances}`.split(/\s+/).length > 190) say('has an outlook over 190 words');
    }
    if (a.confirmed !== undefined && (!isDay(a.confirmed) || new Date(a.confirmed) > now)) say('needs the day it was confirmed');
    for (const id of [].concat(a.map || [])) if (!Object.hasOwn(places, id)) say(`names a project that isn't on OpenMap: ${id}`);
    termProblems(a, KNOWN).forEach(say);
    if (drafts) continue;
    if (!a.approved?.by || !isTime(a.approved?.at)) say('has not been approved by a named person');
    if (!isTime(a.published)) say('needs the time OpenNews published it');
    else if (isTime(a.approved?.at) && new Date(a.published) < new Date(a.approved.at)) say('was published before it was approved');
    /* every change to a published story carries a note with its time, so readers see what OpenBatch changed and when */
    if (a.updates !== undefined && !(Array.isArray(a.updates) && a.updates.length)) say('has an empty "updates" list. Leave it out instead');
    for (const u of Array.isArray(a.updates) ? a.updates : []) {
      if (!UPDATES[u.kind] || !u.what?.trim?.() || Object.keys(u).some(k => !['at', 'kind', 'what'].includes(k))) say('has an update note without a kind ("update" or "correction") and what changed');
      if (!isTime(u.at) || new Date(u.at) < new Date(a.published) || new Date(u.at) > now) say('has an update note without its real time, after publication');
    }
  }
  return bad;
}

function view(list, { drafts = false, now = new Date(), places = {} } = {}) {
  const notes = a => [...a.updates || []].sort((x, y) => new Date(y.at) - new Date(x.at)).map(u => ({ ...u, name: UPDATES[u.kind], when: clock(u.at) })); /* newest first */
  const all = list.map(a => ({
    ...a, updates: notes(a), updated: notes(a)[0]?.at || '', headline: headline(a.title), url: `/opennews/${a.slug}/`, share: `/opennews/share/${a.slug}.png`, draft: drafts, spot: `${a.place?.hq ? 'Headquarters: ' : ''}${a.place?.name}`, confirmedDay: a.confirmed ? day(a.confirmed) : '', places: (a.map || []).map(id => ({ name: places[id], url: `/map/#${id}` })), deskName: DESKS[a.desk], filingRows: a.filing ? [['Status', FILINGS[a.filing.kind]], ['Record', a.filing.number], [a.filing.kind === 'patent' ? 'Owner' : 'Filed by', a.filing.owner], ...Object.entries(FILING_DAYS).filter(([k]) => a.filing[k]).map(([k, n]) => [n, day(a.filing[k])])] : [], regionNames: a.regions.map(r => REGIONS[r]), day: day(a.date), label: KINDS[a.sources[0].kind], from: a.sources[0].publisher,
    publishedDay: a.published ? day(a.published) : '', updatedDay: a.updates?.length ? day(notes(a)[0].at) : '', rssDate: a.published ? new Date(a.published).toUTCString() : '',
    sources: a.sources.map(s => ({ ...s, kindName: KINDS[s.kind], day: s.published ? day(s.published) : 'No date given', checkedDay: day(s.checked) }))
  })).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  const used = (names, has) => Object.entries(names).filter(([k]) => all.some(a => has(a, k)));
  /* breaking stories get their own place at the top, so they aren't repeated as the lead */
  const breaking = all.filter(a => a.announced && now - new Date(a.announced) < BREAKING), top = all.filter(a => !breaking.includes(a));
  /* the ticker leaves out early news: its figures aren't confirmed */
  const tape = all.filter(a => !a.early).flatMap(a => (a.tape || []).map(t => ({ ...t, url: a.url }))).slice(0, 12);
  const globe = all.slice(0, 40); /* the newest stories for the globe */
  return { all, breaking, tape, globe, lead: top[0] || null, front: top.slice(1, 4), drafts, desks: used(DESKS, (a, k) => a.desk === k), regions: used(REGIONS, (a, k) => a.regions.includes(k)), updated: all.flatMap(a => a.updates.map(u => ({ ...u, title: a.title, url: a.url }))).sort((x, y) => new Date(y.at) - new Date(x.at)).slice(0, 12) };
}
/* what the map shows under a project: { project ID: [{ title, url }] } */
function onMap(all) {
  const out = {};
  for (const a of all) for (const id of a.map || []) (out[id] ||= []).push({ title: a.title, url: a.url });
  return out;
}
module.exports = { problems, view, onMap, BREAKING, DESKS, REGIONS, KINDS };
