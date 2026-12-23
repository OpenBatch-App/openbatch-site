// Pilot synchronization. An entry is marked Synced only after the service acknowledges its operation.
// Operation IDs are unique and the service refuses duplicates, so a lost response is safe to retry.

export class Api {
  constructor(base, token) { this.base = base.replace(/\/$/, ''); this.token = token; }
  async call(method, path, body, headers = {}) {
    let r;
    try {
      r = await fetch(this.base + path, {
        method, cache: 'no-store',
        headers: { ...(this.token ? { authorization: 'Bearer ' + this.token } : {}), ...(body && !(body instanceof Blob) ? { 'content-type': 'application/json' } : {}), ...headers },
        body: body ? (body instanceof Blob ? body : JSON.stringify(body)) : undefined,
      });
    } catch (e) { const err = new Error('No connection to the field service'); err.offline = true; throw err; }
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { j = t; }
    if (!r.ok) { const err = new Error((j && j.error) || 'Service error ' + r.status); err.status = r.status; throw err; }
    return { body: j, date: r.headers.get('date') };
  }
}

export async function syncNow({ store, api, projectId, role, onStatus }) {
  const q = await store.queue();
  const pending = q.filter(o => o.status !== 'conflict' && o.status !== 'refused');
  const report = { sent: 0, synced: 0, conflicts: 0, refused: 0, failed: 0, offline: false };
  if (!pending.length) { await pull({ store, api, projectId }); return report; }
  // Mark Syncing
  for (const o of pending) o.status = 'syncing';
  await store.putMany('queue', pending);
  await markEntries(store, pending, 'syncing');
  onStatus && onStatus();
  try {
    // Attachments first, then the operations that point at them.
    for (const o of pending) {
      if (!o.blobId) continue;
      const b = await store.get('blobs', o.blobId);
      if (b && !b.uploaded) {
        await api.call('PUT', `/projects/${projectId}/attachments/${b.id}`, b.blob, { 'content-type': b.mime, 'x-entry-id': o.entryId, 'x-role': role });
        b.uploaded = true; await store.put('blobs', b);
      }
    }
    const ops = pending.map(o => ({ opId: o.opId, kind: o.kind, id: o.entryId, data: o.data, baseRev: o.baseRev ?? null, reason: o.reason, enteredAt: o.enteredAt }));
    report.sent = ops.length;
    const { body, date } = await api.call('POST', `/projects/${projectId}/ops`, { role, ops });
    if (date) await store.setMeta('clockSkewMs', Date.now() - Date.parse(date));
    const byOp = Object.fromEntries(body.results.map(r => [r.opId, r]));
    for (const o of pending) {
      const r = byOp[o.opId];
      const e = await store.get('entries', o.entryId);
      if (!r || r.status === 'failed') { o.status = 'failed'; o.lastError = r ? r.why : 'No acknowledgement'; report.failed++; if (e) e._sync = 'failed'; }
      else if (r.status === 'applied') { await store.del('queue', o.opId); report.synced++; if (e) { e._sync = 'synced'; e._rev = r.rev; } if (e) await store.put('entries', e); continue; }
      else if (r.status === 'conflict') { o.status = 'conflict'; o.lastError = r.why; report.conflicts++; if (e) e._sync = 'conflict'; }
      else { o.status = 'refused'; o.lastError = r.why; report.refused++; if (e) { e._sync = 'refused'; e._syncWhy = r.why; } }
      await store.put('queue', o);
      if (e) await store.put('entries', e);
    }
    await pull({ store, api, projectId });
  } catch (err) {
    // Nothing acknowledged: everything goes back to Pending (offline) or Failed — retry (service error).
    const st = err.offline ? 'pending' : 'failed';
    report.offline = !!err.offline; if (!err.offline) report.failed = pending.length;
    const qq = await store.queue();
    for (const o of qq) if (o.status === 'syncing') { o.status = st; o.lastError = err.message; }
    await store.putMany('queue', qq);
    await markEntries(store, qq.filter(o => o.status === st), st);
    if (err.status === 401) { report.expired = true; }
  }
  onStatus && onStatus();
  return report;
}

async function markEntries(store, ops, st) {
  for (const o of ops) { const e = await store.get('entries', o.entryId); if (e) { e._sync = st; await store.put('entries', e); } }
}

// Bring other members' entries onto this device. Local unsynced entries are never overwritten.
export async function pull({ store, api, projectId }) {
  const { body } = await api.call('GET', `/projects/${projectId}/snapshot`);
  const local = Object.fromEntries((await store.all()).map(e => [e.id, e]));
  const incoming = [];
  for (const e of body.entries) {
    const l = local[e.id];
    if (l && l._sync && l._sync !== 'synced') continue;
    incoming.push({ ...e, _sync: 'synced', _rev: e.rev });
  }
  await store.putMany('entries', incoming);
  await store.setMeta('conflicts', body.conflicts || []);
  await store.setMeta('lastPull', new Date().toISOString());
  return body;
}
