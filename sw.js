/* 让应用断网也能打开。每次改了任何文件，都要把 VERSION 加一点（和 index.html 里的 APP_VERSION 一样），手机才会发现新版本。 */
const VERSION = '1.0';
const CACHE = 'daka-' + VERSION;
const FILES = ['index.html', 'manifest.webmanifest', 'space-grotesk.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(FILES.map(async file => {
      const res = await fetch(new Request(file, { cache: 'reload' }));
      if (!res.ok) throw new Error(file + ' ' + res.status);   // 少一个文件就不换，继续用旧版
      await cache.put(file, res);
    }));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('daka-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => { if (event.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = req.mode === 'navigate' ? await cache.match('index.html') : await cache.match(req, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});
