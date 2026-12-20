/* مِسْبَحَة — service worker لتخزين السور المختارة للاستماع بدون إنترنت.
   Scope: the folder it lives in. Only recitation audio is cached. */
var CACHE = 'misbaha-quran-audio-v1';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function tell(client, msg) {
  if (client) client.postMessage(msg);
}

self.addEventListener('message', function (e) {
  var d = e.data || {};
  var client = e.source;
  if (d.type === 'cache' && d.url) {
    e.waitUntil(caches.open(CACHE).then(function (c) {
      return fetch(d.url, { mode: 'cors' }).then(function (r) {
        if (!r.ok) throw new Error('bad');
        return c.put(d.url, r.clone()).then(function () { tell(client, { type: 'cached', url: d.url, ok: true }); });
      });
    }).catch(function () { tell(client, { type: 'cached', url: d.url, ok: false }); }));
  }
  if (d.type === 'uncache' && d.url) {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.delete(d.url); }).then(function () { tell(client, { type: 'uncached', url: d.url }); }));
  }
  if (d.type === 'list') {
    e.waitUntil(caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (keys) {
      tell(client, { type: 'list', urls: keys.map(function (k) { return k.url; }) });
    }));
  }
});

self.addEventListener('fetch', function (e) {
  var u = e.request.url;
  if (u.indexOf('quranicaudio.com') < 0 && u.indexOf('verses.quran') < 0) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(u, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request);
    });
  }).catch(function () { return fetch(e.request); }));
});
