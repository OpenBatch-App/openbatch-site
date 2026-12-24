// Batch-ticket text parser. Pure functions: no DOM, no network.
// Input is the text that on-device OCR read from a ticket photo (or text typed or pasted by hand).
// Output is a set of proposed values, each tied to the line it came from, for a person to review.
// Nothing here is accepted automatically: a value that is not found stays null ("not read"),
// never zero, and the caller keeps the original OCR text and photo beside the corrected values.

export const TICKET_FIELDS = [
  ['producer', 'Producer'],
  ['plant', 'Plant'],
  ['truckNo', 'Truck'],
  ['ticketNo', 'Ticket number'],
  ['mixId', 'Mix ID'],
  ['batchDate', 'Batch date'],
  ['batchTime', 'Batch time'],
  ['batchYd3', 'Batch volume', 'yd³'],
  ['mixWater', 'Mixing water (batched)'],
  ['jobsiteWaterGal', 'Water added at jobsite', 'gal'],
  ['fiber', 'Fiber'],
];

// Material groups, matched on the line's leading words. Order matters: the first match wins.
export const MATERIAL_GROUPS = [
  ['admixture', /\b(admix|air\s*ent\w*|aea|wr\b|hrwr|mrwr|water\s*reduc\w*|superplast\w*|retard\w*|accel\w*|set\s*contr\w*|viscosity|sra\b|shrinkage\s*red\w*|mapei|sika\w*|master\w*|eucon|glenium|pozzolith|daravair|adva|recover|plastiment)\b/i],
  ['fiber', /\b(fib(er|re)s?|macro\s*syn\w*|micro\s*syn\w*|polypro\w*|steel\s*fib\w*|pva)\b/i],
  ['cementitious', /\b(cement|ggbfs|slag|fly\s*ash|ash\b|class\s*[cf]\b|silica\s*fume|pozz\w*|type\s*(i{1,3}|1l|il|ii|v|gu|he)\b|portland|binder|supplementary|scm\b|calcined|metakaolin|limestone\s*powder|sulfat\w*)/i],
  ['aggregate', /\b(sand|gravel|stone|agg(regate)?s?|rock|coarse|fine|#\s?\d{1,2}\b|no\.?\s?\d{1,2}\b|crushed|pea\s*gravel|3\/4|3\/8|1\/2|1"|57\b|67\b|8\b\s*(stone|agg))/i],
  ['water', /^\s*(batch\s*)?(mix(ing)?\s*)?water\b(?!.*\b(added|job\s*site|site\s*added|trim)\b)|\bh2o\b/i],
];

const UNIT = /(lbs?|pounds?|kg|kilograms?|oz|fl\.?\s*oz|gal(lons?)?|l\b|liters?|litres?|ml|yd3|yds?|cy|cu\.?\s*yds?|m3|tons?|bags?)/i;
const NUM = /-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/g;

export function toNumber(s) {
  if (s == null) return null;
  const m = String(s).replace(/[Oo](?=\d)|(?<=\d)[Oo]/g, '0').match(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/);
  return m ? Number(m[0].replace(/,/g, '')) : null;
}

function normUnit(u) {
  if (!u) return null;
  const x = u.toLowerCase().replace(/\s+/g, '');
  if (/^(lbs?|pounds?)$/.test(x)) return 'lb';
  if (/^(kg|kilograms?)$/.test(x)) return 'kg';
  if (/^(fl\.?oz|oz)$/.test(x)) return 'oz';
  if (/^gal/.test(x)) return 'gal';
  if (/^(l|liters?|litres?)$/.test(x)) return 'L';
  if (x === 'ml') return 'mL';
  if (/^(yd3|yds?|cy|cu\.?yds?)$/.test(x)) return 'yd³';
  if (x === 'm3') return 'm³';
  if (/^tons?$/.test(x)) return 'ton';
  if (/^bags?$/.test(x)) return 'bag';
  return u;
}

// Find "Label: value" or "Label value" on one line. The value ends at the next "Label:" or a wide gap.
function after(line, label) {
  const m = line.match(new RegExp('(?:^|\\b)(?:' + label + ')\\s*(?:#|no\\.?|number|num)?\\s*[:=#.\\-]?\\s*(.*)$', 'i'));
  if (!m) return null;
  const v = m[1].split(/\s{2,}|\t|\s+(?=[A-Za-z][A-Za-z .]{1,20}:)/)[0].replace(/[\s,;:]+$/, '').trim();
  return /^[A-Za-z0-9]/.test(v) ? v.slice(0, 48) : null;
}

// Common OCR slips on tickets: "1b" for lb, "0z" for oz, "yd 3" for yd3. Applied only next to a number.
export function cleanOcr(text) {
  return String(text || '')
    .replace(/(\d)\s*1b(s?)\b/gi, '$1 lb$2').replace(/(\d)\s*[0O]z\b/g, '$1 oz').replace(/(\d)\s*yd\s?3\b/gi, '$1 yd3')
    .replace(/(\d)\s*ga1\b/gi, '$1 gal');
}

const DATE = /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})\b/i;
const TIME = /\b((?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\s*(?:[ap]\.?m\.?)?)/i;

// Header row of a materials table, e.g. "MATERIAL  DESIGN  REQUIRED  BATCHED  %VAR  MOIST".
// When present, the column called batched/actual is used as the batched quantity.
function tableColumns(lines) {
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].toLowerCase();
    if (/(batched|actual)/.test(l) && /(design|target|required|req)/.test(l)) {
      const cols = l.replace(/%\s*var\w*/g, 'var').replace(/moist\w*/g, 'moist').split(/\s{2,}|\t|\s(?=design|target|required|req\b|batched|actual|var\b|moist|unit)/).map(s => s.trim()).filter(Boolean);
      const numCols = cols.filter(c => /design|target|required|req|batched|actual|var|moist/.test(c));
      const idx = numCols.findIndex(c => /batched|actual/.test(c));
      let tgt = numCols.findIndex(c => /required|req\b/.test(c));
      if (tgt < 0) tgt = numCols.findIndex(c => /design|target/.test(c));
      if (idx >= 0) return { line: i, batched: idx, target: tgt, count: numCols.length };
    }
  }
  return null;
}

