/* "Who's hiring" on OpenMap: the companies in careers.csv whose own jobs page showed open jobs, nearest first.
   Distance is worked out here, from towns.json. What someone types, and where they are, never leaves the browser. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
let api, towns = null, here = null, pin = null;

const loadTowns = () => towns ||= fetch('towns.json' + api.VERSION).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(err => { towns = null; throw err; });
function miles([a, b], [c, d]) {
  const rad = Math.PI / 180, h = Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2;
  return 7918 * Math.asin(Math.sqrt(h));
}
const far = n => n < 5 ? 'Within 5 miles' : `About ${api.count(n < 100 ? Math.round(n) : Math.round(n / 10) * 10)} miles away`;

/* the nearest open job: in the town the page named or, when it named none, at the company's nearest place in that state */
const spots = (c, data) => c.jobs.flatMap(j => {
  const at = data.cities[j.state]?.[j.city];
  return at ? [{ ...j, at }] : c.places.filter(p => p.state === j.state).map(p => ({ ...j, at: [p.lat, p.lon] }));
});

function row(c, near) {
  /* jobs by state, the nearest state first */
  const states = [...new Set([near?.state, ...c.jobs.map(j => j.state)].filter(Boolean))];
  const where = states.map(s => { const jobs = c.jobs.filter(j => j.state === s), named = jobs.some(j => j.city); return api.jobsIn(jobs, s) + (named ? `, ${api.STATES[s].name}` : ''); });
  const mine = c.places.filter(p => p.hiring.length), from = near?.at || null;
  const place = from ? mine.reduce((a, b) => miles(from, [a.lat, a.lon]) <= miles(from, [b.lat, b.lon]) ? a : b) : mine[0];
  return `<li><h3>${api.svg(c.places[0].layer)}${api.esc(c.company)}</h3>
    <p>Open jobs in ${where.map(api.esc).join('; ')}</p>
    <p class="when">${near ? `${far(near.miles)}. ` : ''}Seen ${api.day(c.seen)}.</p>
    <a class="go" href="${api.esc(api.jobsPage(c, near?.state || c.jobs[0].state))}" target="_blank" rel="noopener">See the jobs<span class="vh"> at ${api.esc(c.company)}</span></a><button type="button" class="go second" data-id="${api.esc(place.id)}">On the map<span class="vh">: ${api.esc(place.name)}</span></button></li>`;
}

function draw(data) {
  const open = api.careers.filter(c => c.places.some(p => p.hiring.length));
  const rows = open.map(c => ({ c, near: here && spots(c, data).map(s => ({ ...s, miles: miles(here.at, s.at) })).sort((a, b) => a.miles - b.miles)[0] }));
  rows.sort((a, b) => here ? a.near.miles - b.near.miles : a.c.company.localeCompare(b.c.company));
  $('hiring-list').innerHTML = rows.map(r => row(r.c, r.near)).join('');
  $('near-said').textContent = !open.length ? 'We’re reading the jobs pages again. Each company’s own page is below.'
    : `${open.length} ${open.length === 1 ? 'company' : 'companies'} with open jobs${here ? `, nearest to ${here.name} first` : ''}.`;
  const rest = api.careers.filter(c => c.places.length && !open.includes(c)).sort((a, b) => a.company.localeCompare(b.company));
  $('hiring-more').hidden = !rest.length;
  $('hiring-more-count').textContent = rest.length;
  $('hiring-more-list').innerHTML = rest.map(c => `<li><strong><a href="${api.esc(api.jobsPage(c, c.places[0].state))}" target="_blank" rel="noopener">${api.esc(c.company)}</a></strong></li>`).join('');
}

function go(data, name, at) {
  here = { name, at };
  draw(data);
  api.map?.easeTo({ center: [at[1], at[0]], zoom: 7.5, duration: api.calm.matches ? 0 : 900 });
  api.map || (pin = at);
}

/* "98101", "Tacoma", "Tacoma, WA" or "Portland Oregon". A name in more than one state means the largest town with it. */
function find(data, text) {
  const zip = text.match(/^\s*(\d{5})(-\d{4})?\s*$/)?.[1];
  if (zip) return data.zips[zip] && { name: zip, at: data.zips[zip] };
  const words = api.fold(text), ends = Object.entries(api.STATES).flatMap(([id, s]) => [[id, ' ' + id.toLowerCase()], [id, ' ' + s.name.toLowerCase()]]).find(([, end]) => words.endsWith(end));
  const city = ends ? words.slice(0, -ends[1].length) : words;
  const hits = Object.entries(data.cities).filter(([s]) => !ends || s === ends[0]).flatMap(([s, all]) => Object.entries(all).filter(([n]) => api.fold(n) === city).map(([n, v]) => ({ name: `${n}, ${s}`, at: [v[0], v[1]], people: v[2] })));
  return hits.sort((a, b) => b.people - a.people)[0];
}
const trouble = text => { $('near-said').textContent = text; };
const FAILED = 'The list of towns didn’t load. Reload the page to try again.';

$('near').addEventListener('submit', async e => {
  e.preventDefault();
  const text = $('near-q').value.trim();
  if (!api) return;
  if (!text) { $('near-q').focus(); return trouble('Type your city or ZIP first.'); }
  try {
    const data = await loadTowns(), hit = find(data, text);
    hit ? go(data, hit.name, hit.at) : trouble(`We couldn’t place “${text}”. Try a nearby city in one of the eight states on the map.`);
  } catch { trouble(FAILED); }
});
$('near-q').addEventListener('input', async () => {
  const typed = api?.fold($('near-q').value) || '';
  if (typed.length < 2 || /^\d/.test(typed)) return;
  const data = await loadTowns().catch(() => null);
  if (data) $('near-towns').innerHTML = Object.entries(data.cities).flatMap(([s, all]) => Object.entries(all).filter(([n]) => api.fold(n).startsWith(typed)).map(([n, v]) => [`${n}, ${s}`, v[2]])).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n]) => `<option value="${api.esc(n)}">`).join('');
});
$('near-me').addEventListener('click', () => {
  if (!api) return;
  const no = () => trouble('Your browser didn’t share a location. Type your city or ZIP instead.');
  if (!navigator.geolocation) return no();
  trouble('Finding you…');
  navigator.geolocation.getCurrentPosition(async p => {
    try { const data = await loadTowns(); $('near-q').value = ''; go(data, 'you', [p.coords.latitude, p.coords.longitude]); } catch { trouble(FAILED); }
  }, no, { timeout: 10000, maximumAge: 600000 });
});
$('hiring-list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) api.select(b.dataset.id); });
$('hiring-add').addEventListener('click', () => { $('tab-help').click(); $('me').focus({ preventScroll: true }); });

addEventListener('openmap:ready', () => { api = window.OpenMap; draw(); api.hiringPins(!$('hiring').hidden); });
addEventListener('openmap:tab', e => window.OpenMap?.hiringPins(e.detail === 'hiring'));
addEventListener('openmap:drawn', () => { if (pin) { api.map.jumpTo({ center: [pin[1], pin[0]], zoom: 7.5 }); pin = null; } });
})();
