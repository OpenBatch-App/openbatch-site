/* The street map beside each OpenNews headline. tools/opennews-maps.py draws one picture per place and saves it in opennews/maps/;
   the pin is drawn here, on top, at the middle of the picture. Readers load one picture, no map code and nothing from another site. */
const fs = require('fs'), path = require('path');
const mapFile = ({ lat, lon }) => `opennews/maps/${lat}_${lon}.webp`;
const hasMap = place => fs.existsSync(path.join(__dirname, '..', mapFile(place)));
const PIN = '<svg class="pin" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 1C7 1 1.5 7 1.5 14.4 1.5 24 15 39 15 39s13.5-15 13.5-24.6C28.5 7 23 1 15 1Z"/><circle cx="15" cy="14.5" r="5"/></svg>';
/* a private draft may not have its map yet; a published story must (src/_data/opennews.js stops the build) */
const placeMap = place => hasMap(place) ? `<div class="pic"><img src="/${mapFile(place)}" width="840" height="700" alt="Map showing ${place.name.replace(/[&"<]/g, c => `&#${c.charCodeAt(0)};`)}">${place.wide ? "" : PIN}</div>` : '';
module.exports = { placeMap, hasMap };
