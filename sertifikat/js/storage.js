/* storage.js — local persistence only (IndexedDB + localStorage). Nothing leaves the browser. */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});

  const DB_NAME = 'certificate-generator';
  const STORE = 'kv';
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('no-indexeddb'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((e) => { dbPromise = null; throw e; });
    return dbPromise;
  }

  function tx(mode, fn) {
    return openDB().then((db) => new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const store = t.objectStore(STORE);
      let result;
      Promise.resolve(fn(store)).then((r) => { result = r; });
      t.oncomplete = () => resolve(result && result.result !== undefined ? result.result : result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    }));
  }

  const S = {
    async get(key) {
      try { return await tx('readonly', (s) => s.get(key)); } catch (e) { console.warn('storage get', e); return undefined; }
    },
    async set(key, value) {
      try { await tx('readwrite', (s) => s.put(value, key)); return true; } catch (e) { console.warn('storage set', e); return false; }
    },
    async del(key) {
      try { await tx('readwrite', (s) => s.delete(key)); return true; } catch (e) { return false; }
    },
    async clearAll() {
      try { await tx('readwrite', (s) => s.clear()); } catch (e) { /* ignore */ }
      try {
        Object.keys(localStorage).filter((k) => k.startsWith('cg.')).forEach((k) => localStorage.removeItem(k));
      } catch (e) { /* ignore */ }
    },
    async estimate() {
      try {
        if (navigator.storage && navigator.storage.estimate) {
          const e = await navigator.storage.estimate();
          return { usage: e.usage || 0, quota: e.quota || 0 };
        }
      } catch (e) { /* ignore */ }
      return null;
    },
    /* small preferences in localStorage */
    pref(key, fallback) {
      try {
        const v = localStorage.getItem('cg.' + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    setPref(key, value) {
      try { localStorage.setItem('cg.' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    },
  };

  CG.storage = S;
})();
