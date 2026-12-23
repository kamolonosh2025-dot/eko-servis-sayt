// Rasm va shriftlar telefondagi nusxadan beriladi (nomida raqami bor, eskirib qolmaydi).
// Sahifa va kod doim yangisi olinadi, internet bo'lmasa saqlangan nusxa ochiladi.
const CACHE = 'eko-261223093217';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  const old = (await caches.keys()).filter(name => name !== CACHE);
  for (const name of old) await caches.delete(name);
  await self.clients.claim();
  if (!old.length) return;
  // Juda eski sahifa o'zini yangilay olmaydi va javob bermaydi, uni shu yer yangilaydi.
  for (const client of await self.clients.matchAll({ type: 'window' })) {
    const answered = await new Promise(resolve => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => resolve(true);
      client.postMessage('versiya', [channel.port2]);
      setTimeout(resolve, 1500, false);
    });
    if (!answered) await client.navigate(client.url).catch(() => {});
  }
})()));
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.url.includes('versiya.json') || !request.url.startsWith(self.registration.scope)) return;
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
