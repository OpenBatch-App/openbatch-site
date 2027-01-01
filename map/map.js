/* OpenMap, the OpenBatch map of the concrete industry.
   locations.csv: entries checked by hand. directory.csv: listings from open business data and from OpenBatch's mapping sheet.
   reference.csv: organizations listed without a pin.
   community.csv: what people have confirmed, corrected or added, once OpenBatch has reviewed it. community.js holds the forms.
   careers.csv: each company's own jobs page, and where it showed open jobs on the day we read it. hiring.js runs "Who's hiring".
   aerial/: a picture of each project's site from above, made by tools/map-aerials.py, with its date and width in aerial.json.
   The base map is basemap.pmtiles. The Aerial switch lays public domain photos from two U.S. government services over it. */
(() => {
'use strict';

/* The build adds ?v= to this script's address. The data files carry the same one, so page, script and data always match. */
const VERSION = new URL(document.currentScript.src).search;

/* Projects, then the nine categories, with the names used in directory.csv. */
const LAYERS = [
  { id: 'projects', name: 'Sustainable projects' },
  { id: 'materials', name: 'Materials' },
  { id: 'producers', name: 'Producers' },
  { id: 'distributors', name: 'Distributors and equipment' },
  { id: 'builders', name: 'Builders' },
  { id: 'designers', name: 'Designers' },
  { id: 'testing', name: 'Testing' },
  { id: 'sustainability', name: 'Sustainability' },
  { id: 'owners', name: 'Owners and agencies' },
  { id: 'knowledge', name: 'Knowledge and labor' }
];
const LAYER_OF = { Projects: 'projects', ...Object.fromEntries(LAYERS.map(l => [l.name, l.id])) };  /* community.csv says "Projects" */
const CHECKED_LAYERS = { cement: 'materials', readymix: 'producers', onsite: 'producers', labs: 'testing' };  /* the groups in locations.csv */
const REGIONS = ['Northern CA', 'Central CA', 'Southern CA'];
const STATES = {
  WA: { name: 'Washington', box: [[-124.8, 45.5], [-116.9, 49.05]] },
  OR: { name: 'Oregon', box: [[-124.6, 41.95], [-116.4, 46.3]] },
  ID: { name: 'Idaho', box: [[-117.3, 41.95], [-111, 49.05]] },
  MT: { name: 'Montana', box: [[-116.1, 44.3], [-104, 49.05]] },
  UT: { name: 'Utah', box: [[-114.1, 36.95], [-109, 42.05]] },
  NV: { name: 'Nevada', box: [[-120.05, 35], [-114, 42.05]] },
  CA: { name: 'California', box: [[-124.45, 32.5], [-114.1, 42.05]] },
  AK: { name: 'Alaska', box: [[-152.5, 60], [-146.5, 65.3]] }  /* where the listings are, not the whole state */
};
/* The hand-checked entries use shorter type names than the directory does. */
const TYPES = {
  'Ready-mix plant': 'Ready-mix concrete', 'Volumetric mixer': 'On-site and volumetric mixing', 'Cement plant': 'Cement plant or terminal',
  'Cement terminal': 'Cement plant or terminal', 'Slag cement plant': 'Cement plant or terminal',
  'Testing lab': 'Materials testing and inspection', 'Testing office': 'Materials testing and inspection'
};
const PAGE = 30;
const HOME = [[-124.8, 32.5], [-109, 49.05]];
const LIMITS = [[-172, 28], [-100, 72]];

/* Marker shapes differ as well as colours, so layers can be told apart without colour. */
const SHAPES = {
  projects: '<circle cx="12" cy="12" r="9" fill="#BDEB73" stroke="#123B32" stroke-width="3.5"/><circle cx="12" cy="12" r="3" fill="#123B32"/>',
  materials: '<path d="M7.5 4h9L21 12l-4.5 8h-9L3 12Z" fill="#52635D" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  producers: '<circle cx="12" cy="12" r="8" fill="#3D7563" stroke="#fff" stroke-width="2"/>',
  distributors: '<path d="M12 20.5 21.5 4h-19Z" fill="#52635D" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  builders: '<circle cx="12" cy="12" r="7" fill="#fff" stroke="#123B32" stroke-width="3"/>',
  designers: '<path d="M12 3 21 12 12 21 3 12Z" fill="#fff" stroke="#123B32" stroke-width="2.5" stroke-linejoin="round"/>',
  testing: '<path d="M12 3.5 21.5 20h-19Z" fill="#fff" stroke="#182523" stroke-width="2.5" stroke-linejoin="round"/>',
  sustainability: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" fill="#BDEB73" stroke="#123B32" stroke-width="2.5" stroke-linejoin="round"/>',
  owners: '<path d="M12 2.5 21.5 10v11h-19V10Z" fill="#182523" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
  knowledge: '<path d="M8.5 3h7v5.5H21v7h-5.5V21h-7v-5.5H3v-7h5.5Z" fill="#fff" stroke="#123B32" stroke-width="2.5" stroke-linejoin="round"/>'
};
const svg = id => `<svg xmlns="http://www.w3.org/2000/svg" class="key" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${SHAPES[id]}</svg>`;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* "Cadman, Inc." and "cadman inc" are the same words; so are "Ready-Mix" and "ready mix". */
const fold = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const isWeb = u => /^https?:\/\//.test(u);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let places = [], references = [], news = {}, sites = {}, careers = [], hiringOnly = false, aerial = false, shown = [], waiting = 0, selected = null, map = null, mapReady = false;
const on = new Set(LAYERS.map(l => l.id));
const open = new Set();
const list = cell => (cell || '').split(';').map(s => s.trim()).filter(Boolean);
const count = n => n.toLocaleString('en-US');

function parseCSV(text) {
  const rows = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell);
  const head = rows.shift().map(h => h.replace(/^\uFEFF/, '').trim());
  return rows.filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}

/* ---------- the site from above ---------- */

const MADE = /^(Placed|Completed|Built|Opened)\b\D*(\d{4})/;
const month = ym => new Date(ym + '-15T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
/* Google Earth looks down on the spot from about as high as our picture does. An exact address also gets its pin. */
function earth(p) {
  const at = `${p.lat},${p.lon}`, site = sites[p.id];
  return 'https://earth.google.com/web/' + (p.pin === 'exact' || !site ? `search/${at}/` : '') + (site ? `@${at},${site.ground}a,${Math.round(site.wide * 1.6)}d,35y,0h,0t,0r` : '');
}
function fromAbove(p) {
  const site = sites[p.id];
  if (!site) return '';
  const made = p.date?.match(MADE), before = made && site.taken.slice(0, 4) < made[2];
  return `<figure class="above">
      <button type="button" id="above"><img src="aerial/${esc(p.id)}.webp${VERSION}" width="720" height="480" alt="The ${p.pin === 'exact' ? 'site' : 'area'} from above">${p.pin === 'exact' ? '<i></i>' : ''}<span>Explore from above</span></button>
      <figcaption>${p.pin === 'exact' ? 'The site' : 'The general area'} in ${month(site.taken)}${before ? ', before this project' : ''}. Photo: USDA.</figcaption>
    </figure>`;
}

/* ---------- careers ---------- */

/* Open jobs count for 30 days after we read the page. After that the button stays and the claim goes, until someone reads it again. */
const FRESH = 30;
const fresh = seen => { const age = (Date.now() - Date.parse(seen + 'T12:00:00')) / 864e5; return age < FRESH; };
const jobsPage = (c, state) => c.careers.replace('{state}', state);
const and = items => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
/* "Seattle WA" is a town with a job; "UT" alone means the page named no town */
const spot = job => ({ city: job.slice(0, -3), state: job.slice(-2) });
function employ(rows) {
  careers = rows.map(c => ({ ...c, starts: list(c.listings), jobs: fresh(c.seen) ? list(c.jobs).map(spot) : [], places: [] }));
  for (const p of places) {
    const c = p.layer !== 'projects' && !p.listing && careers.find(c => c.starts.some(s => p.name.startsWith(s)));
    if (!c) continue;
    c.places.push(p);
    p.work = c;
    p.hiring = c.jobs.filter(j => j.state === p.state);
  }
}
const jobsIn = (jobs, state) => { const towns = jobs.filter(j => j.city).map(j => j.city); return towns.length ? and(towns) : STATES[state].name; };

/* ---------- panel ---------- */

function drawLayers() {
  $('layers').insertAdjacentHTML('beforeend', LAYERS.map(l => `<label><input type="checkbox" id="layer-${l.id}" value="${l.id}"${on.has(l.id) ? ' checked' : ''}>${svg(l.id)}<span>${l.name}</span><b></b></label>`).join(''));
  $('layers').addEventListener('change', e => {
    e.target.checked ? on.add(e.target.value) : on.delete(e.target.value);
    refresh();
  });
  $('kind').insertAdjacentHTML('beforeend', LAYERS.map(l => {
    const kinds = [...new Set(places.filter(p => p.layer === l.id).map(p => p.kind))].sort();
    return kinds.length > 1 ? `<optgroup label="${l.name}">${kinds.map(k => `<option value="${l.id}|${esc(k)}">${esc(k)}</option>`).join('')}</optgroup>` : '';
  }).join('') + `<optgroup label="Tags">${[...new Set(places.flatMap(p => p.tags))].sort().map(t => `<option value="tag|${esc(t)}">${esc(t)}</option>`).join('')}</optgroup>`);
  $('kind').addEventListener('change', e => {
    const [id, value] = e.target.value.split('|');
    const hidden = id === 'tag' ? places.filter(p => p.tags.includes(value) && !p.layers.some(l => on.has(l))).map(p => p.layer) : id ? [id] : [];
    turn(hidden, true);
    refresh();
  });
  $('region').insertAdjacentHTML('beforeend', REGIONS.map(r => `<option value="${r}">${r.replace('CA', 'California')}</option>`).join(''));
  $('region').addEventListener('change', refresh);
  $('unconfirmed').addEventListener('change', () => { stack(); refresh(); });
  $('state').insertAdjacentHTML('beforeend', Object.entries(STATES).map(([id, s]) => `<option value="${id}">${s.name}</option>`).join(''));
  $('state').addEventListener('change', e => {
    $('region').hidden = e.target.value !== 'CA';
    $('region').value = '';
    refresh();
    if (mapReady) map.fitBounds(STATES[e.target.value]?.box || HOME, { padding: 12, duration: calm.matches ? 0 : 700 });
  });
  $('all').addEventListener('click', () => { turn(LAYERS.map(l => l.id), on.size < LAYERS.length); refresh(); });
}

function turn(ids, state) {
  for (const id of ids) {
    state ? on.add(id) : on.delete(id);
    $('layer-' + id).checked = state;
  }
}

/* The map opens on the checked places. Listings from open business data wait behind the switch. */
const listed = p => !p.listing || $('unconfirmed').checked;

function refresh() {
  const words = fold($('q').value).split(' ').filter(Boolean);
  const state = $('state').value;
  const [kindLayer, kind] = $('kind').value.split('|');
  const region = $('region').value;
  const here = p => (!state || p.state === state) && (!region || p.region === region) && words.every(w => p.text.includes(w));
  const every = places.filter(p => here(p) && (!kind || (kindLayer === 'tag' ? p.tags.includes(kind) : p.layer === kindLayer && p.kind === kind)));
  const found = every.filter(listed);
  $('unconfirmed-count').textContent = count(every.filter(p => p.listing).length);
  waiting = words.length ? every.length - found.length : 0;
  shown = hiringOnly ? places.filter(p => p.hiring?.length) : found.filter(p => p.layers.some(l => on.has(l)));
  const total = Object.fromEntries(LAYERS.map(l => [l.id, 0]));
  for (const p of found) for (const l of p.layers) total[l]++;
  const narrowed = words.length || kind;
  for (const l of LAYERS) {
    const label = $('layer-' + l.id).parentElement;
    label.querySelector('b').textContent = count(total[l.id]);
    label.hidden = !!narrowed && !total[l.id];
  }
  $('all').textContent = on.size < LAYERS.length ? 'Show all groups' : 'Hide all groups';
  const off = found.length - shown.length;
  $('total').textContent = `${count(shown.length)} ${shown.length === 1 ? 'location' : 'locations'} shown` + (off ? `, ${count(off)} more in groups that are off` : '');
  drawList();
  drawReferences(references.filter(here));
  if (mapReady) map.getSource('places').setData(geojson());
}

/* A place is listed once, under its main category, or under another of its categories when the main one is off. */
const under = p => p.layers.find(l => on.has(l));

function drawList() {
  $('waiting').hidden = !waiting;
  $('waiting').innerHTML = waiting ? `${count(waiting)} unconfirmed ${waiting === 1 ? 'listing matches' : 'listings match'} too. <button type="button" class="more">Show ${waiting === 1 ? 'it' : 'them'}</button>` : '';
  $('list').innerHTML = LAYERS.map(l => {
    const items = shown.filter(p => under(p) === l.id), first = open.has(l.id) ? items : items.slice(0, PAGE);
    return items.length ? `<h2>${l.name}</h2><ul>${first.map(p =>
      `<li><button type="button" data-id="${esc(p.id)}">${svg(p.layer)}<strong>${esc(p.name)}</strong><span>${esc(p.kind)} · ${esc(p.city)}, ${p.state}${p.listing ? ' · Not confirmed' : ''}</span></button></li>`).join('')}</ul>${
      first.length < items.length ? `<button type="button" class="more" data-more="${l.id}">Show all ${count(items.length)}</button>` : ''}` : '';
  }).join('') || `<p class="empty">${waiting ? 'No checked listing matches' : 'Nothing matches here'}. Try another word or show all groups. <a href="#add">Add what’s missing</a>.</p>`;
}

/* Associations, universities, dispatch lines and mailing addresses. They have no coordinates and never become pins. */
function drawReferences(items) {
  $('reference').hidden = !items.length;
  $('reference-count').textContent = count(items.length);
  $('reference-list').innerHTML = LAYERS.map(l => {
    const rows = items.filter(p => p.layer === l.id);
    return rows.length ? `<h3>${l.name}</h3><ul>${rows.map(p => `<li>
      <strong>${isWeb(p.website) ? `<a href="${esc(p.website)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name)}</strong>
      <span>${esc([p.type, [p.address, p.city, STATES[p.state]?.name].filter(Boolean).join(', ')].filter(Boolean).join(' · '))}</span>
      ${p.about ? `<span>${esc(p.about)}</span>` : ''}${p.phone ? `<span>${esc(p.phone)}</span>` : ''}${p.confirmed ? '' : '<span>Details not confirmed.</span>'}
      <button type="button" class="more" data-id="${esc(p.id)}">Confirm or correct<span class="vh"> ${esc(p.name)}</span></button></li>`).join('')}</ul>` : '';
  }).join('');
}

function drawDetail(p) {
  const row = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const link = (name, url) => isWeb(url) || url === 'NOTICES.txt' ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name);
  const sources = [[p.source_name, p.source_url], [p.source2_name, p.source2_url]].filter(s => s[0]).map(s => link(...s)).join('<br>');
  const pinned = !!p.pin, state = STATES[p.state]?.name || '';
  const first = isWeb(p.website);
  const query = p.address && p.pin === 'exact' ? `${p.address}, ${p.city}, ${p.state}` : `${p.lat},${p.lon}`;
  const where = [p.address, p.city, p.county && p.state !== 'AK' ? `${p.county} County` : '', [state, p.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  $('detail').innerHTML = `
    <button type="button" class="close" id="close">Back to the ${$('tab-help').getAttribute('aria-selected') === 'true' ? 'search' : 'list'}</button>
    <p class="kind">${svg(p.layer)}${p.layer === 'projects' ? 'Sustainable project · ' : ''}${esc(p.kind)}</p>
    <h2 tabindex="-1" id="detail-name">${esc(p.name)}</h2>
    <p class="where">${esc(where)}${p.pin === 'approximate' ? '. The pin shows the general area.' : ''}</p>
    ${fromAbove(p)}
    ${isWeb(p.website) ? `<a class="go" href="${esc(p.website)}" target="_blank" rel="noopener">Visit website</a>` : ''}
    ${p.work ? `<a class="go${first ? ' second' : ''}" href="${esc(jobsPage(p.work, p.state))}" target="_blank" rel="noopener">Careers<span class="vh"> at ${esc(p.work.company)}</span></a>` : ''}
    ${pinned ? `<a class="go${first || p.work ? ' second' : ''}" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}" target="_blank" rel="noopener">Open in Google Maps</a>` : ''}
    ${pinned && p.layer === 'projects' ? `<a class="go second" href="${esc(earth(p))}" target="_blank" rel="noopener">Open in Google Earth</a>` : ''}
    <button type="button" class="go second" data-share aria-haspopup="dialog" data-url="https://openbatch.app/map/#${esc(p.id)}" data-title="${esc(p.name)} on OpenMap" data-text="${esc(where)}">Share this listing</button>
    ${p.hiring?.length ? `<p class="jobs"><b>Open jobs in ${esc(jobsIn(p.hiring, p.state))}</b>Seen on ${esc(p.work.company)}’s jobs page on ${day(p.work.seen)}.</p>` : ''}
    <section class="ask" aria-labelledby="ask-h">
      <h3 id="ask-h">${p.listing || (!pinned && !p.confirmed) ? 'Is this listing right?' : 'Did we get this right?'}</h3>
      <p>If you ${p.layer === 'projects' ? 'worked on this project' : 'work here or know this place'}, tell us. You don’t need an account.</p>
      <button type="button" class="go" data-report="confirm">It’s right</button><button type="button" class="go second" data-report="correct">Fix something</button>
    </section>
    ${p.neighbors?.length ? `<div class="beside"><h3>Also at this address</h3>${p.neighbors.map(n => `<button type="button" data-id="${esc(n.id)}">${svg(n.layer)}${esc(n.name)}</button>`).join('')}</div>` : ''}
    <dl>
      ${row('Categories', p.layers.length > 1 ? p.layers.map(id => LAYERS.find(l => l.id === id).name).join(', ') : '')}
      ${row('What they do here', esc(p.about))}
      ${row('Low-carbon work', esc(p.lowcarbon))}
      ${row('Phone', esc(p.phone))}
      ${row('Tags', esc(p.tags.join(', ')))}
      ${row('When', esc(p.date))}
      ${row('Mix', esc(p.mix))}
      ${row('Size and results', esc(p.results))}
      ${row('Notes', esc(p.note))}
      ${row('On OpenNews', (news[p.id] || []).map(n => `<a href="${esc(n.url)}">${esc(n.title)}</a>`).join('<br>'))}
      ${row('Evidence', esc(p.evidence))}
      ${row(p.source2_name ? 'Sources' : 'Source', sources)}
      ${row('Checked', p.community ? `${p.community} by the community. Reviewed by OpenBatch on ${day(p.checked)}.` : !pinned ? (p.confirmed ? '' : 'Details not confirmed yet.') : p.listing ? `Taken from open business data on ${day(p.checked)}. Not confirmed by hand yet.` : day(p.checked))}
    </dl>`;
  $('close').addEventListener('click', () => select(null));
  $('above')?.addEventListener('click', () => { if (mapReady) { setAerial(true); mark(p, true); } });
  $('detail').querySelectorAll('.beside button').forEach(b => b.addEventListener('click', () => select(b.dataset.id)));
}

const day = d => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? esc(d) : t.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); };

let listScroll = 0;
function select(id, { move = true, focus = true } = {}) {
  const p = places.find(x => x.id === id) || references.find(x => x.id === id) || null;
  const before = selected;
  if (!before) listScroll = $('panel').scrollTop;
  selected = p;
  api.leave?.();
  $('browse').hidden = !!p;
  $('detail').hidden = !p;
  if (p) {
    drawDetail(p);
    $('panel').scrollTop = 0;
    if (focus) $('detail-name').focus({ preventScroll: true });
  } else {
    $('panel').scrollTop = listScroll;
    if (focus && before) [...$('browse').querySelectorAll(`[data-id="${CSS.escape(before.id)}"]`)].find(b => b.offsetParent)?.focus({ preventScroll: true });
  }
  if (location.hash.slice(1) !== (p ? p.id : '')) {
    try { history.replaceState(null, '', p ? '#' + p.id : location.pathname + location.search); } catch { /* some embeds don't allow it */ }
  }
  if (mapReady) mark(p, move);
}

/* Rings the open place. The reference list has no pins. */
function mark(p, move) {
  const pin = p?.pin ? p : null;
  map.getSource('picked').setData(feature(pin ? [pin] : []));
  if (pin && move) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), !aerial ? 12.5 : p.pin === 'exact' ? 16.5 : p.layer === 'projects' ? 15 : 12.5), duration: calm.matches ? 0 : 900 });
}

/* ---------- map ---------- */

/* Pins at the same spot stand in a ring around it, so none covers another. `slot` is the place's turn on one of the rings. */
const RINGS = [13, 24, 40], TURNS = 24;
const ringSpot = slot => { const r = RINGS[Math.floor(slot / TURNS)], a = slot % TURNS / TURNS * 2 * Math.PI; return [Math.round(-r * Math.cos(a)), Math.round(r * Math.sin(a))]; };
function stack() {
  const spots = new Map();
  for (const p of places) p.slot = -1;
  for (const p of places.filter(listed)) {
    const at = p.lat.toFixed(4) + p.lon.toFixed(4);
    spots.has(at) ? spots.get(at).push(p) : spots.set(at, [p]);
  }
  for (const group of spots.values()) {
    const ring = group.length < 5 ? 0 : group.length < 10 ? 1 : 2;
    group.forEach((p, i) => {
      if (group.length > 1) p.slot = ring * TURNS + Math.round(i * TURNS / group.length) % TURNS;
      p.neighbors = p.address && p.pin === 'exact' ? group.filter(q => q !== p && q.address && q.pin === 'exact') : [];
    });
  }
}

const feature = items => ({
  type: 'FeatureCollection',
  features: items.map(p => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
    properties: { id: p.id, name: p.name, layer: p.layer, slot: p.slot, rank: p.layer === 'projects' ? 3 : p.listing ? 1 : 2 }
  }))
});
const geojson = () => feature(shown);

/* Reads byte ranges of the tile file. If a host ignores ranges, keeps the whole file instead. */
class TileFile {
  constructor(url) { this.url = url; this.whole = null; }
  getKey() { return this.url; }
  async getBytes(offset, length, signal) {
    if (!this.whole) {
      const r = await fetch(this.url, { signal, headers: { Range: `bytes=${offset}-${offset + length - 1}` } });
      if (r.status === 206) return { data: await r.arrayBuffer() };
      if (!r.ok) throw new Error(`Base map: HTTP ${r.status}`);
      this.whole = await r.arrayBuffer();
    }
    return { data: this.whole.slice(offset, offset + length) };
  }
}

function baseStyle(url) {
  const byZoom = (...stops) => ['interpolate', ['exponential', 1.5], ['zoom'], ...stops];
  const cls = (...c) => ['in', ['get', 'c'], ['literal', c]];
  const line = (id, filter, color, width, extra = {}) => ({
    id, type: 'line', source: 'base', 'source-layer': 'road', filter,
    layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width }, ...extra
  });
  const text = (id, layer, filter, layout, paint, extra = {}) => ({
    id, type: 'symbol', source: 'base', 'source-layer': layer, ...(filter ? { filter } : {}),
    layout: { 'text-font': ['Noto Sans'], 'text-field': ['get', 'name'], ...layout },
    paint: { 'text-halo-color': '#F7F7F2', 'text-halo-width': 1.4, ...paint }, ...extra
  });
  return {
    version: 8,
    sources: { base: { type: 'vector', url: `pmtiles://${url}`, attribution: '<a href="https://overturemaps.org/">Overture Maps</a>, © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': '#EFEEE7' } },
      { id: 'park', type: 'fill', source: 'base', 'source-layer': 'park', paint: { 'fill-color': '#DFE8D6' } },
      { id: 'industrial', type: 'fill', source: 'base', 'source-layer': 'industrial', paint: { 'fill-color': '#E2E0D6' } },
      { id: 'water', type: 'fill', source: 'base', 'source-layer': 'water', paint: { 'fill-color': '#BFD2CB' } },
      { id: 'waterway', type: 'line', source: 'base', 'source-layer': 'waterway', paint: { 'line-color': '#BFD2CB', 'line-width': byZoom(8, .6, 14, 2.5) } },
      { id: 'ferry', type: 'line', source: 'base', 'source-layer': 'ferry', paint: { 'line-color': '#7E9A90', 'line-width': 1, 'line-dasharray': [4, 3] } },
      { id: 'county', type: 'line', source: 'base', 'source-layer': 'boundary', filter: ['==', ['get', 'kind'], 'county'], paint: { 'line-color': '#A9B3AE', 'line-width': .8, 'line-dasharray': [3, 2] } },
      { id: 'state', type: 'line', source: 'base', 'source-layer': 'boundary', filter: ['!=', ['get', 'kind'], 'county'], paint: { 'line-color': '#52635D', 'line-width': 1.4 } },
      { id: 'rail', type: 'line', source: 'base', 'source-layer': 'rail', paint: { 'line-color': '#C4C6BD', 'line-width': byZoom(10, .5, 16, 2) } },
      line('street', cls('residential', 'unclassified', 'living_street'), '#FFFFFF', byZoom(12, .6, 14, 2, 18, 14)),
      line('minor-edge', cls('tertiary', 'secondary'), '#D8D7CC', byZoom(9, .8, 14, 5.4, 18, 22)),
      line('minor', cls('tertiary', 'secondary'), '#FFFFFF', byZoom(9, .5, 14, 4, 18, 20)),
      line('main-edge', cls('primary', 'trunk'), '#C9CBC0', byZoom(6, .8, 10, 2.4, 14, 7.5, 18, 26)),
      line('main', cls('primary', 'trunk'), '#FFFFFF', byZoom(6, .4, 10, 1.6, 14, 6, 18, 24)),
      line('motorway-edge', cls('motorway'), '#FFFFFF', byZoom(5, 1.4, 10, 4, 14, 9, 18, 28)),
      line('motorway', cls('motorway'), '#8FA39A', byZoom(5, .8, 10, 2.4, 14, 6.5, 18, 24)),
      text('street-name', 'road', ['!=', ['get', 'link'], 1], { 'symbol-placement': 'line', 'text-size': ['interpolate', ['linear'], ['zoom'], 12, 11, 17, 14], 'symbol-spacing': 320 }, { 'text-color': '#52635D' }, { minzoom: 12 }),
      text('route', 'road', ['all', ['has', 'ref'], cls('motorway', 'trunk', 'primary')], { 'symbol-placement': 'line', 'text-field': ['get', 'ref'], 'text-size': 11, 'text-rotation-alignment': 'viewport', 'icon-rotation-alignment': 'viewport', 'icon-image': 'shield', 'icon-text-fit': 'both', 'icon-text-fit-padding': [1, 5, 1, 5], 'symbol-spacing': 420 }, { 'text-color': '#182523', 'text-halo-width': 0 }, { minzoom: 8 }),
      text('water-name', 'water_name', null, { 'text-size': 12, 'text-max-width': 7 }, { 'text-color': '#47685D', 'text-halo-color': '#BFD2CB' }),
      text('city-name', 'place', ['>', ['get', 'pop'], 190000], {
        'text-size': ['interpolate', ['linear'], ['zoom'], 6, 14, 12, 22], 'text-justify': 'auto', 'text-padding': 2,
        'text-variable-anchor-offset': ['center', [0, 0], 'right', [-1.3, .9], 'right', [-1.6, 1.1], 'right', [-1.6, 0], 'right', [-2.2, .6]], 'symbol-sort-key': ['-', 0, ['get', 'pop']]
      }, { 'text-color': '#182523' }, { maxzoom: 13 }),
      text('place-name', 'place', ['<=', ['get', 'pop'], 190000], {
        'text-size': ['interpolate', ['linear'], ['zoom'], 6, 11, 12, ['case', ['>', ['get', 'pop'], 30000], 17, 13]],
        'symbol-sort-key': ['-', 0, ['get', 'pop']], 'text-max-width': 8, 'text-padding': 4,
        'text-variable-anchor': ['center', 'left', 'right', 'bottom', 'top'], 'text-radial-offset': .6, 'text-justify': 'auto'
      }, { 'text-color': '#182523' }, { maxzoom: 15 })
    ]
  };
}

const image = (markup, scale) => new Promise((done, fail) => {
  const im = new Image(24 * scale, 24 * scale);
  im.onload = () => done(im);
  im.onerror = fail;
  im.src = 'data:image/svg+xml,' + encodeURIComponent(markup.replace('width="24" height="24"', `width="${24 * scale}" height="${24 * scale}"`));
});

async function startMap() {
  if (document.fonts) await Promise.race([document.fonts.load('400 16px "Noto Sans"'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const url = new URL('basemap.pmtiles' + VERSION, document.baseURI).href;
  const protocol = new pmtiles.Protocol();
  protocol.add(new pmtiles.PMTiles(new TileFile(url)));
  maplibregl.addProtocol('pmtiles', protocol.tile);

  map = new maplibregl.Map({
    container: 'map', style: baseStyle(url), bounds: HOME, fitBoundsOptions: { padding: innerWidth > 800 ? 24 : 4 }, maxBounds: LIMITS,
    minZoom: 3, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false
  });
  const styled = new Promise(r => map.once('style.load', r));
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new maplibregl.AttributionControl({ compact: false }));
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'imperial' }), 'bottom-left');

  const shield = document.createElement('canvas');
  shield.width = shield.height = 24;
  const g = shield.getContext('2d');
  g.fillStyle = '#fff'; g.strokeStyle = '#8FA39A'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(1, 1, 22, 22, 6); g.fill(); g.stroke();
  map.addImage('shield', g.getImageData(0, 0, 24, 24), { pixelRatio: 2, stretchX: [[8, 16]], stretchY: [[8, 16]], content: [3, 3, 21, 21] });

  const icons = await Promise.all(LAYERS.map(l => image(svg(l.id), 3)));
  await styled;
  icons.forEach((im, i) => map.addImage('pin-' + LAYERS[i].id, im, { pixelRatio: 3 }));
  map.addSource('places', { type: 'geojson', data: geojson(), cluster: true, clusterRadius: 38, clusterMaxZoom: 10 });
  const single = ['!', ['has', 'point_count']];
  const size = grow => ['interpolate', ['linear'], ['zoom'],
    6.5, ['match', ['get', 'layer'], 'projects', .8 * grow, .62 * grow], 8, ['match', ['get', 'layer'], 'projects', 1 * grow, .72 * grow], 11, ['match', ['get', 'layer'], 'projects', 1.35 * grow, .95 * grow]];
  const icon = { 'icon-image': ['concat', 'pin-', ['get', 'layer']], 'icon-allow-overlap': true,
    'icon-offset': ['match', ['get', 'slot'], ...Array.from({ length: RINGS.length * TURNS }, (_, i) => [i, ['literal', ringSpot(i)]]).flat(), ['literal', [0, 0]]] };
  map.addLayer({ id: 'places', type: 'symbol', source: 'places', filter: single,
    layout: { ...icon, 'icon-size': size(1), 'symbol-sort-key': ['get', 'rank'] } });
  map.addLayer({ id: 'place-names', type: 'symbol', source: 'places', minzoom: 11.5, filter: single,
    layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans'], 'text-size': 13, 'text-max-width': 11, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': ['case', ['<', ['get', 'slot'], 0], 1.2, 2.2], 'text-justify': 'auto', 'symbol-sort-key': ['-', 0, ['get', 'rank']] },
    paint: { 'text-color': '#123B32', 'text-halo-color': '#F7F7F2', 'text-halo-width': 2 } });
  map.addLayer({ id: 'cluster', type: 'circle', source: 'places', filter: ['has', 'point_count'],
    paint: { 'circle-color': '#123B32', 'circle-stroke-color': '#F7F7F2', 'circle-stroke-width': 2, 'circle-radius': ['interpolate', ['linear'], ['get', 'point_count'], 2, 12, 50, 17, 500, 25] } });
  map.addLayer({ id: 'cluster-count', type: 'symbol', source: 'places', filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#fff' } });
  /* The selected place has its own source, so it shows even when it is inside a cluster or its group is off. */
  map.addSource('picked', { type: 'geojson', data: feature([]) });
  map.addLayer({ id: 'place-selected', type: 'circle', source: 'picked',
    paint: { 'circle-radius': 22, 'circle-color': 'rgba(189,235,115,.45)', 'circle-stroke-color': '#123B32', 'circle-stroke-width': 2 } });
  map.addLayer({ id: 'place-selected-icon', type: 'symbol', source: 'picked', layout: { ...icon, 'icon-size': size(1.1) } });
  map.addControl(new ViewSwitch(), 'top-left');
  /* If the photo service is down, say so; the drawn map is still underneath. */
  let arrived = false;
  map.on('sourcedata', e => { if (PHOTOS.includes(e.sourceId) && !arrived && e.tile?.hasData()) { arrived = true; $('no-photos').hidden = true; } });
  map.on('error', e => { if (PHOTOS.includes(e.sourceId)) { if (e.sourceId === 'aerial-far' && aerial && !arrived) $('no-photos').hidden = false; } else console.error(e.error); });
  mapReady = true;
  dispatchEvent(new Event('openmap:drawn'));
  if (selected) mark(selected, true);

  const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'tip', offset: 16 });
  const near = e => {
    const pad = matchMedia('(pointer: coarse)').matches ? 14 : 5;
    const hits = map.queryRenderedFeatures([[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]], { layers: ['places', 'cluster'] });
    const away = f => { const q = map.project(f.geometry.coordinates), [x, y] = f.properties.slot >= 0 ? ringSpot(f.properties.slot) : [0, 0]; return Math.hypot(q.x + x - e.point.x, q.y + y - e.point.y); };
    return hits.sort((a, b) => away(a) - away(b))[0];
  };
  map.on('mousemove', e => {
    const f = !api.placing && near(e);
    map.getCanvas().style.cursor = api.placing ? 'crosshair' : f ? 'pointer' : '';
    f ? tip.setLngLat(f.geometry.coordinates).setText(f.properties.name || `${count(f.properties.point_count)} locations. Click to zoom in.`).addTo(map) : tip.remove();
  });
  map.on('mouseout', () => tip.remove());
  map.on('click', async e => {
    if (api.placing) return api.placing(e.lngLat);
    const f = near(e);
    if (!f) return;
    tip.remove();
    if (!f.properties.cluster) return select(f.properties.id, { focus: false, move: false });
    const zoom = await map.getSource('places').getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom: Math.max(zoom, map.getZoom() + 1.5), duration: calm.matches ? 0 : 600 });
  });
}

