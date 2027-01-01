/* OpenBatch PourCount (/pour-count/): concrete to order for slabs, footings, walls and round columns together. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'), list = $('pcParts'); if (!form) return;
  /* the boxes each shape needs: letter, label, kind, starting value, step */
  const SHAPE = {
    slab: ['Slab', [['a', 'Length', 'ft', 30, 1], ['b', 'Width', 'ft', 20, 1], ['c', 'Thickness', 'in', 4, .5]]],
    footing: ['Footing', [['a', 'Length', 'ft', 100, 1], ['b', 'Width', 'in', 24, 1], ['c', 'Depth', 'in', 12, 1]]],
    wall: ['Wall', [['a', 'Length', 'ft', 40, 1], ['b', 'Height', 'ft', 8, 1], ['c', 'Thickness', 'in', 8, 1]]],
    round: ['Round column or hole', [['a', 'Diameter', 'in', 12, 1], ['b', 'Height or depth', 'ft', 4, 1]]]
  };
  let parts = [], next = 1, tool = null;
  const add = (shape, sizes = {}, focus) => {
    const n = next++, li = document.createElement('li'), [title, boxes] = SHAPE[shape]; li.className = 'pc-part'; li.dataset.free = '';
    const box = (k, label, q, v, step, more = '') => `<label for="pc-${n}-${k}"><span>${label}</span><span class="sr-in"><input id="pc-${n}-${k}" type="number" inputmode="decimal" step="any" min="0" data-above data-k="p${n}${k}" ${q ? `data-q="${q}"` : ''} data-step="${step}" value="${v}" ${more}>${q ? '<i data-u></i>' : ''}</span></label>`;
    li.innerHTML = `<fieldset class="form"><legend>${title}</legend>${boxes.map(([k, l, q, v, s]) => box(k, l, q, sizes[k] ?? v, s)).join('')}${box('qty', 'How many', '', sizes.qty ?? 1, 1, 'data-whole')}</fieldset><button type="button" class="pc-x" aria-label="Remove this ${title.toLowerCase()}">Remove</button>`;
    li.querySelector('.pc-x').addEventListener('click', () => { if (parts.length < 2) return; parts = parts.filter(p => p.n !== n); li.remove(); tool.draw(); list.querySelector('input').focus(); });
    parts.push({ n, shape, title }); list.append(li); if (tool) { tool.draw(); if (focus) li.querySelector('input').focus(); }
  };
  const clear = () => { parts = []; list.innerHTML = ''; };
  const extra = {
    save: p => p.set('p', parts.map(x => [x.shape, ...['a', 'b', 'c', 'qty'].map(k => { const el = $(`pc-${x.n}-${k}`); return el && Number.isFinite(el._us) ? +el._us.toFixed(4) : ''; })].join(',')).join(';')),
    load: p => { const t = (p.get('p') || '').split(';').map(s => s.split(',')).filter(s => Object.hasOwn(SHAPE, s[0])).slice(0, 40); if (!t.length) return; clear(); for (const [shape, ...v] of t) { const s = {}; ['a', 'b', 'c', 'qty'].forEach((k, i) => { if (v[i] && Number(v[i]) > 0) s[k] = Number(v[i]); }); add(shape, s); } }
  };
  const render = (v, { metric, say, show, name, num }) => {
    const rows = parts.map(p => ({ shape: p.shape, a: v[`p${p.n}a`], b: v[`p${p.n}b`], c: v[`p${p.n}c`] ?? 0, qty: v[`p${p.n}qty`] })), r = M.pour({ parts: rows, extra: v.extra, truck: v.truck, bag: v.bag, metric });
    parts.forEach((p, i) => { $(`pc-${p.n}-a`).closest('li').querySelector('.pc-x').hidden = parts.length < 2; p.v = r.each[i]; });
    $('pcPlan').textContent = say('yd3', r.plan); $('pcExtra').textContent = say('yd3', r.order - r.plan); $('pcLoads').textContent = num(r.loads); $('pcLast').textContent = say('yd3', r.last); $('pcBags').textContent = num(r.bags);
    $('pcLb').textContent = say('lb', r.order * 27 * 150, 0);
    $('pcReach').href = `/site-reach/#vol=${+r.order.toFixed(2)}&cap=${+v.truck.toFixed(2)}`;
    $('pcPic').innerHTML = D.stack([...r.each, r.order - r.plan], { w: 600, h: 34 });
    $('pcRows').innerHTML = parts.map((p, i) => `<tr><th scope="row">${p.title}${rows[i].qty > 1 ? `, ${num(rows[i].qty)} of them` : ''}</th><td>${show('yd3', r.each[i])}</td></tr>`).join('') + `<tr><th scope="row">Extra and rounding</th><td>${show('yd3', r.order - r.plan)}</td></tr><tr><th scope="row">To order</th><td>${show('yd3', r.order)}</td></tr>`;
    $('pcUnit').textContent = name('yd3');
    const small = r.loads > 1 && r.last < v.truck * .4;
    return { kind: 'yes', head: `Order ${say('yd3', r.order)}`, say: `${say('yd3', r.plan)} from the plan plus ${num(v.extra, 1)}% extra, rounded up to the next quarter ${metric ? 'cubic meter' : 'yard'}.${small ? ` The last truck carries only ${say('yd3', r.last)}, so ask about a small-load charge.` : ''}`, lines: [...parts.map((p, i) => `${p.title}: ${say('yd3', r.each[i])}`), `Extra: ${num(v.extra, 1)}%`, `Truckloads: ${num(r.loads)}`] };
  };
  add('slab');
  tool = window.OBW.start({ form, render, extra });
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => { if (parts.length < 40) add(b.dataset.add, {}, true); }));
})();
