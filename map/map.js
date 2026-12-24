/* OpenBatch Washington map. Locations come from locations.csv; the base map is basemap.pmtiles. */
(() => {
'use strict';

const LAYERS = [
  { id: 'projects', name: 'Projects', heading: 'Reported lower-carbon concrete projects' },
  { id: 'cement', name: 'Cement and slag', heading: 'Cement and slag cement' },
  { id: 'readymix', name: 'Ready-mix', heading: 'Ready-mix plants' },
  { id: 'onsite', name: 'On-site batching', heading: 'On-site batching' },
  { id: 'labs', name: 'Labs', heading: 'Testing labs' }
];
const HOME = [[-123.05, 46.95], [-121.75, 48.95]];
const HOME_PHONE = [[-122.75, 47.1], [-121.9, 47.95]];
const LIMITS = [[-124.9, 45.6], [-116.9, 49.05]];

/* Marker shapes differ as well as colours, so layers can be told apart without colour. */
const SHAPES = {
  projects: '<circle cx="12" cy="12" r="9" fill="#BDEB73" stroke="#123B32" stroke-width="3.5"/><circle cx="12" cy="12" r="3" fill="#123B32"/>',
  cement: '<rect x="4" y="4" width="16" height="16" fill="#182523" stroke="#fff" stroke-width="2"/>',
  readymix: '<circle cx="12" cy="12" r="7.5" fill="#3D7563" stroke="#fff" stroke-width="2"/>',
  onsite: '<path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" fill="#123B32" stroke="#fff" stroke-width="2"/>',
  labs: '<path d="M12 3.5 21.5 20h-19Z" fill="#fff" stroke="#182523" stroke-width="2.5" stroke-linejoin="round"/>'
};
const svg = id => `<svg xmlns="http://www.w3.org/2000/svg" class="key" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${SHAPES[id]}</svg>`;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const isWeb = u => /^https?:\/\//.test(u);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let places = [], shown = [], selected = null, map = null, mapReady = false;
const on = new Set(LAYERS.map(l => l.id));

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

/* ---------- panel ---------- */

function drawLayers() {
  $('layers').insertAdjacentHTML('beforeend', LAYERS.map(l => `<label><input type="checkbox" id="layer-${l.id}" value="${l.id}" checked>${svg(l.id)}<span>${l.name}</span><b>${places.filter(p => p.layer === l.id).length}</b></label>`).join(''));
  $('layers').addEventListener('change', e => {
    e.target.checked ? on.add(e.target.value) : on.delete(e.target.value);
    refresh();
  });
}

function refresh() {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean);
  shown = places.filter(p => on.has(p.layer) && words.every(w => p.text.includes(w)));
  $('list').innerHTML = LAYERS.map(l => {
    const items = shown.filter(p => p.layer === l.id);
    return items.length ? `<h2>${l.heading}</h2><ul>${items.map(p =>
      `<li><button type="button" data-id="${esc(p.id)}">${svg(l.id)}<strong>${esc(p.name)}</strong><span>${esc(p.city)}${p.date ? ' · ' + esc(p.date) : ''}</span></button></li>`).join('')}</ul>` : '';
  }).join('') || '<p class="empty">Nothing matches. Try another word, or turn a layer back on.</p>';
  if (mapReady) map.getSource('places').setData(geojson());
}

function drawDetail(p) {
  const row = (label, html) => html ? `<dt>${label}</dt><dd>${html}</dd>` : '';
  const link = (name, url) => isWeb(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name);
  const sources = [[p.source_name, p.source_url], [p.source2_name, p.source2_url]].filter(s => s[0]).map(s => link(...s)).join('<br>');
  const query = p.address && p.pin === 'exact' ? `${p.address}, ${p.city}, WA` : `${p.lat},${p.lon}`;
  const where = [p.address, p.city, `${p.county} County`].filter(Boolean).join(', ');
  $('detail').innerHTML = `
    <button type="button" class="close" id="close">Back to the list</button>
    <p class="kind">${svg(p.layer)}${esc(p.type)}</p>
    <h2 tabindex="-1" id="detail-name">${esc(p.name)}</h2>
    <p class="where">${esc(where)}${p.pin === 'approximate' ? '. Pin is approximate.' : ''}</p>
    <a class="go" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}" target="_blank" rel="noopener">Open in Google Maps</a>
    <dl>
      ${row('When', esc(p.date))}
      ${row('Mix', esc(p.mix))}
      ${row('Size and results', esc(p.results))}
      ${row('Notes', esc(p.note))}
      ${row('Evidence', esc(p.evidence))}
      ${row(p.source2_name ? 'Sources' : 'Source', sources)}
    </dl>`;
  $('close').addEventListener('click', () => select(null));
}

let listScroll = 0;
function select(id, { move = true, focus = true } = {}) {
  const p = places.find(x => x.id === id) || null;
  const before = selected;
  if (!before) listScroll = $('panel').scrollTop;
  selected = p;
  $('browse').hidden = !!p;
  $('detail').hidden = !p;
  if (p) {
    drawDetail(p);
    $('panel').scrollTop = 0;
    if (focus) $('detail-name').focus({ preventScroll: true });
  } else {
    $('panel').scrollTop = listScroll;
    if (focus && before) $('list').querySelector(`[data-id="${CSS.escape(before.id)}"]`)?.focus({ preventScroll: true });
  }
  if (location.hash.slice(1) !== (p ? p.id : '')) {
    try { history.replaceState(null, '', p ? '#' + p.id : location.pathname + location.search); } catch { /* some embeds don't allow it */ }
  }
  if (mapReady) {
    map.setFilter('place-selected', ['==', ['get', 'id'], p ? p.id : '']);
    map.setFilter('place-selected-icon', ['==', ['get', 'id'], p ? p.id : '']);
    if (p && move) map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 12.5), duration: calm.matches ? 0 : 900 });
  }
}

