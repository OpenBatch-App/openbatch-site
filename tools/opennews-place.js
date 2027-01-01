/* The small map beside each OpenNews headline: the country around the story, drawn once during the build, so readers load no map code.
   d3-geo 3.1.1 and topojson-client 3.1.0 draw it (both ISC), on shapes from us-atlas 3.0.1 and world-atlas 2.0.2 (both ISC, public-domain Census and Natural Earth data). */
const W = 360, H = 300, KM = 950; /* the map is about 950 km wide, enough to show which part of which state */
let ready;
const load = async () => {
  const geo = await import('d3-geo'), topo = await import('topojson-client');
  const us = require('us-atlas/states-10m.json'), world = require('world-atlas/countries-50m.json');
  const US = '840', part = (t, o) => ({ shapes: topo.feature(t, o).features }), inner = (t, o) => topo.mesh(t, o, (a, b) => a !== b);
  const abroad = { type: 'GeometryCollection', geometries: world.objects.countries.geometries.filter(g => g.id !== US) };
  return { geo, sets: [part(world, abroad), part(us, us.objects.states)], lineSets: [inner(world, world.objects.countries), inner(us, us.objects.states)] };
};
/* drops points closer together than a reader can see, which keeps each map to a few kilobytes */
const thin = d => d.replace(/[^MZ]*(?:M[^MZ]+)Z?/g, ring => {
  const shut = ring.endsWith('Z'), pts = ring.replace(/[MZ]/g, '').split('L').map(p => p.split(',').map(Number)), out = [pts[0]];
  for (const p of pts.slice(1, -1)) { const q = out.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .9) out.push(p) }
  if (pts.length > 1) out.push(pts.at(-1));
  if (shut && out.length < 3) return '';
  return 'M' + out.map(p => p.join(',')).join('L') + (shut ? 'Z' : '');
});
async function placeMap({ lat, lon }) {
  const { geo, sets, lineSets } = await (ready ||= load());
  const proj = geo.geoAzimuthalEqualArea().rotate([-lon, -lat]).translate([W / 2, H / 2]).scale(W / (KM / 6371)).clipAngle(20).clipExtent([[-4, -4], [W + 4, H + 4]]).precision(.3);
  const path = geo.geoPath(proj).digits(1), esc = s => s.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`);
  const near = sets.map(s => s.shapes.filter(f => path(f))), land = near.flat().map(f => thin(path(f))).join(''), lines = lineSets.map(l => thin(path(l) || '')).join('');
  /* names of the states and countries in view, biggest first, kept off the pin and off each other */
  const put = [[W / 2 - 26, H / 2 - 26, W / 2 + 26, H / 2 + 26]], names = [];
  for (const { f } of near.flat().map(f => ({ f, area: path.area(f) })).sort((a, b) => b.area - a.area)) {
    const [cx, cy] = path.centroid(f), name = f.properties.name, w = name.length * 7.4 + 8, [[left], [right]] = path.bounds(f);
    if (path.area(f) < 2600 || right - left < w) continue;
    /* the middle of the state, or the nearest clear spot inside it */
    for (const [dx, dy] of [[0, 0], [0, -34], [0, 34], [-46, 0], [46, 0], [46, -46], [-46, 46], [46, 46], [-46, -46], [0, -70], [70, 0]]) {
      const x = cx + dx, y = cy + dy, box = [x - w / 2, y - 11, x + w / 2, y + 8];
      if (box[0] < 6 || box[2] > W - 6 || box[1] < 6 || box[3] > H - 6 || put.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      if (![box[0] + 4, x, box[2] - 4].every(q => geo.geoContains(f, proj.invert([q, y])))) continue;
      put.push(box); names.push(`<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}">${esc(name)}</text>`); break;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><path class="l" d="${land}"/><path class="b" d="${lines}"/>${names.join('')}<circle class="r" cx="${W / 2}" cy="${H / 2}" r="15"/><circle class="p" cx="${W / 2}" cy="${H / 2}" r="7"/></svg>`;
}
module.exports = { placeMap };
