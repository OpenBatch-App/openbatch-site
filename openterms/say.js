/* The words that go with a definition when someone shares, copies or cites it, in one place so every page says the same.
   Used by the build (src/_data/termRefs.js), the card on /terms/ (terms.js) and the cards on other pages (define.js).
   t: { term, def, from: [names of the lists it follows], open: true while nobody has confirmed it } */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.OTsay = make(); })(typeof self === 'object' ? self : this, () => {
  const by = t => ['OpenTerms by OpenBatch.', t.from && t.from.length ? `Follows ${t.from.join(' and ')}, in our own words.` : '', t.open ? 'Not confirmed yet.' : ''].filter(Boolean).join(' ');
  return {
    by,
    /* the message body: the share panel adds the term above it and the address below */
    text: t => `${t.def}\n\n${by(t)}`,
    copy: (t, url) => `${t.term}: ${t.def}\n\n${by(t)}\n${url}`,
    cite: (t, url, when = new Date()) => `“${t.term}.” OpenTerms, OpenBatch. ${t.from && t.from.length ? `Follows ${t.from.join(' and ')}, reworded. ` : ''}${t.open ? 'Not confirmed yet. ' : ''}${url}. Accessed ${when.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`
  };
});
