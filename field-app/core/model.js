// OpenBatch Field Record: domain rules shared by the app and the pilot service.
// Pure functions only. No storage, no DOM, no network.

export const SCHEMA_VERSION = 1;

export const ROLES = {
  plant: 'Plant staff',
  crew_lead: 'Crew lead',
  finisher: 'Finisher',
  field_tech: 'Field technician',
  lab: 'Laboratory',
  reviewer: 'Technical reviewer',
  approver: 'Release approver',
};

// Which roles may create or change each kind of entry. The service enforces this;
// the app uses it only to hide actions a role cannot take.
export const PERMS = {
  project: ['crew_lead'],
  pour: ['crew_lead'],
  area: ['crew_lead', 'field_tech'],
  load: ['plant', 'crew_lead', 'field_tech'],
  event: ['plant', 'crew_lead', 'finisher', 'field_tech'],
  correction: ['plant', 'crew_lead', 'finisher', 'field_tech', 'lab'],
  reading: ['plant', 'crew_lead', 'field_tech', 'lab'],
  env: ['crew_lead', 'field_tech'],
  ticket: ['plant', 'crew_lead', 'field_tech'],
  lot: ['plant', 'crew_lead', 'field_tech'],
  volume: ['crew_lead', 'field_tech', 'reviewer'],
  specimen: ['field_tech', 'lab'],
  sample: ['crew_lead', 'field_tech', 'lab'],
  issue: ['crew_lead', 'field_tech', 'lab', 'reviewer'],
  addition: ['plant', 'crew_lead', 'field_tech'],
  custody: ['field_tech', 'lab'],
  labtest: ['lab'],
  rating: ['crew_lead', 'finisher', 'field_tech'],
  media: ['plant', 'crew_lead', 'finisher', 'field_tech', 'lab'],
  release: ['reviewer', 'approver'],
  note: ['crew_lead', 'finisher', 'field_tech', 'lab'],
  review: ['reviewer'],
};
export const can = (role, kind) => (PERMS[kind] || []).includes(role);

// Record workflow. Synchronization is a separate status and never moves a record.
export const RECORD_STATES = ['draft', 'submitted', 'review', 'approved', 'released'];
export const STATE_LABEL = { draft: 'Draft', submitted: 'Submitted', review: 'Technical review', approved: 'Approved', released: 'Released' };
export const TRANSITIONS = {
  submit: { from: ['draft'], to: 'submitted', roles: ['crew_lead', 'field_tech'] },
  start_review: { from: ['submitted'], to: 'review', roles: ['reviewer'] },
  return: { from: ['submitted', 'review', 'approved'], to: 'draft', roles: ['reviewer', 'approver'], reason: true },
  approve: { from: ['review'], to: 'approved', roles: ['reviewer'] },
  release: { from: ['approved'], to: 'released', roles: ['approver'] },
};
export function checkTransition(action, state, role) {
  const t = TRANSITIONS[action];
  if (!t) return { ok: false, why: 'Unknown action' };
  if (!t.from.includes(state)) return { ok: false, why: `Cannot ${action.replace('_', ' ')} a record in ${STATE_LABEL[state] || state}` };
  if (!t.roles.includes(role)) return { ok: false, why: `${ROLES[role] || role} cannot ${action.replace('_', ' ')}` };
  return { ok: true, to: t.to };
}

// ---------------------------------------------------------------- clock events
export const LOAD_EVENTS = [
  ['arrival', 'Truck arrived'],
  ['discharge_start', 'Discharge start'],
  ['discharge_end', 'Discharge end'],
  ['placement_start', 'Placement start'],
  ['placement_end', 'Placement end'],
];
export const AREA_EVENTS = [
  ['screed', 'Screeding'],
  ['bleed_start', 'Bleeding first seen'],
  ['bleed_end', 'Bleeding ends'],
  ['first_pass', 'First finishing pass'],
  ['last_pass', 'Last finishing pass'],
  ['float', 'Floating'],
  ['edge', 'Edging'],
  ['trowel', 'Troweling'],
  ['broom', 'Broom finish'],
  ['joints', 'Joint formation'],
  ['cure_start', 'Curing start'],
  ['protect', 'Protection on'],
];
export const EVENT_LABEL = Object.fromEntries([...LOAD_EVENTS, ...AREA_EVENTS, ['water', 'Water contact']]);
export const isAreaEvent = t => AREA_EVENTS.some(e => e[0] === t);

// Events in effect: originals minus those voided by a correction, with retimed corrections applied.
export function effectiveEvents(events, corrections) {
  const byTarget = {};
  for (const c of corrections || []) (byTarget[c.targetId] ||= []).push(c);
  const out = [];
  for (const e of events || []) {
    const cs = (byTarget[e.id] || []).sort((a, b) => a.enteredAt.localeCompare(b.enteredAt));
    let cur = { ...e, corrections: cs };
    for (const c of cs) {
      if (c.action === 'void') cur.voided = c;
      if (c.action === 'retime') { cur.eventAt = c.newEventAt; cur.retimed = true; }
    }
    if (!cur.voided) out.push(cur);
  }
  return out.sort((a, b) => a.eventAt.localeCompare(b.eventAt));
}

