// OpenFieldVoice records: what can be asked, what counts as complete, and how notes are counted.
// No browser code here, so tools/field-voice.test.mjs can run it in Node.

export const SCHEMA = 'openfieldvoice/0.1';
export const CONSENT = 'device-only-0.1';
export const MAX_NOTE = 1000, MAX_MEDIA = 6, MAX_FILE = 25e6, MAX_VOICE_S = 60;

// Sample trials only. A code says which pour a note is about; it is not a password and must never open private records.
export const TRIALS = [
  { code: 'SAMPLE-001', name: 'Sample trial 1', about: 'Made-up roadway pour', batches: ['Truck 1', 'Truck 2', 'Truck 3'] },
  { code: 'SAMPLE-002', name: 'Sample trial 2', about: 'Made-up sidewalk pour, mixed on site', batches: ['Batch 1', 'Batch 2'] },
];
// Accepts what people type from a card: spaces, lower case and a missing dash.
const squash = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const findTrial = code => TRIALS.find(t => squash(t.code) === squash(code)) || null;

export const ROLES = [['finisher', 'Finisher'], ['laborer', 'Laborer'], ['pump', 'Pump operator'], ['driver', 'Ready-mix driver'], ['tech', 'Technician'], ['super', 'Superintendent'], ['other', 'Other']];

const FEEL = [['easier', 'Easier'], ['same', 'About the same'], ['harder', 'Harder'], ['no_baseline', 'Nothing to compare'], ['not_observed', 'Didn’t see it']];
const compared = a => ['easier', 'same', 'harder'].includes(a.feel);

// One form engine draws every kind. types: one (pick one), many (pick any), text.
// only: choosing that option clears the others. show: the question appears when it returns true.
export const KINDS = {
  finish: { widget: 'FV01', name: 'Finishing', title: 'How did it finish?', fields: [
    { id: 'op', type: 'one', q: 'What were you doing?', need: 'Pick what you were doing.', opts: [['screed', 'Screeding'], ['float', 'Bull floating'], ['edge', 'Edging'], ['trowel', 'Troweling'], ['broom', 'Brooming'], ['other', 'Other']] },
    { id: 'feel', type: 'one', q: 'Compared with your usual concrete for this work', need: 'Pick how it compared.', opts: FEEL },
    { id: 'baseline', type: 'text', q: 'What’s your usual concrete?', hint: 'For example, our 4,000 psi roadway mix', max: 120, show: compared },
    { id: 'saw', type: 'many', q: 'What did you see?', opts: [['normal', 'Worked normally'], ['sticky', 'Sticky'], ['tore', 'Tore or pulled'], ['bleed', 'Bleed water'], ['slow', 'Slow to firm up'], ['fast', 'Firmed up fast'], ['fibers', 'Fibers at the surface'], ['other', 'Something else'], ['unknown', 'Not sure']], only: ['normal', 'unknown'] },
  ] },
  work: { widget: 'FV02', name: 'This load', title: 'How’s this load?', fields: [
    { id: 'op', type: 'one', q: 'Which part of the load?', need: 'Pick the part of the load.', opts: [['first', 'First out'], ['middle', 'Middle'], ['last', 'Last out'], ['unknown', 'Not sure']] },
    { id: 'against', type: 'one', q: 'Compare it with', need: 'Pick what you’re comparing it with.', opts: [['usual', 'My usual concrete'], ['previous', 'The load before']] },
    { id: 'feel', type: 'one', q: 'Moving and placing it was', need: 'Pick how it compared.', opts: FEEL },
    { id: 'baseline', type: 'text', q: 'What’s your usual concrete?', hint: 'For example, our 4,000 psi roadway mix', max: 120, show: a => compared(a) && a.against === 'usual' },
    { id: 'saw', type: 'many', q: 'What did you see?', opts: [['steady', 'Stayed the same'], ['stiffer', 'Got stiffer'], ['looser', 'Got looser'], ['uneven', 'Uneven or lumpy'], ['separated', 'Rock separated'], ['other', 'Something else'], ['unknown', 'Not sure']], only: ['steady', 'unknown'] },
  ] },
  snap: { widget: 'FV05', name: 'Photo or voice', title: 'Add a photo or voice note', fields: [
    { id: 'op', type: 'one', q: 'What’s it about?', opts: [['surface', 'Surface'], ['mix', 'Fresh concrete'], ['delivery', 'Delivery or pumping'], ['curing', 'Curing or protection'], ['weather', 'Site or weather'], ['other', 'Other']] },
  ] },
  end: { widget: 'FV11', name: 'End of pour', title: 'How did the pour go?', fields: [
    { id: 'worked', type: 'text', q: 'What worked?', max: MAX_NOTE, rows: 2 },
    { id: 'harder', type: 'text', q: 'What was harder?', max: MAX_NOTE, rows: 2 },
    { id: 'next', type: 'text', q: 'What should researchers look at next?', max: MAX_NOTE, rows: 2 },
    { id: 'again', type: 'one', q: 'Would you work with it again?', opts: [['yes', 'Yes'], ['changes', 'Yes, with changes'], ['no', 'No'], ['unsure', 'Not sure']] },
    { id: 'why', type: 'text', q: 'Why?', max: 300, show: a => !!a.again },
  ] },
};

