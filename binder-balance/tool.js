/* OpenBatch BinderBalance (/binder-balance/): what the binder in a mix is made of. Cement, blended cement and SCMs are the whole; fillers and
   anything unclassified are shown beside it. What's inside a blended cement counts only when its maker states it. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return; const { esc } = window.OBW;
  const KIND = { cement: 'Portland cement', blend: 'Blended cement', scm: 'SCM', filler: 'Filler, outside the binder', other: 'Not classified' }, COLOR = { cement: '#7C8A85', blend: 'light-dark(#2F665C,#5F958B)', scm: '#BDEB73' };
  const R = window.OBW.rows({ list: $('bbRows'), add: $('bbAdd'), one: 'Material', max: 16,
    fields: [{ k: 'name', label: 'Name', full: 1 }, { k: 'cls', label: 'What it is', type: 'select', options: [['other', 'Not sure yet'], ['cement', 'Portland cement (C150)'], ['blend', 'Blended cement (C595)'], ['scm', 'SCM: ash, slag, silica fume, pozzolan'], ['filler', 'Ground limestone or other filler']] }, { k: 'lb', label: 'Weight', type: 'number', q: 'lbyd', step: 10 }, { k: 'scm', label: 'SCM inside it', type: 'number', unit: '%', more: 'data-hi="100"' }, { k: 'lime', label: 'Limestone inside it', type: 'number', unit: '%', more: 'data-hi="100"' }],
    sum: (r, c, i) => [r.name || `Material ${i + 1}`, r.lb === null ? 'no weight' : c.say('lbyd', r.lb)].join(', ') });
  const render = (v, c) => {
    R.say(v, c); const rows = R.read(v).map((r, i) => ({ ...r, name: r.name || `Material ${i + 1}` })); rows.forEach((r, i) => ['scm', 'lime'].forEach(k => { R.el(i, k).closest('label').hidden = r.cls !== 'blend'; }));
    const b = M.binder(rows), q = n => c.say('lbyd', n), pct = n => `${c.num(n, 1)}%`; if (!b.cm) return { kind: 'none', stale: true, head: 'Add the cement and SCMs', say: 'Take each weight from the mix design or the batch ticket.', lines: [] };
    const bad = rows.find(r => r.cls === 'blend' && (r.scm ?? 0) + (r.lime ?? 0) > 100); if (bad) return { kind: 'no', stale: true, head: 'Check the blended cement', say: `The parts of ${bad.name} add up to more than 100%.`, lines: [] };
    const unsaid = rows.filter(r => r.cls === 'blend' && r.lb !== null && r.scm === null), inside = rows.filter(r => b.share(r) !== null && r.lb !== null);
    $('bbCm').textContent = q(b.cm); $('bbAdd1').textContent = pct(b.added); $('bbAll').textContent = b.all === null ? 'Not stated' : pct(b.all); $('bbLime').textContent = !b.blend ? 'None' : b.inLime === null ? 'Not stated' : pct(b.inLime / b.cm * 100);
    $('bbPic').innerHTML = D.split(inside.map(r => [r.lb, COLOR[r.cls]]), { w: 600, h: 48 }); $('bbHead').innerHTML = ['Material', 'Kind', `Weight (${c.name('lbyd')})`, 'Share of binder'].map(t => `<th scope="col">${t}</th>`).join('');
    $('bbTab').innerHTML = rows.map(r => `<tr><th scope="row">${COLOR[r.cls] ? `<i style="background:${COLOR[r.cls]}"></i>` : ''}${esc(r.name)}</th><td>${KIND[r.cls]}</td><td>${r.lb === null ? 'Missing' : c.show('lbyd', r.lb)}</td><td>${r.lb === null || b.share(r) === null ? '–' : pct(b.share(r))}</td></tr>`).join('');
    const notes = [...(b.missing ? [`${b.missing === 1 ? 'One material has' : `${b.missing} materials have`} no weight, so the shares will change.`] : []), ...(b.loose ? [`${q(b.loose)} isn’t classified, so it’s outside the binder for now. Its standard will tell you which kind it is.`] : []), ...unsaid.map(r => `${r.name} doesn’t have its SCM content entered. Ask the supplier, and enter 0 if there’s none.`), ...(b.filler ? [`${q(b.filler)} of filler is outside the binder. Check how your specification counts it.`] : [])];
    $('bbNotes').innerHTML = notes.map(t => `<li>${esc(t)}</li>`).join(''); $('bbNotes').hidden = !notes.length;
    const lines = [...rows.map(r => `${r.name} (${KIND[r.cls]}): ${r.lb === null ? 'no weight' : q(r.lb)}${r.lb === null || b.share(r) === null ? '' : `, ${pct(b.share(r))} of the binder`}`), `Binder: ${q(b.cm)}`, `SCMs added at the plant: ${pct(b.added)}`, `SCMs with those inside blended cement: ${b.all === null ? 'not stated' : pct(b.all)}`, ...notes];
    return { kind: 'none', head: `SCMs are ${pct(b.all ?? b.added)} of the binder${b.all === null ? ', or more' : b.loose || b.missing ? ' so far' : ''}`, say: `${q(b.scm)} was added at the plant, out of ${q(b.cm)}.${b.all !== null && b.inScm > 0 ? ` Another ${q(b.inScm)} is inside the blended cement.` : ''}${b.all === null ? ' The blended cement may hold more.' : ''}`, lines };
  };
  [{ name: 'Type IL cement', cls: 'blend', lb: 400, scm: 0, lime: 10 }, { name: 'Slag cement', cls: 'scm', lb: 200 }].forEach(r => R.put(r));
  R.tool = window.OBW.start({ form, render, extra: R.extra, priv: true, resume: true });
  $('bbBlank').addEventListener('click', () => { R.clear(); R.put({}, true); });
})();
