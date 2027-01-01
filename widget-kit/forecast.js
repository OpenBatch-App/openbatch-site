/* The hourly forecast for SurfaceWatch and ColdWatch. It comes straight from the National Weather Service (api.weather.gov), only when the
   visitor asks for it. The place is rounded to two decimals, a bit under a mile, before it is sent. It is never saved or put in a link.
   go: the button that shares a location. at, box: the form and box for typed coordinates. say: where messages go. done(periods, place) gets
   the hours still to come and returns what to say. */
window.OBForecast = ({ go, at, box, say: out, byHand, done }) => {
  const say = t => { out.textContent = t; }, hand = byHand[0].toUpperCase() + byHand.slice(1);
  const get = async url => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000); try { const r = await fetch(url, { signal: stop.signal, headers: { Accept: 'application/geo+json' }, referrerPolicy: 'no-referrer' }); if (!r.ok) throw Object.assign(new Error(), { code: r.status }); return await r.json(); } finally { clearTimeout(t); } };
  const load = async (lat, lon) => {
    go.disabled = true; say('Getting the forecast…');
    try {
      const p = (await get(`https://api.weather.gov/points/${+lat.toFixed(2)},${+lon.toFixed(2)}`)).properties, next = new URL(p.forecastHourly);
      if (next.origin !== 'https://api.weather.gov') throw new Error();
      const near = p.relativeLocation?.properties, all = (await get(next.href)).properties.periods, now = Date.now();
      say(done(all.filter(x => Date.parse(x.endTime || x.startTime) > now), near?.city ? `Forecast near ${near.city}, ${near.state}` : 'Forecast for your place') || out.textContent);
    } catch (e) { say(e.code === 404 ? `The National Weather Service covers the United States only. ${hand}.` : `The National Weather Service didn’t answer. Try again, or ${byHand}.`); }
    go.disabled = false;
  };
  go.addEventListener('click', () => {
    if (!navigator.geolocation) { say('This browser can’t share a location. Enter the coordinates instead.'); return; }
    go.disabled = true; say('Waiting for your location…');
    navigator.geolocation.getCurrentPosition(p => load(p.coords.latitude, p.coords.longitude), () => { go.disabled = false; say(`No location was shared. Enter the coordinates instead, or ${byHand}.`); }, { maximumAge: 6e5, timeout: 15000 });
  });
  at.addEventListener('submit', e => { e.preventDefault(); const m = box.value.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/); m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? load(+m[1], +m[2]) : say('Enter latitude, then longitude, such as 47.79, -122.37.'); });
};
