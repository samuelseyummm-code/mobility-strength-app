// Offline-Cache und Erinnerungen
const CACHE = 'motion-v1';
const LOCAL = ['./', 'index.html', 'manifest.json', 'foods.json', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const CDN = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js'
];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(LOCAL.map(u => new Request(u, { cache: 'reload' })));
  await Promise.all(CDN.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith('motion-') && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isCdn = CDN.includes(req.url);
  if (!isCdn && new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: !isCdn });
    if (isCdn && hit) return hit;
    try {
      const res = await fetch(req, isCdn ? {} : { cache: 'no-cache' });
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    } catch (err) {
      if (hit) return hit;
      if (req.mode === 'navigate') return c.match('index.html');
      throw err;
    }
  })());
});

// Periodische Prüfung (nur installierte App in Chrome/Android)
const readState = () => new Promise(ok => {
  const open = indexedDB.open('hybrid-motion', 1);
  open.onupgradeneeded = () => { open.result.createObjectStore('kv'); open.result.createObjectStore('photos'); };
  open.onerror = () => ok(null);
  open.onsuccess = () => {
    const req = open.result.transaction('kv').objectStore('kv').get('state');
    req.onsuccess = () => ok(req.result); req.onerror = () => ok(null);
  };
});
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'motion-reminder') return;
  e.waitUntil((async () => {
    const S = await readState(); if (!S || !S.settings.notify) return;
    const now = new Date(), idx = (now.getDay() + 6) % 7;
    const mon = new Date(now); mon.setDate(now.getDate() - idx);
    const key = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, '0')}-${String(mon.getDate()).padStart(2, '0')}`;
    const plan = (S.weeks[key] || {})[idx];
    const body = plan ? `Heute ist Tag ${plan.d} dran.` : idx === 6 ? 'Plane deine nächste Trainingswoche.' : null;
    if (body) await self.registration.showNotification('HYBRID MOTION', { body, icon: 'icon-192.png', tag: 'motion-' + now.toDateString() });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = all.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : clients.openWindow('./');
  })());
});
