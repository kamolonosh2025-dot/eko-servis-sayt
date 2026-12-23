// Rasm va shriftlar telefondagi nusxadan beriladi (nomida raqami bor, eskirib qolmaydi).
// Sahifa va kod doim yangisi olinadi, internet bo'lmasa saqlangan nusxa ochiladi.
const CACHE = 'eko-2612230757';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    if (saved && /\.(webp|png|svg|woff2)$/.test(new URL(request.url).pathname)) return saved;
    try {
      const answer = await fetch(request, { cache: 'no-cache' });
      if (answer.ok) event.waitUntil(cache.put(request, answer.clone()));
      return answer;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