/* The aerial photos go under the names and the pins. `far` is a finished set of tiles that stops at zoom 16;
   `near` is drawn on request from sharper and newer originals. That service turns away automated browsers, so test with a stand-in. They are fetched only once someone turns them on. */
const USGS = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}';
const NAIP = 'https://imagery.geoplatform.gov/iipp/rest/services/NAIP/NAIP_plus/ImageServer/exportImage?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=512,512&format=jpg&bandIds=0,1,2&f=image';
const PHOTOS = ['aerial-far', 'aerial-near', 'aerial-state'];
const plain = {};
function setAerial(to) {
  aerial = to;
  if (to && !map.getSource('aerial-far')) {
    const under = 'street-name';
    map.addSource('aerial-far', { type: 'raster', tiles: [USGS], tileSize: 256, maxzoom: 16, attribution: 'Aerial photos: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map">USGS</a>, USDA' });
    map.addSource('aerial-near', { type: 'raster', tiles: [NAIP], tileSize: 512, minzoom: 13, maxzoom: 18 });
    map.addLayer({ id: 'aerial-far', type: 'raster', source: 'aerial-far' }, under);
    map.addLayer({ id: 'aerial-near', type: 'raster', source: 'aerial-near', minzoom: 13 }, under);
    map.addLayer({ id: 'aerial-state', type: 'line', source: 'base', 'source-layer': 'boundary', filter: ['!=', ['get', 'kind'], 'county'], paint: { 'line-color': '#F7F7F2', 'line-width': 1.4 } }, under);
  }
  if (map.getLayer('aerial-far')) for (const id of PHOTOS) map.setLayoutProperty(id, 'visibility', to ? 'visible' : 'none');
  /* names in white, so they stand out from the photos */
  for (const id of ['street-name', 'water-name', 'city-name', 'place-name']) {
    plain[id] ??= ['text-color', 'text-halo-color'].map(k => map.getPaintProperty(id, k));
    map.setPaintProperty(id, 'text-color', to ? '#fff' : plain[id][0]);
    map.setPaintProperty(id, 'text-halo-color', to ? '#182523' : plain[id][1]);
  }
  for (const b of document.querySelectorAll('.view button')) b.setAttribute('aria-pressed', (b.value === 'aerial') === to);
  $('no-photos').hidden = true;
}
class ViewSwitch {
  onAdd() {
    const box = this.box = document.createElement('div');
    box.className = 'maplibregl-ctrl view';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Map view');
    box.innerHTML = '<button type="button" value="map" aria-pressed="true">Map</button><button type="button" value="aerial" aria-pressed="false">Aerial</button><p id="no-photos" role="status" hidden>The photos aren’t loading right now.</p>';
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setAerial(b.value === 'aerial'); });
    return box;
  }
  onRemove() { this.box.remove(); }
}