// Display name for a truck or site batch. Older records store short IDs such as "T3" or "B1"; show them spelled out.
export function truckName(id) {
  const s = String(id == null ? '' : id).trim();
  let k = /^T\s*-?\s*(\d+)$/i.exec(s);
  if (k) return 'Truck ' + k[1];
  k = /^B\s*-?\s*(\d+)$/i.exec(s);
  return k ? 'Batch ' + k[1] : s;
}

export function loadStatus(load, events) {
  const ev = events.filter(e => e.loadId === load.id || (e.loadIds || []).includes(load.id));
  const has = t => ev.some(e => e.type === t);
  if (has('discharge_end') || has('placement_end')) return 'discharged';
  if (has('discharge_start') || has('placement_start')) return 'discharging';
  if (has('arrival')) return 'on_site';
  return 'in_transit';
}
export const LOAD_STATUS_LABEL = { in_transit: 'In transit', on_site: 'On site', discharging: 'Discharging', discharged: 'Discharged' };

// Areas that a load has been placed in, from placement_start events.
export function loadAreas(loadId, events) {
  return [...new Set(events.filter(e => e.type === 'placement_start' && e.loadId === loadId).map(e => e.areaId))];
}
export function areaLoads(areaId, events) {
  return [...new Set(events.filter(e => e.type === 'placement_start' && e.areaId === areaId).map(e => e.loadId))];
}

// Can this event be stamped now, in this context? Returns {ok} or {ok:false, why, overridable}.
export function eventGate(type, ctx, events) {
  const { load, areaId } = ctx;
  if (isAreaEvent(type)) {
    if (!areaId) return { ok: false, why: 'Choose a placement area first.', overridable: false };
    if (load && loadStatus(load, events) === 'in_transit')
      return { ok: false, why: `${truckName(load.truckId)} is in transit. Finishing belongs to a placement area after concrete is placed.`, overridable: false };
    const placed = events.some(e => e.type === 'placement_start' && e.areaId === areaId);
    if (!placed) return { ok: false, why: 'No placement has started in this area.', overridable: true };
    if (load && !areaLoads(areaId, events).includes(load.id))
      return { ok: false, why: `${truckName(load.truckId)} has not been placed in this area.`, overridable: true };
    return { ok: true };
  }
  if (!load) return { ok: false, why: 'Choose a load first.', overridable: false };
  const ev = events.filter(e => e.loadId === load.id);
  const has = t => ev.some(e => e.type === t);
  if (type === 'arrival' && has('arrival')) return { ok: false, why: 'Already arrived. A returning truck gets a new trip.', overridable: false };
  if (type === 'discharge_start' && !has('arrival')) return { ok: false, why: 'Truck arrival not recorded.', overridable: true };
  if (type === 'discharge_end' && !has('discharge_start')) return { ok: false, why: 'Discharge has not started.', overridable: true };
  if (type === 'placement_start') {
    if (!areaId) return { ok: false, why: 'Choose the placement area.', overridable: false };
    if (!has('arrival')) return { ok: false, why: 'Truck arrival not recorded.', overridable: true };
    if (ev.some(e => e.type === 'placement_start' && e.areaId === areaId)) return { ok: false, why: 'Placement already started for this load in this area.', overridable: false };
  }
  if (type === 'placement_end' && !ev.some(e => e.type === 'placement_start' && (!areaId || e.areaId === areaId)))
    return { ok: false, why: 'Placement has not started.', overridable: true };
  return { ok: true };
}

// An entry recorded more than 10 minutes after the event is a backfill and needs a reason.
export const BACKFILL_MIN = 10;
export function isBackfill(eventAt, enteredAt) {
  return (Date.parse(enteredAt) - Date.parse(eventAt)) / 60e3 > BACKFILL_MIN;
}

// ---------------------------------------------------------------- time display
export const fmtElapsed = ms => {
  const s = Math.max(0, Math.floor(ms / 1e3));
  return Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
export const fmtHM = ms => {
  const m = Math.round(ms / 60e3), a = Math.abs(m);
  return (m < 0 ? '−' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');
};
export function localTime(iso, tz) {
  // 24-hour HH:MM, as on the paper form.
  try { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }); }
  catch { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); }
}
export function localDate(iso, tz) {
  try { return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: tz }); }
  catch { return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
}

// Specimen age at test, in whole days, from cast time and actual test time.
export const ageDays = (castAt, testedAt) => Math.round((Date.parse(testedAt) - Date.parse(castAt)) / 864e5);
export function ageLabel(nominal, castAt, testedAt) {
  if (!testedAt) return `Nominal ${nominal} d · not tested`;
  const a = ageDays(castAt, testedAt);
  return a === nominal ? `Nominal ${nominal} d · Tested at ${a} d` : `Nominal ${nominal} d · Tested at ${a} d`;
}
export const dueDate = (castAt, nominal) => new Date(Date.parse(castAt) + nominal * 864e5).toISOString();

