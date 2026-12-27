/* مِسْبَحَة — Service Worker
   وظيفتان فقط:
   1) تخزين ملفات الواجهة حتى يفتح الموقع دون إنترنت.
   2) تمرير التلاوات من الشبكة أو من الكاش القديم (Cache Storage) عند وجودها.
   لا يخزّن هذا العامل أي صوت تلقائياً. التحميلات الجديدة في IndexedDB عبر quran-offline.js. */
var APP_CACHE = 'misbaha-app-v51';
var AUDIO_CACHE = 'misbaha-quran-audio-v1';   // يبقى كما هو: لا يُحذف حتى يتأكد النظام الجديد
var PRECACHE = [
  './',
  './index.html',
  './quran.js',
  './reciters.js',
  './quran.css',
  './awrad.js',
  './awrad.css',
  './home.js',
  './home.css',
  './groups.js',
  './groups.css',
  './quran-offline.js',
  './local-reminders.js',
  './manifest.webmanifest',
  '../fonts/fonts.css',
  '../favicon.svg',
  '../favicon-64.png',
  '../icon-192.png',
  '../icon-512.png',
  '../icon-maskable-512.png',
  '../apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(APP_CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if (k !== APP_CACHE && k !== AUDIO_CACHE) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

function tell(client, msg) { if (client) client.postMessage(msg); }

self.addEventListener('message', function (e) {
  var d = e.data || {}, client = e.source;
  if (d.type === 'cache' && d.url) {
    e.waitUntil(caches.open(AUDIO_CACHE).then(function (c) {
      return fetch(d.url, { mode: 'cors' }).then(function (r) {
        if (!r.ok) throw new Error('bad');
        return c.put(d.url, r.clone()).then(function () { tell(client, { type: 'cached', url: d.url, ok: true }); });
      });
    }).catch(function () { tell(client, { type: 'cached', url: d.url, ok: false }); }));
  }
  if (d.type === 'uncache' && d.url) {
    e.waitUntil(caches.open(AUDIO_CACHE).then(function (c) { return c.delete(d.url); }).then(function () { tell(client, { type: 'uncached', url: d.url }); }));
  }
  if (d.type === 'list') {
    e.waitUntil(caches.open(AUDIO_CACHE).then(function (c) { return c.keys(); }).then(function (keys) {
      tell(client, { type: 'list', urls: keys.map(function (k) { return k.url; }) });
    }));
  }
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var u = req.url;
  if (req.method !== 'GET') return;

  // 1) التلاوات: من الكاش القديم إن وُجدت، وإلا من الشبكة. لا تخزين تلقائي.
  if (u.indexOf('quranicaudio.com') >= 0 || u.indexOf('verses.quran') >= 0) {
    e.respondWith(caches.open(AUDIO_CACHE).then(function (c) {
      return c.match(u, { ignoreSearch: true }).then(function (hit) { return hit || fetch(req); });
    }).catch(function () { return fetch(req); }));
    return;
  }

  // 2) الصفحة نفسها: الشبكة أولاً حتى تصل التحديثات، ثم الكاش عند انقطاعها.
  if (req.mode === 'navigate') {
    // الشبكة دائماً وبلا كاش المتصفح: الصفحة لا تُخدَم قديمة أبداً حين يوجد اتصال.
    // و?fresh= في الرابط يمسح النسخة المخزّنة أيضاً، فيصل أحدث بناء مضموناً.
    var isFresh = u.indexOf('fresh=') >= 0;
    e.respondWith(fetch(new Request(u, { cache: 'no-store', credentials: 'same-origin' })).then(function (res) {
      var copy = res.clone();
      caches.open(APP_CACHE).then(function (c) {
        return (isFresh ? c.delete('./index.html') : Promise.resolve()).then(function () { return c.put('./index.html', copy); });
      }).catch(function () {});
      return res;
    }).catch(function () {
      return caches.match('./index.html', { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./', { ignoreSearch: true });
      });
    }));
    return;
  }

  // 3أ) ملف مُصدَّر برقم نسخة (?v=NN): الشبكة أولاً دائماً، حتى لا يُخدَم ملف
  // قديم تحت الرابط الجديد. الكاش احتياط عند انقطاع الشبكة فقط.
  if (u.indexOf(self.location.origin) === 0 && u.indexOf('?') >= 0) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) {
        var c3 = res.clone();
        caches.open(APP_CACHE).then(function (c) { c.put(req, c3); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match(u.split('?')[0], { ignoreSearch: true });
      });
    }));
    return;
  }

  // 3ب) بقية ملفات الموقع: الكاش أولاً (بلا استعلام) ثم الشبكة.
  if (u.indexOf(self.location.origin) === 0) {
    e.respondWith(caches.match(u, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(APP_CACHE).then(function (c) { c.put(u, copy).catch(function () {}); });
        }
        return res;
      });
    }).catch(function () { return fetch(req); }));
  }
});
