/* CarbonLab (/carbonlab/): the mixing-water calculator and the LEED document checklist. Both stay in the browser. */
(() => {
  const $ = id => document.getElementById(id), LB_PER_GAL = 8.34, LB_PER_TON = 2000;
  const num = n => n > 0 && n < .001 ? 'less than 0.001' : n.toLocaleString('en-US', { maximumFractionDigits: 3 });

  const fields = [['clVol', 'the concrete volume'], ['clRate', 'the added water'], ['clShare', 'the local share']].map(([id, name]) => ({ el: $(id), name }));
  const presets = [...document.querySelectorAll('#clCalc [data-vol]')];
  const calculate = () => {
    for (const f of fields) f.el.setAttribute('aria-invalid', String(!Number.isFinite(f.el.valueAsNumber) || !f.el.validity.valid));
    const [vol, rate, share] = fields.map(f => f.el.valueAsNumber), bad = fields.find(f => f.el.getAttribute('aria-invalid') === 'true');
    for (const b of presets) b.setAttribute('aria-pressed', String(+b.dataset.vol === vol));
    $('clUnit').hidden = !!bad;
    if (bad) {
      $('clTons').textContent = '–';
      $('clGal').textContent = `Check ${bad.name}. Enter a number from ${num(+bad.el.min)} to ${num(+bad.el.max)}.`;
      $('clMath').textContent = 'Complete the three boxes to see the calculation.';
      return;
    }
    const gallons = vol * rate * share / 100, tons = num(gallons * LB_PER_GAL / LB_PER_TON);
    $('clTons').textContent = tons;
    $('clGal').textContent = `${num(gallons)} US gallons`;
    $('clMath').textContent = `${num(vol)} yd³ × ${num(rate)} gal/yd³ × ${num(share)}% × 8.34 lb/gal ÷ 2,000 lb/ton ≈ ${tons} short tons.`;
  };
  $('clCalc').addEventListener('input', calculate);
  $('clCalc').addEventListener('submit', e => e.preventDefault());
  for (const b of presets) b.addEventListener('click', () => { $('clVol').value = b.dataset.vol; calculate(); });
  calculate();

  const list = $('clList'), boxes = [...list.querySelectorAll('input[type=checkbox]')], item = $('clPathItem');
  const words = [item.textContent, item.dataset.other], text = b => b.closest('label').textContent.trim();
  const count = (note = '') => { $('clCount').textContent = `${boxes.filter(b => b.checked).length} of ${boxes.length} records marked${note}`; };
  /* only the fourth record differs between the two paths, so only that tick is cleared */
  const choose = () => {
    const box = item.closest('label').querySelector('input'), was = box.checked;
    item.textContent = words[$('clPath').selectedIndex]; box.checked = false;
    count(was ? '. We cleared the fourth one, because this path asks for different carbon evidence.' : '');
  };
  $('clPath').addEventListener('change', choose);
  for (const b of boxes) b.addEventListener('change', () => count());
  list.addEventListener('reset', () => setTimeout(choose, 0));
  list.addEventListener('submit', e => e.preventDefault());
  $('clSave').addEventListener('click', () => {
    const body = ['# OpenBatch CarbonLab: MRpc182 document checklist', '', `${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })} · ${$('clPath').value}`, '',
      ...boxes.map(b => `- [${b.checked ? 'x' : ' '}] ${text(b)}`), '', `${boxes.filter(b => b.checked).length} of ${boxes.length} records marked. Eligibility requires separate review.`, '',
      'Independent planning aid. No points or approval implied. OpenBatch has not checked this list.', 'https://www.usgbc.org/credits/new-construction-core-and-shell-commercial-interiors/v5/mrpc182', ''].join('\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/markdown;charset=utf-8' })), a = document.createElement('a');
    a.href = url; a.download = 'OpenBatch-Project-Checklist.md'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  choose();
})();
