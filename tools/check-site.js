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
/* Scene scripts share tools: explain-scene plays the animations (__obPlayer), home-scene draws the figures (__obKit), talk-scene/art.js
   draws the posters (__obTalkArt). A page that loads a scene must load the tools it uses first, or the scene stays a still picture. */
const TOOLS = { __obPlayer: '/explain-scene/scene.js', __obKit: '/home-scene/scene.js', __obTalkArt: '/talk-scene/art.js' };
for (const [url, doc] of pages) {
  const own = [...doc.querySelectorAll('script[src]')].map(s => s.getAttribute('src').split('?')[0]).filter(s => s.startsWith('/') && fs.existsSync(path.join(OUT, s)));
  own.forEach((src, i) => { const code = fs.readFileSync(path.join(OUT, src), 'utf8');
    for (const [tool, from] of Object.entries(TOOLS)) if (src !== from && code.includes(`window.${tool}`) && !own.slice(0, i).includes(from)) bad.push(`${url}  loads ${src} without ${from} before it`) });
}
/* The search page's topics: each one's words are on the page it suggests first, and that page and section exist */
for (const t of require('../src/_data/searchTopics.json').flatMap(g => g.topics)) {
  const u = new URL(t.url, SITE), doc = pages.get(u.pathname), text = doc?.querySelector('main').textContent.toLowerCase();
  if (!doc || (u.hash && !doc.getElementById(u.hash.slice(1)))) bad.push(`searchTopics.json  "${t.q}" suggests ${t.url}, which doesn't exist`);
  else for (const w of t.q.toLowerCase().split(/[ -]/)) if (!text.includes(w.replace(/s$/, ''))) bad.push(`searchTopics.json  "${t.q}" suggests ${t.url}, which never says "${w}"`);
}
const map = [...fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace(SITE, ''));
for (const u of map) if (!fs.existsSync(path.join(OUT, u, 'index.html'))) bad.push(`sitemap lists ${u}, which is not built`);
for (const [url, doc] of pages) if (map.includes(url) === !!doc.querySelector('meta[name=robots]')) bad.push(`${url}  sitemap and search setting disagree`);
/* Every public page can be reached: it is in the menu, or a page's own text links to it. The search box doesn't count. */
const menu = require('../src/_data/menu.json').flatMap(m => [m.url, ...m.links.map(l => l[1])]).map(u => u.split('#')[0]);
const linked = new Set(['/', '/get-involved/', ...menu]);
for (const [url, doc] of pages) for (const a of doc.querySelectorAll('main a[href^="/"]:not(.obf a)')) { const to = a.getAttribute('href').split(/[?#]/)[0]; if (to !== url) linked.add(to) }
for (const u of map) if (!linked.has(u)) bad.push(`${u}  is not in the menu and no page links to it`);
for (const app of ['map', 'platform', 'catalog']) if (!fs.readFileSync(path.join(OUT, app, 'index.html'), 'utf8').includes('aria-label="Main"')) bad.push(`/${app}/  has lost the site menu`);
/* OpenTerminology: only these fields may be public. A term is "defined" only with a reviewed entry in openTermsDefined.json, and an entry
   needs a definition, a source, a reviewer and a review date. */
const entries = require('../src/_data/openTermsDefined.json'), EF = ['id', 'definition', 'source', 'reviewer', 'reviewed', 'credit', 'link'];
const terms = require('../src/_data/openTerms.json'), FIELDS = 'id,term,slug,discipline,aliases,status';
for (const t of terms) if (Object.keys(t).join() !== FIELDS || !['requested', 'review', 'defined'].includes(t.status) || !/^CL-\d{4}$/.test(t.id) || !/^[a-z0-9-]+$/.test(t.slug)) bad.push(`openTerms.json  ${t.id || t.term} has a field, status, ID or slug that isn't allowed`);
for (const k of ['id', 'slug']) if (new Set(terms.map(t => t[k])).size !== terms.length) bad.push(`openTerms.json  repeats a ${k}`);
for (const e of entries) {
  const t = terms.find(t => t.id === e.id);
  if (Object.keys(e).some(k => !EF.includes(k)) || EF.slice(0, 5).some(k => typeof e[k] !== 'string' || !e[k].trim()) || !/^\d{4}-\d\d-\d\d$/.test(e.reviewed) || (e.link && !/^https?:\/\//.test(e.link))) bad.push(`openTermsDefined.json  ${e.id} needs a definition, source, reviewer and review date, and no other fields than credit and link`);
  if (!t || t.status !== 'defined') bad.push(`openTermsDefined.json  ${e.id} has an entry but isn't marked "defined" in openTerms.json`);
}
for (const t of terms) if (t.status === 'defined' && entries.filter(e => e.id === t.id).length !== 1) bad.push(`openTerms.json  ${t.id} is marked "defined" but needs exactly one entry in openTermsDefined.json`);
for (const s of require('../src/_data/openTermsStart.json')) if (!terms.some(t => t.slug === s)) bad.push(`openTermsStart.json  "${s}" isn't a term`);
/* OpenCalendar: every event needs real dates, an organizer's link and the day it was checked */
bad.push(...require('./calendar-lib.js').problems(require('../src/_data/events.json')));
if (bad.length) { console.error(`${bad.length} problems in the built site:\n - ` + bad.join('\n - ')); process.exit(1) }
console.log(`Checked ${pages.size} pages: links, sections, titles and descriptions are good. The sitemap lists ${map.length} addresses.`);
