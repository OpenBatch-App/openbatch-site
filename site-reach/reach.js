/* OpenBatch SiteReach (/site-reach/): how long a ready-mix haul takes, how many trucks keep the pour going, and whether it fits
   the time limit the visitor enters. Same sums as the SiteReach phone widget. Everything runs in the browser; nothing is sent or stored.
   scene.js, which loads first, draws the trucks. */
(() => {
  'use strict';
  const $ = id => document.getElementById('sr-' + id), el = id => document.getElementById('sr' + id), form = el('Form');
  if (!form) return;
  const KEYS = ['mi', 'mph', 'vol', 'cap', 'rate', 'ld', 'site', 'lim', 'wat'], ABOVE_ZERO = ['mi', 'mph', 'vol', 'cap', 'rate'];
  /* made-up examples, in the order of KEYS */
  const EXAMPLES = [[85, 45, 10000, 10, 100, 10, 20, '', 10], [60, 40, 6000, 10, 120, 10, 25, '', 10], [40, 35, 50000, 10, 250, 10, 20, '', 10], [25, 35, 30000, 10, 200, 10, 15, '', 10]];
  const num = (n, d = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(n);
  const up = n => Math.ceil(n - 1e-9); /* a whole number that picked up a rounding error stays whole */
  const time = min => { const m = Math.round(min), h = Math.floor(m / 60); return h ? `${num(h)} hr${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };

  const calc = v => {
    const drive = v.mi / v.mph * 60, cycle = 2 * drive + v.ld + v.site, loads = up(v.vol / v.cap);
    return { drive, cycle, loads, elapsed: v.wat + drive + v.site,
      /* never more trucks than there are loads */
      fleet: Math.min(loads, up(v.rate * cycle / (60 * v.cap))), miles: loads * v.mi * 2, gap: 60 * v.cap / v.rate, hours: v.vol / v.rate,
      reach: v.lim === null ? null : (v.lim - v.wat - v.site) / 60 * v.mph };
  };

  const read = () => {
    const v = {}, bad = [];
    for (const k of KEYS) {
      const f = $(k), t = f.value.trim(), n = Number(t), empty = t === '' && !f.validity.badInput;
      if (k === 'lim' && empty) v[k] = null;
      else if (empty || f.validity.badInput || !Number.isFinite(n) || n < 0 || (n === 0 && (k === 'lim' || ABOVE_ZERO.includes(k)))) bad.push(f);
      else v[k] = n;
      f.removeAttribute('aria-invalid');
    }
    bad.forEach(f => f.setAttribute('aria-invalid', 'true'));
    return bad.length ? null : v;
  };

  const status = (kind, head, say) => { el('Status').className = 'sr-status ' + kind; el('Head').textContent = head; el('Say').textContent = say; };
  const show = () => {
    const v = read(), out = document.querySelector('.sr-out');
    out.classList.toggle('stale', !v);
    if (!v) { status('none', 'Check the marked boxes', 'Each one needs a number. The figures below will update when they’re filled in.'); return; }
    const c = calc(v), took = time(c.elapsed), over = v.lim === null ? null : Math.round(c.elapsed) - Math.round(v.lim);
    if (over === null) status('none', `Concrete unloaded after ${took}`, 'Enter your project’s time limit to see whether that fits.');
    else if (c.elapsed <= v.lim) status('yes', over ? `Fits your limit, with ${time(-over)} to spare` : 'Just fits your limit', `Unloaded ${took} after water is added. Your limit is ${time(v.lim)}.`);
    else status('no', over ? `${time(over)} over your limit` : 'Just over your limit', `Unloaded ${took} after water is added. Your limit is ${time(v.lim)}. A closer plant, a mix approved for longer hauls or mixing on site are options to raise with your engineer.`);

    const whole = Math.max(c.elapsed, v.lim || 0) || 1, bar = el('Clock');
    [['w', v.wat], ['d', c.drive], ['u', v.site]].forEach(([k, m]) => { bar.querySelector('.sr-bar .' + k).style.width = m / whole * 100 + '%'; bar.querySelector(`li.${k} b`).textContent = time(m); });
    const mark = bar.querySelector('.sr-bar b'); mark.hidden = v.lim === null; if (v.lim !== null) mark.style.left = v.lim / whole * 100 + '%';

    el('Travel').textContent = time(c.drive);
    el('Fleet').textContent = num(c.fleet);
    el('Loads').textContent = num(c.loads);
    el('Gap').textContent = c.loads === 1 ? 'Just one' : c.gap < 60 ? `${num(c.gap, 1)} min` : time(c.gap);
    el('Miles').textContent = num(c.miles);
    el('Hours').textContent = num(c.hours, 1);
    const r = el('Reach'); r.hidden = c.reach === null;
    if (c.reach !== null) r.textContent = c.reach >= 1 ? `At this speed, the plant can be up to ${num(Math.floor(c.reach + 1e-9))} miles away and still meet your limit.` : 'Your limit leaves no time for the drive.';
    const drawn = window.__obReach?.set({ drive: c.drive, load: v.ld, unload: v.site, fleet: c.fleet, label: `${num(v.mi, 1)} ${v.mi === 1 ? 'mile' : 'miles'}, ${time(c.drive)}` });
    el('Cap').textContent = !drawn ? '' : drawn < c.fleet ? `The picture shows ${drawn} of the ${num(c.fleet)} trucks. Those on the far side of the road are heading back empty.` : c.fleet === 1 ? 'One truck covers it.' : `All ${c.fleet} trucks. Those on the far side of the road are heading back empty.`;
  };

  const pre = [...document.querySelectorAll('[data-pre]')];
  pre.forEach(b => b.addEventListener('click', () => {
    KEYS.forEach((k, i) => { if (k !== 'lim') $(k).value = EXAMPLES[b.dataset.pre][i]; }); /* a limit the visitor typed stays */
    pre.forEach(o => o.setAttribute('aria-pressed', o === b)); show();
  }));
  /* the arrow keys move by a useful amount, without making other numbers invalid */
  form.addEventListener('keydown', e => {
    const d = { ArrowUp: 1, ArrowDown: -1 }[e.key], f = e.target; if (!d || !f.dataset?.step) return;
    e.preventDefault(); const s = Number(f.dataset.step); f.value = Math.max(ABOVE_ZERO.includes(f.id.slice(3)) ? 1 : 0, (Number(f.value) || 0) + d * s); f.dispatchEvent(new Event('input', { bubbles: true }));
  });
  form.addEventListener('input', e => { if (e.target.id !== 'sr-lim') pre.forEach(o => o.setAttribute('aria-pressed', 'false')); show(); });
  form.addEventListener('submit', e => e.preventDefault());
  window.__obReach?.changed(show);
  show();
})();