/* ---------- start ---------- */

$('list').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b?.dataset.more) {
    const rows = b.previousElementSibling, at = rows.children.length;
    open.add(b.dataset.more);
    drawList();
    $('list').querySelector(`[data-id="${CSS.escape(shown.filter(p => under(p) === b.dataset.more)[at].id)}"]`).focus();
  } else if (b) select(b.dataset.id);
});
$('waiting').addEventListener('click', e => {
  if (!e.target.closest('button')) return;
  $('unconfirmed').checked = true;
  stack();
  refresh();
  $('list').querySelector('[data-id]')?.focus();
});
$('reference-list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); });
$('q').addEventListener('input', refresh);
/* An address can open a listing, or one of the forms in community.js: #help, #add or #project. */
const route = () => { const at = location.hash.slice(1); if (!api.open?.(at)) select(at, { focus: false }); };
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key === 'Escape' && selected && $('report').hidden) select(null); });
addEventListener('claude:export', e => e.detail.setRows('#list', places.map(p => ({
  Name: p.name, Type: p.kind, Address: p.address, City: p.city, State: p.state, Website: p.website, Mix: p.mix, Results: p.results, Notes: p.note, Source: p.source_url }))));

const read = file => fetch(file + VERSION).then(r => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r.text(); }).then(parseCSV);

