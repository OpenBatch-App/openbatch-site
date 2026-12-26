/* OpenTerms, arranged for /terms/: the terms in openTerms.json by first letter, with each discipline as a number to keep the page small.
   LEVELS is the one list of labels, from least to most certain. tools/check-site.js enforces what each one needs. */
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LEVELS = [
  { id: 'requested', name: 'Needs a definition', text: 'We have the word but not its meaning. Can you help?', icon: icon('<path d="M10.1 2.182a10 10 0 0 1 3.8 0M13.9 21.818a10 10 0 0 1-3.8 0M17.609 3.721a10 10 0 0 1 2.69 2.7M2.182 13.9a10 10 0 0 1 0-3.8M20.279 17.609a10 10 0 0 1-2.7 2.69M21.818 10.1a10 10 0 0 1 0 3.8M3.721 6.391a10 10 0 0 1 2.7-2.69M6.391 20.279a10 10 0 0 1-2.69-2.7"/>') },
  { id: 'unverified', name: 'Unverified', text: 'Someone has proposed a meaning. Nobody has checked it yet.', icon: icon('<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5M12 17h.01"/>') },
  { id: 'provisional', name: 'Provisional', text: 'An editor has checked it against a source. It’s open for comment.', icon: icon('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM12 22V2"/>') },
  { id: 'verified', name: 'Verified', text: 'A qualified reviewer has confirmed it. The source and date are shown.', icon: icon('<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"/><path d="m16 9-5.5 5.5L8 12"/>') }
];
const terms = require('./openTerms.json');
const areas = [...new Set(terms.map(t => t.discipline))].sort(), n = x => x.toLocaleString('en-US');
const first = t => { const c = t.term.normalize('NFKD')[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '0' };
const letters = [...new Set(terms.map(first))].sort().map(l => ({ l, id: 'az-' + l.toLowerCase(), terms: terms.filter(t => first(t) === l).map(t => ({ ...t, a: areas.indexOf(t.discipline) })) }));
const levels = LEVELS.map(v => { const c = terms.filter(t => t.status === v.id).length; return { ...v, count: c, shown: n(c) } });
module.exports = { total: n(terms.length), areas, letters, levels, names: Object.fromEntries(LEVELS.map(v => [v.id, v.name])) };
