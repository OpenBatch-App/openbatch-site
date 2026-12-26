// OpenBatch Field Record. Plain ES modules, no build step.
import * as M from './core/model.js';
import { openStore, deleteStore } from './core/store.js';
import { Api, syncNow, pull } from './core/sync.js';
import { sampleEntries, samplePhotoSvg } from './core/sample.js';
import * as TK from './core/ticket.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('_')));
const DEVICE_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
const SITE = '../';
const ACT = {}; // click actions, filled in below
const AUTH_DB = 'obfr-auth';
// Shown inside the phone on the website (?embed=1): opens the sample pour directly, in its own
// demo database, and never touches a saved sign-in. ?demo=1 opens the sample pour full screen.
const PARAMS = new URLSearchParams(location.search);
const EMBED = PARAMS.has('embed') && window.top !== window.self;
const DEMO_DB = EMBED ? 'obfr-demo-embed-v1' : 'obfr-demo-v1';
const LOCAL_DB = 'obfr-phone-v1'; // real pour recorded on this phone only: never sent, never reset
const EMBED_FRESH_MS = 6 * 36e5; // the sample clocks are relative to when the demo was created

const IC = {
  clock: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>',
  spec: '<rect x="7" y="3.5" width="10" height="17" rx="2"/><path d="M7 8h10"/>',
  read: '<path d="M4 19h16M7 16V9M12 16V5M17 16v-4"/>',
  rate: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7L8.2 13.3l-4-3.7 5.4-.6z"/>',
  rec: '<path d="M6 3.5h9l3 3V20.5H6z"/><path d="M9 11h6M9 15h6"/>',
};
const svgI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IC[k]}</svg>`;
const MARK = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#BDEB73"><polygon points="50,4 94,29 77,39 50,24 23,39 6,29"/><polygon points="6,37 23,47 23,69 43,81 43,100 6,79"/><polygon points="94,37 94,79 57,100 57,81 77,69 77,47"/></g></svg>';
const TABS = [['clock', 'Clock'], ['spec', 'Specimens'], ['read', 'Readings'], ['rate', 'Rate'], ['rec', 'Record']];
const SPEC_TYPES = { cylinder: ['Cylinder', 'CYL', '4 × 8 in', 'ASTM C39'], beam: ['Beam', 'BEAM', '6 × 6 × 21 in', 'ASTM C78'], prism: ['Shrinkage prism', 'PRISM', '3 × 3 × 11.25 in', 'ASTM C157'], other: ['Other', 'OTH', '', 'Protocol (describe)'] };
const FIBER = { none: 'No fiber', fiber: 'Contains fiber', unknown: 'Unknown — review required' };
const CUSTODY = { cast: 'Cast', transfer: 'Transferred', lab_receipt: 'Received at lab', test: 'Tested', disposition: 'Disposed' };
const SYNC_LABEL = { local: 'On this phone only', demo: 'Demo · on this device', pending: 'Pending sync', syncing: 'Syncing', synced: 'Synced', conflict: 'Conflict', failed: 'Failed — retry', refused: 'Refused by service' };
const MODULES = {
  finishing: { title: 'Finishing observations (Sheet 3)', fields: [['bleeding', 'Bleeding', 'select', [['', 'Not recorded'], 'Seen', 'None (watched)', 'Not watched (U)']], ['passes', 'Number of passes', 'number', ''], ['gap', 'Unobserved period (from–to)', 'text'], ['crusting', 'Crusting', 'select', [['', 'Not recorded'], 'N none', 'S slight', 'M moderate', 'X severe']], ['stickiness', 'Stickiness', 'select', [['', 'Not recorded'], 'N none', 'S slight', 'M moderate', 'X severe']], ['drag', 'Tool drag', 'select', [['', 'Not recorded'], 'N none', 'S slight', 'M moderate', 'X severe']], ['fibers', 'Exposed fibers', 'select', [['', 'Not recorded'], 'N none', 'S slight', 'M moderate', 'X severe']]] },
  curing: { title: 'Curing and temperature log', fields: [['purpose', 'Purpose', 'select', [['', 'Not recorded'], 'Moisture', 'Thermal']], ['method', 'Curing or protection method', 'select', [['', 'Not recorded'], 'Wet cure (water)', 'Wet burlap', 'Curing compound', 'Plastic sheet', 'Insulated blanket', 'Heated enclosure', 'None', 'Other']], ['startedAt', 'Curing started', 'datetime-local'], ['endedAt', 'Curing ended (blank if ongoing)', 'datetime-local'], ['minF', 'Minimum temperature', 'number', '°F'], ['maxF', 'Maximum temperature', 'number', '°F'], ['location', 'Where measured', 'text'], ['instrument', 'Sensor or logger ID', 'text'], ['rate', 'Rate + unit', 'text'], ['interruptions', 'Interruptions (area, period, cause)', 'text'], ['corrective', 'Corrective action + time', 'text']] },
  productivity: { title: 'Productivity, labor and equipment', private: true, fields: [['crewSize', 'Crew size', 'number', 'people'], ['laborHours', 'Labor hours', 'number', 'h'], ['equipmentHours', 'Equipment hours', 'number', 'h'], ['equipment', 'Equipment', 'text'], ['finishMinutes', 'Finishing duration', 'number', 'min']] },
  defect: { title: 'Defect mapping', fields: [['defect', 'Defect', 'select', ['Crack', 'Scaling', 'Discoloration', 'Popout', 'Surface defect', 'Other']], ['size', 'Size or extent', 'text'], ['photoId', 'Photo ID', 'text'], ['action', 'Action', 'text'], ['owner', 'Owner', 'text'], ['due', 'Due date', 'date']], plan: true },
  joint: { title: 'Joint observations', fields: [['jointType', 'Joint', 'select', ['Tooled', 'Sawcut', 'Construction joint', 'Isolation', 'Other']], ['condition', 'Condition', 'text'], ['spacingFt', 'Spacing', 'number', 'ft'], ['depthIn', 'Depth', 'number', 'in']] },
  inspection: { title: 'Inspection date and coverage', fields: [['inspectedOn', 'Inspection date', 'date'], ['coverage', 'Area covered', 'number', '%'], ['inspector', 'Inspector role', 'text']] },
  followup: { title: 'Follow-up visits', fields: [['visitOn', 'Visit date', 'date'], ['purpose', 'Purpose', 'text']] },
};

// ------------------------------------------------------------------ state
const S = {
  cfg: { mode: 'static', apiBase: null, offlineAuthHours: 72 },
  mode: null, store: null, api: null, auth: null,
  entries: [], ctx: { pourId: null, loadId: null, areaId: null, scope: 'load' }, demoRole: 'crew_lead', role: null, projectId: null,
  drafts: {}, online: navigator.onLine, queueN: 0, queueBy: {}, skew: 0, conflicts: [], transitions: [], banner: null, syncing: false, installEvt: null,
};
const K = kind => S.entries.filter(e => e.kind === kind);
const PK = kind => K(kind).filter(e => e.pourId === S.ctx.pourId);
const byId = id => S.entries.find(e => e.id === id);
const me = () => S.mode === 'demo'
  ? { userId: 'demo-' + S.demoRole, name: 'Demo ' + M.ROLES[S.demoRole].toLowerCase(), role: S.demoRole }
  : S.mode === 'local' ? { userId: 'phone-' + S.demoRole, name: S.localName || 'Recorder on this phone', role: S.demoRole }
  : { userId: S.auth.user.id, name: S.auth.user.name, role: S.role };
const role = () => S.mode === 'pilot' ? S.role : S.demoRole;
const can = kind => M.can(role(), kind);
const project = () => byId(S.projectId) || { name: S.mode === 'pilot' ? (S.auth.projects.find(p => p.id === S.projectId) || {}).name : 'Project', tz: DEVICE_TZ };
const tz = () => project().tz || DEVICE_TZ;

function D() {
  const pour = byId(S.ctx.pourId);
  const areas = PK('area'), loads = PK('load').sort((a, b) => (a.truckId + a.tripNo).localeCompare(b.truckId + b.tripNo, undefined, { numeric: true }));
  const events = PK('event'), corrections = K('correction');
  const eff = M.effectiveEvents(events, corrections);
  const specimens = PK('specimen');
  const sids = new Set(specimens.map(s => s.id));
  const d = {
    pour, areas, loads, events, corrections, eff, specimens,
    custody: K('custody').filter(c => sids.has(c.specimenId)), labtests: K('labtest').filter(t => sids.has(t.specimenId)),
    readings: PK('reading'), env: PK('env'), tickets: PK('ticket'), lots: PK('lot'), volume: PK('volume')[0] || null,
    ratings: PK('rating').filter(r => r.evaluatorId === me().userId), media: PK('media'), notes: PK('note'),
    samples: PK('sample').sort((a, b) => a.eventAt.localeCompare(b.eventAt)), additions: PK('addition'), issues: PK('issue').sort((a, b) => a.no - b.no),
    conflicts: S.conflicts.map(c => ({ id: c.id, label: (byId(c.entry_id) || {}).kind || 'entry', summary: c.incoming ? 'edited on two devices' : 'awaiting reviewer' })),
  };
  d.load = loads.find(l => l.id === S.ctx.loadId) || null;
  d.area = areas.find(a => a.id === S.ctx.areaId) || null;
  return d;
}
const loadName = l => l ? `${M.truckName(l.truckId)}${l.tripNo > 1 ? ' · trip ' + l.tripNo : ''}` : 'No load';
const loadById = id => byId(id);
const batchOf = l => { if (!l) return ''; const p = byId(l.pourId) || {}; return M.batchNo(l, K('load').filter(x => x.pourId === l.pourId), p); };
const marks = e => { const f = M.flagsFor(e, PK('issue')); return f.marks.length ? ` <span class="marks" title="${esc(f.marks.map(k => k + ' ' + M.FLAGS[k]).join(', '))}">${f.marks.map(k => `<b>${esc(k === '*' ? '*' + f.issueNos.join(',') : k)}</b>`).join('')}</span>` : ''; };
const sampleName = s => s ? 'Sample ' + s.sampleId : 'No sample';

// ------------------------------------------------------------------ boot
// On a desktop, the demo opens inside a phone so it looks the way crews see it.
// ?full=1 shows the full-width layout; phones, tablets and the pilot are unaffected.
const PHONE_PAGE = !EMBED && PARAMS.has('demo') && !PARAMS.has('full') && localStorage.getItem('obfr.mode') !== 'pilot'
  && matchMedia('(min-width: 900px) and (min-height: 640px) and (pointer: fine)').matches;
function phonePage() {
  document.title = 'OpenBatch Field Record · demo on a phone';
  document.documentElement.classList.add('phonepage');
  const hash = location.hash || '#/clock';
  const full = '?demo=1&full=1' + hash;
  $('#app').innerHTML = `<main class="pp">
   <div class="pp-txt">
    <a class="pp-wm" href="${SITE}#/field-record" aria-label="Back to OpenBatch"><img src="icons/wordmark.svg" alt="OpenBatch" width="180" height="46"></a>
    <p class="pp-eye">OpenBatch Field Record <span>Coming soon</span></p>
    <h1>This is what your crew sees on their phone</h1>
    <p class="pp-lede">A working demo filled with made-up sample data. Tap through it: everything works, and nothing you enter leaves this browser.</p>
    <ol class="pp-tabs">
     <li><b>Clock</b> One timer per truck, from the moment water meets cement.</li>
     <li><b>Specimens</b> Cylinders and beams, from casting to the lab result.</li>
     <li><b>Readings</b> Slump, air, temperature, weather and batch tickets.</li>
     <li><b>Rate</b> The crew scores how the mix worked.</li>
     <li><b>Record</b> What is still open, and the report.</li>
    </ol>
    <p class="pp-links"><a href="${full}">Show full width</a><a href="${SITE}#/field-record">Back to OpenBatch</a></p>
   </div>
   <div class="pp-phone" aria-label="Field Record demo on a phone"><div class="pp-scr"><div class="pp-bar" aria-hidden="true"><span>9:41</span><i></i><span>5G ▮</span></div>
    <iframe src="./?embed=1${hash}" title="OpenBatch Field Record demo" width="390" height="810"></iframe></div></div>
  </main>`;
  const fit = () => { const k = Math.min(1, (innerHeight - (innerHeight <= 820 ? 44 : 68)) / 868, (innerWidth * 0.48) / 414); document.documentElement.style.setProperty('--pk', k.toFixed(3)); };
  fit(); addEventListener('resize', fit);
}

async function boot() {
  if (PHONE_PAGE) return phonePage();
  try { const r = await fetch('config.json', { cache: 'no-store' }); if (r.ok) S.cfg = { ...S.cfg, ...(await r.json()) }; } catch { /* offline: use last known */ const c = localStorage.getItem('obfr.cfg'); if (c) S.cfg = { ...S.cfg, ...JSON.parse(c) }; }
  localStorage.setItem('obfr.cfg', JSON.stringify(S.cfg));
  addEventListener('online', () => { S.online = true; paintTop(); if (S.mode === 'pilot') doSync(true); });
  addEventListener('offline', () => { S.online = false; paintTop(); });
  addEventListener('hashchange', route);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; });
  // Inside the website's phone, links back to the site open in the full page, not in the phone.
  // Tab changes replace the entry, so the visitor's Back button still leaves the page.
  if (EMBED) document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith(SITE)) a.target = '_parent';
    else if (h.startsWith('#')) { e.preventDefault(); location.replace(h); }
  }, true);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mode === 'pilot' && S.online) doSync(true); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.top === window.self) registerSW();
  setInterval(tick, 1000);
  const last = localStorage.getItem('obfr.mode');
  if (EMBED || last === 'demo' || (PARAMS.has('demo') && last !== 'pilot')) await startDemo(false);
  else if (last === 'local') await startLocal();
  else if (last === 'pilot' && S.cfg.apiBase) await resumePilot();
  route();
}

async function registerSW() {
  try {
    const reg = await navigator.serviceWorker.register('sw.js', { scope: './' });
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) {
          S.banner = { kind: 'info', text: 'An update to OpenBatch Field Record is ready. Saved and unsynced entries stay on this device.', act: 'reload', actText: 'Reload now' };
          paintTop();
        }
      });
    });
  } catch (e) { console.warn('Service worker not registered', e); }
}

async function startDemo(fresh) {
  S.mode = 'demo';
  if (!EMBED) localStorage.setItem('obfr.mode', 'demo');
  S.store = await openStore(DEMO_DB);
  const seeded = await S.store.meta('seeded');
  if (fresh || !seeded || (EMBED && Date.now() - Date.parse(seeded) > EMBED_FRESH_MS)) await seedDemo();
  await loadAll();
  S.demoRole = await S.store.meta('demoRole', 'crew_lead');
  S.projectId = 'demo-project';
  await restoreCtx();
}
// Real pour on this phone only. Starts blank, never syncs, never resets itself. Paper stays the official record.
async function startLocal() {
  S.mode = 'local';
  localStorage.setItem('obfr.mode', 'local');
  S.store = await openStore(LOCAL_DB);
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
  await loadAll();
  S.demoRole = await S.store.meta('demoRole', 'crew_lead');
  S.localName = await S.store.meta('localName', '');
  S.lastBackup = await S.store.meta('lastBackupAt', null);
  S.projectId = await S.store.meta('projectId', null);
  await restoreCtx();
}
async function setupLocal() {
  const r = await ask({ title: 'Record a real pour on this phone', body: `<p class="sm">Everything is saved <b>only on this phone</b>. Nothing is sent, so it works with no signal. The only copy is here until you back it up, so back up before you leave the site. The paper record stays the official record.</p>
    ${fld('name', 'Your name (shown on entries and prints)', S.localName || '', 'text', 'required autocomplete="name"')}${fld('project', 'Project', '', 'text', 'required placeholder="Project name"')}`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Start', 'p']], form: v => !v.name.trim() ? 'Enter your name.' : !v.project.trim() ? 'Name the project.' : null });
  if (!r) { await leaveMode(); return false; }
  S.localName = r.vals.name.trim(); await S.store.setMeta('localName', S.localName);
  const pr = await record('project', { name: r.vals.project.trim(), tz: DEVICE_TZ, units: 'US', pourId: undefined }, { quiet: true });
  S.projectId = pr.id; await S.store.setMeta('projectId', pr.id);
  return true;
}
async function leaveMode() { if (!EMBED) localStorage.removeItem('obfr.mode'); if (S.store) S.store.close(); S.store = null; S.mode = null; location.hash = '#/start'; route(); }
ACT.local = async () => {
  await startLocal();
  if (!S.projectId && !(await setupLocal())) return;
  location.hash = '#/clock'; route();
  if (!K('pour').length) ACT.newPour();
};
function backupDue() {
  if (S.mode !== 'local' || !S.entries.length) return null;
  const last = S.lastBackup ? Date.parse(S.lastBackup) : 0;
  const newer = S.entries.filter(e => Date.parse(e.enteredAt || e.eventAt || 0) > last).length;
  if (!newer) return null;
  const mins = last ? Math.round((Date.now() - last) / 60e3) : null;
  return mins == null || mins >= 30 ? { newer, mins } : null;
}
const toDataUrl = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
ACT.backup = async () => {
  const blobs = [];
  for (const e of S.entries) for (const id of [e.blobId, e.photoBlobId].filter(Boolean)) { const b = await S.store.get('blobs', id); if (b) blobs.push({ id, mime: b.mime, dataUrl: await toDataUrl(b.blob) }); }
  const data = { schema: 'openbatch.field-record.phone-backup/1', exportedAt: new Date().toISOString(), recorder: S.localName, projectId: S.projectId, entries: S.entries.map(strip), transitions: S.transitions, blobs };
  const base = `field-record-PHONE-BACKUP-${(project().name || 'project').replace(/[^\w]+/g, '-').slice(0, 30)}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '')}`;
  download(base + '.json', JSON.stringify(data, null, 1), 'application/json');
  S.lastBackup = data.exportedAt; await S.store.setMeta('lastBackupAt', S.lastBackup);
  toast(`Backup saved: ${data.entries.length} entries, ${blobs.length} photos. Keep the file somewhere other than this phone.`); render();
};
ACT.restore = async () => {
  const r = await ask({ title: 'Restore from a backup file', body: '<p class="sm">Adds the entries in the file to this phone. Entries already here are kept; nothing is overwritten.</p><label class="fld"><span>Backup file</span><input type="file" name="file" accept="application/json,.json"></label>', buttons: [['cancel', 'Cancel'], ['ok', 'Restore', 'p']], form: v => !(v.file && v.file.size) ? 'Choose the backup file.' : null });
  if (!r) return;
  let data; try { data = JSON.parse(await r.vals.file.text()); } catch { return toast('That file is not a Field Record backup.', true); }
  if (!data || data.schema !== 'openbatch.field-record.phone-backup/1' || !Array.isArray(data.entries)) return toast('That file is not a Field Record backup.', true);
  const have = new Set(S.entries.map(e => e.id));
  const add = data.entries.filter(e => e && e.id && !have.has(e.id)).map(e => ({ ...e, _sync: 'local' }));
  await S.store.putMany('entries', add);
  for (const b of data.blobs || []) { if (await S.store.get('blobs', b.id)) continue; const blob = await (await fetch(b.dataUrl)).blob(); await S.store.put('blobs', { id: b.id, blob, mime: b.mime }); }
  if (!S.projectId && data.projectId) { S.projectId = data.projectId; await S.store.setMeta('projectId', S.projectId); }
  if (!S.localName && data.recorder) { S.localName = data.recorder; await S.store.setMeta('localName', S.localName); }
  await loadAll(); await restoreCtx(); render();
  toast(`Restored ${add.length} entr${add.length === 1 ? 'y' : 'ies'}; ${data.entries.length - add.length} were already here.`);
};
ACT.wipeLocal = async () => {
  const r = await ask({ title: 'Delete the record on this phone?', body: `<p>This removes every entry and photo of the real pour from this phone. It cannot be undone. ${S.lastBackup ? 'Last backup ' + esc(dt(S.lastBackup)) + '.' : '<b>There is no backup yet.</b>'}</p>${fld('confirm', 'Type DELETE to confirm')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Delete from this phone', 'danger']], form: v => v.confirm.trim() !== 'DELETE' ? 'Type DELETE to confirm.' : null });
  if (!r) return;
  S.store.close(); await deleteStore(LOCAL_DB); S.store = null; S.entries = []; S.projectId = null; S.lastBackup = null;
  await leaveMode(); toast('Deleted from this phone');
};
async function seedDemo() {
  S.store.close(); await deleteStore(DEMO_DB); S.store = await openStore(DEMO_DB);
  const E = sampleEntries();
  await S.store.putMany('entries', E);
  let i = 0;
  for (const m of E.filter(e => e.kind === 'media')) await S.store.put('blobs', { id: m.blobId, blob: new Blob([samplePhotoSvg(i++)], { type: 'image/svg+xml' }), mime: 'image/svg+xml', entryId: m.id });
  await S.store.setMeta('seeded', new Date().toISOString());
  await S.store.setMeta('ctx', { pourId: 'demo-pour-b', loadId: 'demo-load-t3', areaId: 'demo-area-b', scope: EMBED ? 'all' : 'load' });
  await S.store.setMeta('transitions', [{ action: 'submit', from: 'draft', to: 'submitted', by: 'Sample crew lead', role: 'crew_lead', at: E.find(e => e.id === 'demo-pour-a').eventAt, pourId: 'demo-pour-a' }]);
}
async function loadAll() {
  S.entries = await S.store.all();
  S.drafts = await S.store.meta('drafts', {});
  S.transitions = await S.store.meta('transitions', []);
  S.conflicts = await S.store.meta('conflicts', []);
  S.skew = await S.store.meta('clockSkewMs', 0);
  await countQueue();
}
async function countQueue() {
  if (S.mode !== 'pilot') { S.queueN = 0; return; }
  const q = await S.store.queue();
  S.queueN = q.length;
  S.queueBy = q.reduce((a, o) => (a[o.status] = (a[o.status] || 0) + 1, a), {});
}
async function restoreCtx() {
  const c = await S.store.meta('ctx', null);
  const pours = K('pour');
  S.ctx = { ...S.ctx, ...(c || {}) };
  if (!byId(S.ctx.pourId)) S.ctx.pourId = pours[0] ? pours[0].id : null;
  const d = D();
  if (!d.load && d.loads.length) S.ctx.loadId = d.loads[d.loads.length - 1].id;
  if (!d.area && d.areas.length) S.ctx.areaId = d.areas[0].id;
}

// ------------------------------------------------------------------ pilot sign-in
async function authDb() { return openStore(AUTH_DB); }
async function resumePilot() {
  const a = await authDb();
  const auth = await a.meta('auth'); a.close();
  if (!auth) { localStorage.removeItem('obfr.mode'); return; }
  S.auth = auth;
  S.api = new Api(S.cfg.apiBase, auth.token);
  const ageH = (Date.now() - Date.parse(auth.lastVerified)) / 36e5;
  if (S.online) {
    try { const { body } = await S.api.call('GET', '/me'); auth.projects = body.projects; auth.lastVerified = new Date().toISOString(); S.skew = Date.now() - Date.parse(body.serverTime); await saveAuth(auth); }
    catch (e) {
      if (e.status === 401) { S.locked = 'Your session ended. Sign in again. Unsynced entries stay on this device until you do.'; }
      else if (ageH > S.cfg.offlineAuthHours) S.locked = `Offline sign-in period (${S.cfg.offlineAuthHours} h) has ended. Connect to the field service to continue.`;
    }
  } else if (ageH > S.cfg.offlineAuthHours) S.locked = `Offline sign-in period (${S.cfg.offlineAuthHours} h) has ended. Connect to the field service to continue.`;
  if (S.locked) { S.mode = null; return; }
  await enterPilot(auth.projectId || (auth.projects[0] || {}).id, auth.role);
}
async function saveAuth(auth) { const a = await authDb(); await a.setMeta('auth', auth); a.close(); }
async function signIn(email, password) {
  const api = new Api(S.cfg.apiBase, null);
  const { body } = await api.call('POST', '/auth/login', { email, password });
  const api2 = new Api(S.cfg.apiBase, body.token);
  const meR = (await api2.call('GET', '/me')).body;
  if (!meR.projects.length) throw new Error('Your account has no project membership yet. Ask the OpenBatch technical lead to add you.');
  const auth = { token: body.token, expiresAt: body.expiresAt, user: meR.user, projects: meR.projects, lastVerified: new Date().toISOString(), projectId: meR.projects[0].id, role: meR.projects[0].roles[0] };
  await saveAuth(auth);
  S.auth = auth; S.api = api2; S.locked = null;
  S.skew = Date.now() - Date.parse(meR.serverTime);
  localStorage.setItem('obfr.mode', 'pilot');
  await enterPilot(auth.projectId, auth.role);
  try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch { }
  doSync(true);
}
async function enterPilot(projectId, wantedRole) {
  const p = S.auth.projects.find(x => x.id === projectId) || S.auth.projects[0];
  S.mode = 'pilot'; S.projectId = p.id;
  S.role = p.roles.includes(wantedRole) ? wantedRole : p.roles[0];
  // One database per signed-in user and project: another user's records are never opened.
  S.store && S.store.close();
  S.store = await openStore(`obfr-pilot-${S.auth.user.id}-${p.id}`);
  await loadAll();
  await restoreCtx();
}
async function signOut() {
  await countQueue();
  if (S.queueN) {
    const r = await ask({ title: 'Unsynced entries on this device', body: `<p>${S.queueN} entr${S.queueN === 1 ? 'y has' : 'ies have'} not reached the field service. If you sign out now they stay on this device, locked, until you sign in again. Records that exist only on a lost or reset device cannot be recovered.</p>`, buttons: [['cancel', 'Stay signed in', 'p'], ['export', 'Export a copy first'], ['out', 'Sign out and keep them here', 'danger']] });
    if (r === 'cancel' || !r) return;
    if (r === 'export') { exportJSON('internal'); return; }
  }
  try { await S.api.call('POST', '/auth/logout'); } catch { }
  const a = await authDb(); await a.setMeta('auth', null); a.close();
  S.store && S.store.close(); S.store = null; S.mode = null; S.auth = null; S.entries = [];
  localStorage.removeItem('obfr.mode');
  location.hash = '#/start'; route();
}

