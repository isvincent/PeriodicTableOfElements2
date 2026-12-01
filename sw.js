// The production build replaces this token with a versioned list of static files.
const precache = {"version":"cb4b72c817aa6fa0","files":["assets/data-BA7QGoV8.js","assets/index-BSBOss9P.js","assets/index-H-U7Dave.css","assets/noto-sans-tc-104-wght-normal-Djz6Lj6P.woff2","assets/noto-sans-tc-105-wght-normal-Sckfa3cd.woff2","assets/noto-sans-tc-106-wght-normal-BT75fRmV.woff2","assets/noto-sans-tc-107-wght-normal-BOcBHQyt.woff2","assets/noto-sans-tc-108-wght-normal-jiuF_3_l.woff2","assets/noto-sans-tc-109-wght-normal-dU57TlyB.woff2","assets/noto-sans-tc-110-wght-normal-nznmiTKG.woff2","assets/noto-sans-tc-111-wght-normal-BqQOtjWT.woff2","assets/noto-sans-tc-112-wght-normal-BH15hrqp.woff2","assets/noto-sans-tc-113-wght-normal-Dw9kRtEW.woff2","assets/noto-sans-tc-114-wght-normal-Dtvo7Uj9.woff2","assets/noto-sans-tc-115-wght-normal-HA0-Pqlg.woff2","assets/noto-sans-tc-116-wght-normal-CH7TAxi0.woff2","assets/noto-sans-tc-117-wght-normal-Cqi4v_Hm.woff2","assets/noto-sans-tc-118-wght-normal-CHaEa2Ag.woff2","assets/noto-sans-tc-119-wght-normal-DcI73D2_.woff2","assets/noto-sans-tc-120-wght-normal-BzJbbo1l.woff2","assets/noto-sans-tc-121-wght-normal-_C24JDKL.woff2","assets/noto-sans-tc-122-wght-normal-CF3ZQerN.woff2","assets/noto-sans-tc-123-wght-normal-DMAtWuPB.woff2","assets/noto-sans-tc-24-wght-normal-rfZvtc0k.woff2","assets/noto-sans-tc-31-wght-normal-Ckd51ctm.woff2","assets/noto-sans-tc-32-wght-normal-DaS6vI_p.woff2","assets/noto-sans-tc-33-wght-normal-ChrOk__M.woff2","assets/noto-sans-tc-34-wght-normal-B9SDBoVp.woff2","assets/noto-sans-tc-53-wght-normal-oyEjsDlY.woff2","assets/noto-sans-tc-54-wght-normal-CM991wp7.woff2","assets/noto-sans-tc-62-wght-normal-wfNcv_z6.woff2","assets/noto-sans-tc-64-wght-normal-9jPulXH4.woff2","assets/noto-sans-tc-73-wght-normal-A8KM_GZ6.woff2","assets/noto-sans-tc-95-wght-normal-z3ND6EM_.woff2","assets/noto-sans-tc-latin-ext-wght-normal-BiuY76l8.woff2","assets/noto-sans-tc-latin-wght-normal-D-Vb3hay.woff2","assets/outfit-latin-ext-wght-normal-DdQaqQDo.woff2","assets/outfit-latin-wght-normal-Bc-8i84L.woff2","assets/scene-DaNRNka-.js","assets/three-core-Z9Kaj942.js","assets/three-renderer-DwQKg0m2.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest"]};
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
