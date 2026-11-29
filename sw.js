/* 心理健康背诵站 · 离线缓存。页面/代码网络优先，静态媒体缓存优先。 */
var CACHE = 'psy-v4';
var CORE = [
  './', './index.html', './manifest.webmanifest', './favicon.svg',
  './assets/css/app.css', './assets/css/theme.css',
  './assets/js/app.js',
  './assets/js/data/core.js', './assets/js/data/terms.js',
  './assets/js/data/qa.js', './assets/js/data/mcq.js',
  './assets/js/data/fill.js', './assets/js/data/lecture.js', './assets/js/data/keypoints.js', './assets/js/data/understand.js'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function netFirst(req) {
  return fetch(new Request(req.url, { cache: 'no-cache' })).then(function (r) {
    if (r && r.ok) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return r;
  }).catch(function () { return caches.match(req, { ignoreSearch: true }); });
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  var isCode = /\/$/.test(u.pathname) || /\.(html|css|js|webmanifest)$/.test(u.pathname);
  e.respondWith(isCode ? netFirst(e.request) : caches.match(e.request, { ignoreSearch: true }).then(function (r) {
    return r || fetch(e.request).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    });
  }));
});