// ------------------------------------------------------------------ saving
let seqc = 0;
async function record(kind, fields, opts = {}) {
  const now = new Date().toISOString();
  const ex = opts.existing ? byId(opts.existing.id) : null;
  let e;
  if (ex) {
    e = { ...ex, ...fields, editedAt: now, editedBy: me() };
    e._history = [...(ex._history || []), { at: now, by: me(), reason: opts.reason || '', prev: strip(ex) }];
  } else {
    e = { id: M.opaqueId(kind.slice(0, 3) + '_'), kind, projectId: S.projectId, pourId: S.ctx.pourId, createdBy: me(), eventAt: now, enteredAt: now, deviceTz: DEVICE_TZ, source: 'field', ...fields };
  }
  if (Math.abs(S.skew) > 60e3) e.deviceSkewMs = S.skew;
  e._sync = S.mode === 'pilot' ? 'pending' : S.mode;
  let op = null;
  if (S.mode === 'pilot') {
    const q = await S.store.queue();
    const prior = q.find(o => o.entryId === e.id && (o.status === 'pending' || o.status === 'failed'));
    op = prior ? { ...prior, data: strip(e), reason: opts.reason || prior.reason, status: 'pending', blobId: (opts.blob && opts.blob.id) || prior.blobId }
      : { opId: M.opaqueId('op_'), seq: Date.now() * 1000 + (seqc++ % 1000), entryId: e.id, kind, data: strip(e), baseRev: ex ? (ex._rev ?? null) : null, reason: opts.reason, enteredAt: now, status: 'pending', blobId: opts.blob && opts.blob.id };
  }
  try { await S.store.save(e, op, opts.blob); }
  catch (err) {
    const quota = err && (err.name === 'QuotaExceededError' || /quota/i.test(err.message));
    toast(quota ? 'Device storage is full. Nothing was saved. Free space or sync, then try again. Your input is still here.' : 'Not saved: ' + (err.message || err) + '. Your input is still here.', true);
    throw err;
  }
  const i = S.entries.findIndex(x => x.id === e.id);
  if (i >= 0) S.entries[i] = e; else S.entries.push(e);
  await countQueue();
  if (!opts.quiet) toast((opts.msg ? opts.msg + ' · ' : '') + (S.mode === 'demo' ? 'Saved on device (demo, never sent)' : S.mode === 'local' ? 'Saved on this phone only' : 'Saved on device · Pending sync'));
  if (S.mode === 'pilot' && S.online) setTimeout(() => doSync(true), 300);
  return e;
}

async function doSync(quiet) {
  if (S.mode !== 'pilot' || S.syncing) return;
  if (!S.online) { quiet || toast('Offline. Entries stay saved on this device and will sync when connected.'); return; }
  S.syncing = true; paintTop();
  try {
    const r = await syncNow({ store: S.store, api: S.api, projectId: S.projectId, role: S.role, onStatus: async () => { S.entries = await S.store.all(); await countQueue(); paintTop(); } });
    S.entries = await S.store.all(); S.conflicts = await S.store.meta('conflicts', []); S.skew = await S.store.meta('clockSkewMs', 0);
    { const d0 = D(); if (!d0.pour || (!d0.load && d0.loads.length) || (!d0.area && d0.areas.length)) { await restoreCtx(); await S.store.setMeta('ctx', S.ctx); } }
    await countQueue();
    if (r.expired) { S.banner = { kind: 'warn', text: 'Session expired. Sign in again; unsynced entries stay on this device.', act: 'signout', actText: 'Sign in again' }; }
    else if (!quiet || r.conflicts || r.refused || r.failed) toast(r.offline ? 'Offline. Will retry.' : `Sync: ${r.synced} synced${r.conflicts ? ', ' + r.conflicts + ' conflict' : ''}${r.refused ? ', ' + r.refused + ' refused' : ''}${r.failed ? ', ' + r.failed + ' failed — retry' : ''}`, !!(r.refused || r.failed));
  } catch (e) { quiet || toast('Sync failed: ' + e.message, true); }
  S.syncing = false;
  render();
}

// ------------------------------------------------------------------ context
async function setCtx(patch) {
  const next = { ...S.ctx, ...patch };
  if (patch.pourId && patch.pourId !== S.ctx.pourId) {
    const loads = K('load').filter(l => l.pourId === patch.pourId), areas = K('area').filter(a => a.pourId === patch.pourId);
    next.loadId = loads.length ? loads[loads.length - 1].id : null; next.areaId = areas.length ? areas[0].id : null;
  }
  // A draft keeps its original load and area. Switching while one is open asks what to do.
  for (const [k, d] of Object.entries(S.drafts)) {
    if (!d || !dirty(d) || (d.ctx.loadId === next.loadId && d.ctx.areaId === next.areaId && d.ctx.pourId === next.pourId)) continue;
    if (d.kept) continue;
    const dl = loadById(d.ctx.loadId);
    const r = await ask({ title: 'Unsaved ' + (k === 'reading' ? 'reading' : 'specimen'), body: `<p>You started a ${k} for <b>${esc(loadName(dl))}</b>. What should happen to it?</p>`, buttons: [['save', 'Save it to ' + loadName(dl), 'p'], ['keep', 'Keep draft for ' + loadName(dl)], ['discard', 'Discard draft', 'danger'], ['cancel', 'Stay here']] });
    if (!r || r === 'cancel') return false;
    if (r === 'save') { const ok = await (k === 'reading' ? saveReading() : saveSpecimen()); if (!ok) return false; }
    if (r === 'keep') { d.kept = true; }
    if (r === 'discard') delete S.drafts[k];
  }
  S.ctx = next;
  await S.store.setMeta('ctx', S.ctx);
  await persistDrafts();
  render();
  announce('Now recording for ' + loadName(D().load) + (D().area ? ', ' + D().area.name : ''));
  return true;
}
// A draft counts as started once it holds an observation, not just remembered defaults.
const dirty = d => !!(d && d.f && (String(d.f.value || '').trim() || d.f.fiber || d.f.castAt));
let draftT;
async function persistDrafts() { clearTimeout(draftT); if (S.store) await S.store.setMeta('drafts', S.drafts); }
function draft(k) {
  const d = D();
  if (!S.drafts[k]) S.drafts[k] = { ctx: { pourId: S.ctx.pourId, loadId: S.ctx.loadId, areaId: S.ctx.areaId }, f: {} };
  const dr = S.drafts[k];
  if (!dirty(dr)) dr.ctx = { pourId: S.ctx.pourId, loadId: S.ctx.loadId, areaId: S.ctx.areaId }, dr.kept = false;
  return dr;
}

// ------------------------------------------------------------------ UI helpers
let toastT;
function toast(msg, bad) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, bad ? 7000 : 3800);
}
function announce(msg) { const a = $('#live'); if (a) { a.textContent = ''; setTimeout(() => a.textContent = msg, 30); } }
function ask({ title, body, buttons = [['ok', 'OK', 'p']], form }) {
  return new Promise(resolve => {
    const dlg = document.createElement('dialog');
    dlg.setAttribute('aria-labelledby', 'dlgTitle');
    dlg.innerHTML = `<form method="dialog" novalidate><div class="dh"><h2 id="dlgTitle">${esc(title)}</h2><button class="b sm q" value="" type="submit" aria-label="Close">Close</button></div><div class="db">${body || ''}<div class="err" role="alert" hidden id="dlgErr"></div></div><div class="df">${buttons.map(([v, l, c]) => `<button class="b ${c || 'q'}" value="${v}" type="submit">${esc(l)}</button>`).join('')}</div></form>`;
    document.body.appendChild(dlg);
    const f = dlg.querySelector('form');
    f.addEventListener('submit', ev => {
      const v = ev.submitter ? ev.submitter.value : '';
      if (form && v && v !== 'cancel') {
        const vals = Object.fromEntries(new FormData(f));
        const err = form(vals, v, dlg);
        if (err) { ev.preventDefault(); const e = dlg.querySelector('#dlgErr'); e.hidden = false; e.textContent = err; return; }
        dlg._vals = vals;
      }
      dlg._v = v;
    });
    dlg.addEventListener('close', () => { const v = dlg._v; const vals = dlg._vals; dlg.remove(); resolve(form ? (v && v !== 'cancel' ? { v, vals } : null) : v); });
    dlg.showModal();
    const first = dlg.querySelector('.db input,.db select,.db textarea');
    first && first.focus();
  });
}
const fld = (name, label, val = '', type = 'text', extra = '', unit = '') => `<label class="fld"><span>${esc(label)}</span>${unit ? '<span class="unit">' : ''}<input name="${name}" type="${type}" value="${esc(val)}" ${extra}>${unit ? `<span class="u">${esc(unit)}</span></span>` : ''}</label>`;
const sel = (name, label, opts, val = '', extra = '') => `<label class="fld"><span>${esc(label)}</span><select name="${name}" ${extra}>${opts.map(o => Array.isArray(o) ? o : [o, o]).map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const localInput = iso => { const d = new Date(iso || Date.now()); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const t = iso => iso ? M.localTime(iso, tz()) : '—';
const dt = iso => iso ? M.localDate(iso, tz()) + ', ' + M.localTime(iso, tz()) : '—';
const syncChip = e => `<span class="sync ${e._sync || ''}">${esc(SYNC_LABEL[e._sync] || '')}${e._syncWhy ? ': ' + esc(e._syncWhy) : ''}</span>`;
const ast = () => '<sup class="ast" aria-hidden="true">*</sup>';
const astNote = t => `<span class="astn"><span aria-hidden="true">* </span>${esc(t)}</span>`;
const by = e => e.createdBy ? esc(e.createdBy.name) + ' · ' + esc(M.ROLES[e.createdBy.role] || e.createdBy.role) : '';

// ------------------------------------------------------------------ router and shell
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [tab, q] = h.split('?');
  if (!S.mode || tab === 'start') return renderLaunch();
  const prev = S.tab;
  S.tab = TABS.some(x => x[0] === tab) ? tab : 'clock';
  if (prev && prev !== S.tab) window.scrollTo(0, 0);
  S.focus = q && new URLSearchParams(q).get('focus');
  render();
}

function renderLaunch() {
  document.title = 'OpenBatch Field Record';
  const pilot = !!S.cfg.apiBase;
  const app = $('#app');
  app.innerHTML = `<div class="launch"><div class="in">
   <img class="wm" src="icons/wordmark.svg" alt="OpenBatch" width="200" height="51">
   <h1>Field Record</h1>
   <p>Track each load from first water contact through placement, testing and review. Keep crew observations and laboratory results connected to the same pour.</p>
   ${S.locked ? `<p class="banner warn" role="alert">${esc(S.locked)}</p>` : ''}
   <div class="opts">
    <button class="opt" type="button" data-act="demo"><b>Try the sample pour</b><span>A resettable sandbox with fictional records. Nothing you enter is sent anywhere.</span></button>
    ${EMBED ? '' : `<button class="opt" type="button" data-act="local"><b>Record a real pour on this phone</b><span>Starts blank and works with no signal. Saved only on this phone, never sent. Back up before you leave the site; paper stays the official record.</span></button>`}
    ${pilot ? `<form id="signin" class="opt" style="cursor:auto"><b>Crew sign-in</b><span>For authorized participants of a real project.</span>
      <div style="margin-top:12px">${fld('email', 'Email', '', 'email', 'autocomplete="username" required')}${fld('password', 'Password', '', 'password', 'autocomplete="current-password" required')}</div>
      <div class="err" id="siErr" hidden></div><button class="b l w" type="submit">Sign in</button></form>`
      : `<a class="opt" href="${SITE}#/partners/join/phase2"><b>Request field access</b><span>Crew sign-in is coming soon. Ask to take part through Get Involved.</span></a>`}
   </div>
   <div class="links"><a href="${SITE}#/">Back to OpenBatch</a><a href="${SITE}#/field">View field research</a><a href="${SITE}platform/#lab">OpenBatch Platform</a></div>
  </div></div>`;
  const f = $('#signin');
  f && f.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#siErr'); err.hidden = true;
    const b = f.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'Signing in…';
    try { await signIn(f.email.value.trim(), f.password.value); location.hash = '#/clock'; route(); }
    catch (x) { err.textContent = x.offline ? 'No connection to the field service. Sign-in needs a connection the first time.' : x.message; err.hidden = false; b.disabled = false; b.textContent = 'Sign in'; }
  });
}

function shell() {
  if ($('#shell')) return;
  $('#app').innerHTML = `<div id="shell"><header class="top" id="top"></header><main id="view" tabindex="-1"></main>
   <nav class="tabs" aria-label="OpenBatch Field Record sections"><div class="in" id="tabs"></div></nav></div>`;
}

function render() {
  if (!S.mode) return renderLaunch();
  shell();
  paintTop();
  const d = D();
  const counts = tabCounts(d);
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<a href="#/${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${svgI(k)}<span>${n}</span>${counts[k] ? `<span class="cnt"><span class="sr">, </span>${counts[k]}<span class="sr"> open</span></span>` : ''}</a>`).join('');
  document.title = TABS.find(x => x[0] === S.tab)[1] + ' · OpenBatch Field Record';
  const v = $('#view');
  if (!d.pour) { v.innerHTML = noPour(); return; }
  v.innerHTML = VIEWS[S.tab](d);
  if (S.focus) {
    const el = $(`[data-id="${CSS.escape(S.focus)}"]`);
    if (el) { window.scrollTo(0, scrollY + el.getBoundingClientRect().top - innerHeight / 3); el.classList.add('flash'); const f = el.matches('button,a,input') ? el : el.querySelector('button,a,input'); f && f.focus({ preventScroll: true }); }
    S.focus = null;
  }
  tick();
  loadImgs();
}
function tabCounts(d) {
  const it = M.openItems(itemsInput(d));
  const c = {};
  for (const i of it) if (i.severity !== 'note') c[i.ref.tab] = (c[i.ref.tab] || 0) + 1;
  return c;
}
function itemsInput(d) {
  return { ...d, readings: d.readings.map(r => ({ ...r, sourceLabel: r.sourceLabel || '' })), volume: d.volume };
}

function paintTop() {
  const top = $('#top'); if (!top) return;
  const d = D();
  const ld = d.load;
  const st = ld ? M.LOAD_STATUS_LABEL[M.loadStatus(ld, d.eff)] : '';
  const unsynced = S.queueN;
  const net = S.mode === 'local' ? `<button class="net ${S.online ? 'on' : 'off'}" type="button" data-act="netinfo"><i></i>${S.online ? 'Online' : 'Offline'}<span class="wide"> · this phone only</span></button>`
    : S.mode === 'demo' ? `<button class="net ${S.online ? 'on' : 'off'}" type="button" data-act="netinfo"><i></i>${S.online ? 'Online' : 'Offline'}<span class="wide"> · not sent</span></button>`
    : `<button class="net ${S.online ? 'on' : 'off'}" type="button" data-act="sync" aria-label="${S.online ? 'Online' : 'Offline'}. ${unsynced} unsynced. Sync now"><i></i>${S.syncing ? 'Syncing…' : (S.online ? 'Online' : 'Offline')} · ${unsynced} unsynced</button>`;
  top.innerHTML = `<div class="r1"><a class="brand" href="${SITE}#/" aria-label="Back to OpenBatch">${MARK}<span class="sr">OpenBatch</span></a><span class="mode ${S.mode}" title="${{ demo: 'Sample data, never sent', local: 'Real pour, saved on this phone only', pilot: 'Pilot: real project records' }[S.mode]}">${{ demo: 'DEMO', local: 'PHONE', pilot: 'PILOT' }[S.mode]}</span><h1>${esc(TABS.find(x => x[0] === S.tab)?.[1] || 'Field Record')}</h1>${net}<button class="tbtn" type="button" data-act="menu" aria-haspopup="dialog">Menu</button></div>
   <div class="ctx" role="group" aria-label="Recording context">
    <button type="button" class="pour" data-act="ctx" data-pick="pour"><span>${S.mode === 'demo' ? 'Sample data · ' : ''}${esc(project().name || '')}</span><b>${esc(d.pour ? d.pour.name : 'Choose a pour')}</b></button>
    <button type="button" class="load" data-act="ctx" data-pick="load"><span>Active load</span><b>${esc(loadName(ld))}${st ? ' · ' + st : ''}</b></button>
    <button type="button" data-act="ctx" data-pick="area"><span>Placement area</span><b>${esc(d.area ? d.area.name : 'None chosen')}</b></button>
    <button type="button" data-act="ctx" data-pick="role"><span>${{ demo: 'Demo role', local: 'Recorder', pilot: 'Signed in as' }[S.mode]}</span><b>${esc(S.mode === 'pilot' ? S.auth.user.name + ' · ' : S.mode === 'local' ? (S.localName || '') + ' · ' : '')}${esc(M.ROLES[role()])}</b></button>
   </div>
   ${S.banner ? `<div class="banner ${S.banner.kind === 'warn' ? 'warn' : ''}" role="status"><span>${esc(S.banner.text)}</span>${S.banner.act ? `<button class="b sm ${S.banner.kind === 'warn' ? '' : 'l'}" type="button" data-act="${S.banner.act}">${esc(S.banner.actText)}</button>` : ''}</div>` : ''}
   ${(() => { const b = backupDue(); return b ? `<div class="banner warn" role="status"><span>The only copy of this record is on this phone. ${b.mins == null ? 'No backup yet' : 'Last backup ' + b.mins + ' min ago'}; ${b.newer} new entr${b.newer === 1 ? 'y' : 'ies'} since.</span><button class="b sm" type="button" data-act="backup">Back up now</button></div>` : ''; })()}
   ${S.mode === 'pilot' && (S.queueBy.conflict || S.queueBy.refused || S.queueBy.failed) ? `<div class="banner warn" role="status"><span>${[S.queueBy.conflict && S.queueBy.conflict + ' conflict', S.queueBy.refused && S.queueBy.refused + ' refused', S.queueBy.failed && S.queueBy.failed + ' failed'].filter(Boolean).join(' · ')}. Nothing was lost; each entry is still on this device.</span><button class="b sm" type="button" data-act="sync">Sync now</button></div>` : ''}`;
}

function tick() {
  const now = Date.now();
  for (const el of $$('[data-since]')) {
    const ms = now - Date.parse(el.dataset.since);
    el.textContent = el.dataset.short ? M.fmtElapsed(ms).slice(0, -3) : M.fmtElapsed(ms);
  }
  const lt = $('#nowLocal'); if (lt) lt.textContent = M.localTime(new Date().toISOString(), tz());
}

function noPour() {
  return `<div class="card"><h2>No pour yet</h2><p>Set up a pour with its placement areas, delivery mode and mix revision.</p>${can('pour') ? '<button class="b p" type="button" data-act="newPour">Set up a pour</button>' : `<p class="mut">${esc(M.ROLES[role()])} cannot set up pours. A crew lead does this.</p>`}</div>`;
}

// ------------------------------------------------------------------ views
const VIEWS = {};

VIEWS.clock = d => {
  const l = d.load;
  const status = l ? M.loadStatus(l, d.eff) : null;
  const w = l && l.water && l.water.at ? l.water : null;
  const clock = `<section class="clock" aria-label="Load clock">
    <div class="cap"><b>${esc(loadName(l))}</b>${l ? ' · batch ID <b class="mono">' + esc(batchOf(l)) + '</b> · ticket ' + esc(l.ticketId || '—') + ' · batch record ' + esc(l.batchId || '—') : ''} · ${status ? esc(M.LOAD_STATUS_LABEL[status]) : ''}</div>
    ${w ? `<div class="big" data-since="${esc(w.at)}" aria-live="off">0:00:00</div>
     <div class="cap">Since water contact at <b>${esc(t(w.at))}</b> (${esc(tz())}) · ${esc({ observed: 'observed', ticket: 'ticket-reported', estimated: 'estimated' }[w.source] || w.source)} · now <b id="nowLocal"></b></div>`
      : l ? `<div class="big unk">Water contact unconfirmed</div><div class="cap">The clock starts only when water contact is confirmed. Arrival or ticket printing never starts it.</div>` : `<div class="big unk">No load yet</div>`}
    ${l ? `<div class="row" style="margin-top:10px"><button class="b sm l" type="button" data-act="water">${w ? 'Correct water contact' : 'Confirm water contact'}</button><button class="b sm" style="color:#fff;border-color:#5C7F76" type="button" data-act="newTrip">Returning truck: new trip</button>${can('load') ? '<button class="b sm" style="color:#fff;border-color:#5C7F76" type="button" data-act="loadOutcome">Rejected / returned</button>' : ''}</div>${l.rejected === 'yes' || l.returnedYd3 !== undefined && l.returnedYd3 !== '' ? `<div class="cap">${l.rejected === 'yes' ? '<b>Rejected</b>' + (l.rejectReason ? ': ' + esc(l.rejectReason) : '') : l.rejected === 'no' ? 'Not rejected' : ''}${l.returnedYd3 !== '' && l.returnedYd3 != null ? ' · returned ' + esc(l.returnedYd3) + ' yd³' : ''}${l.outcomeNote ? ' · ' + esc(l.outcomeNote) : ''}</div>` : ''}` : ''}
    <div class="loads" role="group" aria-label="Loads">${d.loads.map(x => { const s = M.loadStatus(x, d.eff); return `<button type="button" data-act="pickLoad" data-id="${x.id}" aria-pressed="${x.id === S.ctx.loadId}"><b>${esc(loadName(x))}</b>${x.water && x.water.at ? `<span class="mono" data-since="${esc(x.water.at)}" data-short="1">0:00</span>` : '<span class="mono">--:--</span>'}<i>${esc(M.LOAD_STATUS_LABEL[s])}</i></button>`; }).join('')}
     ${can('load') ? '<button type="button" class="add" data-act="newLoad">+ Add load</button>' : ''}</div>
  </section>`;
  if (!l) return clock + `<div class="empty">Add the first ticket or batch to start.</div>`;
  let nextSet = false;
  const evBtn = (type, label, area) => {
    const g = M.eventGate(type, { load: area ? (status === 'in_transit' ? l : l) : l, areaId: S.ctx.areaId }, d.eff);
    const n = d.eff.filter(e => e.type === type && (area ? e.areaId === S.ctx.areaId : e.loadId === l.id)).length;
    const cls = !g.ok ? 'blocked' : n ? 'done' : (!nextSet && (nextSet = true)) ? 'next' : '';
    return `<button type="button" class="${cls}" data-act="stamp" data-type="${type}" ${!g.ok && !g.overridable ? 'aria-disabled="true"' : ''} aria-describedby="${!g.ok ? 'gate-' + type : ''}">${esc(label)}<span>${!g.ok ? (g.overridable ? 'Out of sequence · reason needed' : 'Not available') : n ? 'Recorded ×' + n + ' · tap to repeat' : 'Tap to stamp'}</span>${!g.ok ? `<span class="sr" id="gate-${type}">${esc(g.why)}</span>` : ''}</button>`;
  };
  const transit = status === 'in_transit';
  const areaLoads = d.area ? M.areaLoads(d.area.id, d.eff).map(loadById).filter(Boolean) : [];
  const finGate = M.eventGate('bleed_end', { load: l, areaId: S.ctx.areaId }, d.eff);
  const logEv = d.events.filter(e => e.loadId === l.id || (!e.loadId && (e.loadIds || []).includes(l.id))).sort((a, b) => b.eventAt.localeCompare(a.eventAt));
  const cmap = {}; for (const c of d.corrections) (cmap[c.targetId] ||= []).push(c);
  const first = l.water && l.water.at ? Date.parse(l.water.at) : null;
  return clock + `<div class="cols"><div>
   <section class="card" aria-labelledby="h-lev"><div class="h"><h2 id="h-lev">Load events · ${esc(loadName(l))}</h2><button class="linkbtn sm" type="button" data-act="backfill" data-scope="load">Enter an earlier time</button></div>
    <div class="evs">${M.LOAD_EVENTS.map(([k, n]) => evBtn(k, n, false)).join('')}</div></section>
   <section class="card" aria-labelledby="h-aev"><div class="h"><h2 id="h-aev">Finishing · ${esc(d.area ? d.area.name : 'no area')}</h2>${d.area ? `<button class="linkbtn sm" type="button" data-act="backfill" data-scope="area">Enter an earlier time</button>` : ''}</div>
    ${d.area ? `<p class="dest">Finishing belongs to the area. Links to loads placed here: <b>${areaLoads.length ? areaLoads.map(loadName).map(esc).join(', ') : 'none yet'}</b>.</p>` : ''}
    ${!finGate.ok ? `<p class="gate" role="note">${esc(finGate.why)}${transit && areaLoads.length ? ` <button class="linkbtn" type="button" data-act="pickLoad" data-id="${areaLoads[areaLoads.length - 1].id}">Switch to ${esc(loadName(areaLoads[areaLoads.length - 1]))}</button>` : ''}</p>` : ''}
    ${transit ? '' : `<div class="evs">${M.AREA_EVENTS.map(([k, n]) => evBtn(k, n, true)).join('')}</div>`}
   </section></div>
   <section class="card" aria-labelledby="h-log"><h2 id="h-log">Timeline · ${esc(loadName(l))}</h2>
    ${logEv.length ? `<ul class="log">${logEv.map(e => {
      const cs = cmap[e.id] || [], voided = cs.find(c => c.action === 'void'), re = cs.filter(c => c.action === 'retime').pop();
      const at = re ? re.newEventAt : e.eventAt;
      return `<li data-id="${e.id}" class="${voided ? 'void' : ''}"><span class="t mono">${first ? M.fmtHM(Date.parse(at) - first) : '—'}</span><span>${esc(M.EVENT_LABEL[e.type] || e.type)}${marks(e)}${e.loadId ? '' : ' <span class="lbl">· area' + ((e.loadIds || []).length ? ', ' + e.loadIds.map(id => loadName(loadById(id))).join(', ') : '') + '</span>'}</span><span class="s">${esc(t(at))}<br>${syncChip(e)}</span>
       <span class="x">${by(e)}${e.override ? ' · <b>out of sequence:</b> ' + esc(e.override.reason) : ''}${e.backfilled ? ' · <b>entered late</b> at ' + esc(t(e.enteredAt)) + ': ' + esc(e.backfillReason) : ''}${cs.map(c => ` · <b>${c.action === 'void' ? 'undone' : 'time corrected from ' + esc(t(e.eventAt))}</b> by ${esc(c.createdBy.name)}: ${esc(c.reason)}`).join('')}${voided ? '' : ` · <button class="linkbtn" type="button" data-act="undo" data-id="${e.id}">Undo</button> · <button class="linkbtn" type="button" data-act="retime" data-id="${e.id}">Correct time</button>`}</span></li>`;
    }).join('')}</ul>` : '<div class="empty">No events for this load yet. Area finishing appears here once this load is placed in the area.</div>'}
    <p class="xs mut" style="margin:8px 0 0">Elapsed times count from this load's water contact; area finishing shared by several loads appears on each of them. Undo and time corrections are new entries; the original stays in the record.</p>
   </section>
   ${additionsCard(d, l)}</div>`;
};

