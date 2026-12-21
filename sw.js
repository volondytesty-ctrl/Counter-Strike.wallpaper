const CACHE_NAME = 'oboi-top-v2';
const IMG_CACHE = 'oboi-top-images-v1';
const ASSETS = [
  './', './index.html', './computer.html', './phone.html', './tablet.html',
  './profile.html', './offline.html', './banner.png', './manifest.json',
  './icon-192.png', './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(ASSETS).catch(err => console.warn('SW: precache', err))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME && k !== IMG_CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith(self.location.origin)) return;

  // Картинки — cache-first
  if (req.destination === 'image' || /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(req.url)) {
    event.respondWith(
      caches.open(IMG_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.status === 200) cache.put(req, res.clone());
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Страницы — network-first, fallback кэш/offline
  event.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, clone));
      }
      return res;
    }).catch(async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') return caches.match('./offline.html');
      return new Response('Offline', { status: 503 });
    })
  );
});

// Background sync лайков
self.addEventListener('sync', event => {
  if (event.tag === 'sync-likes') {
    event.waitUntil((async () => {
      const clients = await self.clients.matchAll();
      clients.forEach(c => c.postMessage({ type: 'SYNC_LIKES' }));
    })());
  }
});

// Push (заглушка)
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : { title: 'OBOI.TOP', body: 'Новые обои!' };
  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body, icon: './icon-192.png', badge: './icon-192.png'
  }));
});