/* CarbonLab (/carbonlab/): the route comparison (#compare) and the Carbon Break-Even Calculator (#break-even).
   Both read one set of numbers, kept in the comparison's form. The arithmetic and its sources are in model.js. Nothing typed here leaves the browser. */
(() => {
  const M = window.CarbonModel, $ = id => document.getElementById(id), form = $('clCmp'), be = $('clBe');
  if (!M || !form || !be) return;
  const ROUTE = { a: 'Ready-mix', b: 'On-site batching' }, PRE = { a: 'cmA', b: 'cmB' }, UNIT = 'kg CO₂e per yd³';
  const n1 = x => x.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const n = x => x.toLocaleString('en-US', { maximumFractionDigits: 2 });
  /* more digits when two figures would look the same but aren't */
  const pair = (x, y) => !M.near(x, y) && n1(x) === n1(y) ? [x, y].map(v => v.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })) : [n1(x), n1(y)];
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
  const row = cells => { const tr = el('tr'); cells.forEach((c, i) => { const e = el(i ? 'td' : 'th', c); if (!i) e.scope = 'row'; tr.append(e); }); return tr; };
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

  const SOURCES = [
    ['EPA GHG emission factors hub, 2025', `Diesel ${M.DIESEL} kg CO2 per US gallon; truck freight ${M.TON_MILE} kg CO2 per short ton-mile. Combustion only`], ['NRMCA regional benchmark report, April 2020', 'Industry averages, tables E1 and E5'], ['NRMCA Version 4, October 2026', 'Industry averages, tables 38, 39, 65 and 66'],
    ['NSF 1112-26', '30% of mixer truck fuel counted in production'], ['GCCA ratings for concrete', 'Band A ceilings, using the listed strength at or below yours'], ['USGBC pilot credit MRpc182, updated January 21, 2026', 'Screening rules, read December 28, 2026']];
  const LIMITS = [
    ['Left out', 'Making the diesel, other greenhouse gases, site water, washout, leftover concrete, waiting time, part loads one by one, and placement'],
    ['Not verified', 'Starting numbers are made up unless you replaced them. How a portable plant’s trip is counted should be confirmed with a life-cycle specialist']];

  /* ---------- reading the form ---------- */
  const fields = [...form.querySelectorAll('input,select')], numbers = fields.filter(f => f.type === 'number');
  const start = new Map(fields.map(f => [f, f.type === 'checkbox' ? f.checked : f.tagName === 'SELECT' ? Math.max(0, [...f.options].findIndex(o => o.defaultSelected)) : f.value]));
  const nameOf = f => f.closest('label').firstChild.textContent.trim();
  const shown = f => !f.closest('[hidden]:not(#cmResults,#cmLeed,#clCmp)');
  const optional = f => /_value$/.test(f.id);
  const broken = f => shown(f) && (f.validity.badInput || !(optional(f) && f.value === '') && (!Number.isFinite(f.valueAsNumber) || !f.validity.valid));
  const v = id => $(id).valueAsNumber;
  const record = r => {
    const g = k => $(`${r}_${k}`).value;
    return { kind: g('kind'), value: M.perYard(v(`${r}_value`), g('unit')), scope: g('scope'), reference: g('reference'), version: g('version'), place: g('place'), mix: g('mix'), until: g('until'), review: g('review'), design: g('design') };
  };
  const used = (r, rec) => rec.kind !== 'none' && Number.isFinite(rec.value) && rec.scope !== 'other' ? { value: rec.value, delivery: { '': null, trip: 'trip', zero: 0, figure: v(`${r}_figure`) }[$(`${r}_basis`).value] } : null;
  const read = () => {
    const recA = record('cmA'), recB = record('cmB');
    return { recA, recB, i: { volume: v('cmVol'), oneWay: v('cmA_trip') / 2, mpg: v('cmA_mpg'), load: v('cmA_load'), tons: v('cmTons'), milesA: v('cmA_miles'), milesB: v('cmB_miles'), ingredientsA: v('cmA_a1'), ingredientsB: v('cmB_a1'),
      plant: v('cmA_plant'), prep: v('cmB_prep'), siteFuel: v('cmB_fuel'), mobilize: v('cmB_mob'), siteMove: v('cmB_move'), mixedIn: $('cmA_where').value, recordA: used('cmA', recA), recordB: used('cmB', recB) } };
  };
  const benchmark = () => {
    const region = $('cmRegion').value, psi = +$('cmPsi').value, own = region === 'own', average = own ? v('cmOwn') : M.AVERAGES[$('cmEd').value][region][M.PSI.indexOf(psi)];
    return { region, psi, own, average, limit: average * M.OPTION_1, name: own ? `the average you entered, ${psi.toLocaleString('en-US')} psi` : `NRMCA ${M.EDITIONS[$('cmEd').value]}, ${M.REGIONS[region]}, ${psi.toLocaleString('en-US')} psi` };
  };

  let view = location.hash === '#compare' ? 'production' : 'delivered', wide = 0, scenario = 'Same recipe, both routes', last = null;

  /* ---------- the route comparison ---------- */
  const total = r => view === 'production' ? r.production : r.delivered;
  const lowerSay = (difference, stage) => Math.abs(difference) < 1e-9 ? `Both routes have equal modeled emissions ${stage}.` : `${difference > 0 ? 'Ready-mix' : 'On-site batching'} is lower by ${Math.abs(difference) < .05 ? Math.abs(difference).toPrecision(2) : n1(Math.abs(difference))} ${UNIT} ${stage}.`;
  const drawRoutes = s => {
    const top = Math.max(total(s.c.a) || 0, total(s.c.b) || 0, 1);
    for (const k of ['a', 'b']) {
      const p = PRE[k], r = s.c[k], x = total(r), rec = k === 'a' ? s.recA : s.recB, on = k === 'a' ? s.i.recordA : s.i.recordB;
      put(`${p}_total`, x === null ? '–' : n1(x));
      put(`${p}_unitline`, view === 'production' ? 'kg CO₂e per yd³ produced, A1–A3' : 'kg CO₂e per yd³ delivered, A1–A4');
      $(`${p}_bar`).style.width = `${(x || 0) / top * 100}%`;
      put(`${p}_base`, x === null ? 'Tell us what delivery adds outside your record to see this total.' : on ? `Production from the ${rec.kind === 'mix' ? 'mix calculation' : 'record'} you entered${M.missing(rec, 1, today()).length ? ', which is incomplete' : ''}` : 'Estimated from the numbers below');
      const rows = r.rows.map(q => row([q[0], q[1], n1(q[2])])), sum = row(['Production total', 'A1–A3', n1(r.production)]), [name, stage, d] = r.deliveryRow;
      sum.className = 'sum'; rows.push(sum, row([name + (view === 'production' ? ' (not counted here)' : ''), stage, d === null ? 'Not known' : n1(d)]));
      if (view !== 'production' && r.delivered !== null) { const t = row(['Total through delivery', 'A1–A4', n1(r.delivered)]); t.className = 'sum'; rows.push(t); }
      $(`${p}_rows`).replaceChildren(...rows);
      const note = rec.kind === 'none' ? '' : rec.scope === 'other' ? 'We can only use a whole-mix figure for A1–A3. You’re seeing the estimate.' : !on ? 'Enter the whole-mix value to use it. Until then you’re seeing the estimate.' : 'This figure replaces the ingredient, inbound freight and plant numbers above.';
      $(`${p}_note`).hidden = !note; put(`${p}_note`, note);
    }
    put('cmSay', view === 'placed' ? 'Neither route has the site records needed for a total through placement.' : view === 'production' ? lowerSay(s.c.b.production - s.c.a.production, 'through production') : s.c.difference === null ? 'We can’t compare delivered totals until each record has a delivery basis.' : lowerSay(s.c.difference, 'through delivery'));
  };
  const CARBON = { below: 'below threshold', at: 'at threshold', above: 'above threshold' }, STATE = { short: 'Below the installed minimum', papers: 'Supporting documentation required', review: 'Ready for professional review' };
  const shared = () => { const b = [...document.querySelectorAll('#clList input[type=checkbox]')].filter((_, i) => i !== 3); return [b.filter(x => x.checked).length, b.length]; };
  const drawScreen = s => {
    const band = M.bandA(s.bench.psi), [ticks, all] = shared();
    s.screen = {};
    for (const k of ['a', 'b']) {
      const p = PRE[k], rec = k === 'a' ? s.recA : s.recB, on = k === 'a' ? s.i.recordA : s.i.recordB, option = +$(`${p}_option`).value;
      const q = s.screen[k] = { option, ...M.screen({ production: s.c[k].production, average: s.bench.average, band: band.limit, option, volume: s.i.volume, use: $('cmUse').value, novel: $(`${p}_novel`).checked, novelSource: $(`${p}_novelSource`).value, shared: ticks === all, today: today(), record: rec }) };
      const word = on ? 'Entered value' : 'Modeled', [x, limit] = pair(s.c[k].production, q.limit);
      q.carbonSay = `${word} ${CARBON[q.carbon]}`; q.stateSay = q.state === 'above' ? q.carbonSay : STATE[q.state];
      $(`${p}_novelBox`).hidden = option === 2;
      put(`${p}_state`, q.stateSay);
      const tests = [
        ['Carbon', `${q.carbonSay}: ${x} against ${limit} ${UNIT}${option === 2 ? ', the top of GCCA band A' : ''}`],
        ['Volume entered', `${n(s.i.volume)} yd³. ${q.enough ? 'At or above' : 'Below'} the ${q.minimum} yd³ installed minimum for ${$('cmUse').value} concrete`],
        ['New material', { documented: 'Documented, as you entered it', needed: 'Needs a qualifying innovation and where it’s documented', notNeeded: 'Not asked for on Option 2' }[q.novel]],
        ['Carbon record', q.lacks.length ? `Still needs ${q.lacks.join('; ')}` : 'All the details we ask for are filled in. We haven’t checked them'],
        ...(option === 2 ? [['Strength', `${s.bench.psi.toLocaleString('en-US')} psi is about ${band.actual.toFixed(2)} MPa. We use GCCA’s ${band.mpa} MPa class as a cautious stand-in until the right match is confirmed`]] : []),
        ['Project papers', `${ticks} of ${all} shared items ticked in the checklist below`]];
      $(`${p}_tests`).replaceChildren(...tests.map(([a, b]) => { const d = el('div'); d.append(el('dt', a), el('dd', b)); return d; }));
    }
    put('cmEdCap', `Industry averages for ${s.bench.psi.toLocaleString('en-US')} psi, ${s.bench.own ? 'Pacific Northwest and your own' : M.REGIONS[s.bench.region]}, in ${UNIT}. The comparison uses the one marked “in use”.`);
    const region = s.bench.own ? 'pnw' : s.bench.region, list = Object.keys(M.EDITIONS).sort((x, y) => (y === '2020') - (x === '2020')).map(e => [M.EDITIONS[e], M.AVERAGES[e][region][M.PSI.indexOf(s.bench.psi)], !s.bench.own && $('cmEd').value === e]);
    if (s.bench.own) list.push(['Your own average', s.bench.average, true]);
    s.editions = list.map(([name, average, use]) => [name + (use ? ' (in use)' : ''), average, average * M.OPTION_1, ...['a', 'b'].map(k => { const t = M.against(s.c[k].production, average * M.OPTION_1); return t[0].toUpperCase() + t.slice(1); })]);
    $('cmEdRows').replaceChildren(...s.editions.map(([name, average, limit, a, b]) => row([name, n(average), n1(limit), a, b])));
  };

  /* ---------- the break-even calculator ---------- */
  const lowerName = d => d === null ? 'Not known' : Math.abs(d) < 1e-9 ? 'Equal' : d > 0 ? ROUTE.a : ROUTE.b;
  const miles = x => `${n1(x)} mile${n1(x) === '1.0' ? '' : 's'}`;
  const breakSay = s => {
    const d = s.d;
    if (d.type === 'blocked') return ['–', 'No break-even distance', d.why];
    if (d.type === 'never') return ['None', 'No break-even distance', (d.lower === 'b' ? 'On-site batching is already lower with the ready-mix plant right next door.' : d.lower === 'a' ? 'Ready-mix is lower at any distance.' : 'The two routes are equal at any distance.')];
    if (d.at === 0) return ['0', 'miles one way', `The routes are equal with the plant next door. At any real distance, on-site batching is lower.`];
    return [n1(d.at), 'miles one way', `At about ${n1(d.at)} miles from the ready-mix plant, the two delivery routes have equal modeled emissions. Closer than that, ready-mix is lower. Farther away, on-site batching is lower.`];
  };
  const step = (span, count) => { const raw = span / count, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
  const drawChart = s => {
    const box = $('beChart'), W = Math.max(280, box.clientWidth || 900), small = W < 560, H = small ? 330 : 400, L = 46, R = 14, T = 24, B = 50;
    const cross = s.d.type === 'cross' ? s.d.at : null, max = s.max, at = d => M.compare({ ...s.i, oneWay: d });
    const a0 = at(0).a.delivered, a1 = at(max).a.delivered, b = s.c.b.delivered;
    let lo = Math.min(a0, b), hi = Math.max(a1, b); const pad = Math.max(4, (hi - lo) * .16), gap = step(hi - lo + 2 * pad, 5);
    lo = Math.max(0, Math.floor((lo - pad) / gap) * gap); hi = Math.ceil((hi + pad) / gap) * gap;
    const X = d => L + d / max * (W - L - R), Y = y => T + (hi - y) / (hi - lo) * (H - T - B), f = x => x.toFixed(1), mark = [];
    for (let y = lo; y <= hi + 1e-6; y += gap) mark.push(`<path class="g" d="M${L} ${f(Y(y))}H${W - R}"/><text x="${L - 8}" y="${f(Y(y) + 4)}" text-anchor="end">${n(y)}</text>`);
    const tick = step(max, small ? 4 : 8); for (let d = 0; d <= max + 1e-6; d += tick) mark.push(`<text x="${f(X(d))}" y="${H - B + 20}" text-anchor="middle">${n(d)}</text>`);
    /* the ready-mix name sits by the end of its line, the on-site name by the start, each on the side away from the other line */
    const above = b >= a0, right = a1 >= b, label = [`<text class="n" x="${W - R - 4}" y="${f(Y(a1) + (right ? -12 : 22))}" text-anchor="end">Ready-mix</text>`, `<text class="n" x="${L + 8}" y="${f(Y(b) + (above ? -10 : 22))}">On-site batching</text>`];
    const h = s.i.oneWay, hx = X(h), hy = Y(s.c.a.delivered), flip = hx > W * .7;
    const you = `<path class="h" d="M${f(hx)} ${T - 10}V${H - B}"/><circle class="hd" cx="${f(hx)}" cy="${f(hy)}" r="5"/><circle class="hd" cx="${f(hx)}" cy="${f(Y(b))}" r="5"/><text x="${f(hx + (flip ? -8 : 8))}" y="${T + 2}" text-anchor="${flip ? 'end' : 'start'}">Now: ${n(h)} mi</text>`;
    const cx = cross === null || cross > max ? null : X(cross), side = cx !== null && cx > W * .62;
    const eq = cx === null ? '' : `<path class="e" d="M${f(cx)} ${f(Y(b))}V${H - B}"/><circle class="ed" cx="${f(cx)}" cy="${f(Y(b))}" r="8"/><text class="n" x="${f(cx + (side ? -12 : 12))}" y="${H - B - 12}" text-anchor="${side ? 'end' : 'start'}">Equal at ${n1(cross)} mi</text>`;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of modeled carbon by distance. The table below holds the same figures."><g>${mark.join('')}</g><text x="${f((L + W - R) / 2)}" y="${H - 8}" text-anchor="middle">Miles from the ready-mix plant, one way</text><path class="a" d="M${f(X(0))} ${f(Y(a0))}L${f(X(max))} ${f(Y(a1))}"/><path class="b" d="M${f(X(0))} ${f(Y(b))}H${f(X(max))}"/>${you}${eq}${label.join('')}</svg>`;
  };
  const drawBreak = s => {
    const [big, unit, say] = breakSay(s), cross = s.d.type === 'cross' ? s.d.at : null;
    $('beHere').hidden = s.c.difference === null; put('beMiles', `At ${n(s.i.oneWay)} mile${s.i.oneWay === 1 ? '' : 's'}`); put('beNow', s.c.difference === null ? '' : lowerSay(s.c.difference, '').replace(/ \.$/, '.'));
    put('beBig', big); put('beUnit', unit); put('beSay', say);
    const chart = s.c.difference !== null && s.d.type !== 'blocked'; $('beFig').hidden = !chart;
    s.max = Math.max(60, Math.ceil(s.i.oneWay * 1.2 / 10) * 10, cross !== null && cross <= 150 ? Math.ceil(cross * 1.2 / 10) * 10 : 0, wide);
    if (chart) {
      drawChart(s);
      const far = cross !== null && cross > s.max; $('beWide').hidden = !far;
      put('beAxis', `${far ? `The routes match at ${miles(cross)}, past the end of this graph. ` : ''}The scale doesn’t start at zero. The on-site line is flat because its own inputs stay fixed.`);
    }
    const rows = [[`${n(s.i.oneWay)} miles (now)`, s.i.oneWay]]; if (cross) rows.push([`${n1(cross)} miles (equal)`, cross]); if (s.i.oneWay !== 60) rows.push(['60 miles', 60]);
    s.table = s.d.type === 'blocked' ? [[`${n(s.i.oneWay)} miles (now)`, s.c]] : rows.map(([t, d]) => [t, M.compare({ ...s.i, oneWay: d }), d === cross]);
    const num = x => x === null ? 'Not known' : n1(x);
    $('beRows').replaceChildren(...s.table.map(([t, c, eq]) => row([t, num(c.a.delivered), num(c.b.delivered), eq ? 'Equal' : lowerName(c.difference)])));
    s.v = M.volume(s.i);
    s.volumeSay = s.v.type === 'blocked' ? s.v.why : s.v.type === 'cross' ? `With this haul, the routes match at about ${n1(s.v.at)} yd³. On a larger pour, on-site batching is lower, because the plant’s trip is spread over more concrete.` : s.v.lower === 'a' ? `With a haul of ${n(s.i.oneWay)} miles, no pour size makes on-site batching lower. Its emissions per yard are already higher before counting the plant’s trip.` : s.v.lower === 'b' ? 'With this haul, on-site batching is lower at any pour size.' : 'With this haul, the routes are equal at any pour size.';
    $('beVolume').replaceChildren(el('b', 'Does pour size matter? '), document.createTextNode(s.volumeSay));
    drawWhat(s); drawTargets(s); drawMath(s);
    const flags = ['a', 'b'].map(k => `${ROUTE[k]}: ${s.screen[k].stateSay}. Option ${s.screen[k].option}. ${s.screen[k].lacks.length ? `Record still needs ${s.screen[k].lacks.join('; ')}` : 'Record details entered, not checked by OpenBatch'}.`);
    $('bePaper').replaceChildren(...[`Scenario: ${scenario}. Printed ${today()}. Method ${M.METHOD.version}, ${M.METHOD.date}.`, `Pilot credit screening (MRpc182). ${flags.join(' ')}`, ...SOURCES.map(q => q.join(': ') + '.'), ...LIMITS.map(q => q.join(': ') + '.')].map(t => el('p', t)));
  };
  const drawWhat = s => {
    const i = s.i, twice = (k, name, unit, zero) => (i[k] ? [i[k] / 2, i[k] * 2] : [zero]).map(x => [`${name}: ${n(i[k])} to ${n(x)} ${unit}`, { [k]: x }, k]);
    const list = [...twice('milesB', 'Material freight to the jobsite', 'miles', 60), ...twice('mobilize', 'Diesel to bring the plant', 'gallons', 40), ...twice('volume', 'Pour size', 'yd³', 100),
      [`Average truck load: ${n(i.load)} to ${n(i.load / 2)} yd³`, { load: i.load / 2 }, 'load'], [`Binder supply: ready-mix ingredients ${n(i.ingredientsA)} to ${n(i.ingredientsA + 60)} kg CO₂e/yd³. This is a different mix, not only a different route`, { ingredientsA: i.ingredientsA + 60 }, 'ingredientsA']];
    s.what = list.map(([name, change, key]) => {
      if (i.recordB && ['milesB', 'mobilize', 'volume'].includes(key)) return [name, null, 'Needs a new on-site record'];
      if (i.recordA && ['ingredientsA', 'load'].includes(key)) return [name, null, 'Needs a new ready-mix record'];
      const j = { ...i, ...change }, d = M.distance(j); return [name, M.compare(j), d.type === 'cross' ? miles(d.at) : d.type === 'blocked' ? 'Not known' : 'No distance'];
    });
    $('beWhat').replaceChildren(...s.what.map(([name, c, d]) => row(c ? [name, c.a.delivered === null ? 'Not known' : n1(c.a.delivered), c.b.delivered === null ? 'Not known' : n1(c.b.delivered), lowerName(c.difference), d] : [name, '–', '–', '–', d])));
  };
  const drawTargets = s => {
    const t = s.t = M.targets(s.i, s.bench.limit), what = `${n1(s.bench.limit)} ${UNIT}`;
    put('beTargetName', `Target: ${what}. That is 20% below ${s.bench.name}, which is ${n(s.bench.average)}.`);
    const vol = { blocked: ['–', t.volume.why], any: ['Any size', 'The pour size doesn’t matter here.'], none: ['None', 'No pour size gets on-site production down to the target.'], min: [`${(t.volume.whole || 0).toLocaleString('en-US')} yd³`, `Smallest whole-yard pour where on-site production is at or under the target (exactly ${n(t.volume.at || 0)}).`] }[t.volume.type];
    const mi = { blocked: ['–', t.miles.why], any: ['Any distance', 'Material freight distance doesn’t matter here.'], none: ['None', 'Even with no material freight, on-site production is over the target.'], max: [`${(t.miles.whole || 0).toLocaleString('en-US')} miles`, `Longest whole-mile material freight for your ${n(s.i.volume)} yd³ pour (exactly ${n(t.miles.at || 0)}).`] }[t.miles.type];
    put('beMinVol', vol[0]); put('beMinVolSay', vol[1]); put('beMaxMi', mi[0]); put('beMaxMiSay', mi[1]); s.targetSay = [vol, mi];
    put('beTargetBoth', ['a', 'b'].map(k => `${ROUTE[k]} production is ${pair(s.c[k].production, s.bench.limit)[0]}, ${M.against(s.c[k].production, s.bench.limit)} the target.`).join(' '));
  };
  const drawMath = s => {
    const i = s.i, x = q => q.toLocaleString('en-US', { maximumFractionDigits: 4 }), lines = [];
    const share = i.mixedIn === 'truck' ? M.MIXING_SHARE : 0;
    lines.push(`Truck fuel per yard = 2 × ${x(i.oneWay)} miles × ${M.DIESEL} ÷ (${x(i.mpg)} mpg × ${x(i.load)} yd³) = ${x(M.truck(i))}. ${share * 100}% counts as production and ${100 - share * 100}% as delivery.`);
    if (i.recordA) lines.push(`Ready-mix production = ${x(i.recordA.value)}, from your record.`); else lines.push(`Ready-mix before the truck = ${x(i.ingredientsA)} + ${x(i.tons)} tons × ${M.TON_MILE} × ${x(i.milesA)} miles + ${x(i.plant)} = ${x(i.ingredientsA + i.tons * M.TON_MILE * i.milesA + i.plant)}.`);
    if (i.recordB) lines.push(`On-site production = ${x(i.recordB.value)}, from your record.`); else lines.push(`On-site production = ${x(i.ingredientsB)} + ${x(i.tons)} tons × ${M.TON_MILE} × ${x(i.milesB)} miles + ${x(i.prep)} + ${x(i.siteFuel)} gal × ${M.DIESEL} + ${x(i.mobilize)} gal × ${M.DIESEL} ÷ ${x(i.volume)} yd³ = ${x(s.c.b.production)}.`);
    if (s.c.difference !== null) lines.push(`Through delivery: ready-mix ${x(s.c.a.delivered)}, on-site ${x(s.c.b.delivered)}. Over the whole pour the difference is ${x(Math.abs(s.c.difference * i.volume))} kg CO₂e.`);
    if (s.d.type === 'cross') { const c = M.compare({ ...i, oneWay: s.d.at }); lines.push(`Break-even distance = ${x(s.d.at)} miles one way, or ${x(2 * s.d.at)} round trip. Check: both routes come to ${x(c.a.delivered)} there.`); }
    lines.push(`This spreads truck fuel over your average load. It doesn’t count part loads, waiting time or washout one truck at a time. Method ${M.METHOD.version}, ${M.METHOD.date}.`);
    $('beMath').replaceChildren(...lines.map(t => el('p', t)));
  };

  /* ---------- keeping both sections in step ---------- */
  const twins = [['beOne', 'cmA_trip', 2], ['beRound', 'cmA_trip', 1], ['beVol', 'cmVol', 1]];
  const update = from => {
    $('cmOwnBox').hidden = $('cmRegion').value !== 'own'; $('cmEdBox').hidden = $('cmRegion').value === 'own';
    for (const r of ['cmA', 'cmB']) {
      const kind = $(`${r}_kind`).value; $(`${r}_fields`).hidden = kind === 'none'; $(`${r}_figureBox`).hidden = $(`${r}_basis`).value !== 'figure';
      for (const l of $(`${r}_fields`).querySelectorAll('[data-for=epd]')) l.hidden = kind === 'mix';
    }
    for (const b of form.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    for (const f of numbers) f.setAttribute('aria-invalid', String(broken(f)));
    for (const [id, master, by] of twins) { const t = $(id), m = $(master); if (id !== from) t.value = m.value === '' ? '' : String(m.valueAsNumber / by); t.setAttribute('aria-invalid', String(broken(m))); }
    const trip = v('cmA_trip'); if (Number.isFinite(trip) && trip >= 0) { $('beSlide').max = Math.max(60, Math.ceil(trip / 20) * 10); $('beSlide').value = trip / 2; }
    $('beSlide').setAttribute('aria-valuetext', `${n(Number.isFinite(trip) ? trip / 2 : 0)} miles one way, ${n(Number.isFinite(trip) ? trip : 0)} round trip`);
    const bad = numbers.find(broken);
    $('beResults').hidden = !!bad; $('cmResults').hidden = !!bad || view === 'placed'; $('cmPlaced').hidden = view !== 'placed'; $('cmLeed').hidden = view !== 'production';
    if (bad) {
      last = null;
      const twin = twins.find(t => t[0] === from && t[1] === bad.id), by = twin ? twin[2] : 1, route = bad.id.startsWith('cmA') ? ' for ready-mix' : bad.id.startsWith('cmB') ? ' for on-site batching' : '';
      const say = `Check “${nameOf(twin ? $(from) : bad)}”${twin ? '' : route}. Enter a number from ${(bad.min / by).toLocaleString('en-US')} to ${(bad.max / by).toLocaleString('en-US')}.`;
      /* the results are hidden, so the box to fix has to stay in reach */
      if (!twin) { $('cmResults').hidden = !bad.closest('#cmResults'); $('cmLeed').hidden = true; for (const r of ['cmA', 'cmB']) { put(`${r}_total`, '–'); put(`${r}_base`, ''); $(`${r}_rows`).replaceChildren(); $(`${r}_bar`).style.width = 0; } for (let d = bad.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; }
      $('beHere').hidden = true; put('cmSay', say); put('beBig', '–'); put('beUnit', ''); put('beSay', say); $('beChart').replaceChildren(); return;
    }
    const s = { ...read(), bench: benchmark() }; s.c = M.compare(s.i); s.d = M.distance(s.i);
    if (view !== 'placed') drawRoutes(s); else put('cmSay', 'Neither route has the site records needed for a total through placement.');
    drawScreen(s); drawBreak(s); last = s;
  };
  const speak = section => { $('cmSay').setAttribute('aria-live', section === form ? 'polite' : 'off'); for (const id of ['beSay', 'beHere']) $(id).setAttribute('aria-live', section === be ? 'polite' : 'off'); };

  /* Each example starts from the page's own numbers, then changes only what its name says */
  const CASES = { same: {}, far: { cmB_miles: 300 }, plant: { cmA_trip: 120 }, binder: { cmA_a1: 230 }, small: { cmVol: 30 }, large: { cmVol: 1000 } };
  const picks = [...document.querySelectorAll('.cm-cases [data-case]')];
  const press = name => { for (const b of picks) if (!b.classList.contains('cm-reset')) b.setAttribute('aria-pressed', String(b.dataset.case === name)); };
  for (const b of picks) b.addEventListener('click', () => {
    for (const [f, x] of start) if (f.type === 'checkbox') f.checked = x; else if (f.tagName === 'SELECT') f.selectedIndex = x; else f.value = x;
    for (const [id, x] of Object.entries(CASES[b.dataset.case])) $(id).value = x;
    wide = 0; scenario = picks.find(x => x.dataset.case === b.dataset.case).textContent; press(b.dataset.case); speak(b.closest('form')); update();
  });
  const edited = section => { scenario = 'Your own numbers'; press(null); speak(section); };
  form.addEventListener('input', e => {
    edited(form);
    if (/_option$/.test(e.target.id)) { const p = $('clPath'); if (p) { p.selectedIndex = e.target.value - 1; p.dispatchEvent(new Event('change', { bubbles: true })); } }
    update();
  });
  be.addEventListener('input', e => {
    const id = e.target.id; edited(be);
    if (id === 'beSlide') $('cmA_trip').value = e.target.valueAsNumber * 2;
    else { const [, master, by] = twins.find(t => t[0] === id), x = e.target.valueAsNumber; $(master).value = Number.isFinite(x) ? x * by : ''; }
    update(id);
  });
  for (const f of [form, be]) f.addEventListener('submit', e => e.preventDefault());
  for (const b of form.querySelectorAll('[data-view]')) b.addEventListener('click', () => { view = b.dataset.view; speak(form); update(); });
  let keep = false; be.querySelector('[data-keep]').addEventListener('click', () => { keep = true; });
  addEventListener('hashchange', () => { if (!keep && (location.hash === '#compare' || location.hash === '#break-even')) { view = location.hash === '#compare' ? 'production' : 'delivered'; update(); } keep = false; });
  const list = $('clList'); if (list) { list.addEventListener('change', () => { if (last) drawScreen(last); }); list.addEventListener('reset', () => setTimeout(() => { if (last) drawScreen(last); }, 0)); }
  $('beWide').addEventListener('click', () => { if (last && last.d.type === 'cross') { wide = Math.ceil(last.d.at * 1.15 / 10) * 10; update(); $('beFig').tabIndex = -1; $('beFig').focus(); } });

  /* ---------- taking it away ---------- */
  const csv = s => {
    const rows = [['OpenBatch CarbonLab route comparison'], ['Illustrative model. Not an EPD, an LCA or a LEED decision.'], ['Made on', today()], ['Scenario', scenario], ['Method', `${M.METHOD.version}, ${M.METHOD.date}`], [], ['Input', 'Value']];
    for (const f of fields) { if (f.closest('[hidden]') && !shown(f)) continue; const r = f.id.startsWith('cmA') ? 'Ready-mix: ' : f.id.startsWith('cmB') ? 'On-site batching: ' : ''; rows.push([r + (f.type === 'checkbox' ? f.nextElementSibling.textContent : nameOf(f)), f.type === 'checkbox' ? (f.checked ? 'Yes' : 'No') : f.tagName === 'SELECT' ? f.selectedOptions[0].textContent : f.value]); }
    const x = q => q === null ? 'Not known' : +q.toFixed(6);
    rows.push(['Ready-mix distance, one way (miles)', x(s.i.oneWay)], [], ['Result, kg CO2e per yd3', 'Stage', 'Ready-mix', 'On-site batching', 'On-site minus ready-mix'], ['Production', 'A1-A3', x(s.c.a.production), x(s.c.b.production), x(s.c.b.production - s.c.a.production)], ['Delivery', 'A4', x(s.c.a.delivery), x(s.c.b.delivery)], ['Through delivery', 'A1-A4', x(s.c.a.delivered), x(s.c.b.delivered), x(s.c.difference)], ['Through placement', 'A1-A5', 'Site records needed', 'Site records needed'], []);
    for (const k of ['a', 'b']) for (const [name, stage, q] of [...s.c[k].rows, s.c[k].deliveryRow]) rows.push([`${ROUTE[k]}: ${name}`, stage, k === 'a' ? x(q) : '', k === 'b' ? x(q) : '']);
    rows.push([], ['Break-even distance, one way (miles)', s.d.type === 'cross' ? x(s.d.at) : breakSay(s)[2]], ['Break-even volume (yd3)', s.v.type === 'cross' ? x(s.v.at) : s.volumeSay], ['Production target (kg CO2e per yd3)', x(s.bench.limit), `20% below ${s.bench.name}`], ['Smallest pour under the target', s.targetSay[0][0], s.targetSay[0][1]], ['Longest material freight under the target', s.targetSay[1][0], s.targetSay[1][1]], [], ['Pilot credit screening (MRpc182)', 'Ready-mix', 'On-site batching']);
    const q = s.screen; for (const [name, get] of [['Option', o => o.option], ['Status', o => o.stateSay], ['Carbon', o => o.carbonSay], ['Installed minimum', o => `${o.enough ? 'At or above' : 'Below'} ${o.minimum} yd3`], ['New material', o => ({ documented: 'Documented, as entered', needed: 'Not documented', notNeeded: 'Not asked for' })[o.novel]], ['Record still needs', o => o.lacks.join('; ') || 'Nothing listed. Not checked by OpenBatch']]) rows.push([name, get(q.a), get(q.b)]);
    rows.push([], ['Industry average edition', 'Average', '20% below', 'Ready-mix', 'On-site batching'], ...s.editions.map(e => [e[0], x(e[1]), x(e[2]), e[3], e[4]]), [], ['Source', 'Used for'],
      ...SOURCES, [], ...LIMITS, ['Made with', 'https://openbatch.app/carbonlab/#break-even']);
    const cell = t => { t = String(t); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = `'${t}`; return /[",\n\r]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t; };
    return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
  };
  $('beSave').addEventListener('click', () => {
    if (!last) return;
    const url = URL.createObjectURL(new Blob([csv(last)], { type: 'text/csv;charset=utf-8' })), a = el('a'); a.href = url; a.download = 'OpenBatch-Carbon-Break-Even.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('bePrint').addEventListener('click', () => { if (!last) return; document.body.classList.add('cl-only'); print(); });
  addEventListener('afterprint', () => document.body.classList.remove('cl-only'));

  form.hidden = be.hidden = false;
  let width = 0; new ResizeObserver(() => { const w = $('beChart').clientWidth; if (w && w !== width) { width = w; if (last && !$('beFig').hidden) drawChart(last); } }).observe($('beChart'));
  update();
  /* the forms appear after the page has already jumped, so land again on the section in the address */
  if (['#compare', '#break-even', '#leed', '#sources'].includes(location.hash)) document.querySelector(location.hash).scrollIntoView();
})();
