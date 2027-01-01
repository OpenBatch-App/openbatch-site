/* OpenBatch CarbonBudget (/carbon-budget/): each mix's volume times the GWP on its EPD, added up and set against a budget.
   A mix it can't add is named, never counted as zero. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return; const { esc } = window.OBW;
  const COLOR = ['light-dark(#2F665C,#5F958B)', '#7FB2C9', '#E0A64E', '#C9BE9F', '#9DB7A6'], SRC = { prod: 'Product EPD', avg: 'Industry average', est: 'Estimate', gone: 'Withdrawn EPD' };
  const WHY = { gone: 'its EPD was withdrawn', scope: 'its GWP isn’t confirmed as A1 to A3', gwp: 'its GWP is missing', vol: 'its volume is missing' };
  const R = window.OBW.rows({ list: $('cbRows'), add: $('cbAdd'), one: 'Mix', max: 30,
    fields: [{ k: 'name', label: 'Mix name', full: 1 }, { k: 'vol', label: 'Volume', type: 'number', q: 'yd3', step: 10 }, { k: 'source', label: 'Where the GWP comes from', type: 'select', options: [['prod', 'This product’s EPD'], ['avg', 'An industry average'], ['est', 'An estimate'], ['gone', 'A withdrawn EPD']] },
      { k: 'gwp', label: 'GWP', type: 'number', unit: 'kg CO₂e', step: 10 }, { k: 'per', label: 'For each', type: 'select', options: [['yd3', 'Cubic yard'], ['m3', 'Cubic meter']] },
      { k: 'scope', label: 'What the GWP covers', type: 'select', options: [['', 'Not checked yet'], ['a1a3', 'A1 to A3, materials to plant gate'], ['more', 'Something else']] }, { k: 'expires', label: 'EPD valid until', type: 'date' }, { k: 'pcr', label: 'PCR version, if you have it', full: 1 }],
    sum: (r, c, i) => [r.name || `Mix ${i + 1}`, r.vol === null ? 'no volume' : c.say('yd3', r.vol, 0), r.gwp === null ? 'no GWP' : `${c.num(r.gwp)} kg/${r.per === 'm3' ? 'm³' : 'yd³'}`].join(', ') });
  const render = (v, c) => {
    R.say(v, c); const avg = v.kind === 'avg'; $('wk-total').closest('label').hidden = avg; $('wk-avg').closest('label').hidden = !avg;
    const today = new Date().toISOString().slice(0, 10), rows = R.read(v).map((r, i) => ({ ...r, name: r.name || `Mix ${i + 1}` })), b = M.budget({ rows, limit: avg ? v.avg : v.total, kind: v.kind }), kg = n => `${c.num(n)} kg CO₂e`, per = n => `${c.show('gwp', n)} ${c.name('gwp')}`, many = (n, one) => `${n} ${one}${n === 1 ? '' : 'es'}`;
    if (b.state === 'empty') return { kind: 'none', stale: true, head: 'Add a mix', say: 'Each one needs its volume and the GWP from its EPD.', lines: [] };
    $('cbTotal').textContent = b.total === null ? 'Not complete' : kg(b.total); $('cbAvg').textContent = b.avg === null ? 'Not complete' : per(b.avg); $('cbCap').textContent = b.cap === null ? 'Not set' : kg(b.cap);
    $('cbPic').innerHTML = D.split(b.each.filter(r => r.kg).map((r, i) => [r.kg, COLOR[i % COLOR.length]]), { w: 600, h: 60, mark: b.cap }); let n = 0;
    $('cbHead').innerHTML = ['Mix', `Volume (${c.name('yd3')})`, `GWP (${c.name('gwp')})`, 'Total (kg CO₂e)'].map(t => `<th scope="col">${t}</th>`).join('');
    $('cbTab').innerHTML = b.each.map(r => `<tr><th scope="row">${r.kg ? `<i style="background:${COLOR[n++ % COLOR.length]}"></i>` : ''}${esc(r.name)}</th><td>${r.vol === null ? 'Missing' : c.show('yd3', r.vol, 0)}</td><td>${r.gwp === null ? 'Missing' : c.show('gwp', r.gwp)}</td><td>${r.why ? 'Not counted' : c.num(r.kg)}</td></tr>`).join('');
    const pcr = new Set(rows.map(r => r.pcr.toLowerCase()).filter(Boolean)), notes = [...b.open.map(r => `${r.name} isn’t counted: ${WHY[r.why]}.`), ...rows.filter(r => r.expires && r.expires < today && r.source !== 'gone').map(r => `${r.name}’s EPD ran out on ${r.expires}. Ask for the current one.`), ...rows.filter(r => r.source === 'avg' || r.source === 'est').map(r => `${r.name} uses ${r.source === 'avg' ? 'an industry average' : 'an estimate'}, so its real number could be higher or lower.`), ...(pcr.size > 1 ? ['These EPDs follow different PCR versions, so their numbers may not compare directly.'] : [])];
    $('cbNotes').innerHTML = notes.map(t => `<li>${esc(t)}</li>`).join(''); $('cbNotes').hidden = !notes.length;
    const lines = [...b.each.map(r => `${r.name}: ${r.why ? `not counted, ${WHY[r.why]}` : `${c.say('yd3', r.vol, 0)} × ${per(r.gwp)} = ${kg(r.kg)} (${SRC[r.source]})`}`), `Total: ${b.total === null ? `not complete, ${kg(b.known)} counted so far` : kg(b.total)}`, ...(b.cap === null ? [] : [`Budget: ${kg(b.cap)}`]), ...notes];
    const left = b.open.length ? ` ${many(b.open.length, 'mix')} ${b.open.length === 1 ? 'isn’t' : 'aren’t'} counted yet.` : '';
    if (b.state === 'over') return { kind: 'no', head: `${kg(-b.room)} over budget`, say: `The mixes add up to ${kg(b.known)} against ${kg(b.cap)}.${left} Look first at the mix with the largest total, not the highest GWP.`, lines };
    if (b.state === 'open') return { kind: 'none', head: `${many(b.open.length, 'mix')} can’t be added yet`, say: `${kg(b.known)} is counted so far. ${b.open[0].name}: ${WHY[b.open[0].why]}.`, lines };
    if (b.state === 'sum') return { kind: 'none', head: `${kg(b.total)} in all`, say: `That’s ${b.avg === null ? 'the sum of every mix' : `${per(b.avg)} on average, weighted by volume`}. Enter a budget to compare it with.`, lines };
    return { kind: 'yes', head: Math.abs(b.room) < .5 ? 'Right at the budget' : `${kg(b.room)} under budget`, say: `The mixes add up to ${kg(b.total)}${b.avg === null ? '' : `, or ${per(b.avg)} on average`}. Check it again when volumes or mixes change.`, lines };
  };
  [{ name: 'Floor mix', vol: 100, gwp: 350 }, { name: 'Foundation mix', vol: 900, gwp: 250 }].forEach(r => R.put({ source: 'prod', per: 'yd3', scope: 'a1a3', ...r }));
  R.tool = window.OBW.start({ form, render, extra: R.extra, priv: true, resume: true });
  $('cbBlank').addEventListener('click', () => { R.clear(); for (const k of ['total', 'avg']) { const e = $(`wk-${k}`); e.value = ''; e._us = NaN; } R.put({}, true); });
})();