const words = (p, ...more) => fold([p.name, p.address, p.city, p.county, p.state, STATES[p.state]?.name, p.zip, p.about, p.region, ...p.tags, ...more].join(' ')) + ' ' + fold(p.name).replace(/ /g, '');
/* `layers` holds the main category first, then the others that also apply. */
const sorted = p => { const main = LAYER_OF[p.category]; return { layer: main, layers: [...new Set([main, ...list(p.also).map(c => LAYER_OF[c])])], tags: list(p.tags) }; };

/* Lays the reviewed contributions over the other files. A filled cell replaces what was there, and "-" empties it. */
const DONE = { add: 'Added', change: 'Corrected', confirm: 'Confirmed' };
function contribute(rows, items) {
  for (const { action, ...r } of rows) {
    const at = items.findIndex(p => p.id === r.id);
    if (action === 'remove') { if (at >= 0) items.splice(at, 1); continue; }
    if (action === 'add' ? at >= 0 : at < 0) continue;
    const p = action === 'add' ? { ...r, also: '', tags: [], county: '', region: '' } : items[at];
    if (action === 'change') for (const [k, v] of Object.entries(r)) if (v && k !== 'id' && k !== 'category') p[k] = v === '-' ? '' : v;
    if (r.category) { const was = p.layer; p.layer = LAYER_OF[r.category]; p.layers = [...new Set([p.layer, ...(p.layers || []).filter(l => l !== was)])]; }
    if (r.type) p.kind = r.type;
    if (r.source) { p.source_name = isWeb(r.source) ? new URL(r.source).hostname : r.source; p.source_url = isWeb(r.source) ? r.source : ''; }
    Object.assign(p, { community: DONE[action], checked: r.checked, listing: false, confirmed: 'yes' });
    if (action === 'add') items.push(p);
  }
  return items;
}

