/* مِسْبَحَة — تذكيرات محلية على هذا الجهاز: الصلوات الخمس وتذكيرات الجمعة.
   لا حساب ولا موقع جغرافي ولا إرسال لأي مكان. التذكير يشتغل والموقع مفتوح فقط. */
(function () {
  'use strict';
  var KEY = 'misbaha.localrem.v1';
  var LANG_KEY = 'misbaha.lang.v1';
  var PRAYERS = [
    { id: 'fajr', k: 'pFajr' },
    { id: 'dhuhr', k: 'pDhuhr' },
    { id: 'asr', k: 'pAsr' },
    { id: 'maghrib', k: 'pMaghrib' },
    { id: 'isha', k: 'pIsha' }
  ];
  var FRIDAY = [
    { id: 'kahf', k: 'fKahf' },
    { id: 'salawat', k: 'fSalawat' }
  ];

  var STR = {
    ar: {
      pFajr: 'الفجر', pDhuhr: 'الظهر', pAsr: 'العصر', pMaghrib: 'المغرب', pIsha: 'العشاء',
      fKahf: 'سورة الكهف', fSalawat: 'الصلاة على النبي ﷺ',
      heading: 'تذكيرات على هذا الجهاز',
      note: 'التذكير يشتغل والموقع مفتوح فقط. وإذا سكّرت الموقع ما يجيك أي تنبيه.',
      friday: 'الجمعة',
      perm: 'تشغيل التنبيهات',
      on: 'مفعّل', off: 'متوقف',
      sheetTitle: 'تذكيرات الصلاة والجمعة',
      settingsRow: 'تذكيرات الصلاة والجمعة',
      timeAria: 'وقت ',
      toastPrayerTitle: 'حان وقت ',
      toastPrayerBody: 'تذكير الصلاة على جهازك.',
      toastFridayTitle: 'تذكير الجمعة',
      permGranted: 'تم تشغيل التنبيهات.',
      permDenied: 'لم يُسمح بالتنبيهات، سيظهر التذكير داخل الصفحة فقط.',
      permFailed: 'تعذّر طلب التنبيهات.',
      permUnsupported: 'متصفحك لا يدعم التنبيهات، سيظهر التذكير داخل الصفحة.'
    },
    en: {
      pFajr: 'Fajr', pDhuhr: 'Dhuhr', pAsr: 'Asr', pMaghrib: 'Maghrib', pIsha: 'Isha',
      fKahf: 'Surah Al-Kahf', fSalawat: 'Salawat on the Prophet',
      heading: 'Reminders on this device',
      note: 'Reminders work only while the site is open. When it is closed, no reminder arrives.',
      friday: 'Friday',
      perm: 'Turn on alerts',
      on: 'On', off: 'Off',
      sheetTitle: 'Prayer & Friday reminders',
      settingsRow: 'Prayer & Friday reminders',
      timeAria: 'Time for ',
      toastPrayerTitle: 'It is time for ',
      toastPrayerBody: 'Prayer reminder on your device.',
      toastFridayTitle: 'Friday reminder',
      permGranted: 'Alerts are on.',
      permDenied: 'Alerts were not allowed, so the reminder will show inside the page only.',
      permFailed: 'Could not ask for alerts.',
      permUnsupported: 'Your browser does not support alerts, so the reminder will show inside the page.'
    }
  };

  var lang = 'ar';
  function T(k) { return (STR[lang] && STR[lang][k]) || STR.ar[k] || k; }

  function detectLang() {
    var l = '';
    try { l = localStorage.getItem(LANG_KEY) || ''; } catch (e) { l = ''; }
    if (l !== 'ar' && l !== 'en') l = document.documentElement.lang === 'en' ? 'en' : 'ar';
    lang = l;
  }

  function load() {
    var d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; }
    d.prayers = d.prayers || {};
    d.friday = d.friday || {};
    return d;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  var fired = {};
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function hhmm() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function isFriday() { return new Date().getDay() === 5; }

  function toast(msg) {
    var t = $('lr-toast');
    if (!t) {
      t = el('div', 'lr-toast');
      t.id = 'lr-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.classList.remove('show'); }, 7000);
  }
  function notify(title, body) {
    try {
      if (window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body: body, tag: 'misbaha-' + title, dir: lang === 'ar' ? 'rtl' : 'ltr', lang: lang });
      } else {
        toast(title + ' — ' + body);
      }
    } catch (e) { toast(title); }
  }

  function tick() {
    var d = load(), now = hhmm(), day = todayKey();
    PRAYERS.forEach(function (p) {
      var r = d.prayers[p.id];
      if (!r || !r.on || !r.time || r.time !== now) return;
      var k = 'p_' + p.id + '_' + day;
      if (fired[k]) return;
      fired[k] = 1;
      notify(T('toastPrayerTitle') + T(p.k), T('toastPrayerBody'));
    });
    if (isFriday()) {
      FRIDAY.forEach(function (f) {
        var r = d.friday[f.id];
        if (!r || !r.on || !r.time || r.time !== now) return;
        var k = 'f_' + f.id + '_' + day;
        if (fired[k]) return;
        fired[k] = 1;
        notify(T('toastFridayTitle'), T(f.k));
      });
    }
  }

  function row(item, kind, d) {
    var wrap = el('div', 'lr-row');
    wrap.setAttribute('data-k', item.k);
    var name = el('span', 'lr-name', T(item.k));
    var time = document.createElement('input');
    time.type = 'time';
    time.className = 'lr-time';
    time.setAttribute('aria-label', T('timeAria') + T(item.k));
    var cur = (kind === 'p' ? d.prayers[item.id] : d.friday[item.id]) || {};
    time.value = cur.time || '';
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'lr-toggle' + (cur.on ? ' on' : '');
    toggle.setAttribute('aria-pressed', cur.on ? 'true' : 'false');
    toggle.textContent = cur.on ? T('on') : T('off');
    function persist() {
      var data = load();
      var bucket = kind === 'p' ? data.prayers : data.friday;
      bucket[item.id] = { time: time.value, on: toggle.classList.contains('on') };
      if (kind === 'p') data.prayers = bucket; else data.friday = bucket;
      save(data);
    }
    time.addEventListener('change', persist);
    toggle.addEventListener('click', function () {
      var on = !toggle.classList.contains('on');
      toggle.classList.toggle('on', on);
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.textContent = on ? T('on') : T('off');
      persist();
      if (on && !time.value) time.focus();
    });
    wrap.append(name, time, toggle);
    return wrap;
  }

  function build() {
    var sheet = $('reminder-sheet');
    if (!sheet || $('lr-section')) return;
    var d = load();
    var sec = el('section', 'lr-section');
    sec.id = 'lr-section';
    var h3 = el('h3', null, T('heading'));
    var note = el('p', 'lr-note', T('note'));
    sec.appendChild(h3);
    sec.appendChild(note);
    PRAYERS.forEach(function (p) { sec.appendChild(row(p, 'p', d)); });
    var h4 = el('h4', null, T('friday'));
    sec.appendChild(h4);
    FRIDAY.forEach(function (f) { sec.appendChild(row(f, 'f', d)); });
    var perm = el('button', 'lr-perm', T('perm'));
    perm.type = 'button';
    perm.addEventListener('click', function () {
      if (!('Notification' in window)) { toast(T('permUnsupported')); return; }
      Notification.requestPermission().then(function (p) {
        toast(p === 'granted' ? T('permGranted') : T('permDenied'));
      }).catch(function () { toast(T('permFailed')); });
    });
    sec.appendChild(perm);
    var form = $('reminder-form');
    if (form && form.parentNode === sheet) sheet.insertBefore(sec, form);
    else sheet.appendChild(sec);
  }

  function localize() {
    detectLang();
    var sec = $('lr-section');
    if (sec) {
      var h3 = sec.querySelector('h3');
      if (h3) h3.textContent = T('heading');
      var note = sec.querySelector('.lr-note');
      if (note) note.textContent = T('note');
      var h4 = sec.querySelector('h4');
      if (h4) h4.textContent = T('friday');
      var perm = sec.querySelector('.lr-perm');
      if (perm) perm.textContent = T('perm');
      Array.prototype.forEach.call(sec.querySelectorAll('.lr-row'), function (r) {
        var k = r.getAttribute('data-k');
        if (!k) return;
        var name = r.querySelector('.lr-name');
        if (name) name.textContent = T(k);
        var time = r.querySelector('.lr-time');
        if (time) time.setAttribute('aria-label', T('timeAria') + T(k));
        var tg = r.querySelector('.lr-toggle');
        if (tg) tg.textContent = tg.classList.contains('on') ? T('on') : T('off');
      });
    }
    var open = $('lr-open');
    if (open) {
      var span = open.querySelector('span');
      if (span) span.textContent = T('settingsRow');
    }
    var h = $('reminder-heading');
    if (h && h.dataset.orig && $('root') && $('root').classList.contains('reminder-open')) h.textContent = T('sheetTitle');
  }

  function openSheet() {
    var root = $('root');
    if (!root) return;
    ['reminder-form', 'reminder-status', 'reminder-list', 'reminder-note'].forEach(function (id) {
      var n = $(id);
      if (n) n.style.display = 'none';
    });
    root.classList.add('reminder-open');
    var sheet = $('reminder-sheet');
    if (sheet) sheet.setAttribute('aria-hidden', 'false');
    var h = $('reminder-heading');
    if (h) { if (!h.dataset.orig) h.dataset.orig = h.textContent; h.textContent = T('sheetTitle'); }
    var sub = sheet && sheet.querySelector('.reminder-title + p');
    if (sub && !/lr-note/.test(sub.className)) { sub.dataset.orig = sub.textContent; sub.style.display = 'none'; }
  }

  function openFriday() {
    build();
    var root = $('root');
    if (root) root.classList.remove('sound-open');
    openSheet();
    var sheet = $('reminder-sheet');
    var sec = $('lr-section');
    var h4 = sec && sec.querySelector('h4');
    if (sheet && h4) {
      var go = function () { sheet.scrollTop = Math.max(0, h4.offsetTop - 10); };
      if (window.requestAnimationFrame) requestAnimationFrame(go); else setTimeout(go, 30);
    }
  }

  function restoreTitle() {
    var h = $('reminder-heading');
    if (h && h.dataset.orig) h.textContent = h.dataset.orig;
    var sheet = $('reminder-sheet');
    var sub = sheet && sheet.querySelector('.reminder-title + p');
    if (sub && sub.dataset.orig && sub.style.display === 'none') { sub.style.display = ''; }
  }

  function watchClose() {
    var root = $('root');
    if (!root || !window.MutationObserver) return;
    new MutationObserver(function () {
      if (!root.classList.contains('reminder-open')) restoreTitle();
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
    if (window.MutationObserver) {
      new MutationObserver(function () { localize(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    }
  }

  function addSettingsRow() {
    var sheet = document.querySelector('#sound-sheet');
    if (!sheet || $('lr-open')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'set-row';
    b.id = 'lr-open';
    var span = document.createElement('span');
    span.textContent = T('settingsRow');
    var arrow = document.createElement('span');
    arrow.className = 'set-state';
    arrow.textContent = '‹';
    b.append(span, arrow);
    b.addEventListener('click', function () {
      var root = $('root');
      if (root) root.classList.remove('sound-open');
      openSheet();
    });
    sheet.appendChild(b);
  }

  function boot() {
    detectLang();
    build();
    addSettingsRow();
    var fbtn = $('btn-friday-reminders');
    if (fbtn) fbtn.addEventListener('click', openFriday);
    watchClose();
    setInterval(tick, 20000);
    tick();
  }
  window.MisbahaLocalReminders = { openFriday: openFriday, open: openSheet };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
