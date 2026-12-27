// Notes, photos and voice notes in this browser's storage. Nothing is sent anywhere.
// If the browser refuses storage, notes are held in memory and `lasting` is false so the app can say so.
const wait = r => new Promise((ok, bad) => { r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); });
const finish = tx => new Promise((ok, bad) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => bad(tx.error || new Error('Not saved')); });

export async function openStore(name = 'openfieldvoice-v1') {
  try {
    const open = indexedDB.open(name, 1);
    open.onupgradeneeded = () => { open.result.createObjectStore('notes', { keyPath: 'observation_id' }); open.result.createObjectStore('media', { keyPath: 'id' }); };
    const db = await wait(open);
    db.onversionchange = () => db.close();
    const all = s => wait(db.transaction(s).objectStore(s).getAll());
    return {
      lasting: true, notes: () => all('notes'), media: id => wait(db.transaction('media').objectStore('media').get(id)),
      // the note and its files are written together or not at all
      async save(note, files = [], drop = []) {
        const tx = db.transaction(['notes', 'media'], 'readwrite');
        tx.objectStore('notes').put(note);
        for (const f of files) tx.objectStore('media').put(f);
        for (const id of drop) tx.objectStore('media').delete(id);
        await finish(tx);
      },
      async remove(notes) {
        const tx = db.transaction(['notes', 'media'], 'readwrite');
        for (const n of notes) { tx.objectStore('notes').delete(n.observation_id); for (const m of n.media) tx.objectStore('media').delete(m.id); }
        await finish(tx);
      },
    };
  } catch {
    const notes = new Map(), media = new Map();
    return {
      lasting: false, notes: async () => [...notes.values()], media: async id => media.get(id),
      async save(note, files = [], drop = []) { notes.set(note.observation_id, note); for (const f of files) media.set(f.id, f); for (const id of drop) media.delete(id); },
      async remove(list) { for (const n of list) { notes.delete(n.observation_id); for (const m of n.media) media.delete(m.id); } },
    };
  }
}