function additionsCard(d, l) {
  const list = M.additionsFor(l.id, d.additions);
  const water = M.siteWater(l.id, d.additions);
  return `<section class="card" aria-labelledby="h-add" data-id="additions-${l.id}"><div class="h"><h2 id="h-add">Added at the site · ${esc(loadName(l))}</h2>${can('addition') ? '<button class="b sm" type="button" data-act="addAddition">Log addition</button>' : ''}</div>
    ${list.length ? list.map(x => `<div class="item ${x.material === 'water' && !String(x.approvedBy || '').trim() ? 'open' : ''}" data-id="${x.id}"><span><b>No. ${x.no} · ${esc(M.ADD_MATERIALS[x.material] || x.material)}</b>${x.product ? ' <span class="lbl">' + esc(x.product) + '</span>' : ''}</span><span class="r">${esc(M.show(M.num(x.amount), null, x.unit || ''))}</span>
     <span class="meta"><span>${esc(t(x.eventAt))}</span>${x.material === 'water' ? `<span>Site water so far: ${x.siteWaterGal == null ? 'not calculated (amount or unit missing)' : esc(x.siteWaterGal + ' gal')}</span>` : ''}<span>Remix: ${x.revolutions === '' || x.revolutions == null ? 'not recorded' : esc(x.revolutions) + ' rev'}</span><span>Approved by: ${esc(x.approvedBy || 'not recorded')}</span>${x.operator ? `<span>Operator: ${esc(x.operator)}</span>` : ''}${syncChip(x)}</span></div>`).join('')
      : '<div class="empty">Nothing added at the site for this load.</div>'}
    <p class="xs mut" style="margin:8px 0 0">${list.length ? `Site water for this load: <b>${water == null ? 'not calculated' : esc(water + ' gal')}</b>. ` : ''}One line per addition, as on paper sheet 2. Samples taken after an addition say which one.</p>
  </section>`;
}

function scopeBar(name, total, here) {
  const l = D().load;
  return `<div class="scope"><span class="lbl">${S.ctx.scope === 'all' ? `Showing all loads (${total})` : `Showing ${esc(loadName(l))} only (${here} of ${total})`}</span><div class="seg" role="group" aria-label="${esc(name)} scope"><button type="button" data-act="scope" data-v="load" aria-pressed="${S.ctx.scope !== 'all'}">This load</button><button type="button" data-act="scope" data-v="all" aria-pressed="${S.ctx.scope === 'all'}">All loads</button></div></div>`;
}
function draftBanner(k, d) {
  const dr = S.drafts[k];
  if (!dr || !dirty(dr)) return '';
  const same = dr.ctx.loadId === S.ctx.loadId && dr.ctx.areaId === S.ctx.areaId && dr.ctx.pourId === S.ctx.pourId;
  if (same) return '';
  return `<div class="draftnote" role="note">This draft belongs to <b>${esc(loadName(loadById(dr.ctx.loadId)))}</b>${dr.ctx.areaId ? ' · ' + esc((byId(dr.ctx.areaId) || {}).name || '') : ''}. Saving sends it there, not to ${esc(loadName(d.load))}. <button class="linkbtn" type="button" data-act="discardDraft" data-k="${k}">Discard draft</button></div>`;
}

VIEWS.spec = d => {
  const all = d.specimens;
  const shown = S.ctx.scope === 'all' ? all : all.filter(s => s.loadId === S.ctx.loadId);
  const dr = draft('specimen');
  const f = dr.f;
  const dl = loadById(dr.ctx.loadId), da = byId(dr.ctx.areaId);
  const ok = can('specimen');
  const tests = id => d.labtests.filter(x => x.specimenId === id);
  const cust = id => d.custody.filter(x => x.specimenId === id).sort((a, b) => a.eventAt.localeCompare(b.eventAt));
  return `<div class="cols"><section class="card" aria-labelledby="h-sp"><div class="h"><h2 id="h-sp">Specimens</h2><div class="row"><button class="b sm" type="button" data-act="scan">Scan or enter ID</button><button class="b sm q" type="button" data-act="labels">Print labels</button></div></div>
   ${scopeBar('Specimens', all.length, all.filter(s => s.loadId === S.ctx.loadId).length)}
   ${shown.length ? shown.map(s => {
    const ts = tests(s.id), last = cust(s.id).pop();
    return `<div class="item ${s.fiber === 'unknown' ? 'open' : ''}" data-id="${s.id}"><span><button class="link id" type="button" data-act="openSpec" data-id="${s.id}">${esc(s.label)}</button> <span class="lbl">${esc(SPEC_TYPES[s.type][0])} ${esc(s.dims)} · ${esc(loadName(loadById(s.loadId)))}${s.sampleId && byId(s.sampleId) ? ' · ' + esc(sampleName(byId(s.sampleId))) : ''}${s.cureType ? ' · ' + esc(M.CURE_TYPES[s.cureType]) : ''}</span><br>
     <span class="pill ${s.fiber === 'unknown' ? 'open' : 'mut'}">Fiber: ${esc(FIBER[s.fiber])}</span></span>
     <span class="r">${ts.length ? ts.map(x => esc(M.ageLabel(Number(s.nominalAgeDays), s.castAt, x.testedAt))).join('<br>') : `Nominal ${esc(s.nominalAgeDays)} d<br><b class="mono">${esc(M.localDate(M.dueDate(s.castAt, Number(s.nominalAgeDays)), tz()))}</b>`}</span>
     <span class="meta"><span>Cast ${esc(t(s.castAt))}</span><span>${esc(last ? CUSTODY[last.step] : 'No custody entry')}</span><span>${esc(s.labDest || '')}</span>${(s._history || []).length ? `<button class="linkbtn" type="button" data-act="history" data-id="${s.id}">History (${s._history.length})</button>` : ''}${syncChip(s)}</span></div>`;
  }).join('') : `<div class="empty">No specimens from ${esc(loadName(d.load))} yet.${all.length ? ` <button class="linkbtn" type="button" data-act="scope" data-v="all">Show all loads (${all.length})</button>` : ''}</div>`}
   <p class="xs mut" style="margin:8px 0 0">Scheduled age and actual test time are stored separately. When they differ, the record shows both.</p></section>
  <section class="card" aria-labelledby="h-nsp"><h2 id="h-nsp">Add specimen</h2>
   ${!ok ? `<p class="mut">${esc(M.ROLES[role()])} does not cast specimens. ${S.mode === 'demo' ? 'Switch the demo role to Field technician to try it.' : ''}</p>` : `${draftBanner('specimen', d)}
   ${samplePick('specimen', d, dl)}
   <div class="fld"><span>Type</span><div class="seg" role="group" aria-label="Specimen type">${Object.entries(SPEC_TYPES).map(([k, v]) => `<button type="button" data-act="df" data-k="specimen" data-f="type" data-v="${k}" aria-pressed="${f.type === k}">${v[0]}</button>`).join('')}</div></div>
   <div class="fld req"><span>Fiber in this specimen?</span><div class="seg" role="group" aria-label="Fiber">${Object.entries(FIBER).map(([k, v]) => `<button type="button" data-act="df" data-k="specimen" data-f="fiber" data-v="${k}" aria-pressed="${f.fiber === k}">${k === 'unknown' ? 'Unknown' : v}</button>`).join('')}</div></div>
   <p class="xs mut" style="margin:-4px 0 10px">Required for every specimen. It never copies the pavement's fiber status. Unknown is saved privately as an open item and blocks verification.</p>
   <div class="grid2">${sel('nominalAgeDays', 'Nominal test age', [['', 'Choose…'], ...[3, 7, 14, 28, 56, 90].map(x => [x, x + ' days'])], f.nominalAgeDays, 'data-draft="specimen"')}
   <label class="fld"><span>Dimensions</span><input name="dims" data-draft="specimen" value="${esc(f.dims ?? (f.type ? SPEC_TYPES[f.type][2] : ''))}" placeholder="${esc(f.type ? SPEC_TYPES[f.type][2] : '4 × 8 in')}"></label></div>
   <div class="grid2">${sel('cureType', 'Cure', [['', 'Choose…'], ...Object.entries(M.CURE_TYPES)], f.cureType || '', 'data-draft="specimen"')}<label class="fld"><span>Storage location</span><input name="storage" data-draft="specimen" value="${esc(f.storage || '')}" placeholder="Curing box on site"></label></div>
   <div class="grid2"><label class="fld"><span>Actual fiber dose or addition ID</span><input name="actualDose" data-draft="specimen" value="${esc(f.actualDose || '')}" placeholder="lb/yd³ or addition no."></label><label class="fld"><span>Protocol ID${f.cureType === 'protocol' || f.type === 'prism' || f.type === 'other' ? '' : ' (prisms, other)'}</span><input name="protocol" data-draft="specimen" value="${esc(f.protocol || '')}"></label></div>
   <details class="fld"><summary class="sm">Protection and storage before pickup</summary><div class="grid2"><label class="fld"><span>Low</span><span class="unit"><input name="lowF" data-draft="specimen" inputmode="decimal" value="${esc(f.lowF || '')}"><span class="u">°F</span></span></label><label class="fld"><span>High</span><span class="unit"><input name="highF" data-draft="specimen" inputmode="decimal" value="${esc(f.highF || '')}"><span class="u">°F</span></span></label></div><label class="fld"><span>Logger / history</span><input name="logger" data-draft="specimen" value="${esc(f.logger || '')}"></label></details>
   <label class="fld"><span>Lab destination</span><input name="labDest" data-draft="specimen" value="${esc(f.labDest || '')}"></label>
   <label class="fld"><span>Cast time</span><input type="datetime-local" name="castAt" data-draft="specimen" value="${esc(f.castAt || '')}" placeholder="Now"></label>
   <div class="err" id="spErr" hidden></div>
   <p class="dest">Saves to <b>${esc(loadName(dl))}</b> · <b>${esc(curSample('specimen', d) ? sampleName(curSample('specimen', d)) : 'a new sample')}</b> · <b>${esc(da ? da.name : 'no area')}</b></p>
   <button class="b p w" type="button" data-act="saveSpec">Save specimen to ${esc(loadName(dl))}</button>`}
  </section></div>`;
};

