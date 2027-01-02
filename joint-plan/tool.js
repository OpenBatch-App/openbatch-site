/* OpenBatch JointPlan (/joint-plan/): a contraction joint layout for a rectangular slab on the ground. Sums and rules: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  const clock = (t, h) => { const [a, b] = t.split(':').map(Number), m = (a * 60 + b + h * 60) % 1440, H = Math.floor(m / 60), day = a * 60 + b + h * 60 >= 1440 ? ' the next day' : ''; return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}${day}`; };
  const render = (v, { metric, say, show, name, num }) => {
    const r = M.joints({ length: v.L, width: v.W, thick: v.T, times: +v.times, cap: v.cap || undefined, metric });
    if (r.panels > 20000) return { kind: 'none', stale: true, head: 'That’s too many panels to draw', say: 'Check the slab’s size, thickness and spacing limit.', lines: [] };
    const box = $('jpPic'), w = Math.max(260, box.clientWidth || 640); box.innerHTML = D.plan(r, v.L, v.W, { w, h: Math.min(460, Math.max(150, w * Math.min(.72, v.W / v.L) + 46)), labels: [say('ft', v.L), say('ft', v.W)] });
    $('jpSpace').textContent = say('ft', r.limit, 1); $('jpPanels').textContent = num(r.panels); $('jpCut').textContent = say('ft', r.cut, 0); $('jpDepth').textContent = say('in', r.depth); $('jpAcross').textContent = num(r.across); $('jpAlong').textContent = num(r.along);
    $('jpSaw').textContent = v.done ? `Usually between ${clock(v.done, 4)} and ${clock(v.done, 12)}, at least ${say('in', r.depth)} deep.` : `Usually 4 to 12 hours after finishing, at least ${say('in', r.depth)} deep.`;
    $('jpEarly').textContent = v.done ? `Usually between ${clock(v.done, 1)} and ${clock(v.done, 4)}, at least ${say('in', r.early)} deep.` : `Usually 1 to 4 hours after finishing, at least ${say('in', r.early)} deep.`;
    $('jpPour').href = `/pour-count/#${metric ? 'u=si&' : ''}p=slab,${+v.L.toFixed(4)},${+v.W.toFixed(4)},${+v.T.toFixed(4)},1`;
    const size = `${show('ft', r.px, metric ? 2 : 1)} by ${say('ft', r.py, metric ? 2 : 1)}`, why = { times: `${v.times} times the slab’s thickness`, top: `the ${metric ? '4.5 m' : '15 ft'} limit, which comes before ${v.times} times the thickness`, cap: 'the limit you entered' }[r.rule];
    return { kind: 'yes', head: r.panels === 1 ? 'One panel, with no joints inside it' : `${num(r.panels)} panels, each ${size}`, say: `Joints can be up to ${say('ft', r.limit, 1)} apart, from ${why}.`, lines: [`Slab: ${say('ft', v.L)} by ${say('ft', v.W)}, ${say('in', v.T)} thick`, `Joints across the length: ${r.across}. Joints along the length: ${r.along}`, `Total length to cut: ${say('ft', r.cut, 0)}, ${say('in', r.depth)} deep`] };
  };
  window.OBW.start({ form, render });
})();
