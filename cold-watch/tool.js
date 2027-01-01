/* OpenBatch ColdWatch (/cold-watch/): the hours the forecast runs colder than the temperature the visitor is planning for.
   It never picks that temperature and never says whether to place. Forecast: widget-kit/forecast.js. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'); if (!form) return;
  let periods = null, where = '', tool = null;
  const hour = h => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }), at = h => `${hour(h.hour)} ${day(h.date)}`;
  const render = (v, c) => {
    const t = n => c.say('f', n, 0), seen = [...(v.conc === null ? [] : [`Concrete measured at ${t(v.conc)}`]), ...(v.ground === null ? [] : [`Ground or forms measured at ${t(v.ground)}`])], hours = periods ? M.temps(periods).slice(0, 72) : []; $('cwCast').hidden = !hours.length;
    $('cwSeen').hidden = !seen.length; $('cwSeen').innerHTML = seen.map(s => `<li>${s}</li>`).join('');
    const list = hours.length ? hours : [v.lo, v.hi].some(x => x !== null) ? [{ ta: Math.min(...[v.lo, v.hi].filter(x => x !== null)) }] : [];
    if (v.plan === null) { $('cwCast').hidden = true; return { kind: 'none', stale: true, head: 'Enter your planning temperature', say: 'Use the one from your specification, your cold weather plan or the producer.', lines: [] }; }
    if (!list.length) return { kind: 'none', stale: true, head: 'Get the forecast', say: 'Or enter the low and high you expect.', lines: [] };
    const r = M.cold(list, v.plan), low = list[r.low], lines = [`Planning temperature: ${t(v.plan)}`];
    if (!hours.length) return { kind: 'none', head: low.ta < v.plan ? `It drops under ${t(v.plan)}` : `It stays at ${t(v.plan)} or above`, say: `The low you entered is ${t(low.ta)}${low.ta < v.plan ? `, which is ${c.num(Math.abs(c.to('f', v.plan) - c.to('f', low.ta)))}° colder than planned` : ''}. Get the forecast to see which hours.`, lines: [...lines, `Expected low: ${t(low.ta)}`, ...seen] };
    const n = hours.length, run = ([a, b]) => `${a === 0 ? 'now' : at(hours[a])} to ${b === n - 1 ? 'the end of this forecast' : at(hours[b + 1])}`, pic = $('cwPic'), stamp = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    $('cwWhere').textContent = `${where}, seen at ${pic.dataset.at ||= stamp}`; $('cwRuns').textContent = r.runs.length ? `Colder than ${t(v.plan)}: ${r.runs.map(run).join('; ')}.` : `Every hour stays at ${t(v.plan)} or above.`;
    pic.innerHTML = D.graph({ series: [{ pts: hours.map((h, i) => [i, c.to('f', h.ta)]), c: '#7FB2C9' }], lines: [[c.to('f', v.plan), c.show('f', v.plan, 0) + '°']], bands: r.runs.map(([a, b]) => [Math.max(0, a - .5), Math.min(n - 1, b + .5), 'color-mix(in srgb,#7FB2C9 26%,transparent)']), ticks: hours.flatMap((h, i) => h.hour % 12 === 0 ? [[i, h.hour ? 'noon' : day(h.date).slice(0, 3)]] : []) }, { w: Math.max(260, pic.clientWidth || 700), h: 250, labels: true, unit: x => `${Math.round(x)}°` });
    $('cwTab').innerHTML = hours.map(h => `<tr><th scope="row">${day(h.date).slice(0, 3)} ${hour(h.hour)}</th><td>${t(h.ta)}${h.ta < v.plan - 1e-9 ? ' <b>colder</b>' : ''}</td></tr>`).join('');
    lines.push(`${where}, next ${n} hours`, r.runs.length ? `Colder: ${r.runs.map(run).join('; ')}` : 'No hours colder', `Coldest: ${t(low.ta)} at ${at(low)}`, ...seen, 'A forecast of air temperature. It doesn’t give the temperature of the concrete.');
    return { kind: 'none', head: r.under ? `${r.under} of the next ${n} hours ${r.under === 1 ? 'is' : 'are'} under ${t(v.plan)}` : `The next ${n} hours stay at ${t(v.plan)} or above`, say: `The coldest is ${t(low.ta)}, at ${at(low)}. Look again on the day, because forecasts move.`, lines };
  };
  tool = window.OBW.start({ form, render, priv: true, resume: true });
  window.OBForecast({ go: $('cwGo'), at: $('cwAt'), box: $('cwCo'), say: $('cwSay'), byHand: 'enter the low and high by hand', done: (list, place) => { periods = list; where = place; delete $('cwPic').dataset.at; tool.draw(); return M.temps(list).length ? 'Forecast loaded.' : 'The forecast came back without temperatures. Enter the low and high by hand.'; } });
})();
