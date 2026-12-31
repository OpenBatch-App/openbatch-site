/* What OpenNews draws when the site is built: the charts in briefs (Observable Plot) and the picture shown when a brief is shared (Satori and resvg).
   Both are finished pictures, so a reader's browser loads no chart code. */
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const INK = '#182523', FOREST = '#123B32', LIME = '#BDEB73', QUIET = '#A9BCB3';

/* bars from zero, to scale, each with its value written beside it. The dark bar is the news: the one marked `now`, or the last. */
async function draw({ bars, unit, title }, width) {
  const Plot = await import('@observablehq/plot'), { document } = new JSDOM('').window, max = Math.max(...bars.map(b => b.value)), news = bars.find(b => b.now) || bars.at(-1);
  const svg = Plot.plot({
    document, width, height: bars.length * 80, marginLeft: 0, marginRight: 0, marginTop: 34, marginBottom: 0, style: { fontFamily: 'inherit', fontSize: '18px', background: 'none', color: INK },
    x: { axis: null, domain: [0, max] }, y: { axis: null, domain: bars.map(b => b.label), paddingInner: .66, paddingOuter: 0 },
    marks: [
      Plot.barX(bars, { x: 'value', y: 'label', fill: b => b === news ? FOREST : QUIET }),
      Plot.text(bars, { x: 0, y: 'label', text: b => `${b.label}: ${b.text}`, textAnchor: 'start', dy: -30, fontWeight: 600, fill: INK })
    ]
  });
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${title}. ${bars.map(b => `${b.label}: ${b.text}`).join('. ')}. ${unit}`);
  for (const g of svg.querySelectorAll('g')) g.removeAttribute('aria-label'); /* Plot labels its layers, which screen readers don't allow there */
  svg.removeAttribute('width'); svg.removeAttribute('height'); svg.querySelector('style')?.remove();
  return svg.outerHTML;
}

/* drawn twice, for a wide and a narrow screen, so the words stay readable on a phone. The page shows one. */
const chart = async c => `<div class="on-wide">${await draw(c, 640)}</div><div class="on-narrow">${await draw(c, 340)}</div>`;

const box = (style, ...children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
let fonts;
async function share(brief) {
  const mod = require('satori'), satori = mod.default || mod, { Resvg } = require('@resvg/resvg-js');
  fonts ||= [500, 600].map(weight => ({ name: 'Newsreader', weight, style: 'normal', data: fs.readFileSync(require.resolve(`@fontsource/newsreader/files/newsreader-latin-${weight}-normal.woff2`)) }));
  const svg = await satori(box({ width: 1200, height: 630, boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between', background: FOREST, color: '#fff', padding: '56px 72px', fontFamily: 'Newsreader', fontWeight: 500 },
    box({ justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: `4px solid ${LIME}`, paddingBottom: 20 }, box({ fontSize: 54, fontWeight: 600 }, 'OpenNews'), box({ fontSize: 28, color: '#D3DED9' }, 'by OpenBatch')),
    box({ fontSize: brief.title.length > 70 ? 64 : 74, lineHeight: 1.08, fontWeight: 600, letterSpacing: '-0.015em' }, brief.title),
    box({ justifyContent: 'space-between', fontSize: 28, color: '#D3DED9' }, box({}, brief.deskName), box({}, brief.day))), { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}
async function shareAll(briefs, out) {
  if (!briefs.length) return;
  fs.mkdirSync(out, { recursive: true });
  for (const b of briefs) fs.writeFileSync(path.join(out, `${b.slug}.png`), await share(b));
}
module.exports = { chart, shareAll };