VIEWS.read = d => {
  const groups = M.readingGroups(d.readings.filter(r => S.ctx.scope === 'all' || r.loadId === S.ctx.loadId || !r.loadId));
  const dr = draft('reading'); const f = dr.f;
  const T = M.READING_TYPES[f.type || 'slump'];
  const dl = loadById(dr.ctx.loadId);
  const vs = M.volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  const v = d.volume || {};
  const env = d.env.slice().sort((a, b) => b.eventAt.localeCompare(a.eventAt));
  const lastEnv = env[0];
  const evap = lastEnv && M.evaporation({ concF: lastEnv.concF, airF: lastEnv.ambientF, rh: lastEnv.rh, windMph: lastEnv.windMph });
  const held = d.lots.some(l => l.epdMatch !== 'matched') || vs.needsExplanation || d.tickets.some(t => t.ocr === 'unconfirmed');
  return `<div class="cols"><div>
  <section class="card" aria-labelledby="h-fr"><h2 id="h-fr">Fresh properties</h2>
   ${scopeBar('Readings', d.readings.length, d.readings.filter(r => r.loadId === S.ctx.loadId).length)}
   ${groups.length ? groups.map(g => {
    const TT = M.READING_TYPES[g.type] || { name: g.type };
    const l = loadById(g.loadId);
    return `<div class="item ${g.discrepancy ? 'open' : ''}" data-id="${g.readings[0].id}"><span><b>${esc(TT.name)}</b> <span class="lbl">${esc(l ? loadName(l) : 'site')}</span> ${g.discrepancy ? '<span class="pill open">Two values · both kept</span>' : ''}</span>
     <span class="vals">${g.readings.map(r => esc(r.value) + ' ' + esc(r.unit)).join(' / ')}${g.discrepancy ? ast() : ''}</span>
     <span class="meta">${g.readings.map(r => `<span data-id="${r.id}">${esc(r.value)} ${esc(r.unit)}${marks(r)}${r.sampleId && byId(r.sampleId) ? ' · ' + esc(sampleName(byId(r.sampleId))) + (r.readingNo ? ', reading ' + r.readingNo : '') : ''} · ${esc(r.sourceLabel)} · ${esc(t(r.eventAt))} · ${esc(r.method || '')}${r.samplingPoint ? ' · ' + esc(r.samplingPoint) : ''}</span>`).join('')}${g.discrepancy ? `<span>Difference ${esc(+g.difference.toFixed(3))} ${esc((M.READING_TYPES[g.type] || {}).units?.[0] || '')}. ${esc(g.comparability)}. Not averaged; flagged for review.</span>` : ''}</span></div>`;
  }).join('') : `<div class="empty">No readings for ${esc(loadName(d.load))} yet.</div>`}
  </section>
  <details class="card" ${S.open?.env ? 'open' : ''} data-open="env"><summary><h2>Weather and environment</h2></summary>
   ${env.length ? env.map(e => { const ev = M.evaporation({ concF: M.num(e.concF), airF: M.num(e.ambientF), rh: M.num(e.rh), windMph: M.num(e.windMph) }); return `<div class="item ${ev && ev.lbft2h >= 0.2 ? 'open' : ''}" data-id="${e.id}"><span><b>${esc(t(e.eventAt))}</b> <span class="lbl">${esc(e.instrument || 'instrument not recorded')}</span></span><span class="r">${esc(M.show(e.ambientF, null, '°F'))} air · ${esc(M.show(e.rh, null, '% RH'))}</span><span class="meta"><span>Wind ${esc(M.show(e.windMph, null, 'mph'))}</span><span>Surface ${esc(M.show(e.surfaceF, null, '°F'))}</span><span>Concrete ${esc(M.show(e.concF, null, '°F'))}</span><span>Rain: ${esc(e.rain || 'not recorded')}</span>${e.protection ? `<span>${esc(e.protection)}</span>` : ''}<span>${ev ? `Evaporation ${ev.lbft2h.toFixed(3)} lb/ft²/h${ev.lbft2h >= 0.2 ? ' · at or above 0.2, where ACI 305R calls for precautions against plastic shrinkage cracking' : ''}` : 'Evaporation not computed for this entry'}</span>${syncChip(e)}</span></div>`; }).join('') : '<div class="empty">No conditions recorded.</div>'}
   ${env.length > 1 ? (() => { const a = env.map(e => M.num(e.ambientF)).filter(x => x != null), c = env.map(e => M.num(e.concF)).filter(x => x != null); return `<p class="xs mut">${env.length} readings, ${esc(t(env[env.length - 1].eventAt))} to ${esc(t(env[0].eventAt))}.${a.length ? ` Air ${Math.min(...a)} to ${Math.max(...a)} °F.` : ''}${c.length ? ` Concrete ${Math.min(...c)} to ${Math.max(...c)} °F.` : ''}</p>`; })() : ''}
   <p class="sm" style="margin:10px 0">${evap ? `Evaporation rate <b>${evap.lbft2h.toFixed(3)} lb/ft²/h</b> (${evap.kgm2h.toFixed(2)} kg/m²/h) from the latest entry. Method: ${esc(evap.method)}.` : 'Evaporation not computed: needs concrete and air temperature, humidity and wind from one entry.'} Maturity is not computed and strength is never inferred without a validated, mix-specific calibration.</p>
   ${can('env') ? `<button class="b sm" type="button" data-act="addEnv">${env.length ? 'Record conditions again' : 'Record conditions'}</button><span class="xs mut"> Repeat at least hourly and whenever the weather changes.</span>` : ''}
  </details>
  <details class="card" ${S.open?.tix ? 'open' : ''} data-open="tix"><summary><h2>Tickets and materials</h2></summary>
   ${d.tickets.map(tk => `<div class="item ${tk.ocr === 'unconfirmed' ? 'open' : ''}" data-id="${tk.id}"><span><b class="id">${esc(tk.ticketNo)}</b> <span class="lbl">${esc(loadName(loadById(tk.loadId)))}</span></span><span class="r">${esc(M.show(M.num(tk.yd3), 2, 'yd³'))}</span><span class="meta"><span>Water added at site: ${tk.waterAddedGal === '' || tk.waterAddedGal == null ? 'not recorded' : esc(tk.waterAddedGal) + ' gal'}</span><span>Admixtures: ${esc(tk.admixtures || '—')}</span><span>Fiber: ${esc(tk.fiber || '—')}</span><span>Lot ${esc(tk.binderLot || '—')}</span>${tk.mixId ? `<span>Mix ${esc(tk.mixId)}</span>` : ''}${tk.producer || tk.plant ? `<span>${esc([tk.producer, tk.plant && 'plant ' + tk.plant].filter(Boolean).join(', '))}</span>` : ''}${tk.cementitious ? `<span>Cementitious: ${esc(tk.cementitious)}</span>` : ''}${tk.aggregates ? `<span>Aggregates: ${esc(tk.aggregates)}</span>` : ''}${(tk.ocrCorrections || []).length ? `<span>${tk.ocrCorrections.length} value${tk.ocrCorrections.length === 1 ? '' : 's'} corrected after reading</span>` : ''}${tk.moisture ? `<span>Aggregate correction: ${esc(tk.moisture)}</span>` : ''}${tk.producerRecord ? `<span>Producer record ${esc(tk.producerRecord)}</span>` : ''}${tk.plantWater ? `<span>Plant water ${esc(tk.plantWater)}</span>` : ''}${tk.batchMass ? `<span>Batch mass ${esc(tk.batchMass)}</span>` : ''}${tk.sourceGap ? '<span>Batch record missing (U)</span>' : ''}<span>${tk.photoBlobId ? `Photo kept privately <button class="linkbtn" type="button" data-act="viewPhoto" data-id="${tk.id}">View</button>` : 'No photo'}</span><span>${tk.ocr === 'unconfirmed' ? 'Quantities not yet checked against photo' : tk.ocr === 'confirmed' ? 'Checked against photo' : 'Entered by hand'}</span>${tk.ocr === 'unconfirmed' && can('ticket') ? `<button class="linkbtn" type="button" data-act="confirmTicket" data-id="${tk.id}">Mark checked</button>` : ''}${syncChip(tk)}</span></div>`).join('') || '<div class="empty">No tickets.</div>'}
   ${can('ticket') ? '<div class="row" style="margin:10px 0"><button class="b sm p" type="button" data-act="scanTicket">Scan ticket</button><button class="b sm" type="button" data-act="addTicket">Type ticket</button></div>' : ''}
   <h3 style="margin:12px 0 4px;font-size:15px">Material lots</h3>
   ${d.lots.map(l => `<div class="item ${l.epdMatch !== 'matched' ? 'open' : ''}" data-id="${l.id}"><span><b>${esc(l.material)}</b> · lot <b class="mono">${esc(l.lotNo)}</b> <span class="lbl">${esc(l.supplier || '')}</span></span><span class="r"><span class="pill ${l.epdMatch === 'matched' ? 'ok' : 'open'}">${l.epdMatch === 'matched' ? 'EPD ' + esc(l.epdId) : 'EPD match open'}</span></span>${can('lot') ? `<span class="meta"><button class="linkbtn" type="button" data-act="epd" data-id="${l.id}">Match to EPD</button></span>` : ''}</div>`).join('') || '<div class="empty">No lots.</div>'}
   ${can('lot') ? '<button class="b sm" type="button" data-act="addLot" style="margin-top:8px">Add material lot</button>' : ''}
  </details></div><div>
  <section class="card" aria-labelledby="h-nr"><h2 id="h-nr">Add a reading</h2>
   ${!can('reading') ? `<p class="mut">${esc(M.ROLES[role()])} does not record fresh properties.</p>` : `${draftBanner('reading', d)}
   ${sel('type', 'Measurement', Object.entries(M.READING_TYPES).map(([k, x]) => [k, x.name]), f.type || 'slump', 'data-draft="reading"')}
   ${f.type === 'amb_temp' ? '' : samplePick('reading', d, dl)}
   <label class="fld req"><span>Value</span><span class="unit"><input name="value" data-draft="reading" inputmode="decimal" value="${esc(f.value || '')}" autocomplete="off"><select name="unit" data-draft="reading" aria-label="Unit">${T.units.map(u => `<option ${u === (f.unit || T.units[0]) ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></span></label>
   <div class="grid2">${sel('source', 'Source', [['crew', 'Crew'], ['lab', 'Testing lab'], ['plant', 'Plant']], f.source || (role() === 'field_tech' || role() === 'lab' ? 'lab' : role() === 'plant' ? 'plant' : 'crew'), 'data-draft="reading"')}
   <label class="fld"><span>Method</span><input name="method" data-draft="reading" value="${esc(f.method ?? T.method)}"></label></div>
   <label class="fld"><span>Sampling point</span><input name="samplingPoint" data-draft="reading" value="${esc(f.samplingPoint || '')}" placeholder="Discharge, middle third"></label>
   <label class="fld"><span>Time measured</span><input type="datetime-local" name="eventAt" data-draft="reading" value="${esc(f.eventAt || '')}"></label>
   <div class="err" id="rdErr" hidden></div>
   <p class="dest">Saves to <b>${esc(f.type === 'amb_temp' ? 'the site (no load)' : loadName(dl))}</b> as ${esc(me().name)}</p>
   <button class="b p w" type="button" data-act="saveReading">Save reading${f.type === 'amb_temp' ? '' : ' to ' + esc(loadName(dl))}</button>`}
  </section>
  <section class="card" aria-labelledby="h-vol" data-id="volume"><h2 id="h-vol">Volume reconciliation</h2>
   ${vs.incomplete ? `<p class="draftnote" role="note"><b>Incomplete.</b> ${esc([vs.missingTickets.length && 'No ticketed quantity for ' + vs.missingTickets.join(', ') + '.', vs.missingAreas.length && 'Missing area or thickness for ' + vs.missingAreas.join(', ') + '.', !d.areas.length && 'No placement area.'].filter(Boolean).join(' '))} No difference is calculated until every ticket and area is complete.</p>` : ''}
   <div class="kv"><div><span class="lbl">Ticketed (${d.loads.length} load${d.loads.length === 1 ? '' : 's'})</span><b>${vs.ticketed == null ? `${vs.ticketedKnown.toFixed(2)} yd³${ast()}` : vs.ticketed.toFixed(2) + ' yd³' + (vs.verified ? '' : ast())}</b>${vs.ticketed == null ? astNote('Partial: ' + vs.missingTickets.join(', ') + ' missing') : vs.verified ? '' : astNote('Not yet verified')}</div><div><span class="lbl">Geometric estimate</span><b>${vs.geometric == null ? 'not calculated' : vs.geometric.toFixed(2) + ' yd³' + (vs.verified ? '' : ast())}</b>${vs.geometric == null ? '' : vs.verified ? '' : astNote('Not yet verified')}</div>
   ${vs.measuredThicknessYd3 != null ? `<div><span class="lbl">At measured thickness</span><b>${vs.measuredThicknessYd3.toFixed(2)} yd³</b></div>` : ''}${['returned', 'wasted', 'sampled', 'delivered'].map(k => `<div><span class="lbl">${{ returned: 'Returned', wasted: 'Wasted', sampled: 'Testing samples', delivered: 'Delivered' }[k]}</span><b class="${vs[k] == null ? 'mut' : ''}" style="${vs[k] == null ? 'font-size:15px' : ''}">${esc(M.show(vs[k], 2, 'yd³'))}</b></div>`).join('')}</div>
   <table class="t" style="margin-top:10px"><thead><tr><th>Area</th><th class="n">ft²</th><th class="n">in</th><th class="n">yd³</th></tr></thead><tbody>${d.areas.map(a => `<tr data-id="${a.id}"><td>${esc(a.name)}</td><td class="n">${esc(M.show(a.areaFt2))}</td><td class="n">${esc(M.show(a.thicknessIn))}</td><td class="n">${M.num(a.areaFt2) && M.num(a.thicknessIn) ? M.areaYd3(a.areaFt2, a.thicknessIn).toFixed(2) : '—'}</td></tr>`).join('')}</tbody></table>
   ${zoneBlock(d, vs)}
   <p class="xs mut">Uniform thickness: ft² × in ÷ 324. Each area counts once. Full precision is kept; display rounds to 0.01. A blank field means not recorded, never zero.</p>
   ${vs.incomplete ? '' : `<p class="sm">${Math.abs(vs.diff) < 0.005 ? '<span class="pill ok">Agrees</span>' : `<span class="pill open">Difference ${vs.diff.toFixed(2)} yd³${vs.pct == null ? '' : ' · ' + vs.pct.toFixed(2) + '% of ticketed'}</span>`} The difference is never assigned to waste automatically.</p>`}
   <p class="sm">${vs.verified ? `<span class="pill ok">Verified</span> by ${esc(vs.verifiedBy.name)} · ${esc(M.ROLES[vs.verifiedBy.role] || '')} · ${esc(dt(vs.verifiedBy.at))}` : '<span class="pill open">Not verified</span> Calculated and actual quantities need a crew lead or technical reviewer to verify them. Any later change clears the verification.'}</p>
   ${can('volume') ? `<div class="grid2">${[['delivered', 'Delivered'], ['returned', 'Returned'], ['wasted', 'Wasted'], ['sampled', 'Testing samples'], ['overEx', 'Over-excavation'], ['actualThk', 'Measured thickness', 'in'], ['measuredYield', 'Measured yield'], ['density', 'Fresh density', 'lb/ft³']].map(([k, l, u]) => `<label class="fld"><span>${l}</span><span class="unit"><input name="${k}" data-vol="${k}" inputmode="decimal" value="${esc(v[k] ?? '')}"><span class="u">${u || 'yd³'}</span></span></label>`).join('')}</div>
   <label class="fld ${vs.needsExplanation ? 'req' : ''}"><span>Explanation of the difference</span><textarea name="explanation" data-vol="explanation">${esc(v.explanation || '')}</textarea></label>
   <button class="b sm p" type="button" data-act="saveVol">Save volume</button>${(role() === 'crew_lead' || role() === 'reviewer') && !vs.incomplete && !vs.verified ? ' <button class="b sm l" type="button" data-act="verifyVol">Verify quantities</button>' : ''}${d.volume && (d.volume._history || []).length ? ` <button class="linkbtn sm" type="button" data-act="history" data-id="${d.volume.id}">History (${d.volume._history.length})</button>` : ''}${d.areas.length && can('area') ? ' <button class="b sm" type="button" data-act="addArea">Add placement area</button>' : ''}` : ''}
  </section>
  <section class="card" aria-labelledby="h-co2"><h2 id="h-co2">Carbon accounting</h2>
   ${held ? `<p class="sm"><span class="pill open">Held</span> No material-specific carbon figure is calculated for this pour. ${[d.lots.some(l => l.epdMatch !== 'matched') && 'A binder lot is not matched to its EPD.', vs.needsExplanation && 'The volume difference is unexplained.', d.tickets.some(t => t.ocr === 'unconfirmed') && 'Ticket quantities are unchecked.'].filter(Boolean).join(' ')} Unreviewed quantities never become a published reduction claim.</p>` : '<p class="sm"><span class="pill ok">Inputs complete</span> Quantities can go to technical review. Carbon figures are calculated in the OpenBatch Platform after approval, not on this device.</p>'}
  </section></div></div>`;
};

VIEWS.rate = d => {
  let r = d.ratings[0];
  const draftR = S.drafts.rating && S.drafts.rating.pourId === S.ctx.pourId ? S.drafts.rating : null;
  const cur = draftR || (r ? { ...r } : { referenceMix: d.pour.referenceMix || '', role: '', scope: S.ctx.areaId ? [S.ctx.areaId] : [], conditions: '', ratings: {} });
  const a = M.assessRating(cur);
  const locked = r && r.submittedAt;
  const okRole = can('rating');
  return `<section class="score" aria-live="polite"><div><div class="sm" style="color:#C9D6D1">Your FCI · ${esc(M.RUBRIC.id)} ${esc(M.RUBRIC.version)}</div><div class="n">${locked ? 'Submitted' : a.complete ? 'Pending' : 'Incomplete'}</div></div>
   <div class="w">${a.complete ? `Complete: ${a.rated} of ${a.applicable} categories rated. Score pending until the production rubric is approved (${esc(M.RUBRIC.version)} is a ${esc(M.RUBRIC.status)}).` : esc(a.why.join('. ')) + '.'}</div></section>
  <section class="card"><p class="motto">Rate the material, never the crew.</p>
   <p class="sm mut" style="margin:0 0 10px">1–5 against the named comparison mix. 3 means comparable with normal effort; any other score needs a reason. N/A is not the same as unanswered. Other evaluators cannot see your ratings, and theirs are not on this device.</p>
   ${!okRole ? `<p class="mut">${esc(M.ROLES[role()])} is not an evaluator for this pour.${S.mode === 'demo' ? ' Switch the demo role to Crew lead, Finisher or Field technician.' : ''}</p>` : `
   <div class="grid2"><label class="fld req"><span>Comparison mix</span><input name="referenceMix" data-rate="referenceMix" value="${esc(cur.referenceMix || '')}" ${locked ? 'disabled' : ''}></label>
   <label class="fld"><span>Your role on this pour</span><input name="role" data-rate="role" value="${esc(cur.role || '')}" placeholder="Lead cement mason" ${locked ? 'disabled' : ''}></label></div>
   <div class="grid2"><label class="fld"><span>Placement scope</span><select data-rate="scopeArea" ${locked ? 'disabled' : ''}>${d.areas.map(x => `<option value="${x.id}" ${(cur.scope || []).includes(x.id) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
   <label class="fld"><span>Conditions</span><input data-rate="conditions" value="${esc(cur.conditions || '')}" placeholder="Air temperature, wind, sun" ${locked ? 'disabled' : ''}></label></div>
   <p class="xs mut">Evaluator: ${esc(me().name)} · rubric ${esc(M.RUBRIC.id)} ${esc(M.RUBRIC.version)} (${esc(M.RUBRIC.status)})</p>`}
  </section>
  ${okRole ? `<section class="card" aria-labelledby="h-cats"><h2 id="h-cats">Categories</h2>${[...M.FCI_CATS, ['__opt'], ...M.FCI_OPTIONAL].map(([id, n, hint]) => {
    if (id === '__opt') return '<h3 style="font-size:16px;margin:16px 0 2px">Optional pilot observations</h3><p class="xs mut" style="margin:0 0 6px">Excluded from the original eight. Same scale and reason rule. Never counted toward completeness or any score.</p>';
    const x = (cur.ratings || {})[id] || {};
    const need = (x.status === 'rated' && x.value !== 3 || x.status === 'na') && !(x.reason || '').trim();
    return `<div class="cat" data-id="cat-${id}"><p class="h">${esc(n)}<span>${x.status === 'na' ? 'Not applicable' : x.value ? x.value + ' · ' + esc(M.FCI_ANCHORS[x.value]) : 'Not rated'}</span></p><p class="xs mut" style="margin:0">${esc(hint)}</p>
     <div class="rate" role="group" aria-label="${esc(n)}">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-act="rateV" data-c="${id}" data-v="${v}" aria-pressed="${x.status === 'rated' && x.value === v}" ${locked ? 'disabled' : ''} aria-label="${v}: ${esc(M.FCI_ANCHORS[v])}">${v}</button>`).join('')}<button type="button" data-act="rateV" data-c="${id}" data-v="na" aria-pressed="${x.status === 'na'}" ${locked ? 'disabled' : ''}>N/A</button></div>
     ${x.status && (x.status === 'na' || x.value !== 3) ? `<input data-reason="${id}" class="${need ? 'need' : ''}" placeholder="${x.status === 'na' ? 'Why not applicable?' : 'Why? Required when not 3'}" value="${esc(x.reason || '')}" aria-label="Reason for ${esc(n)}" ${locked ? 'disabled' : ''}>` : ''}</div>`;
  }).join('')}
   <div class="row" style="margin-top:12px">${locked ? `<p class="sm">Submitted ${esc(dt(r.submittedAt))}. Submitted ratings are final.</p>` : `<button class="b p" type="button" data-act="saveRating">Save draft ratings</button><button class="b l" type="button" data-act="submitRating">Submit ratings</button>`}</div></section>` : ''}`;
};

VIEWS.rec = d => {
  const items = M.openItems(itemsInput(d));
  const st = d.pour.state || 'draft';
  const idx = M.RECORD_STATES.indexOf(st);
  const trs = (S.mode === 'demo' ? S.transitions : S.transitions).filter(x => x.pourId === d.pour.id);
  const media = d.media;
  const rows = recordRows(d);
  const pub = publicDataset(d);
  return `<section class="card" aria-labelledby="h-st"><div class="h"><h2 id="h-st">${esc(d.pour.name)}</h2><span class="sm mut">${d.pour.pourCode ? 'Pour ID <b class="mono">' + esc(d.pour.pourCode) + '</b> · ' : ''}${esc(d.pour.deliveryMode === 'site-batch' ? 'Site batching' : 'Ready-mix')} · ${esc(d.pour.mixRevision || 'mix revision not set')}</span></div>
   <ol class="track" aria-label="Review status">${M.RECORD_STATES.map((s, i) => `<li class="${i < idx ? 'done' : i === idx ? 'cur' : ''}" ${i === idx ? 'aria-current="step"' : ''}>${esc(M.STATE_LABEL[s])}</li>`).join('')}</ol>
   <p class="sm mut" style="margin:0 0 8px">Sent for review is not approval, and approval is not public release. Syncing never moves a record. ${S.mode === 'pilot' ? `${S.queueN} entr${S.queueN === 1 ? 'y' : 'ies'} on this device await sync.` : 'Demo: transitions stay on this device.'}</p>
   <div class="row">${transitionButtons(st)}</div>
   ${trs.length ? `<ul class="log" style="margin-top:10px">${trs.map(x => `<li><span class="t">${esc(M.STATE_LABEL[x.to])}</span><span>${esc(x.by)} · ${esc(M.ROLES[x.role] || x.role)}${x.reason ? ' · ' + esc(x.reason) : ''}</span><span class="s">${esc(dt(x.at))}</span></li>`).join('')}</ul>` : ''}
  </section>
  <section class="card" aria-labelledby="h-oi"><h2 id="h-oi">${items.length} open item${items.length === 1 ? '' : 's'}</h2>
   ${items.length ? `<ul class="openl">${items.map(i => `<li><button type="button" data-act="goItem" data-tab="${i.ref.tab}" data-id="${esc(i.ref.id)}"><span class="sev ${i.severity}">${{ block: 'Blocks', review: 'Review', note: 'Note' }[i.severity]}</span><span>${esc(i.text)}</span></button>${can('issue') && !/^Issue \d+:/.test(i.text) ? `<button class="linkbtn issuebtn" type="button" data-act="newIssue" data-ref="${esc(i.ref.id || '')}" data-text="${esc(i.text)}">Log as issue</button>` : ''}</li>`).join('')}</ul>` : '<p>No open items.</p>'}
   <p class="xs mut">Select an item to open the entry it comes from. The record can go to technical review with gaps; they stay listed.</p></section>
  ${issueLog(d)}
  ${setupCard(d)}
  ${closeoutCard(d)}
  ${S.mode === 'pilot' && role() === 'reviewer' && S.conflicts.length ? `<section class="card"><h2>Conflicts to reconcile</h2>${S.conflicts.map(c => `<div class="item open" data-id="${c.id}"><span><b>${esc((byId(c.entry_id) || {}).kind || 'Entry')}</b> edited on two devices</span><span class="r"><button class="b sm" type="button" data-act="resolve" data-id="${c.id}">Compare and resolve</button></span><span class="meta"><span>Incoming by ${esc(c.incoming && c.incoming.editedBy ? c.incoming.editedBy.name : '')}</span><span>${esc(dt(c.created_at))}</span>${c.reason ? `<span>${esc(c.reason)}</span>` : ''}</span></div>`).join('')}</section>` : ''}
  <section class="card" aria-labelledby="h-ph"><div class="h"><h2 id="h-ph">Photos · ${media.filter(m => m.release && m.release.status === 'released').length} of ${media.length} released</h2>${can('media') ? `<label class="b sm" style="cursor:pointer">Add photo<input type="file" accept="image/*" capture="environment" data-act="photo" class="sr"></label>` : ''}</div>
   ${media.length ? `<div class="phs">${media.map(m => `<button type="button" data-act="openPhoto" data-id="${m.id}"><img alt="${esc(m.caption)}" data-blob="${esc(m.blobId)}"><span>${esc(m.caption)}</span><span class="pill ${m.release && m.release.status === 'released' ? 'ok' : m.release && m.release.status === 'revoked' ? 'bad' : 'mut'}" style="margin:2px 6px 0">${esc({ released: 'Released', revoked: 'Revoked', private: 'Private' }[(m.release || {}).status || 'private'])}</span></button>`).join('')}</div>` : '<div class="empty">No photos.</div>'}
   <p class="xs mut" style="margin:8px 0 0">Every photo starts private. Release needs a documented scope and an authorized reviewer. Public copies are re-encoded without location metadata. Revoked photos leave later releases.</p></section>
  <section class="card" aria-labelledby="h-gr"><h2 id="h-gr">Generated record</h2><div class="scroll"><table class="t"><thead><tr><th>Entry</th><th>Value</th><th>Evidence</th><th>Status</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.entry)}</td><td>${esc(r.value)}${r.status === 'Open item' ? ast() : ''}${r.status === 'Open item' && r.note ? astNote(r.note) : ''}</td><td class="xs">${esc(r.source)}</td><td><span class="pill ${r.status === 'Open item' ? 'open' : r.status === 'Verified' ? 'ok' : 'mut'}">${esc(r.status)}</span></td></tr>`).join('')}</tbody></table></div>
   <p class="xs mut">Linked: ${d.tickets.length} ticket${d.tickets.length === 1 ? '' : 's'}, ${d.labtests.length} lab test${d.labtests.length === 1 ? '' : 's'}, ${d.custody.length} custody entr${d.custody.length === 1 ? 'y' : 'ies'}, ${d.corrections.length} correction${d.corrections.length === 1 ? '' : 's'}.</p></section>
  ${whereItGoes(d)}
  ${Object.entries(MODULES).map(([k, m]) => moduleCard(k, m, d)).join('')}
  <section class="card" aria-labelledby="h-ex"><h2 id="h-ex">Exports</h2>
   <div class="row"><button class="b sm p" type="button" data-act="printSheets">Print in paper sheet order</button><button class="b sm" type="button" data-act="exportCSV">CSV (measurements)</button><button class="b sm" type="button" data-act="exportJSON" data-scope="internal">JSON, internal</button><button class="b sm" type="button" data-act="exportJSON" data-scope="public">JSON, public preview</button><button class="b sm" type="button" data-act="printReport">Printable report (PDF)</button></div>
   <details style="margin-top:10px"><summary class="sm"><b>Public export preview</b></summary><p class="xs mut">${S.mode === 'demo' ? 'Sample data: never for publication.' : 'Only a released revision is published, from the field service, never from this device.'} No names, cost or workforce data, unreleased photos or restricted reports.</p><pre>${esc(JSON.stringify(pub, null, 1))}</pre></details>
  </section>
  ${S.mode === 'local' ? `<section class="card"><h2>This phone's record</h2><p class="sm">Saved only on this phone and never sent. ${S.lastBackup ? 'Last backup ' + esc(dt(S.lastBackup)) + '.' : '<b>No backup yet.</b>'} A backup file holds every entry and photo; keep it somewhere other than this phone. The paper record stays the official record.</p><div class="row"><button class="b sm p" type="button" data-act="backup">Back up now</button><button class="b sm" type="button" data-act="restore">Restore a backup</button><button class="b sm danger" type="button" data-act="wipeLocal">Delete from this phone</button></div></section>` : ''}
  ${S.mode === 'demo' ? `<section class="card"><h2>Demo</h2><p class="sm">All records here are fictional. Reset returns the sample pour to its starting point.</p><button class="b sm danger" type="button" data-act="resetDemo">Reset the sample pour</button></section>` : ''}`;
};

// ------------------------------------------------------------------ paper sheets 1, 5 and 10
const SETUP = [['slumpLimits', 'Slump limits (in)'], ['slumpLimitsSource', 'Source of the limits'], ['siteAddress', 'Site address / location'], ['crewLead', 'Crew lead'], ['testingLab', 'Testing lab / technician'], ['crewSize', 'Crew size'], ['producer', 'Producer / plant'], ['mixId', 'Mix ID + revision'], ['sheet7', 'Sheet 7 ID'], ['binder', 'Binder + supplier'], ['binderLot', 'Binder lot #'], ['fiberPlanned', 'Fiber type + planned dose / unit'], ['admixtures', 'Admixtures'], ['baseCondition', 'Subgrade / base condition'], ['equipment', 'Equipment on site']];
function setupCard(d) {
  const p = d.pour; const n = SETUP.filter(([k]) => String(p[k] ?? '').trim()).length;
  return `<details class="card" data-open="setup" ${S.open?.setup ? 'open' : ''}><summary><h2>Pour setup (Sheet 1)</h2><span class="sm mut">${n} of ${SETUP.length}</span></summary>
   <div class="kv">${SETUP.map(([k, l]) => `<div><span class="lbl">${esc(l)}</span><b class="${String(p[k] ?? '').trim() ? '' : 'mut'}" style="font-size:15px">${esc(String(p[k] ?? '').trim() || 'blank')}</b></div>`).join('')}</div>
   <p class="xs mut">Areas: ${d.areas.map((x, i) => esc((x.code || M.letterAt(i)) + ' ' + x.name)).join(', ') || 'none'}. Blank means unrecorded.</p>
   ${can('pour') ? '<button class="b sm" type="button" data-act="editSetup">Edit setup</button>' : ''}</details>`;
}
ACT.editSetup = async () => {
  const p = D().pour;
  const r = await ask({ title: 'Pour setup (Sheet 1)', body: fld('pourCode', 'Pour ID', p.pourCode || '') + SETUP.map(([k, l]) => fld(k, l, p[k] ?? '', 'text', k === 'crewSize' ? 'inputmode="numeric"' : '')).join(''), buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: () => null });
  if (!r) return;
  await record('pour', r.vals, { existing: p, reason: 'Pour setup edited', msg: 'Setup saved' });
  S.open = { ...(S.open || {}), setup: true }; render();
};
function closeoutCard(d) {
  const c = d.pour.closeout || {}; const done = M.CLOSEOUT.filter(([k]) => c[k]).length;
  return `<details class="card" data-open="closeout" ${S.open?.closeout ? 'open' : ''}><summary><h2>Before you leave (Sheet 5)</h2><span class="sm mut">${done} of ${M.CLOSEOUT.length}</span></summary>
   ${M.CLOSEOUT.map(([k, l]) => `<label class="chk"><input type="checkbox" data-act="closeout" data-k="${k}" ${c[k] ? 'checked' : ''} ${can('pour') ? '' : 'disabled'}> ${esc(l)}${c[k] ? ` <span class="xs mut">· ${esc(c[k].by)} · ${esc(t(c[k].at))}</span>` : ''}</label>`).join('')}
   <p class="xs mut">Link exceptions to the verification log.</p></details>`;
}
ACT.closeout = async b => {
  const p = D().pour; const c = { ...(p.closeout || {}) };
  if (c[b.dataset.k]) delete c[b.dataset.k]; else c[b.dataset.k] = { by: me().name, at: new Date().toISOString() };
  await record('pour', { closeout: c }, { existing: p, reason: 'Close-out checklist', quiet: true });
  S.open = { ...(S.open || {}), closeout: true }; render();
};
function issueLog(d) {
  return `<section class="card" aria-labelledby="h-vl"><div class="h"><h2 id="h-vl">Verification log (Sheet 10)</h2>${can('issue') ? '<button class="b sm" type="button" data-act="newIssue">Log issue</button>' : ''}</div>
   ${d.issues.length ? d.issues.map(x => `<div class="item ${x.status === 'resolved' ? '' : 'open'}" data-id="${x.id}"><span><b>Issue ${esc(x.no)}</b> <span class="pill ${x.status === 'resolved' ? 'ok' : 'open'}">${esc(M.ISSUE_STATUS[x.status] || x.status)}</span> ${esc(x.reason || '')}</span>
     <span class="meta">${x.original && x.original.value ? `<span>Original: ${esc(x.original.value)} ${esc(x.original.unit || '')}${x.original.source ? ' · ' + esc(x.original.source) : ''}</span>` : ''}${x.competing && x.competing.value ? `<span>Competing: ${esc(x.competing.value)} ${esc(x.competing.unit || '')}${x.competing.source ? ' · ' + esc(x.competing.source) : ''}</span>` : ''}${x.owner ? `<span>Owner ${esc(x.owner)}${x.due ? ', due ' + esc(x.due) : ''}</span>` : ''}${x.verifiedValue ? `<span>Verified: ${esc(x.verifiedValue)} ${esc(x.verifiedUnit || '')}${x.evidence ? ' · evidence ' + esc(x.evidence) : ''}</span>` : ''}${x.disposition ? `<span>${esc(x.disposition)}</span>` : ''}${can('issue') ? `<button class="linkbtn" type="button" data-act="editIssue" data-id="${x.id}">Review</button>` : ''}${(x._history || []).length ? `<button class="linkbtn" type="button" data-act="history" data-id="${x.id}">History (${x._history.length})</button>` : ''}${syncChip(x)}</span></div>`).join('') : '<div class="empty">No issues logged.</div>'}
   <p class="xs mut">Keep the original: both readings stay legible and nothing is averaged. A verified value is recorded only when evidence establishes it. Marks: ${Object.entries(M.FLAGS).map(([k, v]) => esc(k) + ' ' + esc(v)).join(' · ')}.</p></section>`;
}
const issueBody = (x = {}) => `${fld('reason', 'Reason for flag / what needs review', x.reason || '', 'text', 'required')}${fld('origin', 'Origin sheet / field', x.origin || '')}
  <div class="grid2">${fld('origValue', 'Original value', (x.original || {}).value || '')}${fld('origUnit', 'Unit', (x.original || {}).unit || '')}</div>${fld('origSource', 'Original source / observer', (x.original || {}).source || '')}
  <div class="grid2">${fld('compValue', 'Competing value', (x.competing || {}).value || '')}${fld('compUnit', 'Unit', (x.competing || {}).unit || '')}</div>${fld('compSource', 'Competing source / observer', (x.competing || {}).source || '')}
  <div class="grid2">${fld('owner', 'Owner', x.owner || '')}${fld('due', 'Due date', x.due || '', 'date')}</div>${fld('lateReason', 'Reason if more than 10 minutes late', x.lateReason || '')}${fld('estimateBasis', 'Estimate basis, reason for N/A or impact of missing information', x.estimateBasis || '')}`;
const issueVals = v => ({ reason: v.reason, origin: v.origin, original: { value: v.origValue, unit: v.origUnit, source: v.origSource }, competing: { value: v.compValue, unit: v.compUnit, source: v.compSource }, owner: v.owner, due: v.due, lateReason: v.lateReason, estimateBasis: v.estimateBasis });
ACT.newIssue = async b => {
  const d = D(); const no = M.nextIssueNo(d.issues);
  const ref = b && b.dataset.ref ? byId(b.dataset.ref) : null;
  const r = await ask({ title: 'Issue ' + no, body: issueBody({ reason: b && b.dataset.text || '', origin: ref ? ref.kind : '' }), buttons: [['cancel', 'Cancel'], ['ok', 'Log issue ' + no, 'p']], form: v => !v.reason.trim() ? 'Say what needs review.' : null });
  if (!r) return;
  await record('issue', { no, status: 'open', linkedIds: ref ? [ref.id] : [], ...issueVals(r.vals) }, { msg: 'Issue ' + no + ' logged' });
  render();
};
ACT.editIssue = async b => {
  const x = byId(b.dataset.id);
  const r = await ask({ title: 'Issue ' + x.no, body: issueBody(x) + `${sel('status', 'Status', Object.entries(M.ISSUE_STATUS), x.status)}${fld('disposition', 'Disposition and reason / remaining action', x.disposition || '')}<div class="grid2">${fld('verifiedValue', 'Verified value', x.verifiedValue || '')}${fld('verifiedUnit', 'Unit', x.verifiedUnit || '')}</div>${fld('evidence', 'Supporting evidence ID + revision', x.evidence || '')}<h3 style="font-size:15px;margin:8px 0">Review evidence${(x.evidenceLog || []).length ? ' (' + x.evidenceLog.length + ' so far)' : ''}</h3>${(x.evidenceLog || []).map(e => `<p class="xs">${esc(dt(e.at))} · ${esc(e.doc)} · ${esc(e.finding)} · ${esc(e.by)}</p>`).join('')}<div class="grid2">${fld('evDoc', 'Document, photo or witness ID')}${fld('evFinding', 'Finding / conflict')}</div>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.reason.trim() ? 'Say what needs review.' : v.verifiedValue.trim() && !v.evidence.trim() ? 'A verified value needs its supporting evidence.' : v.status === 'resolved' && !v.disposition.trim() ? 'Give the disposition and reason before resolving.' : null });
  if (!r) return;
  const v = r.vals;
  await record('issue', { ...issueVals(v), status: v.status, disposition: v.disposition, verifiedValue: v.verifiedValue, verifiedUnit: v.verifiedUnit, evidence: v.evidence, evidenceLog: v.evDoc.trim() || v.evFinding.trim() ? [...(x.evidenceLog || []), { at: new Date().toISOString(), doc: v.evDoc, finding: v.evFinding, by: me().name }] : (x.evidenceLog || []) }, { existing: x, reason: 'Issue reviewed', msg: 'Issue ' + x.no + ' saved' });
  render();
};

function transitionButtons(st) {
  const out = [];
  for (const [a, l] of [['submit', 'Send to technical review'], ['start_review', 'Start technical review'], ['approve', 'Approve this revision'], ['return', 'Return for correction'], ['release', 'Authorize public release']]) {
    let c = M.checkTransition(a, st, role());
    if (!M.TRANSITIONS[a].from.includes(st)) continue;
    if (a === 'release' && c.ok) { const bl = M.releaseBlockers(itemsInput(D())); if (bl.length) c = { ok: false, why: `${bl.length} item${bl.length === 1 ? '' : 's'} block release until resolved` }; }
    out.push(`<button class="b ${a === 'submit' ? 'l' : a === 'return' ? 'q' : 'p'}" type="button" data-act="transition" data-a="${a}" ${c.ok ? '' : 'disabled'} title="${esc(c.ok ? '' : c.why)}">${esc(l)}</button>${c.ok ? '' : `<span class="xs mut">${esc(c.why)}</span>`}`);
  }
  return out.join('') || '<span class="sm mut">Released. A new revision starts from a return for correction.</span>';
}

