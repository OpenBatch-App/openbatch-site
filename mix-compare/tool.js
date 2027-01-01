/* OpenBatch MixCompare (/mix-compare/): what changed between two mixes, by weight. It says nothing about strength, finishing or carbon.
   Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, form = $('wkForm'); if (!form) return; const { esc } = window.OBW;
  const ROWS = [...form.querySelectorAll('[data-mat]')].map(r => ({ k: r.dataset.mat, kind: r.dataset.kind, name: r.dataset.name }));
  const render = (v, { say, num, show, name }) => {
    const A = v.na.trim() || 'Mix A', B = v.nb.trim() || 'Mix B', r = M.mixes(ROWS.map(x => ({ ...x, name: v[`${x.k}t`]?.trim() || x.name, a: v[`${x.k}a`], b: v[`${x.k}b`] }))), q = n => say('lbyd', n), sign = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${show('lbyd', Math.abs(n))}`;
    if (!r.rows.length) return { kind: 'none', stale: true, head: 'Enter both mixes', say: 'Put in the weight of each material in a cubic yard. Leave a box blank when you don’t know it.', lines: [] };
    const top = Math.max(...r.rows.flatMap(x => [x.a ?? 0, x.b ?? 0])) || 1, bar = (n, c) => n === null ? '<i class="q"></i><b>Not recorded</b>' : `<i style="--w:${(n / top * 100).toFixed(2)}%;--c:${c}"></i><b>${show('lbyd', n)}</b>`;
    $('mcKey').innerHTML = `<li style="--c:light-dark(#2F665C,#5F958B)"><i></i>${esc(A)}</li><li style="--c:#BDEB73"><i></i>${esc(B)}</li>`;
    $('mcPic').innerHTML = `<ul class="mc-bars">${r.rows.map(x => `<li><span>${esc(x.name)}</span><div>${bar(x.a, 'light-dark(#2F665C,#5F958B)')}</div><div>${bar(x.b, '#BDEB73')}</div></li>`).join('')}</ul>`;
    $('mcHead').innerHTML = ['Material', `${esc(A)} (${name('lbyd')})`, `${esc(B)} (${name('lbyd')})`, 'Change'].map(t => `<th scope="col">${t}</th>`).join('');
    const cell = n => n === null ? 'Not recorded' : show('lbyd', n), change = x => x.diff === null ? 'Unknown' : Math.abs(x.diff) < .05 ? 'Same' : `${sign(x.diff)}${x.pct === null ? ', new' : ` (${x.pct > 0 ? '+' : '−'}${num(Math.abs(x.pct), 0)}%)`}`;
    $('mcRows').innerHTML = r.rows.map(x => `<tr><th scope="row">${esc(x.name)}</th><td>${cell(x.a)}</td><td>${cell(x.b)}</td><td>${change(x)}</td></tr>`).join('');
    const two = (id, f) => { $(`${id}A`).textContent = f(r.a); $(`${id}B`).textContent = f(r.b); }; $('mcNA').textContent = A; $('mcNB').textContent = B;
    two('mcCm', s => s.cm === null ? 'Unknown' : q(s.cm)); two('mcS', s => s.scm === null ? 'Unknown' : `${num(s.scm, 1)}%`); two('mcR', s => s.ratio === null ? 'Unknown' : s.ratio.toFixed(2)); two('mcT', s => s.total === null ? 'Unknown' : q(s.total));
    const moved = r.rows.filter(x => x.diff !== null && Math.abs(x.diff) >= .05), blank = r.rows.filter(x => x.diff === null), ratio = r.a.ratio !== null && r.b.ratio !== null ? ` The water-cementitious ratio ${r.a.ratio.toFixed(2) === r.b.ratio.toFixed(2) ? `stays at ${r.a.ratio.toFixed(2)}` : `goes from ${r.a.ratio.toFixed(2)} to ${r.b.ratio.toFixed(2)}`}.` : '';
    return { kind: 'none', head: moved.length ? `${moved.length === 1 ? 'One material changes' : `${moved.length} materials change`}` : blank.length ? 'Nothing to compare yet' : 'The two mixes are the same', say: `${moved.slice(0, 3).map(x => `${x.name} ${x.diff > 0 ? 'goes up' : 'goes down'} ${q(Math.abs(x.diff))}.`).join(' ')}${ratio}${blank.length ? ` ${blank.length === 1 ? `${blank[0].name} is` : `${blank.length} materials are`} recorded in one mix only. Enter 0 if the other has none.` : ''}`.trim() || 'Every weight entered matches.', lines: [`${A} and ${B}, ${name('lbyd')}`, ...r.rows.map(x => `${x.name}: ${cell(x.a)} and ${cell(x.b)}. Change: ${change(x)}`), `Water-cementitious ratio: ${[r.a, r.b].map(s => s.ratio === null ? 'unknown' : s.ratio.toFixed(2)).join(' and ')}`, 'This compares what is in each mix. It does not predict strength, finishing, durability or carbon.'] };
  };
  window.OBW.start({ form, render, priv: true, resume: true });
})();
