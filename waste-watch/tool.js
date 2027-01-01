/* OpenBatch WasteWatch (/waste-watch/): what was delivered against what was placed, returned and used elsewhere. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  const COLOR = ['light-dark(#2F665C,#5F958B)', '#7FB2C9', '#C9BE9F', '#E0A64E'], HOW = { est: 'estimated', plan: 'from the plan sizes', meas: 'measured in place' };
  const render = (v, { say, num }) => {
    const r = M.where({ delivered: v.del, placed: v.put, returned: v.ret, other: v.oth ?? 0 }), over = r.state === 'over', pct = n => `${num(r.share(n), 1)}%`, fate = form.querySelector('[data-k=fate]').selectedOptions[0].textContent;
    const rows = [['Placed', v.put], ['Returned', v.ret], ['Used elsewhere', v.oth ?? 0], ['Not accounted for', Math.max(0, r.left)]];
    $('wwPic').innerHTML = D.split(rows.map(([, n], i) => [n, COLOR[i]]), { w: 600, h: 60, mark: v.del });
    $('wwRows').innerHTML = rows.map(([t, n], i) => `<tr><th scope="row"><i style="background:${COLOR[i]}"></i>${t}</th><td>${i === 3 && over ? 'None' : say('yd3', n)}</td><td>${i === 3 && over ? '–' : pct(n)}</td></tr>`).join('') + `<tr><th scope="row">Delivered</th><td>${say('yd3', v.del)}</td><td>100%</td></tr>` + (v.ord === null ? '' : `<tr><th scope="row">Ordered</th><td>${say('yd3', v.ord)}</td><td>${pct(v.ord)}</td></tr>`);
    const lines = [...(v.ord === null ? [] : [`Ordered: ${say('yd3', v.ord)}`]), `Delivered: ${say('yd3', v.del)}`, `Placed: ${say('yd3', v.put)}, ${HOW[v.how]}`, `Returned: ${say('yd3', v.ret)}${v.ret ? `. ${fate}` : ''}`, ...(v.oth ? [`Used elsewhere: ${say('yd3', v.oth)}`] : []), over ? `Counted ${say('yd3', -r.left)} more than was delivered` : `Not accounted for: ${say('yd3', r.left)}`];
    if (over) return { kind: 'no', head: 'The parts add up to more than was delivered', say: `They’re ${say('yd3', -r.left)} over. Look for concrete counted twice, a missing ticket, or a placed amount worked out from rough sizes.`, lines };
    if (r.state === 'closed') return { kind: 'yes', head: 'All of it is accounted for', say: `${say('yd3', v.put)} was placed${v.ret ? ` and ${say('yd3', v.ret)} went back` : ''}.${v.how === 'meas' ? '' : ` The placed amount is ${HOW[v.how]}.`}`, lines };
    return { kind: 'none', head: `${say('yd3', r.left)} isn’t accounted for`, say: `That’s ${pct(r.left)} of what was delivered. Thicker spots, form movement, spills, a low base and rounding can all be in it, so don’t record it as waste until someone checks.`, lines };
  };
  window.OBW.start({ form, render });
})();
