/* ILS 학생 통합 시간표 웹앱 v1.2 — 오프라인 캐시 서비스워커
   - data.json · 화면 열기(navigate)는 네트워크 우선 → data.json만 바꿔 올리면 바로 반영
   - 나머지 정적 파일은 캐시 우선 (캐시 이름을 바꾸면 새로 받음) */
const CACHE = 'ils-student-timetable-v1-2';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // data.json: 네트워크 우선 (실패하면 캐시)
  if (url.pathname.endsWith('/data.json')) {
    event.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { if (res.ok) c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  // 화면 열기: 네트워크 우선 → 실패하면 캐시의 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { if (res.ok) c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }

  // 그 외 정적 파일: 캐시 우선
  event.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { if (res.ok) c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