function defectLine(n, d) {
  const { checks, last } = M.defectStatus(d.notes, n.id);
  return `<br><span class="pill ${!last ? 'open' : last.status === 'worse' ? 'open' : 'mut'}">${last ? esc(M.DEFECT_STATUS[last.status]) + ' · ' + esc(last.checkedOn || '') : 'No follow-up yet'}</span>${checks.length > 1 ? ` <span class="xs mut">${checks.length} follow-ups: ${checks.map(c => esc(M.DEFECT_STATUS[c.status])).join(' → ')}</span>` : ''}${can('note') ? ` <button class="linkbtn" type="button" data-act="defectCheck" data-id="${n.id}">Record follow-up</button>` : ''}`;
}
// One entry, many uses: a released record feeds each OpenBatch module from the same data, never retyped.
function whereItGoes(d) {
  const P = SITE + 'platform/#', W = SITE + '#/';
  const rows = [
    ['Field Results & Lab', P + 'lab', 'Fresh readings, specimens, custody and lab results, with nominal and actual ages'],
    ['Data Reconciliation', P + 'recon', 'Differing readings, ticketed vs geometric volume and open items, with both values kept'],
    ['Carbon Accounting', P + 'carbon', 'Verified ticket quantities and binder lots. Held until every lot matches its EPD'],
    ['Constructability Index', W + 'constructability', 'Independent OB-FCI-001 ratings. Score pending until the rubric is approved'],
    ['Research Programs', P + 'programs', 'Each figure is tagged with its research question (strength, workability, constructability, volume)'],
    ['Research Library', P + 'library', 'The released record and its revision become a citable field record'],
    ['Reports & Downloads', P + 'reports', 'Public JSON and CSV carry status and notes, never names or unreleased photos'],
  ];
  return `<section class="card"><h2 id="h-where">Where this record goes</h2><p class="sm">After technical review and release, the same entries feed each OpenBatch module. Nothing is typed twice, and unverified figures keep their asterisk and note everywhere they appear.</p>
   <div class="pick">${rows.map(([l, h, x]) => `<a class="b q" href="${h}" style="justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start;padding:10px 14px"><b>${esc(l)}</b><span class="xs mut" style="font-weight:500">${esc(x)}</span></a>`).join('')}</div>
   <p class="xs mut">${S.mode === 'demo' ? 'Sample records never enter OpenBatch modules.' : 'Records reach the public platform only through a release that a reviewer approves.'}</p></section>`;
}
function zoneBlock(d, vs) {
  const z = M.zoneSummary(d.areas, vs, d.volume);
  return `<h3 style="font-size:15px;margin:12px 0 4px">Measured placement (Sheet 5)</h3>
   <div class="scroll"><table class="t"><thead><tr><th>Area</th><th>Actual ft²</th><th>Rep. in</th><th>Basis</th><th>Zone yd³</th></tr></thead><tbody>${z.zones.map(x => `<tr><td>${esc(x.code ? x.code + ' · ' : '')}${esc(x.name)}</td><td>${esc(M.show(x.ft2, null, ''))}</td><td>${esc(M.show(x.t, null, ''))}</td><td>${esc(x.basis || '—')}</td><td>${x.yd3 == null ? '<span class="mut">blank</span>' : x.yd3.toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
   <div class="kv"><div><span class="lbl">Geometric (sum of zones)</span><b>${z.geometric == null ? 'Incomplete' : z.geometric.toFixed(2) + ' yd³'}</b></div><div><span class="lbl">Gross difference</span><b>${z.gross == null ? 'Incomplete' : z.gross.toFixed(2) + ' yd³'}</b></div><div><span class="lbl">Unexplained balance</span><b>${z.balance == null ? 'Incomplete' : z.balance.toFixed(2) + ' yd³'}</b>${z.balance == null ? astNote('Missing: ' + z.balanceMissing.join(', ')) : ''}</div></div>
   ${can('area') ? '<button class="b sm" type="button" data-act="measureAreas">Enter measured areas</button>' : ''}
   <p class="xs mut">Gross = ticketed − geometric. Balance = ticketed − returned − wasted − test use − geometric. A missing input leaves the result blank.</p>`;
}
ACT.measureAreas = async () => {
  const d = D();
  const r = await ask({ title: 'Measured placement', body: d.areas.map((x, i) => `<h3 style="font-size:15px;margin:8px 0">${esc(x.code || M.letterAt(i))} · ${esc(x.name)}</h3><div class="grid2">${fld('ft2_' + i, 'Actual area', x.measuredFt2 ?? '', 'text', 'inputmode="decimal"', 'ft²')}${fld('t_' + i, 'Representative thickness', x.repThicknessIn ?? '', 'text', 'inputmode="decimal"', 'in')}</div>${fld('vals_' + i, 'Thickness locations + values (in)', x.thicknessValues || '')}${fld('basis_' + i, 'Basis for thickness', x.thicknessBasis || '', 'text', 'placeholder="Probe at 6 points; average"')}`).join(''),
    buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => Object.entries(v).some(([k, x]) => /^(ft2|t)_/.test(k) && x !== '' && !isFinite(Number(x))) ? 'Areas and thicknesses must be numbers.' : null });
  if (!r) return;
  for (const [i, x] of d.areas.entries()) {
    const f = { code: x.code || M.letterAt(i), measuredFt2: r.vals['ft2_' + i] === '' ? '' : Number(r.vals['ft2_' + i]), repThicknessIn: r.vals['t_' + i] === '' ? '' : Number(r.vals['t_' + i]), thicknessValues: r.vals['vals_' + i], thicknessBasis: r.vals['basis_' + i] };
    if (Object.keys(f).some(k => String(f[k] ?? '') !== String(x[k] ?? ''))) await record('area', f, { existing: x, reason: 'Measured placement entered', quiet: true });
  }
  toast('Measured placement saved'); render();
};
function moduleCard(k, m, d) {
  const notes = d.notes.filter(n => n.subtype === k);
  return `<details class="card" data-open="${k}" ${S.open?.[k] ? 'open' : ''}><summary><h2>${esc(m.title)}${m.private ? ' <span class="pill mut">Private</span>' : ''}</h2><span class="sm mut">${notes.length}</span></summary>
   ${notes.length ? notes.map(n => `<div class="item" data-id="${n.id}"><span>${m.fields.map(([f, l, ty, u]) => n[f] !== '' && n[f] != null ? `<b>${esc(l)}:</b> ${ty === 'datetime-local' ? esc(dt(n[f])) : esc(n[f])}${typeof u === 'string' ? ' ' + esc(u) : ''}` : '').filter(Boolean).join(' · ')}${n.text ? ' · ' + esc(n.text) : ''}${k === 'defect' ? defectLine(n, d) : ''}</span><span class="r xs">${esc(t(n.eventAt))}</span><span class="meta"><span>${esc((byId(n.areaId) || {}).name || 'No area')}</span>${n.planX != null ? `<span>Plan ${Math.round(n.planX)}%, ${Math.round(n.planY)}%</span>` : ''}<span>${by(n)}</span>${syncChip(n)}</span></div>`).join('') : '<div class="empty">Nothing recorded.</div>'}
   ${can('note') ? `<button class="b sm" type="button" data-act="addNote" data-k="${k}" style="margin-top:8px">Add entry</button>` : ''}
   ${m.private ? '<p class="xs mut">Cost and workforce data never appear in public exports.</p>' : ''}</details>`;
}

function recordRows(d) {
  const rows = [];
  for (const l of d.loads) rows.push({ entry: `Water contact, ${loadName(l)}`, value: l.water && l.water.at ? t(l.water.at) : 'Unconfirmed', source: l.water ? (l.water.source + ' · ' + (l.createdBy || {}).role) : '', status: l.water && l.water.at && l.water.source !== 'estimated' ? 'Reported' : 'Open item' , note: !(l.water && l.water.at) ? 'Water contact unconfirmed' : l.water.source === 'estimated' ? 'Estimated time' : '' });
  for (const e of d.eff) rows.push({ entry: `${M.EVENT_LABEL[e.type]}${e.loadId ? ', ' + loadName(loadById(e.loadId)) : ', ' + ((byId(e.areaId) || {}).name || '')}`, value: t(e.eventAt), source: 'Field observation · ' + M.ROLES[(e.createdBy || {}).role], status: e.override || e.backfilled ? 'Open item' : 'Reported' , note: e.override ? 'Out of sequence: ' + e.override.reason : e.backfilled ? 'Entered late: ' + e.backfillReason : '' });
  for (const g of M.readingGroups(d.readings)) rows.push({ entry: (M.READING_TYPES[g.type] || {}).name + (g.loadId ? ', ' + loadName(loadById(g.loadId)) : ''), value: g.readings.map(r => r.value + ' ' + r.unit).join(' / '), source: g.readings.map(r => r.sourceLabel).join(', '), status: g.discrepancy ? 'Open item' : 'Reported' , note: g.discrepancy ? 'Values differ; both kept. ' + g.comparability : '' });
  for (const l of d.loads) for (const x of M.additionsFor(l.id, d.additions)) rows.push({ entry: `Added at the site, ${loadName(l)}, no. ${x.no}`, value: `${M.ADD_MATERIALS[x.material] || x.material} ${x.amount} ${x.unit}`, source: 'Field observation', status: x.material === 'water' && !String(x.approvedBy || '').trim() ? 'Open item' : 'Reported', note: x.material === 'water' ? (x.siteWaterGal == null ? 'Site water not calculated' : 'Site water so far ' + x.siteWaterGal + ' gal') + (String(x.approvedBy || '').trim() ? '' : '; no approver recorded') : '' });
  for (const s of d.samples) rows.push({ entry: `Sample ${s.sampleId}, ${loadName(loadById(s.loadId))}`, value: t(s.eventAt), source: s.organization || '', status: 'Reported', note: [M.SAMPLE_WHERE[s.where], s.afterAddition ? 'after addition no. ' + s.afterAddition : '', d.specimens.filter(x => x.sampleId === s.id).length + ' specimens', d.readings.filter(x => x.sampleId === s.id).length + ' readings'].filter(Boolean).join('; ') });
  rows.push({ entry: 'Specimens cast', value: `${d.specimens.length} (${d.specimens.filter(s => s.fiber === 'none').length} fiber-free, ${d.specimens.filter(s => s.fiber === 'unknown').length} unknown)`, source: 'Field technician', status: d.specimens.some(s => s.fiber === 'unknown') ? 'Open item' : 'Reported' , note: d.specimens.some(s => s.fiber === 'unknown') ? 'Fiber unknown for ' + d.specimens.filter(s => s.fiber === 'unknown').map(s => s.label).join(', ') : '' });
  const vs = M.volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  rows.push({ entry: 'Volume, ticketed vs geometric', value: vs.incomplete ? 'Incomplete' : `${vs.ticketed.toFixed(2)} vs ${vs.geometric.toFixed(2)} yd³`, source: 'Tickets; area × thickness', status: vs.incomplete || vs.needsExplanation || !vs.verified ? 'Open item' : 'Verified', note: vs.incomplete ? 'Missing: ' + [...vs.missingTickets, ...vs.missingAreas].join(', ') : vs.verified ? '' : 'Not yet verified' });
  return rows;
}

function publicDataset(d) {
  const rel = m => m.release && m.release.status === 'released';
  return {
    schema: 'openbatch.field-record.public/1', sample: S.mode === 'demo', rubric: M.RUBRIC, pour: M.redact(strip(d.pour)),
    figures: M.figures(d), openItems: M.openItems(itemsInput(d)).map(i => ({ severity: i.severity, text: i.text, ref: { tab: i.ref.tab } })),
    entries: [...d.areas, ...d.loads, ...d.eff.map(e => { const x = { ...e }; delete x.corrections; return x; }), ...d.readings, ...d.samples, ...d.additions, ...d.specimens, ...d.labtests, ...d.tickets.map(x => { const y = { ...x }; delete y.photoBlobId; return y; }), ...d.lots, ...d.notes.filter(n => !(MODULES[n.subtype] || {}).private)]
      .map(e => M.redact(strip(e)))
      .concat(d.ratings.filter(r => r.submittedAt).map(r => ({ kind: 'rating', evaluatorRole: r.role, referenceMix: r.referenceMix, ratings: r.ratings, scoreStatus: M.assessRating(r).scoreStatus })))
      .concat(d.media.filter(rel).map(m => ({ kind: 'media', id: m.id, caption: m.caption, scope: m.release.scope }))),
  };
}

// ------------------------------------------------------------------ actions
async function onClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b || b.tagName === 'INPUT') return;
  const a = b.dataset.act;
  if (!ACT[a]) return;
  e.preventDefault();
  try { await ACT[a](b, e); } catch (err) { console.error(err); if (!err.shown) toast(err.message || String(err), true); }
}
function onInput(e) {
  const el = e.target;
  if (el.dataset.draft) {
    const dr = draft(el.dataset.draft);
    dr.f[el.name] = el.value;
    if (el.name === 'type' && el.dataset.draft === 'reading') { dr.f.unit = M.READING_TYPES[el.value].units[0]; dr.f.method = M.READING_TYPES[el.value].method; if (e.type === 'change') render(); }
    clearTimeout(draftT); draftT = setTimeout(persistDrafts, 400);
  } else if (el.dataset.rate || el.dataset.reason) {
    const d = D();
    const r = S.drafts.rating && S.drafts.rating.pourId === S.ctx.pourId ? S.drafts.rating : (S.drafts.rating = { ...(d.ratings[0] ? strip(d.ratings[0]) : { referenceMix: d.pour.referenceMix || '', scope: [S.ctx.areaId], ratings: {} }), pourId: S.ctx.pourId });
    if (el.dataset.rate === 'scopeArea') r.scope = [el.value];
    else if (el.dataset.rate) r[el.dataset.rate] = el.value;
    else { r.ratings[el.dataset.reason] = { ...(r.ratings[el.dataset.reason] || {}), reason: el.value }; }
    clearTimeout(draftT); draftT = setTimeout(persistDrafts, 400);
    if (e.type === 'change') render();
  } else if (el.dataset.vol) {
    S.volDraft = { ...(S.volDraft || {}), [el.dataset.vol]: el.value };
  } else if (el.dataset.act === 'closeout' && e.type === 'change') {
    ACT.closeout(el);
  } else if (el.matches('[data-act=photo]') && e.type === 'change') {
    addPhoto(el.files && el.files[0]); el.value = '';
  }
  if (el.closest('details[data-open]') && e.type === 'toggle') { }
}
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.open) { S.open = { ...(S.open || {}), [d.dataset.open]: d.open }; } }, true);

ACT.demo = async () => { await startDemo(false); location.hash = '#/clock'; route(); };
ACT.reload = () => location.reload();
ACT.signout = () => signOut();
ACT.netinfo = () => S.mode === 'local' ? toast('Real pour on this phone only: entries are saved here and never sent. Back up from the menu before you leave the site.') : toast('Demo mode: entries are saved on this device only and are never sent, online or offline.');
ACT.sync = () => doSync(false);
ACT.scope = async b => { S.ctx.scope = b.dataset.v; await S.store.setMeta('ctx', S.ctx); render(); };
ACT.pickLoad = b => setCtx({ loadId: b.dataset.id });
ACT.discardDraft = async b => { delete S.drafts[b.dataset.k]; await persistDrafts(); render(); };
ACT.goItem = b => { if (b.dataset.tab !== 'rec' && S.ctx.scope !== 'all') { const x = byId(b.dataset.id); if (x && x.loadId && x.loadId !== S.ctx.loadId) { S.ctx.scope = 'all'; announce('Showing all loads to open the entry'); } } location.hash = `#/${b.dataset.tab}?focus=${encodeURIComponent(b.dataset.id)}`; };
ACT.df = b => { const dr = draft(b.dataset.k); dr.f[b.dataset.f] = b.dataset.v; if (b.dataset.f === 'type') dr.f.dims = SPEC_TYPES[b.dataset.v][2]; persistDrafts(); render(); };

ACT.menu = async () => {
  const items = [[SITE + '#/', 'Back to OpenBatch'], [SITE + '#/field', 'View field research'], [SITE + 'platform/#lab', 'OpenBatch Platform']];
  const r = await ask({
    title: 'OpenBatch Field Record', body: `<div class="pick">${items.map(([h, l]) => `<a class="b q" href="${h}">${l}</a>`).join('')}</div>
    <p class="sm">${S.mode === 'local' ? `Real pour recorded by ${esc(S.localName)}, saved on this phone only and never sent. ${S.lastBackup ? 'Last backup ' + esc(dt(S.lastBackup)) + '.' : 'No backup yet.'}` : S.mode === 'demo' ? 'Demo mode: sample data on this device only.' : `Signed in as ${esc(S.auth.user.name)}. Offline sign-in lasts ${S.cfg.offlineAuthHours} h after the last check with the service.`}</p>
    ${EMBED ? '' : `<p class="xs mut">Install: ${S.installEvt ? 'use the Install button below.' : 'on iPhone, Share → Add to Home Screen; on Android, the browser menu → Install app.'} Once opened online, the app works offline.</p>`}`,
    buttons: [['field', document.documentElement.classList.contains('fieldmode') ? 'Standard display' : 'Glove and sunlight mode', 'l'], ...(S.installEvt ? [['install', 'Install app', 'l']] : []), ...(S.mode === 'local' ? [['backup', 'Back up now', 'p'], ['restore', 'Restore a backup'], ['name', 'Change your name'], ['leave', 'Close (record stays on this phone)']] : S.mode === 'demo' ? [['leave', 'Leave demo']] : [['sync', 'Sync now', 'p'], ['pw', 'Change password'], ['out', 'Sign out', 'danger']]), ['cancel', 'Close']],
  });
  if (r === 'field') { const on = document.documentElement.classList.toggle('fieldmode'); localStorage.setItem('obfr.fieldMode', on ? '1' : ''); toast(on ? 'Glove and sunlight mode on: larger targets, higher contrast' : 'Standard display'); }
  if (r === 'install') { S.installEvt.prompt(); S.installEvt = null; }
  if (r === 'leave') await leaveMode();
  if (r === 'backup') ACT.backup();
  if (r === 'restore') ACT.restore();
  if (r === 'name') { const n = await ask({ title: 'Your name', body: fld('name', 'Name shown on new entries', S.localName), buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.name.trim() ? 'Enter your name.' : null }); if (n) { S.localName = n.vals.name.trim(); await S.store.setMeta('localName', S.localName); render(); } }
  if (r === 'sync') doSync(false);
  if (r === 'out') signOut();
  if (r === 'pw') changePassword();
};

async function changePassword() {
  if (!S.online) return toast('Changing your password needs a connection to the field service.', true);
  const r = await ask({ title: 'Change password', body: `${fld('current', 'Current or temporary password', '', 'password', 'autocomplete="current-password" required')}${fld('next', 'New password (at least 10 characters)', '', 'password', 'autocomplete="new-password" required minlength="10"')}${fld('again', 'New password again', '', 'password', 'autocomplete="new-password" required')}<p class="xs mut">Your other devices are signed out. Their unsynced entries stay on them and sync after you sign in there again.</p>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Change password', 'p']], form: v => v.next.length < 10 ? 'Use at least 10 characters.' : v.next !== v.again ? 'The new passwords do not match.' : null });
  if (!r) return;
  try { await S.api.call('POST', '/auth/password', { current: r.vals.current, next: r.vals.next }); toast('Password changed'); }
  catch (e) { toast(e.status === 403 ? 'Current password not recognized.' : (e.message || 'Password not changed.'), true); }
}
ACT.ctx = async b => {
  const d = D(), k = b.dataset.pick;
  let body = '';
  if (k === 'pour') body = `<div class="pick">${K('pour').map(p => `<button type="button" value="${p.id}" data-pickv="${p.id}" aria-pressed="${p.id === S.ctx.pourId}"><span><b>${esc(p.name)}</b><br><span>${esc(M.localDate(p.date || p.eventAt, tz()))} · ${esc(M.STATE_LABEL[p.state || 'draft'])}</span></span></button>`).join('')}</div>${can('pour') ? '<button class="b sm" type="button" data-pickv="__new">Set up a new pour</button>' : ''}`;
  if (k === 'load') body = `<p class="sm mut">Every specimen, reading and event you save goes to the active load until you change it here.</p><div class="pick">${d.loads.map(l => `<button type="button" data-pickv="${l.id}" aria-pressed="${l.id === S.ctx.loadId}"><span><b>${esc(loadName(l))}</b><br><span>Ticket ${esc(l.ticketId || '—')} · batch ${esc(l.batchId || '—')}</span></span><span>${esc(M.LOAD_STATUS_LABEL[M.loadStatus(l, d.eff)])}</span></button>`).join('')}</div>`;
  if (k === 'area') body = `<p class="sm mut">One load can feed several areas and one area can take several loads.</p><div class="pick">${d.areas.map(a => `<button type="button" data-pickv="${a.id}" aria-pressed="${a.id === S.ctx.areaId}"><span><b>${esc(a.name)}</b><br><span>${esc(a.areaFt2)} ft² × ${esc(a.thicknessIn)} in · loads ${M.areaLoads(a.id, d.eff).map(id => loadName(loadById(id))).join(', ') || 'none yet'}</span></span></button>`).join('')}</div>${can('area') ? '<button class="b sm" type="button" data-pickv="__newArea">Add placement area</button>' : ''}`;
  if (k === 'role') body = S.mode !== 'pilot'
    ? `<p class="sm mut">${S.mode === 'local' ? 'Pick the role you are recording as. Each role sees the entries it is allowed to make.' : 'Sandbox only. In a real project your role comes from your project membership and cannot be picked here.'}</p><div class="pick">${Object.entries(M.ROLES).map(([r, n]) => `<button type="button" data-pickv="${r}" aria-pressed="${r === S.demoRole}"><b>${esc(n)}</b></button>`).join('')}</div>`
    : `<p class="sm">${esc(S.auth.user.name)}</p><div class="pick">${S.auth.projects.flatMap(p => p.roles.map(r => `<button type="button" data-pickv="${p.id}|${r}" aria-pressed="${p.id === S.projectId && r === S.role}"><span><b>${esc(M.ROLES[r])}</b><br><span>${esc(p.name)}</span></span></button>`)).join('')}</div><p class="xs mut">Only roles granted to you for each project are listed.</p>`;
  const dlg = ask({ title: { pour: 'Choose pour', load: 'Choose active load', area: 'Choose placement area', role: { demo: 'Demo role', local: 'Your role' }[S.mode] || 'Project and role' }[k], body, buttons: [['cancel', 'Close']] });
  const el = $('dialog:last-of-type');
  el.addEventListener('click', async ev => {
    const p = ev.target.closest('[data-pickv]'); if (!p) return;
    const v = p.dataset.pickv; el.close();
    if (v === '__new') return ACT.newPour();
    if (v === '__newArea') return ACT.addArea();
    if (k === 'pour') await setCtx({ pourId: v });
    if (k === 'load') await setCtx({ loadId: v });
    if (k === 'area') await setCtx({ areaId: v });
    if (k === 'role' && S.mode !== 'pilot') { S.demoRole = v; await S.store.setMeta('demoRole', v); delete S.drafts.rating; render(); announce('Demo role: ' + M.ROLES[v]); }
    if (k === 'role' && S.mode === 'pilot') { const [pid, r] = v.split('|'); S.auth.projectId = pid; S.auth.role = r; await saveAuth(S.auth); await enterPilot(pid, r); render(); doSync(true); }
  });
  await dlg;
};

ACT.newPour = async () => {
  const r = await ask({
    title: 'Set up a pour', body: `${fld('name', 'Pour name', '', 'text', 'required')}${sel('deliveryMode', 'Delivery', [['ready-mix', 'Conventional ready-mix'], ['site-batch', 'Site batching']])}${fld('mixRevision', 'Mix revision')}${fld('pourCode', 'Pour ID (as on the paper record)')}${fld('referenceMix', 'Comparison mix for ratings')}${fld('date', 'Date', new Date().toISOString().slice(0, 10), 'date')}
    <h3 style="font-size:15px;margin:8px 0">First placement area</h3>${fld('areaName', 'Area name', '', 'text', 'required')}<div class="grid2">${fld('areaFt2', 'Area', '', 'text', 'inputmode="decimal"', 'ft²')}${fld('thicknessIn', 'Thickness', '', 'text', 'inputmode="decimal"', 'in')}</div>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save pour', 'p']], form: v => !v.name.trim() ? 'Name the pour.' : !v.areaName.trim() ? 'Name the first area.' : null,
  });
  if (!r) return;
  const v = r.vals;
  const p = await record('pour', { name: v.name, pourCode: v.pourCode, deliveryMode: v.deliveryMode, mixRevision: v.mixRevision, referenceMix: v.referenceMix, date: new Date(v.date + 'T12:00:00').toISOString(), state: 'draft', pourId: undefined }, { quiet: true });
  S.ctx.pourId = p.id;
  const a = await record('area', { pourId: p.id, code: 'A', name: v.areaName, areaFt2: Number(v.areaFt2) || '', thicknessIn: Number(v.thicknessIn) || '' }, { msg: 'Pour set up' });
  await setCtx({ pourId: p.id }); await setCtx({ areaId: a.id });
};
ACT.addArea = async () => {
  const r = await ask({ title: 'Add placement area', body: `${fld('name', 'Area name', '', 'text', 'required')}<div class="grid2">${fld('areaFt2', 'Area', '', 'text', 'inputmode="decimal"', 'ft²')}${fld('thicknessIn', 'Thickness', '', 'text', 'inputmode="decimal"', 'in')}</div>${fld('finishMethod', 'Finishing method', 'Broom')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save area', 'p']], form: v => !v.name.trim() ? 'Name the area.' : null });
  if (!r) return;
  const a = await record('area', { code: M.letterAt(PK('area').length), name: r.vals.name, areaFt2: Number(r.vals.areaFt2) || '', thicknessIn: Number(r.vals.thicknessIn) || '', finishMethod: r.vals.finishMethod }, { msg: 'Area added' });
  await setCtx({ areaId: a.id });
};

const waterFields = (w = {}) => `${fld('waterAt', 'First contact (water touched cement)', w.at ? localInput(w.at) : '', 'datetime-local')}${sel('waterSource', 'How do you know?', [['', 'Unknown (U)'], ['observed', 'Witness'], ['ticket', 'Ticket'], ['estimated', 'Estimate (E)']], w.source || '')}<p class="xs mut">Leave blank if unknown: the load shows “Water contact unconfirmed” and no clock runs. Time zone ${esc(tz())}.</p>`;
const waterVal = v => v.waterAt && v.waterSource ? { at: new Date(v.waterAt).toISOString(), source: v.waterSource, tz: tz() } : null;
const waterErr = v => (v.waterAt && !v.waterSource) ? 'Say how the water contact time is known.' : (!v.waterAt && v.waterSource) ? 'Enter the water contact time.' : null;

ACT.newLoad = async () => {
  const d = D();
  const r = await ask({
    title: 'Add ticket or batch', body: `<div class="grid2">${fld('truckId', d.pour.deliveryMode === 'site-batch' ? 'Batch or mixer ID' : 'Truck ID', 'Truck ' + (new Set(d.loads.map(l => l.truckId)).size + 1), 'text', 'required')}${fld('yd3', 'Quantity', '', 'text', 'inputmode="decimal"', 'yd³')}</div><div class="grid2">${fld('ticketId', 'Ticket ID')}${fld('batchId', 'Batch ID')}</div>${waterFields()}`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save load', 'p']], form: v => !v.truckId.trim() ? 'Enter a truck or batch ID.' : waterErr(v),
  });
  if (!r) return;
  const v = r.vals;
  const trips = d.loads.filter(l => M.truckName(l.truckId) === M.truckName(v.truckId)).length;
  const l = await record('load', { truckId: v.truckId.trim(), tripNo: trips + 1, ticketId: v.ticketId, batchId: v.batchId, yd3: Number(v.yd3) || '', water: waterVal(v) }, { msg: 'Load ' + M.truckName(v.truckId) + ' added' });
  if (v.ticketId) await record('ticket', { loadId: l.id, ticketNo: v.ticketId, yd3: Number(v.yd3) || '', ocr: 'none' }, { quiet: true });
  await setCtx({ loadId: l.id });
};
ACT.newTrip = async () => {
  const d = D(), l = d.load;
  const trips = d.loads.filter(x => x.truckId === l.truckId).length;
  const r = await ask({ title: `New trip for ${M.truckName(l.truckId)}`, body: `<p class="sm">A returning truck gets a new trip and its own clock. Trip ${trips} keeps its record.</p><div class="grid2">${fld('ticketId', 'Ticket ID')}${fld('yd3', 'Quantity', '', 'text', 'inputmode="decimal"', 'yd³')}</div>${fld('batchId', 'Batch ID')}${waterFields()}`, buttons: [['cancel', 'Cancel'], ['ok', 'Start trip ' + (trips + 1), 'p']], form: waterErr });
  if (!r) return;
  const n = await record('load', { truckId: l.truckId, tripNo: trips + 1, ticketId: r.vals.ticketId, batchId: r.vals.batchId, yd3: Number(r.vals.yd3) || '', water: waterVal(r.vals) }, { msg: `${M.truckName(l.truckId)} trip ${trips + 1}` });
  await setCtx({ loadId: n.id });
};
ACT.loadOutcome = async () => {
  const l = D().load; if (!l) return;
  const r = await ask({ title: 'Rejected or returned · ' + loadName(l), body: `${sel('rejected', 'Load rejected?', [['', 'Not recorded'], ['no', 'No'], ['yes', 'Yes']], l.rejected || '')}${fld('rejectReason', 'Reason if rejected', l.rejectReason || '')}<p class="xs mut">Slump limits: ${esc(D().pour.slumpLimits || 'none on file')}${D().pour.slumpLimitsSource ? ' (' + esc(D().pour.slumpLimitsSource) + ')' : ''}. The app never compares a reading against a limit.</p>${fld('returnedYd3', 'Returned', l.returnedYd3 ?? '', 'text', 'inputmode="decimal"', 'yd³')}${fld('outcomeNote', 'Workability, delays + notes', l.outcomeNote || '')}<p class="xs mut">Blank means not recorded. Write 0 only if measured.</p>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => v.returnedYd3 !== '' && !isFinite(Number(v.returnedYd3)) ? 'Returned must be a number.' : v.rejected === 'yes' && !v.rejectReason.trim() ? 'Give the reason for the rejection.' : null });
  if (!r) return;
  await record('load', { rejected: r.vals.rejected, rejectReason: r.vals.rejectReason, returnedYd3: r.vals.returnedYd3 === '' ? '' : Number(r.vals.returnedYd3), outcomeNote: r.vals.outcomeNote }, { existing: l, reason: 'Rejection or return recorded', msg: 'Saved for ' + loadName(l) });
  render();
};
ACT.water = async () => {
  const l = D().load;
  const had = l.water && l.water.at;
  const r = await ask({ title: (had ? 'Correct' : 'Confirm') + ' water contact · ' + loadName(l), body: waterFields(l.water || {}) + (had ? fld('reason', 'Reason for the correction', '', 'text', 'required') : '') + `<p class="xs mut">${had ? 'The earlier time stays in the correction history.' : ''}</p>`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => waterErr(v) || (had && !v.reason.trim() ? 'A reason is required to change a recorded time.' : null) });
  if (!r) return;
  await record('load', { water: waterVal(r.vals) }, { existing: l, reason: r.vals.reason || 'Water contact confirmed', msg: 'Water contact ' + (had ? 'corrected' : 'confirmed') });
  render();
};

ACT.stamp = async b => {
  const d = D(); const type = b.dataset.type;
  const g = M.eventGate(type, { load: d.load, areaId: S.ctx.areaId }, d.eff);
  let override = null;
  if (!g.ok) {
    if (!g.overridable) return toast(g.why, true);
    const r = await ask({ title: 'Out of sequence', body: `<p>${esc(g.why)}</p>${fld('reason', 'Why record it anyway?', '', 'text', 'required')}<p class="xs mut">The entry is flagged for technical review with your reason.</p>`, buttons: [['cancel', 'Cancel'], ['ok', 'Record with reason', 'p']], form: v => !v.reason.trim() ? 'Give a reason.' : null });
    if (!r) return;
    override = { reason: r.vals.reason.trim(), why: g.why };
  }
  await stamp(type, new Date().toISOString(), override, null);
};
async function stamp(type, eventAt, override, backfillReason) {
  const d = D();
  const area = M.isAreaEvent(type);
  const now = new Date().toISOString();
  const fields = { type, eventAt, loadId: area ? null : d.load.id, areaId: area || type.startsWith('placement') ? S.ctx.areaId : null, override };
  if (area) fields.loadIds = M.areaLoads(S.ctx.areaId, d.eff);
  if (backfillReason) { fields.backfilled = true; fields.backfillReason = backfillReason; }
  const e = await record('event', fields, { msg: `${M.EVENT_LABEL[type]} · ${area ? d.area.name : loadName(d.load)} · ${t(eventAt)}` });
  render();
  return e;
}
ACT.backfill = async b => {
  const d = D(); const areaScope = b.dataset.scope === 'area';
  const list = areaScope ? M.AREA_EVENTS : M.LOAD_EVENTS;
  const r = await ask({ title: 'Enter an earlier time', body: `<p class="sm">For ${esc(areaScope ? d.area.name : loadName(d.load))}. Event time and entry time are both kept.</p>${sel('type', 'Event', list)}${fld('at', 'When it happened', localInput(Date.now() - 15 * 60e3), 'datetime-local', 'required')}${fld('reason', 'Reason for late entry (required if more than ' + M.BACKFILL_MIN + ' min ago)')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => { if (!v.at) return 'Enter the time.'; const at = new Date(v.at).toISOString(); if (Date.parse(at) > Date.now() + 60e3) return 'That time is in the future.'; if (M.isBackfill(at, new Date().toISOString()) && !v.reason.trim()) return 'A late entry needs a reason.'; return null; } });
  if (!r) return;
  const at = new Date(r.vals.at).toISOString();
  const g = M.eventGate(r.vals.type, { load: d.load, areaId: S.ctx.areaId }, d.eff.filter(e => e.eventAt <= at));
  if (!g.ok && !g.overridable) return toast(g.why, true);
  await stamp(r.vals.type, at, g.ok ? null : { reason: r.vals.reason || 'Backfilled out of sequence', why: g.why }, M.isBackfill(at, new Date().toISOString()) ? r.vals.reason.trim() : null);
};
ACT.undo = async b => {
  const e = byId(b.dataset.id);
  const r = await ask({ title: 'Undo ' + M.EVENT_LABEL[e.type], body: `<p class="sm">Undo records a linked correction. The original entry stays in the record.</p>${fld('reason', 'Reason', 'Tapped in error', 'text', 'required')}`, buttons: [['cancel', 'Keep it'], ['ok', 'Undo with reason', 'danger']], form: v => !v.reason.trim() ? 'Give a reason.' : null });
  if (!r) return;
  await record('correction', { targetId: e.id, action: 'void', reason: r.vals.reason.trim(), targetKind: 'event' }, { msg: 'Undone' });
  render();
};
ACT.retime = async b => {
  const e = byId(b.dataset.id);
  const r = await ask({ title: 'Correct the time', body: `<p class="sm">Recorded ${esc(dt(e.eventAt))}. The original time stays in the history.</p>${fld('at', 'Correct time', localInput(e.eventAt), 'datetime-local', 'required')}${fld('reason', 'Reason', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save correction', 'p']], form: v => !v.at ? 'Enter the time.' : !v.reason.trim() ? 'Give a reason.' : null });
  if (!r) return;
  await record('correction', { targetId: e.id, action: 'retime', newEventAt: new Date(r.vals.at).toISOString(), reason: r.vals.reason.trim(), targetKind: 'event' }, { msg: 'Time corrected' });
  render();
};

// --- specimens
// Samples (paper sheet 2): one per collection from a batch. Readings and specimens point to a sample.
function curSample(k, d) {
  const dr = draft(k); const list = d.samples.filter(s => s.loadId === dr.ctx.loadId);
  return list.find(s => s.id === dr.f.sampleId) || list[list.length - 1] || null;
}
function samplePick(k, d, dl) {
  const list = dl ? d.samples.filter(s => s.loadId === dl.id) : [];
  const cur = curSample(k, d);
  return `<div class="fld"><span>Sample</span><div class="row">${list.length ? `<select name="sampleId" data-draft="${k}" aria-label="Sample">${list.map(s => `<option value="${s.id}" ${cur && cur.id === s.id ? 'selected' : ''}>${esc(s.sampleId)} · ${esc(t(s.eventAt))} · ${esc((M.SAMPLE_WHERE[s.where] || '').replace(' of discharge', ''))}</option>`).join('')}</select>` : '<span class="sm mut">No sample from this load yet. One is started when you save.</span>'}<button class="b sm" type="button" data-act="newSample" data-k="${k}">New sample</button></div></div>`;
}
async function newSample(k, fromSave) {
  const d = D(); const dr = draft(k);
  const l = loadById(dr.ctx.loadId);
  if (!l) { toast('Choose the load the sample came from.', true); return null; }
  if (!can('sample')) { toast(M.ROLES[role()] + ' does not take samples.', true); return null; }
  const id = M.nextSampleId(l, d.loads, d.pour, d.samples);
  const adds = M.additionsFor(l.id, d.additions);
  const r = await ask({
    title: 'New sample ' + id, body: `<p class="sm">${fromSave ? 'This load has no sample yet. ' : ''}From <b>${esc(loadName(l))}</b>, batch ID <b class="mono">${esc(batchOf(l))}</b>. Readings and specimens from this collection share the sample ID.</p>
    ${fld('takenAt', 'Time sampled', localInput(), 'datetime-local')}
    ${sel('where', 'Where in the discharge', Object.entries(M.SAMPLE_WHERE), 'middle')}
    <div class="grid2">${sel('areaId', 'Area', [...d.areas.map(x => [x.id, x.name]), ['', 'Unknown (U)']], dr.ctx.areaId || '')}${sel('afterAddition', 'After addition', [['', 'None'], ...adds.map(x => [String(x.no), 'No. ' + x.no + ' · ' + (M.ADD_MATERIALS[x.material] || x.material) + ' at ' + t(x.eventAt)])], adds.length ? String(adds[adds.length - 1].no) : '')}</div>
    ${fld('organization', 'Organization', role() === 'lab' || role() === 'field_tech' ? 'Testing lab' : 'Crew')}${fld('note', 'Note')}`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Start sample ' + id, 'p']], form: v => !v.takenAt ? 'Enter the time sampled.' : null,
  });
  if (!r) return null;
  const v = r.vals; const at = new Date(v.takenAt).toISOString();
  const s = await record('sample', { pourId: dr.ctx.pourId, loadId: l.id, areaId: v.areaId || null, sampleId: id, eventAt: at, where: v.where, afterAddition: v.afterAddition ? Number(v.afterAddition) : null, organization: v.organization, note: v.note, technician: me().name }, { msg: 'Sample ' + id + ' started' });
  dr.f.sampleId = s.id;
  const other = S.drafts[k === 'specimen' ? 'reading' : 'specimen'];
  if (other && other.ctx.loadId === l.id) other.f.sampleId = s.id;
  await persistDrafts();
  if (!fromSave) render();
  return s;
}
ACT.newSample = b => newSample(b.dataset.k, false);
ACT.addAddition = async () => {
  const d = D(); const l = d.load; if (!l) return;
  const r = await ask({
    title: 'Added at the site · ' + loadName(l), body: `<div class="grid2">${sel('material', 'What was added', Object.entries(M.ADD_MATERIALS), 'water')}${fld('product', 'Product or note')}</div>
    <div class="grid2">${fld('amount', 'Amount', '', 'text', 'inputmode="decimal" required')}${sel('unit', 'Unit', ['gal', 'L', 'oz', 'lb', 'bag', 'other'], 'gal')}</div>
    <div class="grid2">${fld('at', 'Time added', localInput(), 'datetime-local')}${fld('revolutions', 'Remix revolutions', '', 'text', 'inputmode="numeric"')}</div>
    <div class="grid2">${fld('approvedBy', 'Approved by')}${fld('operator', 'Truck operator')}</div>
    <p class="xs mut">Water needs an approver. If nobody approved it, leave it blank and it shows as an open item.</p>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save addition', 'p']],
    form: v => !String(v.amount).trim() ? 'Enter the amount.' : !isFinite(Number(v.amount)) ? 'The amount must be a number.' : !v.at ? 'Enter the time.' : null,
  });
  if (!r) return;
  const v = r.vals; const at = new Date(v.at).toISOString();
  await record('addition', { loadId: l.id, eventAt: at, material: v.material, product: v.product, amount: v.amount, unit: v.unit, revolutions: v.revolutions === '' ? '' : Number(v.revolutions), approvedBy: v.approvedBy, operator: v.operator, ...(M.isBackfill(at, new Date().toISOString()) ? { backfilled: true, backfillReason: 'Addition entered after it happened' } : {}) }, { msg: `${M.ADD_MATERIALS[v.material]} ${v.amount} ${v.unit} added · ${loadName(l)}` });
  render();
};
async function saveSpecimen() {
  const dr = S.drafts.specimen; const f = dr ? dr.f : {};
  const err = !f.type ? 'Choose the specimen type.' : !f.fiber ? 'Choose fiber, no fiber or unknown. It is never assumed.' : !f.nominalAgeDays ? 'Choose the nominal test age.' : !dr.ctx.loadId ? 'Choose the load the sample came from.' : null;
  if (err) { const e = $('#spErr'); if (e) { e.textContent = err; e.hidden = false; } else toast(err, true); return false; }
  const T = SPEC_TYPES[f.type];
  const sample = curSample('specimen', D()) || await newSample('specimen', true);
  if (!sample) return false;
  const label = M.nextSpecimenLabel(sample, K('specimen'));
  const castAt = f.castAt ? new Date(f.castAt).toISOString() : new Date().toISOString();
  const saved = { ...dr.ctx };
  try {
    const s = await record('specimen', { pourId: saved.pourId, loadId: saved.loadId, areaId: sample.areaId || saved.areaId, sampleId: sample.id, label, type: f.type, dims: f.dims || T[2], castAt, eventAt: castAt, nominalAgeDays: Number(f.nominalAgeDays), method: T[3], technician: me().name, cureType: f.cureType || '', curing: f.cureType ? M.CURE_TYPES[f.cureType] : '', storage: f.storage || '', actualDose: f.actualDose || '', protocol: f.protocol || '', lowF: M.num(f.lowF), highF: M.num(f.highF), logger: f.logger || '', labDest: f.labDest || '', fiber: f.fiber }, { msg: `Saved ${label} to ${loadName(loadById(saved.loadId))}` });
    await record('custody', { specimenId: s.id, step: 'cast', eventAt: castAt, pourId: saved.pourId }, { quiet: true });
  } catch { return false; }
  S.drafts.specimen = { ctx: { ...S.ctx }, f: { type: f.type, nominalAgeDays: f.nominalAgeDays, cureType: f.cureType, storage: f.storage, labDest: f.labDest, sampleId: sample.id, protocol: f.protocol, actualDose: f.actualDose, lowF: f.lowF, highF: f.highF, logger: f.logger } };
  S.drafts.specimen.f.fiber = ''; // fiber must be chosen again for every specimen
  await persistDrafts(); render();
  return true;
}
ACT.saveSpec = () => saveSpecimen();
ACT.openSpec = async b => {
  const s = byId(b.dataset.id); const d = D();
  const cust = d.custody.filter(c => c.specimenId === s.id).sort((a, c) => a.eventAt.localeCompare(c.eventAt));
  const tests = d.labtests.filter(x => x.specimenId === s.id);
  const qr = qrSvg(M.QR_PREFIX + s.id);
  const buttons = [['cancel', 'Close']];
  if (can('custody')) buttons.unshift(['custody', 'Add custody step']);
  if (can('labtest')) buttons.unshift(['test', s.type === 'prism' ? 'Add length reading' : 'Record test', 'p']);
  if (s.fiber === 'unknown' && can('specimen')) buttons.unshift(['fiber', 'Resolve fiber']);
  const r = await ask({
    title: s.label, body: `<div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div style="width:120px;flex:none">${qr}</div><div class="sm"><b>${esc(SPEC_TYPES[s.type][0])}</b> ${esc(s.dims)}<br>ID <span class="mono">${esc(s.id)}</span><br>${esc(loadName(loadById(s.loadId)))} · ${esc((byId(s.areaId) || {}).name || '')}<br>Cast ${esc(dt(s.castAt))}<br>${esc(s.method)} · ${esc(s.curing)}<br><span class="pill ${s.fiber === 'unknown' ? 'open' : 'mut'}">Fiber: ${esc(FIBER[s.fiber])}</span></div></div>
    ${s.fiber === 'unknown' ? '<p class="draftnote">Fiber status unknown: this specimen cannot be verified until it is resolved. Unknown is never converted to No.</p>' : ''}
    <h3 style="font-size:15px;margin:12px 0 4px">Tests</h3>${tests.length ? tests.map(x => `<div class="item"><span><b>${esc(M.ageLabel(Number(s.nominalAgeDays), s.castAt, x.testedAt))}</b><br>${(x.results || []).map(v => `${esc(v.kind)}: ${esc(v.value)} ${esc(v.unit)}${v.baseline ? ' (baseline)' : ''}`).join('<br>')}</span><span class="r xs">Report ${esc(x.reportId || '—')}<br>${esc(x.attachmentRights || '')}</span>${x.exception ? `<span class="meta"><span>${esc(x.exception)}</span></span>` : ''}</div>`).join('') : `<p class="sm mut">Not tested. Due ${esc(M.localDate(M.dueDate(s.castAt, Number(s.nominalAgeDays)), tz()))} (nominal ${esc(s.nominalAgeDays)} d).</p>`}
    <h3 style="font-size:15px;margin:12px 0 4px">Chain of custody</h3><ul class="log">${cust.map(c => `<li><span class="t">${esc(CUSTODY[c.step])}</span><span>${by(c)}${c.note ? ' · ' + esc(c.note) : ''}</span><span class="s">${esc(dt(c.eventAt))}</span></li>`).join('')}</ul>`, buttons,
  });
  if (r === 'fiber') {
    const f = await ask({ title: 'Resolve fiber · ' + s.label, body: `${sel('fiber', 'Fiber status', [['none', 'No fiber'], ['fiber', 'Contains fiber']])}${fld('reason', 'Evidence (who confirmed, how)', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.reason.trim() ? 'Record the evidence.' : null });
    if (f) { await record('specimen', { fiber: f.vals.fiber, fiberNote: f.vals.reason }, { existing: s, reason: 'Fiber resolved: ' + f.vals.reason, msg: 'Fiber status resolved' }); render(); }
  }
  if (r === 'custody') await custodyStep(s);
  if (r === 'test') await labTest(s);
};
async function custodyStep(s, preset) {
  const r = preset ? { vals: { step: preset, note: '' } } : await ask({ title: 'Custody · ' + s.label, body: `${sel('step', 'Step', Object.entries(CUSTODY).filter(([k]) => k !== 'cast'))}${fld('note', 'Note (who received it, where)')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: () => null });
  if (!r) return;
  const prior = D().custody.find(c => c.specimenId === s.id && c.step === r.vals.step && (r.vals.step === 'lab_receipt' || r.vals.step === 'disposition'));
  if (prior) return toast(`Duplicate scan: ${s.label} already ${CUSTODY[r.vals.step].toLowerCase()} at ${dt(prior.eventAt)}. No new entry created.`, true);
  await record('custody', { specimenId: s.id, step: r.vals.step, note: r.vals.note, pourId: s.pourId }, { msg: `${s.label}: ${CUSTODY[r.vals.step]}` });
  render();
}
async function labTest(s) {
  const prism = s.type === 'prism';
  const hasBase = D().labtests.some(x => x.specimenId === s.id && (x.results || []).some(v => v.baseline));
  const r = await ask({
    title: (prism ? 'Length reading · ' : 'Test · ') + s.label, body: `${fld('testedAt', 'Actual test time', localInput(), 'datetime-local', 'required')}
    <div class="grid2">${fld('kind', 'Result', prism ? 'Length change' : s.type === 'beam' ? 'Flexural strength' : 'Compressive strength')}<label class="fld"><span>Value</span><span class="unit"><input name="value" inputmode="decimal" required><input name="unit" value="${prism ? '%' : 'psi'}" style="width:80px" aria-label="Unit"></span></label></div>
    ${prism ? `<label class="fld"><span><input type="checkbox" name="baseline" ${hasBase ? '' : 'checked'}> Baseline reading</span></label>${fld('conditioning', 'Conditioning', 'Air storage, 50% RH')}` : ''}
    ${fld('reportId', 'Lab report ID')}${sel('attachmentRights', 'Report rights', [['private', 'Private: original report not shared'], ['lab-approved', 'Lab approved for partners'], ['public', 'Lab approved for publication']])}${fld('exception', 'Exceptions (late test, damaged, capping)')}`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save test', 'p']], form: v => !v.value.trim() ? 'Enter the result.' : !v.testedAt ? 'Enter the actual test time.' : null,
  });
  if (!r) return;
  const v = r.vals; const testedAt = new Date(v.testedAt).toISOString();
  await record('labtest', { specimenId: s.id, pourId: s.pourId, eventAt: testedAt, testedAt, results: [{ kind: v.kind, value: v.value.trim(), unit: v.unit, baseline: !!v.baseline, conditioning: v.conditioning }], reportId: v.reportId, attachmentRights: v.attachmentRights, exception: v.exception, destructive: !prism }, { msg: s.label + ': ' + M.ageLabel(Number(s.nominalAgeDays), s.castAt, testedAt) });
  if (!prism) await record('custody', { specimenId: s.id, step: 'test', eventAt: testedAt, pourId: s.pourId }, { quiet: true });
  render();
}
ACT.scan = async () => {
  const d = D();
  const hasDetector = 'BarcodeDetector' in window;
  const p = ask({ title: 'Scan or enter specimen ID', body: `${hasDetector ? '<video id="scanv" playsinline muted style="width:100%;border-radius:10px;background:#000;aspect-ratio:4/3"></video><p class="xs mut" id="scanMsg">Point the camera at the label.</p>' : '<p class="sm mut">Camera scanning is not available in this browser. Type the ID or label printed under the code.</p>'}${fld('code', 'Specimen ID or label', '', 'text', 'autocomplete="off" autocapitalize="characters"')}${sel('step', 'Record', [['view', 'Just open it'], ...Object.entries(CUSTODY).filter(([k]) => k !== 'cast')])}`, buttons: [['cancel', 'Cancel'], ['ok', 'Find', 'p']], form: v => !v.code.trim() ? 'Enter an ID or label.' : null });
  let stream, stop = false;
  if (hasDetector) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = $('#scanv'); v.srcObject = stream; await v.play();
      const det = new BarcodeDetector({ formats: ['qr_code'] });
      (async function loop() { if (stop) return; try { const c = await det.detect(v); if (c[0]) { const inp = $('dialog:last-of-type input[name=code]'); inp.value = c[0].rawValue; $('dialog:last-of-type button[value=ok]').click(); return; } } catch { } requestAnimationFrame(loop); })();
    } catch { const m = $('#scanMsg'); if (m) m.textContent = 'Camera not available or permission denied. Type the ID instead.'; }
  }
  const r = await p; stop = true; stream && stream.getTracks().forEach(x => x.stop());
  if (!r) return;
  const code = M.parseScan(r.vals.code);
  const s = d.specimens.find(x => x.id === code || x.label.toLowerCase() === code.toLowerCase()) || K('specimen').find(x => x.id === code);
  if (!s) return toast('No specimen with that ID in this project.', true);
  if (r.vals.step === 'view') return ACT.openSpec({ dataset: { id: s.id } });
  if (!can('custody')) return toast(M.ROLES[role()] + ' cannot record custody.', true);
  await custodyStep(s, r.vals.step);
};
ACT.labels = () => {
  const d = D();
  const shown = S.ctx.scope === 'all' ? d.specimens : d.specimens.filter(s => s.loadId === S.ctx.loadId);
  printView(`<h1>Specimen labels · ${esc(d.pour.name)}</h1><p>${S.mode === 'demo' ? 'SAMPLE DATA · ' : ''}${shown.length} labels. Codes hold an opaque ID only.</p><div class="labels">${shown.map(s => `<div class="label">${qrSvg(M.QR_PREFIX + s.id)}<div><b style="font-size:14pt">${esc(s.label)}</b><br>${esc(SPEC_TYPES[s.type][0])} ${esc(s.dims)}<br>Cast ${esc(dt(s.castAt))}<br>Nominal ${esc(s.nominalAgeDays)} d<br>Fiber: ${esc(FIBER[s.fiber])}<br><small>${esc(s.id)}</small></div></div>`).join('')}</div>`);
};
function qrSvg(text) {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 3, margin: 2, scalable: true }).replace('<svg ', '<svg role="img" aria-label="QR code for ' + esc(text) + '" '); }
  catch { return '<span class="mono">' + esc(text) + '</span>'; }
}

// --- readings
async function saveReading() {
  const dr = S.drafts.reading; const f = dr ? dr.f : {};
  const type = f.type || 'slump'; const T = M.READING_TYPES[type];
  const unit = f.unit || T.units[0];
  const err = !String(f.value || '').trim() ? 'Enter the value.' : !isFinite(Number(f.value)) ? 'The value must be a number.' : type !== 'amb_temp' && !dr.ctx.loadId ? 'Choose the load the sample came from.' : null;
  if (err) { const e = $('#rdErr'); if (e) { e.textContent = err; e.hidden = false; } else toast(err, true); return false; }
  const src = f.source || 'crew';
  const at = f.eventAt ? new Date(f.eventAt).toISOString() : new Date().toISOString();
  const saved = { ...dr.ctx };
  let sample = null;
  if (type !== 'amb_temp') { sample = curSample('reading', D()) || await newSample('reading', true); if (!sample) return false; }
  const readingNo = sample ? K('reading').filter(r => r.sampleId === sample.id && r.type === type).length + 1 : null;
  try {
    await record('reading', { pourId: saved.pourId, loadId: type === 'amb_temp' ? null : saved.loadId, areaId: saved.areaId, sampleId: sample ? sample.id : null, readingNo, type, value: String(f.value).trim(), unit, method: f.method ?? T.method, source: src, sourceLabel: { crew: 'Crew', lab: 'Testing lab', plant: 'Plant' }[src] + ' · ' + M.ROLES[role()], technician: me().name, samplingPoint: f.samplingPoint || '', eventAt: at, ...(M.isBackfill(at, new Date().toISOString()) ? { backfilled: true, backfillReason: 'Reading entered after measurement' } : {}) }, { msg: `${T.name} ${f.value} ${unit} → ${type === 'amb_temp' ? 'site' : loadName(loadById(saved.loadId))}` });
  } catch { return false; }
  S.drafts.reading = { ctx: { ...S.ctx }, f: { type, unit, source: src, method: f.method, samplingPoint: f.samplingPoint, sampleId: sample ? sample.id : f.sampleId } };
  S.drafts.reading.f.value = '';
  await persistDrafts(); render();
  return true;
}
ACT.saveReading = () => saveReading();
ACT.addEnv = async () => {
  const r = await ask({ title: 'Record conditions', body: `<div class="grid2">${fld('ambientF', 'Air temperature', '', 'text', 'inputmode="decimal"', '°F')}${fld('rh', 'Relative humidity', '', 'text', 'inputmode="decimal"', '%')}${fld('windMph', 'Wind', '', 'text', 'inputmode="decimal"', 'mph')}${fld('surfaceF', 'Surface temperature', '', 'text', 'inputmode="decimal"', '°F')}${fld('concF', 'Concrete temperature', '', 'text', 'inputmode="decimal"', '°F')}${sel('rain', 'Rain', ['None', 'Drizzle', 'Rain', 'Heavy rain'])}</div>${fld('protection', 'Protection on site')}${fld('instrument', 'Instrument', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.instrument.trim() ? 'Name the instrument used.' : null });
  if (!r) return;
  const v = r.vals; const num = x => x === '' ? '' : Number(x);
  await record('env', { ambientF: num(v.ambientF), rh: num(v.rh), windMph: num(v.windMph), surfaceF: num(v.surfaceF), concF: num(v.concF), rain: v.rain, protection: v.protection, instrument: v.instrument }, { msg: 'Conditions recorded' });
  S.open = { ...(S.open || {}), env: true }; render();
};
ACT.addTicket = async () => {
  const d = D();
  const r = await ask({ title: 'Add ticket or batch record', body: `${sel('loadId', 'Load', d.loads.map(l => [l.id, loadName(l)]), S.ctx.loadId)}<label class="fld"><span>Ticket photo (kept private)</span><input type="file" name="photo" accept="image/*" capture="environment"></label>
    <p class="xs mut">Typing by hand? Values are marked unchecked until someone compares them with the photo. To have the text read for you, use Scan ticket.</p>
    <div class="grid2">${fld('ticketNo', 'Ticket number', '', 'text', 'required')}${fld('yd3', 'Quantity', '', 'text', 'inputmode="decimal"', 'yd³')}${fld('producerRecord', 'Producer record ID')}${fld('plantWater', 'Plant water + unit')}${fld('moisture', 'Aggregate correction + unit')}${fld('batchMass', 'Batch mass + unit')}</div>${sel('sourceGap', 'Source gap', [['', 'None'], ['U', 'Batch record missing (U)']])}<p class="xs mut">Water added at the site goes in Added at the site on the Clock tab, one line per addition.</p>${fld('admixtures', 'Admixtures and dosage')}${fld('fiber', 'Fiber addition')}${fld('binderLot', 'Binder lot')}`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save ticket', 'p']], form: v => !v.ticketNo.trim() ? 'Enter the ticket number.' : null,
  });
  if (!r) return;
  const file = $('dialog:last-of-type input[name=photo]')?.files?.[0];
  const v = r.vals;
  let blob = null;
  if (v.photo && v.photo.size) blob = { id: M.opaqueId('blob_'), blob: v.photo, mime: v.photo.type || 'image/jpeg', uploaded: false };
  await record('ticket', { loadId: v.loadId, ticketNo: v.ticketNo, yd3: Number(v.yd3) || '', waterAddedGal: '', producerRecord: v.producerRecord, plantWater: v.plantWater, batchMass: v.batchMass, sourceGap: v.sourceGap, moisture: v.moisture, admixtures: v.admixtures, fiber: v.fiber, binderLot: v.binderLot, photoBlobId: blob ? blob.id : null, ocr: 'unconfirmed' }, { blob, msg: 'Ticket ' + v.ticketNo + ' saved' });
  S.open = { ...(S.open || {}), tix: true }; render();
};
ACT.confirmTicket = async b => { const tk = byId(b.dataset.id); await record('ticket', { ocr: 'confirmed', checkedBy: me() }, { existing: tk, reason: 'Quantities checked against ticket photo', msg: 'Ticket checked' }); render(); };
// ------------------------------------------------------------------ ticket scanning (on-device OCR)
// Tesseract.js runs in a Web Worker on this device. The photo and its text never leave the device
// until the ticket syncs like any other entry. Files load only when someone taps Scan ticket.
let ocrWorker = null, ocrProgress = null;
const OCR_ENGINE = 'tesseract.js 7.0.0 · eng 4.0.0_best_int · on device';
async function loadOcr() {
  const base = new URL('vendor/tesseract/', location.href).href;
  if (!window.Tesseract) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = base + 'tesseract.min.js'; s.onload = res; s.onerror = () => rej(new Error('Ticket reading files are not on this device yet.')); document.head.appendChild(s); });
  if (!ocrWorker) ocrWorker = await window.Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base + 'lang', gzip: true, cacheMethod: 'none', workerBlobURL: false, logger: m => ocrProgress && ocrProgress(m) });
  return ocrWorker;
}
// Grayscale and scale the photo so text is legible to OCR; the original file is what gets stored.
async function ocrImage(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.filter = 'grayscale(1) contrast(1.25)'; g.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
async function readTicket(file, onStep) {
  ocrProgress = m => onStep(m.status === 'recognizing text' ? `Reading text ${Math.round((m.progress || 0) * 100)}%` : 'Preparing ticket reader…');
  try {
    const w = await loadOcr();
    const { data } = await w.recognize(await ocrImage(file), {}, { text: true, blocks: true });
    const lines = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) if (l.text.trim()) lines.push(l.confidence);
    return { text: data.text || '', confidence: data.confidence, lineConfidence: lines };
  } finally { ocrProgress = null; }
}

ACT.scanTicket = async () => {
  const d = D();
  if (!d.loads.length) return toast('Add the load first, then scan its ticket.', true);
  const r = await ask({ title: 'Scan batch ticket', body: `${sel('loadId', 'Load', d.loads.map(l => [l.id, loadName(l)]), S.ctx.loadId)}<label class="fld"><span>Ticket photo</span><input type="file" name="photo" accept="image/*" capture="environment" required></label>
    <p class="xs mut">Text is read on this device. You check and correct every value before it is saved. The original photo is kept with the ticket.</p>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Read ticket', 'p']], form: v => !(v.photo && v.photo.size) ? 'Take or choose a photo of the ticket.' : null });
  if (!r) return;
  const file = r.vals.photo, loadId = r.vals.loadId;
  const prog = document.createElement('div'); prog.className = 'toast'; prog.setAttribute('role', 'status'); prog.textContent = 'Preparing ticket reader…'; document.body.appendChild(prog);
  let ocr = null, err = null;
  try { ocr = await readTicket(file, s => prog.textContent = s); } catch (e) { err = e; } finally { prog.remove(); }
  if (err) {
    const go = await ask({ title: 'Ticket could not be read', body: `<p class="sm">${esc(err.message || String(err))}</p><p class="sm">The photo is still kept. Type the values from the ticket instead.</p>`, buttons: [['cancel', 'Cancel'], ['ok', 'Type values', 'p']] });
    if (go === 'ok') return reviewTicket({ file, loadId, parsed: TK.parseTicket(''), ocr: null });
    return;
  }
  return reviewTicket({ file, loadId, parsed: TK.parseTicket(ocr.text, { lineConfidence: ocr.lineConfidence }), ocr });
};

async function reviewTicket({ file, loadId, parsed, ocr }) {
  const d = D(); const load = loadById(loadId);
  const url = URL.createObjectURL(file);
  const P = parsed.fields, mat = TK.summarizeMaterials(parsed.materials);
  const proposed = Object.fromEntries(TK.TICKET_FIELDS.map(([k]) => [k, P[k] ? P[k].value : null]));
  Object.assign(proposed, { cementitious: mat.cementitious || null, aggregates: mat.aggregates || null, admixtures: mat.admixtures || null });
  if (mat.fiber && !proposed.fiber) proposed.fiber = mat.fiber;
  const src = k => { const f = P[k]; if (!f) return `<span class="ocrsrc miss">Not read. Type it from the photo, or leave blank if the ticket does not show it.</span>`; const low = f.conf != null && f.conf < 70; return `<span class="ocrsrc ${low ? 'low' : ''}">${low ? '<b>Low confidence.</b> ' : ''}Read from: “${esc(f.raw.trim())}”</span>`; };
  const field = (k, label, unit) => `<div class="ocrf">${fld('t_' + k, label, proposed[k] ?? '', 'text', /Yd3|Gal/.test(k) ? 'inputmode="decimal"' : '', unit || '')}${src(k)}</div>`;
  const area = (k, label) => `<label class="fld"><span>${esc(label)}</span><textarea name="t_${k}" rows="2">${esc(proposed[k] || '')}</textarea></label><span class="ocrsrc ${proposed[k] ? '' : 'miss'}">${proposed[k] ? 'Batched quantities read from the materials table. Check each against the photo.' : 'Not read.'}</span>`;
  const body = `<div class="ocrwrap"><figure class="ocrimg"><img src="${url}" alt="Ticket photo for comparison"><figcaption class="xs mut">Original photo. It is saved unchanged.</figcaption></figure><div>
    <p class="sm">${ocr ? `Read ${parsed.found} value${parsed.found === 1 ? '' : 's'} (overall confidence ${Math.round(ocr.confidence)}%). Compare each with the photo and correct anything wrong. Blank means not on the ticket or not read, never zero.` : 'Type the values from the photo. Blank means not on the ticket, never zero.'}</p>
    ${TK.TICKET_FIELDS.map(([k, l, u]) => field(k, l, u)).join('')}
    ${area('cementitious', 'Cementitious materials and quantities')}${area('aggregates', 'Aggregates and quantities')}${area('admixtures', 'Admixtures and dosages')}
    <div class="grid2">${fld('t_binderLot', 'Binder lot')}${fld('t_moisture', 'Moisture correction')}</div>
    ${load ? `<label class="chk"><input type="checkbox" name="applyLoad" ${!load.ticketId || load.yd3 === '' || load.yd3 == null ? 'checked' : ''}> Use this ticket number and batch volume for ${esc(loadName(load))}${load.ticketId ? ` (now ticket ${esc(load.ticketId)}, ${esc(M.show(M.num(load.yd3), 2, 'yd³'))})` : ''}</label>` : ''}
    ${ocr ? `<details><summary class="sm">Text as read</summary><pre class="ocrraw">${esc(ocr.text)}</pre></details>` : ''}</div></div>`;
  const r = await ask({ title: 'Check ticket values', body, buttons: [['cancel', 'Discard'], ['ok', 'Accept checked values', 'p']], form: v => !String(v.t_ticketNo || '').trim() ? 'Enter the ticket number. It identifies this ticket.' : (v.t_batchYd3 && M.num(v.t_batchYd3) == null) ? 'Batch volume must be a number, or blank.' : (v.t_jobsiteWaterGal && M.num(v.t_jobsiteWaterGal) == null) ? 'Water added must be a number, or blank.' : null });
  URL.revokeObjectURL(url);
  if (!r) return;
  const v = r.vals;
  const accepted = {}; for (const k of Object.keys(proposed)) accepted[k] = String(v['t_' + k] ?? '').trim() || null;
  const blob = { id: M.opaqueId('blob_'), blob: file, mime: file.type || 'image/jpeg', uploaded: false };
  const tk = await record('ticket', {
    loadId, ticketNo: accepted.ticketNo, yd3: M.num(accepted.batchYd3), producer: accepted.producer, plant: accepted.plant, truckNo: accepted.truckNo, mixId: accepted.mixId,
    batchDate: accepted.batchDate, batchTime: accepted.batchTime, mixWater: accepted.mixWater, waterAddedGal: accepted.jobsiteWaterGal == null ? null : M.num(accepted.jobsiteWaterGal),
    cementitious: accepted.cementitious, aggregates: accepted.aggregates, admixtures: accepted.admixtures, fiber: accepted.fiber, binderLot: v.t_binderLot.trim() || null, moisture: v.t_moisture.trim() || null,
    photoBlobId: blob.id, ocr: 'confirmed', checkedBy: me(), checkedAt: new Date().toISOString(), checkBasis: 'Reviewed against the photo when accepted',
    ocrEngine: ocr ? OCR_ENGINE : 'typed from photo', ocrConfidence: ocr ? Math.round(ocr.confidence) : null, ocrRaw: ocr ? ocr.text : null,
    ocrProposed: ocr ? proposed : null, ocrCorrections: ocr ? TK.corrections(proposed, accepted) : [], ocrMaterials: ocr ? parsed.materials.map(({ raw, line, ...m }) => m) : [],
  }, { blob, msg: 'Ticket ' + accepted.ticketNo + ' saved with photo' });
  if (load && v.applyLoad) await record('load', { ticketId: accepted.ticketNo, yd3: M.num(accepted.batchYd3) ?? '' }, { existing: load, reason: 'From accepted ticket ' + accepted.ticketNo, quiet: true });
  S.open = { ...(S.open || {}), tix: true }; render();
  return tk;
}
ACT.viewPhoto = async b => {
  const tk = byId(b.dataset.id); const rec = tk && tk.photoBlobId && await S.store.get('blobs', tk.photoBlobId);
  if (!rec) return toast(S.mode === 'pilot' ? 'The photo is on the device that took it, or on the server once synced.' : 'No photo on this device.', true);
  const url = URL.createObjectURL(rec.blob);
  await ask({ title: 'Ticket ' + (tk.ticketNo || ''), body: `<img class="ocrfull" src="${url}" alt="Original ticket photo">${(tk.ocrCorrections || []).length ? `<p class="sm"><b>Corrected after reading:</b> ${tk.ocrCorrections.map(c => esc(c.field) + ' “' + esc(c.read ?? 'not read') + '” → “' + esc(c.accepted ?? 'blank') + '”').join('; ')}</p>` : ''}`, buttons: [['ok', 'Close', 'p']] });
  URL.revokeObjectURL(url);
};
ACT.addLot = async () => {
  const r = await ask({ title: 'Material lot', body: `${fld('material', 'Material', '', 'text', 'required')}${fld('supplier', 'Supplier')}${fld('lotNo', 'Lot number', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.material.trim() || !v.lotNo.trim() ? 'Material and lot number are required.' : null });
  if (!r) return;
  await record('lot', { ...r.vals, epdId: '', epdMatch: 'open' }, { msg: 'Lot saved' }); S.open = { ...(S.open || {}), tix: true }; render();
};
ACT.epd = async b => {
  const l = byId(b.dataset.id);
  const r = await ask({ title: 'Match lot ' + l.lotNo + ' to an EPD', body: `${fld('epdId', 'EPD identifier', l.epdId || '', 'text', 'required')}${sel('epdMatch', 'Match', [['matched', 'Lot is covered by this EPD'], ['mismatch', 'Lot is not covered'], ['open', 'Still open']], l.epdMatch)}${fld('reason', 'Evidence', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: v => !v.reason.trim() ? 'Record the evidence for the match.' : null });
  if (!r) return;
  await record('lot', { epdId: r.vals.epdId, epdMatch: r.vals.epdMatch }, { existing: l, reason: r.vals.reason, msg: 'EPD match updated' }); render();
};
ACT.verifyVol = async () => {
  const d = D(); const vs = M.volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  if (vs.incomplete) return toast('Complete every ticket and area before verifying.', true);
  if (vs.needsExplanation) return toast('Explain the difference first, then verify.', true);
  const r = await ask({ title: 'Verify placement quantities', body: `<table class="t"><tbody><tr><td>Ticketed</td><td class="n">${vs.ticketed.toFixed(2)} yd³</td></tr><tr><td>Geometric estimate</td><td class="n">${vs.geometric.toFixed(2)} yd³</td></tr><tr><td>Difference</td><td class="n">${vs.diff.toFixed(2)} yd³${vs.pct == null ? '' : ' (' + vs.pct.toFixed(2) + '%)'}</td></tr>${['delivered', 'returned', 'wasted', 'sampled', 'measuredYield'].map(k => `<tr><td>${k}</td><td class="n">${esc(M.show(vs[k], 2, 'yd³'))}</td></tr>`).join('')}</tbody></table><p class="sm">Explanation: ${esc((d.volume || {}).explanation || 'none needed')}</p>${fld('basis', 'How you checked (ticket count, measured edges, thickness probes)', '', 'text', 'required')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Verify', 'l']], form: v => !v.basis.trim() ? 'Say how the quantities were checked.' : null });
  if (!r) return;
  const base = d.volume ? {} : { delivered: '', returned: '', wasted: '', sampled: '', explanation: '' };
  await record('volume', { ...base, verified: { by: me().userId, name: me().name, role: role(), at: new Date().toISOString(), basis: r.vals.basis } }, d.volume ? { existing: d.volume, reason: 'Quantities verified: ' + r.vals.basis, msg: 'Quantities verified' } : { msg: 'Quantities verified' });
  render();
};
ACT.history = async b => {
  const e = byId(b.dataset.id); const h = e._history || [];
  let server = '';
  if (S.mode === 'pilot' && S.online) { try { const { body } = await S.api.call('GET', `/projects/${S.projectId}/history/${e.id}`); server = `<h3 style="font-size:15px;margin:12px 0 4px">On the field service</h3><ul class="log">${body.revisions.map(r => `<li><span class="t">rev ${r.rev}</span><span>${esc(r.name)}${r.reason ? ' · ' + esc(r.reason) : ''}</span><span class="s">${esc(dt(r.server_at))}</span></li>`).join('')}</ul>`; } catch { } }
  const diffs = (a, b2) => Object.keys({ ...a, ...b2 }).filter(k => !['_history', '_sync', '_rev', 'editedAt', 'editedBy', 'rev'].includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b2[k])).map(k => `${esc(k)}: ${esc(JSON.stringify(a[k]) ?? '—')} → ${esc(JSON.stringify(b2[k]) ?? '—')}`).join('<br>');
  const versions = [...h.map(x => x.prev), strip(e)];
  await ask({ title: 'Revision history', body: `<p class="xs mut">Every change keeps the earlier version. Newest last.</p><ul class="log">${h.map((x, i) => `<li><span class="t">v${i + 2}</span><span>${esc(x.by.name)} · ${esc(M.ROLES[x.by.role] || '')}${x.reason ? ' · ' + esc(x.reason) : ''}<br><span class="xs mut">${diffs(versions[i], versions[i + 1]) || 'no field changes'}</span></span><span class="s">${esc(dt(x.at))}</span></li>`).join('')}</ul>${server}`, buttons: [['cancel', 'Close']] });
};
ACT.saveVol = async () => {
  const d = D(); const v = { ...(d.volume ? strip(d.volume) : {}), ...(S.volDraft || {}) };
  const fields = {}; for (const k of ['delivered', 'returned', 'wasted', 'sampled', 'overEx', 'actualThk', 'measuredYield', 'density', 'explanation']) fields[k] = v[k] ?? '';
  for (const k of Object.keys(fields)) if (k !== 'explanation' && fields[k] !== '' && !isFinite(Number(fields[k]))) return toast(`${k} must be a number.`, true);
  const changed = !d.volume || Object.keys(fields).some(k => String(d.volume[k] ?? '') !== String(fields[k] ?? ''));
  if (d.volume && d.volume.verified && changed) fields.verified = null;
  await record('volume', fields, d.volume ? { existing: d.volume, reason: 'Volume fields updated', msg: d.volume.verified && changed ? 'Volume saved · verification cleared' : 'Volume saved' } : { msg: 'Volume saved' });
  S.volDraft = null; render();
};

// --- rate
function ratingDraft() {
  const d = D();
  if (!(S.drafts.rating && S.drafts.rating.pourId === S.ctx.pourId)) S.drafts.rating = { ...(d.ratings[0] ? strip(d.ratings[0]) : { referenceMix: d.pour.referenceMix || '', scope: [S.ctx.areaId], ratings: {} }), pourId: S.ctx.pourId };
  return S.drafts.rating;
}
ACT.rateV = b => { const r = ratingDraft(); const prev = r.ratings[b.dataset.c] || {}; r.ratings[b.dataset.c] = b.dataset.v === 'na' ? { status: 'na', reason: prev.reason || '' } : { status: 'rated', value: Number(b.dataset.v), reason: prev.reason || '' }; persistDrafts(); render(); const nb = $(`[data-c="${b.dataset.c}"][data-v="${b.dataset.v}"]`); nb && nb.focus(); };
async function saveRatingEntry(submit) {
  const d = D(); const r = ratingDraft(); const a = M.assessRating(r);
  if (submit && !a.complete) { toast('Not yet: ' + a.why.join('. ') + '.', true); return; }
  if (submit) { const ok = await ask({ title: 'Submit ratings?', body: '<p>Submitted ratings are final and cannot be edited. The score stays pending until the production rubric is approved.</p>', buttons: [['cancel', 'Not yet'], ['ok', 'Submit', 'l']] }); if (ok !== 'ok') return; }
  const fields = { referenceMix: r.referenceMix, role: r.role || '', scope: r.scope || [], conditions: r.conditions || '', ratings: r.ratings, rubric: M.RUBRIC.id + ' ' + M.RUBRIC.version, evaluatorId: me().userId, submittedAt: submit ? new Date().toISOString() : null };
  const ex = d.ratings[0];
  await record('rating', fields, ex ? { existing: ex, reason: submit ? 'Submitted' : 'Draft updated', msg: submit ? 'Ratings submitted' : 'Draft ratings saved' } : { msg: submit ? 'Ratings submitted' : 'Draft ratings saved' });
  delete S.drafts.rating; await persistDrafts(); render();
}
ACT.saveRating = () => saveRatingEntry(false);
ACT.submitRating = () => saveRatingEntry(true);

// --- record
ACT.transition = async b => {
  const d = D(); const a = b.dataset.a; const st = d.pour.state || 'draft';
  const c = M.checkTransition(a, st, role()); if (!c.ok) return toast(c.why, true);
  if (a === 'release') { const bl = M.releaseBlockers(itemsInput(d)); if (bl.length) return toast('Release blocked: ' + bl.map(x => x.text).join('; '), true); }
  const items = M.openItems(itemsInput(d));
  const r = await ask({ title: b.textContent, body: `${a === 'submit' ? `<p>${items.length ? `${items.length} open item${items.length === 1 ? '' : 's'} go with the record as explicit gaps.` : 'No open items.'} The reviewer sees every entry and its source.</p>` : ''}${a === 'release' ? '<p>Release publishes a redacted, versioned dataset of this approved revision. It never includes names, cost or workforce data, unreleased photos or restricted reports.</p>' : ''}${fld('reason', a === 'return' ? 'What needs correcting?' : 'Note (optional)', '', 'text', a === 'return' ? 'required' : '')}`, buttons: [['cancel', 'Cancel'], ['ok', 'Confirm', 'p']], form: v => a === 'return' && !v.reason.trim() ? 'Say what needs correcting.' : null });
  if (!r) return;
  if (S.mode === 'pilot') {
    if (!S.online) return toast('Review steps need a connection to the field service.', true);
    if (S.queueN) await doSync(true);
    try { const { body } = await S.api.call('POST', `/projects/${S.projectId}/transition`, { pourId: d.pour.id, action: a, reason: r.vals.reason, role: S.role }); toast(`${M.STATE_LABEL[body.state]}${body.release ? ' · release v' + body.release.version : ''}`); }
    catch (e) { return toast(e.message, true); }
    await pull({ store: S.store, api: S.api, projectId: S.projectId });
    try { const h = await S.api.call('GET', `/projects/${S.projectId}/history/${d.pour.id}`); S.transitions = h.body.transitions.map(x => ({ pourId: x.pour_id, action: x.action, from: x.from_state, to: x.to_state, by: x.name, role: x.by_role, at: x.at, reason: x.reason })); await S.store.setMeta('transitions', S.transitions); } catch { }
    S.entries = await S.store.all(); render(); return;
  }
  await record('pour', { state: c.to }, { existing: d.pour, reason: a, quiet: true });
  S.transitions.push({ pourId: d.pour.id, action: a, from: st, to: c.to, by: me().name, role: role(), at: new Date().toISOString(), reason: r.vals.reason });
  await S.store.setMeta('transitions', S.transitions);
  toast(M.STATE_LABEL[c.to] + ' (demo, on this device)'); render();
};
ACT.resolve = async b => {
  const c = S.conflicts.find(x => x.id === b.dataset.id); const cur = byId(c.entry_id) || {};
  const keys = [...new Set([...Object.keys(strip(cur)), ...Object.keys(c.incoming || {})])].filter(k => !['id', 'kind', 'projectId', 'createdBy', 'editedBy', 'rev', 'serverAt', 'enteredAt', 'editedAt'].includes(k) && JSON.stringify(cur[k]) !== JSON.stringify(c.incoming[k]));
  const r = await ask({ title: 'Reconcile conflicting versions', body: `<table class="t"><thead><tr><th>Field</th><th>On the service (rev ${esc(c.current_rev)})</th><th>Incoming, by ${esc(c.incoming.editedBy?.name || '')}</th></tr></thead><tbody>${keys.map(k => `<tr><td>${esc(k)}</td><td>${esc(JSON.stringify(cur[k]))}</td><td>${esc(JSON.stringify(c.incoming[k]))}</td></tr>`).join('')}</tbody></table>${sel('choice', 'Keep', [['current', 'Version on the service'], ['incoming', 'Incoming version']])}${fld('reason', 'Reason', '', 'text', 'required')}<p class="xs mut">Both versions stay in the revision history.</p>`, buttons: [['cancel', 'Cancel'], ['ok', 'Resolve', 'p']], form: v => !v.reason.trim() ? 'A reason is required.' : null });
  if (!r) return;
  try { await S.api.call('POST', `/projects/${S.projectId}/conflicts/${c.id}/resolve`, { choice: r.vals.choice, reason: r.vals.reason }); toast('Resolved with a new revision'); await pull({ store: S.store, api: S.api, projectId: S.projectId }); S.entries = await S.store.all(); S.conflicts = await S.store.meta('conflicts', []); render(); }
  catch (e) { toast(e.message, true); }
};
async function addPhoto(file) {
  if (!file) return;
  const d = D();
  const r = await ask({ title: 'Photo', body: `${fld('caption', 'Caption', '', 'text', 'required')}${sel('areaId', 'Placement area', [['', 'None'], ...d.areas.map(a => [a.id, a.name])], S.ctx.areaId)}${sel('loadId', 'Load', [['', 'None'], ...d.loads.map(l => [l.id, loadName(l)])], S.ctx.loadId)}<p class="xs mut">Saved private. The original keeps its metadata and never leaves the private store.</p>`, buttons: [['cancel', 'Cancel'], ['ok', 'Save photo', 'p']], form: v => !v.caption.trim() ? 'Add a caption.' : null });
  if (!r) return;
  const blob = { id: M.opaqueId('blob_'), blob: file, mime: file.type || 'image/jpeg', uploaded: false };
  await record('media', { caption: r.vals.caption, areaId: r.vals.areaId || null, loadId: r.vals.loadId || null, takenAt: file.lastModified ? new Date(file.lastModified).toISOString() : new Date().toISOString(), blobId: blob.id, release: { status: 'private' } }, { blob, msg: 'Photo saved, private' });
  render();
}
ACT.openPhoto = async b => {
  const m = byId(b.dataset.id); const rel = m.release || { status: 'private' };
  const canRel = M.can(role(), 'release');
  const btns = [['cancel', 'Close']];
  if (canRel && rel.status !== 'released') btns.unshift(['release', 'Authorize release', 'p']);
  if (canRel && rel.status === 'released') btns.unshift(['revoke', 'Revoke release', 'danger']);
  const r = await ask({ title: m.caption, body: `<img alt="${esc(m.caption)}" data-blob="${esc(m.blobId)}" style="width:100%;border-radius:10px">
   <p class="sm">${esc({ private: 'Private', released: 'Released', revoked: 'Revoked' }[rel.status])}${rel.scope ? ' · scope: ' + esc(rel.scope) : ''}${rel.by ? ' · by ' + esc(rel.by) : ''}${rel.revokedAt ? ' · revoked ' + esc(dt(rel.revokedAt)) : ''}</p>
   ${!canRel ? `<p class="xs mut">Only a technical reviewer or release approver can authorize a release.${S.mode === 'demo' ? ' Switch the demo role to try it.' : ''}</p>` : ''}
   ${canRel && rel.status !== 'released' ? `${fld('scope', 'Release scope (where it may appear)', '', 'text', 'placeholder="OpenBatch website and Research Library"')}${fld('consent', 'Photo release on file (who consented, reference)')}` : ''}`, buttons: btns, form: (v, which) => which === 'release' && (!v.scope.trim() || !v.consent.trim()) ? 'Document the scope and the photo release.' : null,
  });
  setTimeout(loadImgs, 0);
  if (!r) return;
  if (r.v === 'release') {
    const pub = await publicCopy(m.blobId);
    await record('media', { release: { status: 'released', scope: r.vals.scope, consent: r.vals.consent, by: me().name, at: new Date().toISOString(), publicCopy: !!pub, publicAttachmentId: pub && pub.id } }, { existing: m, reason: 'Release authorized', blob: pub, msg: 'Release authorized' });
  }
  if (r.v === 'revoke' || r === 'revoke') await record('media', { release: { ...rel, status: 'revoked', revokedAt: new Date().toISOString(), revokedBy: me().name } }, { existing: m, reason: 'Release revoked', msg: 'Release revoked; removed from later releases' });
  render();
};
// Re-encode through a canvas: the copy carries pixels only, no EXIF or location metadata.
async function publicCopy(blobId) {
  const b = await S.store.get('blobs', blobId); if (!b) return null;
  if (b.mime === 'image/svg+xml') return null;
  try {
    const bmp = await createImageBitmap(b.blob);
    const c = document.createElement('canvas'); const s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86));
    return { id: M.opaqueId('blob_'), blob: out, mime: 'image/jpeg', uploaded: false, publicCopyOf: blobId };
  } catch { return null; }
}
const urls = {};
async function loadImgs() {
  for (const img of $$('img[data-blob]')) {
    const id = img.dataset.blob;
    if (!urls[id]) { const b = S.store && await S.store.get('blobs', id); if (!b) continue; urls[id] = URL.createObjectURL(b.blob); }
    img.src = urls[id];
  }
}

ACT.defectCheck = async b => {
  const df = byId(b.dataset.id), d = D();
  const insp = d.notes.filter(n => n.subtype === 'inspection');
  const r = await ask({ title: 'Defect follow-up', body: `<p class="sm">${esc(df.defect || 'Defect')}${df.size ? ', ' + esc(df.size) : ''} · ${esc((byId(df.areaId) || {}).name || 'No area')}. The original observation is kept unchanged.</p>
    ${sel('status', 'Condition now', [['', 'Choose'], ...Object.entries(M.DEFECT_STATUS)])}${fld('checkedOn', 'Inspection date', new Date().toISOString().slice(0, 10), 'date', 'required')}${fld('size', 'Size or extent now')}
    ${insp.length ? sel('inspectionId', 'Part of inspection', [['', 'None'], ...insp.map(i => [i.id, (i.inspectedOn || '') + ' · ' + (i.coverage != null && i.coverage !== '' ? i.coverage + '% covered' : 'coverage not recorded')])]) : ''}<label class="fld"><span>Notes</span><textarea name="text"></textarea></label>`,
    buttons: [['cancel', 'Cancel'], ['ok', 'Save follow-up', 'p']], form: v => !v.status ? 'Choose the condition now.' : !v.checkedOn ? 'Enter the inspection date.' : null });
  if (!r) return;
  await record('note', { subtype: 'defectCheck', defectId: df.id, areaId: df.areaId, status: r.vals.status, checkedOn: r.vals.checkedOn, size: r.vals.size, inspectionId: r.vals.inspectionId || null, text: r.vals.text }, { msg: 'Follow-up saved' });
  S.open = { ...(S.open || {}), defect: true }; render();
};
ACT.addNote = async b => {
  const k = b.dataset.k, m = MODULES[k], d = D();
  const body = `${sel('areaId', 'Placement area', [['', 'None'], ...d.areas.map(a => [a.id, a.name])], S.ctx.areaId)}${m.fields.map(([f, l, ty, extra]) => ty === 'select' ? sel(f, l, extra) : fld(f, l, '', ty === 'number' ? 'text' : ty, ty === 'number' ? 'inputmode="decimal"' : '', typeof extra === 'string' ? extra : '')).join('')}
    ${m.plan ? '<div class="fld"><span>Location on plan (tap)</span><div class="plan" id="plan" role="img" aria-label="Plan of the area. Tap to mark the defect."></div><input type="hidden" name="planX"><input type="hidden" name="planY"></div>' : ''}<label class="fld"><span>Notes</span><textarea name="text"></textarea></label>`;
  const p = ask({ title: m.title, body, buttons: [['cancel', 'Cancel'], ['ok', 'Save', 'p']], form: () => null });
  const plan = $('#plan');
  plan && plan.addEventListener('click', e => { const r = plan.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; plan.innerHTML = `<i style="left:${x}%;top:${y}%"></i>`; $('dialog:last-of-type [name=planX]').value = x; $('dialog:last-of-type [name=planY]').value = y; });
  const r = await p; if (!r) return;
  const v = r.vals; const f = { subtype: k, areaId: v.areaId || null, text: v.text };
  for (const [x, , ty] of m.fields) f[x] = ty === 'number' ? M.num(v[x]) : ty === 'datetime-local' ? (v[x] ? new Date(v[x]).toISOString() : null) : v[x];
  if (v.planX) { f.planX = Number(v.planX); f.planY = Number(v.planY); }
  await record('note', f, { msg: m.title + ' saved' });
  S.open = { ...(S.open || {}), [k]: true }; render();
};

function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const fileBase = () => `field-record-${S.mode === 'demo' ? 'SAMPLE-' : ''}${(D().pour.name || 'pour').replace(/[^\w]+/g, '-').slice(0, 40)}-${new Date().toISOString().slice(0, 10)}`;
ACT.exportCSV = () => {
  const d = D(); const rows = [];
  for (const r of d.readings) rows.push({ record: r.id, entry: (M.READING_TYPES[r.type] || {}).name, load: r.loadId ? loadName(loadById(r.loadId)) : '', value: r.value, unit: r.unit, status: M.readingGroups(d.readings).find(g => g.readings.includes(r))?.discrepancy ? 'open: differing values' : 'reported', source: r.sourceLabel, method: r.method, event_time: r.eventAt, entry_time: r.enteredAt, note: r.samplingPoint });
  for (const x of d.labtests) { const s = d.specimens.find(y => y.id === x.specimenId); for (const v of x.results || []) rows.push({ record: x.id, entry: `${v.kind}, ${s.label}`, load: loadName(loadById(s.loadId)), value: v.value, unit: v.unit, status: s.fiber === 'unknown' ? 'open: fiber unknown' : 'reported', source: 'Laboratory', method: s.method, event_time: x.testedAt, entry_time: x.enteredAt, note: M.ageLabel(Number(s.nominalAgeDays), s.castAt, x.testedAt) + (x.exception ? '; ' + x.exception : '') }); }
  const vs = M.volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume);
  rows.push({ record: 'volume', entry: 'Volume, ticketed', value: vs.ticketed ?? '', unit: 'yd3', status: vs.incomplete ? 'incomplete: ' + vs.missingTickets.join(' ') : vs.verified ? 'verified' : 'unverified', source: 'Tickets' }, { record: 'volume', entry: 'Volume, geometric', value: vs.geometric ?? '', unit: 'yd3', status: vs.incomplete ? 'incomplete' : vs.needsExplanation ? 'open: difference unexplained' : vs.verified ? 'verified' : 'unverified', source: 'Area x thickness / 324' });
  download(fileBase() + '.csv', (S.mode === 'demo' ? '# SAMPLE DATA, fictional\r\n' : '') + M.toCSV(rows, ['record', 'entry', 'load', 'value', 'unit', 'status', 'source', 'method', 'event_time', 'entry_time', 'note']), 'text/csv');
};
function exportJSON(scope) {
  const d = D();
  const data = scope === 'public' ? publicDataset(d) : { schema: 'openbatch.field-record.internal/1', sample: S.mode === 'demo', exportedAt: new Date().toISOString(), exportedBy: me().name, pour: strip(d.pour), entries: S.entries.filter(e => e.pourId === d.pour.id || d.specimens.some(s => s.id === e.specimenId) || (e.kind === 'correction' && d.events.some(x => x.id === e.targetId))).map(e => ({ ...strip(e), syncStatus: e._sync, history: e._history })), openItems: M.openItems(itemsInput(d)) };
  download(fileBase() + (scope === 'public' ? '-public' : '-internal') + '.json', JSON.stringify(data, null, 1), 'application/json');
}
ACT.exportJSON = b => exportJSON(b.dataset.scope);
// The record laid out in the paper form's sheet order, so the two can be compared line by line.
ACT.printSheets = () => {
  const d = D(); const p = d.pour;
  const tb = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c == null || c === '' ? '<span class="blank">blank</span>' : esc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${head.length}"><span class="blank">nothing recorded</span></td></tr>`}</tbody></table>`;
  const mk = e => { const f = M.flagsFor(e, d.issues); return f.marks.map(k => k === '*' ? '*' + f.issueNos.join(',') : k).join(' '); };
  const at = iso => iso ? t(iso) : '';
  const evAt = (type, q) => { const e = d.eff.filter(e => e.type === type && q(e)).sort((a, b) => a.eventAt.localeCompare(b.eventAt))[0]; return e ? at(e.eventAt) + (mk(e) ? ' ' + mk(e) : '') : ''; };
  const head = (n, title) => `<section class="sheet"><h2>Sheet ${n} · ${esc(title)}</h2><p class="meta">${esc(project().name)} · Pour ID ${esc(p.pourCode || 'blank')} · ${esc(M.localDate(p.date || p.eventAt, tz()))} · printed ${esc(dt(new Date().toISOString()))} by ${esc(me().name)}</p>`;
  const areaName = id => { const i = d.areas.findIndex(x => x.id === id); return i < 0 ? 'U' : (d.areas[i].code || M.letterAt(i)); };
  let h = `<h1>${S.mode === 'demo' ? 'SAMPLE DATA · ' : ''}${esc(p.name)} · Field Record in paper sheet order</h1><p>Blank = unrecorded. Marks: ${Object.entries(M.FLAGS).map(([k, v]) => esc(k + ' ' + v)).join(' · ')}.</p>`;
  h += head(1, 'Pour setup and conditions') + tb(['Field', 'Value'], [['Delivery', p.deliveryMode === 'site-batch' ? 'Site batch' : 'Ready-mix'], ...SETUP.filter(([k]) => !/^slumpLimits/.test(k)).map(([k, l]) => [l, p[k]]), ['Comparison mix for ratings', p.referenceMix]])
    + tb(['Area ID', 'Name', 'Area ft²', 'Thickness in', 'Finish'], d.areas.map((x, i) => [x.code || M.letterAt(i), x.name, x.areaFt2, x.thicknessIn, x.finishMethod]))
    + tb(['Time', 'Air °F', 'RH %', 'Wind mph', 'Surface °F', 'Mix °F', 'Rain', 'Protection', 'Device ID'], d.env.slice().sort((a, b) => a.eventAt.localeCompare(b.eventAt)).map(e => [at(e.eventAt), e.ambientF, e.rh, e.windMph, e.surfaceF, e.concF, e.rain, e.protection, e.instrument])) + '</section>';
  for (const l of d.loads) {
    const tk = d.tickets.find(x => x.loadId === l.id) || {};
    const q = e => e.loadId === l.id;
    h += head(2, 'Truck and fresh tests · ' + loadName(l)) + tb(['Truck / batch no.', 'Trip #', 'Ticket #', 'Batch ID', 'Mix ID', 'Ticket yd³', 'Area IDs'], [[M.truckName(l.truckId), l.tripNo, l.ticketId || tk.ticketNo, batchOf(l), tk.mixId, l.yd3, M.loadAreas(l.id, d.eff).map(areaName).join(', ')]])
      + tb(['Producer record ID', 'Plant water', 'Agg. correction', 'Batch mass', 'Source gap'], [[tk.producerRecord || l.batchId, tk.plantWater, tk.moisture, tk.batchMass, tk.sourceGap]])
      + tb(['First contact', 'Source', 'Arrival', 'Discharge start', 'Discharge end', 'Placement start', 'Placement end'], [[l.water && l.water.at ? at(l.water.at) : '', l.water ? ({ observed: 'Witness', ticket: 'Ticket', estimated: 'Estimate (E)' }[l.water.source] || 'Unknown (U)') : 'Unknown (U)', ...['arrival', 'discharge_start', 'discharge_end', 'placement_start', 'placement_end'].map(t => evAt(t, q))]])
      + '<h3>Actual site additions</h3>' + tb(['ID / time', 'Material', 'Qty + unit', 'Site gal to date', 'Approved by', 'Remix revs', 'Operator'], M.additionsFor(l.id, d.additions).map(x => [x.no + ' · ' + at(x.eventAt), M.ADD_MATERIALS[x.material], x.amount + ' ' + x.unit, x.material === 'water' ? x.siteWaterGal : '', x.approvedBy, x.revolutions, x.operator]))
      + '<h3>Samples</h3>' + tb(['Sample ID', 'Time', 'Discharge point', 'Area ID or U', 'After addition ID', 'Organization'], d.samples.filter(s => s.loadId === l.id).map(s => [s.sampleId, at(s.eventAt), M.SAMPLE_WHERE[s.where], areaName(s.areaId), s.afterAddition || 'none', s.organization]))
      + tb(['Test · method', 'Sample', 'Read #', 'Time', 'Value', 'Unit', 'Source', 'Flags'], d.readings.filter(r => r.loadId === l.id).sort((a, b) => a.eventAt.localeCompare(b.eventAt)).map(r => [(M.READING_TYPES[r.type] || {}).name + ' · ' + (r.method || ''), (byId(r.sampleId) || {}).sampleId, r.readingNo, at(r.eventAt), r.value, r.unit, r.sourceLabel, mk(r)]))
      + tb(['Slump limits (in)', 'Source of the limits', 'Load rejected?', 'Reason if rejected', 'Returned yd³', 'Workability, delays + notes'], [[p.slumpLimits, p.slumpLimitsSource, l.rejected === 'yes' ? 'Yes' : l.rejected === 'no' ? 'No' : '', l.rejectReason, l.returnedYd3, l.outcomeNote]]) + '</section>';
  }
  const fin = d.notes.filter(n => n.subtype === 'finishing');
  h += head(3, 'Finishing and curing') + tb(['Step', ...d.areas.map((x, i) => 'Area ' + (x.code || M.letterAt(i)))], M.AREA_EVENTS.map(([k, n]) => [n, ...d.areas.map(x => evAt(k, e => e.areaId === x.id))]).concat([['Number of passes', ...d.areas.map(x => (fin.find(n => n.areaId === x.id) || {}).passes)], ['Bleeding', ...d.areas.map(x => (fin.find(n => n.areaId === x.id) || {}).bleeding)]]))
    + tb(['Area', 'Gaps, crusting, stickiness, drag, exposed fibers'], fin.map(n => [areaName(n.areaId), [n.gap && 'gap ' + n.gap, n.crusting && 'crusting ' + n.crusting, n.stickiness && 'stickiness ' + n.stickiness, n.drag && 'drag ' + n.drag, n.fibers && 'fibers ' + n.fibers, n.text].filter(Boolean).join('; ')]))
    + tb(['Joint type', 'Condition', 'Spacing ft', 'Depth in', 'Area'], d.notes.filter(n => n.subtype === 'joint').map(n => [n.jointType, n.condition, n.spacingFt, n.depthIn, areaName(n.areaId)]))
    + tb(['Purpose / area', 'Method', 'Rate', 'Start', 'End', 'Min °F', 'Max °F', 'Sensor', 'Interruptions'], d.notes.filter(n => n.subtype === 'curing').map(n => [(n.purpose || '') + ' / ' + areaName(n.areaId), n.method, n.rate, n.startedAt ? dt(n.startedAt) : '', n.endedAt ? dt(n.endedAt) : '', n.minF, n.maxF, n.instrument, n.interruptions])) + '</section>';
  h += head(4, 'Specimens and custody') + tb(['Specimen ID', 'Sample ID', 'Batch / trip', 'Area', 'Type', 'Size', 'Cast', 'Fiber Y/N/U', 'Actual dose', 'Test age d', 'Regime / protocol'], d.specimens.slice().sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })).map(s => [s.label, (byId(s.sampleId) || {}).sampleId, batchOf(loadById(s.loadId)), areaName(s.areaId), SPEC_TYPES[s.type] ? SPEC_TYPES[s.type][0][0] : s.type, s.dims, at(s.castAt), { none: 'N', fiber: 'Y', unknown: 'U' }[s.fiber], s.actualDose, s.nominalAgeDays, (s.cureType ? M.CURE_TYPES[s.cureType] : s.curing) + (s.protocol ? ' · ' + s.protocol : '')]))
    + tb(['Specimen IDs', 'Storage location', 'Low °F', 'High °F', 'Logger'], d.specimens.filter(s => s.storage || s.lowF != null || s.logger).map(s => [s.label, s.storage, s.lowF, s.highF, s.logger]))
    + tb(['Specimen ID', 'Date + time', 'Step', 'Note'], d.custody.slice().sort((a, b) => a.eventAt.localeCompare(b.eventAt)).map(c => [(byId(c.specimenId) || {}).label, dt(c.eventAt), CUSTODY[c.step], c.note])) + '</section>';
  const vs = M.volumeSummary(d.pour, d.areas, d.loads, d.tickets, d.volume); const z = M.zoneSummary(d.areas, vs, d.volume); const v = d.volume || {};
  h += head(5, 'Quantities, problems and close-out') + tb(['Area ID', 'Actual ft²', 'Thickness values (in)', 'Rep. in', 'Basis', 'Zone yd³'], z.zones.map((x, i) => [x.code || M.letterAt(i), x.ft2, (d.areas[i] || {}).thicknessValues, x.t, x.basis, x.yd3]))
    + tb(['Ticketed yd³', 'Returned yd³', 'Wasted yd³', 'Test use yd³', 'Geometric yd³', 'Gross difference', 'Unexplained balance'], [[vs.ticketed, v.returned, v.wasted, v.sampled, z.geometric, z.gross, z.balance]])
    + tb(['Issue / time', 'Area', 'Observation + size', 'Photo ID', 'Action', 'Owner / due'], d.notes.filter(n => n.subtype === 'defect').map(n => [at(n.eventAt), areaName(n.areaId), [n.defect, n.size].filter(Boolean).join(', '), n.photoId, n.action, [n.owner, n.due].filter(Boolean).join(' / ')]))
    + tb(['Before you leave', 'Checked'], M.CLOSEOUT.map(([k, l]) => [l, (p.closeout || {})[k] ? 'Yes · ' + p.closeout[k].by : ''])) + '</section>';
  const rt = d.ratings[0];
  h += head(6, 'Independent constructability rating') + (rt ? tb(['Category', 'Rating', 'Reason'], [...M.FCI_CATS, ...M.FCI_OPTIONAL].map(([id, n]) => { const x = rt.ratings[id] || {}; return [n + (M.FCI_OPTIONAL.some(o => o[0] === id) ? ' (optional)' : ''), x.status === 'na' ? 'N/A' : x.value, x.reason]; })) : '<p class="blank">Your rating is not started. Other people\'s ratings are never on this device.</p>') + '</section>';
  h += head(10, 'Verification and discrepancy resolution') + tb(['Issue #', 'Origin', 'Original', 'Competing', 'Reason', 'Owner / due', 'Status', 'Verified value + evidence'], d.issues.map(x => [x.no, x.origin, [x.original && x.original.value, x.original && x.original.unit, x.original && x.original.source].filter(Boolean).join(' '), [x.competing && x.competing.value, x.competing && x.competing.unit, x.competing && x.competing.source].filter(Boolean).join(' '), x.reason, [x.owner, x.due].filter(Boolean).join(' / '), M.ISSUE_STATUS[x.status], [x.verifiedValue, x.verifiedUnit, x.evidence].filter(Boolean).join(' ')])) + '</section>';
  h += '<p>Sheets 7 to 9 (mix design, lab results, monitoring) are filled in on paper after the pour.</p>';
  printView(h);
};
ACT.printReport = () => {
  const d = D(); const items = M.openItems(itemsInput(d));
  const rev = S.mode === 'pilot' ? 'rev ' + (d.pour._rev || '—') : S.mode === 'local' ? 'this phone only' : 'demo';
  printView(`<h1>${S.mode === 'demo' ? 'SAMPLE · ' : ''}${esc(d.pour.name)}</h1><p>${esc(project().name)}${d.pour.pourCode ? ' · Pour ID ' + esc(d.pour.pourCode) : ''} · ${esc(M.localDate(d.pour.date || d.pour.eventAt, tz()))} · ${esc(M.STATE_LABEL[d.pour.state || 'draft'])} · ${esc(rev)} · printed ${esc(dt(new Date().toISOString()))}</p>
   <p>Delivery: ${esc(d.pour.deliveryMode)} · Mix: ${esc(d.pour.mixRevision || '—')} · Methods: as listed per entry · Rubric ${esc(M.RUBRIC.id)} ${esc(M.RUBRIC.version)} (${esc(M.RUBRIC.status)})</p>
   <h2>Open items (${items.length})</h2><table><tr><th>Severity</th><th>Item</th></tr>${items.map(i => `<tr><td>${esc(i.severity)}</td><td>${esc(i.text)}</td></tr>`).join('')}</table>
   <h2>Record</h2><table><tr><th>Entry</th><th>Value</th><th>Evidence</th><th>Status</th></tr>${recordRows(d).map(r => `<tr><td>${esc(r.entry)}</td><td>${esc(r.value)}</td><td>${esc(r.source)}</td><td>${esc(r.status)}</td></tr>`).join('')}</table>
   <h2>Specimens and tests</h2><table><tr><th>Label</th><th>Type</th><th>Load</th><th>Fiber</th><th>Age</th><th>Result</th></tr>${d.specimens.map(s => { const ts = d.labtests.filter(x => x.specimenId === s.id); return `<tr><td>${esc(s.label)}</td><td>${esc(SPEC_TYPES[s.type][0])} ${esc(s.dims)}</td><td>${esc(loadName(loadById(s.loadId)))}</td><td>${esc(FIBER[s.fiber])}</td><td>${ts.length ? ts.map(x => esc(M.ageLabel(Number(s.nominalAgeDays), s.castAt, x.testedAt))).join('<br>') : 'Nominal ' + esc(s.nominalAgeDays) + ' d · not tested'}</td><td>${ts.map(x => (x.results || []).map(v => esc(v.value + ' ' + v.unit)).join(', ') + (x.reportId ? ' · report ' + esc(x.reportId) : '')).join('<br>')}</td></tr>`; }).join('')}</table>
   <h2>Evidence notes</h2><p>Reported values under review are marked as open items with the competing numbers shown. Corrections are listed with the original entries kept. ${S.mode === 'demo' ? 'All records in this report are fictional sample data.' : ''}</p>`);
};
function printView(html) {
  let p = $('#print'); if (!p) { p = document.createElement('div'); p.id = 'print'; document.body.appendChild(p); }
  p.innerHTML = html;
  setTimeout(() => window.print(), 50);
}
ACT.resetDemo = async () => {
  const r = await ask({ title: 'Reset the sample pour?', body: '<p>Everything you entered in the demo on this device is removed and the fictional sample returns. Pilot records are not affected.</p>', buttons: [['cancel', 'Cancel'], ['ok', 'Reset demo', 'danger']] });
  if (r !== 'ok') return;
  await seedDemo(); await loadAll(); await restoreCtx(); S.drafts = {}; render(); toast('Demo reset');
};

boot();
