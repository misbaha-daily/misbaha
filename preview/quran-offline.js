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
      '.qo-empty{font-size:13px;color:#b9c6c9;padding:14px 0}',
      '.qo-acts{flex:0 0 auto;display:flex;align-items:center;gap:6px;margin-inline-start:8px}',
      '.qo-act{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:34px;padding:0 9px;border-radius:10px;border:1px solid rgba(201,162,75,.34);background:rgba(201,162,75,.07);color:#e8dcc0;font:inherit;font-size:11.5px;cursor:pointer;white-space:nowrap}',
      '.qo-act svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.qo-act.listen{background:linear-gradient(135deg,#f0d78c,#c9a24b);color:#201a0b;border-color:#c9a24b;font-weight:700}',
      '.qo-act.on{border-color:rgba(201,162,75,.9);background:rgba(201,162,75,.2);color:#f0d78c}',
      '.qo-row .qo-state{font-size:11px;color:#f0d78c;margin-inline-start:5px}',
      '@media (max-width:360px){.qo-act{padding:0 7px;font-size:11px;gap:3px}.qo-acts{gap:5px;margin-inline-start:5px}}'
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
  function paintName(nmB, nmSub, info) {
    nmB.textContent = L('سورة ', 'Surah ') + L(info.chapterAr, info.chapterEn || info.chapterAr);
    nmSub.textContent = L('القارئ: ', 'Reciter: ') + info.reciterName + ' · ' + info.ayahCount +
      L(info.ayahCount === 1 ? ' آية' : ' آيات', info.ayahCount === 1 ? ' verse' : ' verses');
  }
  function openDownload(chapterId) {
    var base = currentInfo();
    buildSheet();
    body.replaceChildren();
    title.textContent = L('تحميل للاستماع دون إنترنت', 'Download for offline listening');
    openSheet();
    if (!base) { body.appendChild(mk('p', 'qo-note', L('اختر سورة أولاً من شاشة السور.', 'Pick a surah from the surah list first.'))); return; }
    var q = window.MisbahaQuran;
    var info = base;
    if (chapterId && q && q.surahInfo && chapterId !== base.chapter) {
      var si = q.surahInfo(chapterId);
      info = { chapter: chapterId, reciter: base.reciter, chapterAr: si.ar, chapterEn: si.en,
               ayahCount: si.count, reciterName: base.reciterName, audioUrl: null };
    }
    var url = info.audioUrl;
    var nameRow = mk('div', 'qo-row');
    var nm = mk('div', 'qo-name');
    var nmB = mk('b');
    var nmSub = mk('span', 'qo-sub');
    nm.appendChild(nmB); nm.appendChild(nmSub);
    nameRow.appendChild(nm);
    body.appendChild(nameRow);
    paintName(nmB, nmSub, info);
    // The button exists before the surah list has finished loading. If the
    // header opened with no name, fill it in as soon as the data arrives.
    if (!info.chapterAr || !info.ayahCount) {
      var tries = 0;
      var iv = setInterval(function () {
        var now = currentInfo();
        if (now && now.chapterAr && now.ayahCount) { clearInterval(iv); paintName(nmB, nmSub, now); }
        else if (++tries > 25) clearInterval(iv);
      }, 300);
    }

    var sizeLine = mk('p', 'qo-note', 'جاري حساب الحجم…');
    body.appendChild(sizeLine);
    var warn = mk('div', 'qo-warn', '');
    warn.hidden = true;
    body.appendChild(warn);
    var bar = mk('div', 'qo-bar'); var fill = mk('span'); bar.appendChild(fill);
    var pct = mk('div', 'qo-pct', '');
    var btnRow = mk('div', 'qo-btns');
    var startBtn = mk('button', 'qo-btn gold', L('تحميل', 'Download'));
    startBtn.type = 'button';
    var cancelBtn = mk('button', 'qo-btn', 'إلغاء'); cancelBtn.type = 'button'; cancelBtn.hidden = true;
    var closeBtn = mk('button', 'qo-btn', L('رجوع', 'Back')); closeBtn.type = 'button';
    closeBtn.addEventListener('click', closeSheet);
    btnRow.appendChild(startBtn); btnRow.appendChild(cancelBtn); btnRow.appendChild(closeBtn);

    var size = null, busy = false, job = null;

    idbGet(keyOf(info.reciter, info.chapter)).then(function (rec) {
      if (!rec) return;
      sizeLine.textContent = 'محفوظة على جهازك · ' + fmtSize(rec.size);
      startBtn.textContent = L('إعادة التحميل', 'Download again');
      warn.hidden = false;
      warn.textContent = L('هذه السورة محفوظة بالفعل، وتعمل دون إنترنت.', 'This surah is already saved and works offline.');
      var extra = mk('div', 'qo-btns');
      var playNowBtn = mk('button', 'qo-btn', 'تشغيل الآن');
      playNowBtn.type = 'button';
      playNowBtn.addEventListener('click', function () {
        closeSheet();
        if (window.MisbahaQuran && window.MisbahaQuran.playDownloaded) {
          window.MisbahaQuran.playDownloaded(info.reciter, info.chapter);
        }
      });
      var delBtn = mk('button', 'qo-btn', 'حذف من الجهاز');
      delBtn.type = 'button';
      delBtn.addEventListener('click', function () {
        idbDel(rec.key).then(function () {
          dropUrl(rec.key);
          markRows();
          closeSheet();
          if (window.MisbahaQuran && window.MisbahaQuran.open) {
            var pill = document.createElement('div');
            pill.className = 'qo-note';
            pill.textContent = L('حُذفت سورة ', 'Deleted ') + L(info.chapterAr, info.chapterEn || info.chapterAr) + L(' من الجهاز.', ' from this device.');
            document.body.appendChild(pill);
            setTimeout(function () { pill.remove(); }, 2500);
          }
        });
      });
      extra.appendChild(playNowBtn); extra.appendChild(delBtn);
      body.insertBefore(extra, btnRow);
    });

    function setSize(n) {
      size = n;
      if (busy) return;
      if (n == null) {
        sizeLine.textContent = L('الحجم غير متاح من المصدر الآن، سيُعرض أثناء التحميل.', 'Size is not available from the source right now; it will show during the download.');
        return;
      }
      sizeLine.textContent = 'الحجم الفعلي: ' + fmtSize(n);
      var big = n > CONFIRM_BYTES;
      warn.hidden = !big && !(navigator.connection && navigator.connection.saveData);
      var msgs = [];
      if (big) msgs.push('الحجم أكبر من 10 ميجابايت، وسيستهلك بيانات من باقتك.');
      if (navigator.connection && navigator.connection.saveData) msgs.push('وضع توفير البيانات مفعّل في جهازك، والأفضل الانتظار حتى شبكة Wi-Fi.');
      if (n > MAX_BYTES) {
        msgs.push(L('هذه السورة أكبر من سقف التحميل (', 'This surah is larger than the download limit (') + fmtSize(MAX_BYTES) + L(')، ويمكنك سماعها مباشرة عبر الإنترنت.', '); you can still listen to it online.'));
        startBtn.disabled = true;
      }
      warn.textContent = msgs.join(' ');
    }

    function withUrl(fn) {
      if (url) { fn(url); return; }
      if (!q || !q.audioFor) { fn(null); return; }
      sizeLine.textContent = 'جاري جلب بيانات السورة…';
      q.audioFor(info.reciter, info.chapter).then(function (rec) {
        url = (rec && rec.url) || null;
        fn(url);
      }).catch(function () { fn(null); });
    }

    if (!online()) {
      sizeLine.textContent = '';
      warn.hidden = false;
      warn.textContent = L('لا يوجد اتصال بالإنترنت الآن، لا يمكن التحميل.', 'No connection right now, so it cannot download.');
      startBtn.disabled = true;
    } else {
      withUrl(function (u) {
        if (!u) {
          sizeLine.textContent = L('تعذّر جلب رابط التلاوة. تحقّق من الاتصال.', 'Could not get the recitation link. Check the connection.');
          startBtn.disabled = true;
          return;
        }
        remoteSize(u).then(setSize);
      });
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
        pct.textContent = L('تم التحميل · ', 'Downloaded · ') + fmtSize(rec.size);
        sizeLine.textContent = 'محفوظة على جهازك · ' + fmtSize(rec.size);
        warn.hidden = false;
        warn.textContent = L('تم الحفظ. تعمل هذه السورة الآن دون إنترنت.', 'Saved. This surah now works offline.');
        cancelBtn.hidden = true;
        startBtn.hidden = true;
        markRows();
      }).catch(function (err) {
        busy = false;
        cancelBtn.hidden = true;
        startBtn.disabled = false;
        if (err && err.name === 'AbortError') {
          pct.textContent = L('أُلغي التحميل.', 'Download cancelled.');
          warn.hidden = false; warn.textContent = L('أُلغي التحميل، ولم يُحفظ أي جزء.', 'Download cancelled; nothing was saved.');
        } else if (err && err.message === 'too-big') {
          pct.textContent = '';
          warn.hidden = false;
          warn.textContent = L('الملف أكبر من سقف التحميل (', 'The file is larger than the download limit (') + fmtSize(MAX_BYTES) + L('). يمكنك سماعها مباشرة عبر الإنترنت.', '); you can still listen to it online.');
        } else {
          pct.textContent = '';
          warn.hidden = false;
          if (err && (err.name === 'QuotaExceededError' || /quota/i.test(err.message || '') || /QuotaExceeded/i.test(String(err.name)))) {
            warn.textContent = 'مساحة التخزين على الجهاز ممتلئة، فلم يُحفظ الملف. احذف بعض السور من «القرآن المحمّل» أو وفّر مساحة ثم أعد المحاولة.';
          } else {
            warn.textContent = L('تعذّر التحميل. تحقّق من الاتصال وحاول مرة أخرى.', 'Download failed. Check the connection and try again.');
          }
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
    body.appendChild(mk('p', 'qo-note', L('هذه السور محفوظة على جهازك وتعمل دون إنترنت. أي سورة غير مذكورة هنا تحتاج اتصالاً.', 'These surahs are saved on your device and work offline. Any surah not listed here needs a connection.')));
    body.appendChild(mk('p', 'qo-note', 'تنبيه: السور المحمّلة محفوظة على هذا الجهاز وهذا المتصفح فقط، وقد يمسحها المتصفح إذا احتاج مساحة أو إذا حذفت بيانات الموقع. وإضافة الموقع إلى الشاشة الرئيسية تتجنّب تحديداً قاعدة سفاري التي تمسح بيانات المواقع بعد 7 أيام استخدام بلا تفاعل، لكنها ليست ضماناً دائماً بعدم الحذف. ولن نحذف أي ملف من طرفنا دون علمك.'));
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
          nm.appendChild(mk('b', null, L('سورة ', 'Surah ') + (rec.chapterName || rec.chapter)));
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
  function L(ar, en) {
    try { return (window.MisbahaQuran && window.MisbahaQuran.lang && window.MisbahaQuran.lang() === 'en') ? en : ar; }
    catch (e) { return ar; }
  }
  function paintConn() {
    var pill = $('qo-conn');
    if (!pill) return;
    var on = online();
    pill.className = 'qo-pill' + (on ? '' : ' off');
    pill.replaceChildren();
    var dot = mk('i'); pill.appendChild(dot);
    pill.appendChild(document.createTextNode(on ? L('متصل', 'Connected') : L('بدون إنترنت', 'Offline')));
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
  function refreshLabels() {
    var dl = $('qo-dl'), mg = $('qo-mgr');
    if (dl) dl.textContent = L('تحميل للاستماع دون إنترنت', 'Download for offline listening');
    if (mg) mg.textContent = L('القرآن المحمّل', 'Downloaded Quran');
    paintConn();
    try { document.querySelectorAll('#q-surah-list .qo-act[data-qo-dl]').forEach(function (b) {
      var saved = b.classList.contains('on');
      b.innerHTML = saved ? (ICON_OK + '<span>' + L('محفوظة', 'Saved') + '</span>') : (ICON_DL + '<span>' + L('تحميل', 'Download') + '</span>');
    }); } catch (e) {}
  }
  function installButtons() {
    var more = $('q-more');
    if (!more || $('qo-dl')) return;
    var dl = mk('button', 'dhikr-switch', L('تحميل للاستماع دون إنترنت', 'Download for offline listening'));
    dl.type = 'button'; dl.id = 'qo-dl';
    dl.addEventListener('click', openDownload);
    var mg = mk('button', 'dhikr-switch', L('القرآن المحمّل', 'Downloaded Quran'));
    mg.type = 'button'; mg.id = 'qo-mgr';
    mg.addEventListener('click', openManager);
    more.appendChild(dl); more.appendChild(mg);
  }

  var ICON_DL = '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4 10-10"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>';

  function currentReciter() {
    var q = window.MisbahaQuran;
    return q && q.state ? q.state.reciter : null;
  }

  function markRows() {
    var list = $('q-surah-list');
    var rec = currentReciter();
    if (!list || rec == null) return;
    idbAll().then(function (recs) {
      var mine = {};
      recs.forEach(function (r) { if (r.reciter === rec) mine[r.chapter] = r; });
      Array.prototype.forEach.call(list.querySelectorAll('.q-row[data-chapter]'), function (row) {
        var ch = +row.dataset.chapter;
        var acts = row.querySelector('.qo-acts');
        if (!acts) {
          acts = mk('div', 'qo-acts');
          var dlBtn = mk('button', 'qo-act');
          dlBtn.type = 'button';
          dlBtn.dataset.act = 'dl';
          dlBtn.addEventListener('click', function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            openDownload(ch);
          });
          var lsBtn = mk('button', 'qo-act listen');
          lsBtn.type = 'button';
          lsBtn.innerHTML = ICON_PLAY + '<span>' + L('استماع', 'Listen') + '</span>';
          lsBtn.setAttribute('aria-label', L('استماع لسورة ', 'Listen to surah ') + (row.dataset.name || ch));
          lsBtn.addEventListener('click', function (ev) {
            ev.preventDefault(); ev.stopPropagation();
            if (window.MisbahaQuran && window.MisbahaQuran.listen) window.MisbahaQuran.listen(ch);
          });
          acts.appendChild(dlBtn);
          acts.appendChild(lsBtn);
          row.appendChild(acts);
        }
        var dl = acts.querySelector('[data-act="dl"]');
        var has = !!mine[ch];
        dl.className = 'qo-act' + (has ? ' on' : '');
        dl.setAttribute('data-qo-dl', '1');
        dl.innerHTML = has ? (ICON_OK + '<span>' + L('محفوظة', 'Saved') + '</span>') : (ICON_DL + '<span>' + L('تحميل', 'Download') + '</span>');
        dl.setAttribute('aria-label', has ? ('سورة ' + (row.dataset.name || ch) + ' محفوظة على الجهاز') : ('تحميل سورة ' + (row.dataset.name || ch)));
        dl.title = has ? 'محفوظة على الجهاز' : 'تحميل للاستماع دون إنترنت';
      });
    }).catch(function () {});
  }

  function watchSurahList() {
    var list = $('q-surah-list');
    if (!list || list.__qoWatched) return;
    list.__qoWatched = true;
    var obs = new MutationObserver(function () { markRows(); });
    obs.observe(list, { childList: true });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('#q-open-surahs, #q-back-reciters, #q-back-surahs')) {
        setTimeout(markRows, 120);
      }
    }, true);
  }

  function boot() {
    installConnPill();
    installButtons();
    watchSurahList();
    setTimeout(markRows, 800);
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./quran-sw.js', { scope: './' }).catch(function () {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MisbahaOffline = {
    refreshLabels: refreshLabels,
    resolve: resolve,
    openDownload: openDownload,
    openManager: openManager,
    formatSize: fmtSize,
    MAX_BYTES: MAX_BYTES
  };
})();
