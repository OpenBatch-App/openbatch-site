/* The community side of OpenMap: finding your own listing, and the form that confirms, corrects or adds one.
   Nothing typed in the search is stored or sent. The form is delivered by OBform (src/js/form.js) to OpenBatch's inbox, and the
   map doesn't change until someone has checked it and put a row in community.csv (see README.md). The message ends with that row. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const form = $('r-form'), out = $('r-out'), f = id => $('r-' + id), v = id => f(id).value.trim();
const FIELDS = ['wrong', 'name', 'type', 'address', 'city', 'state', 'zip', 'website', 'phone', 'date', 'mix', 'results', 'source', 'note', 'how'];
const COLUMNS = ['action', 'id', 'category', 'type', 'name', 'address', 'city', 'state', 'zip', 'lat', 'lon', 'pin', 'website', 'phone', 'about', 'date', 'mix', 'results', 'source', 'checked'];
const LABELS = { name: 'name', type: 'type', address: 'address', city: 'city', state: 'state', zip: 'ZIP', website: 'website', phone: 'phone', date: 'date placed', mix: 'concrete used', results: 'size and results', source: 'source' };
let api, mode = '', place = null, before = {}, spot = null, marker = null, opener = null, email = '';
const drafts = new Map();

/* ---------- tabs ---------- */
const tabs = ['explore', 'hiring', 'help'], current = () => tabs.find(t => !$(t).hidden);
function tab(id, focus) {
  for (const t of tabs) {
    const on = t === id;
    $('tab-' + t).setAttribute('aria-selected', on);
    $('tab-' + t).tabIndex = on ? 0 : -1;
    $(t).hidden = !on;
  }
  if (focus) $('tab-' + id).focus({ preventScroll: true });
  dispatchEvent(new CustomEvent('openmap:tab', { detail: id }));
  /* on a phone the tabs move to the top, so the search and its results fit under them */
  if (id !== 'explore' && innerWidth <= 800) $('panel').scrollTop += document.querySelector('.tabs').getBoundingClientRect().top - $('panel').getBoundingClientRect().top - 10;
}
for (const t of tabs) $('tab-' + t).addEventListener('click', () => tab(t));
document.querySelector('.tabs').addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step) { e.preventDefault(); tab(tabs[(tabs.indexOf(current()) + step + tabs.length) % tabs.length], true); }
});

/* ---------- find your own listing ---------- */
/* Company endings, and words that thousands of names share: they can't tell one listing from another. */
const ENDINGS = new Set('inc llc llp pllc pc co corp corporation company ltd the and of'.split(' '));
const COMMON = new Set('concrete construction contractor contractors contracting materials ready mix redi readymix supply services service architects architecture engineers engineering group sand gravel paving masonry design associates city county state street st ave avenue north south east west nw ne sw se'.split(' '));
let index = [], hits = [], most = 10;
const often = new Map();  /* how many names hold each word */
const cut = s => api.fold(s).split(' ').filter(w => w && !ENDINGS.has(w));

/* true when two words are one slip apart, or two in a long word */
function close(a, b) {
  const max = a.length < 5 ? 0 : a.length < 8 ? 1 : 2;
  if (!max || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length] <= max;
}

