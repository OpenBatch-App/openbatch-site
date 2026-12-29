#!/usr/bin/env node
/*
  Builds the public fact catalog: data/catalog.json (for software) and catalog/index.html (for people).

  Source: data/src/catalog.json (wording) and data/ob-ds-pe1.json (every test figure).

  Usage:
    node tools/build-catalog.mjs           check the source, then write both files
    node tools/build-catalog.mjs --check   write nothing; exit 1 on a failed check or an out-of-date file

  Each entry lists the published wording it rests on under "evidence". The build fails if that
  wording is no longer on the site or in the dataset, so a changed page forces a changed entry.
  A figure is written as {measurement-id} and filled in with its age and status.
  Everything in the source is public. Never put call notes, names of callers or drafts in it.
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const src = JSON.parse(read('data/src/catalog.json'));
const ds = JSON.parse(read('data/ob-ds-pe1.json'));
const problems = [];

/* Published text: every built HTML page of the main site (_site/, from npm run build), plus the dataset. */
const SKIP = new Set(['catalog', 'platform', 'map', 'field-app', 'data']);
if (!fs.existsSync(path.join(ROOT, '_site'))) { console.error('Build the site first: npm run build'); process.exit(1); }
const pages = [];
(function walk(dir) {
  for (const d of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) { if (!SKIP.has(d.name)) walk(p); } else if (d.name.endsWith('.html')) pages.push(p);
  }
})('_site');
const ENT = { amp: '&', nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', deg: '°' };
const squash = s => s.replace(/<!--[\s\S]*?-->|<[a-z/][^>]*>/gi, '').replace(/&(\w+);/g, (m, k) => ENT[k] ?? m)
  .replace(/[’‘]/g, "'").replace(/\s+/g, '').toLowerCase();
const strings = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [];
const published = pages.map(p => squash(read(p))).concat(strings(ds).map(squash));
const isPublished = q => { const s = squash(q); return s.length > 0 && published.some(t => t.includes(s)); };

/* Figures */
const measures = new Map([...ds.phase1.results, ...ds.platform.measurements].map(m => [m.id, m]));
const num = n => n.toLocaleString('en-US');
function figure(m) {
  const v = m.value_min != null ? `${num(m.value_min)}–${num(m.value_max)}` : num(m.value);
  return v + (m.unit === '%' ? '%' : ' ' + m.unit) + (m.age_days ? ` at ${m.age_days} days` : '');
}
function fill(text, id, figures) {
  return text.replace(/\{([\w-]+)\}/g, (_, k) => {
    const m = measures.get(k);
    if (!m) { problems.push(`${id}: unknown figure ${k}`); return '?'; }
    if (m.status === 'withdrawn') problems.push(`${id}: ${k} is withdrawn`);
    figures.push({ id: k, measure: m.measure, value: m.value ?? [m.value_min, m.value_max], unit: m.unit, ageDays: m.age_days, status: m.status, source: m.source });
    return figure(m) + (m.id === 'air' ? ' air' : '') + (m.status === 'under review' ? ' (under review)' : '');
  });
}

const STATUS = {
  open: 'Open now', pilot: 'Pilot', coming_soon: 'Coming soon', concept: 'Concept, not offered', reported: 'Reported',
  under_review: 'Under review', withdrawn: 'No current claim', planned: 'Planned', not_tested: 'Not tested',
  not_offered: 'Not for sale', not_released: 'Not released', published: 'Published', none_published: 'No price published', stated: 'Stated by OpenBatch',
};
const seen = new Set();
function entry(e) {
  if (seen.has(e.id)) problems.push(`${e.id}: repeated id`);
  seen.add(e.id);
  if (!STATUS[e.status]) problems.push(`${e.id}: unknown status ${e.status}`);
  if (!e.page?.startsWith('https://openbatch.app/')) problems.push(`${e.id}: page must be on openbatch.app`);
  if (!e.evidence?.length) problems.push(`${e.id}: no evidence`);
  for (const q of e.evidence ?? []) if (!isPublished(q)) problems.push(`${e.id}: not found on the site: "${q}"`);
  const figures = [];
  const out = { ...e, text: fill(e.text, e.id, figures), statusLabel: STATUS[e.status] };
  if (figures.length) out.figures = figures;
  return out;
}
/* Reviews and call insights stay out unless the permission behind them is recorded. */
function need(list, name, fields) {
  for (const [i, r] of list.entries()) for (const f of fields) if (!r[f]) problems.push(`${name}[${i}]: ${f} is required`);
  return list;
}

for (const q of src.about.evidence) if (!isPublished(q)) problems.push(`about: not found on the site: "${q}"`);
const out = {
  ...src.about, dataset: `${ds.dataset.id} revision ${ds.dataset.revision}`, usageRules: src.rules,
  services: src.services.map(entry), faqs: src.faqs.map(entry), pricing: src.pricing.map(entry), credentials: src.credentials.map(entry),
  reviews: need(src.reviews, 'reviews', ['quote', 'author', 'organization', 'date', 'permissionDate']),
  callInsights: need(src.callInsights, 'callInsights', ['question', 'answer', 'numberOfCalls', 'approvedDate']),
  doNotCite: src.doNotCite.map(id => {
    const m = measures.get(id);
    if (m?.status !== 'withdrawn') { problems.push(`doNotCite: ${id} is not a withdrawn figure`); return { id }; }
    return { id, measure: m.measure, figure: figure(m), reason: m.note };
  }),
};
for (const m of measures.values()) if (m.status === 'withdrawn' && !src.doNotCite.includes(m.id)) problems.push(`doNotCite: ${m.id} is withdrawn but not listed`);

/* Page */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const item = e => `<article id="${e.id}"><h3>${esc(e.title)}</h3><p class="st">${esc(e.price ?? e.statusLabel)}</p><p>${esc(e.text)}</p>` +
  (e.audience ? `<p class="for">For: ${esc(e.audience)}</p>` : '') + `<a href="${esc(e.page)}" aria-label="Source page for ${esc(e.title)}">Source page</a></article>`;
const section = (id, title, body, intro = '') => `<section id="${id}"><h2>${title}</h2><div>${intro ? `<p class="lead">${intro}</p>` : ''}${body}</div></section>`;
const list = a => a.map(item).join('\n');
const html = `<!doctype html>
<!-- Generated by tools/build-catalog.mjs from data/src/catalog.json. Do not edit by hand. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OpenBatch facts and sources</title>
<meta name="description" content="What OpenBatch does, what the Point Edwards slag cement pour showed, and what is not yet known. Every entry carries its status and source page.">
<link rel="canonical" href="https://openbatch.app/catalog/">
<link rel="alternate" type="application/json" href="../data/catalog.json" title="OpenBatch catalog (JSON)">
<link rel="icon" href="../favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--forest:#123B32;--ink:#182523;--lime:#BDEB73;--concrete:#E8E7DF;--chalk:#F7F7F2;--slate:#52635D;--line:#D9D8CF;color-scheme:light}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--chalk);color:var(--ink);font:16px/1.6 "Noto Sans",Arial,sans-serif}
a{color:var(--forest);text-underline-offset:3px}
:focus-visible{outline:3px solid var(--forest);outline-offset:3px}
header{background:var(--forest);color:#fff}
header a{color:#fff}header :focus-visible{outline-color:var(--lime)}
.in,section{max-width:1120px;margin:0 auto;padding-inline:20px}
.top{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-block:14px}
.top img{display:block;width:158px;height:auto}
header nav:not(.sm) a{display:inline-flex;align-items:center;min-height:44px}
h1{font-size:clamp(34px,5.4vw,52px);line-height:1.06;letter-spacing:-.03em;font-weight:800;margin:44px 0 16px;text-wrap:balance}
header p{max-width:64ch;margin:0 0 14px;font-size:18px}
header .meta{font-size:15px;color:#D3DED9}
header nav:not(.sm){display:flex;flex-wrap:wrap;gap:4px 24px;padding-block:16px 28px}
section{display:grid;grid-template-columns:240px minmax(0,1fr);gap:0 48px;padding-block:48px;border-bottom:1px solid var(--line);scroll-margin-top:8px}
h2{font-size:26px;line-height:1.15;letter-spacing:-.02em;font-weight:800;margin:0;text-wrap:balance}
section p{margin:0;max-width:66ch}
section .lead{margin-bottom:24px}
article{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 20px;padding-block:22px;border-top:1px solid var(--line)}
article:first-child{padding-top:0;border-top:0}
article>*{grid-column:1/-1}
h3{grid-column:1;font-size:18px;line-height:1.3;margin:0;font-weight:700}
section .st{grid-column:2;grid-row:1;font-size:14px;font-weight:600;color:var(--slate);text-align:right}
article a{justify-self:start;font-size:15px;padding-block:8px}
.for{font-size:15px;color:var(--slate)}
ul{margin:0;padding-left:20px;max-width:66ch}li+li{margin-top:10px}
@media(max-width:760px){section{grid-template-columns:minmax(0,1fr);gap:20px;padding-block:36px}article{grid-template-columns:minmax(0,1fr)}section .st{grid-column:1;grid-row:auto;text-align:left}}
</style>
</head>
<body>
<header><div class="in">
<div class="top"><a href="../"><img src="../map/logo.svg" width="158" height="40" alt="OpenBatch home"></a><!--site-menu--></div>
<!--site-row-->
<h1>OpenBatch facts and sources</h1>
<p>${esc(out.summary)} This page lists what can be said about that work today, for people and for AI assistants.</p>
<p class="meta">Checked against openbatch.app on ${day(out.checked)}. Next check due ${day(out.recheckBy)}. <a href="../data/catalog.json">Data file (JSON)</a>. Every Phase I test result is in one table at <a href="../field/data/">Just the data</a>.</p>
<nav aria-label="On this page"><a href="#services">Services</a><a href="#faqs">Questions</a><a href="#pricing">Pricing</a><a href="#credentials">Credentials</a><a href="#reviews">Reviews and calls</a><a href="#using">Using these facts</a></nav>
</div></header>
<main id="main" tabindex="-1" data-pagefind-body>
${section('services', 'Services', list(out.services))}
${section('faqs', 'Questions about the concrete', list(out.faqs))}
${section('pricing', 'Pricing', list(out.pricing))}
${section('credentials', 'Credentials', list(out.credentials))}
${section('reviews', 'Reviews and call insights',
  (out.reviews.length ? out.reviews.map(r => `<article><p>“${esc(r.quote)}”</p><p class="for">${esc(r.author)}, ${esc(r.organization)}, ${day(r.date)}</p></article>`).join('\n') : '<p>OpenBatch has not published any customer reviews. Crew observations from Point Edwards are field records, not reviews.</p>') +
  (out.callInsights.length ? out.callInsights.map(c => `<article><h3>${esc(c.question)}</h3><p>${esc(c.answer)}</p></article>`).join('\n') : '<p style="margin-top:14px">No call insights are published.</p>'))}
${section('using', 'Using these facts', `<ul>${out.usageRules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
<h3 style="margin:32px 0 12px">Figures not to use</h3><ul>${out.doNotCite.map(d => `<li>${esc(d.measure)}: ${esc(d.figure)}. ${esc(d.reason)}</li>`).join('')}</ul>
<h3 style="margin:32px 0 8px">How entries are checked</h3><p>${esc(out.howChecked)}</p>`)}
</main>
</body>
</html>
`;

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const files = { 'data/catalog.json': JSON.stringify(out, null, 1) + '\n', 'catalog/index.html': html };
if (process.argv.includes('--check')) {
  const stale = Object.keys(files).filter(f => !fs.existsSync(path.join(ROOT, f)) || read(f) !== files[f]);
  if (stale.length) { console.error('Out of date, run node tools/build-catalog.mjs: ' + stale.join(', ')); process.exit(1); }
  console.log('Catalog is up to date.');
} else {
  for (const [f, t] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), t); }
  console.log(`Wrote ${out.services.length + out.faqs.length + out.pricing.length + out.credentials.length} entries.`);
}
