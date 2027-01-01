/* OpenBatch WorkabilityTrack (/workability-track/): slump, slump flow, air and temperature as they were read, with what was added and when.
   Nothing is filled in between readings or predicted. Sums: widget-kit/math.js. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), M = window.OBMath, D = window.OBDraw, form = $('wkForm'), list = $('wtRows'); if (!form) return; const { esc } = window.OBW;
  const KEYS = ['slump', 'flow', 'air', 'temp'], NAME = { slump: 'Slump', flow: 'Slump flow', air: 'Air content', temp: 'Concrete temperature' }, Q = { slump: 'in', flow: 'in', temp: 'f' };
  let rows = [], next = 1, tool = null;
  const order = () => [...list.children].forEach((li, i) => { li.querySelector('summary b').textContent = `Reading ${i + 1}`; li.querySelector('.pc-x').setAttribute('aria-label', `Remove reading ${i + 1}`); });
  const add = (r = {}, focus) => {
    const n = next++, li = document.createElement('li'); li.className = 'pc-part'; li.dataset.free = '';
    const box = (k, label, q, step, more = '') => `<label for="wt-${n}-${k}"><span>${label}</span><span class="sr-in"><input id="wt-${n}-${k}" type="number" inputmode="decimal" step="any" data-k="r${n}${k}" data-opt ${q ? `data-q="${q}"` : ''} data-step="${step}" value="${r[k] ?? ''}" ${more}><i ${q ? 'data-u' : ''}>${q ? '' : '%'}</i></span></label>`;
    li.innerHTML = `<details class="wt-one"${focus ? ' open' : ''}><summary><b></b><span></span></summary><div class="form"><label for="wt-${n}-time"><span>Time of day</span><input id="wt-${n}-time" type="time" data-k="r${n}time" value="${esc(r.time || '')}"></label>${box('temp', 'Concrete temperature', 'f', 1, 'data-lo="-40"')}${box('slump', 'Slump', 'in', .25)}${box('flow', 'Slump flow', 'in', .5)}${box('air', 'Air content', '', .1, 'data-hi="30"')}<label class="full" for="wt-${n}-added"><span>Anything added, or a note from the crew</span><input id="wt-${n}-added" type="text" maxlength="160" data-k="r${n}added" value="${esc(r.added || '')}"></label><button type="button" class="pc-x">Remove</button></div></details>`;
    li.querySelector('.pc-x').addEventListener('click', () => { rows = rows.filter(x => x !== n); li.remove(); order(); tool.draw(); tool.keep(); $('wtAdd').focus(); });
    rows.push(n); list.append(li); order(); if (tool) { tool.draw(); if (focus) li.querySelector('input').focus(); }
  };
  const clear = () => { rows = []; list.innerHTML = ''; };
  const extra = {
    save: p => p.set('r', JSON.stringify(rows.map(n => Object.fromEntries(['time', 'added', ...KEYS].map(k => { const el = $(`wt-${n}-${k}`); return [k, el.type === 'number' ? (Number.isFinite(el._us) ? +el._us.toFixed(4) : null) : el.value]; }))))),
    load: p => { let a; try { a = JSON.parse(p.get('r')); } catch { return; } if (!Array.isArray(a)) return; clear(); a.slice(0, 60).forEach(r => { const x = { time: String(r?.time ?? ''), added: String(r?.added ?? '').slice(0, 160) }; KEYS.forEach(k => { if (r?.[k] !== null && Number.isFinite(Number(r?.[k]))) x[k] = Number(r[k]); }); add(x); }); }
  };
  const render = (v, c) => {
    const none = (head, say) => ({ kind: 'none', stale: true, head, say, lines: [] }); if (M.clock(v.start) === null) return none('Enter the batch time', 'It’s on the ticket: the time water first met the cement. Every reading is counted from it.');
    const t = M.track({ start: v.start, keys: KEYS, rows: rows.map(n => ({ time: v[`r${n}time`], added: v[`r${n}added`].trim(), ...Object.fromEntries(KEYS.map(k => [k, v[`r${n}${k}`]])) })) }); if (!t.series.length) return none('Add a reading', 'Each one needs its time and at least one test result.');
    const val = (k, n) => k === 'air' ? `${c.num(n, 1)}%` : c.say(Q[k], n), ago = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`, pic = $('wtPic');
    rows.forEach(n => { const e = v[`r${n}time`]; $(`wt-${n}-time`).closest('li').querySelector('summary span').textContent = [e || 'No time', ...KEYS.filter(k => v[`r${n}${k}`] !== null).map(k => val(k, v[`r${n}${k}`])), v[`r${n}added`].trim() && 'note'].filter(Boolean).join(', '); });
    pic.innerHTML = D.lanes(t, { w: Math.max(260, pic.clientWidth || 600), labels: true, names: NAME, unit: val });
    $('wtTab').innerHTML = `<thead><tr>${['After batching', ...t.series.map(s => NAME[s.k])].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.list.map(r => `<tr><th scope="row">${ago(r.min)}</th>${t.series.map(s => `<td>${r[s.k] === null ? '–' : val(s.k, r[s.k])}</td>`).join('')}</tr>${r.added ? `<tr class="wt-note"><td></td><td colspan="${t.series.length}">${esc(r.added)}</td></tr>` : ''}`).join('')}</tbody>`;
    const moved = s => { if (s.change === null) return `${NAME[s.k]} was read once, ${val(s.k, s.first[s.k])}.`; const d = s.k === 'air' ? `${c.num(Math.abs(s.change), 1)} points` : s.k === 'temp' ? `${c.num(Math.abs(s.change) * (c.metric ? 5 / 9 : 1), 1)} degrees` : val(s.k, Math.abs(s.change)); return `${NAME[s.k]} ${Math.abs(s.change) < .001 ? `was ${val(s.k, s.first[s.k])} at the first and last reading` : `went from ${val(s.k, s.first[s.k])} to ${val(s.k, s.last[s.k])}, ${s.change < 0 ? 'down' : 'up'} ${d}`}.`; };
    const late = rows.length - t.list.length, far = t.list.some(r => r.min > 720), s0 = t.series[0], last = t.list[t.list.length - 1], between = s0.change !== null && t.added.some(r => r.min > s0.first.min && r.min < s0.last.min);
    return { kind: 'none', head: `${t.list.length === 1 ? 'One reading' : `${t.list.length} readings`}, the last at ${ago(last.min)}`, say: `${moved(s0)}${between ? ' The notes show something happened in between, so read before and after it separately.' : ''}${late ? ` ${late === 1 ? 'One reading needs' : `${late} readings need`} a time before it can be shown.` : ''}${far ? ' One is more than 12 hours after batching, so check the times.' : ''}`, lines: [...(v.load.trim() ? [`Load or mix: ${v.load.trim()}`] : []), `Batched: ${v.start}`, ...t.list.map(r => `${ago(r.min)}: ${[...KEYS.filter(k => r[k] !== null).map(k => `${NAME[k].toLowerCase()} ${val(k, r[k])}`), r.added].filter(Boolean).join(', ')}`), 'These are recorded readings. Nothing between them is estimated.'] };
  };
  [{ time: '08:20', slump: 6, air: 5.5, temp: 64 }, { time: '08:45', slump: 4.5, temp: 66 }, { time: '08:50', added: 'Water reducer added, 5 minutes of mixing' }, { time: '08:55', slump: 6.5, air: 5.2, temp: 67 }, { time: '09:25', slump: 5, temp: 69, added: 'Crew says it’s sticky under the trowel' }].forEach(r => add(r));
  tool = window.OBW.start({ form, render, extra, priv: true, resume: true });
  const now = () => new Date().toTimeString().slice(0, 5);
  $('wtAdd').addEventListener('click', () => { if (rows.length < 60) add({ time: now() }, true); });
  $('wtBlank').addEventListener('click', () => { clear(); form.querySelector('[data-k=load]').value = ''; const s = form.querySelector('[data-k=start]'); s.value = ''; add({ time: now() }); list.querySelector('details').open = true; tool.draw(); s.focus(); });
})();
