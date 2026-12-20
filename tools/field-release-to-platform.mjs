#!/usr/bin/env node
/*
  Converts a released Field Record pour into OpenBatch Platform records, so field data is never retyped.

  Input:  a public release JSON (schema openbatch.field-record.public/1), from the pilot service
          (GET /api/projects/:id/export?scope=public&pour=...) or from Export > Public JSON in the app.
  Output: data/src/field-releases/<pour>-v<version>.json with platform measurements and review items in
          the same shape as data/src/platform-records.json (numbers numeric; status, note, source separate).

  Usage:
    node tools/field-release-to-platform.mjs release.json            print the records
    node tools/field-release-to-platform.mjs release.json --write    write data/src/field-releases/...
    node tools/field-release-to-platform.mjs release.json --check    validate only; exit 1 on problems

  Refuses sample (demo) data and anything that is not a release. It does not change data/ob-ds-pe1.json:
  adding a field release to the public dataset is a separate, approved step (see field-app/README.md).
*/
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toPlatformRecords, PRIVATE_FIELDS } from '../field-app/core/model.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function validateRelease(rel) {
  const errs = [];
  if (!rel || rel.schema !== 'openbatch.field-record.public/1') errs.push('Not a Field Record public release (schema openbatch.field-record.public/1).');
  if (rel && rel.sample) errs.push('Sample (demo) data is never converted into project records.');
  if (rel && !rel.releasedAt) errs.push('No releasedAt: only a released pour can be converted.');
  if (rel && !Array.isArray(rel.figures)) errs.push('No figures in the release.');
  const text = JSON.stringify(rel || {});
  for (const k of PRIVATE_FIELDS) if (text.includes(`"${k}":`)) errs.push(`Private field "${k}" present; the release was not redacted.`);
  return errs;
}

export function validateRecords(out) {
  const errs = [];
  const ids = new Set();
  for (const m of out.measurements) {
    if (ids.has(m.id)) errs.push('Duplicate measurement id ' + m.id); ids.add(m.id);
    if (typeof m.value !== 'number' || !isFinite(m.value)) errs.push(`${m.id}: value must be a number, not ${JSON.stringify(m.value)}`);
    if (!m.unit) errs.push(`${m.id}: unit missing`);
    if (!m.status) errs.push(`${m.id}: status missing`);
    if (m.status !== 'verified' && !m.note) errs.push(`${m.id}: an unverified figure needs a note`);
  }
  return errs;
}

export function convert(rel) {
  const errs = validateRelease(rel);
  if (errs.length) return { errs };
  const out = toPlatformRecords(rel);
  const e2 = validateRecords(out);
  return { errs: e2, out };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node tools/field-release-to-platform.mjs release.json [--write|--check]'); process.exit(2); }
  const rel = JSON.parse(readFileSync(file, 'utf8'));
  const { errs, out } = convert(rel);
  if (errs.length) { console.error(errs.map(e => '✗ ' + e).join('\n')); process.exit(1); }
  if (process.argv.includes('--check')) { console.log(`✓ ${out.measurements.length} measurements, ${out.reviews.length} review items`); process.exit(0); }
  if (process.argv.includes('--write')) {
    const dest = join(ROOT, 'data', 'src', 'field-releases', `${String(out.source.pour).replace(/[^\w-]+/g, '-')}-v${out.source.version}.json`);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
    console.log('Wrote ' + dest);
  } else console.log(JSON.stringify(out, null, 1));
}