/* {items, near}: near is true when nothing holds every word, and these only come close */
function search(q) {
  const words = cut(q), solid = words.join('');
  if (!words.length || solid.length < 2) return null;
  const scored = test => index.map(x => [test(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1].p.name.localeCompare(b[1].p.name)).map(x => x[1].p);
  const exact = scored(x => {
    if (solid.length > 3 && x.solid.startsWith(solid)) return 100 - Math.min(40, x.solid.length - solid.length);
    let n = 1;
    for (const w of words) {
      const hit = t => w.length > 1 ? t.startsWith(w) : t === w;
      if (x.name.some(hit)) n += 6; else if (x.spot.some(hit)) n += x.spot.includes(w) ? 2 : 1; else return 0;
    }
    return n;
  });
  if (exact.length) return { items: exact, near: false };
  /* a guess has to come close to the most telling word, the one the fewest names hold */
  const telling = words.filter(w => w.length > 2 && !COMMON.has(w) && !/^\d+$/.test(w)).sort((a, b) => (often.get(a) || 0) - (often.get(b) || 0));
  if (!telling.length) return { items: [], near: true };
  const like = (x, w) => x.name.some(t => t === w) ? 3 : x.name.some(t => close(w, t)) ? 2 : 0;
  return { near: true, items: scored(x => like(x, telling[0]) && telling.reduce((n, w) => n + like(x, w), 0)).slice(0, 5) };
}

function draw() {
  const q = $('me').value.trim(), found = search(q), n = api.count;
  hits = found ? found.items : [];
  $('me-said').textContent = !found ? '' : !hits.length ? `“${q}” isn’t on the map yet.`
    : found.near ? `Nothing matches “${q}” exactly. Did you mean ${hits.length === 1 ? 'this one' : 'one of these'}?`
    : `${n(hits.length)} ${hits.length === 1 ? 'listing' : 'listings'} found. Open one to confirm or correct it.`;
  $('me-list').innerHTML = hits.slice(0, most).map(p => {
    const where = [p.address, p.city, api.STATES[p.state] ? p.state : ''].filter(Boolean).join(', ');
    return `<li><button type="button" data-id="${api.esc(p.id)}">${api.svg(p.layer)}<strong>${api.esc(p.name)}</strong><span>${api.esc([p.kind, where].filter(Boolean).join(' · '))}${p.listing ? ' · Not confirmed' : ''}</span></button></li>`;
  }).join('');
  $('me-more').hidden = hits.length <= most;
  $('missing-h').textContent = !found ? 'Know something we don’t?' : hits.length ? 'Don’t see yours?' : 'Put it on the map';
}
$('me').addEventListener('input', () => { if (!api) return; most = 10; draw(); });
$('me-list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) api.select(b.dataset.id); });
$('me-more').addEventListener('click', () => { const at = most; most += 20; draw(); $('me-list').children[at]?.firstChild.focus(); });
/* a name that found nothing goes into the form, so nobody types it twice */
const missed = () => { const q = $('me').value.trim(); return q && !hits.length && /[a-z]/i.test(q) ? q.slice(0, 120) : ''; };

/* ---------- the pin ---------- */
const at = () => spot ? `${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}` : '';
function placing(on) {
  api.placing = on ? set : null;
  document.body.classList.toggle('placing', on);
  if (api.map) api.map.getCanvas().style.cursor = on ? 'crosshair' : '';
}
function drawSpot() {
  const map = api.map, on = !!api.placing;
  f('spot').hidden = !map || mode === 'confirm';
  marker?.remove(); marker = null;
  if (!map) return;
  if (spot && !$('report').hidden) {
    marker = new maplibregl.Marker({ color: '#123B32', draggable: true }).setLngLat(spot).addTo(map);
    marker.on('dragend', () => { spot = marker.getLngLat(); say(); });
  }
  const say = () => { $('r-spot-say').textContent = on ? 'Choose the spot on the map. You can drag the pin afterward.' : spot ? `The pin is set at ${at()}. Drag it to adjust.` : place?.pin ? 'Is the pin in the wrong place? Show us where it belongs.' : 'Show us where it is, so the pin lands in the right place (optional).'; };
  say();
  $('r-spot-go').textContent = on ? 'Stop choosing' : spot ? 'Choose another spot' : place?.pin ? 'Move the pin' : 'Mark it on the map';
  $('r-spot-mid').hidden = !on;
  $('r-spot-no').hidden = !spot || on;
}
function set(lngLat) {
  const map = api.map;
  spot = lngLat;
  placing(false);
  drawSpot();
  if (map.getZoom() < 14) map.easeTo({ center: lngLat, zoom: 14, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900 });
  $('r-spot-go').focus({ preventScroll: true });
}
$('r-spot-go').addEventListener('click', () => { placing(!api.placing); drawSpot(); });
$('r-spot-mid').addEventListener('click', () => set(api.map.getCenter()));
$('r-spot-no').addEventListener('click', () => { spot = null; drawSpot(); $('r-spot-go').focus({ preventScroll: true }); });
addEventListener('openmap:drawn', () => { if (!$('report').hidden && !form.hidden) drawSpot(); });

/* ---------- the form ---------- */
const web = s => { if (!s) return ''; try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && !u.username && /^([a-z0-9-]+\.)+[a-z]{2,24}$/i.test(u.hostname) ? u.href : null; } catch { return null; } };
const isProject = () => mode === 'project' || place?.layer === 'projects';
const typeOf = p => p.layer === 'projects' ? '' : `${p.layer}|${p.kind}`;
const removing = () => mode === 'correct' && f('wrong').selectedIndex > 0;
const key = () => mode + ':' + (place ? place.id : '');
const where = p => [p.city, api.STATES[p.state] ? p.state : ''].filter(Boolean).join(', ');

function clearErrors() {
  form.querySelectorAll('.ferr').forEach(e => { e.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach(e => { e.removeAttribute('aria-invalid'); if (e !== f('address')) e.removeAttribute('aria-describedby'); });
}
function fit() {
  const project = isProject();
  form.querySelectorAll('[data-for]').forEach(e => {
    e.hidden = !e.dataset.for.split(' ').includes(mode) || ('project' in e.dataset && !project) || ('notProject' in e.dataset && project);
  });
  f('fields').hidden = mode === 'confirm' || removing();
  f('name-l').textContent = project ? 'Project name' : 'Company or location name';
  f('address-l').textContent = project ? 'Street address or cross streets (optional)' : 'Street address (optional)';
  f('note-l').textContent = !removing() ? 'Anything else? (optional)' : f('wrong').selectedIndex === 2 ? 'Which other listing is it? (optional)' : 'What should we know? (optional)';
}
const keep = () => { if (mode && !form.hidden) { drafts.set(key(), { ...Object.fromEntries(FIELDS.map(x => [x, f(x).value])), spot }); email = v('email'); } };

/* Leaves the form without losing what was typed: it comes back when the same form is opened again. */
function leave() {
  if ($('report').hidden) return;
  keep();
  placing(false);
  $('report').hidden = true;
  marker?.remove(); marker = null;
}

const TITLES = {
  confirm: p => [`Confirm ${p.name}`, `${[p.kind, p.address, where(p)].filter(Boolean).join(' · ')}${p.phone ? ' · ' + p.phone : ''}. If all of that is right, send us a yes.`, 'Send my yes', 'Thanks for the yes. We’ll check it, then mark the listing as confirmed by the community.'],
  correct: p => [`Fix ${p.name}`, 'Change only what’s wrong. We’ll see what was there before.', 'Send the fix', 'Thanks. Your fix is with us. We’ll check it before the map changes.'],
  add: () => ['Add a company or location', 'The name, the city and what they do are enough to start.', 'Send it in', 'Thanks for adding to the map. We’ll check it before it appears.'],
  project: () => ['Tell us about a project', 'The map shows sustainable projects: concrete with less carbon, recycled or by-product materials, or a shape that helps nature. Tell us what you know, and where it’s written up if you can.', 'Send it in', 'Thanks for the project. We’ll look for a source before it goes on the map.']
};

function open(next, p, from) {
  leave();
  mode = next; place = p || null; opener = from || null; spot = null;
  const [title, lead, send, sent] = TITLES[mode](place), draft = drafts.get(key());
  $('r-title').textContent = title;
  $('r-lead').textContent = lead;
  $('r-send').textContent = form.dataset.key ? send : 'Open email draft';
  form.dataset.sent = sent;
  before = place ? { name: place.name, type: typeOf(place), address: place.address || '', city: place.city || '', state: place.state || '', zip: place.zip || '', website: web(place.website) ? place.website : '', phone: place.phone || '', date: place.date || '', mix: place.mix || '', results: place.results || '', source: '' } : {};
  if (before.state && !api.STATES[before.state] && ![...f('state').options].some(o => o.value === before.state)) f('state').add(new Option(before.state, before.state));
  f('wrong').selectedIndex = 0;
  for (const x of FIELDS.slice(1)) f(x).value = draft ? draft[x] : before[x] || '';
  if (draft) { f('wrong').value = draft.wrong; spot = draft.spot; }
  else if (!place) f('name').value = missed();
  f('email').value = email;
  clearErrors();
  out.innerHTML = '';
  form.hidden = false;
  $('r-after').hidden = true;
  $('r-back').textContent = place ? 'Back to the listing' : 'Back';
  $('browse').hidden = $('detail').hidden = true;
  $('report').hidden = false;
  fit();
  drawSpot();
  $('panel').scrollTop = 0;
  $('r-title').focus({ preventScroll: true });
}

function back() {
  const from = opener, had = mode;
  leave();
  const p = api.selected;
  $('detail').hidden = !p;
  $('browse').hidden = !!p;
  try { history.replaceState(null, '', p ? '#' + p.id : location.pathname + location.search); } catch { /* some embeds don't allow it */ }
  if (p) $('detail').querySelector(`[data-report=${had}]`)?.focus();
  else from?.isConnected && from.offsetParent ? from.focus() : $('tab-' + current()).focus();
}
$('r-back').addEventListener('click', back);
f('wrong').addEventListener('change', fit);

/* what the person changed, as {field: [old, new]} */
function changes() {
  const now = x => x === 'website' || x === 'source' ? web(v(x)) || '' : v(x), all = {};
  if (removing() || mode !== 'correct') return all;
  for (const x of Object.keys(LABELS)) {
    if (f(x).closest('[hidden]')) continue;
    if (now(x) !== (x === 'website' && before[x] ? web(before[x]) : before[x])) all[x] = [before[x], now(x)];
  }
  return all;
}

const cell = s => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const kindOf = s => { const [layer, kind] = s.split('|'); return { category: api.LAYERS.find(l => l.id === layer)?.name || '', type: kind || '' }; };
function row() {
  const r = { action: removing() ? 'remove' : { confirm: 'confirm', correct: 'change' }[mode] || 'add', id: place?.id };
  if (r.action === 'change') for (const [x, [, now]] of Object.entries(changes())) Object.assign(r, x === 'type' ? kindOf(now) : { [x]: now || '-' });
  if (r.action === 'add') {
    r.id = 'co-' + api.fold(v('name') + ' ' + v('city')).replace(/ /g, '-').slice(0, 60);
    Object.assign(r, isProject() ? { category: 'Projects', type: 'Project', date: v('date'), mix: v('mix'), results: v('results'), source: web(v('source')) } : { ...kindOf(f('type').value), zip: v('zip'), website: web(v('website')), phone: v('phone') });
    for (const x of ['name', 'address', 'city', 'state']) r[x] = v(x);
  }
  if (spot && r.action !== 'remove' && mode !== 'confirm') Object.assign(r, { lat: spot.lat.toFixed(5), lon: spot.lng.toFixed(5), pin: 'exact' });
  return COLUMNS.map(c => cell(r[c])).join(',');
}

const link = (x, what) => [`r-${x}`, s => web(s) === null ? `Check the ${what}. It should look like example.com.` : ''];
function rules() {
  const need = [], must = (x, m) => need.push(['r-' + x, s => s ? '' : m]);
  if (mode !== 'confirm' && !removing()) {
    must('name', isProject() ? 'Please add the project’s name.' : 'Please add the name.');
    if (mode === 'add') must('type', 'Please choose what they do.');
    if (mode !== 'correct' || before.city) must('city', 'Please add the city.');
    if (mode !== 'correct') must('state', 'Please choose the state.');
    if (isProject()) need.push(link('source', 'link'));
    else need.push(['r-zip', s => !s || /^\d{5}$/.test(s) ? '' : 'A ZIP code has five digits.'], link('website', 'website'), ['r-phone', s => !s || s.replace(/\D/g, '').length > 9 ? '' : 'Please add the full number, with the area code.']);
    if (mode === 'correct') need.push(['r-note', s => s || spot || Object.keys(changes()).length ? '' : 'Nothing has changed yet. Fix a detail above, or tell us here.']);
  }
  must('how', 'Please choose one.');
  need.push(['r-email', OBform.emailErr]);
  return need;
}

const WHAT = { confirm: 'Confirmed', add: 'New listing', project: 'New project' };
function deliver(how) {
  if (!OBform.check(rules(), out)) return;
  const or = s => s || '—', what = WHAT[mode] || (removing() ? 'Remove' : 'Correction'), name = place ? place.name : v('name'), city = place ? where(place) : [v('city'), v('state')].join(', ');
  const lines = ['Contribution: ' + what, 'Listing: ' + name + (city ? `, ${city}` : '')];
  if (place) lines.push('Listing ID: ' + place.id, 'Listing link: https://openbatch.app/map/#' + place.id);
  if (removing()) lines.push('What’s wrong: ' + f('wrong').value);
  for (const [x, [old, now]] of Object.entries(changes())) lines.push(`Change the ${LABELS[x]}: ${(x === 'type' ? kindOf(old).type : old) || '(blank)'} → ${(x === 'type' ? kindOf(now).type : now) || '(blank)'}`);
  if (!place) lines.push(...(mode === 'project' ? [] : ['What they do: ' + kindOf(f('type').value).type]), 'Address: ' + or(v('address')), ...(mode === 'project' ? ['Placed: ' + or(v('date')), 'Concrete used: ' + or(v('mix').replace(/\s+/g, ' ')), 'Size and results: ' + or(v('results').replace(/\s+/g, ' ')), 'Written up at: ' + or(web(v('source')))] : ['ZIP: ' + or(v('zip')), 'Website: ' + or(web(v('website'))), 'Business phone: ' + or(v('phone'))]));
  if (spot && mode !== 'confirm' && !removing()) lines.push('Pin: ' + at());
  lines.push('How they know: ' + v('how'), 'Email: ' + v('email'), '', 'Message:', v('note') || 'No extra note.', '', 'To put this on the map, check it, then add this row to map/community.csv with the date in the last column:', row());
  OBform.general(how, form, `OpenMap / ${what}: ${name}${city ? ` (${city})` : ''}`, lines, out);
}
form.addEventListener('submit', e => { e.preventDefault(); deliver('send'); });
$('r-copy').addEventListener('click', () => deliver('copy'));
/* OBform clears the form only once the service has confirmed it was sent */
form.addEventListener('reset', () => {
  email = v('email');
  drafts.delete(key());
  spot = null;
  placing(false);
  drawSpot();
  form.hidden = true;
  if (mode === 'add' || mode === 'project') { $('me').value = ''; draw(); }
  $('r-title').textContent = 'Thank you';
  $('r-lead').textContent = '';
  $('r-back').textContent = place ? 'Back to the listing' : 'Back';
  $('r-after').hidden = false;
});
$('r-again').addEventListener('click', () => { api.select(null, { focus: false }); $('panel').scrollTop = 0; tab('help'); $('me').focus({ preventScroll: true }); $('me').select(); });
$('r-map').addEventListener('click', () => { api.select(null, { focus: false }); $('panel').scrollTop = 0; tab('explore', true); });

document.addEventListener('click', e => { const b = e.target.closest('[data-report]'); if (b && api) open(b.dataset.report, ['confirm', 'correct'].includes(b.dataset.report) ? api.selected : null, b); });

/* ---------- start: map.js says when the listings are in ---------- */
addEventListener('openmap:ready', () => {
  api = window.OpenMap;
  api.leave = leave;
  /* #hiring, #help, #add and #project open this side of the map from any link */
  api.open = id => {
    if (!['hiring', 'help', 'add', 'project'].includes(id)) return false;
    api.select(null, { focus: false });
    if (id === 'hiring') { $('panel').scrollTop = 0; tab('hiring'); return true; }
    if (id === 'help') { $('panel').scrollTop = 0; tab('help'); $('me').focus({ preventScroll: true }); }
    else open(id, null, null);
    return true;
  };
  index = [...api.places, ...api.references].map(p => {
    const name = cut(p.name);
    return { p, name, solid: name.join(''), spot: cut([p.address, p.city, p.county, p.state, api.STATES[p.state]?.name, p.zip, p.kind].join(' ')) };
  });
  for (const x of index) for (const w of new Set(x.name)) often.set(w, (often.get(w) || 0) + 1);
  $('unknown').textContent = api.count(api.places.filter(p => p.listing).length);
  const kinds = api.LAYERS.filter(l => l.id !== 'projects').map(l => [l, [...new Set([...api.places, ...api.references].filter(p => p.layer === l.id).map(p => p.kind))].sort()]);
  f('type').insertAdjacentHTML('beforeend', kinds.map(([l, k]) => `<optgroup label="${l.name}">${k.map(x => `<option value="${l.id}|${api.esc(x)}">${api.esc(x)}</option>`).join('')}</optgroup>`).join('') + '<option value="|Not sure">Not sure, or something else</option>');
  f('state').insertAdjacentHTML('beforeend', Object.entries(api.STATES).map(([id, s]) => `<option value="${id}">${s.name}</option>`).join('') + '<option value="Elsewhere">Somewhere else</option>');
  form.querySelector(form.dataset.key ? '[data-no-service]' : '[data-service]').remove();
  draw();
});
})();
