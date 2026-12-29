/* The field presentation at /presentations/why-on-site/. One file, deck.json, holds every slide, note and source.
     node tools/build-why-deck.mjs         writes index.html (the web slides with their notes)
     node tools/build-why-deck.mjs --pdf   also prints the PDF and the cover picture, with Chrome (set CHROME to its path if it isn't found)
     node tools/build-why-deck.mjs --check fails if index.html no longer matches deck.json
   The haul-distance chart is the one on /why-openbatch/ (why-scene/haul.js), so its numbers can't drift apart. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), haul = need('../why-scene/haul.js'), ROOT = path.join(import.meta.dirname, '..'), DIR = path.join(ROOT, 'presentations/why-on-site'), PDF = 'OpenBatch-Why-On-Site.pdf';
const deck = JSON.parse(fs.readFileSync(path.join(DIR, 'deck.json'), 'utf8')), { slides, sources } = deck, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), AT = '/presentations/why-on-site/';
const ALT = { blendplant: 'A lifted supersack of material over the mobile batch plant, with a conveyor feeding a tracked buggy', completed: 'The Point Edwards pavement under white curing blankets', controls: 'The control panel on the side of the mobile plant, with a screen, numbered keys, and start and stop buttons', discharge: 'Fresh concrete falls from the black chute of the mobile plant into the white tub of a tracked buggy',
  finishing: 'The finished slab runs back between a hedge and bulk sacks toward the mobile plant, with a mason holding a long-handled tool at its edge', hauling: 'A mason drives a tracked buggy of fresh concrete along the gravel base while the crew spreads concrete ahead', jointing: 'A mason in a hard hat works a long-handled tool across the fresh slab, along a straightedge', raking: 'Masons in high-visibility vests rake fresh concrete level between wooden forms, beside a tall hedge',
  screeding: 'The Point Edwards crew screeding and edging the pavement', tipping: 'A tracked buggy tips fresh concrete between the forms while masons wait with shovels and rakes, with bulk sacks of sand along one side' };
const CREDIT = 'Photo: David Landrey / OpenBatch', FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">';
const slide = (s, i, print) => { const pic = s.photo ? `<img class="ph" src="/img/pe-${s.photo}.jpg" alt="${esc(ALT[s.photo])}"${print || !i ? '' : ' loading="lazy"'}>` : '', H = i ? 'h2' : 'h1', two = c => `<div><h3>${esc(s.h1)}</h3><p>${esc(s.p1)}</p></div>${s.hm ? `<div><h3>${esc(s.hm)}</h3><p>${esc(s.pm)}</p></div>` : ''}<div><h3>${esc(s.h2)}</h3><p>${esc(s.p2)}</p></div>`;
  let b = `<${H}>${esc(s.title)}</${H}>`;
  if (s.kind === 'cover') b = `<div class="cv"><img class="logo" src="logo.png" alt="OpenBatch"><${H}>${esc(s.title)}</${H}><p>${esc(s.lead)}</p><small>${esc(s.date)}</small></div>${pic}`;
  if (s.kind === 'photo') b += `<div class="split"><div class="txt${s.hm ? ' three' : ''}">${two()}</div>${pic}</div>`;
  if (s.kind === 'pair') b += `<div class="two">${two()}</div><p class="take">${esc(s.take)}</p>`;
  if (s.kind === 'hero') b += `<strong class="big">${esc(s.big)}</strong><p class="lg">${esc(s.p1)}</p><p>${esc(s.p2)}</p>`;
  if (s.kind === 'chart') b += `<div class="model"><div class="plot"${print ? '' : ' id="plot"'}>${haul.chart({ w: 720, h: 420, miles: 15, size: 16, marker: !print }).svg}</div><div><h3>${esc(s.h1)}</h3><p>${esc(s.p1)}</p><p class="take">${esc(s.take)}</p>${print ? '' : `<div class="try" hidden><label for="miles">Ready-mix haul, one way <output id="dist">15 miles</output></label><input type="range" id="miles" min="0" max="90" value="15" step="1"><p id="cmp" aria-live="polite">${haul.words(15)}</p></div>`}</div></div>`;
  if (s.kind === 'close') b += `<div class="split"><div class="txt"><h3>${esc(s.h1)}</h3><p>${esc(s.p1)}</p><a href="https://${esc(s.link)}">${esc(s.link)}</a></div>${pic}</div>`;
  const foot = [s.source && `<span>${esc(s.source.replace(/\.?$/, '.'))}</span>`, pic && `<span>${CREDIT}</span>`].filter(Boolean).join(' ');
  return `<section class="${s.kind}" aria-label="${esc(s.title)}"><div class="sheet">${b}<footer>${foot}</footer></div></section>` };
const cite = k => { const s = sources[k]; return s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.text)}</a>` : esc(s.text) };
const note = (s, i) => `<article id="n${i + 1}"><h2>${i + 1}. ${esc(s.title)}</h2><p>${esc(s.notes)}</p><h3>Sources</h3><ul>${[...s.refs].map(k => `<li>${cite(k)}</li>`).join('')}</ul></article>`;
const web = `<!doctype html>
<!-- Made by tools/build-why-deck.mjs from deck.json. Change deck.json, not this file. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}: field presentation | OpenBatch</title>
<meta name="description" content="Seventeen slides on what changes when concrete is mixed beside the pour, with speaker notes, sources and a PDF to download."><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">${FONT}<link rel="stylesheet" href="vendor/reveal.css"><link rel="stylesheet" href="deck.css"></head><body>
<main><div class="reveal"><div class="slides">
${slides.map((s, i) => slide(s, i)).join('\n')}
</div></div></main>
<nav aria-label="Slides" hidden><button id="prev" type="button" aria-label="Previous slide">←</button><span id="index" aria-live="polite"></span><button id="next" type="button" aria-label="Next slide">→</button><button id="notes" type="button">Notes and sources</button><a href="${PDF}" download>PDF</a><button id="full" type="button">Full screen</button><a class="home" href="/why-openbatch/#slides" target="_top">Why OpenBatch</a></nav>
<dialog id="panel" aria-label="Notes and sources"><button id="shut" type="button">Close</button><div id="here"></div></dialog>
<div id="all"><h2 class="nt">Speaker notes and sources</h2>
${slides.map(note).join('\n')}
</div>
<script src="vendor/reveal.js"></script><script src="/why-scene/sums.js"></script><script src="/why-scene/haul.js"></script><script src="deck.js"></script></body></html>
`;
const order = Object.keys(sources).map(k => ({ ...sources[k], on: slides.flatMap((s, i) => s.refs.includes(k) ? [i + 1] : []) })), half = Math.ceil(order.length / 2);
const refs = [order.slice(0, half), order.slice(half)].map((l, i) => `<section class="refs"><div class="sheet"><h2>Sources and further reading</h2><i class="of">${i + 1} of 2</i><p>Pick a reference to open it. The slide numbers show where it applies.</p><ol>${l.map(s => `<li><div><b>${s.url ? `<a href="${esc(s.url)}">${esc(s.text)}</a>` : esc(s.text)}</b><span>Slide${s.on.length > 1 ? 's' : ''} ${s.on.join(', ')}</span></div>${s.url ? `<a class="op" href="${esc(s.url)}">Open source</a>` : '<em>In-house brief</em>'}</li>`).join('')}</ol><footer>OpenBatch, December 2026. Point Edwards photography: David Landrey / OpenBatch</footer></div></section>`);
const print = `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${AT}"><title>${esc(deck.title)}</title>${FONT}<link rel="stylesheet" href="deck.css"></head><body class="print">${slides.map((s, i) => slide(s, i, true)).join('')}${refs.join('')}</body></html>`;
const file = path.join(DIR, 'index.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(file, 'utf8') !== web) { console.error('presentations/why-on-site/index.html is older than deck.json. Run: node tools/build-why-deck.mjs --pdf'); process.exit(1) } console.log(`${slides.length} slides match deck.json.`); process.exit() }
fs.writeFileSync(file, web);
if (process.argv.includes('--pdf')) {
  const { chromium } = await import('playwright-core'), TYPE = { css: 'text/css', js: 'text/javascript', jpg: 'image/jpeg', png: 'image/png' };
  const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/print') return r.writeHead(200, { 'content-type': 'text/html' }).end(print); const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) }).listen(0); await new Promise(r => server.once('listening', r));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, ignoreHTTPSErrors: true }); await p.goto(`http://localhost:${server.address().port}/print`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(DIR, 'cover.jpg'), type: 'jpeg', quality: 84 }); await p.pdf({ path: path.join(DIR, PDF), width: '1280px', height: '720px', printBackground: true, tagged: true, outline: true }); await b.close(); server.close();
}
console.log(`${slides.length} slides written${process.argv.includes('--pdf') ? ', with the PDF' : ''}.`);
