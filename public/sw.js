const CACHE = 'pause-map-v2'
const basePath = () => new URL(self.registration.scope).pathname
const core = () => {
  const base = basePath()
  return [base, `${base}index.html`, `${base}manifest.webmanifest`, `${base}icon.svg`]
}

self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(core()))))
self.addEventListener('activate', (event) => event.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('pause-map-') && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
))
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return
  event.respondWith(fetch(event.request).then((response) => {
    const copy = response.clone()
    caches.open(CACHE).then((cache) => cache.put(event.request, copy))
    return response
  }).catch(() => caches.match(event.request).then((cached) => cached || caches.match(`${basePath()}index.html`))))
})
