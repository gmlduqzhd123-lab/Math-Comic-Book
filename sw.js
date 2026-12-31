// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 처음에는 표지와 필수 파일을 저장하고, 읽은 장면과 사용자가 선택한 단원을 추가로 보관한다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'math-comic-v7';
const CACHE_PREFIX = 'math-comic-v';
const CORE = [
  './',
  './manifest.webmanifest',
  './reader.css?v=7',
  './ys-install.js',
  './ys-qr.js?v=7',
  './qr.svg',
  './icon.svg',
  './icons/icon-192.png',
  './media/jacket.webp',
  './font/Jua.woff2',
  './font/BlackHanSans.woff2',
  ...[
    'book',
    'illustrations',
    'missions',
    'drawing',
    'pages',
    'qrcode',
    'activities',
    'reading',
    'classroom',
    'further',
    'practice-links',
    'progress',
    'journey',
    'scenes', 'models', 'coaching', 'offline',
    'reader',
  ].map((k) => './js/' + k + '.js?v=7'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(async (keys) => {
        const next = await caches.open(CACHE);
        for (const name of keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE)) {
          const last = await caches.open(name);
          for (const req of await last.keys()) {
            if (!req.url.startsWith(self.registration.scope + 'media/') || (await next.match(req))) continue;
            const res = await last.match(req);
            if (res) await next.put(req, res);
          }
          await caches.delete(name);
        }
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (data?.type !== 'cache-open-scene' || !Array.isArray(data.files)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const paths = data.files.filter((s) => typeof s === 'string' && /^media\/[\w-]+\.webp$/.test(s));
      await Promise.allSettled(
        paths.map(async (path) => {
          const url = new URL(path, self.registration.scope).href;
          if (await cache.match(url)) return;
          const res = await fetch(url, { cache: 'force-cache' });
          if (res.ok && res.status === 200) await cache.put(url, res);
        }),
      );
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        return (
          (await cache.match(request)) ??
          (await cache.match(request, { ignoreSearch: true })) ??
          (request.mode === 'navigate' ? await cache.match('./') : undefined) ??
          Response.error()
        );
      }),
  );
});