// ---------------------------------------------------------------- readings
export const READING_TYPES = {
  slump: { name: 'Slump', units: ['in', 'mm'], method: 'ASTM C143' },
  spread: { name: 'Slump flow (spread)', units: ['in', 'mm'], method: 'ASTM C1611' },
  air: { name: 'Air content', units: ['%'], method: 'ASTM C231' },
  conc_temp: { name: 'Concrete temperature', units: ['°F', '°C'], method: 'ASTM C1064' },
  amb_temp: { name: 'Ambient temperature', units: ['°F', '°C'], method: 'Thermometer' },
  density: { name: 'Fresh density', units: ['lb/ft³', 'kg/m³'], method: 'ASTM C138' },
  yield: { name: 'Yield', units: ['yd³', 'm³'], method: 'ASTM C138' },
};
// Normalize to a base unit for comparison only. Raw values are always stored as entered.
export function toBase(value, unit) {
  const v = Number(value);
  if (!isFinite(v)) return null;
  switch (unit) {
    case 'mm': return v / 25.4;
    case '°C': return v * 9 / 5 + 32;
    case 'kg/m³': return v / 16.018463;
    case 'm³': return v / 0.764554858;
    default: return v;
  }
}
export function convert(value, from, to) {
  if (from === to) return Number(value);
  const b = toBase(value, from);
  switch (to) {
    case 'mm': return b * 25.4;
    case '°C': return (b - 32) * 5 / 9;
    case 'kg/m³': return b * 16.018463;
    case 'm³': return b * 0.764554858;
    default: return b;
  }
}

// Groups readings of the same type on the same load. Values are never averaged.
export function readingGroups(readings) {
  const g = {};
  for (const r of readings) (g[r.type + '|' + (r.loadId || 'none')] ||= []).push(r);
  return Object.values(g).map(rs => {
    rs.sort((a, b) => a.eventAt.localeCompare(b.eventAt));
    const bases = rs.map(r => toBase(r.value, r.unit)).filter(x => x != null);
    const distinct = [...new Set(bases.map(b => Math.round(b * 1000) / 1000))];
    const spanMin = rs.length > 1 ? (Date.parse(rs[rs.length - 1].eventAt) - Date.parse(rs[0].eventAt)) / 60e3 : 0;
    const samePoint = new Set(rs.map(r => r.samplingPoint || '')).size === 1;
    const comparable = rs.length > 1 && spanMin <= 15 && samePoint;
    return {
      type: rs[0].type, loadId: rs[0].loadId, readings: rs, discrepancy: distinct.length > 1,
      difference: distinct.length > 1 ? Math.max(...bases) - Math.min(...bases) : 0,
      comparable, spanMin,
      comparability: rs.length < 2 ? '' : comparable
        ? `Comparable: same load and sampling point, ${Math.round(spanMin)} min apart`
        : `Not directly comparable: ${!samePoint ? 'different sampling points' : Math.round(spanMin) + ' min apart'}`,
    };
  });
}

// Evaporation rate, Uno (1998) form used in ACI 305R. Inputs: concrete and air temperature (°F),
// relative humidity (%), wind (mph). Output lb/ft²/h. Returns null unless every input is valid.
export function evaporation({ concF, airF, rh, windMph }) {
  const ok = [concF, airF, rh, windMph].every(x => x !== '' && x != null && isFinite(Number(x)));
  if (!ok) return null;
  if (rh < 0 || rh > 100 || windMph < 0) return null;
  const tc = (concF - 32) * 5 / 9, ta = (airF - 32) * 5 / 9, r = rh / 100, v = windMph * 1.609344;
  const kg = 5 * (Math.pow(tc + 18, 2.5) - r * Math.pow(ta + 18, 2.5)) * (v + 4) * 1e-6; // kg/m²/h
  return { kgm2h: kg, lbft2h: kg * 0.204816, method: 'Uno (1998) equation, as given in ACI 305R' };
}

// ---------------------------------------------------------------- numbers
// A blank field is "not recorded", never zero. num() returns null for blank or invalid input.
export const num = v => (v === '' || v == null || (typeof v === 'string' && !v.trim()) || !isFinite(Number(v))) ? null : Number(v);
export const show = (v, digits, unit = '') => { const n = num(v); return n == null ? 'not recorded' : (digits == null ? String(n) : n.toFixed(digits)) + (unit ? ' ' + unit : ''); };

