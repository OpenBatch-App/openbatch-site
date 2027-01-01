/* OpenBatch BreakCheck (/break-check/): strength tests against ACI 318's two acceptance rules. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'), box = $('bc-t'); if (!form) return;
  let was = false; /* the unit the pasted numbers are in */
  const join = a => a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
  const render = (v, c) => {
    const read = M.numbers(v.tests), tests = read.good.map(n => c.from('psi', n)); box.toggleAttribute('aria-invalid', !!read.bad.length);
    if (read.bad.length || !tests.length || tests.length > 500) return { kind: 'none', stale: true, head: 'Enter your test results', say: read.bad.length ? `“${read.bad[0].slice(0, 20)}” isn’t a strength. Use numbers only, one for each test.` : tests.length ? 'Check up to 500 tests at a time.' : 'Put in one number for each test, in the order the concrete was sampled.', lines: [] };
    const r = M.breaks({ tests, fc: v.fc, metric: c.metric }), s = x => c.say('psi', x), pic = $('bcPic'), w = Math.max(260, pic.clientWidth || 640);
    pic.innerHTML = D.chart(r, tests, v.fc, { w, h: 280, labels: true, unit: x => c.show('psi', x) });
    $('bcMean').textContent = s(r.mean); $('bcLow').textContent = s(r.lowest); $('bcSd').textContent = r.sd === null ? 'Needs 2 tests' : s(r.sd); $('bcFloor').textContent = s(r.floor); $('bcN').textContent = c.num(tests.length); $('bcOver').textContent = `${r.mean >= v.fc ? '+' : '−'}${s(Math.abs(r.mean - v.fc))}`;
    $('bcHead').innerHTML = ['Test', `Result (${c.name('psi')})`, `Average of three (${c.name('psi')})`, 'Check'].map(t => `<th scope="col">${t}</th>`).join('');
    $('bcRows').innerHTML = tests.map((t, i) => `<tr><th scope="row">${i + 1}</th><td>${c.show('psi', t)}</td><td>${r.threes[i] === null ? 'Not yet' : c.show('psi', r.threes[i])}</td><td>${[r.low.includes(i) && 'Test too low', r.under.includes(i) && 'Average too low'].filter(Boolean).join('. ') || 'Good'}</td></tr>`).join('');
    const nth = a => `${a.length > 1 ? 'Tests' : 'Test'} ${join(a.slice(0, 6).map(i => i + 1))}${a.length > 6 ? ' and others' : ''}`, lines = [`Specified strength: ${s(v.fc)} at ${v.age} days`, `Tests: ${read.good.map(n => c.num(n, 1)).join(', ')}`, `Average: ${s(r.mean)}. Lowest: ${s(r.lowest)}`];
    const low = `${nth(r.low)} ${r.low.length > 1 ? 'are' : 'is'} below ${s(r.floor)}, the lowest a single test can be.`, under = `An average of three in a row falls below ${s(v.fc)}, ending at ${nth(r.under).toLowerCase()}.`;
    if (r.state === 'low') return { kind: 'no', head: 'A test is too low', say: `${low}${r.under.length ? ` ${under}` : ''} This calls for an investigation, so tell the engineer and the producer.`, lines };
    if (r.state === 'under') return { kind: 'no', head: 'An average of three is too low', say: `${under} Steps to raise the strength are due, so talk to the producer and engineer.`, lines };
    if (r.state === 'early') return { kind: 'none', head: 'Good so far, with more to come', say: `No test is below ${s(r.floor)}. The average rule starts with the third test.`, lines };
    return { kind: 'yes', head: 'Both rules are met', say: `Every average of three in a row reaches ${s(v.fc)}, and no test is below ${s(r.floor)}.`, lines };
  };
  let kept = null; /* switching back without a change gives back exactly what was typed */
  const extra = {
    save() {}, load: p => { was = p.get('u') === 'si'; },
    units: c => { $('bcUnit').textContent = c.name('psi'); if (c.metric === was) return; was = c.metric; const k = was ? 1 / 145.0377377 : 145.0377377, read = M.numbers(box.value); if (read.bad.length) return;
      const before = box.value; box.value = kept && kept.now === before ? kept.then : read.good.map(n => was ? +(n * k).toFixed(2) : Math.round(n * k)).join('\n'); kept = { now: box.value, then: before }; }
  };
  window.OBW.start({ form, render, extra });
})();
