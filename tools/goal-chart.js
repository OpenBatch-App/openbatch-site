/* The columns beside "Looking for a carbon goal?" on /open-specs/, drawn to scale by Observable Plot when the site is built, so no chart code reaches the browser.
   Architecture 2030's steps: at least 45% below the industry average from 2025, 65% from 2030 and zero by 2040. The words are the list under it, one column each. */
const { JSDOM } = require('jsdom');
const STEPS = [['Industry average', 100], ['From 2025', 55], ['From 2030', 35], ['By 2040', 0]].map(([step, left]) => ({ step, left }));
module.exports = async () => {
  const Plot = await import('@observablehq/plot'), { document } = new JSDOM('').window, x = { x: 'step', insetLeft: 1, insetRight: 1 };
  const svg = Plot.plot({
    document, width: 560, height: 210, marginLeft: 0, marginRight: 0, marginTop: 4, marginBottom: 3,
    x: { axis: null, domain: STEPS.map(s => s.step), paddingInner: .34, paddingOuter: .17 }, y: { axis: null, domain: [0, 100] },
    marks: [
      Plot.barY(STEPS.slice(1), { ...x, y1: 'left', y2: 100, fill: '#123B32', fillOpacity: .06, stroke: '#7E968B', strokeDasharray: '5 5' }),
      Plot.barY(STEPS.slice(0, 3), { ...x, y1: 0, y2: 'left', fill: s => s.left === 100 ? '#A9BCB3' : '#123B32', ry2: 4 }),
      Plot.ruleY([0], { stroke: '#123B32', strokeWidth: 3 })
    ]
  });
  for (const g of svg.querySelectorAll('g')) g.removeAttribute('aria-label');
  svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.querySelector('style')?.remove();
  return svg.outerHTML;
};
