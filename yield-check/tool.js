/* OpenBatch YieldCheck (/yield-check/): the volume a batch made, from its weights and the fresh density. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, form = $('wkForm'); if (!form) return;
  const HOW = { test: 'measured with ASTM C138', said: 'reported by the producer or lab', guess: 'assumed, so this is an estimate' };
  const render = (v, { say, num }) => {
    const mats = ['cem', 'scm', 'st', 'sa', 'wa', 'ot'].map(k => v[k] ?? 0), dens = [v.d1, v.d2, v.d3].filter(d => d !== null); if (!mats.some(Boolean)) return { kind: 'none', stale: true, head: 'Enter the batch weights', say: 'Copy them from the ticket, or put one total for everything in the last box.', lines: [] };
    const r = M.made({ mats, dens, want: v.want, cm: mats[0] + mats[1] }), near = r.diff !== null && Math.abs(r.diff) < .005, less = r.diff < 0;
    $('ycTotal').textContent = say('lb', r.total); $('ycDen').textContent = say('den', r.density); $('ycCm').textContent = mats[0] + mats[1] ? say('lbyd', r.cm) : 'Needs cement'; $('ycDiff').textContent = r.diff === null ? 'Needs an order' : near ? 'None' : `${less ? '−' : '+'}${say('yd3', Math.abs(r.diff))}`; $('ycPct').textContent = r.pct === null ? 'Needs an order' : `${num(r.pct + 100, 1)}%`; $('ycFt').textContent = `${num(r.ft3, 1)} ft³`;
    const top = Math.max(r.yd3, v.want || 0), row = (t, n, c) => `<li><span>${t}</span><b>${say('yd3', n)}</b><i style="--w:${(n / top * 100).toFixed(2)}%;--c:${c}"></i></li>`;
    $('ycPic').innerHTML = `<ul class="wk-rows">${row('This batch made', r.yd3, '#BDEB73')}${v.want ? row('Ordered', v.want, 'light-dark(#2F665C,#5F958B)') : ''}</ul>`;
    const gap = r.diff === null ? 'Add the amount ordered to see the difference.' : near ? `That matches the ${say('yd3', v.want)} ordered.` : `That’s ${say('yd3', Math.abs(r.diff))}, or ${num(Math.abs(r.pct), 1)}%, ${less ? 'less' : 'more'} than the ${say('yd3', v.want)} ordered.`;
    return { kind: 'yes', head: `${say('yd3', r.yd3)} ${v.how === 'guess' ? 'estimated' : 'from this batch'}`, say: `${gap} The density was ${HOW[v.how]}.${v.how === 'test' && dens.length < 3 ? ' ASTM C94 uses the average of three loads.' : ''}`, lines: [`Everything batched: ${say('lb', r.total)}`, `Fresh density: ${say('den', r.density)}, ${HOW[v.how]}, ${dens.length === 1 ? 'one reading' : `average of ${dens.length}`}`, ...(r.diff === null ? [] : [`Ordered: ${say('yd3', v.want)}. Difference: ${near ? 'none' : `${less ? '−' : '+'}${say('yd3', Math.abs(r.diff))} (${num(r.pct, 1)}%)`}`])] };
  };
  window.OBW.start({ form, render });
})();
