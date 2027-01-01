/* Draws the street maps for tools/opennews-maps.py: node tools/opennews-map-draw.cjs <folder of shapes> <folder for pictures>
   Uses the site's own copy of MapLibre GL JS (BSD-3-Clause, map/vendor/) in a browser. Set CHROME to its path if Chrome isn't installed. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright-core'), sharp = require('sharp');
const [shapes, out] = process.argv.slice(2), W = 420, H = 350, KINDS = ['land_cover', 'land_use', 'water', 'segment', 'division_boundary', 'division'];
function style(d) {
  const sources = Object.fromEntries(KINDS.map(k => [k, { type: 'geojson', data: d[k], tolerance: .2 }])), layers = [], wide = d.wide;
  const has = (key, ...v) => ['in', ['coalesce', ['get', key], ''], ['literal', v]], area = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]], ramp = ['==', ['get', 'link'], true];
  const fill = (id, source, filter, color, opacity = 1) => layers.push({ id, type: 'fill', source, filter: ['all', area, filter], paint: { 'fill-color': color, 'fill-opacity': opacity, 'fill-antialias': false } });
  const line = (id, source, filter, color, width, paint = {}) => layers.push({ id, type: 'line', source, filter, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width, ...paint } });
  const road = (id, c, color, width) => line(id, 'segment', ['all', has('c', ...c), ['!', ramp]], color, width);
  layers.push({ id: 'land', type: 'background', paint: { 'background-color': '#F3F1E9' } });
  fill('crops', 'land_cover', has('s', 'crop'), '#EEF0DC'); fill('grass', 'land_cover', has('s', 'grass', 'shrub'), '#DCEBCB', .8); fill('trees', 'land_cover', has('s', 'forest', 'mangrove'), '#BFDFB4'); fill('wetland', 'land_cover', has('s', 'wetland'), '#CFE6D6');
  fill('bare', 'land_cover', has('s', 'barren'), '#EFE6D0'); fill('snow', 'land_cover', has('s', 'snow'), '#fff'); fill('built', 'land_cover', has('s', 'urban'), '#E6E6E4'); fill('homes', 'land_use', has('c', 'residential'), '#E9E8E5');
  fill('industry', 'land_use', has('c', 'industrial', 'railway', 'commercial', 'retail'), '#E3DFE6'); fill('parks', 'land_use', has('c', 'park', 'nature_reserve', 'golf_course', 'recreation_ground', 'protected_landscape_seascape', 'forest', 'national_park'), '#B8E0A9', .85);
  fill('water', 'water', ['!', has('c', 'swimming_pool', 'wastewater', 'basin')], '#8FC7EA'); line('rivers', 'water', ['all', ['!', area], has('c', 'river', 'canal')], '#8FC7EA', 1.6);
  line('borders', 'division_boundary', wide ? ['all', has('c', 'land'), has('s', 'region', 'country')] : has('c', 'land'), '#8E8AA0', 1.4, { 'line-dasharray': [4, 2.5] });
  road('tertiary-edge', ['tertiary'], '#D5D5D2', 2.4); road('tertiary', ['tertiary'], '#fff', 1.5); road('secondary-edge', ['secondary'], '#CFCFCB', 3.2); road('secondary', ['secondary'], '#fff', 2.2); road('primary-edge', ['primary'], '#D9B65A', 3.6); road('primary', ['primary'], '#FFE58A', 2.4);
  if (!wide) line('ramps', 'segment', ['all', has('c', 'motorway', 'trunk'), ramp], '#F2A93B', 1.2);
  const big = ['match', ['get', 'c'], 'motorway', wide ? 3.4 : 5.6, wide ? 2.4 : 4.6], inner = ['match', ['get', 'c'], 'motorway', wide ? 2.2 : 4, wide ? 1.4 : 3];
  road('highway-edge', ['motorway', 'trunk'], '#C9781B', big); road('highway', ['motorway', 'trunk'], '#F9A93A', inner);
  const words = ['coalesce', ['get', 'en'], ['get', 'n']], bold = ['Noto Sans Bold'], halo = { 'text-color': '#333B38', 'text-halo-color': '#fff', 'text-halo-width': 1.6 };
  layers.push({ id: 'water-names', type: 'symbol', source: 'water', filter: ['all', area, ['has', 'n'], ['==', ['get', 'big'], 1]], layout: { 'text-field': words, 'text-font': ['Noto Sans Italic'], 'text-size': 12, 'text-max-width': 7, 'text-padding': 12 }, paint: { 'text-color': '#2F7096', 'text-halo-color': '#D6ECF8', 'text-halo-width': 1.2 } });
  const interstate = ['==', ['slice', ['coalesce', ['get', 'net'], ''], 0, 4], 'US:I'];
  layers.push({ id: 'signs', type: 'symbol', source: 'segment', filter: ['all', has('c', 'motorway', 'trunk', 'primary'), ['has', 'ref'], ['!', ramp], ['<=', ['length', ['get', 'ref']], 5], ...(wide ? [interstate] : [])], layout: { 'symbol-placement': 'line', 'symbol-spacing': 260, 'icon-rotation-alignment': 'viewport', 'text-rotation-alignment': 'viewport', 'text-field': ['get', 'ref'], 'text-font': bold, 'text-size': 10.5, 'icon-image': ['case', interstate, 'blue', 'white'], 'icon-text-fit': 'both', 'icon-text-fit-padding': [2, 4, 2, 4], 'symbol-sort-key': ['match', ['get', 'c'], 'motorway', 1, 'trunk', 2, 4], 'text-padding': 16, 'icon-padding': 16 }, paint: { 'text-color': ['case', interstate, '#fff', '#2A2F2D'] } });
  layers.push({ id: 'towns', type: 'symbol', source: 'division', filter: ['all', ['!=', words, d.name], has('s', 'locality'), has('c', 'city', 'town', 'village', 'megacity')], layout: { 'text-field': words, 'text-font': bold, 'text-size': ['interpolate', ['linear'], ['get', 'pop'], 2000, 11.5, 50000, 13.5, 500000, 17], 'text-max-width': 8, 'text-padding': 7, 'symbol-sort-key': ['-', 0, ['get', 'pop']], 'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'], 'text-radial-offset': .6 }, paint: halo });
  /* the story's own town is always named, and nothing else is written under its pin, which the page draws on top */
  sources.here = { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: d.at } } };
  layers.push({ id: 'here', type: 'symbol', source: 'here', layout: { 'icon-image': 'pin-space', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-padding': 3, 'text-field': d.name, 'text-font': bold, 'text-size': 19, 'text-anchor': 'top', 'text-offset': [0, .35], 'text-allow-overlap': true, 'text-padding': 6 }, paint: { ...halo, 'text-halo-width': 2 } });
  return { version: 8, sources, layers };
}
(async () => {
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 }); let bad = 0; fs.mkdirSync(out, { recursive: true });
  page.on('console', m => m.type() === 'error' && (bad++, console.error(m.text().slice(0, 300)))); page.on('pageerror', e => (bad++, console.error(e.message)));
  for (const f of fs.readdirSync(shapes).filter(f => f.endsWith('.json'))) {
    const d = JSON.parse(fs.readFileSync(path.join(shapes, f)));
    await page.setContent(`<style>body{margin:0}#m{width:${W}px;height:${H}px}</style><div id="m"></div>`); await page.addScriptTag({ path: path.join(__dirname, '../map/vendor/maplibre-gl.js') });
    await page.evaluate(async ([style, center, zoom]) => {
      const map = new maplibregl.Map({ container: 'm', style, center, zoom, interactive: false, attributionControl: false, fadeDuration: 0, canvasContextAttributes: { preserveDrawingBuffer: true } });
      const sign = (color, edge) => { const g = Object.assign(document.createElement('canvas'), { width: 40, height: 36 }).getContext('2d'); g.beginPath(); g.roundRect(2, 2, 36, 32, 9); g.fillStyle = color; g.fill(); g.lineWidth = 2.5; g.strokeStyle = edge; g.stroke(); return g.getImageData(0, 0, 40, 36) };
      const made = { 'pin-space': [{ width: 30, height: 40, data: new Uint8Array(4800) }], blue: [sign('#2F5FA8', '#fff')], white: [sign('#fff', '#6B736F')] }, fit = { pixelRatio: 2, stretchX: [[14, 26]], stretchY: [[14, 22]], content: [8, 6, 32, 30] };
      map.on('styleimagemissing', e => { if (!map.hasImage(e.id)) map.addImage(e.id, made[e.id][0], e.id === 'pin-space' ? {} : fit) });
      await new Promise(done => map.once('idle', done));
    }, [style(d), d.at, d.wide ? 5.6 : 9.9]);
    await sharp(await page.screenshot()).webp({ quality: 78, effort: 6 }).toFile(path.join(out, f.replace('.json', '.webp'))); console.log(f.replace('.json', '')); await page.evaluate(() => document.body.replaceChildren());
  }
  await browser.close(); process.exit(bad ? 1 : 0);
})();
