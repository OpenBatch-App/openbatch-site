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
/* Breaking news: each story shows for four hours from the time its source announced it, then leaves by itself. The four bars are the hours left.
   The flaps are @sn0wfr/split-flap 1.3.0 (MIT, opennews/flap/LICENSE, https://github.com/Sn0wFR/Split-flap). They turn once, when the section appears. */
(() => {
  const box = document.getElementById('onBreak');
  if (!box) return;
  let turned = false;
  const turn = () => box.querySelectorAll('.on-flap').forEach(f => { const w = f.dataset.word; if (!window.SplitFlapLib) { f.textContent = w; return } new SplitFlapLib.SplitFlap(f, { length: w.length, chars: 'letters', duration: 70, stagger: 60 }).set(w) });
  const tick = () => {
    let any = false;
    for (const a of box.querySelectorAll('[data-announced]')) {
      const min = Math.floor((Date.now() - new Date(a.dataset.announced)) / 60000), h = Math.floor(min / 60), m = min % 60, on = min >= 0 && min < 240;
      a.hidden = !on; any ||= on;
      if (on) a.querySelectorAll('.on-hours i').forEach((b, i) => b.style.setProperty('--left', Math.min(1, Math.max(0, (240 - min) / 60 - i))));
      if (on) a.querySelector('.on-ago span').textContent = min < 1 ? 'Announced just now' : `Announced ${[h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minute${m > 1 ? 's' : ''}`].filter(Boolean).join(' ')} ago`;
    }
    box.hidden = !any;
    if (any && !turned) { turned = true; turn() }
  };
  tick(); setInterval(tick, 30000);
})();
