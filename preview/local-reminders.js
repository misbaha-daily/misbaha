/* مِسْبَحَة — تذكيرات محلية على هذا الجهاز: الصلوات الخمس وتذكيرات الجمعة.
   لا حساب ولا موقع جغرافي ولا إرسال لأي مكان. تعمل والموقع مفتوح أو مثبَّت. */
(function () {
  'use strict';
  var KEY = 'misbaha.localrem.v1';
  var PRAYERS = [
    { id: 'fajr', ar: 'الفجر' },
    { id: 'dhuhr', ar: 'الظهر' },
    { id: 'asr', ar: 'العصر' },
    { id: 'maghrib', ar: 'المغرب' },
    { id: 'isha', ar: 'العشاء' }
  ];
  var FRIDAY = [
    { id: 'kahf', ar: 'سورة الكهف' },
    { id: 'salawat', ar: 'الصلاة على النبي ﷺ' }
  ];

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
    t.__h = setTimeout(function () { t.classList.remove('show'); }, 5000);
  }
  function notify(title, body) {
    try {
      if (window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body: body, tag: 'misbaha-' + title, dir: 'rtl', lang: 'ar' });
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
      notify('حان وقت ' + p.ar, 'تذكير الصلاة على جهازك.');
    });
    if (isFriday()) {
      FRIDAY.forEach(function (f) {
        var r = d.friday[f.id];
        if (!r || !r.on || !r.time || r.time !== now) return;
        var k = 'f_' + f.id + '_' + day;
        if (fired[k]) return;
        fired[k] = 1;
        notify('تذكير الجمعة', f.ar);
      });
    }
  }

  function row(item, kind, d) {
    var wrap = el('div', 'lr-row');
    var name = el('span', 'lr-name', item.ar);
    var time = document.createElement('input');
    time.type = 'time';
    time.className = 'lr-time';
    time.setAttribute('aria-label', 'وقت ' + item.ar);
    var cur = (kind === 'p' ? d.prayers[item.id] : d.friday[item.id]) || {};
    time.value = cur.time || '';
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'lr-toggle' + (cur.on ? ' on' : '');
    toggle.setAttribute('aria-pressed', cur.on ? 'true' : 'false');
    toggle.textContent = cur.on ? 'مفعّل' : 'متوقف';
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
      toggle.textContent = on ? 'مفعّل' : 'متوقف';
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
    sec.appendChild(el('h3', null, 'تذكيرات على هذا الجهاز'));
    sec.appendChild(el('p', 'lr-note', 'تضبط الوقت بنفسك، ويُحفظ على جهازك فقط. وأنت فاتح الموقع يظهر التذكير داخل الصفحة أو كتنبيه من المتصفح. والموقع مسكّر، وصول التذكير غير مضمون.'));
    PRAYERS.forEach(function (p) { sec.appendChild(row(p, 'p', d)); });
    sec.appendChild(el('h4', null, 'الجمعة'));
    FRIDAY.forEach(function (f) { sec.appendChild(row(f, 'f', d)); });
    var perm = el('button', 'lr-perm', 'تشغيل التنبيهات');
    perm.type = 'button';
    perm.addEventListener('click', function () {
      if (!('Notification' in window)) { toast('متصفحك لا يدعم التنبيهات، سيظهر التذكير داخل الصفحة.'); return; }
      Notification.requestPermission().then(function (p) {
        toast(p === 'granted' ? 'تم تشغيل التنبيهات.' : 'لم يُسمح بالتنبيهات، سيظهر التذكير داخل الصفحة فقط.');
      }).catch(function () { toast('تعذّر طلب التنبيهات.'); });
    });
    sec.appendChild(perm);
    var form = $('reminder-form');
    if (form && form.parentNode === sheet) sheet.insertBefore(sec, form);
    else sheet.appendChild(sec);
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
    if (h) { if (!h.dataset.orig) h.dataset.orig = h.textContent; h.textContent = 'تذكيرات الصلاة والجمعة'; }
    var sub = sheet && sheet.querySelector('.reminder-title + p');
    if (sub && !/lr-note/.test(sub.className)) { sub.dataset.orig = sub.textContent; sub.style.display = 'none'; }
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
  }

  function addSettingsRow() {
    var sheet = document.querySelector('#sound-sheet');
    if (!sheet || $('lr-open')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'set-row';
    b.id = 'lr-open';
    var span = document.createElement('span');
    span.textContent = 'تذكيرات الصلاة والجمعة';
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
    build();
    addSettingsRow();
    watchClose();
    setInterval(tick, 20000);
    tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
