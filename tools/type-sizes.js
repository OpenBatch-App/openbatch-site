/* Puts the site's text sizes on one shared scale. Run "node tools/type-sizes.js" after adding styles to src/css/site.css or a page.
   It rewrites each size as var(--t-step, old size). The steps are set at the end of site.css, and every page uses them;
   a page with type: "" at the top of its file falls back to the old sizes and looks as it did. Sizes already on the scale are left alone, so it is safe to run again.
   "node tools/type-sizes.js --check" changes nothing and lists what is off the scale; the build runs it.
   Sizes under 12px (lettering inside drawings) and over 62px (the largest titles) keep their own value. */
const fs = require('node:fs'), path = require('node:path');

const fixed = n => n < 12 ? null : n <= 14.5 ? 'note' : n <= 15.5 ? 'small' : n <= 16.5 ? 'ui' : n <= 17.5 ? 'body' : n <= 21 ? 'card' : n <= 25 ? 'sub' : n <= 34 ? 'section' : n <= 46 ? 'title' : n <= 58 ? 'display' : null;
const fluid = (min, max) => min < 17 || max > 62 ? null : max <= 22 && min <= 19 ? 'lead' : max <= 27 ? 'sub' : max <= 34 ? 'section' : max <= 48 ? 'title' : 'display';
const size = v => {
  const px = /^([\d.]+)px$/.exec(v), cl = /^clamp\(([\d.]+)px,[^,]+,([\d.]+)px\)$/.exec(v);
  const step = px ? fixed(+px[1]) : cl ? fluid(+cl[1], +cl[2]) : null;
  return step ? `var(--t-${step},${v})` : v;
};
const convert = css => css
  .replace(/font-size:([^;}!"]+)/g, (s, v) => 'font-size:' + size(v.trim()))
  .replace(/([^-\w])font:([^;}]+)/g, (s, before, v) => before + 'font:' + (v.includes('var(--t-') ? v : v.replace(/clamp\([^)]*\)|(?<![\d./])\d+(?:\.\d+)?px/, size)))
  .replace(/font-weight:800\b/g, 'font-weight:var(--t-strong,800)')
  .replace(/line-height:(1\.0\d)\b/g, 'line-height:var(--t-tight,$1)')
  .replace(/letter-spacing:(-\.0(?:3|4|25|28|45|55)em)/g, 'letter-spacing:var(--t-track,$1)');

/* Places that hold sizes: the stylesheet up to its scale block, the style lines in pages, and the two apps with their own small scale. */
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pages = () => fs.readdirSync(path.join(root, 'src/pages'), { recursive: true }).map(f => 'src/pages/' + f.replaceAll('\\', '/')).filter(f => /\.(html|njk)$/.test(f)).sort();
const head = css => { const at = css.indexOf('/* Shared text sizes'); return at < 0 ? css : css.slice(0, at); };
const FONTS = ['Noto Sans', 'Noto Sans Fallback', 'Noto Sans Mono', 'Newsreader', 'Newsreader Fallback'];

/* Says, line by line, what is off the scale. In the two apps a line can keep a size of its own with a note: "own size: why". */
const check = (file, text) => {
  const out = [], app = /^(map|platform)\//.test(file), say = (i, m) => out.push(`${file}:${i + 1}  ${m}`);
  text.split('\n').forEach((line, i) => {
    if (!app && convert(line) !== line) say(i, 'text size, weight or spacing is not on the shared scale');
    if (app && !/own size:/.test(line)) for (const m of line.matchAll(/font(?:-size)?:[^;}"]*?(?<![-\w.])(\d+(?:\.\d+)?)px|fontSize:\s*(\d+)/g)) if (+(m[1] || m[2]) >= 12) say(i, `${m[1] || m[2]}px is not a step; use var(--t-...)`);
    for (const m of line.matchAll(/font(?:-family)?:([^;}]*)/g)) for (const q of m[1].matchAll(/"([^"]+)"/g)) if (/^[A-Z][\w ]+$/.test(q[1]) && !FONTS.includes(q[1])) say(i, `"${q[1]}" is not one of the site's fonts`);
    if (/^type: *(""|'')/.test(line)) say(i, 'this page is switched off the shared scale');
  });
  return out;
};
const checkAll = () => [
  ...check('src/css/site.css', head(read('src/css/site.css'))),
  ...[...pages(), 'map/index.html', 'platform/index.html', 'platform/app.js'].flatMap(f => check(f, read(f)))
];

module.exports = { convert, size, check, checkAll };
if (require.main === module) {
  if (process.argv.includes('--check')) {
    const bad = checkAll();
    if (bad.length) { console.error(`${bad.join('\n')}\n\n${bad.length} ${bad.length === 1 ? 'place is' : 'places are'} off the shared text sizes. Run "node tools/type-sizes.js" to fix pages and site.css. In map/ and platform/, use the steps at the top of index.html.`); process.exit(1); }
    console.log('Text sizes: everything is on the shared scale.');
  } else {
    const css = read('src/css/site.css'), top = head(css), next = convert(top) + css.slice(top.length);
    fs.writeFileSync(path.join(root, 'src/css/site.css'), next);
    for (const f of pages()) { const was = read(f), now = convert(was); if (now !== was) fs.writeFileSync(path.join(root, f), now); }
    console.log(`${(next.match(/var\(--t-\w+,/g) || []).length} values on the shared scale`);
  }
}
