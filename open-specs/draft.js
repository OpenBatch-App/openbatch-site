/* OpenSpecs (/open-specs/): turns the choices on the page into a draft section. No page code here, so tools/openspecs.test.mjs can test it.
   The limits are the exposure class requirements of ACI 318-25 and ACI 318-19(22), as set out in NRMCA 2PE004-26 (Appendix A) and in NRMCA's
   guide to selecting exposure classes (2023). Check both again when ACI 318 changes. The clauses are our own wording.
   Anything the visitor hasn't decided stays in [brackets] and is listed under "Still to decide". */
((root, make) => { if (typeof module === 'object' && module.exports) module.exports = make(); else root.OBSpecDraft = make(); })(typeof self === 'object' ? self : this, () => {
  'use strict';
  const CODES = { 25: 'ACI CODE-318-25', 19: 'ACI CODE-318-19(22)' };
  /* FD is our own key for "freezes, often wet, gets deicing salt": class F3 in ACI 318-19, class F2 in ACI 318-25 */
  const OPTIONS = {
    f: [['F0', 'No freezing'], ['F1', 'Freezes, rarely wet'], ['F2', 'Freezes, often wet'], ['FD', 'Freezes, often wet, gets deicing salt']],
    s: [['S0', 'Little or none'], ['S1', 'Moderate, or seawater'], ['S2', 'Severe'], ['S3', 'Very severe']],
    w: [['W0', 'Stays dry'], ['W1', 'Gets wet'], ['W2', 'Gets wet, must resist water passing through']],
    c: [['C0', 'Dry or protected'], ['C1', 'Damp, no salt'], ['C2', 'Damp, with salt or seawater']]
  };
  const LIMITS = { F0: [0, 2500], F1: [.55, 3500], F2: [.45, 4500], F3: [.4, 5000], S0: [0, 2500], S1: [.5, 4000], S2: [.45, 4500], S3: [.45, 4500], W0: [0, 2500], W1: [0, 2500], W2: [.5, 4000], C0: [0, 2500], C1: [0, 2500], C2: [.4, 5000] };
  const AIR = { '3/8': [6, 7.5], '1/2': [5.5, 7], '3/4': [5, 6], 1: [4.5, 6], '1-1/2': [4.5, 5.5] };
  const CHLORIDE = { C0: 1, C1: .3, C2: .15 };
  const num = n => Number(n).toLocaleString('en-US');

  /* one concrete class: what the exposure classes ask for, and what is still open */
  const limits = (k, code) => {
    const f = k.f === 'FD' ? (code === '19' ? 'F3' : 'F2') : k.f, classes = [f, k.s, k.w, k.c], plain = k.steel === 'none';
    const each = classes.filter(Boolean).map(x => x === 'F3' && plain ? [.45, 4500] : x === 'C2' && plain ? [0, 2500] : LIMITS[x]);
    const caps = each.map(l => l[0]).filter(Boolean), open = classes.some(x => !x) || !k.steel;
    const air = !k.f || (k.f !== 'F0' && !k.agg) ? null : k.f === 'F0' ? 0 : (AIR[k.agg] || AIR['3/4'])[k.f === 'F1' ? 0 : 1];
    return { f, classes, open, wcm: caps.length ? Math.min(...caps) : 0, psi: Math.max(2500, ...each.map(l => l[1])), air, chloride: plain ? 0 : k.steel === 'pre' ? .06 : k.c ? CHLORIDE[k.c] : null };
  };

  /* d: { code, codeSure, kind: 'building' | 'paving', project, carbon: 'epd' | 'budget' | 'class', goal2030, newer, trial, onsite, shrink, classes: [{ name, psi, age, agg, f, s, w, c, steel }] } */
  const draft = d => {
    const code = d.code === '19' ? '19' : '25', C = CODES[code], paving = d.kind === 'paving', out = [], todo = [];
    const need = (who, what) => { if (!todo.some(t => t.what === what)) todo.push({ who, what }); };
    const h = text => out.push({ type: 'h', text }), a = text => out.push({ type: 'a', text }), p = text => out.push({ type: 'p', text }), sub = text => out.push({ type: 'sub', text });
    let part = 0, art = 0, item = 0;
    const PART = t => { part++; art = 0; h(`PART ${part} – ${t}`); }, ART = t => { art++; item = 0; a(`${part}.${art} ${t}`); };
    const P = t => { p(`${String.fromCharCode(65 + item++)}. ${t}`); }, S = list => list.forEach((t, i) => sub(`${i + 1}. ${t}`));
    const rows = d.classes.map((k, i) => ({ k, id: String.fromCharCode(65 + i), name: (k.name || '').trim() || `[use ${i + 1}]`, l: limits(k, code) }));
    const any = test => rows.some(test);
    const freezes = any(r => r.k.f && r.k.f !== 'F0'), sulfate = rows.filter(r => r.k.s && r.k.s !== 'S0'), wet = any(r => r.k.w && r.k.w !== 'W0'), later = any(r => +r.k.age > 28), f3 = any(r => r.l.f === 'F3');

    if (!d.codeSure) need('engineer', 'Confirm which edition of ACI 318 the building code uses. This draft assumes ' + C + '.');
    need('architect', 'Add the edition the local building code adopts to each standard listed in 1.2.');
    for (const r of rows) {
      const at = `Class ${r.id} (${r.name})`;
      if (/^\[use/.test(r.name)) need('architect', `Say where Class ${r.id} is used.`);
      const undecided = [['f', 'freezing'], ['s', 'sulfate'], ['w', 'water'], ['c', 'corrosion']].filter(([x]) => !r.k[x]).map(x => x[1]);
      if (undecided.length) need('engineer', `${at}: choose the ${undecided.join(', ').replace(/, ([^,]*)$/, ' and $1')} exposure.`);
      if (!r.k.steel) need('engineer', `${at}: say what steel is in it. The chloride limit depends on it.`);
      if (!r.k.age) need('engineer', `${at}: say when the strength is needed. That sets the test age.`);
      if (!r.k.agg) need('engineer', `${at}: choose the largest aggregate size, with the producer.`);
      if (!(+r.k.psi > 0)) need('engineer', `${at}: set the specified strength.`);
      else if (+r.k.psi < r.l.psi) need('engineer', `${at}: ${num(r.k.psi)} psi is below the ${num(r.l.psi)} psi its exposure calls for. Raise the strength, or check the exposure.`);
      if (r.k.f === 'FD' && r.k.c && r.k.c !== 'C2' && r.k.steel !== 'none') need('engineer', `${at}: deicing salt also reaches the steel. Check whether its corrosion class should be C2.`);
      if (r.k.s === 'S1' && r.k.c && r.k.c !== 'C2' && r.k.steel !== 'none') need('engineer', `${at}: if the sulfate comes from seawater, the corrosion class is C2.`);
    }
    if (paving) need('engineer', 'ACI 318 is written for structural concrete. Confirm that its exposure classes are the right basis for this pavement, and set the thickness, joints and any flexural strength in the pavement design.');

    PART('GENERAL');
    ART('SUMMARY');
    P(`This Section covers the concrete itself for ${paving ? 'exterior pavement and walks' : 'cast-in-place work'}: materials, mixtures, production, submittals and acceptance testing.`);
    P(paving ? 'Subgrade, thickness, joints, reinforcement, finishing and curing are specified in [other articles or Sections].' : 'Forms, reinforcement, joints, vapor retarders, finishing and curing are specified in [other articles or Sections].');
    need('architect', 'Point to where forms, steel, joints, finishing and curing are specified. This draft doesn’t cover them.');
    ART('REFERENCE STANDARDS');
    P('Use the edition of each standard adopted by the building code or, where the code gives none, the edition listed here [add editions].');
    S(['ACI SPEC-301, Specifications for Concrete Construction.', `ASTM ${[...new Set(['C31', 'C33', 'C39', 'C94', 'C138', 'C143', 'C150', 'C172', 'C231', 'C494', 'C595', 'C618', 'C989', 'C1064', 'C1077', 'C1157', 'C1240', 'C1602', 'C1697', 'C1866', 'C1912', 'C1945', ...(freezes ? ['C260'] : []), ...(d.onsite ? ['C685'] : []), ...(d.shrink ? ['C157'] : []), ...(wet ? ['C1260', 'C1293', 'C1567', 'C1778'] : []), ...(sulfate.length ? ['C1012'] : []), ...(rows.some(r => r.l.chloride !== 0) ? ['C1218'] : [])])].sort((x, y) => x.slice(1) - y.slice(1)).join(', ')}.`, 'ISO 14025 and ISO 21930, for environmental product declarations.']);
    ART('PREINSTALLATION MEETING');
    P('Meet at least [14] days before the first placement. Include the Contractor, placing foreman, concrete producer, testing agency, Architect and Engineer.');
    P('Agree on placement method and rate, who may adjust a load and how, weather limits, sampling location, first-day care of test cylinders, and who receives reports.');
    ART('SUBMITTALS');
    P('For each concrete mixture, before placement, submit:');
    S(['Mixture name, the class it serves and where it will be placed.', 'Type, source and applicable standard for each cementitious material, aggregate, admixture and fiber.', 'Field test records or trial batch results showing the required average strength at the specified age, following ACI SPEC-301.', 'Evidence for each durability requirement in the class schedule.', 'Target slump or slump flow, chosen by the Contractor and the producer, and the placement method.', 'The time limit for discharge proposed by the Contractor and the producer, and how the mixture was shown to stay workable for that long.', 'Water that may be added at the site, if any, and how the delivery ticket shows it.', 'Expected changes for hot and cold weather, and the size of change that would call for a new submittal.']);
    P('Submit a product-specific Type III environmental product declaration (EPD) for each mixture, covering life-cycle stages A1 to A3, independently verified and in date.');
    if (d.carbon === 'budget') P('Submit a running total of concrete GWP: for each mixture, multiply the volume by the GWP in its EPD, then add the results. Update it [monthly].');

    PART('PRODUCTS');
    ART('PERFORMANCE REQUIREMENTS');
    P('Provide concrete that meets the class schedule in 2.5. Proportions are the producer’s responsibility unless a limit is stated here.');
    P(`[Engineer to confirm: this Section sets no minimum cement content, and no limit on the percentage of supplementary cementitious materials${f3 ? ' except where stated for exposure class F3' : ''}.]`);
    need('engineer', 'Confirm the bracketed statement in 2.1 about limits on the mixture. If a class needs one, state it there with its reason.');
    ART('CONCRETE CARBON FOOTPRINT');
    if (d.carbon === 'budget') {
      P('The total GWP of all concrete supplied under this Section, stages A1 to A3, shall not exceed [____] kg CO₂e.');
      P('One mixture may exceed its share if the total stays within the budget.');
      P('Base the budget and the EPDs on the same version of the concrete product category rules.');
      need('owner', 'Set the carbon goal. The design team can turn it into a budget from estimated volumes and a current regional benchmark.');
    } else if (d.carbon === 'class') {
      P('The GWP of each mixture, stages A1 to A3, shall not exceed the limit for its class in the schedule.');
      P('Base the limits and the EPDs on the same version of the concrete product category rules.');
      need('engineer', 'Set a GWP limit for each class from a current regional benchmark at the same strength, and ask local producers whether they can meet it.');
    } else P('Report the GWP of each mixture from its EPD. This Section sets no limit.');
    if (d.goal2030) {
      P('Project goal, adopted by the Owner from Architecture 2030’s voluntary embodied carbon challenge: a total GWP for [all the concrete, or the whole project] at least [45] percent below [baseline and its date], stages A1 to A3.');
      P('The goal guides the choice of mixtures. It does not change any strength, exposure or durability requirement, and is not a condition of acceptance unless this Section says so.');
      need('owner', 'Adopt the Architecture 2030 goal, and choose its scope. The challenge covers whole buildings and infrastructure, and concrete is one part.');
      need('engineer', 'Name the baseline for the Architecture 2030 goal and its date. The challenge says “industry average today” and doesn’t name a dataset.');
    }
    ART('CEMENTITIOUS MATERIALS');
    P('Provide any of the following, alone or together:');
    S([`Hydraulic cement: ASTM C150, ASTM C595 or ASTM C1157.${paving ? '' : ' Types IS (>70) and IT (S>70) are not permitted in structural concrete without the Engineer’s and the building official’s approval.'}`, 'Coal ash: ASTM C618.', 'Slag cement: ASTM C989.', 'Natural pozzolan, including calcined clay: ASTM C1945.', 'Ground-glass pozzolan: ASTM C1866.', 'Silica fume: ASTM C1240.', 'Blended supplementary cementitious materials: ASTM C1697.', 'Other supplementary cementitious materials: ASTM C1912.']);
    if (sulfate.length) {
      P('Where the schedule gives a sulfate exposure class, provide sulfate-resisting cementitious materials:');
      const kinds = new Set(sulfate.map(r => r.k.s)), t = [];
      if (kinds.has('S1')) t.push('Class S1: ASTM C150 Type II, ASTM C595 with the (MS) designation, or ASTM C1157 Type MS.');
      if (kinds.has('S2')) t.push('Class S2: ASTM C150 Type V, ASTM C595 with the (HS) designation, or ASTM C1157 Type HS. Do not use calcium chloride.');
      if (kinds.has('S3')) t.push('Class S3: a Class S2 cement plus pozzolan or slag cement, in at least the amount shown by test or service record to improve sulfate resistance. Do not use calcium chloride.');
      t.push(`Other combinations are acceptable when ASTM C1012 results meet the expansion limits ${C} gives for the class.`);
      S(t); need('engineer', 'Base the sulfate class on soil and water tests from the site.');
    }
    if (f3) P('For exposure class F3, limit the share of total cementitious material to 25 percent coal ash or pozzolan, 50 percent slag cement, 10 percent silica fume, 35 percent coal ash or pozzolan plus silica fume, and 50 percent for all of them together.');
    if (d.newer) {
      P('A cementitious material outside the standards above may be proposed. Submit, at least [90] days before it is needed:');
      S(['Composition by type, source, quality control plan and safety data sheet.', 'Results under ASTM C1157 or ASTM C1912, whichever applies, and the reason if neither does.', 'Strength of the proposed concrete at [3], [7], [28], [56] and [90] days.', 'Test evidence for each exposure class in which it will be used, plus setting time and shrinkage.', 'Records of earlier placements: where, when, weather, finish and performance since.', 'Its EPD, or a date when one is expected.']);
      P('Do not place the material in the Work until the Engineer accepts it in writing and, where the building code requires it, the building official approves it.');
      need('engineer', 'Decide which members may use a newer cementitious material, and talk to the building official early.');
      need('owner', 'Agree that a newer material may be proposed, and who pays for its extra testing.');
    }
    ART('OTHER MATERIALS');
    P('Aggregates: ASTM C33, or local aggregate with a documented record of good service.');
    if (wet) P('Where the schedule gives class W1 or W2, show that alkali-silica reaction is controlled, following ASTM C1778. Submit one of: aggregate expansion of 0.04 percent or less at one year (ASTM C1293); aggregate expansion of 0.10 percent or less at 14 days (ASTM C1260); or 0.10 percent or less at 14 days for the aggregate with the proposed cementitious materials (ASTM C1567).');
    P('Water: ASTM C1602.');
    P(`Admixtures: ASTM C494${freezes ? ', and ASTM C260 for air entrainment' : ''}. Do not add calcium chloride to concrete that contains steel.`);
    ART('CONCRETE CLASS SCHEDULE');
    P(`Exposure classes are those of ${C}. The strength and w/cm requirements for each class are given here in full.`);
    const head = ['Class', 'Where used', 'Strength, psi', 'Test age, days', 'Exposure classes', 'Max w/cm', 'Air, % (±1.5)', 'Largest aggregate, in.', 'Max chloride, %', ...(d.carbon === 'class' ? ['Max GWP, kg CO₂e/yd³'] : [])];
    out.push({ type: 'table', head, wide: [.7, 1.9, 1, .75, 1.25, .95, .95, 1.3, 1.1, 1.1].slice(0, head.length), rows: rows.map(r => [r.id, r.name, +r.k.psi > 0 ? num(r.k.psi) : '[____]', r.k.age ? String(r.k.age) : '[____]', r.l.classes.map((x, i) => x || `[${'FSWC'[i]}?]`).join(', '),
      r.l.open ? (r.l.wcm ? `${r.l.wcm.toFixed(2)} [confirm]` : '[pending]') : r.l.wcm ? r.l.wcm.toFixed(2) : 'None', r.l.air === null ? '[pending]' : r.l.air ? String(r.l.air) : 'Not required', r.k.agg || '[____]', r.l.chloride === null || !r.k.steel ? '[pending]' : r.l.chloride ? r.l.chloride.toFixed(2) : 'No limit', ...(d.carbon === 'class' ? ['[____]'] : [])]) });
    P('Chloride is water-soluble chloride, as a percentage of cementitious material by mass, by calculation or ASTM C1218.');
    if (freezes) P('Air may be 1 percentage point lower where the specified strength is 5,000 psi or more. Do not entrain air in floors that get a hard-troweled finish.');
    if (later) P('Where the test age is later than 28 days, submit the strength expected at form removal, post-tensioning, loading and opening to traffic.');
    if (later) need('engineer', 'Check the later test ages against form removal, loading and the schedule.');
    if (d.shrink) { P('For [classes], submit ASTM C157 results showing length change of [____] percent or less after 7 days of moist curing and 21 days of drying. This qualifies the mixture and is not a site acceptance test.'); need('engineer', 'Choose which classes need the shrinkage limit, and the limit.'); }
    ART('PRODUCTION');
    if (d.onsite) { P('Concrete may be made at a ready-mix plant or at the project site.'); S(['Ready-mixed, and batched by mass at the site: ASTM C94.', 'Volumetric batching and continuous mixing: ASTM C685.', 'Before first use of a site plant, submit its calibration record, how aggregate moisture is measured and corrected, and three consecutive batches that meet the class requirements.']); }
    else P('Ready-mixed concrete: ASTM C94, from a plant certified by NRMCA, a state transportation department or an equivalent program.');

    PART('EXECUTION');
    if (d.trial) {
      ART('TRIAL PLACEMENT');
      P(`Before the first placement of [each mixture new to the crew], place at least [3] cubic yards ${paving ? 'as a slab of the specified thickness and finish' : 'in a mockup that represents the work'}, with the same crew, equipment and producer.`);
      P('Record batch weights, water added, slump, air, temperature, weather, setting time, finishing times, the finish and strength at each test age.');
      P('Do not start production placement until the Architect and the Engineer accept the results. An accepted trial [may] [may not] remain in the Work.');
      need('architect', 'Say where the trial placement goes, how large it is and whether it may stay.');
    }
    ART('DELIVERY AND PLACEMENT');
    P('Discharge within the time limit accepted in the submittal, while the concrete can still be placed without adding more water than the ticket allows.');
    P('Add water only up to the amount shown on the delivery ticket, following ASTM C94. Record it on the ticket.');
    P('For hot and cold weather, comply with ACI SPEC-301.');
    ART('FIELD QUALITY CONTROL');
    P('The Owner will engage a testing agency that meets ASTM C1077, with technicians certified by ACI for field testing.');
    P('Sample each class at the truck or mixer discharge, following ASTM C172, at least once a day, once for each 150 cubic yards and once for each 5,000 square feet of slab or wall.');
    P('For each sample, test slump (ASTM C143), air (ASTM C231), temperature (ASTM C1064) and density (ASTM C138). Make at least two cylinders for each test age (ASTM C31).');
    P('The Contractor shall provide a secure curing box and power for cylinders. The testing agency shall keep and report the temperature record for the initial curing period.');
    P('Strength is accepted at the age in the schedule, not earlier. It is satisfactory when both are true:');
    S(['The average of every three tests in a row equals or exceeds the specified strength.', 'No test falls below it by more than 500 psi, or by more than 10 percent where the specified strength is over 5,000 psi.']);
    P('Earlier tests are for information only. Send each report to the Owner, Architect, Engineer, Contractor and producer within 48 hours.');
    out.push({ type: 'end', text: 'END OF SECTION' });
    return { number: paving ? '32 13 13' : '03 30 00', title: paving ? 'CONCRETE PAVING' : 'CAST-IN-PLACE CONCRETE', project: (d.project || '').trim(), code: C, blocks: out, todo };
  };

  const NOTE = 'Draft for review, made with OpenSpecs by OpenBatch. The design professionals responsible for the project check, complete and approve it. Exposure limits follow ACI 318 as published by NRMCA. OpenSpecs is independent, and is not affiliated with or endorsed by ACI, NRMCA or any other organization named. Delete this note and the list below before issue.';
  /* the same draft as plain paragraphs, for the Word file and the clipboard */
  const flat = r => [{ type: 'title', text: `SECTION ${r.number} – ${r.title}` }, ...(r.project ? [{ type: 'p0', text: `Project: ${r.project}` }] : []), { type: 'note', text: NOTE }, ...(r.todo.length ? [{ type: 'note', text: 'Still to decide:' }, ...r.todo.map(t => ({ type: 'todo', text: `${WHO[t.who]}: ${t.what}` }))] : []), ...r.blocks];
  const WHO = { owner: 'Owner', architect: 'Architect', engineer: 'Engineer' };
  const text = r => flat(r).map(b => b.type === 'table' ? [b.head, ...b.rows].map(c => c.join('\t')).join('\n') : (b.type === 'h' || b.type === 'a' || b.type === 'end' ? '\n' : '') + (b.type === 'sub' ? '    ' : b.type === 'todo' ? '- ' : '') + b.text).join('\n') + '\n';
  return { CODES, OPTIONS, WHO, limits, draft, flat, text };
});
