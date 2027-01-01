/* The row of pills under the menu: every page in a section shows the section's other pages, with its own marked.
   Each section's row is its "row" in src/_data/menu.json. A page belongs to the row with the longest matching address,
   so a record such as /research/questions/OB-RQ-004/ marks OpenQuestions. The home page, search and 404 have no row.
   Share stays at the right end of the row, outside the part that scrolls (share-kit/share.js). */
const menu = require('../src/_data/menu.json'), { ICONS } = require('../share-kit/share.js');
const esc = s => s.replace(/&/g, '&amp;');
/* pages that sit under one in the row but have an address of their own */
const UNDER = Object.fromEntries(['site-reach', 'pour-count', 'joint-plan', 'ticket-water', 'surface-watch', 'break-check', 'yield-check', 'waste-watch', 'trial-ready', 'mix-compare', 'dose-convert', 'workability-track', 'cold-watch', 'pour-pulse', 'carbon-budget', 'spec-lens', 'slope-check', 'test-clock', 'maturity-track', 'binder-balance', 'mix-cost'].map(w => [`/${w}/`, '/widgets/']));
const path = u => u.split('#')[0];

const find = url => {
  let best = null;
  for (const m of menu) for (const r of m.row) if (!r[1].includes('#') && url.startsWith(r[1]) && (!best || r[1].length > best.at.length)) best = { m, at: r[1] };
  return best;
};
/* a page in a section's menu must show that section's row. A link to one part of another section's page, such as
   the CarbonLab calculator under OpenTools, keeps the row of the page it is on. */
for (const m of menu) for (const l of m.links) if (!(l[1].includes('#') && find(path(l[1]))) && find(path(l[1]))?.m !== m) throw new Error(`menu.json: ${l[1]} is in the ${m.name} menu but not in its row`);

module.exports = (url, cls = 'rsub') => {
  const hit = find(UNDER[url] || url);
  if (!hit) return '';
  const links = hit.m.row.map(([name, to]) => `<a href="${to}"${to === hit.at ? ` aria-current="${to === url ? 'page' : 'true'}"` : ''}>${esc(name)}</a>`).join('');
  return `<div class="${cls}"><nav class="in" aria-label="${esc(hit.m.name)} pages">${links}</nav><button class="shb" type="button" data-share aria-haspopup="dialog" aria-label="Share this page">${ICONS.share}<span>Share</span></button></div>`;
};