// Same event names as the Field Record app, so the two can be matched later.
export const EVENTS = [
  ['arrival', 'Truck arrived', 'load'], ['discharge_start', 'Discharge started', 'load'], ['discharge_end', 'Discharge ended', 'load'],
  ['placement_start', 'Placing started', 'pour'], ['placement_end', 'Placing ended', 'pour'], ['screed', 'Screeding started', 'pour'], ['bleed_start', 'Bleed water first seen', 'pour'],
  ['first_pass', 'First finishing pass', 'pour'], ['last_pass', 'Last finishing pass', 'pour'], ['cure_start', 'Curing started', 'pour'], ['protect', 'Cover or blankets on', 'pour'],
];
const pick = (opts, id) => (opts.find(o => o[0] === id) || [])[1] || id;
export const roleName = id => pick(ROLES, id);
export const eventName = id => pick(EVENTS, id);
export const kindName = r => r.kind === 'event' ? 'Pour clock' : KINDS[r.kind].name;

// Readable answers, in the order they were asked: [question, answer]
export function answerLines(r) {
  if (r.kind === 'event') return [['Event', eventName(r.answers.event)]];
  const out = [];
  for (const f of KINDS[r.kind].fields) {
    const v = r.answers[f.id];
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    out.push([f.q, f.type === 'text' ? v : [].concat(v).map(x => pick(f.opts, x)).join(', ')]);
  }
  return out;
}

// Removes answers to questions that are no longer showing, and trims text.
export function cleanAnswers(kind, a) {
  if (kind === 'event') return { event: a.event };
  const out = {};
  for (const f of KINDS[kind].fields) {
    if (f.show && !f.show(a)) continue;
    let v = a[f.id];
    if (f.type === 'text') v = String(v || '').trim();
    if (v && v.length) out[f.id] = v;
  }
  return out;
}

export function toggle(field, value, option) {
  if (field.type === 'one') return value === option ? '' : option;
  const now = value || [], only = field.only || [];
  if (now.includes(option)) return now.filter(x => x !== option);
  return only.includes(option) ? [option] : [...now.filter(x => !only.includes(x)), option];
}

