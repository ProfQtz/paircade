import type { Edit, Keepsake } from './keepsake';

const archive = 'cards';
function openAlbum() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('paircade-memories', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(archive, { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Storage unavailable'));
    request.onsuccess = () => resolve(request.result);
  });
}
// A single read/write transaction prevents two tabs from replacing a caption or
// re-creating a deleted card when someone toggles a favourite in another tab.
async function access<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, answer: (value: T) => void) => void,
) {
  const db = await openAlbum();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(archive, mode);
      let result: T;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error('Storage unavailable'));
      run(tx.objectStore(archive), (v) => {
        result = v;
      });
    });
  } finally {
    db.close();
  }
}
export const listKeys = () =>
  access<string[]>('readonly', (store, answer) => {
    const req = store.getAllKeys();
    req.onsuccess = () => answer(req.result.map(String));
  });
export const listMemories = () =>
  access<Keepsake[]>('readonly', (store, answer) => {
    const req = store.getAll();
    req.onsuccess = () => answer((req.result as Keepsake[]).sort((a, b) => b.when - a.when));
  });
export const addMemory = (card: Keepsake) =>
  access<Keepsake>('readwrite', (store, answer) => {
    const req = store.get(card.id);
    req.onsuccess = () => {
      if (req.result) {
        answer(req.result);
        return;
      }
      store.add(card);
      answer(card);
    };
  });
export const editMemory = (id: string, patch: Edit) =>
  access<Keepsake | null>('readwrite', (store, answer) => {
    const req = store.get(id);
    req.onsuccess = () => {
      if (!req.result) {
        answer(null);
        return;
      }
      const next: Keepsake = { ...req.result, ...patch };
      store.put(next);
      answer(next);
    };
  });
export const removeMemory = (id: string) =>
  access<boolean>('readwrite', (store, answer) => {
    store.delete(id);
    answer(true);
  });
