/* OpenBatch SurfaceWatch (/surface-watch/): how fast a fresh surface can dry, now and hour by hour. Sums: widget-kit/math.js.
   The forecast comes straight from the National Weather Service (api.weather.gov), only when the visitor asks for it. The place is rounded
   to two decimals, a bit under a mile, before it is sent. It is never saved or put in a link. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  const SI = { .2: 1, .15: .75, .1: .5, .05: .25 }, pick = $('sw-lim'); /* ACI 305R-20 gives each limit in both units */
  let periods = null, where = '', tool = null;
  const hour = h => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  const forecast = (v, lim, { metric, show, say, name }) => {
    const box = $('swCast'); box.hidden = !periods; if (!periods) return;
    const hours = M.hourly(periods, v.tc).slice(0, 48).map(h => ({ ...h, label: hour(h.hour).replace(' ', ''), day: day(h.date) })); if (!hours.length) { box.hidden = true; $('swSay').textContent = 'The forecast came back without the numbers this needs. Enter the weather by hand.'; return; }
    const runs = M.calm(hours, lim).sort((a, b) => a[0] - b[0]), last = hours.length - 1, end = i => { const h = hours[i], n = (h.hour + 1) % 24; return `${hour(n)} ${n ? h.day : day(new Date(Date.parse(h.date + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10))}`; };
    $('swWhere').textContent = `${where}, with concrete at ${say('f', v.tc, 0)}`;
    $('swRuns').textContent = !runs.length ? 'Every hour in the next two days is over your limit, so plan to protect the surface.' : runs.length === 1 && runs[0][0] === 0 && runs[0][1] === last ? 'Every hour in the next two days is within your limit.' : `Within your limit: ${runs.map(([a, b]) => `${a === 0 ? 'now' : `${hour(hours[a].hour)} ${hours[a].day}`} to ${b === last ? 'the end of this chart' : end(b)}`).join('; ')}.`;
    const pic = $('swPic'), w = Math.max(260, pic.clientWidth || 700); pic.innerHTML = D.bars(hours, lim, { w, h: 260, labels: true, unit: x => show('rate', x) });
    $('swHead').innerHTML = ['Hour', `Air (${name('f')})`, 'Humidity (%)', `Wind (${name('mph')})`, `Drying (${name('rate')} an hour)`].map(t => `<th scope="col">${t}</th>`).join('');
    $('swRows').innerHTML = hours.map(h => `<tr><th scope="row">${h.day.slice(0, 3)} ${hour(h.hour)}</th><td>${show('f', h.ta, 0)}</td><td>${h.rh}</td><td>${show('mph', h.wind)}</td><td>${show('rate', h.rate)}${h.rate > lim + 1e-9 ? ' <b>over</b>' : ''}</td></tr>`).join('');
  };
  const render = (v, c) => {
    const lim = c.metric ? SI[v.lim] / M.KG_M2 : +v.lim, e = M.drying(v), fix = M.relief(v, lim), over = e > lim + 1e-9;
    $('swRate').textContent = c.show('rate', e); $('swUnit').textContent = `${c.name('rate')} an hour`; $('swShare').textContent = `${c.num(e / lim * 100)}%`;
    /* rounded down, so the wind or concrete temperature shown really is within the limit */
    const low = (q, x) => `${c.num(Math.floor(c.to(q, x)))}${q === 'f' ? '' : ' '}${c.name(q)}`;
    $('swWind').textContent = fix.wind === null ? 'Wind alone won’t fix it' : !Number.isFinite(fix.wind) || fix.wind > 100 ? 'Any wind' : `Up to ${low('mph', fix.wind)}`; $('swCool').textContent = fix.tc === null ? 'Cooling alone won’t fix it' : `Up to ${low('f', fix.tc)}`;
    $('swBar').style.width = `${Math.min(100, e / lim / 1.5 * 100)}%`; $('swBar').className = over ? 'over' : '';
    forecast(v, lim, c);
    const lines = [`Air ${c.say('f', v.ta, 0)}, humidity ${v.rh}%, wind ${c.say('mph', v.wind)}, concrete ${c.say('f', v.tc, 0)}`, `Drying rate: ${c.show('rate', e)} ${c.name('rate')} an hour`, `Limit: ${c.show('rate', lim)} ${c.name('rate')} an hour`];
    return over ? { kind: 'no', head: 'Protect the surface', say: `It could dry at ${c.show('rate', e)} ${c.name('rate')} an hour, over your limit of ${c.show('rate', lim)}. Windbreaks, fogging, shade, cooler concrete or an evaporation retardant all help.`, lines }
      : { kind: 'yes', head: 'Within your limit', say: `It could dry at ${c.show('rate', e)} ${c.name('rate')} an hour. Your limit is ${c.show('rate', lim)}. Check again if the wind picks up.`, lines };
  };
  const extra = { save() {}, load() {}, units: c => [...pick.options].forEach(o => { o.textContent = c.metric ? `${SI[o.value]} kg/m² an hour${o.dataset.note}` : `${o.value} lb/ft² an hour${o.dataset.note}`; }) };
  tool = window.OBW.start({ form, render, extra });

  const say = t => { $('swSay').textContent = t; }, go = $('swGo'), OUT = 'The National Weather Service didn’t answer. Try again, or enter the weather by hand.';
  const get = async url => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000); try { const r = await fetch(url, { signal: stop.signal, headers: { Accept: 'application/geo+json' }, referrerPolicy: 'no-referrer' }); if (!r.ok) throw Object.assign(new Error(), { code: r.status }); return await r.json(); } finally { clearTimeout(t); } };
  const load = async (lat, lon) => {
    go.disabled = true; say('Getting the forecast…');
    try {
      const at = (await get(`https://api.weather.gov/points/${+lat.toFixed(2)},${+lon.toFixed(2)}`)).properties, next = new URL(at.forecastHourly);
      if (next.origin !== 'https://api.weather.gov') throw new Error();
      const near = at.relativeLocation?.properties, all = (await get(next.href)).properties.periods, now = Date.now();
      periods = all.filter(p => Date.parse(p.endTime || p.startTime) > now); where = near?.city ? `Forecast near ${near.city}, ${near.state}` : 'Forecast for your place'; tool.draw();
      const first = M.hourly(periods, 80)[0]; if (first) { for (const [k, x] of [['ta', first.ta], ['rh', first.rh], ['wind', first.wind]]) { const el = form.querySelector(`[data-k=${k}]`); el._us = x; tool.put(el); } say('Forecast loaded. The weather boxes now show this hour.'); tool.draw(); }
    } catch (e) { say(e.code === 404 ? 'The National Weather Service covers the United States only. Enter the weather by hand.' : OUT); }
    go.disabled = false;
  };
  go.addEventListener('click', () => {
    if (!navigator.geolocation) { say('This browser can’t share a location. Enter the coordinates instead.'); return; }
    go.disabled = true; say('Waiting for your location…');
    navigator.geolocation.getCurrentPosition(p => load(p.coords.latitude, p.coords.longitude), () => { go.disabled = false; say('No location was shared. Enter the coordinates instead, or the weather by hand.'); }, { maximumAge: 6e5, timeout: 15000 });
  });
  $('swAt').addEventListener('submit', e => { e.preventDefault(); const m = $('swCo').value.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/); m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? load(+m[1], +m[2]) : say('Enter latitude, then longitude, such as 47.79, -122.37.'); });
})();
