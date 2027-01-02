/* مِسْبَحَة — إضافات العدّاد والسجلّ (خفيفة، لا تلمس منطق العدّ الأصلي)
   ١) الهدف داخل الدائرة + نسبة الإنجاز   ٢) سطر «اليوم / محفوظ على الجهاز»
   ٣) العدّ التلقائي بسرعة يختارها المستخدم  ٤) التاريخ الهجري + آخر ٧ أيام في «سجلّي» */
(function () {
  'use strict';
  var AR = function () { return (document.documentElement.lang || 'ar').indexOf('ar') === 0; };
  var T = function (ar, en) { return AR() ? ar : en; };
  var LOG_KEY = 'misbaha.log.v1';
  var PACE_KEY = 'misbaha.auto.v1';
  var auto = { timer: null, pace: 2000 };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function count() { var c = $('count'); return c ? (parseInt(c.textContent, 10) || 0) : 0; }
  function target() {
    var chip = document.querySelector('#targets .chip.active');
    if (!chip) return 0;
    var t = chip.textContent.replace(/[^\d]/g, '');
    return t ? parseInt(t, 10) : 0;
  }
  function logRows() {
    try { var r = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; }
  }
  function dk(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function sumFor(key, includeLive) {
    var n = 0;
    logRows().forEach(function (r) {
      if (Array.isArray(r) && r.length === 3 && dk(r[2]) === key) n += r[1];
    });
    if (includeLive && dk(Date.now()) === key) n += count();
    return n;
  }

  // ---------- ١+٢: الهدف والنسبة وسطر اليوم ----------
  function buildCounterBits() {
    var pad = document.querySelector('.pad');
    if (pad && !$('mbx-target')) {
      var t = el('div', 'mbx-target'); t.id = 'mbx-target';
      var c = $('count');
      if (c && c.nextSibling) pad.insertBefore(t, c.nextSibling); else pad.appendChild(t);
    }
    var wrap = document.querySelector('.counter-wrap');
    if (wrap && !$('mbx-meta')) {
      var m = el('div', 'mbx-meta'); m.id = 'mbx-meta';
      wrap.parentNode.insertBefore(m, wrap.nextSibling);
    }
    if (wrap && !$('mbx-caption')) {
      var cap = el('div', 'mbx-caption'); cap.id = 'mbx-caption';
      var mm = $('mbx-meta');
      wrap.parentNode.insertBefore(cap, mm || wrap.nextElementSibling);
    }
  }

  function refresh() {
    updateBeads();
    var n = count(), tg = target();
    var cap = $('mbx-caption');
    if (cap) {
      var en = (document.documentElement.lang || 'ar').indexOf('en') === 0;
      var want = en ? 'Count any zikr · tap anywhere' : 'عدّ أي ذكر · اضغط في أي مكان';
      if (cap.textContent !== want) cap.textContent = want;
    }
    var tgEl = $('mbx-target'), meta = $('mbx-meta');
    if (tgEl) {
      if (tg > 0) {
        var pct = n > 0 ? Math.min(100, Math.round(n / tg * 100)) : 0;
        tgEl.textContent = '/ ' + tg + (n > 0 ? ' · ' + pct + '%' : '');
      } else tgEl.textContent = '';
    }
    if (meta) {
      var today = sumFor(dk(Date.now()), true);
      meta.innerHTML = T('اليوم <b>' + today + '</b> · محفوظ على هذا الجهاز',
                         'Today <b>' + today + '</b> · saved on this device');
    }
  }

  // ---------- ٣: العدّ التلقائي ----------
  function buildAuto() {
    var controls = document.querySelector('.controls');
    if (!controls || $('mbx-auto')) return;
    var wrap = el('div', 'btn-label'); wrap.id = 'mbx-auto-wrap';
    var b = el('button', 'icon-btn mbx-auto-btn'); b.id = 'mbx-auto'; b.type = 'button';
    b.setAttribute('aria-label', T('عدّ تلقائي', 'Auto count'));
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3"/><circle cx="12" cy="12" r="4.2"/></svg>';
    var lbl = el('span'); lbl.textContent = T('تلقائي', 'Auto');
    wrap.appendChild(b); wrap.appendChild(lbl);
    controls.appendChild(wrap);

    var back = el('div', 'mbx-back'); back.id = 'mbx-back';
    var sheet = el('div', 'mbx-sheet'); sheet.id = 'mbx-sheet';
    sheet.innerHTML =
      '<h3>' + T('العدّ التلقائي', 'Auto count') + '</h3>' +
      '<p>' + T('اختر السرعة، والعداد يعدّ وحده. يتوقف لما توصل للهدف أو تفتح شي ثاني.', 'Pick a pace and the counter counts by itself. It stops at the goal.') + '</p>' +
      '<div class="mbx-paces">' +
        '<button type="button" class="mbx-pace" data-ms="4000">' + T('هادئ', 'Calm') + '</button>' +
        '<button type="button" class="mbx-pace on" data-ms="2000">' + T('متوسط', 'Medium') + '</button>' +
        '<button type="button" class="mbx-pace" data-ms="1000">' + T('سريع', 'Fast') + '</button>' +
      '</div>' +
      '<button type="button" class="mbx-go" id="mbx-go">' + T('ابدأ العدّ', 'Start counting') + '</button>' +
      '<button type="button" class="mbx-stop" id="mbx-stop">' + T('إيقاف', 'Stop') + '</button>';
    document.querySelector('.misbaha').appendChild(back);
    document.querySelector('.misbaha').appendChild(sheet);

    try { var saved = +localStorage.getItem(PACE_KEY); if (saved >= 1000 && saved <= 4000) auto.pace = saved; } catch (e) {}
    Array.from(sheet.querySelectorAll('.mbx-pace')).forEach(function (p) {
      if (+p.getAttribute('data-ms') === auto.pace) { sheet.querySelectorAll('.mbx-pace').forEach(function (x) { x.classList.remove('on'); }); p.classList.add('on'); }
      p.addEventListener('click', function () {
        auto.pace = +p.getAttribute('data-ms');
        try { localStorage.setItem(PACE_KEY, String(auto.pace)); } catch (e) {}
        sheet.querySelectorAll('.mbx-pace').forEach(function (x) { x.classList.remove('on'); });
        p.classList.add('on');
      });
    });
    function close() { back.classList.remove('on'); sheet.classList.remove('on'); }
    b.addEventListener('click', function () {
      back.classList.add('on'); sheet.classList.add('on');
    });
    back.addEventListener('click', close);
    $('mbx-stop').addEventListener('click', function () { stopAuto(); close(); });
    $('mbx-go').addEventListener('click', function () { startAuto(); close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopAuto(); });
  }

  function tapOnce() {
    var c = $('counter'); if (!c) return;
    var ev;
    try { ev = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' }); }
    catch (e) { ev = new MouseEvent('pointerdown', { bubbles: true, cancelable: true }); }
    c.dispatchEvent(ev);
  }

  function startAuto() {
    stopAuto();
    var b = $('mbx-auto'); if (b) b.classList.add('on');
    auto.timer = setInterval(function () {
      var tg = target(), n = count();
      if (tg > 0 && n >= tg) { stopAuto(); return; }
      tapOnce();
      refresh();
    }, auto.pace);
  }
  function stopAuto() {
    if (auto.timer) { clearInterval(auto.timer); auto.timer = null; }
    var b = $('mbx-auto'); if (b) b.classList.remove('on');
  }

  // ---------- ٤: الهجري + آخر ٧ أيام ----------
  function hijriText() {
    try {
      var loc = AR() ? 'ar-SA-u-ca-islamic-umalqura' : 'en-US-u-ca-islamic-umalqura';
      return new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    } catch (e) { return ''; }
  }
  function buildStatsBits() {
    var body = document.querySelector('.stats-body');
    if (!body || $('mbx-hijri')) return;
    var h = el('div', 'mbx-hijri'); h.id = 'mbx-hijri';
    h.innerHTML = '<b id="mbx-hijri-v"></b><span>' + T('التاريخ الهجري', 'Hijri date') + '</span>';
    body.insertBefore(h, body.firstChild);
    var w = el('div', 'mbx-week'); w.id = 'mbx-week';
    body.insertBefore(w, h.nextSibling);
  }
  function refreshStats() {
    buildStatsBits();
    var hv = $('mbx-hijri-v'); if (hv) hv.textContent = hijriText();
    var w = $('mbx-week'); if (!w) return;
    w.innerHTML = '';
    var todayK = dk(Date.now());
    var wd = null;
    try { wd = new Intl.DateTimeFormat(AR() ? 'ar-u-nu-latn' : 'en-US', { weekday: 'short' }); } catch (e) {}
    for (var i = 6; i >= 0; i--) {
      var t = Date.now() - i * 86400000, k = dk(t);
      var v = sumFor(k, k === todayK);
      var cell = el('div', 'mbx-day' + (k === todayK ? ' today' : '') + (v ? '' : ' zero'));
      var lab = el('i'); lab.textContent = wd ? wd.format(new Date(t)) : '';
      var num = el('b'); num.textContent = String(v);
      cell.appendChild(lab); cell.appendChild(num);
      w.appendChild(cell);
    }
  }

  function watchStats() {
    var page = $('stats-page');
    if (!page) return;
    new MutationObserver(function () {
      if (page.getAttribute('aria-hidden') === 'false') setTimeout(refreshStats, 60);
    }).observe(page, { attributes: true, attributeFilter: ['aria-hidden'] });
    var btn = document.querySelector('[data-open="stats"], #btn-stats, .hm-row[data-page="stats"]');
    if (btn) btn.addEventListener('click', function () { setTimeout(refreshStats, 120); });
  }


  // ---------- ٥: حلقة الخرز ٣٣ + الشرابة + العدّ باللمس في أي مكان ----------
  var BEADS = 33;
  function buildBeads() {
    var counter = document.getElementById('counter');
    if (!counter || document.getElementById('mbx-beads')) return;
    var wrap = el('div', 'mbx-beads'); wrap.id = 'mbx-beads';
    for (var i = 0; i < BEADS; i++) {
      var b = el('span', 'mbx-bead' + (i === 11 || i === 22 ? ' div' : '')); b.setAttribute('data-i', String(i));
      wrap.appendChild(b);
    }
    counter.appendChild(wrap);
    var t = el('div', 'mbx-tassel'); t.id = 'mbx-tassel';
    t.innerHTML = '<i></i><b></b>';
    counter.appendChild(t);
    layoutBeads();
    window.addEventListener('resize', layoutBeads);
  }
  function layoutBeads() {
    var counter = document.getElementById('counter');
    var wrap = document.getElementById('mbx-beads');
    if (!counter || !wrap) return;
    var w = counter.clientWidth || 0;
    if (!w) return;
    var r = w * 0.492;
    var d = Math.max(8, Math.round(w * 0.064));
    var beads = wrap.children;
    for (var i = 0; i < beads.length; i++) {
      var a = 180 - i * (360 / BEADS);
      beads[i].style.width = d + 'px';
      beads[i].style.height = d + 'px';
      beads[i].style.marginLeft = (-d / 2) + 'px';
      beads[i].style.marginTop = (-d / 2) + 'px';
      beads[i].style.transform = 'rotate(' + a + 'deg) translate(0,' + (-r) + 'px)';
    }
    var t = document.getElementById('mbx-tassel');
    if (t) t.style.transform = 'translate(0,' + (r + d * 0.45) + 'px)';
  }
  function updateBeads() {
    var wrap = document.getElementById('mbx-beads');
    if (!wrap) return;
    var n = count();
    var filled = n === 0 ? 0 : (n % BEADS === 0 ? BEADS : n % BEADS);
    var beads = wrap.children;
    for (var i = 0; i < beads.length; i++) {
      var on = i < filled;
      var cls = 'mbx-bead' + ((i === 11 || i === 22) ? ' div' : '') + (on ? ' on' : '');
      if (beads[i].className !== cls) beads[i].className = cls;
    }
  }
  function tapAnywhere() {
    var root = document.querySelector('.misbaha');
    if (!root) return;
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#counter')) return;
      if (t.closest('button, a, input, select, textarea, label')) return;
      if (t.closest('[class*="sheet"],[class*="page"],[class*="backdrop"],[class*="overlay"],[class*="menu"],[class*="hm-"],[class*="mbx-"]')) return;
      if (['stats-open','sound-open','sheet-open','share-open','info-open','reminder-open','qa-open'].some(function (c) { return root.classList.contains(c); })) return;
      var c = document.getElementById('counter');
      if (!c) return;
      c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' }));
    }, true);
  }


  // ---------- ٦: إشعار لطيف يطلع من ظرف (٣ ثوانٍ ثم يختفي) ----------
  var toastTimer = null;
  function buildToast() {
    if (document.getElementById('mbx-toast')) return;
    var t = el('div', 'mbx-toast'); t.id = 'mbx-toast';
    t.innerHTML = '<div class="mbx-env"><svg viewBox="0 0 34 24" aria-hidden="true">' +
      '<rect class="mbx-body" x="1.6" y="3.6" width="30.8" height="18.8" rx="3"></rect>' +
      '<path class="mbx-flap" d="M2.4 5.2 17 15.4 31.6 5.2"></path></svg></div>' +
      '<div class="mbx-toast-txt"></div>';
    var cc = document.getElementById('counter');
    (cc || document.body).appendChild(t);
    var b = document.getElementById('blessing');
    if (b) {
      new MutationObserver(function () {
        if (b.classList.contains('show')) showToast(b.textContent);
      }).observe(b, { attributes: true, attributeFilter: ['class'] });
    }
  }
  function showToast(txt) {
    var t = document.getElementById('mbx-toast');
    if (!t) return;
    var tx = t.querySelector('.mbx-toast-txt');
    if (tx) tx.textContent = (txt || '').replace(/\s+/g, ' ').replace(/\s*✦\s*$/, '').trim();
    var cc = document.getElementById('counter');
    t.classList.remove('on');
    void t.offsetWidth;
    t.classList.add('on');
    if (cc) cc.classList.add('toasting');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('on');
      if (cc) cc.classList.remove('toasting');
    }, 3000);
  }


  // ---------- ٧: ملاءمة كل المحتوى في المساحة المرئية الحقيقية ----------
  // ‏iOS داخل المتصفح: 100vh أكبر من المساحة الظاهرة فعلاً (شريط العنوان والأدوات)،
  // فالصفحة تُبنى على ١٠٠٪ من الـviewport بينما الجزء الظاهر أصغر — فتُقطع البطاقات.
  // الحل: ارتفاع الصفحة يُضبط على مساحة مرئية معقولة، وتصغر الحلقة حتى يدخل كل شي.
  function fitScreen() {
    var root = document.getElementById('root') || document.documentElement;
    var app = document.querySelector('.app');
    var c = document.getElementById('counter');
    var wrap = document.querySelector('.counter-wrap');
    if (!app || !c) return;
    var vv = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 0;
    var narrow = (window.innerWidth || 0) <= 520;
    var target = narrow ? Math.min(vv || 9999, 745) : (vv || 9999);
    if (!target || target < 300) return;
    document.documentElement.style.setProperty('--fit-h', target + 'px');
    root.classList.remove('mbx-tight');
    document.documentElement.style.removeProperty('--ring');
    if (wrap) wrap.style.flex = '0 0 auto';
    function bottom() {
      var b = document.getElementById('home-build') || app.lastElementChild;
      return b ? b.getBoundingClientRect().bottom : app.scrollHeight;
    }
    try { window.scrollTo(0, 0); } catch (e) {}
    var size = Math.min(Math.round(c.getBoundingClientRect().width) || 200, Math.round(target * 0.26));
    document.documentElement.style.setProperty('--ring', size + 'px');
    var guard = 0;
    while (bottom() > target && size > 140 && guard++ < 40) {
      size -= 4;
      document.documentElement.style.setProperty('--ring', size + 'px');
    }
    if (bottom() > target) root.classList.add('mbx-tight');
    while (bottom() > target && size > 116 && guard++ < 80) {
      size -= 4;
      document.documentElement.style.setProperty('--ring', size + 'px');
    }
    if (wrap) wrap.style.flex = '';
    layoutBeads();
  }

  function boot() {
    buildCounterBits();
    buildBeads();
    buildToast();
    tapAnywhere();
    buildAuto();
    watchStats();
    refresh();
    // أي تغيير في العدّ أو الهدف يعيد الحساب
    updateBeads();
    ['count', 'rounds', 'remaining'].forEach(function (id) {
      var n = $(id);
      if (n) new MutationObserver(refresh).observe(n, { childList: true, characterData: true, subtree: true });
    });
    var tg = $('targets');
    if (tg) tg.addEventListener('click', function () { setTimeout(refresh, 40); });
    var cn = $('count');
    if (cn) new MutationObserver(function () { updateBeads(); }).observe(cn, { childList: true, characterData: true, subtree: true });
    new MutationObserver(function () {
      refresh();
      stopAuto();
      ['mbx-auto-wrap', 'mbx-back', 'mbx-sheet'].forEach(function (id) { var e = $(id); if (e) e.parentNode.removeChild(e); });
      buildAuto();
      if (document.querySelector('#stats-page[aria-hidden="false"]')) refreshStats();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    setTimeout(fitScreen, 60);
    setInterval(function () { if (document.querySelector('#stats-page[aria-hidden="false"]')) refreshStats(); }, 4000);
    setInterval(refresh, 15000);
    fitScreen();
    [120, 600, 1500].forEach(function (d) { setTimeout(fitScreen, d); });
    window.addEventListener('resize', fitScreen);
    window.addEventListener('orientationchange', function () { setTimeout(fitScreen, 250); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitScreen);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); });
  else setTimeout(boot, 400);
})();