/* ---------- map ---------- */

const geojson = () => ({
  type: 'FeatureCollection',
  features: shown.map(p => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
    properties: { id: p.id, name: p.name, layer: p.layer, rank: p.layer === 'projects' ? 2 : p.layer === 'readymix' ? 0 : 1 }
  }))
});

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
        'text-variable-anchor-offset': ['center', [0, 0], 'right', [-1.3, .9], 'right', [-1.6, 1.1], 'right', [-1.6, 0], 'right', [-2.2, .6]], 'text-overlap': 'always'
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
  const url = new URL('basemap.pmtiles', document.baseURI).href;
  const protocol = new pmtiles.Protocol();
  protocol.add(new pmtiles.PMTiles(new TileFile(url)));
  maplibregl.addProtocol('pmtiles', protocol.tile);

  map = new maplibregl.Map({
    container: 'map', style: baseStyle(url), bounds: innerWidth > 800 ? HOME : HOME_PHONE, fitBoundsOptions: { padding: innerWidth > 800 ? 24 : 4 }, maxBounds: LIMITS,
    minZoom: 5.5, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false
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
  map.addSource('places', { type: 'geojson', data: geojson() });
  const size = grow => ['interpolate', ['linear'], ['zoom'],
    6.5, ['match', ['get', 'layer'], 'projects', .72 * grow, .45 * grow], 8, ['match', ['get', 'layer'], 'projects', 1 * grow, .58 * grow], 11, ['match', ['get', 'layer'], 'projects', 1.35 * grow, .95 * grow]];
  const icon = { 'icon-image': ['concat', 'pin-', ['get', 'layer']], 'icon-allow-overlap': true };
  map.addLayer({ id: 'places', type: 'symbol', source: 'places',
    layout: { ...icon, 'icon-size': size(1), 'symbol-sort-key': ['get', 'rank'] } });
  map.addLayer({ id: 'place-names', type: 'symbol', source: 'places', minzoom: 10.5,
    layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans'], 'text-size': 13, 'text-max-width': 11, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 1.2, 'text-justify': 'auto', 'symbol-sort-key': ['-', 0, ['get', 'rank']] },
    paint: { 'text-color': '#123B32', 'text-halo-color': '#F7F7F2', 'text-halo-width': 2 } });
  map.addLayer({ id: 'place-selected', type: 'circle', source: 'places', filter: ['==', ['get', 'id'], ''],
    paint: { 'circle-radius': 22, 'circle-color': 'rgba(189,235,115,.45)', 'circle-stroke-color': '#123B32', 'circle-stroke-width': 2 } });
  map.addLayer({ id: 'place-selected-icon', type: 'symbol', source: 'places', filter: ['==', ['get', 'id'], ''], layout: { ...icon, 'icon-size': size(1.1) } });
  mapReady = true;
  if (selected) select(selected.id, { focus: false });

  const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'tip', offset: 16 });
  const near = e => {
    const pad = matchMedia('(pointer: coarse)').matches ? 14 : 5;
    const hits = map.queryRenderedFeatures([[e.point.x - pad, e.point.y - pad], [e.point.x + pad, e.point.y + pad]], { layers: ['places'] });
    const away = f => { const q = map.project(f.geometry.coordinates); return Math.hypot(q.x - e.point.x, q.y - e.point.y); };
    return hits.sort((a, b) => away(a) - away(b))[0];
  };
  map.on('mousemove', e => {
    const f = near(e);
    map.getCanvas().style.cursor = f ? 'pointer' : '';
    f ? tip.setLngLat(f.geometry.coordinates).setText(f.properties.name).addTo(map) : tip.remove();
  });
  map.on('mouseout', () => tip.remove());
  map.on('click', e => { const f = near(e); if (f) { tip.remove(); select(f.properties.id, { focus: false, move: false }); } });
}

/* ---------- start ---------- */

$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b.dataset.id); });
$('q').addEventListener('input', refresh);
addEventListener('hashchange', () => select(location.hash.slice(1), { focus: false }));
addEventListener('keydown', e => { if (e.key === 'Escape' && selected) select(null); });
addEventListener('claude:export', e => e.detail.setRows('#list', places.map(p => ({
  Name: p.name, Type: p.type, Address: p.address, City: p.city, Mix: p.mix, Results: p.results, Notes: p.note, Source: p.source_url }))));

fetch('locations.csv').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(text => {
  places = parseCSV(text).map(p => ({ ...p, lat: +p.lat, lon: +p.lon,
    text: [p.name, p.type, p.address, p.city, p.county, p.mix, p.note].join(' ').toLowerCase() }));
  drawLayers();
  refresh();
  if (location.hash.length > 1) select(location.hash.slice(1), { focus: false });
  return startMap().catch(err => {
    console.error(err);
    $('map').innerHTML = '<p class="nomap">The map can’t be drawn in this browser. The list still has every location, with a link to each one in Google Maps.</p>';
  });
}, err => {
  console.error(err);
  $('list').innerHTML = '<p class="empty">The locations didn’t load. Reload the page to try again.</p>';
});
})();
