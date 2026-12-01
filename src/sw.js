// The production build replaces this token with a versioned list of static files.
const precache = __BUILD_PRECACHE__;
const root = new URL(self.registration.scope);
const index = new URL('index.html', root);
const cachePrefix = `element-lab:${root.href}:`;
const cacheName = `${cachePrefix}${precache.version}`;
const assets = new Set(precache.files.map((path) => new URL(path, root).href));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(cacheName).then((cache) => {
      const requests = [...assets].map((url) => new Request(url, { cache: 'reload' }));
      return cache.addAll(requests);
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const oldCaches = (await caches.keys()).filter(
        (name) => name.startsWith(cachePrefix) && name !== cacheName,
      );
      await Promise.all(oldCaches.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

async function loadAsset(key, request) {
  const cache = await caches.open(cacheName);
  return (await cache.match(key)) ?? fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const homePage = url.pathname === root.pathname || url.pathname === index.pathname;
  if (request.mode === 'navigate' && url.origin === root.origin && homePage) {
    event.respondWith(loadAsset(index.href, request));
  } else if (assets.has(url.href)) {
    event.respondWith(loadAsset(url.href, request));
  }
});
