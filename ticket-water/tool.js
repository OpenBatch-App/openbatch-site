/* OpenBatch TicketWater (/ticket-water/): the water in a load against its limit, from the delivery ticket. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  const render = (v, { say, num, metric, to }) => {
    const r = M.water({ cement: v.cem, batched: v.bat, truck: v.tr, max: v.max, yards: v.yd, design: v.des || undefined, aggs: [{ wet: v.sw, moist: v.sm, absorb: v.sa }, { wet: v.gw, moist: v.gm, absorb: v.ga }] });
    $('twNow').textContent = r.ratio.toFixed(3); $('twMax').textContent = num(v.max, 2); $('twAgg').textContent = say('gal', r.onAggs / M.LB_PER_GAL, 1); $('twTotal').textContent = say('gal', r.total / M.LB_PER_GAL, 1); $('twLimit').textContent = say('gal', r.limit / M.LB_PER_GAL, 1);
    $('twPer').textContent = r.room > 0 ? say('galyd', r.perYard, 1) : 'None';
    $('twPic').innerHTML = D.gauge(r, { w: 600, h: 60 });
    [['twP', r.plant], ['twA', r.onAggs], ['twT', r.added]].forEach(([id, x]) => { $(id).textContent = say('gal', x / M.LB_PER_GAL, 1); });
    const lines = [`Water-cementitious ratio now: ${r.ratio.toFixed(3)}, against a limit of ${v.max}`, `Water in the load: ${say('gal', r.total / M.LB_PER_GAL, 1)}, including ${say('gal', r.onAggs / M.LB_PER_GAL, 1)} on the aggregate`], by = r.by === 'design' ? 'the mix design’s water' : 'the ratio limit';
    /* round down, so the answer never goes over the limit */
    const whole = Math.floor(to('gal', r.gallons) * (metric ? 1 : 2) + 1e-9) / (metric ? 1 : 2);
    if (r.gallons <= -.05) return { kind: 'no', head: `${say('gal', -r.gallons, 1)} over the limit`, say: `This load is already past ${by}. Don’t add water. Call the producer and whoever accepts the concrete.`, lines };
    if (whole <= 0) return { kind: 'no', head: 'At the limit', say: `There’s no room for more water under ${by}.`, lines };
    return { kind: 'yes', head: `Room for ${num(whole, 1)} ${metric ? 'L' : 'gal'} in this load`, say: `That’s what ${by} leaves. The slump limit still applies, and so does any rule on the job against adding water.`, lines: [...lines, `Room left: ${num(whole, 1)} ${metric ? 'L' : 'gal'}`] };
  };
  window.OBW.start({ form, render });
})();
