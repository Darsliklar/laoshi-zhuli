/* Laoshi Zhuli — yengil service worker: umumiy fayllarni keshlaydi, Firebase so'rovlariga tegmaydi.
   Strategiya: "avval tarmoq, bo'lmasa kesh" — yangilanishlar darhol ko'rinadi, internet uzilsa ham sahifa ochiladi. */
const CACHE = 'lz-v17';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => /^lz-v[0-9]+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin) return;
  if(/\/jadval\//.test(u.pathname)) return;
  if(/\/doska\//.test(u.pathname)) return;           // 30 MB doska faylini keshga ko'chirmaymiz (brauzer o'zi keshlaydi)
  if(/\/hsk-xotira\//.test(u.pathname)) return;      // HSK Xotira o'z service worker'iga ega
  e.respondWith(fetch(e.request,e.request.mode==='navigate'&&/\/panel\//.test(u.pathname)?{cache:'no-cache'}:{}).then(r => {
    if(r.ok){ const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c=>c.match(e.request))));
});
