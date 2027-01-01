/* ILS Sadlier Phonics 전자책 뷰어 — 오프라인 캐시 서비스워커 (v1.3)
   PDF·음원 파일은 저장하지 않는다. 플레이어 셸(HTML/CSS/JS/맵)만 캐시. */
const CACHE = 'ils-sadlier-player-v1-3';
const ASSETS = ['./', './index.html', './audio_map.json', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('ils-sadlier-player-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // PDF.js CDN · Google Drive 는 그대로 통과
  if (url.pathname.indexOf('/sadlier-player/') === -1) return; // 다른 앱(ils-sangdam 등)은 간섭하지 않음

  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
