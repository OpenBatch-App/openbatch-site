/* OpenBatch EPD Assist (/epd-assist/): checks whether two concrete EPDs can be compared, and keeps the plant checklist.
   Everything runs in the visitor's browser. Nothing is sent or stored. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const YD3 = 0.764554857984; /* cubic meters in a cubic yard */
  const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

  const form = $('eaCompare'), out = $('eaResult');
  if (form && out) {
    const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
    const read = k => {
      const v = f => $(`ea-${k}-${f}`).value.trim(), n = f => v(f) === '' ? NaN : Number(v(f));
      const e = { name: v('name') || (k === 'a' ? 'The first EPD' : 'The second EPD'), gwp: n('gwp'), unit: v('unit'), psi: n('psi'), age: n('age'), kind: v('kind'), pcr: v('pcr'), until: v('until') };
      e.perM3 = e.unit === 'yd3' ? e.gwp / YD3 : e.gwp;
      e.missing = [[!Number.isFinite(e.gwp), 'gwp'], [!e.unit, 'unit'], [!(e.psi > 0), 'psi'], [!(e.age > 0), 'age'], [!e.kind, 'kind'], [!e.pcr, 'pcr'], [!e.until, 'until']].filter(m => m[0]).map(m => `ea-${k}-${m[1]}`);
      return e;
    };
    const show = (kind, title, paras, list) => {
      const box = document.createElement('div'), h = document.createElement('h3');
      box.className = 'ea-out ' + kind; h.textContent = title; box.append(h);
      const add = t => { const p = document.createElement('p'); p.textContent = t; box.append(p); };
      paras.slice(0, 1).forEach(add);
      if (list) { const ul = document.createElement('ul'); list.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); }); box.append(ul); }
      paras.slice(1).forEach(add);
      out.replaceChildren(box);
    };
    const clear = () => { out.replaceChildren(); form.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid')); };
    form.addEventListener('input', clear);
    form.addEventListener('reset', () => setTimeout(clear, 0));
    form.addEventListener('submit', ev => {
      ev.preventDefault(); clear();
      const a = read('a'), b = read('b'), missing = [...a.missing, ...b.missing];
      if (missing.length) {
        missing.forEach(id => $(id).setAttribute('aria-invalid', 'true'));
        show('wait', 'A few details are missing', [`Fill in the ${missing.length === 1 ? 'marked box' : missing.length + ' marked boxes'}, then check again.`]);
        $(missing[0]).focus();
        return;
      }
      const why = [], both = f => a[f] === b[f];
      for (const e of [a, b]) if (e.until < today()) why.push(`${e.name} is out of date. Ask the supplier for a current one.`);
      if (a.kind !== 'plant' || b.kind !== 'plant') why.push('At least one is an average, not one mix from one plant. An average is useful as a benchmark, but it doesn’t describe the concrete you’d receive.');
      if (a.pcr === 'other' || b.pcr === 'other') why.push('We need to know that both follow the same concrete rules. Look for “PCR” near the front of each EPD.');
      else if (!both('pcr')) why.push('One follows Version 2 of the concrete rules and the other follows Version 3, so their footprints were worked out differently. Ask for a Version 3 EPD for both.');
      if (!both('psi')) why.push(`They’re for different strengths: ${num.format(a.psi)} psi and ${num.format(b.psi)} psi.`);
      if (!both('age')) why.push(`Their strengths are measured at different ages: ${num.format(a.age)} days and ${num.format(b.age)} days. Ask your engineer whether that matters for this job.`);
      if (!$('ea-ver').checked) why.push('You haven’t confirmed that both were independently verified.');
      if (!$('ea-mod').checked) why.push('You haven’t confirmed that both figures are the same kind of GWP for stages A1 to A3.');
      if (!$('ea-met').checked) why.push('You haven’t confirmed that both use the same methods.');
      if (!$('ea-use').checked) why.push('You haven’t confirmed that both mixes suit the same job.');
      if (why.length) { show('no', 'Don’t compare these two yet', ['Here’s what to sort out first:'], why); return; }
      const d = b.perM3 - a.perM3, line = e => `${e.name}: ${num.format(e.perM3)} kg CO₂e per m³ (${num.format(e.perM3 * YD3)} per yd³)`;
      const same = num.format(Math.abs(d)) === '0';
      const pct = a.perM3 > 0 ? ` than the first, a difference of ${num.format(Math.abs(d) / a.perM3 * 100)}%` : ' than the first';
      show('yes', same ? (d === 0 ? 'The two carbon figures are the same' : 'No difference at the displayed precision') : `The second is ${num.format(Math.abs(d))} kg CO₂e per m³ ${d < 0 ? 'lower' : 'higher'}${pct}`,
        ['Based on your entries · A1–A3 only', 'This covers making the concrete, up to the plant gate. It leaves out delivery, placing and how long the concrete lasts, and it relies on the details you typed in.'], [line(a), line(b)]);
    });
  }

  const ready = $('eaReady');
  if (ready) {
    const items = [...ready.querySelectorAll('[data-ready]')], text = i => i.closest('label').textContent.trim();
    const count = () => { $('eaCount').textContent = `${items.filter(i => i.checked).length} of ${items.length} ready`; };
    ready.addEventListener('change', count);
    ready.addEventListener('reset', () => setTimeout(count, 0));
    ready.addEventListener('submit', e => e.preventDefault());
    $('eaSave').addEventListener('click', () => {
      const part = (t, on) => { const l = items.filter(i => i.checked === on).map(i => '- ' + text(i)); return l.length ? [t, ...l, ''] : []; };
      const body = ['Getting ready for a concrete EPD', 'From OpenBatch EPD Assist, https://openbatch.app/epd-assist/', '', ...part('Still to find:', false), ...part('Ready:', true), 'Next: share this list with a life-cycle assessment specialist and an EPD program operator.', 'This is your own list. OpenBatch has not checked it.'].join('\r\n');
      const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' })), a = document.createElement('a');
      a.href = url; a.download = 'epd-checklist.txt'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    count();
  }
})();
