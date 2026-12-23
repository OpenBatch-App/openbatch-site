// Durable device storage (IndexedDB). Demo and each pilot user get separate databases,
// so one person's records are never opened while another is signed in.

const DB_VERSION = 1;
const STORES = ['entries', 'queue', 'blobs', 'meta'];

function req(r) { return new Promise((ok, bad) => { r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); }); }
function done(tx) { return new Promise((ok, bad) => { tx.oncomplete = ok; tx.onerror = () => bad(tx.error); tx.onabort = () => bad(tx.error || new Error('Transaction aborted')); }); }

export async function openStore(name) {
  if (!('indexedDB' in globalThis)) throw new Error('This browser has no device storage (IndexedDB).');
  const open = indexedDB.open(name, DB_VERSION);
  open.onupgradeneeded = e => {
    const db = open.result;
    // Future schema versions add stores or indexes here without dropping existing data.
    if (e.oldVersion < 1) {
      const en = db.createObjectStore('entries', { keyPath: 'id' });
      en.createIndex('kind', 'kind');
      db.createObjectStore('queue', { keyPath: 'opId' }).createIndex('seq', 'seq');
      db.createObjectStore('blobs', { keyPath: 'id' });
      db.createObjectStore('meta', { keyPath: 'k' });
    }
  };
  const db = await req(open);
  db.onversionchange = () => db.close();
  return new Store(db, name);
}

export async function deleteStore(name) {
  await req(indexedDB.deleteDatabase(name));
}

class Store {
  constructor(db, name) { this.db = db; this.name = name; }
  async all(store = 'entries') { return req(this.db.transaction(store).objectStore(store).getAll()); }
  async get(store, key) { return req(this.db.transaction(store).objectStore(store).get(key)); }
  async meta(k, d = null) { const r = await this.get('meta', k); return r ? r.v : d; }
  async setMeta(k, v) { const tx = this.db.transaction('meta', 'readwrite'); tx.objectStore('meta').put({ k, v }); await done(tx); }
  // Entry, optional queue operation and optional blob are written in one transaction.
  // The caller shows "Saved on device" only after this resolves.
  async save(entry, op, blob) {
    const tx = this.db.transaction(STORES, 'readwrite');
    tx.objectStore('entries').put(entry);
    if (op) tx.objectStore('queue').put(op);
    if (blob) tx.objectStore('blobs').put(blob);
    await done(tx);
  }
  async put(store, v) { const tx = this.db.transaction(store, 'readwrite'); tx.objectStore(store).put(v); await done(tx); }
  async putMany(store, vs) { const tx = this.db.transaction(store, 'readwrite'); const os = tx.objectStore(store); for (const v of vs) os.put(v); await done(tx); }
  async del(store, key) { const tx = this.db.transaction(store, 'readwrite'); tx.objectStore(store).delete(key); await done(tx); }
  async queue() { return (await this.all('queue')).sort((a, b) => a.seq - b.seq); }
  async estimate() {
    try { return navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch { return null; }
  }
  close() { this.db.close(); }
}
