// Rasm va shriftlar telefondagi nusxadan darhol beriladi, yangisi orqa fonda olinadi.
// Sahifa va kod doim internetdan olinadi, internet bo'lmasa saqlangan nusxa ochiladi.
const CACHE = 'eko-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    const fresh = fetch(request).then(answer => {
      if (answer.ok) event.waitUntil(cache.put(request, answer.clone()));
      return answer;
    });
    if (saved && /\.(webp|png|svg|woff2)$/.test(new URL(request.url).pathname)) { event.waitUntil(fresh.catch(() => {})); return saved; }
    return saved ? fresh.catch(() => saved) : fresh;
  })());
});
