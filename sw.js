// La web esta oculta: este archivo borra la copia guardada en los moviles y ordenadores que ya la visitaron y se quita solo.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.map((x) => caches.delete(x)))).then(() => self.registration.unregister()));
});
