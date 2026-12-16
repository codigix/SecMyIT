/**
 * JSON data store in the browser.
 *  - First use: each collection is loaded from /data/<name>.json (public/data, shipped with the app).
 *  - After that it lives in this browser's IndexedDB, so saves survive reloads.
 *  - Writes are serialized per collection (read → change → write), like the old file store.
 * Backup / restore of every collection: exportAll() / importAll() / resetAll().
 */
const DB_NAME = 'secmyit-erp';
const STORE = 'collections';
export const COLLECTIONS = [
  'bank-accounts',
  'customers',
  'payment-terms',
  'payments-received',
  'proforma-invoices',
  'purchase-invoices',
  'purchase-orders',
  'sales-invoices',
  'sales-orders',
  'service-catalogue',
];

let dbPromise;
const openDb = () =>
  (dbPromise ||= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));

const tx = async (mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const result = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(result?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('Storage write aborted (is the browser storage full?)'));
  });
};

const cache = new Map();
const queues = new Map();

/** The JSON file shipped with the app (public/data/<name>.json). */
async function seedOf(name) {
  const res = await fetch(`${import.meta.env?.BASE_URL ?? '/'}data/${name}.json`, { cache: 'no-store' });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Could not load data/${name}.json (${res.status})`);
  return res.json();
}

async function read(name) {
  if (cache.has(name)) return cache.get(name);
  let list = await tx('readonly', (s) => s.get(name));
  if (list === undefined) {
    list = await seedOf(name);
    await tx('readwrite', (s) => s.put(list, name));
  }
  cache.set(name, list);
  return list;
}

async function write(name, data) {
  await tx('readwrite', (s) => s.put(data, name));
  cache.set(name, data);
}

/** Copies out so callers can never change stored data by accident. */
const copy = (v) => structuredClone(v);

export const jsonStore = {
  readAll: async (name) => copy(await read(name)),
  writeAll: (name, data) => write(name, copy(data)),

  /** Read-modify-write. mutator(list) => [nextList, result] */
  mutate(name, mutator) {
    const prev = queues.get(name) || Promise.resolve();
    const run = prev.then(async () => {
      const list = copy(await read(name));
      const [next, result] = await mutator(list);
      await write(name, next);
      return result;
    });
    queues.set(name, run.catch(() => {}));
    return run;
  },

  /** Every collection as one object, for a backup file. */
  async exportAll() {
    const entries = await Promise.all(COLLECTIONS.map(async (n) => [n, await read(n)]));
    return { app: 'SecMyIT ERP', exportedAt: new Date().toISOString(), collections: Object.fromEntries(entries) };
  },

  /** Replaces the stored collections with the ones in a backup. */
  async importAll(backup) {
    const cols = backup?.collections;
    if (!cols || typeof cols !== 'object') throw new Error('Not a SecMyIT ERP backup file');
    const names = Object.keys(cols).filter((n) => COLLECTIONS.includes(n) && Array.isArray(cols[n]));
    if (!names.length) throw new Error('The backup file has no ERP data');
    for (const n of names) await write(n, cols[n]);
    return names.length;
  },

  /** Back to the JSON files shipped with the app. */
  async resetAll() {
    for (const n of COLLECTIONS) await write(n, await seedOf(n));
  },
};
