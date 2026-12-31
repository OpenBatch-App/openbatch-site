/* The wording list, sources and choices on /open-specs/, from the same files the page's own tools use. */
const R = require('../../open-specs/rules.js');
const { OPTIONS } = require('../../open-specs/draft.js');
const src = k => ({ id: k, ...R.SOURCES[k] });
module.exports = { version: R.VERSION, rules: R.CHECKS.filter(r => r.shown), sources: Object.keys(R.SOURCES).map(src), independent: R.INDEPENDENT, limit: R.LIMIT, options: OPTIONS,
  topics: Object.entries(R.RULES).map(([id, [name]]) => ({ id, name, checks: [...R.CHECKS, ...R.MISSING].filter(c => c.rule === id).map(c => c.title) })),
  lenses: Object.values(R.LENSES).map(l => ({ ...l, src: l.src.map(src) })), programs: Object.entries(R.PROGRAMS).map(([id, g]) => ({ id, ...g, src: g.src.map(src) })) };
