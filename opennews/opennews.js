/* OpenNews search and filters. Every brief is in the page already; this only hides the ones that don't match. */
(() => {
  const $ = id => document.getElementById(id), list = $('onList');
  if (!list) return;
  const rows = [...list.children], find = $('onFind'), desk = $('onDesk'), region = $('onRegion'), text = new Map(rows.map(r => [r, r.textContent.toLowerCase()]));
  const draw = () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const r of rows) { const on = (!desk.value || r.dataset.desk === desk.value) && (!region.value || r.dataset.regions.split(' ').includes(region.value)) && words.every(w => text.get(r).includes(w)); r.hidden = !on; n += on }
    $('onCount').textContent = n === rows.length ? '' : n === 1 ? '1 brief' : n ? `${n} briefs` : '';
    $('onNone').hidden = n > 0;
  };
  find.addEventListener('input', draw); desk.addEventListener('change', draw); region.addEventListener('change', draw);
  $('onClear').addEventListener('click', () => { find.value = desk.value = region.value = ''; draw(); find.focus() });
  $('onTools').hidden = false; draw();
})();
