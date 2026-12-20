#!/usr/bin/env node
/*
  Offline link check for the static site. No network: every relative link, script, stylesheet,
  image and service-worker asset must exist in the repository, and every site route that the
  Field Record app or the Platform links to must exist in the site router.

  Usage: node tools/check-links.mjs        exit 1 if anything is broken
*/
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bad = [];
const checked = { files: 0, links: 0, routes: 0 };

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (n.startsWith('.') || n === 'node_modules' || n === 'data' && dir.endsWith('field-server')) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (!p.includes(join('vendor', 'tesseract'))) walk(p, out); }
    else if (/\.(html|css|webmanifest)$/.test(n) || /(field-app|platform)\/.*\.js$/.test(p) && !p.includes('vendor')) out.push(p);
  }
  return out;
}

const routerSrc = readFileSync(join(ROOT, 'index.html'), 'utf8');
const pages = (routerSrc.match(/const PAGES=\[([^\]]+)\]/) || [, ''])[1].split(',').map(s => s.replace(/['"\s]/g, '')).filter(Boolean);
if (!pages.length) bad.push('index.html: could not read the site router (const PAGES=[...])');

function checkRef(file, ref) {
  if (!ref || /^(https?:|mailto:|tel:|data:|blob:|javascript:|#|\/\/)/i.test(ref) || ref.includes('${')) return;
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return;
  checked.links++;
  const target = clean.startsWith('/') ? join(ROOT, clean) : resolve(dirname(file), clean);
  const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
  if (!ok) bad.push(`${relative(ROOT, file)}: missing ${ref}`);
}

for (const f of walk(ROOT)) {
  checked.files++;
  const s = readFileSync(f, 'utf8');
  if (/\.html$/.test(f)) for (const m of s.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) checkRef(f, m[1]);
  if (/\.css$/.test(f)) for (const m of s.matchAll(/url\(["']?([^"')]+)["']?\)/g)) checkRef(f, m[1]);
  if (/\.webmanifest$/.test(f)) for (const m of s.matchAll(/"src"\s*:\s*"([^"]+)"/g)) checkRef(f, m[1]);
  // Site routes used from the app and the platform, e.g. SITE + '#/field' or href="../#/constructability"
  if (/(field-app|platform)/.test(f)) for (const m of s.matchAll(/(?:SITE\s*\+\s*'|\.\.\/)#\/([a-z0-9-]+)/g)) {
    checked.routes++;
    if (!pages.includes(m[1]) && m[1] !== 'partners') bad.push(`${relative(ROOT, f)}: route #/${m[1]} is not in the site router`);
  }
  // Platform module anchors used by Field Record, e.g. platform/#lab
  if (/field-app/.test(f)) for (const m of s.matchAll(/platform\/#([a-z]+)/g)) {
    checked.routes++;
    const nav = readFileSync(join(ROOT, 'platform', 'app.js'), 'utf8');
    if (!new RegExp(`\\['${m[1]}',`).test(nav)) bad.push(`${relative(ROOT, f)}: platform module #${m[1]} does not exist`);
  }
}

// Service worker shell: every precached file must exist, or install fails on a phone.
const sw = readFileSync(join(ROOT, 'field-app', 'sw.js'), 'utf8');
const shell = JSON.parse((sw.match(/const SHELL = (\[[^\]]+\])/) || [, '[]'])[1].replace(/'/g, '"'));
for (const s of shell) { checked.links++; if (s !== './' && !existsSync(join(ROOT, 'field-app', s))) bad.push(`field-app/sw.js: SHELL lists missing ${s}`); }
// OCR engine files the worker asks for.
for (const f of ['tesseract.min.js', 'worker.min.js', 'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js', 'lang/eng.traineddata.gz']) {
  checked.links++; if (!existsSync(join(ROOT, 'field-app', 'vendor', 'tesseract', f))) bad.push('field-app/vendor/tesseract: missing ' + f);
}

console.log(`Checked ${checked.files} files, ${checked.links} links, ${checked.routes} routes.`);
if (bad.length) { console.error(bad.map(b => '✗ ' + b).join('\n')); process.exit(1); }
console.log('✓ No broken links.');
