/* Puts the site's text sizes on one shared scale. Run "node tools/type-sizes.js" after adding styles to src/css/site.css.
   It rewrites each size as var(--t-step, old size). The steps are set at the end of site.css, only for pages with "type: shared" at the top of their file;
   every other page falls back to the old size and looks as it did. Sizes already on the scale are left alone, so it is safe to run again.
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
  .replace(/font-size:([^;}!]+)/g, (s, v) => 'font-size:' + size(v.trim()))
  .replace(/([^-\w])font:([^;}]+)/g, (s, before, v) => before + 'font:' + (v.includes('var(--t-') ? v : v.replace(/clamp\([^)]*\)|(?<![\d./])\d+(?:\.\d+)?px/, size)))
  .replace(/font-weight:800\b/g, 'font-weight:var(--t-strong,800)')
  .replace(/line-height:(1\.0\d)\b/g, 'line-height:var(--t-tight,$1)')
  .replace(/letter-spacing:(-\.0(?:3|4|25|28|45|55)em)/g, 'letter-spacing:var(--t-track,$1)');

module.exports = { convert, size };
if (require.main === module) {
  const file = path.join(__dirname, '..', 'src/css/site.css'), css = fs.readFileSync(file, 'utf8'), at = css.indexOf('/* Shared text sizes');
  const next = convert(at < 0 ? css : css.slice(0, at)) + (at < 0 ? '' : css.slice(at));
  fs.writeFileSync(file, next);
  console.log(`${(next.match(/var\(--t-\w+,/g) || []).length} values on the shared scale`);
}
