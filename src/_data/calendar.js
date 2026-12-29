/* OpenCalendar, arranged for /calendar/ (events that haven't ended) and /calendar/past/ (events that have), by month, with
   the words the pages show. An event moves to the past page by itself on the first build after its last day. */
const lib = require('../../tools/calendar-lib.js');
module.exports = () => {
  const sources = require('./eventSources.json').filter(s => !s.list);
  const now = lib.today(), all = [...require('./events.json')].sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  const dressed = all.map(e => ({ ...e, last: lib.last(e), orgIds: lib.orgs(e).map(o => o.id), when: lib.when(e), days: lib.days(e), dow: lib.fmt(e.start, { weekday: 'short' }), kindName: lib.KINDS[e.kind], levelName: lib.LEVELS[e.level], topicNames: e.topics.map(t => lib.TOPICS[t]), checkedOn: lib.fmt(e.checked, { month: 'short', day: 'numeric', year: 'numeric' }) }));
  const events = dressed.filter(e => e.last >= now), past = dressed.filter(e => e.last < now).reverse();
  const byMonth = list => [...new Set(list.map(e => e.start.slice(0, 7)))].map(id => ({ id, name: lib.fmt(id + '-01', { month: 'long', year: 'numeric' }), events: list.filter(e => e.start.startsWith(id)) }));
  const months = byMonth(events), pastMonths = byMonth(past), used = [...new Set(past.flatMap(e => e.states))];
  const feeds = lib.FEEDS.map(({ id, name, keep }) => ({ id, name, count: events.filter(keep).length }));
  const files = [...lib.FEEDS.map(f => ({ file: f.id, name: 'OpenCalendar: ' + f.name, feed: true, events: events.filter(f.keep) })), ...events.map(e => ({ file: 'event/' + e.id, name: e.title, events: [e] }))];
  return { total: events.length, events, months, past, pastMonths, pastPlaces: Object.fromEntries(Object.entries(lib.PLACES).filter(([k]) => used.includes(k))), pastKinds: Object.fromEntries(Object.entries(lib.KINDS).filter(([k]) => past.some(e => e.kind === k))), feeds, files, levels: lib.LEVELS, topics: lib.TOPICS, places: lib.PLACES, kinds: lib.KINDS, northwest: lib.NORTHWEST, sources, orgs: lib.orgList(events, sources), soon: events.filter(e => e.states.some(s => lib.NORTHWEST.includes(s)) && e.kind !== 'certification' && e.topics.some(t => t !== 'building')).slice(0, 3) };
};