export function makeRecord({ id, kind, context, answers, note = '', event_time = null, event_time_source = 'not_given', media = [], now, tz }) {
  return {
    schema: SCHEMA, observation_id: id, record_type: 'field_observation', kind, widget: kind === 'event' ? 'FV04' : KINDS[kind].widget,
    trial_id: context.trial_id || null, code_entered: context.code_entered || null, batch_id: context.batch_id || null, association_status: association(context),
    illustrative: !!context.trial_id, participant_role: context.role || null,
    answers: cleanAnswers(kind, answers), note: String(note).trim(),
    event_time, event_time_source, time_zone: tz, local_recorded_time: now, server_received_time: null,
    media, consent: { version: CONSENT, at: context.consent_at }, sharing_scope: 'this_device', record_status: 'saved', exported_at: null, edits: [],
  };
}
export function association(c) {
  if (!c.trial_id && !c.batch_id) return 'unknown';
  const t = c.trial_id && findTrial(c.trial_id);
  return t && (c.whole_pour || t.batches.includes(c.batch_id)) ? 'confirmed' : 'unconfirmed';
}

// The names of changed parts are logged, never the old words: someone may be removing private details.
export function editRecord(old, next, now) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), changed = [];
  for (const k of new Set([...Object.keys(old.answers), ...Object.keys(next.answers)])) if (!same(old.answers[k], next.answers[k])) changed.push(k);
  for (const k of ['note', 'event_time', 'event_time_source', 'media', 'trial_id', 'batch_id', 'participant_role']) if (k in next && !same(old[k], next[k])) changed.push(k);
  if (!changed.length) return old;
  return { ...old, ...next, record_status: 'saved', edits: [...old.edits, { at: now, changed }] };
}

export function problems(r, nowMs = Date.now()) {
  const out = [], a = r.answers;
  if (r.kind === 'event') { if (!EVENTS.some(e => e[0] === a.event)) out.push(['event', 'Pick an event.']); }
  else {
    for (const f of KINDS[r.kind].fields) {
      if (f.need && !a[f.id]) out.push([f.id, f.need]);
      if (f.type === 'text' && (a[f.id] || '').length > f.max) out.push([f.id, `Keep this under ${f.max} characters.`]);
    }
    if (r.kind === 'snap' && !r.media.length && !r.note) out.push(['media', 'Add a photo, a voice note or a few words.']);
    if (r.kind === 'end' && !Object.keys(a).length && !r.note && !r.media.length) out.push(['worked', 'Answer at least one question.']);
  }
  if (r.note.length > MAX_NOTE) out.push(['note', `Keep this under ${MAX_NOTE} characters.`]);
  if (r.media.length > MAX_MEDIA) out.push(['media', `Keep it to ${MAX_MEDIA} photos and voice notes.`]);
  if (r.event_time_source === 'entered') {
    const t = Date.parse(r.event_time);
    if (Number.isNaN(t)) out.push(['time', 'Enter the date and time.']);
    else if (t > nowMs + 60e3) out.push(['time', 'That time hasn’t happened yet.']);
  }
  return out;
}

