/* HSK Xotira O'yini — Service Worker: ilova qobig'i va lug'atni oflayn keshlash,
   Google/Youdao talaffuz fayllarini birinchi eshitilganda saqlab qo'yish. */
const VERSION = 'hskm-v1.39.1';
const SHELL = VERSION + '-shell', AUDIO = 'hskm-audio-v1', IMG = 'hskm-img-v1';
const FILES = ['./', './index.html', './css/app.css', './js/data.js', './js/parts.js', './js/parts-live.js', './js/db.js', './js/audio.js', './js/app.js', './js/i18n.js', './js/i18n-dict.js', './js/chars.js', './js/examples.js', './js/reading.js', './js/pinyin.js', './js/juft.js', './js/jadval.js', './js/strokes-1.js', './js/strokes-2.js', './js/vendor/hanzi-writer.min.js', './js/vendor/supabase.js', './js/vendor/qrcode.js',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/ci-logo.svg', './icons/kanal-logo.webp'];
const AUDIO_HOSTS = ['translate.google.com', 'translate.googleapis.com', 'dict.youdao.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('hskm-') && k !== SHELL && k !== AUDIO && k !== IMG && k !== 'hskm-meta').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (AUDIO_HOSTS.includes(url.hostname)) {
    // Ovoz: avval keshdan, bo'lmasa tarmoqdan olib saqlaymiz (Range sarlavhasiz kalit bilan)
    const key = new Request(url.href, { mode: 'no-cors' });
    e.respondWith(caches.open(AUDIO).then(async (c) => {
      const hit = await c.match(key, { ignoreVary: true });
      if (hit) return hit;
      try {
        const res = await fetch(key, { referrerPolicy: 'no-referrer' });
        if (res && (res.ok || res.type === 'opaque')) c.put(key, res.clone()).catch(() => {});
        return res;
      } catch (err) { return Response.error(); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/img/doggy/') >= 0) {
    // Doggy rasmlari: birinchi ko'rilganda saqlanadi, keyin keshdan
    e.respondWith(caches.open(IMG).then(async (c) => { const hit = await c.match(req); if (hit) return hit; try { const res = await fetch(req); if (res && res.ok) c.put(req, res.clone()).catch(() => {}); return res; } catch (err) { return Response.error(); } }));
    return;
  }
  // Ilova fayllari: avval tarmoq (yangilanish darhol ko'rinadi), 4 soniyada javob bo'lmasa yoki internet yo'q bo'lsa — kesh
  e.respondWith(caches.open(SHELL).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()).catch(() => {}); return res; });
    try {
      const res = await (hit ? Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 4000))]) : net);
      if (res && res.ok) return res;
      if (hit) return hit;
      return res;
    } catch (err) {
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      if (req.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
      return Response.error();
    }
  }));
});

/* Kunlik eslatma: Android'da o'rnatilgan ilova uchun fon tekshiruvi (Periodic Background Sync) */
const dk = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
async function checkReminder() {
  const c = await caches.open('hskm-meta');
  const r = await c.match('./__reminder.json'); if (!r) return;
  const d = await r.json(); if (!d.on) return;
  const now = new Date(), today = dk(now), [h, m] = String(d.time || '19:00').split(':').map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (d.active === today || d.notified === today) return;
  await self.registration.showNotification('HSK Xotira — eslatma', { body: (d.name ? d.name + ', b' : 'B') + 'ugun hali mashq qilmadingiz. Kunlik maqsad: ' + d.goal + ' juft. 🔥', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'hskm-daily' });
  d.notified = today;
  await c.put('./__reminder.json', new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'hskm-daily') e.waitUntil(checkReminder()); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => { for (const w of ws) if ('focus' in w) return w.focus(); return self.clients.openWindow('./index.html'); }));
});
