// OpenFieldVoice: a phone app for crews. Everything stays in this browser; there is no server to send to.
import * as M from './core/model.js';
import { openStore } from './core/store.js';
import { editPhoto } from './photo.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const iso = () => new Date().toISOString();
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const when = t => new Date(t).toDateString() === new Date().toDateString() ? clock(t) : new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const forInput = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const fromInput = v => { const d = new Date(v); return Number.isNaN(+d) ? '' : d.toISOString(); };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
// small preferences and the unfinished note; the app still works where these are blocked
const keep = { get: k => { try { return JSON.parse(localStorage.getItem('openfieldvoice.' + k)); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('openfieldvoice.' + k) : localStorage.setItem('openfieldvoice.' + k, JSON.stringify(v)); } catch { /* not kept */ } } };

const store = await openStore();
const S = { notes: await store.notes(), ctx: keep.get('pour'), form: null, view: '', sure: '', skip: new Set(), made: false, withMedia: false, startError: '', setup: null, urls: new Map(), rec: null };
const newest = () => [...S.notes].sort((a, b) => b.local_recorded_time.localeCompare(a.local_recorded_time));

// ---- pieces ------------------------------------------------------------
const ICON = {
  finish: '<path d="M6 34h40M12 34c2-9 26-9 28 0M26 27V12h14"/>',
  work: '<path d="M4 37h44M10 31l4-16 20 4 4 12zM34 19l6-6M20 17l5 13"/><circle cx="14" cy="40" r="4"/><circle cx="37" cy="40" r="4"/>',
  clock: '<circle cx="26" cy="29" r="17"/><path d="M26 19v10l7 5M21 5h10M26 5v7"/>',
  snap: '<path d="M5 16h10l4-6h14l4 6h10v27H5z"/><circle cx="26" cy="29" r="8"/>',
  end: '<path d="M12 47V6M12 9c10-6 16 6 28 0v18c-12 6-18-6-28 0"/>',
};
const icon = k => `<svg viewBox="0 0 52 52" aria-hidden="true">${ICON[k]}</svg>`;
const bar = (title, back = 'home') => `<header class="bar"><div>${back ? `<button data-do="go" data-to="${back}">Back</button>` : ''}${back ? `<h1 tabindex="-1">${esc(title)}</h1>` : `<div class="nm"><h1 tabindex="-1">${esc(title)}</h1><small>by OpenBatch</small></div>`}${S.ctx?.trial_id ? '<span class="tag">Sample</span>' : ''}</div></header>`;
const chips = (id, opts, value, label) => `<div class="opts" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button type="button" id="${id}-${esc(v)}" data-do="pick" data-f="${id}" data-v="${esc(v)}" aria-pressed="${[].concat(value ?? []).includes(v)}">${esc(t)}</button>`).join('')}</div>`;
const warnStore = () => store.lasting ? '' : '<p class="warn">This browser can’t save notes. Get a copy before you close this page, or they’ll be lost.</p>';
const where = c => c?.trial_id ? M.findTrial(c.trial_id)?.name || c.trial_id : 'Trial not known';

// ---- screens -----------------------------------------------------------
const V = {
  start: () => `<div class="start"><div class="pic" role="img" aria-label="A crew screeding and edging a fresh concrete roadway">${S.logo || ''}<small>Photo: David Landrey / OpenBatch</small></div>
   <div class="txt"><h1 tabindex="-1">How did the concrete handle?</h1>
    <p class="lead">You worked with it, so you know things the lab doesn’t. Tell the people studying this mix.</p>
    <form data-form="code" novalidate style="display:grid;gap:12px"><label for="code">Code on the trial card<input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SAMPLE-001" value="${esc(S.code || '')}" ${S.startError ? 'aria-describedby="code-bad" aria-invalid="true"' : ''}></label>
     ${S.startError ? `<p class="bad" id="code-bad" role="alert">${S.startError}</p>` : ''}
     <button class="b go">Continue</button></form>
    <div class="row"><button class="b" data-do="sample">Try the sample</button><button class="b" data-do="nocode">I don’t have a code</button></div>
    ${S.ctx?.consent_at ? '<div class="row"><button class="b" data-do="go" data-to="home">Go back to my pour</button></div>' : ''}
    <p>This is a preview. The trials are made up, and nothing you enter is sent.<br><a href="card.html">See the trial card</a>. <a href="../widgets/#safety">Is this safe to install?</a></p></div></div>`,

  pour() {
    const s = S.setup, t = M.findTrial(s.trial_id), list = t ? [...t.batches.map(b => [b, b]), ['*other', 'Another one'], ['', 'Not sure']] : [['*other', 'I know the truck or batch'], ['', 'Not sure']];
    return `${bar('Your pour', S.ctx?.consent_at ? 'home' : 'start')}<main class="act"><form data-form="setup" id="setup" novalidate>
     <fieldset><legend>${t ? 'Is this your pour?' : 'No trial card'}</legend><div class="panel"><p><b>${esc(t ? t.name : s.code_entered ? `We don’t know the code ${s.code_entered}` : 'That’s fine')}</b></p><p>${t ? esc(t.about) : 'Your notes will say the trial isn’t known.'}</p>
      <button type="button" class="b" data-do="go" data-to="start">${t ? 'No, use another code' : 'Enter a code'}</button></div></fieldset>
     <fieldset><legend>Which truck or batch?</legend>${chips('batch', list, s.batch, 'Truck or batch')}
      ${s.batch === '*other' ? `<label class="q" for="other" style="margin-top:14px">Truck or batch number</label><input class="in" id="other" maxlength="30" autocomplete="off" value="${esc(s.other)}">` : ''}${s.err ? `<p class="err" role="alert">${esc(s.err)}</p>` : ''}</fieldset>
     <fieldset><legend>What’s your job today? (optional)</legend>${chips('role', M.ROLES, s.role, 'Your job')}</fieldset>
     <div class="panel"><h2>Before you start</h2><p><b>Step away from equipment and traffic before you use your phone.</b></p><p>Your notes stay on this phone until you choose to share a copy. We don’t ask for your name or location.</p><p>Please leave out other people’s names. These are your own observations. They don’t replace a test or approve the concrete.</p></div>
    </form></main><div class="dock"><button class="b go" form="setup">${S.ctx?.consent_at ? 'Save' : 'I understand, start'}</button></div>`;
  },

  home() {
    const c = S.ctx, t = M.findTrial(c.trial_id), known = t ? [...t.batches] : [];
    if (c.batch_id && !known.includes(c.batch_id)) known.push(c.batch_id);
    return `${bar('OpenFieldVoice', '')}<main>${warnStore()}
     <div class="where"><div><h2>${esc(where(c))}</h2><p>${esc(t ? t.about : 'Your notes will say so')}</p></div><button class="b" data-do="go" data-to="pour">Change</button></div>
     <div class="trucks" role="group" aria-label="Truck or batch">${[...known.map(b => [b, b]), ['', 'Not sure']].map(([v, n]) => `<button data-do="truck" id="truck-${esc(v)}" data-v="${esc(v)}" aria-pressed="${(c.batch_id || '') === v}">${esc(n)}</button>`).join('')}</div>
     <nav class="tiles" aria-label="Add a note"><a href="#finish">${icon('finish')}How did it finish?</a><a href="#work">${icon('work')}How’s this load?</a><a href="#clock">${icon('clock')}Pour clock</a><a href="#snap">${icon('snap')}Photo or voice note</a><a href="#end">${icon('end')}How did the pour go?</a></nav>
     <a class="saved" href="#notes"><span>${S.notes.length ? `${plural(S.notes.length, 'note')} on this phone` : 'No notes yet'}</span><span>My notes</span></a>
     <div class="foot"><p>Nothing has been sent. This preview has nowhere to send notes yet.</p><p><a href="#summary">See what a researcher would see</a></p></div></main>`;
  },

  form() {
    const F = S.form, K = M.KINDS[F.kind], errs = Object.fromEntries((F.errs || []).slice().reverse());
    const err = id => errs[id] ? `<p class="err" id="err-${id}">${esc(errs[id])}</p>` : '';
    const field = f => {
      if (f.show && !f.show(F.answers)) return '';
      const v = F.answers[f.id];
      if (f.type === 'text') return `<fieldset><label class="q" for="a-${f.id}">${esc(f.q)}</label>${f.hint ? `<p class="hint" id="hint-${f.id}">${esc(f.hint)}</p>` : ''}<${f.rows ? 'textarea' : 'input'} class="in" id="a-${f.id}" data-a="${f.id}" maxlength="${f.max}" ${f.hint ? `aria-describedby="hint-${f.id}"` : ''} ${f.rows ? `rows="${f.rows}">${esc(v)}</textarea>` : `autocomplete="off" value="${esc(v)}">`}${err(f.id)}</fieldset>`;
      return `<fieldset><legend>${esc(f.q)}${f.type === 'many' ? ' <span class="mut sm">Pick any</span>' : ''}</legend>${chips(f.id, f.opts, v, f.q)}${err(f.id)}</fieldset>`;
    };
    const note = `<fieldset><label class="q" for="note">${F.kind === 'snap' ? 'Say what it shows' : 'Anything else?'}</label><textarea class="in" id="note" rows="3" maxlength="${M.MAX_NOTE}">${esc(F.note)}</textarea>${err('note')}</fieldset>`;
    const time = `<fieldset><legend>When did it happen?</legend>${chips('time', [['now', F.editing && F.oldTime ? 'As logged' : 'Just now'], ['earlier', 'Another time'], ['unknown', 'Not sure']], F.time, 'When did it happen?')}
      ${F.time === 'earlier' ? `<label class="q" for="at" style="margin-top:14px">Date and time</label><input class="in" type="datetime-local" id="at" value="${esc(F.at)}">` : ''}${err('time')}</fieldset>`;
    return `${bar(F.editing ? 'Change this note' : K.title, F.editing ? 'notes' : 'home')}<main class="act">${warnStore()}
     ${F.restored ? `<div class="warn" style="border-color:var(--line);background:var(--sf2)"><p>We kept what you’d started.${F.lostMedia ? ' Please add your photos or voice notes again.' : ''}</p><button class="b" data-do="fresh">Start over</button></div>` : ''}
     <p class="mut" style="margin-bottom:20px">${esc(where(F.ctx))} · ${esc(F.kind === 'end' ? 'Whole pour' : F.ctx.batch_id || 'Truck not known')}</p>
     ${F.kind === 'snap' ? attach(F) + err('media') + K.fields.map(field).join('') + note + time : K.fields.map(field).join('') + (F.kind === 'end' ? '' : time + note) + attach(F) + err('media')}
     </main><div class="dock"><button class="b go" data-do="save" ${S.rec ? 'disabled' : ''}>${F.editing ? 'Save changes' : 'Save on this phone'}</button></div>`;
  },

  clock() {
    const mine = {}, c = S.ctx;
    for (const n of S.notes) if (n.kind === 'event' && n.trial_id === (c.trial_id || null)) { const load = M.EVENTS.find(e => e[0] === n.answers.event)[2] === 'load'; if (!load || n.batch_id === (c.batch_id || null)) mine[n.answers.event] = n; }
    const list = w => `<ul class="ev">${M.EVENTS.filter(e => e[2] === w).map(([id, name]) => { const n = mine[id]; return `<li><button id="ev-${id}" ${n ? `class="done" data-do="retime" data-id="${n.observation_id}"` : `data-do="log" data-ev="${id}"`}><span>${name}</span><span>${n ? `${esc(when(n.event_time))}<span class="sr">, change</span>` : 'Log time'}</span></button></li>`; }).join('')}</ul>`;
    return `${bar('Pour clock')}<main>${warnStore()}<p style="margin-bottom:22px">Tap as each thing happens. Tap a time to fix it.</p>
     <h2>${esc(c.batch_id || 'Truck not known')}</h2>${list('load')}<h2>The whole pour</h2>${list('pour')}
     <p class="mut">This only records what happened. It can’t tell you how long the concrete stays workable.</p></main>`;
  },

  notes() {
    const all = newest(), out = all.filter(n => !S.skip.has(n.observation_id)), files = out.reduce((n, r) => n + r.media.length, 0);
    return `${bar('My notes')}<main>${warnStore()}
     ${all.length ? `<div class="panel"><h2>Share a copy</h2><p>Read your notes below first. Untick any you want to leave out.</p>
      ${files ? `<label class="tick"><input type="checkbox" id="withMedia" ${S.withMedia ? 'checked' : ''}>Include ${plural(files, 'photo or voice note', 'photos and voice notes')}</label>` : ''}
      <div class="row"><button class="b go" data-do="export" data-as="json" ${out.length ? '' : 'disabled'}>Save full copy (${out.length})</button><button class="b" data-do="export" data-as="csv" ${out.length ? '' : 'disabled'}>Save as spreadsheet</button></div>
      <p class="mut sm">This saves a file to your phone. You choose who gets it. ${files ? 'The spreadsheet leaves out photos and voice notes.' : ''}</p></div>
     <div class="notes">${all.map(noteCard).join('')}</div>
     ${S.sure === 'all' ? '<div class="warn"><p>Delete every note, photo and voice note on this phone? You can’t undo this.</p><div class="row"><button class="b red" data-do="wipe">Yes, delete everything</button><button class="b" data-do="sure" data-id="">Keep them</button></div></div>' : '<button class="b red" data-do="sure" data-id="all">Delete everything</button>'}`
      : '<h2>No notes yet</h2><p style="margin-bottom:20px">When you save one, you’ll find it here.</p><button class="b go" data-do="go" data-to="home">Add a note</button>'}
     <p class="mut" style="margin-top:24px">Notes are kept in this browser only. Clearing its data deletes them, and they won’t show up on another phone.</p></main>`;
  },

  summary() {
    const rows = S.made ? [...S.notes, ...M.sampleNotes(iso())] : S.notes, { groups, left } = M.summarize(rows);
    return `${bar('What a researcher would see')}<main>
     <p>Notes are only counted together when they’re about the same trial, the same work and the same comparison. No one is named or ranked.</p>
     <label class="tick" style="margin:10px 0 16px"><input type="checkbox" id="made" ${S.made ? 'checked' : ''}>Add 12 made-up notes to show how it looks</label>
     ${groups.map(g => `<section class="grp"><h3>${esc(g.kind === 'work' ? `${M.opName('work', g.op)} of the load` : M.opName('finish', g.op))}</h3>
       <p class="mut">${esc(where({ trial_id: g.trial }))}. ${plural(g.notes, 'note')}. Compared with ${g.against === 'previous' ? 'the load before' : 'their usual concrete'}.</p>
       ${g.compared ? `<dl class="bars">${[['easier', 'Easier'], ['same', 'Same'], ['harder', 'Harder']].map(([k, n]) => `<dt>${n}</dt><i style="--w:${g.feel[k] / g.compared * 100}%"></i><dd>${g.feel[k]}</dd>`).join('')}</dl>` : '<p>No comparison to count yet.</p>'}
       ${Object.keys(g.saw).length ? `<ul class="seen" aria-label="What people saw">${Object.entries(g.saw).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${esc(M.sawName(g.kind, k))}: ${n}</li>`).join('')}</ul>` : ''}
       <p class="sm mut">${[g.batches.length ? 'From ' + g.batches.map(esc).join(', ') : '', g.unknown_batch ? `${plural(g.unknown_batch, 'note')} without a truck or batch` : '', g.baselines.length ? 'Usual concrete: ' + g.baselines.map(esc).join('; ') : '', g.compared < g.notes ? `${g.notes - g.compared} not counted as easier, same or harder` : ''].filter(Boolean).join('. ')}.</p></section>`).join('') || '<div class="panel"><p>Nothing to count yet. Add a note about finishing or a load, or turn on the made-up notes.</p></div>'}
     ${left.no_trial || left.no_comparison || left.no_baseline ? `<div class="panel"><h2>Left out of the comparisons</h2>${[[left.no_baseline, 'didn’t name the usual concrete'], [left.no_comparison, 'had nothing to compare, or didn’t see it'], [left.no_trial, 'didn’t have a trial']].filter(x => x[0]).map(([n, t]) => `<p>${plural(n, 'note')} ${t}</p>`).join('')}</div>` : ''}
     <p class="mut">These are counts of notes, not people, because one person can write several. They’re opinions from the job, not test results, and they don’t show why the concrete behaved that way.</p></main>`;
  },
};