// ---------------------------------------------------------------- volume
// Uniform thickness: ft² × in ÷ 324 = yd³. Areas are distinct records, so a sum does not double count.
// The comparison is computed only when every load has a ticketed quantity and every area has
// both dimensions; otherwise it reports what is missing instead of a misleading difference.
export const areaYd3 = (ft2, inches) => Number(ft2) * Number(inches) / 324;
export function volumeSummary(pour, areas, loads, tickets, vol) {
  const v = vol || {};
  const missingTickets = [];
  let ticketed = 0;
  for (const l of loads) {
    const tk = tickets.filter(t => t.loadId === l.id);
    const q = tk.length ? tk.reduce((s, t) => (num(t.yd3) == null || s == null) ? null : s + num(t.yd3), 0) : num(l.yd3);
    if (q == null) missingTickets.push(truckName(l.truckId) + (l.tripNo > 1 ? ' trip ' + l.tripNo : '')); else ticketed += q;
  }
  // Tickets not tied to a load (older records) still count.
  for (const t of tickets) if (!t.loadId || !loads.some(l => l.id === t.loadId)) { if (num(t.yd3) == null) missingTickets.push('ticket ' + t.ticketNo); else ticketed += num(t.yd3); }
  const seen = new Set(), missingAreas = [];
  let geometric = 0, measured = 0;
  const thk = num(v.actualThk);
  for (const a of areas) {
    if (seen.has(a.id)) continue; seen.add(a.id);
    if (num(a.areaFt2) == null || num(a.thicknessIn) == null || num(a.areaFt2) <= 0 || num(a.thicknessIn) <= 0) { missingAreas.push(a.name); continue; }
    geometric += areaYd3(a.areaFt2, a.thicknessIn);
    if (thk != null) measured += areaYd3(a.areaFt2, thk);
  }
  const hasLoads = loads.length > 0 || tickets.length > 0;
  const incomplete = !hasLoads || missingTickets.length > 0 || missingAreas.length > 0 || !areas.length;
  const diff = incomplete ? null : ticketed - geometric;
  const pct = incomplete || !ticketed ? null : diff / ticketed * 100;
  const explained = !!(v.explanation && v.explanation.trim());
  return {
    ticketed: missingTickets.length ? null : ticketed, ticketedKnown: ticketed, geometric: missingAreas.length || !areas.length ? null : geometric,
    measuredThicknessYd3: thk != null && !missingAreas.length ? measured : null,
    diff, pct, incomplete, missingTickets, missingAreas,
    delivered: num(v.delivered), returned: num(v.returned), wasted: num(v.wasted), sampled: num(v.sampled), measuredYield: num(v.measuredYield),
    explained, verified: !!(v.verified && v.verified.at), verifiedBy: v.verified || null,
    needsExplanation: !incomplete && Math.abs(diff) > 0.005 && !explained,
    needsVerification: !(v.verified && v.verified.at),
  };
}

// ---------------------------------------------------------------- OB-FCI-001
// Categories and completeness rules mirror the website's OB-FCI-001 v0.1 scorecard (proposed pilot).
// The production rubric is not yet approved, so no score is computed for publication.
export const RUBRIC = { id: 'OB-FCI-001', version: 'v0.1', status: 'proposed pilot', approved: false };
export const FCI_CATS = [
  ['consistency', 'Batch consistency', 'Water / slump / uniformity'],
  ['place', 'Placeability', 'Spread / consolidate'],
  ['screed', 'Screedability', 'Grade / passes'],
  ['bleed', 'Bleeding and timing', 'Waiting / interference'],
  ['window', 'Working window', 'Usable placing and finishing time'],
  ['finish', 'Finishability', 'Closure / drag / fibers'],
  ['joints', 'Jointing and surface quality', 'Edges / texture / cuts'],
  ['labor', 'Crew productivity', 'Labor / delays / rework'],
];
// Sheet 6 optional pilot observations: same scale and reason rule, never counted in completeness or any score.
export const FCI_OPTIONAL = [
  ['pump', 'Pumpability', ''],
  ['cohesion', 'Cohesiveness and segregation resistance', ''],
  ['sticky', 'Surface stickiness and tool drag', ''],
  ['fiberdist', 'Fiber distribution and finishing interference', ''],
];
export const FCI_ANCHORS = { 5: 'Substantially better than reference', 4: 'Somewhat better', 3: 'Comparable; normal effort', 2: 'More challenging; extra effort or delay', 1: 'Unacceptable for the intended workflow' };
const blank = v => v == null || String(v).trim() === '';
export function assessRating(r) {
  const o = { rated: 0, applicable: 0, na: 0, missing: [], reasonsMissing: [], why: [], complete: false };
  const ratings = (r && r.ratings) || {};
  for (const [id] of FCI_CATS) {
    const x = ratings[id] || {};
    if (x.status === 'na') { o.na++; if (blank(x.reason)) o.reasonsMissing.push(id); continue; }
    o.applicable++;
    if (x.status === 'rated' && x.value >= 1 && x.value <= 5) { o.rated++; if (x.value !== 3 && blank(x.reason)) o.reasonsMissing.push(id); }
    else o.missing.push(id);
  }
  if (blank(r && r.referenceMix)) o.why.push('Name the comparison mix');
  if (o.missing.length) o.why.push(o.missing.length + ' categor' + (o.missing.length > 1 ? 'ies' : 'y') + ' not rated');
  if (o.rated < 6) o.why.push('At least 6 numeric ratings needed');
  if (o.reasonsMissing.length) o.why.push(o.reasonsMissing.length + ' reason' + (o.reasonsMissing.length > 1 ? 's' : '') + ' missing');
  o.complete = !o.why.length;
  // Score stays pending until the production rubric is approved.
  o.score = null;
  o.scoreStatus = !o.complete ? 'incomplete' : RUBRIC.approved ? 'final' : 'pending';
  return o;
}

