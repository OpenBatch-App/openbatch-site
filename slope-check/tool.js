/* OpenBatch SlopeCheck (/slope-check/): fall, percent and ratio for a run. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  const render = (v, c) => {
    for (const k of ['pct', 'inft', 'ratio', 'drop']) $(`wk-${k}`).closest('label').hidden = k !== v.know;
    const value = v[v.know], none = (head, say) => ({ kind: 'none', stale: true, head, say, lines: [] }); if (value === null || (v.know === 'ratio' && value <= 0)) return none('Enter the slope you know', 'A percent, a fall or a ratio all work.');
    const r = M.slope({ length: v.len, along: v.along === 'yes', know: v.know, value }); if (!r) return none('Check the fall', 'It can’t be more than the distance along the slope.');
    const fall = c.say('in', r.fall * 12), run = c.say('ft', r.run), pct = `${c.num(r.pct, 2)}%`, ratio = r.ratio === null ? 'Level' : `1 to ${c.num(r.ratio, 1)}`, each = c.metric ? `${c.num(r.pct * 10, 1)} mm in each meter` : `${c.num(r.inft, 2)} in. in each foot`;
    $('scFall').textContent = fall; $('scPct').textContent = pct; $('scRatio').textContent = ratio; $('scEach').textContent = each.split(' in each')[0]; $('scPer').textContent = c.metric ? 'In each meter' : 'In each foot'; $('scRun').textContent = run; $('scLong').textContent = c.say('ft', r.surface);
    const pic = $('scPic'); pic.innerHTML = D.ramp(r, { w: Math.max(260, pic.clientWidth || 600), h: 200, labels: [`${run} level`, fall, `${pct} slope, drawn steeper than it is`] });
    return { kind: 'none', head: `${fall} of fall`, say: `Over ${run} level, that’s ${pct}, or ${each}.`, lines: [`Level run: ${run}`, `Along the slope: ${c.say('ft', r.surface)}`, `Fall: ${fall}`, `Slope: ${pct}, ${ratio}, ${each}`] };
  };
  window.OBW.start({ form, render });
})();