function materialLine(line, i, cols) {
  const group = MATERIAL_GROUPS.find(([, re]) => re.test(line));
  if (!group) return null;
  // The name is the text before the first wide gap; a number inside a name ("#57 stone", "Type IL") is not a quantity.
  let nameEnd = 0;
  const gap = line.match(/^\s*\S.*?(?=\s{2,}|\t)/);
  if (gap && /\d/.test(line.slice(gap[0].length))) nameEnd = gap[0].length;
  else { const q = line.match(/\s(-?\d[\d,]*(?:\.\d+)?)\s*(lbs?|kg|oz|gal|l\b|yd3|cy|m3|tons?)\b/i); nameEnd = q ? q.index : 0; }
  const nums = [...line.slice(nameEnd).matchAll(NUM)].map(m => ({ s: m[0], i: m.index + nameEnd }));
  const qty = nums.filter(n => !/\//.test(line.slice(Math.max(0, n.i - 1), n.i + n.s.length + 1)) && !/%/.test(line.slice(n.i + n.s.length, n.i + n.s.length + 2)));
  if (!qty.length) return null;
  const name = (nameEnd ? line.slice(0, nameEnd) : line.slice(0, qty[0].i)).replace(/[:.\-\s]+$/, '').trim() || group[0];
  const um = line.slice(qty[0].i).match(UNIT) || line.match(UNIT);
  let pick = qty[qty.length - 1], target = null;
  if (cols && qty.length >= 2) {
    const b = qty[Math.min(cols.batched, qty.length - 1)];
    if (b) pick = b;
    if (cols.target >= 0 && qty[cols.target] && qty[cols.target] !== pick) target = toNumber(qty[cols.target].s);
  } else if (qty.length >= 2 && /(target|design|req)/i.test(line) && /(actual|batched)/i.test(line)) {
    const a = line.search(/actual|batched/i);
    pick = qty.find(n => n.i > a) || pick;
  }
  return { group: group[0], name, qty: toNumber(pick.s), unit: normUnit(um && um[0]), target, line: i, raw: line };
}

// Main entry. `text` is the OCR text; `words` (optional) are OCR words with {text, confidence, line}.
export function parseTicket(text, { lineConfidence = [] } = {}) {
  const lines = cleanOcr(text).split(/\r?\n/).map(s => s.replace(/\s+$/, '')).filter(s => s.trim());
  const out = {};
  const set = (k, value, i, conf) => { if (value != null && value !== '' && !out[k]) out[k] = { value: String(value).trim(), line: i, raw: lines[i], conf: conf ?? lineConfidence[i] ?? null }; };
  const cols = tableColumns(lines);
  const materials = [];

  lines.forEach((line, i) => {
    const L = line.toLowerCase();
    if (/\b(producer|supplier|sold by|company)\b/i.test(line)) set('producer', after(line, 'producer|supplier|sold by|company'), i);
    if (/\bplant\b/i.test(line)) set('plant', after(line, 'plant'), i);
    if (/\b(truck|vehicle|unit)\b/i.test(line) && !/\btruck\s*(arrive|arrival|left|depart)/i.test(line)) set('truckNo', after(line, 'truck|vehicle|unit'), i);
    if (/\bticket\b/i.test(line) && !/ticket\s*(date|time)/i.test(line)) set('ticketNo', after(line, 'ticket|tkt'), i);
    if (/\b(mix\s*(id|code|design|no\.?|number|#)|product\s*(code|id)|design\s*(id|no\.?|code))(?![a-z])/i.test(line) && !/water|mixing/i.test(line)) set('mixId', after(line, 'mix\\s*(?:id|code|design)?|product\\s*(?:code|id)?|design\\s*(?:id|no)?'), i);
    if (/\b(date|batched|load time|time)\b/i.test(line) || DATE.test(line)) {
      const d = line.match(DATE); if (d) set('batchDate', d[1], i);
      const t = line.match(TIME); if (t && /(batch|load|time|printed)/i.test(L)) set('batchTime', t[1], i);
    }
    if (/\b(load\s*size|batch\s*(size|vol\w*|qty|quantity)|qty\s*(this\s*load|delivered)|this\s*load|yards?\s*(this\s*load|ordered|delivered)|load\s*qty|quantity)\b/i.test(line) && !/ordered\s*total|cumulative|total\s*ordered/i.test(line)) {
      const n = toNumber(line.replace(/^\D*/, '')); const u = line.match(UNIT);
      if (n != null && (!u || /yd|cy|m3/i.test(u[0]))) set('batchYd3', n, i);
    }
    if (/\b(water\s*(added|at\s*job\s*\w*|on\s*site|site)|job\s*site\s*water|site\s*added\s*water|added\s*water|water\s*trim)\b/i.test(line)) {
      const m = line.match(/(?:added|site|trim|water)\D*?(-?\d+(?:\.\d+)?)/i); set('jobsiteWaterGal', m ? m[1] : null, i);
    } else {
      const mat = materialLine(line, i, cols && i > cols.line ? cols : null);
      if (mat) materials.push(mat);
    }
  });

  const water = materials.filter(m => m.group === 'water');
  if (water.length) set('mixWater', water[0].qty + (water[0].unit ? ' ' + water[0].unit : ''), water[0].line);
  const fib = materials.filter(m => m.group === 'fiber');
  if (fib.length) set('fiber', fib.map(f => `${f.name} ${f.qty}${f.unit ? ' ' + f.unit : ''}`).join('; '), fib[0].line);

  const found = Object.keys(out).length + materials.length;
  return {
    fields: out,
    materials: materials.filter(m => m.group !== 'water' && m.group !== 'fiber').concat(fib.map(f => ({ ...f }))),
    lines,
    found,
    // Words that look like units but no matching number were read are reported as gaps, never as zero.
    missing: TICKET_FIELDS.map(f => f[0]).filter(k => !out[k]),
  };
}

// What changed between what OCR proposed and what the person accepted.
export function corrections(proposed, accepted) {
  const keys = new Set([...Object.keys(proposed || {}), ...Object.keys(accepted || {})]);
  const ch = [];
  for (const k of keys) {
    const a = proposed?.[k] ?? null, b = accepted?.[k] ?? null;
    const sa = a == null ? '' : String(a).trim(), sb = b == null ? '' : String(b).trim();
    if (sa !== sb) ch.push({ field: k, read: sa || null, accepted: sb || null });
  }
  return ch;
}

// Group materials for display and for the ticket record.
export function summarizeMaterials(list) {
  const g = { cementitious: [], aggregate: [], admixture: [], fiber: [] };
  for (const m of list || []) (g[m.group] || (g[m.group] = [])).push(m);
  const line = m => `${m.name} ${m.qty == null ? 'not read' : m.qty}${m.unit ? ' ' + m.unit : ''}`;
  return {
    cementitious: g.cementitious.map(line).join('; '),
    aggregates: g.aggregate.map(line).join('; '),
    admixtures: g.admixture.map(line).join('; '),
    fiber: g.fiber.map(line).join('; '),
  };
}
