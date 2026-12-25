// Fictional sample records for the resettable demo. Nothing here is a project record.
// Times are relative to the moment the demo is created, so the clocks read like a live pour.

export function sampleEntries(now = Date.now()) {
  const iso = m => new Date(now + m * 60e3).toISOString();
  const tz = 'America/Los_Angeles';
  const who = (name, role) => ({ userId: 'demo-' + role, name, role });
  const lead = who('Sample crew lead', 'crew_lead'), tech = who('Sample field tech', 'field_tech'), plant = who('Sample plant operator', 'plant'), lab = who('Sample lab tech', 'lab');
  const base = (kind, id, by, eventAt, extra) => ({ id, kind, projectId: 'demo-project', createdBy: by, eventAt, enteredAt: eventAt, source: 'field', ...extra });
  const E = [];
  E.push(base('project', 'demo-project', lead, iso(-200), { name: 'Phase II sample project (fictional)', tz, units: 'US' }));
  E.push(base('pour', 'demo-pour-b', lead, iso(-200), { name: 'Sample pour B · roadway section', pourCode: 'SAMPLE-B', siteAddress: 'Sample site (fictional)', crewLead: 'Sample crew lead', testingLab: 'Sample testing lab', crewSize: 6, producer: 'Sample ready-mix plant', mixId: 'Sample mix rev C', baseCondition: 'Compacted crushed rock, damp', equipment: 'Vibratory screed, bull float', date: iso(-200), deliveryMode: 'ready-mix', mixRevision: 'Sample mix rev C (fictional)', referenceMix: 'Conventional Type IL ready-mix, 4,000 psi (sample)', state: 'draft' }));
  E.push(base('area', 'demo-area-b', lead, iso(-200), { pourId: 'demo-pour-b', code: 'A', name: 'Roadway section B', areaFt2: 1900, thicknessIn: 5, finishMethod: 'Broom' }));
  const loads = [
    ['demo-load-t1', 'Truck 1', 'TK-10441', 'B-0712-01', -81, 'ticket'],
    ['demo-load-t2', 'Truck 2', 'TK-10442', 'B-0712-02', -51, 'ticket'],
    ['demo-load-t3', 'Truck 3', 'TK-10443', 'B-0712-03', -18, 'ticket'],
  ];
  for (const [id, truck, ticket, batch, w, src] of loads)
    E.push(base('load', id, plant, iso(w), { pourId: 'demo-pour-b', truckId: truck, tripNo: 1, ticketId: ticket, batchId: batch, yd3: 10, water: { at: iso(w), source: src, tz } }));
  const ev = (id, load, type, m, by, areaId = null) => E.push(base('event', id, by, iso(m), { pourId: 'demo-pour-b', loadId: load, areaId, type }));
  ev('demo-ev-1', 'demo-load-t1', 'arrival', -47, lead);
  ev('demo-ev-2', 'demo-load-t1', 'discharge_start', -40, tech);
  ev('demo-ev-3', 'demo-load-t1', 'placement_start', -37, lead, 'demo-area-b');
  ev('demo-ev-4', null, 'screed', -23, lead, 'demo-area-b');
  E[E.length - 1].loadIds = ['demo-load-t1'];
  ev('demo-ev-5', 'demo-load-t1', 'discharge_end', -26, tech);
  ev('demo-ev-6', 'demo-load-t2', 'arrival', -19, lead);
  ev('demo-ev-7', 'demo-load-t2', 'discharge_start', -12, tech);
  ev('demo-ev-8', 'demo-load-t2', 'placement_start', -11, lead, 'demo-area-b');
  E.push(base('addition', 'demo-add-1', lead, iso(-42), { pourId: 'demo-pour-b', loadId: 'demo-load-t1', material: 'water', product: 'Site water to bring slump up', amount: '5', unit: 'gal', revolutions: 30, approvedBy: 'Sample field lead', operator: 'Sample driver' }));
  E.push(base('sample', 'demo-sa-1a', tech, iso(-39), { pourId: 'demo-pour-b', loadId: 'demo-load-t1', areaId: 'demo-area-b', sampleId: '1-1A', where: 'middle', afterAddition: 1, organization: 'Testing lab', technician: 'Sample field tech' }));
  const rd = (id, load, type, value, unit, src, by, m, point, method, no) => E.push(base('reading', id, by, iso(m), { pourId: 'demo-pour-b', loadId: load, type, value, unit, sourceLabel: src, samplingPoint: point, method, ...(load ? { sampleId: 'demo-sa-1a', readingNo: no || 1 } : {}) }));
  rd('demo-rd-1', 'demo-load-t1', 'slump', '5.5', 'in', 'Crew · Crew lead', lead, -39, 'Discharge, middle third', 'ASTM C143');
  rd('demo-rd-2', 'demo-load-t1', 'slump', '6.0', 'in', 'Testing lab · Field technician', tech, -35, 'Discharge, middle third', 'ASTM C143', 2);
  rd('demo-rd-3', 'demo-load-t1', 'air', '5.2', '%', 'Testing lab · Field technician', tech, -34, 'Discharge, middle third', 'ASTM C231');
  rd('demo-rd-4', 'demo-load-t1', 'conc_temp', '58', '°F', 'Testing lab · Field technician', tech, -34, 'Discharge, middle third', 'ASTM C1064');
  rd('demo-rd-5', null, 'amb_temp', '44', '°F', 'Crew · Crew lead', lead, -40, 'Site, shade', 'Thermometer');
  E.push(base('env', 'demo-env-1', lead, iso(-40), { pourId: 'demo-pour-b', ambientF: 44, rh: 72, windMph: 6, surfaceF: 41, concF: 58, rain: 'None', protection: 'Blankets on site', instrument: 'Handheld weather meter (sample)' }));
  for (const [id, t, l] of [['demo-tk-1', 'TK-10441', 'demo-load-t1'], ['demo-tk-2', 'TK-10442', 'demo-load-t2'], ['demo-tk-3', 'TK-10443', 'demo-load-t3']])
    E.push(base('ticket', id, plant, iso(-81), { pourId: 'demo-pour-b', loadId: l, ticketNo: t, yd3: 10, waterAddedGal: '', admixtures: 'None recorded', fiber: 'Per mix', binderLot: 'A-1187', ocr: 'none' }));
  E.push(base('lot', 'demo-lot-1', plant, iso(-81), { pourId: 'demo-pour-b', material: 'Binder (sample)', supplier: 'Sample supplier', lotNo: 'A-1187', epdId: '', epdMatch: 'open' }));
  E.push(base('issue', 'demo-issue-1', tech, iso(-30), { pourId: 'demo-pour-b', no: 1, status: 'open', linkedIds: ['demo-rd-1', 'demo-rd-2'], origin: 'Sheet 2, slump', reason: 'Truck 1 slump read two ways; both kept', original: { value: '5.5', unit: 'in', source: 'Crew lead' }, competing: { value: '6.0', unit: 'in', source: 'Field technician' }, owner: 'Sample reviewer', due: '' }));
  E.push(base('volume', 'demo-vol-b', lead, iso(-5), { pourId: 'demo-pour-b', delivered: '', returned: '', wasted: '', sampled: '', measuredYield: '', explanation: '' }));
  const sp = (n, label, type, dims, age, fiber) => E.push(base('specimen', 'demo-sp-' + n, tech, iso(-33), { pourId: 'demo-pour-b', loadId: 'demo-load-t1', areaId: 'demo-area-b', label, sampleId: 'demo-sa-1a', cureType: 'field', type, dims, castAt: iso(-33), nominalAgeDays: age, method: type === 'cylinder' ? 'ASTM C39' : type === 'beam' ? 'ASTM C78' : 'ASTM C157', technician: 'Sample field tech', curing: 'Initial field cure, then lab moist room', storage: 'Insulated cure box', labDest: 'Testing lab (sample)', fiber }));
  [7, 7, 28, 28, 56, 56].forEach((a, i) => sp('CYL-0' + (i + 1), '1-1A-' + (i + 1), 'cylinder', '4 × 8 in', a, 'none'));
  sp('BEAM-01', '1-1A-7', 'beam', '6 × 6 × 21 in', 14, 'unknown');
  sp('PRISM-01', '1-1A-8', 'prism', '3 × 3 × 11.25 in', 56, 'none');
  for (const s of E.filter(e => e.kind === 'specimen')) E.push(base('custody', 'demo-cu-' + s.id.slice(8), tech, s.castAt, { specimenId: s.id, step: 'cast', note: 'Cast at discharge' }));
  // An earlier fictional pour with a late break, so tested ages can be seen.
  E.push(base('pour', 'demo-pour-a', lead, iso(-59 * 1440), { name: 'Sample pour A · earlier test panel', date: iso(-59 * 1440), deliveryMode: 'site-batch', mixRevision: 'Sample mix rev B (fictional)', referenceMix: '', state: 'submitted' }));
  E.push(base('area', 'demo-area-a', lead, iso(-59 * 1440), { pourId: 'demo-pour-a', name: 'Test panel A', areaFt2: 120, thicknessIn: 5, finishMethod: 'Broom' }));
  E.push(base('load', 'demo-load-a1', plant, iso(-59 * 1440), { pourId: 'demo-pour-a', truckId: 'Batch 1', tripNo: 1, ticketId: '', batchId: 'SB-A-01', yd3: 2, water: { at: iso(-59 * 1440), source: 'observed', tz } }));
  E.push(base('sample', 'demo-sa-a1', tech, iso(-59 * 1440 + 25), { pourId: 'demo-pour-a', loadId: 'demo-load-a1', areaId: 'demo-area-a', sampleId: '1A', where: 'middle', afterAddition: null, organization: 'Testing lab', technician: 'Sample field tech' }));
  E.push(base('specimen', 'demo-sp-a-beam', tech, iso(-59 * 1440 + 30), { pourId: 'demo-pour-a', loadId: 'demo-load-a1', areaId: 'demo-area-a', label: '1A-1', sampleId: 'demo-sa-a1', cureType: 'standard', type: 'beam', dims: '6 × 6 × 21 in', castAt: iso(-59 * 1440 + 30), nominalAgeDays: 56, method: 'ASTM C78', technician: 'Sample field tech', curing: 'Lab moist room', storage: 'Lab', labDest: 'Testing lab (sample)', fiber: 'unknown' }));
  E.push(base('custody', 'demo-cu-a1', tech, iso(-59 * 1440 + 30), { specimenId: 'demo-sp-a-beam', step: 'cast' }));
  E.push(base('custody', 'demo-cu-a2', lab, iso(-58 * 1440), { specimenId: 'demo-sp-a-beam', step: 'lab_receipt' }));
  E.push(base('labtest', 'demo-lt-a1', lab, iso(-5), { specimenId: 'demo-sp-a-beam', testedAt: iso(-5), results: [{ kind: 'Flexural strength', value: '612', unit: 'psi' }], reportId: 'SAMPLE-LAB-0001', attachmentRights: 'private', destructive: true, exception: 'Tested 3 days after nominal age' }));
  E.push(base('custody', 'demo-cu-a3', lab, iso(-5), { specimenId: 'demo-sp-a-beam', step: 'test' }));
  E.push(base('rating', 'demo-rating-me', lead, iso(-3), {
    pourId: 'demo-pour-b', evaluatorId: 'demo-crew_lead', referenceMix: 'Conventional Type IL ready-mix, 4,000 psi (sample)', role: 'Lead cement mason', scope: ['demo-area-b'], conditions: '44°F, light wind, overcast', rubric: 'OB-FCI-001 v0.1',
    ratings: { consistency: { status: 'rated', value: 4, reason: 'Two trucks matched' }, place: { status: 'rated', value: 3 }, screed: { status: 'rated', value: 3 }, bleed: { status: 'rated', value: 2, reason: 'Waited 20 min to float' }, window: { status: 'rated', value: 4, reason: 'Stayed workable at 44°F' } }, submittedAt: null,
  }));
  const ph = (id, caption, m, area, load, released) => E.push(base('media', id, lead, iso(m), { pourId: 'demo-pour-b', caption, areaId: area, loadId: load, takenAt: iso(m), blobId: 'blob-' + id, release: released ? { status: 'released', scope: 'Sample only: demo screenshots', by: 'Sample reviewer', at: iso(-2), publicCopy: true } : { status: 'private' } }));
  ph('demo-ph-1', 'Discharge, Truck 1', -40, 'demo-area-b', 'demo-load-t1', true);
  ph('demo-ph-2', 'Screeding', -23, 'demo-area-b', null, false);
  ph('demo-ph-3', 'Air test', -34, null, 'demo-load-t1', false);
  E.push(base('note', 'demo-note-1', lead, iso(-10), { pourId: 'demo-pour-b', subtype: 'productivity', areaId: 'demo-area-b', crewSize: 6, laborHours: '', equipment: 'Vibratory screed, bull float', text: 'Six on the crew.' }));
  return E.map(e => ({ ...e, _sync: 'demo' }));
}

// Placeholder images for the sample photos, drawn as SVG so the demo ships no photographs.
export function samplePhotoSvg(i) {
  const c = ['#9FB5AD', '#B9B7A8', '#8FA79F', '#C9C7BB'][i % 4];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="${c}"/><path d="M0 66 L36 44 L60 56 L88 34 L120 52 V90 H0Z" fill="#123B32" opacity=".55"/><circle cx="92" cy="20" r="9" fill="#F7F7F2" opacity=".8"/><text x="6" y="84" font-family="sans-serif" font-size="9" fill="#fff">Sample image</text></svg>`;
}
