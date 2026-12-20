/* مِسْبَحَة — العمل دون إنترنت وإدارة استهلاك البيانات.
   الصوت المحمّل يُخزَّن في IndexedDB فقط، وبطلب صريح من المستخدم.
   ملفات الواجهة يخزّنها quran-sw.js. لا يُنزَّل أي صوت تلقائياً. */
(function () {
  'use strict';

  var DB_NAME = 'misbaha-quran', DB_VER = 1, STORE = 'audio';
  var MAX_BYTES = 60 * 1024 * 1024;      // سقف السورة الواحدة (قرار المستخدم)
  var CONFIRM_BYTES = 10 * 1024 * 1024;  // تأكيد إضافي فوق 10 ميجابايت
  var dbp = null;

  function $(id) { return document.getElementById(id); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function fmtSize(b) {
    if (!b && b !== 0) return '';
    if (b < 1024) return b + ' بايت';
    if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' ك.ب';
    return (b / (1024 * 1024)).toFixed(b < 10 * 1024 * 1024 ? 1 : 0) + ' م.ب';
  }

  /* ---------- IndexedDB ---------- */
  function openDB() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no-idb')); return; }
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var st = db.createObjectStore(STORE, { keyPath: 'key' });
          st.createIndex('reciter', 'reciter');
          st.createIndex('at', 'at');
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb-open')); };
    });
    return dbp;
  }
  function tx(mode) {
    return openDB().then(function (db) { return db.transaction(STORE, mode).objectStore(STORE); });
  }
  function idbGet(key) {
    return tx('readonly').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.get(key);
        r.onsuccess = function () { res(r.result || null); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbPut(rec) {
    return tx('readwrite').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.put(rec);
        r.onsuccess = function () { res(true); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbDel(key) {
    return tx('readwrite').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.delete(key);
        r.onsuccess = function () { res(true); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbAll() {
    return tx('readonly').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.getAll();
        r.onsuccess = function () { res(r.result || []); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }

  /* ---------- روابط Blob ---------- */
  var urls = {};
  function keyOf(reciter, chapter) { return reciter + '_' + chapter; }
  function localUrl(rec) {
    var k = rec.key;
    if (urls[k]) return urls[k];
    try { urls[k] = URL.createObjectURL(rec.blob); } catch (e) { return null; }
    return urls[k];
  }
  function dropUrl(k) {
    if (urls[k]) { try { URL.revokeObjectURL(urls[k]); } catch (e) {} delete urls[k]; }
  }
  function resolve(reciter, chapter) {
    return idbGet(keyOf(reciter, chapter)).then(function (rec) {
      return rec && rec.blob ? localUrl(rec) : null;
    }).catch(function () { return null; });
  }

  /* ---------- حالة الاتصال ---------- */
  function online() { return navigator.onLine !== false; }

  /* ---------- حجم الملف الحقيقي ---------- */
  function remoteSize(url) {
    return fetch(url, { method: 'HEAD', mode: 'cors', cache: 'no-store' })
      .then(function (r) {
        var n = parseInt(r.headers.get('content-length') || '', 10);
        return isFinite(n) && n > 0 ? n : null;
      }).catch(function () { return null; });
  }

  /* ---------- التنزيل ---------- */
  function download(info, onProgress) {
    var url = info.url;
    var ctrl = new AbortController();
    var key = keyOf(info.reciter, info.chapter);
    var job = { cancel: function () { try { ctrl.abort(); } catch (e) {} } };
    job.promise = fetch(url, { mode: 'cors', signal: ctrl.signal, cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('http-' + res.status);
      var total = parseInt(res.headers.get('content-length') || '', 10);
      if (isFinite(total) && total > MAX_BYTES) {
        var e = new Error('too-big'); e.size = total; throw e;
      }
      var reader = res.body && res.body.getReader ? res.body.getReader() : null;
      if (!reader) return res.blob();
      var chunks = [], got = 0;
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return new Blob(chunks, { type: 'audio/mpeg' });
          chunks.push(r.value); got += r.value.length;
          if (got > MAX_BYTES) { try { reader.cancel(); } catch (e) {} var er = new Error('too-big'); er.size = got; throw er; }
          if (onProgress) onProgress(got, isFinite(total) && total > 0 ? total : null);
          return pump();
        });
      }
      return pump();
    }).then(function (blob) {
      var rec = {
        key: key, reciter: info.reciter, chapter: info.chapter,
        chapterName: info.chapterName || '', reciterName: info.reciterName || '',
        size: blob.size, at: Date.now(), url: url, blob: blob
      };
      return idbPut(rec).then(function () { return rec; });
    });
    return job;
  }

  /* ---------- واجهة ---------- */
  var styleDone = false;
  function injectStyle() {
    if (styleDone) return;
    styleDone = true;
    var s = document.createElement('style');
    s.textContent = [
      '.qo-sheet{position:fixed;left:0;right:0;bottom:0;z-index:60;background:linear-gradient(180deg,#0f2530,#0a1a22);border-top:1px solid rgba(201,162,75,.5);border-radius:22px 22px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px));color:#f3ead3;max-height:78%;overflow:auto;display:none;box-shadow:0 -12px 40px rgba(0,0,0,.5)}',
      '.qo-sheet.open{display:block}',
      '.qo-backdrop{position:fixed;inset:0;background:rgba(4,12,16,.6);z-index:59;display:none}',
      '.qo-backdrop.open{display:block}',
      '.qo-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}',
      '.qo-head h3{font-family:Amiri,serif;font-size:21px;margin:0;color:#f0d78c}',
      '.qo-x{background:transparent;border:1px solid rgba(201,162,75,.4);color:#f3ead3;border-radius:12px;width:36px;height:36px;font-size:16px;cursor:pointer}',
      '.qo-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid rgba(201,162,75,.14);font-size:14px}',
      '.qo-row:last-child{border-bottom:0}',
      '.qo-row .qo-name{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '.qo-row .qo-sub{font-size:12px;color:#b9c6c9}',
      '.qo-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}',
      '.qo-btn{font:inherit;font-size:13px;padding:9px 14px;min-height:38px;border-radius:12px;border:1px solid rgba(201,162,75,.35);background:rgba(201,162,75,.08);color:#f3ead3;cursor:pointer}',
      '.qo-btn.gold{background:linear-gradient(135deg,#f0d78c,#c9a24b);color:#201a0b;font-weight:700;border-color:#c9a24b}',
      '.qo-btn:disabled{opacity:.5;cursor:default}',
      '.qo-note{font-size:12.5px;line-height:1.8;color:#b9c6c9;margin:8px 0}',
      '.qo-warn{font-size:12.5px;line-height:1.8;color:#f0d78c;background:rgba(201,162,75,.1);border:1px solid rgba(201,162,75,.3);border-radius:12px;padding:9px 11px;margin:10px 0}',
      '.qo-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin:10px 0 6px}',
      '.qo-bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,#f0d78c,#c9a24b);transition:width .15s linear}',
      '.qo-pct{font-size:12.5px;color:#f0d78c;font-variant-numeric:tabular-nums}',
      '.qo-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;padding:4px 9px;border-radius:99px;border:1px solid rgba(201,162,75,.35);color:#b9c6c9}',
      '.qo-pill i{width:7px;height:7px;border-radius:50%;background:#6fcf97;display:inline-block}',
      '.qo-pill.off i{background:#e0705f}',
      '.qo-empty{font-size:13px;color:#b9c6c9;padding:14px 0}'
    ].join('');
    document.head.appendChild(s);
  }

  var sheet, backdrop, body, title;
  function buildSheet() {
    if (sheet) return;
    injectStyle();
    backdrop = mk('div', 'qo-backdrop'); backdrop.id = 'qo-backdrop';
    sheet = mk('div', 'qo-sheet'); sheet.id = 'qo-sheet';
    sheet.setAttribute('role', 'dialog');
    var head = mk('div', 'qo-head');
    title = mk('h3', null, 'القرآن المحمّل');
    var x = mk('button', 'qo-x', '✕'); x.type = 'button';
    x.addEventListener('click', closeSheet);
    head.appendChild(title); head.appendChild(x);
    body = mk('div', 'qo-body');
    sheet.appendChild(head); sheet.appendChild(body);
    document.body.appendChild(backdrop); document.body.appendChild(sheet);
    backdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('open')) closeSheet();
    });
  }
  function openSheet() { buildSheet(); sheet.classList.add('open'); backdrop.classList.add('open'); }
  function closeSheet() { if (sheet) { sheet.classList.remove('open'); backdrop.classList.remove('open'); } }

  function currentInfo() {
    var q = window.MisbahaQuran;
    if (!q || !q.info) return null;
    return q.info();
  }

  /* ----- شاشة التحميل ----- */
  function openDownload() {
    var info = currentInfo();
    buildSheet();
    body.replaceChildren();
    title.textContent = 'تحميل للاستماع دون إنترنت';
    openSheet();
    if (!info) { body.appendChild(mk('p', 'qo-note', 'اختر سورة أولاً من شاشة السور.')); return; }

    var url = info.audioUrl;
    var nameRow = mk('div', 'qo-row');
    var nm = mk('div', 'qo-name');
    nm.appendChild(mk('b', null, 'سورة ' + info.chapterAr));
    nm.appendChild(mk('span', 'qo-sub', 'القارئ: ' + info.reciterName + ' · ' + info.ayahCount + ' آية'));
    nameRow.appendChild(nm);
    body.appendChild(nameRow);

    var sizeLine = mk('p', 'qo-note', 'جاري حساب الحجم…');
    body.appendChild(sizeLine);
    var warn = mk('div', 'qo-warn', '');
    warn.hidden = true;
    body.appendChild(warn);
    var bar = mk('div', 'qo-bar'); var fill = mk('span'); bar.appendChild(fill);
    var pct = mk('div', 'qo-pct', '');
    var btnRow = mk('div', 'qo-btns');
    var startBtn = mk('button', 'qo-btn gold', 'تحميل');
    startBtn.type = 'button';
    var cancelBtn = mk('button', 'qo-btn', 'إلغاء'); cancelBtn.type = 'button'; cancelBtn.hidden = true;
    var closeBtn = mk('button', 'qo-btn', 'رجوع'); closeBtn.type = 'button';
    closeBtn.addEventListener('click', closeSheet);
    btnRow.appendChild(startBtn); btnRow.appendChild(cancelBtn); btnRow.appendChild(closeBtn);

    var size = null, busy = false, job = null;

    idbGet(keyOf(info.reciter, info.chapter)).then(function (rec) {
      if (rec) {
        sizeLine.textContent = 'محفوظة على جهازك · ' + fmtSize(rec.size);
        startBtn.textContent = 'إعادة التحميل';
        warn.hidden = false;
        warn.textContent = 'هذه السورة محفوظة بالفعل، وتعمل دون إنترنت.';
      }
    });

    function setSize(n) {
      size = n;
      if (busy) return;
      if (n == null) {
        sizeLine.textContent = 'الحجم غير متاح من المصدر الآن، سيُعرض أثناء التحميل.';
        return;
      }
      sizeLine.textContent = 'الحجم الفعلي: ' + fmtSize(n);
      var big = n > CONFIRM_BYTES;
      warn.hidden = !big && !(navigator.connection && navigator.connection.saveData);
      var msgs = [];
      if (big) msgs.push('الحجم أكبر من 10 ميجابايت، وسيستهلك بيانات من باقتك.');
      if (navigator.connection && navigator.connection.saveData) msgs.push('وضع توفير البيانات مفعّل في جهازك، والأفضل الانتظار حتى شبكة Wi-Fi.');
      if (n > MAX_BYTES) {
        msgs.push('هذه السورة أكبر من سقف التحميل (' + fmtSize(MAX_BYTES) + ')، ويمكنك سماعها مباشرة عبر الإنترنت.');
        startBtn.disabled = true;
      }
      warn.textContent = msgs.join(' ');
    }

    if (!online()) {
      sizeLine.textContent = '';
      warn.hidden = false;
      warn.textContent = 'لا يوجد اتصال بالإنترنت الآن، لا يمكن التحميل.';
      startBtn.disabled = true;
    } else if (url) {
      remoteSize(url).then(setSize);
    } else {
      sizeLine.textContent = 'اختر سورة وقارئاً أولاً.';
      startBtn.disabled = true;
    }

    startBtn.addEventListener('click', function () {
      if (busy || !url) return;
      busy = true;
      startBtn.disabled = true; cancelBtn.hidden = false;
      bar.style.display = 'block';
      body.appendChild(bar); body.appendChild(pct);
      pct.textContent = '0%';
      job = download({
        url: url, reciter: info.reciter, chapter: info.chapter,
        chapterName: info.chapterAr, reciterName: info.reciterName
      }, function (got, total) {
        var p = total ? Math.min(100, Math.round(got / total * 100)) : 0;
        fill.style.width = p + '%';
        pct.textContent = total ? p + '% · ' + fmtSize(got) + ' من ' + fmtSize(total) : fmtSize(got);
      });
      job.promise.then(function (rec) {
        busy = false;
        fill.style.width = '100%';
        pct.textContent = 'تم التحميل · ' + fmtSize(rec.size);
        sizeLine.textContent = 'محفوظة على جهازك · ' + fmtSize(rec.size);
        warn.hidden = false;
        warn.textContent = 'تم الحفظ. تعمل هذه السورة الآن دون إنترنت.';
        cancelBtn.hidden = true;
        startBtn.hidden = true;
      }).catch(function (err) {
        busy = false;
        cancelBtn.hidden = true;
        startBtn.disabled = false;
        if (err && err.name === 'AbortError') {
          pct.textContent = 'أُلغي التحميل.';
          warn.hidden = false; warn.textContent = 'أُلغي التحميل، ولم يُحفظ أي جزء.';
        } else if (err && err.message === 'too-big') {
          pct.textContent = '';
          warn.hidden = false;
          warn.textContent = 'الملف أكبر من سقف التحميل (' + fmtSize(MAX_BYTES) + '). يمكنك سماعها مباشرة عبر الإنترنت.';
        } else {
          pct.textContent = '';
          warn.hidden = false;
          warn.textContent = 'تعذّر التحميل. تحقّق من الاتصال وحاول مرة أخرى.';
        }
      });
    });
    cancelBtn.addEventListener('click', function () { if (job) job.cancel(); });

    body.appendChild(btnRow);
  }

  /* ----- مدير الملفات ----- */
  function openManager() {
    buildSheet();
    body.replaceChildren();
    title.textContent = 'القرآن المحمّل';
    openSheet();
    body.appendChild(mk('p', 'qo-note', 'هذه السور محفوظة على جهازك وتعمل دون إنترنت. أي سورة غير مذكورة هنا تحتاج اتصالاً.'));
    var list = mk('div');
    body.appendChild(list);
    var totalLine = mk('p', 'qo-note', '');
    body.appendChild(totalLine);
    var actions = mk('div', 'qo-btns');
    var clearAll = mk('button', 'qo-btn', 'حذف جميع الملفات الصوتية');
    clearAll.type = 'button';
    actions.appendChild(clearAll);
    body.appendChild(actions);

    function render() {
      idbAll().then(function (recs) {
        list.replaceChildren();
        if (!recs.length) {
          list.appendChild(mk('div', 'qo-empty', 'لا توجد سور محمّلة بعد.'));
          totalLine.textContent = '';
          clearAll.disabled = true;
          return;
        }
        clearAll.disabled = false;
        var total = 0;
        recs.sort(function (a, b) { return b.at - a.at; });
        recs.forEach(function (rec) {
          total += rec.size || 0;
          var row = mk('div', 'qo-row');
          var nm = mk('div', 'qo-name');
          nm.appendChild(mk('b', null, 'سورة ' + (rec.chapterName || rec.chapter)));
          nm.appendChild(mk('span', 'qo-sub', (rec.reciterName || '') + ' · ' + fmtSize(rec.size)));
          row.appendChild(nm);
          var btns = mk('div', 'qo-btns');
          var play = mk('button', 'qo-btn', 'تشغيل');
          play.type = 'button';
          play.addEventListener('click', function () {
            if (window.MisbahaQuran && window.MisbahaQuran.playDownloaded) {
              closeSheet();
              window.MisbahaQuran.playDownloaded(rec.reciter, rec.chapter);
            }
          });
          var del = mk('button', 'qo-btn', 'حذف');
          del.type = 'button';
          del.addEventListener('click', function () {
            idbDel(rec.key).then(function () {
              dropUrl(rec.key);
              render();
            });
          });
          btns.appendChild(play); btns.appendChild(del);
          row.appendChild(btns);
          list.appendChild(row);
        });
        totalLine.textContent = 'المساحة المستخدمة: ' + fmtSize(total) + ' في ' + recs.length + ' سورة.';
      }).catch(function () {
        list.replaceChildren(mk('div', 'qo-empty', 'تعذّر قراءة الملفات المحفوظة على هذا المتصفح.'));
      });
    }
    clearAll.addEventListener('click', function () {
      if (!confirm('حذف جميع السور المحمّلة؟ ستحتاج اتصالاً لسماعها بعد ذلك.')) return;
      idbAll().then(function (recs) {
        return Promise.all(recs.map(function (r) { return idbDel(r.key).then(function () { dropUrl(r.key); }); }));
      }).then(render);
    });
    render();
  }

  /* ---------- مؤشر الاتصال ---------- */
  function paintConn() {
    var pill = $('qo-conn');
    if (!pill) return;
    var on = online();
    pill.className = 'qo-pill' + (on ? '' : ' off');
    pill.replaceChildren();
    var dot = mk('i'); pill.appendChild(dot);
    pill.appendChild(document.createTextNode(on ? 'متصل' : 'بدون إنترنت'));
  }
  function installConnPill() {
    var head = document.querySelector('#quran-page .q-head');
    if (!head || $('qo-conn')) return;
    injectStyle();
    var pill = mk('span', 'qo-pill'); pill.id = 'qo-conn';
    var close = $('q-close');
    if (close && close.parentNode === head) head.insertBefore(pill, close);
    else head.appendChild(pill);
    paintConn();
    window.addEventListener('online', paintConn);
    window.addEventListener('offline', paintConn);
  }

  /* ---------- أزرار المشغل ---------- */
  function installButtons() {
    var more = $('q-more');
    if (!more || $('qo-dl')) return;
    var dl = mk('button', 'dhikr-switch', 'تحميل للاستماع دون إنترنت');
    dl.type = 'button'; dl.id = 'qo-dl';
    dl.addEventListener('click', openDownload);
    var mg = mk('button', 'dhikr-switch', 'القرآن المحمّل');
    mg.type = 'button'; mg.id = 'qo-mgr';
    mg.addEventListener('click', openManager);
    more.appendChild(dl); more.appendChild(mg);
  }

  function boot() {
    installConnPill();
    installButtons();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./quran-sw.js', { scope: './' }).catch(function () {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MisbahaOffline = {
    resolve: resolve,
    openDownload: openDownload,
    openManager: openManager,
    formatSize: fmtSize,
    MAX_BYTES: MAX_BYTES
  };
})();
