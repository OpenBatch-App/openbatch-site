/* Shared by the OpenWidgets that have a page in src/pages/: reads the boxes, switches between US and metric, puts the numbers in a link,
   and copies, prints or embeds the answer. Everything stays in the browser. A link keeps its numbers after the #, which browsers don't send.
   With priv, for mixes, doses and trials, the numbers never go in a link: the last ones stay in this browser, and resume opens them again.
   A widget calls OBW.start({ form, render }) and its render gets every value in US units (widget-kit/math.js does the sums in them). */
(() => {
  'use strict';
  /* to metric: multiply, after taking off an offset; digits shown in US and in metric */
  const Q = {
    ft: ['ft', 'm', .3048, 2, 2], in: ['in', 'mm', 25.4, 2, 0], lb: ['lb', 'kg', .45359237, 0, 0], gal: ['gal', 'L', 3.785411784, 1, 0], galyd: ['gal/yd³', 'L/m³', 4.951132, 1, 0], yd3: ['yd³', 'm³', .764554857984, 2, 2], ft3: ['ft³', 'L', 28.316846592, 2, 1],
    f: ['°F', '°C', 5 / 9, 0, 1, 32], mph: ['mph', 'km/h', 1.609344, 0, 0], psi: ['psi', 'MPa', 1 / 145.0377377, 0, 1], rate: ['lb/ft²', 'kg/m²', 4.882427636, 2, 2], gwp: ['kg/yd³', 'kg/m³', 1.307950619, 0, 0],
    den: ['lb/ft³', 'kg/m³', 16.018463374, 1, 0], lbyd: ['lb/yd³', 'kg/m³', .593276421, 0, 0], pgal: ['lb/gal', 'kg/L', .119826427, 2, 3], flozyd: ['fl oz/yd³', 'mL/m³', 38.6807, 1, 0]
  };
  const num = (n, d = 0) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d }).format(Math.abs(n) < 10 ** -d / 2 ? 0 : n);
  const solo = document.documentElement.classList.contains('obw-solo'), id = document.querySelector('[data-widget]')?.dataset.widget;

  const start = ({ form, render, extra, priv, resume }) => {
    let metric = false, last = null;
    const all = () => [...form.querySelectorAll('[data-k]')], out = document.querySelector('.sr-out'), status = document.getElementById('wkStatus');
    const to = (q, v) => metric ? (v - (Q[q][5] || 0)) * Q[q][2] : v, from = (q, v) => metric ? v / Q[q][2] + (Q[q][5] || 0) : v;
    const name = q => Q[q][metric ? 1 : 0], show = (q, v, d = Q[q][metric ? 4 : 3]) => num(to(q, v), d), say = (q, v, d) => `${show(q, v, d)}${q === 'f' ? '' : ' '}${name(q)}`;
    const ctx = { get metric() { return metric; }, to, from, name, show, say, num };
    /* each box remembers its value in US units, so switching units and back never changes a number */
    const take = el => { const t = el.value.trim(), n = Number(t); el._us = t === '' || el.validity.badInput || !Number.isFinite(n) ? NaN : el.dataset.q ? from(el.dataset.q, n) : n; };
    const put = el => { if (el.matches('input[type=number]')) el.value = Number.isFinite(el._us) ? +(el.dataset.q ? to(el.dataset.q, el._us) : el._us).toFixed(el.dataset.q ? Math.max(Q[el.dataset.q][metric ? 4 : 3], metric ? 0 : 2) : 3) : ''; const u = el.parentElement.querySelector('[data-u]'); if (u && el.dataset.q) u.textContent = name(el.dataset.q); };
    const fresh = el => { if (el.matches('input[type=number]') && !('_us' in el)) { const d = el.getAttribute('value'); el._us = d === null || d === '' ? NaN : Number(d); put(el); } };
    const value = el => el.matches('input[type=number]') ? el._us : el.value;
    const press = () => document.querySelectorAll('[data-units]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.units === 'si') === metric)));

    const draw = () => {
      const v = {}, bad = [];
      for (const el of all()) {
        fresh(el); el.removeAttribute('aria-invalid'); const x = value(el), k = el.dataset.k;
        if (el.matches('input[type=number]')) {
          const empty = el.value.trim() === '' && !el.validity.badInput, lo = el.dataset.lo === undefined ? 0 : +el.dataset.lo;
          if (empty && 'opt' in el.dataset) { v[k] = null; continue; }
          if (!Number.isFinite(x) || x < lo || ('above' in el.dataset && x <= lo) || (el.dataset.hi && x > +el.dataset.hi) || ('whole' in el.dataset && !Number.isInteger(x))) { bad.push(el); continue; }
        }
        v[k] = x;
      }
      bad.forEach(el => el.setAttribute('aria-invalid', 'true'));
      const r = bad.length ? null : render(v, ctx); last = r;
      out.classList.toggle('stale', !r || !!r.stale);
      const s = r || { kind: 'none', head: 'Check the marked boxes', say: 'Each one needs a number that makes sense there. The answer updates when they’re filled in.' };
      status.className = `sr-status ${s.kind}`; status.querySelector('h2').textContent = s.head; status.querySelector('p').textContent = s.say;
      for (const b of document.querySelectorAll('[data-do=copy],[data-do=link]')) b.disabled = !r || !!r.stale;
    };

    const link = () => { const p = new URLSearchParams(); if (metric) p.set('u', 'si'); for (const el of all()) { const x = value(el); const none = typeof x === 'number' && !Number.isFinite(x); if (!el.closest('[data-free]') && !(none && !('opt' in el.dataset))) p.set(el.dataset.k, none ? '' : typeof x === 'number' ? +x.toFixed(4) : x); } extra?.save(p); return `${location.origin}${location.pathname}#${p}`; };
    const saved = () => { try { return JSON.parse(localStorage.getItem('obWidgets') || '{}')[id]?.data || ''; } catch { return ''; } };
    const open = first => {
      const mine = priv && (location.hash === '#last' || (first && resume && !solo)) ? saved() : '', hash = priv ? mine : location.hash; if (location.hash === '#last') history.replaceState(null, '', location.pathname + location.search);
      const p = new URLSearchParams(hash.slice(1)); if (!/[=]/.test(hash)) return;
      metric = p.get('u') === 'si'; extra?.load(p);
      for (const el of all()) { const x = p.get(el.dataset.k); fresh(el); if (x === null || el.closest('[data-free]')) continue; if (el.matches('input[type=number]')) el._us = x.trim() === '' ? ('opt' in el.dataset ? NaN : el._us) : Number.isFinite(Number(x)) ? Number(x) : el._us; else if (!el.matches('select') || [...el.options].some(o => o.value === x)) el.value = x.slice(0, +el.dataset.max || 4000); }
      all().forEach(put); press();
    };
    const units = si => { metric = si; all().forEach(el => { fresh(el); put(el); }); extra?.units?.(ctx); press(); draw(); };
    document.querySelectorAll('[data-units]').forEach(b => b.addEventListener('click', () => units(b.dataset.units === 'si')));

    /* the last answer, kept in this browser so /widgets/ can offer it again */
    const keep = () => { if (solo && window.top !== window) return; try { if (last && !last.stale) { const a = JSON.parse(localStorage.getItem('obWidgets') || '{}'); const h = new URL(link()).hash; a[id] = priv ? { head: last.head, hash: '#last', data: h, at: Date.now() } : { head: last.head, hash: h, at: Date.now() }; localStorage.setItem('obWidgets', JSON.stringify(a)); } } catch { /* private browsing */ } };
    form.addEventListener('input', e => { if (e.target.matches('input[type=number][data-k]')) take(e.target); draw(); keep(); });
    form.addEventListener('change', e => { if (!e.target.matches('input[type=number]')) { draw(); keep(); } });
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('keydown', e => { /* arrow keys move by a useful amount */
      const el = e.target, d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d || !el.dataset?.step) return;
      e.preventDefault(); const s = +el.dataset.step * (metric ? { in: 10, psi: .01 }[el.dataset.q] || 1 : 1); el.value = Math.max('above' in el.dataset ? s : 0, +((Number(el.value) || 0) + d * s).toFixed(4)); el.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const told = document.getElementById('wkSaid'), tell = t => { told.textContent = t; };
    const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); tell(ok); } catch { const b = document.getElementById('wkCopy'); b.hidden = false; b.value = t; b.focus(); b.select(); tell('Your browser blocked copying. Copy it from the box.'); } };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-do]'); if (!b) return;
      if (b.dataset.do === 'copy' && last) copy(`${document.querySelector('h1').textContent} by OpenBatch\n${last.head}\n${last.lines.join('\n')}\n${priv ? location.origin + location.pathname : link()}`, priv ? 'Copied.' : 'Answer copied, with a link that opens these numbers.');
      if (b.dataset.do === 'link' && last) copy(link(), 'Link copied. Anyone who opens it sees these numbers.');
      if (b.dataset.do === 'print') print();
      if (b.dataset.do === 'clear') { try { const a = JSON.parse(localStorage.getItem('obWidgets') || '{}'); delete a[id]; localStorage.setItem('obWidgets', JSON.stringify(a)); } catch { /* nothing saved */ } history.replaceState(null, '', location.pathname + location.search); location.reload(); }
      if (b.dataset.do === 'embed') copy(document.getElementById('wkEmbed').value, 'Code copied. Paste it into your web page.');
    });
    open(true); all().forEach(fresh); draw(); extra?.units?.(ctx);
    addEventListener('hashchange', () => { open(); extra?.units?.(ctx); draw(); });
    let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(draw, 150); });
    return { draw, ctx, put, fresh, link, keep };
  };

  /* inside another site's page, say whose it is and open links in a new tab */
  if (solo && window.top !== window) {
    const b = document.createElement('base'); b.target = '_blank'; document.head.append(b);
    const p = document.createElement('p'); p.className = 'wk-from'; p.innerHTML = `<a href="/${id}/">Open the full page on openbatch.app</a>`; document.getElementById('main').append(p);
  }
  /* anything a visitor typed, before it goes into the page */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* A list of things with the same boxes, such as loads, mixes or readings: one folded row each. It gives start() its extra.save and extra.load.
     fields: [{ k, label, type: number | text | time | date | datetime-local | select, q, unit, step, more, options: [[value, name]], full, now }].
     sum(row, ctx) is the line shown while a row is folded. read(v) gives the rows as plain objects, with null for a number left blank. */
  const rows = ({ list, add, one, fields, sum, max = 60, on, more: also = {} }) => {
    let ids = [], next = 1; const pre = list.id, self = { tool: null }, el = (n, k) => document.getElementById(`${pre}-${n}-${k}`);
    const order = () => [...list.children].forEach((li, i) => { li.querySelector('summary b').textContent = `${one} ${i + 1}`; li.querySelector('.pc-x').setAttribute('aria-label', `Remove ${one.toLowerCase()} ${i + 1}`); });
    const box = (n, f, r) => {
      const a = `id="${pre}-${n}-${f.k}" data-k="${pre}${n}${f.k}"`, v = r[f.k] ?? f.start ?? '', lab = `<span>${f.label}</span>`, full = f.full ? ' class="full"' : '', wrap = b => `<label${full} for="${pre}-${n}-${f.k}">${lab}${b}</label>`;
      if (f.type === 'select') return wrap(`<select ${a}>${f.options.map(([x, t]) => `<option value="${x}"${x === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`);
      if (f.type === 'number') return wrap(`<span class="sr-in"><input ${a} type="number" inputmode="decimal" step="any" data-opt ${f.q ? `data-q="${f.q}"` : ''} data-step="${f.step || 1}" value="${v}" ${f.more || ''}>${f.q || f.unit ? `<i ${f.q ? 'data-u' : ''}>${f.unit || ''}</i>` : ''}</span>`);
      return wrap(`<input ${a} type="${f.type || 'text'}" ${f.type ? '' : 'maxlength="80"'} value="${esc(v)}">`) + (f.now ? `<button type="button" class="wk-now" data-now="${f.k}">${f.now}</button>` : '');
    };
    const put = (r = {}, open) => {
      const n = next++, li = document.createElement('li'); li.className = 'pc-part'; li.dataset.free = '';
      li.innerHTML = `<details class="wt-one"${open ? ' open' : ''}><summary><b></b><span></span></summary><div class="form">${fields.map(f => box(n, f, r)).join('')}<button type="button" class="pc-x">Remove</button></div></details>`;
      li.querySelector('.pc-x').addEventListener('click', () => { ids = ids.filter(x => x !== n); li.remove(); order(); self.tool?.draw(); self.tool?.keep(); add?.focus(); });
      li.querySelectorAll('[data-now]').forEach(b => b.addEventListener('click', () => { const i = el(n, b.dataset.now), d = new Date(), p = x => String(x).padStart(2, '0'), hm = `${p(d.getHours())}:${p(d.getMinutes())}`; i.value = i.type === 'time' ? hm : `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${hm}`; i.dispatchEvent(new Event('change', { bubbles: true })); }));
      ids.push(n); list.append(li); order(); on?.(li, n); if (self.tool) { self.tool.draw(); if (open) li.querySelector('input,select').focus(); } return li;
    };
    const read = v => ids.map(n => Object.fromEntries(fields.map(f => { const x = v[`${pre}${n}${f.k}`]; return [f.k, typeof x === 'string' ? x.trim() : x]; })));
    add?.addEventListener('click', () => { if (ids.length < max) put(typeof self.blank === 'function' ? self.blank() : {}, true); });
    return Object.assign(self, {
      put, read, clear: () => { ids = []; list.innerHTML = ''; }, get size() { return ids.length; }, el: (i, k) => el(ids[i], k),
      say: (v, c) => read(v).forEach((r, i) => { list.children[i].querySelector('summary span').textContent = sum(r, c, i); }),
      extra: { ...also,
        save: p => p.set('rows', JSON.stringify(ids.map(n => Object.fromEntries(fields.map(f => { const e = el(n, f.k); return [f.k, f.type === 'number' ? (Number.isFinite(e._us) ? +e._us.toFixed(4) : null) : e.value]; }))))),
        load: p => { let a; try { a = JSON.parse(p.get('rows')); } catch { return; } if (!Array.isArray(a)) return; self.clear(); a.slice(0, max).forEach(r => { const x = {}; fields.forEach(f => { const y = r?.[f.k]; if (y === null || y === undefined) return; if (f.type === 'number') { if (Number.isFinite(Number(y))) x[f.k] = Number(y); } else if (f.type === 'select') { if (f.options.some(o => o[0] === y)) x[f.k] = y; } else x[f.k] = String(y).slice(0, 80); }); put(x); }); } }
    });
  };
  window.OBW = { start, num, esc, rows };
})();