// ---------------------------------------------------------------- IDs
const B32 = 'abcdefghijkmnpqrstuvwxyz23456789';
export function opaqueId(prefix = '') {
  const a = new Uint8Array(12);
  globalThis.crypto.getRandomValues(a);
  let s = '';
  for (const b of a) s += B32[b % 32];
  return prefix + s;
}
export const QR_PREFIX = 'OBFR:S:';
export const parseScan = txt => {
  const t = String(txt || '').trim();
  if (t.startsWith(QR_PREFIX)) return t.slice(QR_PREFIX.length);
  return t; // manual entry: an opaque ID or a printed label
};

// ---------------------------------------------------------------- open items
// Severity: block = stops verification; review = reviewer must decide; note = informational.
export const DEFECT_STATUS = { same: 'No change', worse: 'Worse', better: 'Improved', repaired: 'Repaired', not_found: 'Not found' };
export function defectStatus(notes, defectId) {
  const c = (notes || []).filter(n => n.subtype === 'defectCheck' && n.defectId === defectId).sort((a, b) => String(a.checkedOn || a.eventAt).localeCompare(String(b.checkedOn || b.eventAt)));
  return { checks: c, last: c[c.length - 1] || null };
}
export function openItems(d) {
  const items = [];
  const add = (severity, text, ref) => items.push({ severity, text, ref });
  const ev = effectiveEvents(d.events, d.corrections);
  for (const l of d.loads) {
    if (!l.water || !l.water.at) add('block', `${truckName(l.truckId)} trip ${l.tripNo}: water contact unconfirmed`, { tab: 'clock', id: l.id });
    else if (l.water.source === 'estimated') add('review', `${truckName(l.truckId)} trip ${l.tripNo}: water contact time is estimated`, { tab: 'clock', id: l.id });
  }
  for (const e of ev) {
    if (e.override) add('review', `${EVENT_LABEL[e.type] || e.type} recorded out of sequence: “${e.override.reason}”`, { tab: 'clock', id: e.id });
    if (e.backfilled) add('review', `${EVENT_LABEL[e.type] || e.type} entered late: “${e.backfillReason || 'no reason'}”`, { tab: 'clock', id: e.id });
  }
  for (const s of d.specimens) {
    if (s.fiber === 'unknown') add('block', `${s.label}: fiber unknown, review required`, { tab: 'spec', id: s.id });
    if (!s.fiber) add('block', `${s.label}: fiber status not recorded`, { tab: 'spec', id: s.id });
  }
  for (const t of d.labtests) {
    const s = d.specimens.find(x => x.id === t.specimenId);
    if (s && t.testedAt && ageDays(s.castAt, t.testedAt) !== Number(s.nominalAgeDays))
      add('note', `${s.label}: ${ageLabel(Number(s.nominalAgeDays), s.castAt, t.testedAt)}`, { tab: 'spec', id: s.id });
  }
  for (const g of readingGroups(d.readings)) {
    if (g.discrepancy) {
      const T = READING_TYPES[g.type];
      const load = d.loads.find(l => l.id === g.loadId);
      add('review', `${T ? T.name : g.type}${load ? ', ' + truckName(load.truckId) : ''} reported two ways: ${g.readings.map(r => r.value + ' ' + r.unit + ' (' + r.sourceLabel + ')').join(' vs ')}. ${g.comparability}`, { tab: 'read', id: g.readings[0].id });
    }
  }
  const vs = volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  if (vs.incomplete) add('block', `Volume cannot be reconciled yet: ${[vs.missingTickets.length && 'no ticketed quantity for ' + vs.missingTickets.join(', '), vs.missingAreas.length && 'missing dimensions for ' + vs.missingAreas.join(', '), !d.areas.length && 'no placement area'].filter(Boolean).join('; ')}. No difference is shown until it is complete.`, { tab: 'read', id: 'volume' });
  else if (vs.needsExplanation) add('block', `Volume: ${vs.ticketed.toFixed(2)} yd³ ticketed vs ${vs.geometric.toFixed(2)} yd³ geometric (${vs.diff.toFixed(2)} yd³${vs.pct == null ? '' : ', ' + vs.pct.toFixed(2) + '%'}). Explanation needed.`, { tab: 'read', id: 'volume' });
  if (!vs.incomplete && vs.needsVerification) add('block', 'Calculated and actual placement quantities not yet verified', { tab: 'read', id: 'volume' });
  for (const lot of d.lots) if (lot.epdMatch !== 'matched') add('block', `Binder lot ${lot.lotNo}: EPD match open. Carbon calculation held.`, { tab: 'read', id: lot.id });
  for (const t of d.tickets) if (t.ocr === 'unconfirmed') add('review', `Ticket ${t.ticketNo}: quantities not yet checked against the photo`, { tab: 'read', id: t.id });
  // Curing and defects: what is missing is listed, never assumed.
  const notes = d.notes || [];
  const placed = ev.some(e => ['placement_start', 'placement_end', 'screed', 'float'].includes(e.type));
  const cureEv = ev.find(e => e.type === 'cure_start');
  if (placed && !notes.some(n => n.subtype === 'curing')) add(cureEv ? 'note' : 'review', cureEv ? 'Curing start logged; method and temperatures not documented in the curing log' : 'No curing record yet: method, start time and temperatures not documented', { tab: 'rec', id: 'curing' });
  for (const c of notes.filter(n => n.subtype === 'curing')) {
    const miss = [!c.startedAt && 'start time', c.minF == null || c.minF === '' ? 'minimum temperature' : '', c.maxF == null || c.maxF === '' ? 'maximum temperature' : ''].filter(Boolean);
    if (miss.length) add('note', `Curing (${c.method || 'method not recorded'}): ${miss.join(', ')} not recorded`, { tab: 'rec', id: c.id });
  }
  for (const df of notes.filter(n => n.subtype === 'defect')) {
    const checks = notes.filter(n => n.subtype === 'defectCheck' && n.defectId === df.id).sort((a, b) => String(a.checkedOn || a.eventAt).localeCompare(String(b.checkedOn || b.eventAt)));
    const last = checks[checks.length - 1];
    if (!last) add('note', `${df.defect || 'Defect'}${df.size ? ' (' + df.size + ')' : ''}: no follow-up inspection recorded`, { tab: 'rec', id: df.id });
    else if (last.status === 'worse') add('review', `${df.defect || 'Defect'}: worse at follow-up on ${last.checkedOn || 'an unrecorded date'}`, { tab: 'rec', id: last.id });
  }
  for (const r of d.ratings) {
    const a = assessRating(r);
    if (!r.submittedAt) add('note', 'Your constructability ratings are not submitted', { tab: 'rate', id: r.id });
    else if (a.complete && a.scoreStatus === 'pending') add('note', `FCI score pending: ${RUBRIC.id} ${RUBRIC.version} is a ${RUBRIC.status}`, { tab: 'rate', id: r.id });
  }
  for (const c of d.conflicts || []) add('review', `Conflicting versions of ${c.label}: ${c.summary}`, { tab: 'rec', id: c.id });
  const order = { block: 0, review: 1, note: 2 };
  for (const i of paperItems(d)) add(i.severity, i.text, i.ref);
  for (const x of d.issues || []) if (x.status !== 'resolved') add(x.status === 'unresolved' ? 'block' : 'review', `Issue ${x.no}: ${x.reason || 'needs review'}${x.status === 'unresolved' ? ' (unresolved at close)' : ''}`, { tab: 'rec', id: x.id });
  return items.sort((a, b) => order[a.severity] - order[b.severity]);
}

