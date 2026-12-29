/* CarbonLab (/carbonlab/#compare): ready-mix and on-site batching, tried against the LEED v5 pilot credit MRpc182.
   All figures are kg CO2e per cubic yard unless a name says otherwise. Nothing typed here leaves the browser. */
(() => {
  const form = document.getElementById('clCmp'); if (!form) return;
  const $ = id => document.getElementById(id);
  /* Industry averages, A1-A3, at 3,000 / 4,000 / 5,000 psi.
     2020: NRMCA Version 3 regional report, tables E5 and E1. 2026: NRMCA Version 4, tables 65, 66, 38 and 39. */
  const AVG = {
    2020: { pnw: [222.32, 269.49, 329.12], us: [222.44, 261.83, 310.59] },
    air: { pnw: [201.97, 242.64, 293.96], us: [188.50, 220.81, 261.51] },
    plain: { pnw: [185.87, 217.08, 268.26], us: [174.55, 199.04, 240.22] }
  };
  /* GCCA band A ceilings, kg CO2e per m³, at 20, 25 and 30 MPa: the listed strength at or below 3,000, 4,000 and 5,000 psi */
  const BAND_A = [68, 75, 83], M3_PER_YD3 = .764555;
  const DIESEL = 10.21, TON_MILE = .186, IN_A3 = .3;   /* EPA 2025: kg CO2 per gallon, and per short ton-mile by truck. NSF 1112-26: share of mixer truck fuel counted in A3 */
  const MINIMUM = { nonstructural: 30, structural: 15 };

  const boxes = [...form.querySelectorAll('input[type=number]')], start = new Map(boxes.map(b => [b, b.value]));
  const say = n => n.toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const nameOf = b => b.closest('label').firstChild.textContent.trim();
  const optional = b => b.id === 'cmA_epd' || b.id === 'cmB_epd';
  const wanted = b => !b.closest('[hidden]');
  const broken = b => wanted(b) && (b.validity.badInput || (optional(b) && b.value === '' ? false : !Number.isFinite(b.valueAsNumber) || !b.validity.valid));

  const parts = (r, v) => {
    const freight = v('tons') * v(`${r}_miles`) * TON_MILE;
    if (r === 'cmA') {
      const fuel = v('cmA_trip') / v('cmA_mpg') / v('cmA_load') * DIESEL, inA3 = $('cmA_mix').value === 'truck' ? fuel * IN_A3 : 0;
      return { rows: [['Ingredients (A1)', v('cmA_a1')], ['Freight to the plant (A2)', freight], ['Plant energy (A3)', v('cmA_plant')], ['Mixer truck’s mixing share (A3)', inA3]], a4: fuel - inA3 };
    }
    return { rows: [['Ingredients (A1)', v('cmB_a1')], ['Freight to the jobsite (A2)', freight], ['Drying, bagging and packaging', v('cmB_prep')], ['Mobile plant and lifting (A3)', v('cmB_fuel') * DIESEL], ['Bringing the plant to site (A3)', v('cmB_mob') * DIESEL / v('cmVol')]], a4: 0 };
  };

  const judge = (r, v, limit, band) => {
    const p = parts(r, v), epd = $(`${r}_epd`).valueAsNumber, own = Number.isFinite(epd);
    const total = own ? epd : p.rows.reduce((s, x) => s + x[1], 0);
    const novel = $(`${r}_novel`).checked, proof = $(`${r}_proof`).value;
    const enough = v('cmVol') >= MINIMUM[$('cmUse').value];
    const under = total <= limit, near = total <= band;
    const one = under && novel && proof !== 'none', two = near && proof === 'epd';
    const state = !enough || !(under || near) ? 'no' : one || two ? 'yes' : 'open';
    return { ...p, total, own, novel, proof, enough, under, near, one, two, state };
  };

  const WORDS = { yes: 'Meets the tests you entered', no: 'Doesn’t meet the tests', open: 'Under the limit, more needed' };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  const draw = (r, x, limit, band, average, top) => {
    const box = $(`${r}_out`); box.dataset.state = x.state;
    $(`${r}_state`).textContent = WORDS[x.state];
    $(`${r}_total`).textContent = say(x.total);
    const gap = (1 - x.total / average) * 100;
    $(`${r}_gap`).textContent = `${say(Math.abs(gap))}% ${gap >= 0 ? 'below' : 'above'} the average you chose${x.own ? '. From the EPD total you entered' : ''}`;
    $(`${r}_bar`).style.width = `${Math.min(100, x.total / top * 100)}%`;
    $(`${r}_mark`).style.left = `${limit / top * 100}%`;
    const need = MINIMUM[$('cmUse').value], use = $('cmUse').value;
    const tests = [
      [x.enough, `${need} yd³ or more of ${use} concrete`],
      [x.under || x.near, x.near ? `Within GCCA band A, ${say(band)} or less` : `${say(limit)} or less, 20% below average`],
      /* band A (Option 2) doesn't ask for a new material */
      [x.near && x.proof === 'epd' ? true : x.novel ? true : null, x.near && x.proof === 'epd' ? 'New material not required on Option 2' : 'A new material or manufacturing process'],
      [x.proof !== 'none' ? true : null, 'Whole-mix carbon record for this route']
    ];
    $(`${r}_tests`).replaceChildren(...tests.map(([ok, text]) => {
      const li = el('li', ok === null ? 'open' : ok ? 'yes' : 'no'); li.append(el('b', '', ok === null ? 'Missing' : ok ? 'Yes' : 'No'), document.createTextNode(` ${text}`)); return li;
    }));
    const row = (a, b, cls) => { const tr = el('tr', cls), th = el('th', '', a); th.scope = 'row'; tr.append(th, el('td', '', b)); return tr; };
    $(`${r}_rows`).replaceChildren(
      ...(x.own ? [row('Production total from your EPD (A1–A3)', say(x.total), 'sum')] : [...x.rows.map(([a, b]) => row(a, say(b))), row('Counted by the credit (A1–A3)', say(x.total), 'sum')]),
      row('Delivery to the jobsite (A4), not counted', r === 'cmB' ? 'None' : say(x.a4)));
  };

  const headline = (a, b) => {
    const s = a.state + b.state;
    if (!a.enough) return 'Neither route qualifies: there isn’t enough concrete.';
    if (s === 'yesyes') return 'Both routes meet the tests you entered.';
    if (s === 'nono') return 'Neither route meets the carbon limit.';
    if (s === 'openopen') return 'Both routes are under the carbon limit. Neither has everything else the credit needs.';
    if (a.state === 'no' || b.state === 'no') {
      const [good, name, other] = a.state === 'no' ? [b, 'on-site batching', 'Ready-mix'] : [a, 'ready-mix', 'On-site batching'];
      return good.state === 'yes' ? `Only ${name} meets the tests you entered.` : `Only ${name} is under the carbon limit, but it still needs the items marked missing. ${other} is over.`;
    }
    return `${a.state === 'yes' ? 'Ready-mix meets the tests you entered. On-site batching' : 'On-site batching meets the tests you entered. Ready-mix'} is under the limit but still needs the items marked missing.`;
  };

  const update = () => {
    $('cmOwnBox').hidden = $('cmRegion').value !== 'own'; $('cmEdBox').hidden = $('cmRegion').value === 'own';
    for (const b of boxes) b.setAttribute('aria-invalid', String(broken(b)));
    const bad = boxes.find(b => wanted(b) && broken(b));
    $('cmResults').hidden = !!bad;
    if (bad) {
      const details = bad.closest('details'), route = bad.id.startsWith('cmA') ? ' for ready-mix' : bad.id.startsWith('cmB') ? ' for on-site batching' : '';
      if (details) details.open = true;
      $('cmSay').textContent = `Check “${nameOf(bad)}”${route}. Enter a number from ${(+bad.min).toLocaleString('en-US')} to ${(+bad.max).toLocaleString('en-US')}.`;
      return;
    }
    const v = id => id === 'tons' ? $('cmTons').valueAsNumber : $(id).valueAsNumber;
    const psi = $('cmPsi').selectedIndex, region = $('cmRegion').value;
    const average = region === 'own' ? v('cmOwn') : AVG[$('cmEd').value][region][psi];
    const limit = average * .8, band = BAND_A[psi] * M3_PER_YD3;
    const a = judge('cmA', v, limit, band), b = judge('cmB', v, limit, band), top = Math.max(a.total, b.total, limit) * 1.12;
    draw('cmA', a, limit, band, average, top); draw('cmB', b, limit, band, average, top);
    $('cmLimit').textContent = `Limit: ${say(limit)} kg CO₂e per yd³, which is 20% below an average of ${say(average)}. The black line on each bar marks it.`;
    $('cmSay').textContent = headline(a, b);
  };

  /* Each example starts from the page's own numbers, then changes only what its name says */
  const CASES = { same: {}, far: { cmB_miles: 300 }, plant: { cmA_trip: 120 }, binder: { cmA_a1: 230 } };
  const picks = [...form.querySelectorAll('[data-case]')];
  const press = on => { for (const b of picks) b.setAttribute('aria-pressed', String(b === on)); };
  for (const p of picks) p.addEventListener('click', () => {
    for (const [b, value] of start) b.value = value;
    for (const s of form.querySelectorAll('select')) s.selectedIndex = [...s.options].findIndex(o => o.defaultSelected) < 0 ? 0 : [...s.options].findIndex(o => o.defaultSelected);
    for (const c of form.querySelectorAll('input[type=checkbox]')) c.checked = c.defaultChecked;
    for (const [id, value] of Object.entries(CASES[p.dataset.case])) $(id).value = value;
    press(p); update();
  });
  form.addEventListener('input', () => { press(null); update(); });
  form.addEventListener('submit', e => e.preventDefault());
  form.hidden = false;
  update();
})();
