/* The lists on /terms/needed/: terms that still need a definition, as spreadsheets with empty columns to fill in. */
const cell = v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
module.exports = class {
  data() { return { pagination: { data: 'termIndex.sheets', size: 1, alias: 'sheet' }, permalink: d => `/terms/needed/${d.sheet.file}.csv`, eleventyExcludeFromCollections: true } }
  render({ sheet, site }) {
    const rows = [['Term ID', 'Term', 'Also called', 'Discipline', 'Link', 'Your definition', 'Trade and region', 'Source'],
      ...sheet.terms.map(t => [t.id, t.term, t.aliases, t.discipline, `${site.url}/terms/#term-${t.slug}`, '', '', ''])];
    return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'; /* the mark at the start makes Excel read accents correctly */
  }
};