// ---- files -------------------------------------------------------------
// A cell that starts like a formula gets a leading apostrophe, so a spreadsheet shows it as text.
export const csvCell = v => { let s = v == null ? '' : String(v); if (/^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export function toCsv(records) {
  const head = ['observation_id', 'kind', 'trial_id', 'code_entered', 'batch_id', 'association_status', 'made_up_trial', 'role', 'event_time', 'event_time_source', 'local_recorded_time', 'time_zone', 'answers', 'note', 'photos', 'voice_notes', 'edits', 'record_status'];
  const rows = records.map(r => [r.observation_id, kindName(r), r.trial_id, r.code_entered, r.batch_id, r.association_status, r.illustrative ? 'yes' : 'no', r.participant_role && roleName(r.participant_role), r.event_time, r.event_time_source, r.local_recorded_time, r.time_zone,
    answerLines(r).map(l => l.join(': ')).join(' | '), r.note, r.media.filter(m => m.type === 'photo').length, r.media.filter(m => m.type === 'voice').length, r.edits.length, r.record_status]);
  return '\ufeff' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
export const toFile = (records, now, media = null) => ({ schema: SCHEMA, exported_at: now, about: 'Field observations written by crew members. They are not test results, and nobody has reviewed them.', submitted: false, records, ...(media && { media }) });

// ---- what a reviewer would see -----------------------------------------
// Counts notes, not people: no one is identified, so one person can write several.
// Only like is counted with like: same trial, same task, same comparison, and a usual mix that was named.
export function summarize(records) {
  const groups = new Map(), left = { no_trial: 0, no_comparison: 0, no_baseline: 0 };
  for (const r of records) {
    if (r.kind !== 'finish' && r.kind !== 'work') continue;
    if (!r.trial_id) { left.no_trial++; continue; }
    const against = r.kind === 'work' ? r.answers.against : 'usual', key = [r.trial_id, r.kind, r.answers.op, against].join('|');
    if (!groups.has(key)) groups.set(key, { trial: r.trial_id, kind: r.kind, op: r.answers.op, against, notes: 0, feel: { easier: 0, same: 0, harder: 0 }, compared: 0, saw: {}, baselines: [], batches: [], unknown_batch: 0 });
    const g = groups.get(key), a = r.answers;
    g.notes++;
    if (r.batch_id) { if (!g.batches.includes(r.batch_id)) g.batches.push(r.batch_id) } else g.unknown_batch++;
    for (const s of a.saw || []) g.saw[s] = (g.saw[s] || 0) + 1;
    if (!(a.feel in g.feel)) left.no_comparison++;
    else if (against === 'usual' && !a.baseline) left.no_baseline++;
    else { g.feel[a.feel]++; g.compared++; if (a.baseline && !g.baselines.includes(a.baseline)) g.baselines.push(a.baseline); }
  }
  return { groups: [...groups.values()].sort((x, y) => y.notes - x.notes), left };
}
export const opName = (kind, op) => pick(KINDS[kind].fields[0].opts, op);
export const sawName = (kind, id) => pick(KINDS[kind].fields.find(f => f.id === 'saw').opts, id);

// Made-up notes, so the summary has something to show. They are never saved or exported.
export function sampleNotes(now) {
  const A = 'Our 4,000 psi roadway mix', B = 'Type IL sidewalk mix';
  const rows = [
    ['finish', 'Truck 1', { op: 'float', feel: 'same', baseline: A, saw: ['normal'] }], ['finish', 'Truck 1', { op: 'float', feel: 'harder', baseline: A, saw: ['sticky', 'tore'] }],
    ['finish', 'Truck 2', { op: 'float', feel: 'harder', baseline: B, saw: ['sticky'] }], ['finish', 'Truck 2', { op: 'float', feel: 'easier', baseline: A, saw: ['normal'] }],
    ['finish', 'Truck 3', { op: 'float', feel: 'harder', saw: ['fibers'] }], ['finish', null, { op: 'float', feel: 'same', baseline: B, saw: ['bleed'] }],
    ['finish', 'Truck 1', { op: 'screed', feel: 'easier', baseline: A, saw: ['normal'] }], ['finish', 'Truck 3', { op: 'screed', feel: 'same', baseline: A, saw: ['normal'] }], ['finish', 'Truck 3', { op: 'screed', feel: 'no_baseline', saw: ['slow'] }],
    ['work', 'Truck 2', { op: 'first', against: 'previous', feel: 'harder', saw: ['stiffer'] }], ['work', 'Truck 3', { op: 'first', against: 'previous', feel: 'same', saw: ['steady'] }], ['work', 'Truck 3', { op: 'first', against: 'previous', feel: 'easier', saw: ['looser'] }],
  ];
  return rows.map(([kind, batch_id, answers], i) => ({ ...makeRecord({ id: 'made-up-' + i, kind, context: { trial_id: 'SAMPLE-001', batch_id }, answers, now, tz: 'UTC' }), made_up_note: true }));
}