// ---------------------------------------------------------------- exports
export function csvCell(v) {
  if (v == null) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
// Numeric value, unit, status and notes go in separate columns.
export function toCSV(rows, cols) {
  return [cols.join(','), ...rows.map(r => cols.map(c => csvCell(r[c])).join(','))].join('\r\n') + '\r\n';
}

// Fields never written to a public export.
export const PRIVATE_FIELDS = ['createdBy', 'enteredBy', 'evaluatorId', 'evaluatorName', 'technician', 'cost', 'laborRate', 'device', 'gps', 'notesPrivate', 'blobId', 'photoBlobId', 'ocrRaw', 'checkedBy', 'approvedBy', 'operator', 'crewLead', 'owner'];
export function redact(entry) {
  const o = {};
  for (const [k, v] of Object.entries(entry)) if (!PRIVATE_FIELDS.includes(k)) o[k] = v;
  return o;
}

// ---------------------------------------------------------------- release gate and verification
// Nothing marked "block" can be released. Items needing review may be released only as
// unverified figures, each carrying its asterisk note.
export const releaseBlockers = d => openItems(d).filter(i => i.severity === 'block');

// Build the per-pour view the rules expect, from a flat list of entries (used by the service).
export function pourData(entries, pourId, conflicts = []) {
  const of = k => entries.filter(e => e.kind === k && e.pourId === pourId);
  const specimens = of('specimen'); const sids = new Set(specimens.map(s => s.id));
  return {
    pour: entries.find(e => e.id === pourId), areas: of('area'), loads: of('load'), events: of('event'),
    corrections: entries.filter(e => e.kind === 'correction'), specimens,
    custody: entries.filter(e => e.kind === 'custody' && sids.has(e.specimenId)), labtests: entries.filter(e => e.kind === 'labtest' && sids.has(e.specimenId)),
    readings: of('reading'), env: of('env'), tickets: of('ticket'), lots: of('lot'), volume: of('volume')[0] || null,
    ratings: of('rating').filter(r => r.submittedAt), media: of('media'), notes: of('note'), samples: of('sample'), additions: of('addition'), issues: of('issue'), conflicts,
  };
}

// Verification status of each figure for publication. Every figure that is not verified
// carries a note that is shown beside it with an asterisk.
export function figures(d) {
  const out = [];
  const groups = readingGroups(d.readings);
  for (const g of groups) for (const r of g.readings) out.push({
    id: r.id, measure: (READING_TYPES[r.type] || {}).name || r.type, value: num(r.value), unit: r.unit, load: r.loadId, source: r.sourceLabel, method: r.method, at: r.eventAt,
    status: g.discrepancy ? 'under review' : 'reported', verified: false,
    note: g.discrepancy ? `Differs from ${g.readings.filter(x => x !== r).map(x => x.value + ' ' + x.unit + ' (' + x.sourceLabel + ')').join(', ')}. ${g.comparability}. Both kept; not averaged.` : 'Field measurement as reported; not independently verified.',
  });
  const vs = volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  const vnote = vs.incomplete ? 'Incomplete: ' + [...vs.missingTickets, ...vs.missingAreas].join(', ') : vs.verified ? `Verified by ${vs.verifiedBy.role || 'reviewer'} ${String(vs.verifiedBy.at).slice(0, 10)}${vs.explained ? '. ' + d.volume.explanation : ''}` : 'Calculated and actual quantities not yet verified';
  out.push({ id: 'volume-ticketed', measure: 'Volume, ticketed', value: vs.ticketed, unit: 'yd³', status: vs.incomplete ? 'incomplete' : vs.verified ? 'verified' : 'under review', verified: vs.verified && !vs.incomplete, note: vnote, source: 'Batch tickets' });
  out.push({ id: 'volume-geometric', measure: 'Volume, geometric estimate', value: vs.geometric, unit: 'yd³', status: vs.incomplete ? 'incomplete' : vs.verified ? 'verified' : 'under review', verified: vs.verified && !vs.incomplete, note: 'Area × thickness ÷ 324. ' + vnote, source: 'Calculated' });
  for (const t of d.labtests) {
    const s = d.specimens.find(x => x.id === t.specimenId); if (!s) continue;
    for (const v of t.results || []) out.push({ id: t.id, measure: v.kind + ', ' + s.label, value: num(v.value), unit: v.unit, age_days: t.testedAt ? ageDays(s.castAt, t.testedAt) : null, nominal_age_days: Number(s.nominalAgeDays), status: s.fiber === 'unknown' || !s.fiber ? 'under review' : t.attachmentRights === 'public' ? 'primary report' : 'reported', verified: false, note: [ageLabel(Number(s.nominalAgeDays), s.castAt, t.testedAt), 'Fiber: ' + (s.fiber || 'not recorded'), t.reportId ? 'Report ' + t.reportId : 'No report ID', t.exception].filter(Boolean).join('. '), source: 'Laboratory' });
  }
  return out;
}

// Map a released Field Record dataset onto the OpenBatch Platform's record shapes
// (data/ob-ds-*.json: platform.measurements, platform.reviews, platform.rqLinks), so approved
// data can populate the platform, library and reports without retyping.
export const RQ_LINKS = { slump: 'OB-RQ-003', spread: 'OB-RQ-003', air: 'OB-RQ-003', conc_temp: 'OB-RQ-003', labtest: 'OB-RQ-002', fci: 'OB-RQ-004', volume: 'OB-RQ-005' };
export function toPlatformRecords(release) {
  const f = release.figures || [];
  return {
    schema: 'openbatch.field-record.platform-import/1', source: { pour: release.pour && release.pour.id, version: release.version, releasedAt: release.releasedAt },
    measurements: f.filter(x => x.value != null).map(x => ({ id: 'fr-' + x.id, measure: x.measure, value: x.value, unit: x.unit, age_days: x.age_days ?? 0, status: x.status, note: x.note, source: x.source })),
    reviews: (release.openItems || []).map((i, n) => ({ id: 'FR-' + String(n + 1).padStart(2, '0'), sev: i.severity === 'block' ? 'high' : i.severity === 'review' ? 'medium' : 'low', status: 'Open', area: { clock: 'field', spec: 'lab', read: 'field', rate: 'fci', rec: 'field' }[i.ref.tab] || 'field', t: i.text })),
  };
}

// ------------------------------------------------------------------ paper Field Record v1.1 alignment
// The paper form numbers things this way: batch 3-2 (truck 3, trip 2; site batches 1, 2, 3),
// sample 3-2B (batch plus a letter, one per collection), specimen 3-2B-1 (sample plus a number).
// The pattern is a proposal still to be confirmed with the lab. Any scheme works if IDs are unique within the pour.
export const SAMPLE_WHERE = { first: 'First third of discharge', middle: 'Middle third of discharge', last: 'Last third of discharge', other: 'Other (see note)' };
export const CURE_TYPES = { standard: 'Standard-cured (S)', field: 'Field-cured (F)', protocol: 'Protocol (P)' };
export const ADD_MATERIALS = { water: 'Water', admixture: 'Admixture', fiber: 'Fiber', other: 'Other' };

export function batchNo(load, loads = [], pour = {}) {
  if (!load) return '';
  const name = truckName(load.truckId);
  const m = /(\d+)\s*$/.exec(name);
  const names = [...new Set(loads.map(l => truckName(l.truckId)))];
  const n = m ? m[1] : String((names.indexOf(name) + 1) || 1);
  return pour && pour.deliveryMode === 'site-batch' ? n : `${n}-${load.tripNo || 1}`;
}

export function letterAt(i) { let s = ''; i += 1; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
export function nextSampleId(load, loads, pour, samples) {
  const mine = samples.filter(x => x.loadId === load.id);
  return batchNo(load, loads, pour) + letterAt(mine.length);
}
export function nextSpecimenLabel(sample, specimens) {
  return `${sample.sampleId}-${specimens.filter(x => x.sampleId === sample.id).length + 1}`;
}

const GAL = { gal: 1, L: 1 / 3.78541 };
// Additions at the site for one load, in time order, numbered, with running site water (gal).
export function additionsFor(loadId, additions) {
  let water = 0, known = true;
  return additions.filter(a => a.loadId === loadId).slice().sort((a, b) => a.eventAt.localeCompare(b.eventAt)).map((a, i) => {
    if (a.material === 'water') { const q = num(a.amount); if (q == null || !GAL[a.unit]) known = false; else water += q * GAL[a.unit]; }
    return { ...a, no: i + 1, siteWaterGal: known ? +water.toFixed(2) : null };
  });
}
export function siteWater(loadId, additions) {
  const list = additionsFor(loadId, additions).filter(a => a.material === 'water');
  return list.length ? list[list.length - 1].siteWaterGal : 0;
}

export function paperItems(d) {
  const out = [];
  for (const a of d.additions || []) {
    const l = (d.loads || []).find(x => x.id === a.loadId);
    const who = l ? truckName(l.truckId) : 'A load';
    if (a.material === 'water' && !String(a.approvedBy || '').trim()) out.push({ severity: 'review', text: `${who}: water added at the site with no approver recorded`, ref: { tab: 'clock', id: a.id } });
  }
  return out;
}

// Sheet marks. Every sheet uses the same set; a value can carry several.
export const FLAGS = { '*': 'Verify (see issue)', E: 'Estimated', L: 'Over 10 min late', U: 'Unknown', 'N/A': 'Does not apply', V: 'Verified with evidence' };
export function flagsFor(e, issues = []) {
  const f = new Set(e.flags || []);
  if ((e.water && e.water.source === 'estimated') || e.estimated) f.add('E');
  if (e.water && !e.water.at && e.kind === 'load') f.add('U');
  if (e.backfilled && e.enteredAt && e.eventAt && Date.parse(e.enteredAt) - Date.parse(e.eventAt) > 10 * 60e3) f.add('L');
  const linked = issues.filter(x => (x.linkedIds || []).includes(e.id));
  if (linked.some(x => x.status !== 'resolved')) f.add('*');
  if (linked.some(x => x.status === 'resolved' && x.verifiedValue !== '' && x.verifiedValue != null)) f.add('V');
  return { marks: [...f], issueNos: linked.map(x => x.no) };
}
export const ISSUE_STATUS = { open: 'Open', resolved: 'Resolved', unresolved: 'Unresolved at close' };
export const nextIssueNo = issues => issues.reduce((m, x) => Math.max(m, Number(x.no) || 0), 0) + 1;

// Sheet 5: zone yd³ = measured ft² × representative thickness (in) ÷ 324.
// Gross = ticketed − geometric. Balance = ticketed − returned − wasted − test use − geometric.
// A missing input leaves the affected result blank and marks it incomplete.
export function zoneSummary(areas, vs, volume = {}) {
  const zones = areas.map(a => {
    const ft2 = num(a.measuredFt2), t = num(a.repThicknessIn);
    return { id: a.id, code: a.code || '', name: a.name, ft2, t, basis: a.thicknessBasis || '', yd3: ft2 != null && t != null ? +(ft2 * t / 324).toFixed(2) : null };
  });
  const missing = zones.filter(z => z.yd3 == null).map(z => z.code || z.name);
  const geometric = missing.length || !zones.length ? null : +zones.reduce((s, z) => s + z.yd3, 0).toFixed(2);
  const ticketed = vs ? vs.ticketed : null;
  const v = volume || {};
  const r = num(v.returned), w = num(v.wasted), u = num(v.sampled);
  const gross = ticketed != null && geometric != null ? +(ticketed - geometric).toFixed(2) : null;
  const balance = gross != null && r != null && w != null && u != null ? +(ticketed - r - w - u - geometric).toFixed(2) : null;
  const balanceMissing = [ticketed == null && 'ticketed', geometric == null && 'measured zones', r == null && 'returned', w == null && 'wasted', u == null && 'test use'].filter(Boolean);
  return { zones, missing, geometric, gross, balance, balanceMissing, incomplete: balance == null };
}
export const CLOSEOUT = [
  ['trucks', 'Each truck has a record and ticket'], ['sheets', 'All repeat sheets and tickets accounted for'],
  ['photos', 'Tickets and sheets photographed'], ['labeled', 'Specimens labeled and protected'],
  ['curing', 'Curing and protection in place'], ['late', 'Late entries flagged L'],
  ['exported', 'App record exported, if used'], ['assigned', 'Open issues assigned for follow-up'],
];