function attach(F) {
  return `<fieldset><legend>${F.kind === 'snap' ? 'Photo or voice note' : 'Photo or voice note (optional)'}</legend>
   ${F.media.length ? `<div class="media">${F.media.map((m, i) => `<figure>${player(m, m.url)}<button type="button" class="b red" data-do="drop" data-i="${i}" aria-label="Remove ${m.type === 'photo' ? 'photo' : 'voice note'} ${i + 1}">Remove</button></figure>`).join('')}</div>` : ''}
   ${S.rec ? `<div class="rec"><b id="rectime">0:00</b><button type="button" class="b go" data-do="stop">Stop recording</button></div>` : `<div class="row"><button type="button" class="b" data-do="photo" data-from="camera">Take a photo</button><button type="button" class="b" data-do="photo" data-from="library">Choose a photo</button><button type="button" class="b" data-do="record">Record your voice</button></div>`}
   <p class="hint" style="margin:10px 0 0">Only record yourself. Ask before you photograph anyone.</p>${F.mediaErr ? `<p class="err" role="alert">${esc(F.mediaErr)}</p>` : ''}<input type="file" id="file" accept="image/*" hidden></fieldset>`;
}
const player = (m, url) => m.type === 'photo' ? `<img ${url ? `src="${url}"` : `data-media="${m.id}"`} alt="${m.covered ? 'Your photo, with parts covered' : 'Your photo'}">` : `<audio controls ${url ? `src="${url}"` : `data-media="${m.id}"`} aria-label="Your voice note"></audio>`;

