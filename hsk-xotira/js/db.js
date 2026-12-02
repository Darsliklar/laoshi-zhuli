/* Foydalanuvchi o'zgarishlari ombori: IndexedDB (asosiy), localStorage (zaxira).
   Asl baza (data.js) hech qachon o'zgartirilmaydi — tahrir, qo'shish va o'chirishlar
   alohida "changes" sifatida saqlanadi va ishga tushganda ustiga qo'yiladi. */
(function () {
  const DB_NAME = 'hsk-memory-game', STORE = 'changes', LS_KEY = 'hskm_changes_fallback';
  let db = null, mode = 'idb';

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB yo\'q'));
      let req;
      try { req = indexedDB.open(DB_NAME, 1); } catch (e) { return reject(e); }
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('IndexedDB bloklangan'));
    });
  }
  function tx(storeMode, fn) {
    return new Promise((resolve, reject) => {
      const t = db.transaction(STORE, storeMode);
      const s = t.objectStore(STORE);
      let out;
      try { out = fn(s); } catch (e) { reject(e); return; }
      t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Tranzaksiya bekor qilindi'));
    });
  }
  const lsRead = () => { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; } };
  const lsWrite = (o) => localStorage.setItem(LS_KEY, JSON.stringify(o));

  const Store = {
    get mode() { return mode; },
    async init() {
      try { db = await openIDB(); mode = 'idb'; }
      catch (e) { console.warn('IndexedDB ishlamadi, localStorage ishlatiladi:', e); mode = 'ls'; }
      return mode;
    },
    async all() {
      if (mode === 'ls') return Object.values(lsRead());
      return tx('readonly', (s) => s.getAll());
    },
    async put(list) {
      if (!Array.isArray(list)) list = [list];
      if (mode === 'ls') { const o = lsRead(); list.forEach((r) => (o[r.id] = r)); lsWrite(o); return; }
      return tx('readwrite', (s) => { list.forEach((r) => s.put(r)); });
    },
    async remove(ids) {
      if (!Array.isArray(ids)) ids = [ids];
      if (mode === 'ls') { const o = lsRead(); ids.forEach((id) => delete o[id]); lsWrite(o); return; }
      return tx('readwrite', (s) => { ids.forEach((id) => s.delete(id)); });
    },
    async clear() {
      if (mode === 'ls') { localStorage.removeItem(LS_KEY); return; }
      return tx('readwrite', (s) => s.clear());
    },
    async estimate() {
      try { if (navigator.storage && navigator.storage.estimate) return await navigator.storage.estimate(); } catch (e) {}
      return null;
    },
    async persist() {
      try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) {}
      return false;
    }
  };
  window.HSKStore = Store;
})();
