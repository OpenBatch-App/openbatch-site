/* Checks the built site in _site/: every internal link and #section exists, and every page has its own address, title,
   description and one main heading. Run by "npm run build"; the site is not published if it fails. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const OUT = path.join(__dirname, '..', '_site'), SITE = 'https://openbatch.app';

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const APPS = /^\/(catalog|platform|map|field-app)\//;
const pages = new Map();
for (const f of walk(OUT).filter(f => f.endsWith('.html'))) {
  const url = '/' + path.relative(OUT, f).split(path.sep).join('/').replace(/index\.html$/, '');
  if (!APPS.test(url)) pages.set(url, new JSDOM(fs.readFileSync(f, 'utf8')).window.document);
}
const bad = [], titles = new Map(), descriptions = new Map();
for (const [url, doc] of pages) {
  const say = m => bad.push(`${url}  ${m}`), hidden = !!doc.querySelector('meta[name=robots]');
  const title = doc.title, desc = doc.querySelector('meta[name=description]')?.content || '';
  if (!title || !desc) say('needs a title and a description');
  if (/[*{}]/.test(title + desc)) say('title or description holds a marker: ' + title + ' / ' + desc);
  if (!hidden) {
    for (const [seen, v] of [[titles, title], [descriptions, desc]]) { if (seen.has(v)) say(`repeats the title or description of ${seen.get(v)}`); seen.set(v, url) }
    if (desc.length > 165) say(`description is ${desc.length} characters; keep it under 165`);
    if (doc.querySelector('link[rel=canonical]')?.href !== SITE + url) say('canonical address is wrong');
  }
  const h1 = doc.querySelectorAll('main h1').length;
  if (h1 !== 1) say(`has ${h1} main headings (h1)`);
  const ids = [...doc.querySelectorAll('[id]')].map(e => e.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (twice.length) say('repeats ids: ' + [...new Set(twice)].join(', '));
  for (const el of doc.querySelectorAll('[href],[src]')) {
    const raw = el.getAttribute('href') ?? el.getAttribute('src');
    if (/^(https?:|mailto:|data:)/.test(raw) || raw === '') continue;
    if (raw.startsWith('#/') || raw.startsWith('/#/')) { say(`old-style link ${raw}`); continue }
    const u = new URL(raw, SITE + url), file = path.join(OUT, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
    if (!fs.existsSync(file)) { say(`broken link ${raw}`); continue }
    if (u.hash && pages.has(u.pathname) && !pages.get(u.pathname).getElementById(decodeURIComponent(u.hash.slice(1)))) say(`no section ${raw}`);
  }
}
const map = [...fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace(SITE, ''));
for (const u of map) if (!fs.existsSync(path.join(OUT, u, 'index.html'))) bad.push(`sitemap lists ${u}, which is not built`);
for (const [url, doc] of pages) if (map.includes(url) === !!doc.querySelector('meta[name=robots]')) bad.push(`${url}  sitemap and search setting disagree`);
/* OpenTerms: only these fields may be public, and a label can't be given without what it promises:
   requested = name only; unverified = a definition; provisional = plus a source and date; verified = plus who checked it */
const terms = require('../src/_data/openTerms.json'), BASE = 'id,term,slug,discipline,aliases,status'.split(','), MORE = ['definition', 'source', 'reviewed', 'checkedBy', 'credit'];
const NEEDS = { requested: [], unverified: ['definition'], provisional: ['definition', 'source', 'reviewed'], verified: ['definition', 'source', 'reviewed', 'checkedBy'] };
const web = u => /^https:\/\/[^\s"<>]+$/.test(u || '');
for (const t of terms) {
  const no = m => bad.push(`openTerms.json  ${t.id || t.term} ${m}`), need = NEEDS[t.status], keys = Object.keys(t);
  if (BASE.some(k => !(k in t)) || keys.some(k => !BASE.includes(k) && !MORE.includes(k))) no('is missing a field or has one that isn\'t allowed');
  if (!/^CL-\d{4}$/.test(t.id) || !/^[a-z0-9-]+$/.test(t.slug)) no('has a bad ID or slug');
  if (!need) { no(`has the unknown label "${t.status}"`); continue }
  for (const k of need) if (!t[k]) no(`is marked ${t.status} but has no ${k}`);
  if (t.status === 'requested' && keys.some(k => MORE.includes(k))) no('is marked requested but carries a definition or review details');
  if (t.source && (!t.source.title || !web(t.source.url))) no('has a source without a title and an https address');
  if (t.reviewed && !/^20\d\d-[01]\d-[0-3]\d$/.test(t.reviewed)) no('has a review date that is not YYYY-MM-DD');
  if (t.credit && (!t.credit.name || (t.credit.url && !web(t.credit.url)))) no('has a credit without a name, or a link that is not https');
}
for (const k of ['id', 'slug']) if (new Set(terms.map(t => t[k])).size !== terms.length) bad.push(`openTerms.json  repeats a ${k}`);
if (bad.length) { console.error(`${bad.length} problems in the built site:\n - ` + bad.join('\n - ')); process.exit(1) }
console.log(`Checked ${pages.size} pages: links, sections, titles and descriptions are good. The sitemap lists ${map.length} addresses.`);
