/* OpenSpecs (/open-specs/): the specification review and the draft builder. Reading and reviewing happen in the visitor's browser and nothing
   is stored. The review is always private first. It leaves the browser only when the visitor has seen it and presses Send: see sendBox() and send() below. */
(() => {
  'use strict';
  const R = window.OBSpecRules, P = window.OBSpecReport, { OPTIONS, WHO, draft, flat, text } = window.OBSpecDraft, docx = window.OBSpecDocx, pdf = window.OBSpecPdf;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
  const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const keep = (data, name, type) => { const a = el('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const save = (blocks, name) => keep(docx.write(blocks), name, DOCX);

  /* ---------- the review ---------- */
  const SAMPLE = `SECTION 03 30 00 CAST-IN-PLACE CONCRETE (invented example)
2.1 CONCRETE MATERIALS
A. Portland Cement: ASTM C150, Type I or II, low-alkali.
B. Fly Ash: ASTM C618, Class F only. Fly ash shall not exceed 20 percent of cementitious material.
2.2 CONCRETE MIXES
A. Compressive strength: 4,000 psi at 28 days for all concrete.
B. Minimum cementitious content: 564 lb per cubic yard.
C. Maximum water-cement ratio: 0.45.
D. Slump: 4 inches maximum.
E. Exterior slabs: water-cement ratio of 0.50 or less.
2.3 SUSTAINABILITY
A. Reduce embodied carbon of concrete by 20 percent. Coordinate with LEED requirements.
3.1 PLACEMENT
A. Comply with ACI 318 and ACI 304R.
B. Discharge concrete within 90 minutes of batching.`;
  const form = $('osCheck'), box = $('os-text'), file = $('os-file'), out = $('osFound');
  let turn = 0, now1 = null; /* now1: { paras, notes, file, hash, r, d, when, saved, keep, share } */
  const wipe = () => { turn++; now1 = null; $('osScope').textContent = ''; out.hidden = true; out.replaceChildren(); };
  const land = () => { out.hidden = false; out.focus({ preventScroll: true }); out.scrollIntoView({ block: 'start' }); };
  const say = (title, more) => { out.replaceChildren(); const m = el('div', 'ea-out'); m.append(el('h3', '', title), el('p', '', more)); out.append(m); land(); };
  const scope = () => ({ kind: $('os-type').value, code: $('os-edition').value, place: $('osPlaceRow').hidden ? '' : $('os-place').value.trim(), programs: [...form.querySelectorAll('[name=program]:checked')].map(i => i.value) });
  const meta = () => ({ ...scope(), file: now1.file, hash: now1.hash, notes: now1.notes, when: now1.when, reviewer: ($('os-reviewer') || {}).value || '' });
  const sha = async bytes => { try { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch (e) { return ''; } };

  const start = (paras, notes, name, hash) => { now1 = { paras, notes, file: name, hash, d: {}, when: new Date().toISOString(), saved: true }; now1.r = R.review(paras, scope()); now1.keep = done(); now1.share = sendBox(); paint(); land(); };
  const line = (k, t) => { const p = el('p'); p.append(el('b', '', k + ' '), t); return p; };
  const paint = () => {
    const { r, d } = now1, n = r.found.length, top = el('div', 'os-top'), name = el('div'), acts = el('div', 'os-acts');
    name.append(el('p', 'os-file', now1.file || 'Pasted text'), el('h3', 'os-sum', n ? P.plural(n, 'finding', 'findings') + ' to review' : 'None of the wording we look for turned up'), el('p', 'sm', 'This review ran in your browser. Your original document is unchanged.'));
    for (const [t, f] of [['Customize this review', () => { const a = $('os-about'); a.open = true; a.scrollIntoView({ block: 'center' }); a.firstElementChild.focus({ preventScroll: true }); }], ['Start over', () => { form.reset(); form.scrollIntoView({ block: 'start' }); }]]) { const x = el('button', 'btn line', t); x.type = 'button'; x.addEventListener('click', f); acts.append(x); }
    top.append(name, acts); out.replaceChildren(top);
    /* one tile for each kind of result; pressing it shows only those */
    let only = ''; const tiles = el('div', 'os-tiles'); tiles.setAttribute('role', 'group'); tiles.setAttribute('aria-label', 'Show one kind of finding');
    for (const [k, t] of Object.entries(R.RESULTS)) { const m = r.found.filter(f => f.result === k).length; if (!m) continue; const x = el('button', 'os-tile'); x.type = 'button'; x.dataset.r = k; x.setAttribute('aria-pressed', 'false'); x.append(el('b', '', m), el('span', '', t)); x.addEventListener('click', () => { only = only === k ? '' : k; [...tiles.children].forEach(y => y.setAttribute('aria-pressed', String(y.dataset.r === only))); filter(); }); tiles.append(x); }
    if (n) out.append(tiles);
    const notes = [...now1.notes, ...r.notes]; if (r.short) notes.push('This is a short extract. Review the whole section to see what it leaves out.');
    if (notes.length) { const u = el('ul', 'os-notes'); notes.forEach(t => u.append(el('li', '', t))); out.append(u); }
    const bar = el('div', 'os-bar form'), kind = pick('Topic', 'kind', [['', 'Everything'], ...Object.entries(R.KINDS).filter(([k]) => r.found.some(f => f.kind === k))], ''), dec = pick('Decision', 'dec', [['', 'Any'], ...Object.entries(P.DECISIONS)], '');
    const count = el('p', 'os-count sm'); count.setAttribute('role', 'status'); bar.append(kind, dec);
    const grid = el('div', 'os-desk'), left = el('div', 'os-docpane'), right = el('div', 'os-list'), paper = el('div', 'os-read'); paper.id = 'osRead'; paper.tabIndex = 0; paper.setAttribute('role', 'region'); paper.setAttribute('aria-label', 'Your document, as it was read');
    const marks = new Map(); for (const f of r.found) for (const h of f.hits) (marks.get(h.i) || marks.set(h.i, []).get(h.i)).push([h.text, f]);
    let page = 0;
    for (const c of r.clauses) {
      if (c.page && c.page !== page) paper.append(el('p', 'os-pg', `Page ${page = c.page}`));
      const p = el('p', c.head ? 'os-h' : ''); p.id = `os-p${c.i}`; 
      const hits = [...new Map((marks.get(c.i) || []).map(([t, f]) => [t, f]))].map(([t, f]) => [c.text.indexOf(t), t, f]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]);
      let at = 0; for (const [i, t, f] of hits) { if (i < at) continue; p.append(c.text.slice(at, i)); const m = el('mark', '', t); m.addEventListener('click', () => { const x = $(`os-f-${f.id}`); x.open = true; x.scrollIntoView({ block: 'nearest' }); }); p.append(m); at = i + t.length; }
      p.append(c.text.slice(at)); paper.append(p);
    }
    left.append(el('h4', '', 'Your document'), paper); right.append(el('h4', '', 'What we found'), count);
    const cards = r.found.map(f => card(f, d, () => { now1.saved = false; filter(); now1.share.refresh(); })); right.append(...cards.map(c => c.box)); if (cards[0]) cards[0].box.open = true;
    const filter = () => { let v = 0; for (const c of cards) { const x = P.of(d, c.f.id).choice, ok = (!only || c.f.result === only) && (!kind.lastChild.value || c.f.kind === kind.lastChild.value) && (!dec.lastChild.value || x === dec.lastChild.value); c.box.hidden = !ok; v += ok; } const left1 = P.tally(r, d)[0][1]; count.textContent = `${v === n ? '' : `Showing ${v} of ${n}. `}${left1 ? `${n - left1} of ${n} decided.` : n ? 'Every finding has a decision.' : ''}`; };
    bar.addEventListener('change', filter); grid.append(right, left);
    if (n) out.append(bar); out.append(grid); filter();
    if (r.standards.length) { const s = el('details', 'os-std'), u = el('ul'); s.append(el('summary', '', `Standards named in your document (${r.standards.length})`), el('p', 'sm', 'Editions as you wrote them. Compare them with the ones your building code adopts.'), u); r.standards.forEach(x => u.append(el('li', '', `${x.name}: ${x.editions.join(', ') || 'no edition given'}`))); out.append(s); }
    out.append(now1.keep, now1.share);
  };
  const card = (f, d, changed) => {
    const was = P.of(d, f.id), b = el('details', 'os-f'), s = el('summary'), top = el('span', 'os-ft', `${f.n}. ${f.title}`), chip = el('span', 'os-chip2'), more = el('span', 'os-fm', `${R.RESULTS[f.result]} · ${P.places(f)}`); b.id = `os-f-${f.id}`;
    const set = v => { d[f.id] = { ...P.of(d, f.id), ...v }; };
    s.append(top, more, chip); b.append(s); const body = el('div', 'os-fb'); b.append(body);
    f.hits.slice(0, 6).forEach(h => { const q = el('div', 'os-q'), go = el('button', 'os-x', `Show it in the document`); go.type = 'button'; go.setAttribute('aria-label', `Show it in the document: ${h.where}`); go.addEventListener('click', () => { const p = $(`os-p${h.i}`), box1 = $('osRead'); box1.querySelectorAll('.on').forEach(x => x.classList.remove('on')); p.classList.add('on'); box1.scrollTop = p.offsetTop - box1.clientHeight / 3; box1.scrollIntoView({ block: 'nearest' }); box1.focus({ preventScroll: true }); }); q.append(el('q', '', h.text), go); body.append(q); });
    if (f.hits.length > 6) body.append(el('p', 'sm', `And ${f.hits.length - 6} more. The report lists them all.`));
    body.append(line('Why it’s flagged:', f.why), line('Check first:', f.first), line('Next step:', f.next));
    if (f.src.length) { const p = el('p', 'os-src', 'Source: '); f.src.forEach((k, i) => { const x = R.SOURCES[k], a = el('a', '', x.title); a.href = x.url; if (i) p.append('; '); p.append(a, ` (${x.role[0].toLowerCase()}${x.role.slice(1)})`); }); body.append(p); }
    const words = window.OTterms && OTterms.row(f.id); if (words) body.append(words);
    const choice = el('div', 'os-pick'), lead = el('p', 'os-pickh', 'Your decision'), note = type('Reason (optional)', 'note', was.note, { maxLength: 400 }), edit = el('div', 'os-edit form'), area = el('label', '', 'Draft revision. Your wording to edit, and not yet approved'), ta = el('textarea'), by = type('Confirmed by', 'by', was.by, { maxLength: 120, placeholder: 'Engineer or architect responsible' });
    ta.rows = 4; ta.value = was.draft || f.draft; area.append(ta); edit.append(area, by); edit.hidden = was.choice !== 'change';
    lead.id = `os-d-${f.id}`; choice.setAttribute('role', 'group'); choice.setAttribute('aria-labelledby', lead.id);
    const row = el('div', 'os-dec form'); row.append(note); body.append(lead, choice, row, edit);
    const tag = () => { const c = P.of(d, f.id).choice; chip.textContent = P.DECISIONS[c]; chip.dataset.c = c; for (const x of choice.children) x.setAttribute('aria-pressed', String(x.dataset.c === c)); };
    for (const [k, t] of Object.entries(P.DECISIONS)) { if (k === 'pending') continue; const x = el('button', '', t); x.type = 'button'; x.dataset.c = k; choice.append(x);
      x.addEventListener('click', () => { const c = P.of(d, f.id).choice === k ? 'pending' : k; set({ choice: c, draft: c === 'change' ? ta.value : '' }); edit.hidden = c !== 'change'; tag(); changed(); }); }
    note.lastChild.addEventListener('input', () => { set({ note: note.lastChild.value }); now1.saved = false; }); ta.addEventListener('input', () => set({ draft: ta.value })); by.lastChild.addEventListener('input', () => set({ by: by.lastChild.value }));
    tag(); return { box: b, f };
  };
  const base = () => (now1.file || 'OpenSpecs').replace(/\.\w+$/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'OpenSpecs';
  const done = () => {
    const w = el('div', 'os-done'), who = el('div', 'form'), row = el('div', 'btnrow'); who.append(type('Reviewer’s name for the report (optional)', 'reviewer', '', { id: 'os-reviewer', maxLength: 120, autocomplete: 'name' }));
    const b = (cls, t, f) => { const x = el('button', 'btn ' + cls, t); x.type = 'button'; x.addEventListener('click', f); row.append(x); return x; };
    b('dark', 'Download the report for Word', () => { save(P.word(now1.r, meta(), now1.d), `${base()}-review.docx`); now1.saved = true; });
    b('line', 'Download the data (JSON)', () => { keep(JSON.stringify(P.data(now1.r, meta(), now1.d), null, 2), `${base()}-review.json`, 'application/json'); now1.saved = true; });
    w.append(el('h4', '', 'Keep your review'), el('p', 'sm', 'Your decisions stay on this page only, so download the report before you leave.'), who, row); return w;
  };
  /* sending: through the form service when src/_data/inquiry.json has a "specs" key, or else as a draft in the visitor's own email app */
  const byForm = !!form.dataset.key;
  const mailLines = () => P.mail(now1.r, meta(), now1.d, { name: ($('os-name') || {}).value || $('os-reviewer').value || '', firm: ($('os-firm') || {}).value || '', email: ($('os-mail') || {}).value || '', message: ($('os-say') || {}).value || '' });
  const note1 = () => byForm ? mailLines() : ['My OpenSpecs report is attached.', '', ...mailLines().filter(l => !/: —?$/.test(l))];
  /* the report as it will be attached, drawn from the same blocks as the Word file */
  const sheet = blocks => blocks.map(b => { if (b.type !== 'table') return el('p', 'osr-' + b.type, b.text); const w = el('div', 'os-tw'), t = el('table'), h = el('thead'), g = el('tbody'), row = (tag, cells) => { const tr = el('tr'); cells.forEach(x => { const c = el(tag, '', x); if (tag === 'th') c.scope = 'col'; tr.append(c); }); return tr; }; h.append(row('th', b.head)); g.append(...b.rows.map(x => row('td', x))); t.append(h, g); w.append(t); return w; });
  const sendBox = () => {
    const w = el('div', 'os-done os-send'), o = el('div'), row = el('div', 'btnrow'), see = el('details', 'os-peek'), body = el('div'), b = el('button', 'btn dark', byForm ? 'Send to OpenBatch’s technical team' : 'Email OpenBatch’s technical team'); w.id = 'osSend'; b.type = 'button'; b.id = 'osSendGo'; o.id = 'osSent'; o.setAttribute('role', 'status');
    w.append(el('h4', '', 'Want help with it?'), el('p', 'sm', byForm ? `You can send the report to our technical team at ${OBaddr('t')}, with copies to ${OBaddr('g')} and to you, so we can carry on by email. Nothing is sent until you press Send.` : `This downloads your report and opens an email to ${OBaddr('t')} and ${OBaddr('g')}. Attach the report and press Send in your email app. We’ll carry on from there.`));
    if (byForm) {
      const f = el('div', 'form'), one = (t, id, more) => type(t, id, '', { id, ...more }), ok = el('label', 'full ot-ok'), tick = el('input'), trap = el('input'); tick.type = trap.type = 'checkbox'; tick.id = 'os-agree'; trap.id = 'os-trap'; trap.name = 'botcheck'; trap.tabIndex = -1; trap.hidden = true; trap.setAttribute('aria-label', 'Leave this empty');
      ok.append(tick, el('span', '', `I may share this report, and I agree that OpenSpecs emails it to ${OBaddr('t')} and ${OBaddr('g')}. It quotes the clauses it flags.`));
      f.append(one('Your name', 'os-name', { autocomplete: 'name', maxLength: 100 }), one('Your email', 'os-mail', { type: 'email', autocomplete: 'email', maxLength: 160 }), one('Firm (optional)', 'os-firm', { autocomplete: 'organization', maxLength: 120 }), one('What would you like help with? (optional)', 'os-say', { maxLength: 400 }), ok, trap); w.append(f);
    }
    /* exactly what goes, made afresh each time it is opened or changed */
    const fill = () => { if (!see.open || !now1) return; const paper = el('div', 'os-read'), msg = el('div', 'os-msg'); paper.tabIndex = 0; paper.setAttribute('role', 'region'); paper.setAttribute('aria-label', 'The report'); paper.append(...sheet(P.word(now1.r, meta(), now1.d))); note1().forEach(l => msg.append(el('p', '', l || '\u00a0')));
      body.replaceChildren(el('h5', '', 'The message'), msg, el('h5', '', `The attachment: ${base()}-review.docx`), paper, el('p', 'sm', 'That’s everything. Your original file isn’t included.')); };
    see.append(el('summary', '', 'See exactly what we would receive'), body); see.addEventListener('toggle', fill); w.addEventListener('change', fill); w.refresh = fill;
    w.append(see, row, o); row.append(b);
    const letter = () => [`${OBaddr('t')},${OBaddr('g')}`, 'Specification review', note1(), o];
    if (!byForm) { const c = el('button', 'btn line', 'Copy email'); c.type = 'button'; c.addEventListener('click', () => OBform.copyDraft(...letter(), 'email')); row.append(c); }
    b.addEventListener('click', () => { if (byForm) { send(); return; } save(P.word(now1.r, meta(), now1.d), `${base()}-review.docx`); now1.saved = true; OBform.open(...letter(), 'Copy email'); }); return w;
  };
  /* the addresses the page names, filled in here so they aren't in its source for address collectors */
  document.querySelectorAll('[data-osaddr]').forEach(n => { n.textContent = OBaddr(n.dataset.osaddr); });
  const send = async () => {
    const o = $('osSent'), b = $('osSendGo'), agree = $('os-agree'), mine = now1;
    const ok = OBform.check([['os-name', v => v ? '' : 'Please add your name.'], ['os-mail', OBform.emailErr]], o);
    if (!ok) return; if (!agree.checked) { o.replaceChildren(el('div', 'out-msg err', 'Please tick the box that says you agree to send us the report.')); agree.focus(); return; }
    if (b.disabled) return; b.disabled = true; o.replaceChildren(el('div', 'out-msg', 'Sending your review…'));
    const email = $('os-mail').value.trim(), f = new FormData(), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 30000);
    for (const [k, v] of Object.entries({ access_key: form.dataset.key, subject: `Specification review: ${$('os-firm').value.trim() || $('os-name').value.trim()}`, from_name: 'OpenSpecs by OpenBatch', name: $('os-name').value.trim(), email, ccemail: `${OBaddr('g')}; ${email}`, message: mailLines().join('\n') })) f.append(k, v);
    if ($('os-trap').checked) f.append('botcheck', 'true');
    f.append('attachment', new File([docx.write(P.word(mine.r, meta(), mine.d))], `${base()}-review.docx`, { type: DOCX }));
    let sent = false; try { const x = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: f, signal: stop.signal }); sent = x.ok && (await x.json()).success === true; } catch (e) { /* said below */ }
    clearTimeout(timer); b.disabled = false; if (now1 !== mine) return;
    if (sent) { b.textContent = 'Send the updated review'; }
    o.replaceChildren(el('div', sent ? 'out-msg' : 'out-msg err', sent ? `Sent to our technical team at ${OBaddr('t')}, with copies to ${OBaddr('g')} and ${email}. We’ll reply on that email.` : 'We couldn’t confirm that your review was sent. Try again, or download the report and email it to us.'));
  };
  const WRONG = { 'old or locked': 'It’s either password protected or in the older .doc format. Save an unprotected copy as .docx or PDF.', locked: 'It’s password protected. Save an unprotected copy, or paste the text.', macros: 'It contains macros, so we don’t open it. Save a copy as a plain .docx.', 'too large': 'It’s too large. Try the concrete section by itself.', 'too long': `It has more than ${pdf.MAX_PAGES} pages. Try the concrete section by itself.`, 'no text': 'It has no text we can read, so it may be a scan. Run text recognition on it first, or paste the text.' };
  /* the file box: says which file it holds, and lights up while one is dragged over it */
  const drop = $('osDrop'), drop0 = [...$('osDropT').childNodes];
  const named = f => { drop.classList.toggle('has', !!f); if (!f) { $('osDropT').replaceChildren(...drop0); return; } $('osDropT').replaceChildren(el('b', '', f.name), ' ', el('u', '', 'Choose another file')); };
  for (const [t, on] of [['dragenter', 1], ['dragover', 1], ['dragleave', 0], ['drop', 0]]) drop.addEventListener(t, () => drop.classList.toggle('over', !!on));
  const pasting = on => { $('osPasteBox').hidden = !on; $('osPaste').setAttribute('aria-expanded', String(on)); };
  $('osPaste').addEventListener('click', () => { const on = $('osPasteBox').hidden; pasting(on); if (on) box.focus(); });
  file.addEventListener('change', async () => {
    const f = file.files[0]; wipe(); named(f); if (!f) return; const mine = turn; box.value = '';
    out.replaceChildren(el('p', 'os-wait', `Reading ${f.name}…`)); out.hidden = false;
    try {
      if (f.size > 25e6) throw new Error('too large');
      const bytes = new Uint8Array(await f.arrayBuffer()), head = String.fromCharCode(...bytes.subarray(0, 5)), hash = await sha(bytes);
      const got = head === '%PDF-' ? await pdf.read(bytes) : head.startsWith('PK') || bytes[0] === 0xD0 ? await docx.read(bytes) : /\.txt$/i.test(f.name) ? { paras: new TextDecoder().decode(bytes).split(/\r?\n/).map(t => ({ text: t })), notes: [] } : null;
      if (mine !== turn) return; if (!got) throw new Error('kind'); if (got.paras.map(p => p.text).join('').trim().length < 20) throw new Error('no text');
      start(got.paras, got.notes, f.name, hash);
    } catch (e) { if (mine === turn) say('We couldn’t read that file', WRONG[e.message] || 'Use a Word (.docx), PDF or text file, or paste the text in the box.'); }
  });
  const paste = async t => { const mine = ++turn; const hash = await sha(new TextEncoder().encode(t)); if (mine === turn) start(t.split(/\r?\n/).map(x => ({ text: x })), [], '', hash); };
  box.addEventListener('input', () => { file.value = ''; named(); wipe(); });
  form.addEventListener('reset', () => { wipe(); named(); pasting(false); setTimeout(place, 0); });
  form.addEventListener('submit', e => { e.preventDefault(); if (!box.value.trim()) { say('There’s nothing to review yet', 'Choose a file, paste your concrete section, or try the example.'); return; } paste(box.value); });
  $('osSample').addEventListener('click', () => { file.value = ''; named(); box.value = SAMPLE; pasting(true); paste(SAMPLE); });
  /* where the project is matters only for a project, or when an agency's rules apply */
  const place = () => { $('osPlaceRow').hidden = $('os-type').value !== 'project' && !form.querySelector('[value=buyclean]').checked; };
  /* a new answer about the project changes what is looked for, and keeps every decision already made */
  $('os-about').addEventListener('change', () => { place(); if (!now1) return; now1.r = R.review(now1.paras, scope()); paint(); const a = el('a', '', 'Back to the findings'); a.href = '#osFound'; $('osScope').replaceChildren(`Review updated: ${P.plural(now1.r.found.length, 'finding', 'findings')}. `, a); });
  place();
  addEventListener('beforeunload', e => { if (now1 && !now1.saved) e.preventDefault(); });

  /* ---------- the builder ---------- */
  const build = $('osBuild'), list = $('osClasses'), parts = $('osParts');
  const pick = (label, key, options, value) => { const l = el('label', '', label), s = el('select'); s.dataset.k = key; for (const [v, t] of options) { const o = el('option', '', t); o.value = v; s.append(o); } s.value = value; l.append(s); return l; };
  const type = (label, key, value, more = {}) => { const l = el('label', '', label), i = el('input'); i.dataset.k = key; Object.assign(i, more); i.value = value; l.append(i); return l; };
  const open = o => [['', 'Not decided yet'], ...o];
  const PARTS = { building: ['Footings', 'Walls', 'Columns', 'Interior slab', 'Elevated slab', 'Exterior slab'], paving: ['Roadway', 'Parking area', 'Walks', 'Curbs'] };
  const kind = () => build.elements.kind.value, cards = () => [...list.children], letter = i => String.fromCharCode(65 + i);
  /* a part that's taken out is kept aside, so choosing it again brings its answers back */
  const aside = new Map();
  const card1 = name => {
    const other = !name, c = el('div', 'os-class'), top = el('div', 'os-ct'), x = el('button', 'os-x', 'Remove'), h = el('h4'), fold = el('details', 'os-eng'), sum = el('summary'), left = el('span', 'os-chip2'), g = el('div', 'form'); x.type = 'button'; c.dataset.part = name || '';
    const use = type('Where it’s used', 'name', name || '', { maxLength: 60 });
    x.addEventListener('click', () => { const next = c.nextElementSibling || c.previousElementSibling; take(c); show(); (next ? next.querySelector('.os-x') : parts.querySelector('button')).focus(); });
    top.append(h, x); sum.append(el('b', '', 'Strength and exposure'), el('span', 'os-hint', 'For your engineer. Leave blank what isn’t decided.'), left);
    if (!other) g.append(use);
    g.append(type('Strength, psi', 'psi', '', { type: 'number', min: 1000, step: 100, inputMode: 'numeric' }),
      pick('Strength needed by', 'age', open([['3', '3 days'], ['7', '7 days'], ['28', '28 days'], ['56', '56 days'], ['90', '90 days']]), ''), pick('Largest aggregate', 'agg', open(['3/8', '1/2', '3/4', '1', '1-1/2'].map(v => [v, `${v} in.`])), ''),
      pick('Freezing', 'f', open(OPTIONS.f), ''), pick('Sulfate in soil or water', 's', open(OPTIONS.s), ''), pick('Contact with water', 'w', open(OPTIONS.w), ''), pick('Corrosion of steel', 'c', open(OPTIONS.c), ''),
      pick('Steel in the concrete', 'steel', open([['rebar', 'Reinforcing steel'], ['pre', 'Prestressed or post-tensioned'], ['none', 'None']]), ''));
    fold.append(sum, g); c.append(top); if (other) { const f = el('div', 'form os-use'); f.append(use); c.append(f); } c.append(fold);
    c.label = i => { const t = use.lastChild.value.trim() || 'Another use', n = [...g.querySelectorAll('[data-k]:not([data-k=name])')].filter(f => f.value).length; h.textContent = `Class ${letter(i)}. ${t}`; x.setAttribute('aria-label', `Remove ${t}`); left.textContent = n ? `${n} of 8 answered` : 'Not answered yet'; left.dataset.c = n ? 'some' : 'pending'; };
    return c;
  };
  const take = c => { if (c.dataset.part) aside.set(c.dataset.part, c); c.remove(); };
  const add = name => { if (list.children.length > 15) { $('osSaid').textContent = 'A draft holds up to 16 classes.'; return null; } const c = aside.get(name) || card1(name); aside.delete(name); list.append(c); return c; };
  const chips = () => {
    parts.replaceChildren(...(PARTS[kind()] || []).map(n => { const b = el('button', 'os-chip', n); b.type = 'button'; b.dataset.add = n; b.addEventListener('click', () => { const c = cards().find(y => y.dataset.part === n); if (c) take(c); else add(n); show(); }); return b; }));
    const o = el('button', 'os-chip', 'Something else'); o.type = 'button'; o.dataset.add = ''; o.addEventListener('click', () => { const c = add(''); show(); if (c) c.querySelector('input').focus(); }); parts.append(o);
  };
  const state = () => ({ project: $('os-project').value, kind: kind(), code: $('os-code').value || '19', codeSure: !!$('os-code').value, carbon: build.elements.carbon.value,
    goal2030: $('os-goal2030').checked, newer: $('os-newer').checked, trial: $('os-trial').checked, onsite: $('os-onsite').checked, shrink: $('os-shrink').checked,
    classes: cards().map(c => Object.fromEntries([...c.querySelectorAll('[data-k]')].map(i => [i.dataset.k, i.value]))) });
  /* anything still in [brackets] is marked, so it can't be missed */
  const marked = (e, t) => { t.split(/(\[[^\]]*\])/).forEach(x => e.append(x[0] === '[' ? el('mark', '', x) : x)); return e; };
  let now, whose = '';
  const show = () => {
    const begun = !!kind(), ready = begun && list.children.length > 0;
    $('osWhere').hidden = !begun; $('osExtra').hidden = $('osOut').hidden = !ready; $('osEgRow').hidden = begun;
    cards().forEach((c, i) => c.label(i)); parts.querySelectorAll('[data-add]').forEach(b => { if (b.dataset.add) b.setAttribute('aria-pressed', String(cards().some(c => c.dataset.part === b.dataset.add))); });
    if (!ready) return;
    now = draft(state()); $('osName').textContent = `Section ${now.number}, ${now.title.toLowerCase().replace(/(^|[ -])(?!in\b)[a-z]/g, x => x.toUpperCase())}`; $('osFor').textContent = now.project || 'Your draft'; $('osSaid').textContent = '';
    const paper = $('osDraft'); paper.replaceChildren(el('p', 'os-t', `SECTION ${now.number} – ${now.title}`));
    if (now.project) paper.append(el('p', '', `Project: ${now.project}`));
    for (const b of now.blocks) {
      if (b.type === 'table') {
        const w = el('div', 'os-tw'), t = el('table'), h = el('thead'), r = el('tr'), body = el('tbody'); w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', 'Concrete class schedule');
        b.head.forEach(x => { const th = el('th', '', x); th.scope = 'col'; r.append(th); }); h.append(r);
        b.rows.forEach(cells => { const tr = el('tr'); cells.forEach(x => tr.append(marked(el('td'), x))); body.append(tr); }); t.append(h, body); w.append(t); paper.append(w);
      } else paper.append(marked(el('p', 'os-' + b.type), b.text));
    }
    const n = now.todo.length; $('osCount').textContent = `${P.plural(n, 'item', 'items')} still to decide. The list goes at the top of your Word file.`;
    if (whose && !now.todo.some(t => t.who === whose)) whose = '';
    $('osWho').replaceChildren(...Object.keys(WHO).flatMap(w => { const m = now.todo.filter(t => t.who === w).length; if (!m) return []; const x = el('button', 'os-tile'); x.type = 'button'; x.dataset.w = w; x.append(el('b', '', m), el('span', '', `for the ${WHO[w].toLowerCase()}`)); x.addEventListener('click', () => { whose = whose === w ? '' : w; who(); }); return [x]; })); who();
  };
  const who = () => {
    for (const x of $('osWho').children) x.setAttribute('aria-pressed', String(x.dataset.w === whose));
    $('osTodo').replaceChildren(...Object.keys(WHO).filter(w => !whose || w === whose).flatMap(w => { const mine = now.todo.filter(t => t.who === w); if (!mine.length) return []; const ul = el('ul'); mine.forEach(t => ul.append(el('li', '', t.what))); return [el('h5', '', WHO[w]), ul]; }));
  };
  build.addEventListener('input', e => { if (e.target.name === 'kind') { const mine = PARTS[kind()]; cards().filter(c => c.dataset.part && !mine.includes(c.dataset.part)).forEach(take); chips(); } show(); }); build.addEventListener('submit', e => e.preventDefault());
  const clear = () => { build.reset(); list.replaceChildren(); aside.clear(); whose = ''; chips(); show(); };
  $('osAgain').addEventListener('click', () => { clear(); $('osBuild').scrollIntoView({ block: 'center' }); build.elements.kind[0].focus({ preventScroll: true }); });
  /* an invented project, filled in the way an engineer might */
  $('osEg').addEventListener('click', () => {
    clear(); build.elements.kind.value = 'building'; chips(); $('os-project').value = 'Example project (invented)'; $('os-code').value = '19'; $('os-newer').checked = true;
    for (const [n, v] of [['Footings', { psi: 4000, age: '56', agg: '1', f: 'F0', s: 'S0', w: 'W1', c: 'C1', steel: 'rebar' }], ['Interior slab', { psi: 4000, age: '28', agg: '3/4', f: 'F0', s: 'S0', w: 'W0', c: 'C0', steel: 'rebar' }], ['Exterior slab', {}]]) { const c = add(n); for (const [k, x] of Object.entries(v)) c.querySelector(`[data-k=${k}]`).value = x; }
    show(); $('osOut').scrollIntoView({ block: 'start' });
  });
  $('osWord').addEventListener('click', () => { save(flat(now), `${(now.project || 'OpenSpecs').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'OpenSpecs'}-${now.number.replace(/ /g, '-')}-draft.docx`); $('osSaid').textContent = 'Your draft was downloaded.'; });
  $('osCopy').addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(text(now)); ok = true; } catch (e) { /* not allowed here */ } $('osSaid').textContent = ok ? 'Copied. Paste it into your document.' : 'Copying isn’t available here. Use the download instead.'; });
  chips(); show();

  /* ---------- the two ways in: #master and #project, one at a time. Links to either still work from any page ---------- */
  const tabs = [...document.querySelectorAll('.os-ways [role=tab]')];
  const mark = (how, h) => { try { history[how](history.state, '', h); } catch (e) { /* a page inside a frame may not change its address */ } };
  const way = id => { for (const t of tabs) { const on = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).classList.toggle('on', on); } };
  const go = h => { const id = h.slice(1); if (!tabs.some(t => t.getAttribute('aria-controls') === id)) return false; way(id); $('start').scrollIntoView(); return true; };
  tabs.forEach((t, i) => { t.addEventListener('click', () => { way(t.getAttribute('aria-controls')); mark('replaceState', '#' + t.getAttribute('aria-controls')); });
    t.addEventListener('keydown', e => { const to = { ArrowRight: 1 - i, ArrowDown: 1 - i, ArrowLeft: 1 - i, ArrowUp: 1 - i, Home: 0, End: 1 }[e.key]; if (to == null) return; e.preventDefault(); tabs[to].focus(); tabs[to].click(); }); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href="#project"],a[href="#master"],a[href="#private"]'); if (!a) return; if (a.hash === '#private') { way('master'); return; } e.preventDefault(); mark('pushState', a.hash); go(a.hash); });
  addEventListener('hashchange', () => go(location.hash)); if (location.hash === '#private') way('master'); else go(location.hash);
})();