/* What community.js may use. */
const api = window.OpenMap = { LAYERS, STATES, svg, esc, fold, count, select, refresh, day, jobsIn, jobsPage, VERSION, get careers() { return careers; },
  /* "Who's hiring" shows only the companies with open jobs; the other tabs show everything again */
  hiringPins(to) { if (to === hiringOnly) return; hiringOnly = to; refresh(); }, calm, get map() { return mapReady ? map : null; }, get selected() { return selected; }, get places() { return places; }, get references() { return references; }, placing: null };

/* news.json is written by the build: the OpenNews briefs about each place. The map works without it, and without the pictures. */
const extra = file => fetch(file + VERSION).then(r => r.ok ? r.json() : {}).catch(() => ({}));
Promise.all([read('locations.csv'), read('directory.csv'), read('reference.csv'), read('community.csv'), extra('news.json'), extra('aerial/aerial.json'), read('careers.csv').catch(() => [])]).then(([checked, sheet, unpinned, sent, told, pictures, work]) => {
  news = told;
  sites = pictures;
  const known = new Set(unpinned.map(p => p.id));
  places = contribute(sent.filter(r => !known.has(r.id)), [
    ...checked.map(p => { const layer = CHECKED_LAYERS[p.layer] || p.layer; return { ...p, layer, layers: [layer], tags: [], kind: TYPES[p.type] || p.type, state: p.state || 'WA', website: '' }; }),
    ...sheet.map(p => ({ ...p, ...sorted(p), kind: p.type, listing: p.source.startsWith('Overture'), source_name: isWeb(p.source) ? new URL(p.source).hostname : p.source,
      source_url: p.source.startsWith('Overture') ? 'NOTICES.txt' : p.source }))
  ]).map(p => ({ ...p, lat: +p.lat, lon: +p.lon, text: words(p, p.kind, p.mix, p.note, p.lowcarbon) }));
  references = contribute(sent.filter(r => known.has(r.id)), unpinned.map(p => ({ ...p, ...sorted(p), kind: p.type }))).map(p => ({ ...p, text: words(p, p.kind) }));
  employ(work);
  stack();
  drawLayers();
  refresh();
  dispatchEvent(new Event('openmap:ready'));
  if (location.hash.length > 1) route();
  return startMap().catch(err => {
    console.error(err);
    $('map').innerHTML = '<p class="nomap">The map can’t be drawn in this browser. The list still has every location, with a link to each one in Google Maps.</p>';
  });
}, err => {
  console.error(err);
  $('list').innerHTML = '<p class="empty">The locations didn’t load. Reload the page to try again.</p>';
});
})();