function noteCard(n) {
  const id = n.observation_id, lines = M.answerLines(n);
  if (n.note) lines.push([n.kind === 'snap' ? 'What it shows' : 'Anything else', n.note]);
  return `<article class="note" aria-labelledby="n-${id}"><header><div><h3 id="n-${id}">${esc(n.kind === 'event' ? M.eventName(n.answers.event) : M.kindName(n))}</h3>
    <p class="mut">${esc(where(n))}${n.batch_id ? ' · ' + esc(n.batch_id) : ''} · ${n.event_time ? esc(when(n.event_time)) : `written ${esc(when(n.local_recorded_time))}`}</p></div><input type="checkbox" data-skip="${id}" ${S.skip.has(id) ? '' : 'checked'} aria-label="Include this note in the copy"></header>
   ${n.kind === 'event' ? '' : `<dl>${lines.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl>`}
   ${n.media.length ? `<div class="media">${n.media.map(m => `<figure>${player(m, S.urls.get(m.id))}</figure>`).join('')}</div>` : ''}
   <p class="mut sm" style="margin-top:12px">${n.record_status === 'exported' ? `Copy saved ${esc(when(n.exported_at))}` : n.exported_at ? 'Changed since the last copy' : 'Saved on this phone'}${n.edits.length ? `, changed ${esc(when(n.edits.at(-1).at))}` : ''}</p>
   ${S.sure === id ? `<div class="row"><button class="b red" data-do="del" data-id="${id}">Yes, delete it</button><button class="b" data-do="sure" data-id="">Keep it</button></div>` : `<div class="row"><button class="b" data-do="${n.kind === 'event' ? 'retime' : 'edit'}" data-id="${id}" aria-describedby="n-${id}">Change</button><button class="b red" data-do="sure" data-id="${id}" aria-describedby="n-${id}">Delete</button></div>`}</article>`;
}

// ---- drawing and moving around ------------------------------------------
function draw(fresh) {
  const had = document.activeElement?.id;
  app.innerHTML = V[M.KINDS[S.view] || S.view === 'edit' ? 'form' : S.view]();
  if (fresh) { scrollTo(0, 0); if (fresh !== 'first') $('h1', app)?.focus({ preventScroll: true }); document.title = `${$('h1', app).textContent} | OpenFieldVoice`; }
  else if (had) document.getElementById(had)?.focus({ preventScroll: true });
  for (const el of app.querySelectorAll('[data-media]')) loadMedia(el.dataset.media).then(u => { if (u) el.src = u; });
}
async function loadMedia(id) { if (!S.urls.has(id)) { const m = await store.media(id); if (m) S.urls.set(id, URL.createObjectURL(m.blob)); } return S.urls.get(id); }
function forget(id) { const u = S.urls.get(id); if (u) { URL.revokeObjectURL(u); S.urls.delete(id); } }

function route(first) {
  const card = new URLSearchParams(location.search).get('card');
  let v = location.hash.slice(1) || (S.ctx?.consent_at ? 'home' : 'start');
  if (first === true && card && !location.hash && M.findTrial(card)?.code !== S.ctx?.trial_id) { S.code = card; if (useCode(card)) return; v = 'start'; }
  if (!(v in V) && !(v in M.KINDS) && v !== 'edit' || v === 'form') v = 'home';
  if (v === 'pour' && !S.setup) S.setup = S.ctx ? fromCtx() : null;
  if (v === 'pour' && !S.setup || v !== 'start' && v !== 'pour' && !S.ctx?.consent_at) v = 'start';
  if (v === 'edit' && !S.form?.editing) v = 'notes';
  if (S.rec) stopRecording(true);
  if (S.view === 'pour' && v !== 'pour') S.setup = null;
  if (v !== 'edit' && !(v in M.KINDS)) leaveForm();
  if (v in M.KINDS && (S.form?.kind !== v || S.form.editing)) { leaveForm(); openForm(v); }
  S.view = v; S.sure = '';
  draw(first === true ? 'first' : 'yes');
}
const go = v => { if (location.hash === '#' + v) route(); else location.hash = v; };
function say(t) {
  $('#live').textContent = t; document.querySelector('.toast')?.remove();
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; d.setAttribute('aria-hidden', 'true'); document.body.append(d); setTimeout(() => d.remove(), 3200);
}

// ---- which pour ---------------------------------------------------------
function fromCtx() {
  const c = S.ctx, listed = M.findTrial(c.trial_id)?.batches.includes(c.batch_id);
  return { trial_id: c.trial_id, code_entered: c.code_entered, batch: !c.batch_id ? '' : listed ? c.batch_id : '*other', other: listed ? '' : c.batch_id || '', role: c.role };
}
function useCode(code) {
  const t = M.findTrial(code);
  S.startError = t ? '' : code.trim() ? 'We don’t know that code. Check the card and try again, or choose “I don’t have a code”.' : 'Enter the code from the card, or choose “I don’t have a code”.';
  if (!t) return false;
  setup(t.code, null); return true;
}
function setup(trial_id, code_entered) { S.startError = ''; S.setup = { trial_id, code_entered, batch: null, other: '', role: S.ctx?.role || '' }; go('pour'); }
const setCtx = c => { S.ctx = c; keep.set('pour', c); };

// ---- forms ----------------------------------------------------------------
function openForm(kind) {
  const d = keep.get('draft'), last = keep.get('usual') || '';
  const blank = { kind, answers: ['finish', 'work'].includes(kind) && last ? { baseline: last } : {}, note: '', time: kind === 'end' ? 'unknown' : 'now', at: '', media: [], ctx: { ...S.ctx, ...(kind === 'end' && { batch_id: null, whole_pour: true }) } };
  // an unfinished note only comes back for the pour and truck it was about
  const same = d?.kind === kind && d.ctx.trial_id === blank.ctx.trial_id && d.ctx.batch_id === blank.ctx.batch_id;
  S.form = same ? { ...blank, ...d, media: [], restored: true, lostMedia: d.hadMedia } : blank;
}
function keepDraft() {
  const F = S.form; if (!F || F.editing) return;
  const any = F.note || F.media.length || Object.entries(F.answers).some(([k, v]) => k !== 'baseline' && v?.length);
  keep.set('draft', any ? { kind: F.kind, answers: F.answers, note: F.note, time: F.time, at: F.at, ctx: F.ctx, hadMedia: F.media.length > 0 } : null);
}
function leaveForm() { for (const m of S.form?.media || []) if (m.blob) URL.revokeObjectURL(m.url); S.form = null; }
async function openEdit(n) {
  leaveForm();
  const media = [];
  for (const m of n.media) media.push({ ...m, url: await loadMedia(m.id) });
  S.form = { kind: n.kind, editing: n, answers: structuredClone(n.answers), note: n.note, ctx: { trial_id: n.trial_id, code_entered: n.code_entered, batch_id: n.batch_id, role: n.participant_role, consent_at: n.consent.at, whole_pour: n.kind === 'end' },
    oldTime: n.event_time_source === 'logged_live' ? n.event_time : null, time: { logged_live: 'now', entered: 'earlier', not_given: 'unknown' }[n.event_time_source], at: n.event_time ? forInput(n.event_time) : '', media };
  go('edit');
}
async function saveForm() {
  const F = S.form, now = iso(), old = F.editing;
  const time = F.time === 'now' ? [F.oldTime || now, 'logged_live'] : F.time === 'earlier' ? [old?.event_time && forInput(old.event_time) === F.at ? old.event_time : fromInput(F.at), 'entered'] : [null, 'not_given'];
  const meta = F.media.map(({ blob, url, ...m }) => m);
  let rec = M.makeRecord({ id: old?.observation_id || uid(), kind: F.kind, context: F.ctx, answers: F.answers, note: F.note, event_time: time[0], event_time_source: time[1], media: meta, now, tz });
  F.errs = M.problems(rec);
  if (F.errs.length) { draw(); const [id, msg] = F.errs[0], el = document.getElementById('err-' + id); el?.closest('fieldset')?.scrollIntoView({ block: 'start' }); el?.closest('fieldset')?.querySelector('button,input,textarea')?.focus({ preventScroll: true }); $('#live').textContent = msg; return; }
  let drop = [];
  if (old) {
    drop = old.media.filter(m => !meta.some(x => x.id === m.id)).map(m => m.id);
    const { answers, note, event_time, event_time_source, media } = rec;
    rec = M.editRecord(old, { answers, note, event_time, event_time_source, media }, now);
  }
  const files = F.media.filter(m => m.blob).map(m => ({ id: m.id, blob: m.blob }));
  if (!await put(rec, files, drop)) return;
  drop.forEach(forget);
  if (rec.answers.baseline) keep.set('usual', rec.answers.baseline);
  if (!old) keep.set('draft', null);
  leaveForm(); go(old ? 'notes' : 'home'); say(store.lasting ? 'Saved on this phone' : 'Kept until you close this page');
}
async function put(rec, files, drop) {
  try { await store.save(rec, files, drop); }
  catch (e) { say(e?.name === 'QuotaExceededError' ? 'Not saved. This phone is out of space.' : 'Not saved. Please try again.'); return false; }
  const i = S.notes.findIndex(n => n.observation_id === rec.observation_id);
  if (i < 0) S.notes.push(rec); else S.notes[i] = rec;
  return true;
}
async function remove(list) {
  try { await store.remove(list); } catch { say('Not deleted. Please try again.'); return; }
  const gone = new Set(list.map(n => n.observation_id)); for (const n of list) for (const m of n.media) forget(m.id);
  S.notes = S.notes.filter(n => !gone.has(n.observation_id)); S.sure = '';
  draw(); $('h1', app).focus(); say(list.length === 1 ? 'Note deleted' : 'Everything deleted');
}

// ---- photos and voice -------------------------------------------------------
async function addPhoto(file) {
  const F = S.form; F.mediaErr = '';
  if (F.media.length >= M.MAX_MEDIA) F.mediaErr = `You can add up to ${M.MAX_MEDIA}.`;
  else if (file.size > M.MAX_FILE) F.mediaErr = 'That photo is over 25 MB. Try a smaller one.';
  else {
    try {
      const p = await editPhoto(file, dlg);
      if (p && S.form === F) F.media.push({ id: uid(), type: 'photo', mime: 'image/jpeg', bytes: p.blob.size, width: p.width, height: p.height, covered: p.covered, added_at: iso(), original_kept: false, blob: p.blob, url: URL.createObjectURL(p.blob) });
    } catch { F.mediaErr = 'We couldn’t open that photo. Try a JPEG or PNG, or take a new one.'; }
  }
  if (S.form === F) { keepDraft(); draw(); }
}
async function record() {
  const F = S.form; F.mediaErr = '';
  if (F.media.length >= M.MAX_MEDIA) { F.mediaErr = `You can add up to ${M.MAX_MEDIA}.`; return draw(); }
  if (S.asking) return;
  let stream; S.asking = true;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const r = new MediaRecorder(stream); S.rec = { r, stream, at: Date.now(), parts: [], F }; }
  catch (e) { stream?.getTracks().forEach(t => t.stop()); F.mediaErr = e?.name === 'NotFoundError' ? 'We couldn’t find a microphone. You can type a note instead.' : 'The microphone isn’t available here. Allow it in your browser’s settings, or type a note instead.'; if (S.form === F) draw(); return; }
  finally { S.asking = false; }
  if (S.form !== F) return stopRecording(true);
  const R = S.rec;
  R.r.ondataavailable = e => { if (e.data.size) R.parts.push(e.data); };
  R.r.onstop = () => {
    const seconds = Math.min(M.MAX_VOICE_S, Math.round((Date.now() - R.at) / 1000)), blob = new Blob(R.parts, { type: R.r.mimeType });
    if (R.cancel || S.form !== F || !blob.size) return;
    F.media.push({ id: uid(), type: 'voice', mime: blob.type, bytes: blob.size, seconds, added_at: iso(), blob, url: URL.createObjectURL(blob) });
    keepDraft(); draw(); $('#live').textContent = 'Recording added';
  };
  R.r.start(); draw(); $('[data-do=stop]').focus(); $('#live').textContent = 'Recording';
  R.tick = setInterval(() => { const s = Math.floor((Date.now() - R.at) / 1000), el = $('#rectime'); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (s >= M.MAX_VOICE_S) stopRecording(); }, 250);
}
function stopRecording(cancel = false) {
  const R = S.rec; if (!R) return;
  S.rec = null; clearInterval(R.tick); R.cancel = cancel;
  if (R.r.state !== 'inactive') R.r.stop();
  R.stream.getTracks().forEach(t => t.stop());
}

