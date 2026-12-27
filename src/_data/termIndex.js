/* OpenTerminology, arranged for /terms/ and /terms/needed/: the terms in openTerms.json by first letter, with each discipline as a number
   to keep the page small. A term is "requested" (needs a definition), "review" (someone sent one and an editor is checking it) or
   "defined" (its reviewed entry is in openTermsDefined.json). */
const terms = require('./openTerms.json'), entries = new Map(require('./openTermsDefined.json').map(e => [e.id, e])), start = require('./openTermsStart.json');
const num = n => n.toLocaleString('en-US'), slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const areas = [...new Set(terms.map(t => t.discipline))].sort();
const first = t => { const c = t.term.normalize('NFKD')[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '0' };
const letters = [...new Set(terms.map(first))].sort().map(l => ({ l, id: 'az-' + l.toLowerCase(), terms: terms.filter(t => first(t) === l).map(t => ({ ...t, a: areas.indexOf(t.discipline), entry: entries.get(t.id) })) }));
const count = list => { const n = s => list.filter(t => t.status === s).length, defined = n('defined'), review = n('review'), needed = n('requested');
  return { defined: num(defined), review: num(review), needed: num(needed), total: num(list.length), any: defined + review > 0, pd: defined / list.length * 100, pr: review / list.length * 100 } };
const needed = terms.filter(t => t.status === 'requested');
module.exports = {
  total: num(terms.length), areas, letters, ...{ count: count(terms) },
  byArea: areas.map(name => ({ name, slug: slug(name), ...count(terms.filter(t => t.discipline === name)),
    start: start.map(s => needed.find(t => t.slug === s)).filter(t => t && t.discipline === name) })),
  /* the lists people can download: every open term, then one list per discipline */
  sheets: [{ file: 'openterminology-needed', terms: needed }, ...areas.map(name => ({ file: 'openterminology-needed-' + slug(name), terms: needed.filter(t => t.discipline === name) }))]
};
