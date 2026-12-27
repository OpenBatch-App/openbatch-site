/* OpenCalendar, arranged for /calendar/: events that haven't ended, by month, with the words the page shows. */
const lib = require('../../tools/calendar-lib.js');
module.exports = () => {
  const now = lib.today(), all = require('./events.json').filter(e => lib.last(e) >= now).sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  const events = all.map(e => ({ ...e, last: lib.last(e), when: lib.when(e), days: lib.days(e), dow: lib.fmt(e.start, { weekday: 'short' }), kindName: lib.KINDS[e.kind], levelName: lib.LEVELS[e.level], topicNames: e.topics.map(t => lib.TOPICS[t]), checkedOn: lib.fmt(e.checked, { month: 'short', day: 'numeric', year: 'numeric' }) }));
  const months = [...new Set(events.map(e => e.start.slice(0, 7)))].map(id => ({ id, name: lib.fmt(id + '-01', { month: 'long', year: 'numeric' }), events: events.filter(e => e.start.startsWith(id)) }));
  const feeds = lib.FEEDS.map(({ id, name, keep }) => ({ id, name, count: events.filter(keep).length }));
  const files = [...lib.FEEDS.map(f => ({ file: f.id, name: 'OpenCalendar: ' + f.name, feed: true, events: events.filter(f.keep) })), ...events.map(e => ({ file: 'event/' + e.id, name: e.title, events: [e] }))];
  return { total: events.length, events, months, feeds, files, levels: lib.LEVELS, topics: lib.TOPICS, places: lib.PLACES, kinds: lib.KINDS, northwest: lib.NORTHWEST, sources: require('./eventSources.json').filter(s => !s.list), soon: events.filter(e => e.states.some(s => lib.NORTHWEST.includes(s)) && e.kind !== 'certification').slice(0, 3) };
};