// ---- pour clock ---------------------------------------------------------------
async function logEvent(ev) {
  const now = iso(), load = M.EVENTS.find(e => e[0] === ev)[2] === 'load', c = S.ctx;
  const rec = M.makeRecord({ id: uid(), kind: 'event', context: load ? c : { ...c, batch_id: null, whole_pour: true }, answers: { event: ev }, event_time: now, event_time_source: 'logged_live', now, tz });
  if (await put(rec)) { draw(); $('#live').textContent = `${M.eventName(ev)} logged at ${clock(now)}`; }
}
function retime(n) {
  dlg.innerHTML = `<form method="dialog" data-form="retime" novalidate style="display:grid;gap:14px"><h2 id="dlg-h">${esc(M.eventName(n.answers.event))}</h2><label class="q" for="retime-at" style="margin:0">Date and time</label><input class="in" type="datetime-local" id="retime-at" value="${forInput(n.event_time)}"><p class="err" id="retime-err" role="alert" hidden></p>
   <div class="row"><button class="b go">Save time</button><button type="button" class="b red" data-do="unlog">Remove</button><button type="button" class="b" data-do="close">Cancel</button></div></form>`;
  dlg.onclick = async e => { const d = e.target.closest('[data-do]')?.dataset.do; if (d) e.stopPropagation(); if (d === 'close') dlg.close(); if (d === 'unlog') { dlg.close(); await remove([n]); } };
  $('form', dlg).onsubmit = async e => {
    e.preventDefault(); e.stopPropagation();
    const v = $('#retime-at').value; if (v === forInput(n.event_time)) return dlg.close();
    const rec = M.editRecord(n, { answers: n.answers, event_time: fromInput(v), event_time_source: 'entered' }, iso()), bad = M.problems(rec)[0], p = $('#retime-err');
    if (bad) { p.hidden = false; p.textContent = bad[1]; return; }
    if (await put(rec)) { dlg.close(); draw(); say('Time changed'); }
  };
  dlg.showModal();
}

