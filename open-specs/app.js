/* OpenSpecs (/open-specs/): the wording checker and the draft builder. Everything runs in the visitor's browser; nothing is sent or stored. */
(() => {
  'use strict';
  const { check, SOURCES } = window.OBSpecRules, { OPTIONS, WHO, draft, flat, text } = window.OBSpecDraft, docx = window.OBSpecDocx;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
  const save = (blocks, name) => {
    const a = el('a'); a.href = URL.createObjectURL(new Blob([docx.write(blocks)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  /* ---------- the checker ---------- */
  const SAMPLE = `2.1 CONCRETE MATERIALS
A. Portland Cement: ASTM C150, Type I or II, low-alkali.
B. Fly Ash: ASTM C618, Class F only. Fly ash shall not exceed 20 percent of cementitious material.
2.2 CONCRETE MIXES
A. Compressive strength: 4,000 psi at 28 days for all concrete.
B. Minimum cementitious content: 564 lb per cubic yard.
C. Maximum water-cement ratio: 0.45.
D. Slump: 4 inches maximum.
3.1 PLACEMENT
A. Comply with ACI 318 and ACI 304R.
B. Discharge concrete within 90 minutes of batching.`;
  const form = $('osCheck'), box = $('os-text'), file = $('os-file'), out = $('osFound');
  let turn = 0;
  const wipe = () => { turn++; out.hidden = true; out.replaceChildren(); };
  const say = (title, more) => { out.replaceChildren(); const m = el('div', 'ea-out'); m.append(el('h3', '', title), el('p', '', more)); out.append(m); out.hidden = false; out.focus({ preventScroll: true }); out.scrollIntoView({ block: 'nearest' }); };
  const src = r => { const p = el('p', 'os-src', 'Source: '); r.src.forEach((k, i) => { const a = el('a', '', SOURCES[k][0]); a.href = SOURCES[k][2]; if (i) p.append('; '); p.append(a); }); return p; };
  const line = (cls, k, t) => { const p = el('p', cls); p.append(el('span', 'os-k', k), t); return p; };
  const report = r => {
    const n = r.found.length, m = r.missing.length, blocks = [{ type: 'title', text: 'Concrete specification: wording to review' }, { type: 'note', text: 'Made with OpenSpecs by OpenBatch. It looks for known phrases and doesn’t replace a review by the design professional responsible for the specification.' }];
    out.replaceChildren(el('h3', 'os-sum', n || m ? [n && `${n} ${n === 1 ? 'thing' : 'things'} to look at`, m && `${m} ${n ? 'to consider adding' : m === 1 ? 'thing to consider adding' : 'things to consider adding'}`].filter(Boolean).join(', and ') : 'None of the phrases we look for turned up'));
    if (!n && !m) out.append(el('p', '', 'The check knows a set list of phrases, so it’s still worth reading the section against the list below.'));
    if (n) {
      const ul = el('ul', 'os-hits'); blocks.push({ type: 'h', text: 'Wording to look at' });
      for (const { rule, quotes } of r.found) {
        const li = el('li'), q = el('div', 'os-q'); li.append(el('h4', '', rule.title));
        quotes.slice(0, 3).forEach(t => q.append(el('q', '', t.length > 220 ? t.slice(0, 217) + '…' : t)));
        if (quotes.length > 3) q.append(el('span', 'sm', `and ${quotes.length - 3} more like it`));
        li.append(q, el('p', '', rule.why), line('os-now', 'Consider', rule.now), src(rule)); ul.append(li);
        blocks.push({ type: 'a', text: rule.title }, ...quotes.map(t => ({ type: 'sub', text: `“${t}”` })), { type: 'p0', text: `Why: ${rule.why}` }, { type: 'p0', text: `Consider: ${rule.now} (For the ${rule.who}.)` });
      }
      out.append(ul);
    }
    if (m) {
      const ul = el('ul', 'os-miss'); blocks.push({ type: 'h', text: 'Not mentioned in the text' }); out.append(el('h4', 'os-mh', 'Not mentioned in your text'));
      for (const x of r.missing) { const li = el('li'); li.append(el('b', '', x.title), ' ' + x.now); ul.append(li); blocks.push({ type: 'p0', text: `${x.title}: ${x.now} (For the ${x.who}.)` }); }
      out.append(ul);
    }
    if (r.short) out.append(el('p', 'sm', 'This is a short extract. Paste the whole section to see what it leaves out.'));
    if (n || m) { const row = el('div', 'btnrow'), b = el('button', 'btn dark', 'Download this list for Word'); b.type = 'button'; b.addEventListener('click', () => save(blocks, 'OpenSpecs-review.docx')); row.append(b); out.append(row); }
    out.hidden = false; out.focus({ preventScroll: true }); out.scrollIntoView({ block: 'start' });
  };
  file.addEventListener('change', async () => {
    const f = file.files[0]; wipe(); if (!f) return; const mine = turn;
    try {
      if (f.size > 20e6) throw new Error('too large');
      const bytes = new Uint8Array(await f.arrayBuffer()), t = bytes[0] === 80 && bytes[1] === 75 ? await docx.read(bytes) : /\.txt$/i.test(f.name) ? new TextDecoder().decode(bytes) : null;
      if (mine !== turn) return;
      if (!t || !t.trim()) throw new Error('no text');
      box.value = t; report(check(t));
    } catch (e) { if (mine === turn) say('We couldn’t read that file', 'Use a .docx or .txt file, or copy the text from Word or a PDF and paste it in the box.'); }
  });
  box.addEventListener('input', wipe);
  form.addEventListener('reset', wipe);
  form.addEventListener('submit', e => { e.preventDefault(); if (!box.value.trim()) { say('There’s nothing to check yet', 'Open a file, paste your concrete section, or try the example.'); return; } report(check(box.value)); });
  $('osSample').addEventListener('click', () => { file.value = ''; box.value = SAMPLE; report(check(SAMPLE)); });

  /* ---------- the builder ---------- */
  const build = $('osBuild'), list = $('osClasses');
  const pick = (label, key, options, value) => { const l = el('label', '', label), s = el('select'); s.dataset.k = key; for (const [v, t] of options) { const o = el('option', '', t); o.value = v; s.append(o); } s.value = value; l.append(s); return l; };
  const type = (label, key, value, more = {}) => { const l = el('label', '', label), i = el('input'); i.dataset.k = key; Object.assign(i, more); i.value = value; l.append(i); return l; };
  const open = o => [['', 'Not decided yet'], ...o];
  const number = () => [...list.children].forEach((c, i) => { c.querySelector('h3').textContent = `Class ${String.fromCharCode(65 + i)}`; const b = c.querySelector('.os-x'); b.hidden = list.children.length === 1; b.setAttribute('aria-label', `Remove Class ${String.fromCharCode(65 + i)}`); });
  const add = name => {
    if (list.children.length > 15) return null;
    const c = el('div', 'os-class'), top = el('div', 'os-ct'), x = el('button', 'os-x', 'Remove'), g = el('div', 'form'); x.type = 'button';
    x.addEventListener('click', () => { const next = c.nextElementSibling || c.previousElementSibling; c.remove(); number(); show(); next.querySelector('input').focus(); });
    top.append(el('h3'), x);
    g.append(type('Where it’s used', 'name', name === 'Something else' ? '' : name, { maxLength: 60 }), type('Strength, psi', 'psi', '', { type: 'number', min: 1000, step: 100, inputMode: 'numeric' }),
      pick('Strength needed by', 'age', [['3', '3 days'], ['7', '7 days'], ['28', '28 days'], ['56', '56 days'], ['90', '90 days']], '28'), pick('Largest aggregate', 'agg', ['3/8', '1/2', '3/4', '1', '1-1/2'].map(v => [v, `${v} in.`]), '3/4'),
      pick('Freezing', 'f', open(OPTIONS.f), ''), pick('Sulfate in soil or water', 's', open(OPTIONS.s), ''), pick('Contact with water', 'w', open(OPTIONS.w), ''), pick('Corrosion of steel', 'c', open(OPTIONS.c), ''),
      pick('Steel in the concrete', 'steel', open([['rebar', 'Reinforcing steel'], ['pre', 'Prestressed or post-tensioned'], ['none', 'None']]), ''));
    c.append(top, g); list.append(c); number(); return c;
  };
  const state = () => ({ project: $('os-project').value, kind: $('os-kind').value, code: $('os-code').value || '19', codeSure: !!$('os-code').value, carbon: $('os-carbon').value,
    newer: $('os-newer').checked, trial: $('os-trial').checked, onsite: $('os-onsite').checked, shrink: $('os-shrink').checked,
    classes: [...list.children].map(c => Object.fromEntries([...c.querySelectorAll('[data-k]')].map(i => [i.dataset.k, i.value]))) });
  /* anything still in [brackets] is marked, so it can't be missed */
  const marked = (e, t) => { t.split(/(\[[^\]]*\])/).forEach(x => e.append(x[0] === '[' ? el('mark', '', x) : x)); return e; };
  let now;
  const show = () => {
    now = draft(state()); $('osName').textContent = `Section ${now.number}`; $('osSaid').textContent = '';
    const paper = $('osDraft'); paper.replaceChildren(el('p', 'os-t', `SECTION ${now.number} – ${now.title}`));
    if (now.project) paper.append(el('p', '', `Project: ${now.project}`));
    for (const b of now.blocks) {
      if (b.type === 'table') {
        const w = el('div', 'os-tw'), t = el('table'), h = el('thead'), r = el('tr'), body = el('tbody'); w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Concrete class schedule');
        b.head.forEach(x => { const th = el('th', '', x); th.scope = 'col'; r.append(th); }); h.append(r);
        b.rows.forEach(cells => { const tr = el('tr'); cells.forEach(x => tr.append(marked(el('td'), x))); body.append(tr); }); t.append(h, body); w.append(t); paper.append(w);
      } else paper.append(marked(el('p', 'os-' + b.type), b.text));
    }
    const n = now.todo.length; $('osCount').textContent = `${n} ${n === 1 ? 'item' : 'items'}. The list goes at the top of your Word file.`;
    $('osTodo').replaceChildren(...Object.keys(WHO).flatMap(w => { const mine = now.todo.filter(t => t.who === w); if (!mine.length) return []; const ul = el('ul'); mine.forEach(t => ul.append(el('li', '', t.what))); return [el('h4', '', WHO[w]), ul]; }));
  };
  build.addEventListener('input', show); build.addEventListener('submit', e => e.preventDefault());
  build.addEventListener('reset', () => setTimeout(() => { list.replaceChildren(); add('Footings'); show(); }, 0));
  build.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => { const c = add(b.dataset.add); if (!c) { $('osSaid').textContent = 'A draft holds up to 16 classes.'; return; } show(); c.querySelector('input').focus(); }));
  $('osWord').addEventListener('click', () => { save(flat(now), `${(now.project || 'OpenSpecs').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'OpenSpecs'}-${now.number.replace(/ /g, '-')}-draft.docx`); $('osSaid').textContent = 'Your draft was downloaded.'; });
  $('osCopy').addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(text(now)); ok = true; } catch (e) { /* not allowed here */ } $('osSaid').textContent = ok ? 'Copied. Paste it into your document.' : 'Copying isn’t available here. Use the download instead.'; });
  add('Footings'); show();
})();
