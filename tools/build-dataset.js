#!/usr/bin/env node
/*
  Builds data/ob-ds-pe1.json, the one public dataset read by the platform at /platform/.

  Source of truth:
    - index.html   the website's embedded OB object and its public library (window.OBLIB)
    - data/src/platform-records.json   platform-only records (review items, carbon model inputs,
                                        extra measurements), which never repeat a site value

  Usage:
    node tools/build-dataset.js           write data/ob-ds-pe1.json
    node tools/build-dataset.js --check   exit 1 if data/ob-ds-pe1.json is out of date

  Needs Playwright with Chromium (used to read the site's data exactly as the browser sees it).
  The page is loaded from disk with all network requests blocked.
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'ob-ds-pe1.json');
const EXT = path.join(ROOT, 'data', 'src', 'platform-records.json');

async function readSite() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:\/\//, r => r.abort());
    await page.goto('file://' + path.join(ROOT, 'index.html'));
    await page.waitForFunction(() => typeof OB === 'object' && window.OBLIB, null, { timeout: 15000 });
    const data = await page.evaluate(() => JSON.parse(JSON.stringify({ OB, OBLIB: window.OBLIB })));
    if (errors.length) throw new Error('Site script errors: ' + errors.join('; '));
    return data;
  } finally {
    await browser.close();
  }
}

function sha(o) { return crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16); }

function validate(ds) {
  const problems = [];
  const ids = new Set(ds.phase1.results.map(r => r.id));
  for (const m of ds.platform.measurements) {
    if (ids.has(m.id)) problems.push(`platform measurement ${m.id} repeats a site measurement`);
    ids.add(m.id);
  }
  for (const r of [...ds.phase1.results, ...ds.platform.measurements]) {
    for (const k of ['value', 'value_min', 'value_max']) {
      if (k in r && r[k] !== null && typeof r[k] !== 'number') problems.push(`${r.id}.${k} is not a number`);
    }
  }
  for (const k of Object.keys(ds.platform.meta)) if (!ids.has(k)) problems.push(`meta for unknown measurement ${k}`);
  for (const rv of ds.platform.reviews) for (const ref of rv.refs) if (!ids.has(ref)) problems.push(`${rv.id} refers to unknown measurement ${ref}`);
  const rqs = new Set((ds.research.questions || []).map(q => q.id));
  for (const l of ds.platform.rqLinks) if (!rqs.has(l.rq)) problems.push(`unknown research question ${l.rq}`);
  if (problems.length) throw new Error('Dataset problems:\n - ' + problems.join('\n - '));
}

async function build() {
  const { OB, OBLIB } = await readSite();
  const ext = JSON.parse(fs.readFileSync(EXT, 'utf8'));
  const ds = {
    schema: 'openbatch-public-dataset/1',
    ...OB,
    libraryRecords: OBLIB,
    platform: ext,
    build: {
      siteDataset: OB.dataset.id,
      siteRevision: OB.dataset.revision,
      platformRevision: ext.revision,
      revision: `${OB.dataset.revision}+p${ext.revision}`,
      siteHash: sha({ OB, OBLIB }),
      platformHash: sha(ext)
    }
  };
  validate(ds);
  return ds;
}

(async () => {
  const ds = await build();
  const text = JSON.stringify(ds, null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (cur !== text) { console.error('data/ob-ds-pe1.json is out of date. Run: node tools/build-dataset.js'); process.exit(1); }
    console.log('data/ob-ds-pe1.json is current (revision ' + ds.build.revision + ').');
    return;
  }
  fs.writeFileSync(OUT, text);
  console.log('Wrote data/ob-ds-pe1.json, revision ' + ds.build.revision + ', ' + text.length + ' bytes.');
})().catch(e => { console.error(e.message); process.exit(1); });
