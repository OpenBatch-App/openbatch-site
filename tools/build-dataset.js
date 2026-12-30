#!/usr/bin/env node
/*
  Builds data/ob-ds-pe1.json, the one public dataset read by the platform at /platform/.

  Source of truth:
    - src/js/data.js and src/js/library-data.js   the website's OB object and its public library (window.OBLIB)
    - data/src/platform-records.json   platform-only records (review items, carbon model inputs,
                                        extra measurements), which never repeat a site value

  Usage:
    node tools/build-dataset.js           write data/ob-ds-pe1.json
    node tools/build-dataset.js --check   exit 1 if data/ob-ds-pe1.json is out of date
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'ob-ds-pe1.json');
const EXT = path.join(ROOT, 'data', 'src', 'platform-records.json');

function readSite() {
  const ctx = vm.createContext({ window: {} });
  for (const f of ['data.js', 'library-data.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8'), ctx, { filename: f });
  return JSON.parse(vm.runInContext('JSON.stringify({ OB, OBLIB: window.OBLIB })', ctx));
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
  /* every record has a status the platform can label; a withdrawn one says so in its review item, and is replaced only by a current one */
  const all = new Map([...ds.phase1.results, ...ds.platform.measurements].map(r => [r.id, r]));
  for (const r of all.values()) {
    const m = ds.platform.meta[r.id];
    if (!['reported', 'measured', 'calculated', 'under review', 'withdrawn', 'conflicting'].includes(r.status)) problems.push(`${r.id} has an unknown status, ${r.status}`);
    if (!m || !m.sourceId) problems.push(`${r.id} has no source record`);
    if (['under review', 'withdrawn', 'conflicting'].includes(r.status) && !ds.platform.reviews.some(v => v.id === m?.review)) problems.push(`${r.id} is ${r.status} with no review item`);
    if (m?.supersededBy && (r.status !== 'withdrawn' || !all.has(m.supersededBy) || all.get(m.supersededBy).status === 'withdrawn')) problems.push(`${r.id} has the wrong replacement, ${m.supersededBy}`);
  }
  for (const q of ds.research.questions || []) {
    if (!ds.research.stages[q.stage]) problems.push(`${q.id} has an unknown stage, ${q.stage}`);
    for (const id of q.measurementRefs || []) if (all.get(id)?.status === 'withdrawn' || !all.has(id)) problems.push(`${q.id} uses ${id}, which is withdrawn or missing`);
  }
  for (const k of Object.keys(ds.platform.meta)) if (!ids.has(k)) problems.push(`meta for unknown measurement ${k}`);
  for (const rv of ds.platform.reviews) for (const ref of rv.refs) if (!ids.has(ref)) problems.push(`${rv.id} refers to unknown measurement ${ref}`);
  const rqs = new Set((ds.research.questions || []).map(q => q.id));
  for (const l of ds.platform.rqLinks) if (!rqs.has(l.rq)) problems.push(`unknown research question ${l.rq}`);
  if (problems.length) throw new Error('Dataset problems:\n - ' + problems.join('\n - '));
}

async function build() {
  const { OB, OBLIB } = readSite();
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
