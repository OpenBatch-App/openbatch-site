/* OpenBatch TrialReady (/trial-ready/): what is written down before a new material is tried in the field, and what isn't yet.
   It counts what's documented. It never scores or approves a trial. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), { esc } = window.OBW || {}, form = $('wkForm'); if (!form) return;
  const items = [...form.querySelectorAll('[data-item]')].map(d => ({ k: d.dataset.item, d, name: d.querySelector('summary span').textContent, ask: d.dataset.ask }));
  const extras = [...form.querySelectorAll('[data-more]')].map(t => [t.dataset.k, t.dataset.more]);
  const render = v => {
    const at = items.map(i => ({ ...i, s: v[i.k], note: v[`${i.k}n`].trim() })), done = at.filter(i => i.s === 'yes'), skip = at.filter(i => i.s === 'na'), left = at.filter(i => !['yes', 'na'].includes(i.s)), bare = [...done, ...skip].filter(i => !i.note);
    at.forEach(i => { const m = i.d.querySelector('summary em'); m.textContent = { yes: 'Documented', na: 'Not needed' }[i.s] || 'Not yet'; m.className = i.s; });
    $('trBar').innerHTML = at.map(i => `<i class="${i.s}"></i>`).join('');
    $('trLeft').innerHTML = left.length ? left.map(i => `<li><b>${esc(i.name)}</b> ${esc(i.ask)}</li>`).join('') : '<li>Every item is documented or marked as not needed.</li>';
    $('trPlan').innerHTML = [['Proposed', v.what], ['To find out', v.why]].filter(x => x[1].trim()).map(([t, x]) => `<tr><th scope="row">${t}</th><td></td><td>${esc(x)}</td></tr>`).join('') + at.map(i => `<tr><th scope="row">${esc(i.name)}</th><td>${{ yes: 'Documented', na: 'Not needed' }[i.s] || 'Not yet'}</td><td>${esc(i.note)}</td></tr>`).join('') + extras.filter(([k]) => v[k].trim()).map(([k, t]) => `<tr><th scope="row">${esc(t)}</th><td></td><td>${esc(v[k])}</td></tr>`).join('');
    $('trAll').hidden = !(done.length + skip.length + at.filter(i => i.note).length) && ![v.what, v.why, ...extras.map(([k]) => v[k])].some(x => x.trim());
    const head = `${done.length} of 9 items documented`, na = skip.length ? ` ${skip.length} marked as not needed.` : '';
    return { kind: 'none', head, say: `${left.length ? `Still open: ${left.slice(0, 3).map(i => i.name.toLowerCase()).join(', ')}${left.length > 3 ? ` and ${left.length - 3} more` : ''}.` : 'Nothing is open. The next step is a review by the people who would approve the trial.'}${na}${bare.length ? ` ${bare.length === 1 ? 'One has' : `${bare.length} have`} no note saying where the record is.` : ''}`, lines: [...(v.what.trim() ? [`Proposed: ${v.what.trim()}`] : []), ...(v.why.trim() ? [`To find out: ${v.why.trim()}`] : []), '', ...at.map(i => `${{ yes: '[Documented]', na: '[Not needed]' }[i.s] || '[Not yet]'} ${i.name}${i.note ? `: ${i.note}` : ''}`), ...extras.filter(([k]) => v[k].trim()).map(([k, t]) => `${t}: ${v[k].trim()}`), '', 'This counts what is written down. It is not an approval to place concrete.'] };
  };
  window.OBW.start({ form, render, priv: true, resume: true });
})();
