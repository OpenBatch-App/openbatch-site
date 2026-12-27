/* OpenTerms, arranged for /terms/: the terms in openTerms.json by first letter, with each discipline as a number to keep the page small */
const terms = require('./openTerms.json'), { byId } = require('./openTermsSite.js');
const areas = [...new Set(terms.map(t => t.discipline))].sort();
const first = t => { const c = t.term.normalize('NFKD')[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '0' };
const letters = [...new Set(terms.map(first))].sort().map(l => ({ l, id: 'az-' + l.toLowerCase(), terms: terms.filter(t => first(t) === l).map(t => ({ ...t, a: areas.indexOf(t.discipline), p: byId[t.id] })) }));
const topics = areas.map(name => ({ name, count: terms.filter(t => t.discipline === name).length }));
module.exports = { topics, total: terms.length.toLocaleString('en-US'), areas, letters };