// ---- copies ---------------------------------------------------------------------
const base64 = blob => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => bad(r.error); r.readAsDataURL(blob); });
async function saveFile(filename, text, type) {
  if (window.claude?.use) { const d = await window.claude.use('downloads'); if (!d) throw new Error('no downloads'); await d.save({ filename, data: new Blob([text], { type }) }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
async function exportNotes(as) {
  const now = iso(), list = newest().filter(n => !S.skip.has(n.observation_id));
  const marked = list.map(n => ({ ...n, record_status: 'exported', exported_at: now }));
  let media = null;
  try {
    if (as === 'json' && S.withMedia) { media = {}; for (const n of list) for (const m of n.media) { const f = await store.media(m.id); if (f) media[m.id] = await base64(f.blob); } }
    const name = `openfieldvoice-${forInput(now).replace(/[-:]/g, '').replace('T', '-')}`;
    if (as === 'csv') await saveFile(name + '.csv', M.toCsv(marked), 'text/csv'); else await saveFile(name + '.json', JSON.stringify(M.toFile(marked, now, media), null, 1), 'application/json');
  } catch { return say('The copy wasn’t saved'); }
  for (const n of marked) await put(n);
  draw(); say(`Copy made of ${plural(list.length, 'note')}`);
}

// ---- taps and typing ---------------------------------------------------------------
app.addEventListener('click', async e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const d = b.dataset, note = d.id && S.notes.find(n => n.observation_id === d.id), F = S.form;
  switch (d.do) {
    case 'go': go(d.to); break;
    case 'sample': setup('SAMPLE-001', null); break;
    case 'nocode': { const c = $('#code').value.trim().slice(0, 30); setup(null, c && !M.findTrial(c) ? c : null); break; }
    case 'truck': setCtx({ ...S.ctx, batch_id: d.v || null }); draw(); break;
    case 'pick':
      if (S.view === 'pour') { S.setup[d.f] = d.f === 'role' && S.setup.role === d.v ? '' : d.v; S.setup.err = ''; draw(); if (d.v === '*other') $('#other')?.focus(); break; }
      if (d.f === 'time') { F.time = d.v; if (d.v === 'earlier' && !F.at) F.at = forInput(Date.now()); }
      else F.answers[d.f] = M.toggle(M.KINDS[F.kind].fields.find(f => f.id === d.f), F.answers[d.f], d.v);
      if (F.errs) F.errs = F.errs.filter(x => x[0] !== d.f);
      keepDraft(); draw(); break;
    case 'fresh': keep.set('draft', null); openForm(F.kind); draw('yes'); break;
    case 'save': b.disabled = true; await saveForm(); if (b.isConnected) b.disabled = false; break;
    case 'photo': { const f = $('#file'); if (d.from === 'camera') f.setAttribute('capture', 'environment'); else f.removeAttribute('capture'); f.click(); break; }
    case 'record': record(); break;
    case 'stop': stopRecording(); break;
    case 'drop': { const [m] = F.media.splice(+d.i, 1); if (m.blob) URL.revokeObjectURL(m.url); keepDraft(); draw(); break; }
    case 'log': b.disabled = true; await logEvent(d.ev); break;
    case 'retime': retime(note); break;
    case 'edit': openEdit(note); break;
    case 'sure': S.sure = d.id; draw(); app.querySelector(d.id ? '[data-do=del],[data-do=wipe]' : 'h1')?.focus(); break;
    case 'del': remove([note]); break;
    case 'wipe': keep.set('draft', null); keep.set('usual', null); S.skip.clear(); remove([...S.notes]); break;
    case 'export': exportNotes(d.as); break;
  }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'code') S.code = t.value;
  else if (t.id === 'other') S.setup.other = t.value;
  else if (S.form && t.dataset.a) { S.form.answers[t.dataset.a] = t.value; keepDraft(); }
  else if (S.form && t.id === 'note') { S.form.note = t.value; keepDraft(); }
  else if (S.form && t.id === 'at') { S.form.at = t.value; keepDraft(); }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'file') { const f = t.files[0]; t.value = ''; if (f) addPhoto(f); }
  if (t.id === 'withMedia') S.withMedia = t.checked;
  if (t.id === 'made') { S.made = t.checked; draw(); }
  if (t.dataset.skip) { t.checked ? S.skip.delete(t.dataset.skip) : S.skip.add(t.dataset.skip); draw(); app.querySelector(`[data-skip="${t.dataset.skip}"]`)?.focus({ preventScroll: true }); }
});
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'code') { if (!useCode($('#code').value)) { draw(); $('#code').focus(); } }
  if (e.target.dataset.form === 'setup') {
    const s = S.setup, other = s.other.trim();
    if (s.batch == null || s.batch === '*other' && !other) { s.err = s.batch == null ? 'Pick one, or choose Not sure.' : 'Enter the truck or batch number.'; draw(); (s.batch == null ? $('[data-f=batch]') : $('#other')).focus(); return; }
    setCtx({ trial_id: s.trial_id, code_entered: s.code_entered, batch_id: s.batch === '*other' ? other : s.batch || null, role: s.role || null, consent_at: S.ctx?.consent_at || iso() });
    navigator.storage?.persist?.().catch(() => {});
    go('home');
  }
});
addEventListener('hashchange', route);
addEventListener('pagehide', () => stopRecording(true));

S.logo = await fetch('wordmark.svg').then(r => r.ok ? r.text() : '').catch(() => '');
route(true);
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
