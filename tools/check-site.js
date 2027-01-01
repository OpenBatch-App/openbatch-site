/* Checks the built site in _site/: every internal link and #section exists, and every page has its own address, title,
   description and one main heading. Run by "npm run build"; the site is not published if it fails. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { PHOTO } = require('./photo-credit.js');
const OUT = path.join(__dirname, '..', '_site'), SITE = 'https://openbatch.app';

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const APPS = /^\/(catalog|platform|map|field-app|field-voice)\//;
const pages = new Map();
for (const f of walk(OUT).filter(f => f.endsWith('.html'))) {
  const url = '/' + path.relative(OUT, f).split(path.sep).join('/').replace(/index\.html$/, '');
  if (!APPS.test(url)) pages.set(url, new JSDOM(fs.readFileSync(f, 'utf8')).window.document);
}
const bad = [], cards = new Map(), titles = new Map(), descriptions = new Map();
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
  /* what LinkedIn, email and text messages show: every page has its own picture, and it was drawn */
  if (!hidden) { const og = k => doc.querySelector(`meta[property="og:${k}"]`)?.content, card = og('image')?.replace(SITE, '');
    if (!og('title') || !card || !fs.existsSync(path.join(OUT, card))) say('has no title or picture for sharing');
    if (og('url') !== SITE + url) say('shares the wrong address');
    if (cards.has(card)) say(`shares its picture with ${cards.get(card)}`); cards.set(card, url) }
  const h1 = doc.querySelectorAll('main h1').length;
  if (h1 !== 1) say(`has ${h1} main headings (h1)`);
  let level = 0;
  for (const h of doc.querySelectorAll('main :is(h1,h2,h3,h4,h5,h6)')) { const n = +h.tagName[1]; if (level && n > level + 1) say(`skips from h${level} to h${n} at "${h.textContent.trim().slice(0, 50)}"`); level = n }
  const ids = [...doc.querySelectorAll('[id]')].map(e => e.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (twice.length) say('repeats ids: ' + [...new Set(twice)].join(', '));
  for (const img of doc.querySelectorAll('img')) if (PHOTO.test(img.getAttribute('src')) && !img.closest('figure.photo, .fp-photos figure, .pcw')?.querySelector('.pcr') && !/Photo: /.test(img.closest('.sheet')?.querySelector('footer')?.textContent)) say(`shows ${img.getAttribute('src')} without a photo credit`);
  for (const el of doc.querySelectorAll('[href],[src]')) {
    const raw = el.getAttribute('href') ?? el.getAttribute('src');
    if (/^(https?:|mailto:|data:)/.test(raw) || raw === '') continue;
    if (raw.startsWith('#/') || raw.startsWith('/#/')) { say(`old-style link ${raw}`); continue }
    const u = new URL(raw, SITE + url), file = path.join(OUT, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
    if (!fs.existsSync(file)) { say(`broken link ${raw}`); continue }
    if (u.hash && pages.has(u.pathname) && !pages.get(u.pathname).getElementById(decodeURIComponent(u.hash.slice(1)))) say(`no section ${raw}`);
  }
}
for (const app of ['map', 'platform', 'catalog']) if (!fs.existsSync(path.join(OUT, `cards/${app}.jpg`)) || !fs.readFileSync(path.join(OUT, app, 'index.html'), 'utf8').includes(`${SITE}/cards/${app}.jpg`)) bad.push(`/${app}/  has no picture for sharing`);
/* Scene scripts share tools: explain-scene plays the animations (__obPlayer), home-scene draws the figures (__obKit), talk-scene/art.js
   draws the posters (__obTalkArt). A page that loads a scene must load the tools it uses first, or the scene stays a still picture. */
const TOOLS = { __obArt: '/scene-kit/kit.js', __obKitFirst: '/scene-kit/first.js', __obPlayer: '/explain-scene/scene.js', __obKit: '/home-scene/scene.js', __obTalkArt: '/talk-scene/art.js', __obBreak: '/scene-kit/break.js' };
for (const [url, doc] of pages) {
  const own = [...doc.querySelectorAll('script[src]')].map(s => s.getAttribute('src').split('?')[0]).filter(s => s.startsWith('/') && fs.existsSync(path.join(OUT, s)));
  /* onboarding/figures.js stands in for home-scene on the pages that load it */
  const also = { __obKit: '/onboarding/figures.js' };
  own.forEach((src, i) => { const code = fs.readFileSync(path.join(OUT, src), 'utf8'), before = own.slice(0, i);
    for (const [tool, from] of Object.entries(TOOLS)) if (src !== from && src !== also[tool] && src !== '/yard/load.js' && new RegExp(`window\\.${tool}\\b`).test(code) && !before.includes(from) && !before.includes(also[tool])) bad.push(`${url}  loads ${src} without ${from} before it`) });
}
/* The search page's topics: each one's words are on the page it suggests first, and that page and section exist */
for (const t of require('../src/_data/searchTopics.json').flatMap(g => g.topics)) {
  const u = new URL(t.url, SITE), doc = pages.get(u.pathname), text = doc?.querySelector('main').textContent.toLowerCase();
  if (!doc || (u.hash && !doc.getElementById(u.hash.slice(1)))) bad.push(`searchTopics.json  "${t.q}" suggests ${t.url}, which doesn't exist`);
  else for (const w of t.q.toLowerCase().split(/[ -]/)) if (!text.includes(w.replace(/s$/, ''))) bad.push(`searchTopics.json  "${t.q}" suggests ${t.url}, which never says "${w}"`);
}
/* A withdrawn figure never reaches a title, share card or structured data, nor any part of CarbonLab and its home page feature.
   It may appear only where the record explains it. */
const { results } = require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src/js/data.js'), 'utf8') + ';OB.phase1');
const model = require('../data/src/platform-records.json').carbonModel.withdrawn.flatMap(w => w.label.match(/\d+\.\d+/g));
const gone = [...results.filter(r => r.status === 'withdrawn').map(r => [String(r.value), r.unit]), ...model.map(v => [v, '%'])]
  .map(([v, u]) => [`${v} ${u}`, new RegExp(`(?<![\\d.,])${v.replace('.', '\\.').replace(/^(\d)(\d{3})$/, '$1,?$2')}(?![\\d,]*\\d)${u === 'psi' ? '\\s*psi' : ''}`)]);
const clean = (where, text) => { for (const [name, re] of gone) if (re.test(text)) bad.push(`${where}  uses the withdrawn figure ${name}`) };
for (const [url, doc] of pages) clean(`${url} (title, share card or structured data)`, [doc.title, ...[...doc.querySelectorAll('meta[content]')].map(m => m.content), ...[...doc.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent)].join('\n'));
for (const f of fs.readdirSync(path.join(OUT, 'carbonlab'))) clean(`/carbonlab/${f}`, fs.readFileSync(path.join(OUT, 'carbonlab', f), 'utf8'));
clean('/#carbonlab', pages.get('/').getElementById('carbonlab').textContent);
/* the ledger is a blank form: 20 rows for each route, nothing filled in, and nothing a spreadsheet would run as a formula */
const ledger = fs.readFileSync(path.join(OUT, 'carbonlab/OpenBatch-CarbonLedger.csv'), 'utf8').trim().split(/\r?\n/).map(l => l.split(','));
if (ledger.length !== 41 || ledger.some(r => r.length !== 13 || r.some(c => /^[=+\-@\t]/.test(c))) || ledger.slice(1).some(r => r.slice(3).join(''))) bad.push('/carbonlab/OpenBatch-CarbonLedger.csv  should hold 40 blank rows of 13 columns');
const map = [...fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace(SITE, ''));
for (const u of map) if (!fs.existsSync(path.join(OUT, u, 'index.html'))) bad.push(`sitemap lists ${u}, which is not built`);
for (const [url, doc] of pages) if (map.includes(url) === !!doc.querySelector('meta[name=robots]')) bad.push(`${url}  sitemap and search setting disagree`);
/* Every public page can be reached: it is in the menu, or a page's own text links to it. The search box doesn't count. */
const menu = require('../src/_data/menu.json').flatMap(m => [m.url, ...m.links.map(l => l[1])]).map(u => u.split('#')[0]);
const linked = new Set(['/', '/get-involved/', ...menu]);
for (const [url, doc] of pages) for (const a of doc.querySelectorAll('main a[href^="/"]:not(.obf a)')) { const to = a.getAttribute('href').split(/[?#]/)[0]; if (to !== url) linked.add(to) }
for (const u of map) if (!linked.has(u)) bad.push(`${u}  is not in the menu and no page links to it`);
bad.push(...require('./map-community.js')(), ...require('./map-careers.js')());
for (const app of ['map', 'platform', 'catalog']) if (!fs.readFileSync(path.join(OUT, app, 'index.html'), 'utf8').includes('aria-label="Main"')) bad.push(`/${app}/  has lost the site menu`);
/* OpenTerms: only these fields may be public, and nothing goes out as more than a request until entries have a review step */
const terms = require('../src/_data/openTerms.json'), FIELDS = 'id,term,slug,discipline,aliases,status';
for (const t of terms) if (Object.keys(t).join() !== FIELDS || t.status !== 'requested' || !/^CL-\d{4}$/.test(t.id) || !/^[a-z0-9-]+$/.test(t.slug)) bad.push(`openTerms.json  ${t.id || t.term} has a field, status, ID or slug that isn't allowed`);
for (const k of ['id', 'slug']) if (new Set(terms.map(t => t[k])).size !== terms.length) bad.push(`openTerms.json  repeats a ${k}`);
/* Published definitions come from the review desk: each belongs to a listed term, says where it came from, isn't a sample and has a checked source */
const pub = require('../src/_data/openTermsPublished.json').entries, byId = new Map(terms.map(t => [t.id, t]));
for (const e of pub) {
  const v = e.version, say = m => bad.push(`openTermsPublished.json  ${e.id} ${m}`);
  if (!byId.has(e.id)) say('is not in openTerms.json');
  if (v.sample) say('is a sample');
  if (!v.definition || !['ai_research', 'community', 'editor'].includes(v.provenance)) say('has no definition or origin');
  if (!v.sources.some(s => s.checked)) say('has no checked source');
  if (v.sources.some(s => !/^https?:\/\//.test(s.url))) say('has a source that is not a web address');
  if (byId.has(e.id) && byId.get(e.id).slug === 'review') say('would take the address of the review desk');
}
if (new Set(pub.map(e => e.id)).size !== pub.length) bad.push('openTermsPublished.json  repeats a term');
const svc = require('../src/_data/openTermsService.json');
if (!!svc.url !== !!svc.key || (svc.url && !/^https:\/\/[a-z0-9.-]+$/.test(svc.url)) || /secret|service_role/.test(svc.key) || (svc.key.startsWith('ey') && !Buffer.from(svc.key.split('.')[1] || '', 'base64url').toString().includes('"anon"'))) bad.push('openTermsService.json  needs an https address and the public (publishable or anon) key, never a secret one');
/* OpenCalendar: every event needs real dates, an organizer's link and the day it was checked */
bad.push(...require('./calendar-lib.js').problems(require('../src/_data/events.json')));
if (bad.length) { console.error(`${bad.length} problems in the built site:\n - ` + bad.join('\n - ')); process.exit(1) }
console.log(`Checked ${pages.size} pages: links, sections, titles and descriptions are good. The sitemap lists ${map.length} addresses.`);
