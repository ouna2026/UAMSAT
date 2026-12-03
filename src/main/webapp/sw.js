const CACHE = 'uamsat-v2';

self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(e) {
  var url = e.request.url;
  // Pour les pages .jsp : toujours prendre la NOUVELLE version sur internet, pas l'ancienne en mémoire
  if (url.indexOf('.jsp') !== -1 || url.indexOf('uamsat.onrender.com') !== -1) {
    e.respondWith(
      fetch(e.request).then(function(res) {
        return res;
      }).catch(function() {
        return caches.match(e.request);
      })
    );
    return;
  }
  // Pour les images / css : on peut garder en mémoire
  e.respondWith(
    caches.match(e.request).then(function(cached) {
      return cached || fetch(e.request);
    })
  );
});
