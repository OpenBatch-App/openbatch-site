/* OpenBatch DoseConvert (/dose-convert/): an admixture rate the visitor already has, turned into an amount for the batch. It never fills in
   or suggests a rate. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, form = $('wkForm'); if (!form) return;
  const render = (v, c) => {
    const { num, metric } = c, [per, kind] = M.RATES[v.unit], byMass = per === 'cm', none = (head, say) => ({ kind: 'none', stale: true, head, say, lines: [] });
    $('dcBasis').hidden = !byMass;
    const vol = g => { if (metric) { const l = g * 3.785411784; return l < 1 ? `${num(l * 1000, 0)} mL` : `${num(l, 2)} L`; } return g < 2 ? `${num(g * 128, 1)} fl oz` : `${num(g, 2)} gal`; }, wt = p => { if (metric) { const k = p * .45359237; return k < 1 ? `${num(k * 1000, 0)} g` : `${num(k, 2)} kg`; } return p < 1 ? `${num(p * 16, 1)} oz by weight` : `${num(p, 2)} lb`; };
    if (v.rate === null) return none('Enter the established rate', 'Use the rate from the approved mix design or the manufacturer. DoseConvert does the arithmetic and leaves the rate to them.');
    const all = v.cem + v.scm, against = byMass ? (v.on === 'cem' ? v.cem : all) : v.yd, what = byMass ? (v.on === 'cem' ? 'cement only' : 'all cementitious materials') : 'the concrete’s volume';
    if (byMass && v.on === '') return none('What is the rate counted on?', 'Choose cement only, or all cementitious materials. The data sheet or mix design says which, and the answer changes with it.');
    if (!(against > 0)) return none(byMass ? 'Enter the cement weight' : 'Enter the concrete volume', 'The rate needs something to be counted against.');
    const go = a => M.dose({ rate: v.rate, unit: v.unit, against: a, dens: v.dens, water: v.w }), r = go(against), main = x => kind === 'gal' ? vol(x.gal) : wt(x.lb), both = x => kind === 'gal' ? (!metric && x.gal >= 2 ? `${num(x.gal * 128, 0)} fl oz` : '') : '';
    $('dcVol').textContent = r.gal === null ? 'Needs density' : vol(r.gal); $('dcWt').textContent = r.lb === null ? 'Needs density' : wt(r.lb); $('dcYd').textContent = v.yd > 0 ? `${main(kind === 'gal' ? { gal: r.gal / (metric ? v.yd / M.YD3_PER_M3 : v.yd) } : { lb: r.lb / (metric ? v.yd / M.YD3_PER_M3 : v.yd) })}` : '–';
    $('dcYdT').textContent = `In each ${metric ? 'm³' : 'yd³'}`; $('dcCem').textContent = byMass ? main(go(v.cem)) : 'Doesn’t apply'; $('dcAll').textContent = byMass ? main(go(all)) : 'Doesn’t apply';
    $('dcWater').textContent = r.water === null ? (v.w === null ? 'Needs water content' : 'Needs density') : c.say('gal', r.water / M.LB_PER_GAL, 2);
    const unit = form.querySelector('[data-k=unit]').selectedOptions[0].textContent, more = both(r), ratio = r.water !== null && all > 0 ? r.water / all : 0;
    return { kind: 'yes', head: `${main(r)} for this batch`, say: `${more ? `That’s ${more}. ` : ''}It’s ${num(v.rate, 3)} ${unit}, counted on ${what}${byMass ? `, ${c.say('lb', against)}` : `, ${c.say('yd3', against)}`}.${ratio > .01 ? ` The water in it adds ${num(ratio, 3)} to the water-cementitious ratio, so count it as mixing water.` : ''}`, lines: [`Rate entered: ${num(v.rate, 3)} ${unit}, on ${what}`, `Counted against: ${byMass ? c.say('lb', against) : c.say('yd3', against)}`, ...(r.gal !== null && r.lb !== null ? [`By volume: ${vol(r.gal)}. By weight: ${wt(r.lb)}`] : []), 'This converts a rate someone else established. It does not choose a dosage.'] };
  };
  window.OBW.start({ form, render, priv: true });
})();
