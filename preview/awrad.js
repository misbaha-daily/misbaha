/* مِسْبَحَة — قسم «أورادي وتحدياتي» (المرحلة الأولى)
   طبقة تنظيم فوق العدّاد وسجل الجلسات الموجودين. لا عدّاد جديد،
   ولا تغيير في وظائف المسبحة أو قسم القرآن. كل البيانات محلية. */
(function () {
  'use strict';

  var LANG_KEY = 'misbaha.lang.v1';
  var DEF_KEY = 'misbaha.awrad.v1';       // تعريفات الأوراد
  var DAY_KEY = 'misbaha.awrad.days.v1';  // تقدّم كل يوم لكل ورد
  var ACT_KEY = 'misbaha.awrad.active.v1';// الورد النشط الآن (لحساب العدّ)

  function lang() {
    try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  }
  function read(key, fb) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  var S = {
    ar: {
      title: 'أورادي', entry: 'أورادي وتحدياتي', close: 'إغلاق',
      tabToday: 'اليوم', tabMine: 'أورادي',
      todayH: 'أوراد اليوم', todaySub: 'التقدّم يُحسب من العدّاد. الإتمام اليدوي يُسجّل وحده ولا يزيد إجمالي التسبيحات.',
      mineH: 'أورادي', templatesH: 'أوراد جاهزة', templatesSub: 'العدد مقترح، عدّله كما تشاء.',
      fixedH: 'أوراد بعدد ثابت', fixedSub: 'العدد ثابت بدليل، ومصدره مكتوب معه. لا يُخلط بالأهداف الشخصية.',
      formH: 'ورد شخصي', listH: 'أورادي الحالية',
      badgeFixed: 'عدد ثابت', badgeSuggested: 'عدد مقترح', badgePersonal: 'هدف شخصي',
      add: 'أضف', added: 'مضاف', remove: 'حذف', confirmRemove: 'تحذف هذا الورد؟ سجلّه يبقى في الإحصاءات.',
      start: 'استكمل', done: 'أتممتُ', doneManual: 'تم يدوياً', undo: 'رجوع', doneCounter: 'تم بالعدّ',
      left: 'بقي', of: 'من', remaining0: 'اكتمل',
      dhikrL: 'الذكر', countL: 'العدد', repeatL: 'التكرار', everyDay: 'كل يوم', someDays: 'أيام محددة',
      nameL: 'اسم الورد', namePh: 'مثال: ورد الاستغفار الصباحي', tabLog: 'سجلّي',
      logH: 'سجل إنجازات الأوراد', logSub: 'كل يوم وردوده: ما عُدّ بالعداد وما أُتمّ يدوياً.',
      logEmpty: 'لا سجل بعد. أنجز ورداً اليوم ليظهر هنا.',
      logDays: 'أيام فيها إنجاز', logCounted: 'مجموع ما عُدّ', logManual: 'إتمام يدوي',
      logDone: 'مكتمل', logPartial: 'جزئي', logManualShort: 'يدوي',
      save: 'حفظ', saved: 'تم الحفظ', emptyToday: 'لا أوراد اليوم بعد. أضف وردك الأول من «أورادي».',
      goAdd: 'أضف ورداً', emptyMine: 'لم تضف أوراداً بعد.',
      srcL: 'المصدر', srcSuffix: 'مقترح', fixedSrc: 'العدد ثابت',
      errCount: 'اكتب عدداً بين 1 و 100000', errDays: 'اختر يوماً واحداً على الأقل',
      day0: 'الأحد', day1: 'الاثنين', day2: 'الثلاثاء', day3: 'الأربعاء', day4: 'الخميس', day5: 'الجمعة', day6: 'السبت',
      personalNote: 'هدف شخصي بلا نسبة فضل.',
      stripLabel: 'ورد', stripAria: 'فتح قسم أورادي'
    },
    en: {
      title: 'My awrad', entry: 'My awrad & challenges', close: 'Close',
      tabToday: 'Today', tabMine: 'My awrad',
      todayH: "Today's awrad", todaySub: 'Progress comes from the counter. Manual completion is recorded on its own and never adds to the tasbih total.',
      mineH: 'My awrad', templatesH: 'Ready awrad', templatesSub: 'The count is a suggestion, change it as you like.',
      fixedH: 'Fixed-count awrad', fixedSub: 'The count is fixed by evidence, shown with its source. Never mixed with personal goals.',
      formH: 'Personal wird', listH: 'My current awrad',
      badgeFixed: 'Fixed count', badgeSuggested: 'Suggested', badgePersonal: 'Personal goal',
      add: 'Add', added: 'Added', remove: 'Delete', confirmRemove: 'Delete this wird? Its history stays in the log.',
      start: 'Continue', done: 'I finished', doneManual: 'Done manually', undo: 'Undo', doneCounter: 'Done by count',
      left: 'left', of: 'of', remaining0: 'Complete',
      dhikrL: 'Dhikr', countL: 'Count', repeatL: 'Repeat', everyDay: 'Every day', someDays: 'Selected days',
      nameL: 'Wird name', namePh: 'e.g. Morning istighfar', tabLog: 'My log',
      logH: 'Awrad achievements', logSub: 'Each day and its awrad: what was counted and what was marked done manually.',
      logEmpty: 'No history yet. Finish a wird today and it appears here.',
      logDays: 'Days with progress', logCounted: 'Total counted', logManual: 'Manual completions',
      logDone: 'Done', logPartial: 'Partial', logManualShort: 'manual',
      save: 'Save', saved: 'Saved', emptyToday: 'No awrad today yet. Add your first one from My awrad.',
      goAdd: 'Add a wird', emptyMine: 'You have not added any awrad yet.',
      srcL: 'Source', srcSuffix: 'suggested', fixedSrc: 'Fixed count',
      errCount: 'Enter a number between 1 and 100000', errDays: 'Pick at least one day',
      day0: 'Sun', day1: 'Mon', day2: 'Tue', day3: 'Wed', day4: 'Thu', day5: 'Fri', day6: 'Sat',
      personalNote: 'A personal goal, no merit is claimed.',
      stripLabel: 'Wird', stripAria: 'Open My awrad'
    }
  };
  function T(k) { var l = lang(); return (S[l] && S[l][k]) || S.ar[k] || k; }

  // ---- الأوراد الجاهزة ----
  // ثابت: عدد ورد في الدليل نفسه. مقترح: عدد اختياري يعدّله المستخدم.
  var TEMPLATES = [
    { id: 'f-tasbih33', dhikr: 2, count: 33, fixed: true, srcAr: 'صحيح مسلم 597 (دبر الصلاة)', src: 'Sahih Muslim 597 (after prayer)' },
    { id: 'f-tahmid33', dhikr: 3, count: 33, fixed: true, srcAr: 'صحيح مسلم 597 (دبر الصلاة)', src: 'Sahih Muslim 597 (after prayer)' },
    { id: 'f-takbir33', dhikr: 4, count: 33, fixed: true, srcAr: 'صحيح مسلم 597 (دبر الصلاة)', src: 'Sahih Muslim 597 (after prayer)' },
    { id: 'f-tahlil100', dhikr: 7, count: 100, fixed: true, srcAr: 'صحيح مسلم 2691 (مائة مرة في اليوم)', src: 'Sahih Muslim 2691 (a hundred times a day)' },
    { id: 's-istighfar', dhikr: 0, count: 100, fixed: false },
    { id: 's-salawat', dhikr: 8, count: 100, fixed: false },
    { id: 's-tasbih', dhikr: 2, count: 100, fixed: false },
    { id: 's-tahmid', dhikr: 3, count: 100, fixed: false },
    { id: 's-takbir', dhikr: 4, count: 100, fixed: false },
    { id: 's-tahlil', dhikr: 6, count: 100, fixed: false },
    { id: 's-hawla', dhikr: 9, count: 100, fixed: false },
    { id: 's-subhan', dhikr: 5, count: 100, fixed: false }
  ];

  // ---- الذكر من العدّاد (قراءة فقط) ----
  function dhikrList() {
    try { return (window.MisbahaWird && window.MisbahaWird.dhikr()) || []; } catch (e) { return []; }
  }
  function dhikrAt(i) {
    var l = dhikrList();
    return l[i] || null;
  }
  // الذكر المحفوظ كنص يغلب على الرقم: لو تغيّرت الفهرسة يبقى الورد على ذكره
  function resolveIndex(def) {
    var list = dhikrList();
    if (def.dhikrAr) {
      for (var i = 0; i < list.length; i++) if (list[i].ar === def.dhikrAr) return i;
    }
    return typeof def.dhikr === 'number' ? def.dhikr : 0;
  }
  function dhikrTitle(d) {
    if (!d) return '';
    var l = lang();
    if (l === 'en') return d.name || d.ar;
    return d.ar;
  }

  // ---- التخزين ----
  function loadDefs() {
    var a = read(DEF_KEY, []);
    return Array.isArray(a) ? a.filter(function (d) { return d && typeof d.id === 'string' && d.dhikr != null; }) : [];
  }
  function saveDefs(a) { write(DEF_KEY, a); }
  function loadDays() {
    var o = read(DAY_KEY, {});
    return (o && typeof o === 'object') ? o : {};
  }
  function saveDays(o) { write(DAY_KEY, o); }
  function todayKey(t) {
    var d = new Date(t == null ? Date.now() : t);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function dayRec(create) {
    var k = todayKey(), all = loadDays();
    if (!all[k]) { if (!create) return {}; all[k] = {}; }
    return all[k];
  }
  function setDayRec(k, val) {
    var all = loadDays(); all[todayKey()] = k; saveDays(all);
    return val;
  }
  function wirdProgress(def, r) {
    var counted = r && typeof r.c === 'number' ? Math.max(0, r.c) : 0;
    return { counted: counted, manual: !!(r && r.m), manualAt: (r && r.mAt) || 0, target: def.count };
  }
  function isDue(def, d) {
    if (!def.days || !def.days.length) return true;
    return def.days.indexOf(d.getDay()) >= 0;
  }

  // ---- بناء الواجهة ----
  var rootEl = document.getElementById('root');
  var page = null, bodyEl = null, tabToday = null, tabMine = null, tabLog = null, tab = 'today', strip = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function build() {
    if (page) return;
    page = el('section', 'awrad-page');
    page.id = 'awrad-page';
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-labelledby', 'awrad-heading');
    page.setAttribute('aria-hidden', 'true');

    var head = el('div', 'stats-head');
    var h = el('h2', null, T('title'));
    h.id = 'awrad-heading';
    var close = el('button', 'icon-btn', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', T('close'));
    close.addEventListener('click', hide);
    head.appendChild(h); head.appendChild(close);

    var tabs = el('div', 'aw-tabs');
    tabs.setAttribute('role', 'tablist');
    tabToday = el('button', 'aw-tab', T('tabToday'));
    tabMine = el('button', 'aw-tab', T('tabMine'));
    tabLog = el('button', 'aw-tab', T('tabLog'));
    [tabToday, tabMine, tabLog].forEach(function (b) {
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () {
        tab = (b === tabToday) ? 'today' : (b === tabMine ? 'mine' : 'log');
        render();
      });
      tabs.appendChild(b);
    });

    bodyEl = el('div', 'aw-body');
    bodyEl.id = 'awrad-body';
    page.appendChild(head); page.appendChild(tabs); page.appendChild(bodyEl);
    rootEl.appendChild(page);

    // زر الدخول في الرأس: بجانب «سجلّي»
    var stats = document.getElementById('btn-stats');
    if (stats && stats.parentNode && !document.getElementById('btn-awrad')) {
      var b = el('button', 'icon-btn gold');
      b.type = 'button';
      b.id = 'btn-awrad';
      b.setAttribute('aria-label', T('entry'));
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="m3 6 1.4 1.4L7 4.8"/><path d="m3 12 1.4 1.4L7 10.8"/><path d="m3 18 1.4 1.4L7 16.8"/></svg>';
      b.addEventListener('click', show);
      stats.parentNode.insertBefore(b, stats);
    }

    // شريط الورد على لوحة العدّ: يظهر التقدّم أثناء العدّ
    var zone = document.querySelector('.dhikr-zone');
    if (zone && !document.getElementById('wird-strip')) {
      strip = el('button', 'wird-strip');
      strip.type = 'button';
      strip.id = 'wird-strip';
      strip.setAttribute('aria-label', T('stripAria'));
      strip.innerHTML = '<span class="ws-name"></span><span class="ws-bar"><i></i></span><span class="ws-n"></span>';
      strip.addEventListener('click', show);
      zone.appendChild(strip);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rootEl.classList.contains('awrad-open')) hide();
    });
  }

  function show() {
    build();
    if (rootEl.classList.contains('stats-open')) rootEl.classList.remove('stats-open');
    rootEl.classList.add('awrad-open');
    page.setAttribute('aria-hidden', 'false');
    render();
  }
  function hide() {
    if (!page) return;
    rootEl.classList.remove('awrad-open');
    page.setAttribute('aria-hidden', 'true');
    var s = document.getElementById('btn-awrad'); if (s) s.focus();
  }

  // ---- «اليوم» ----
  function renderToday() {
    bodyEl.appendChild(el('h3', 'aw-h', T('todayH')));
    bodyEl.appendChild(el('div', 'aw-sub', T('todaySub')));

    var defs = loadDefs();
    var now = new Date();
    var due = defs.filter(function (d) { return isDue(d, now); });
    var rec = dayRec(false);

    if (!due.length) {
      var e = el('div', 'aw-empty');
      e.appendChild(el('p', null, T('emptyToday')));
      var go = el('button', 'aw-btn primary', T('goAdd'));
      go.type = 'button';
      go.addEventListener('click', function () { tab = 'mine'; render(); });
      e.appendChild(go);
      bodyEl.appendChild(e);
      return;
    }
    due.forEach(function (d) { bodyEl.appendChild(card(d, rec[d.id] || {})); });
  }

  function card(def, r) {
    var d = dhikrAt(def.dhikr);
    var pr = wirdProgress(def, r);
    var counted = pr.counted, target = def.count, doneCount = counted >= target;
    var manual = pr.manual;
    var box = el('div', 'aw-card' + ((doneCount || manual) ? ' done' : ''));

    var top = el('div', 'aw-top');
    var badge = el('span', 'aw-badge' + (def.fixed ? ' fixed' : (def.kind === 'personal' ? ' personal' : '')));
    badge.textContent = def.fixed ? T('badgeFixed') : (def.kind === 'personal' ? T('badgePersonal') : T('badgeSuggested'));
    top.appendChild(badge);
    top.appendChild(el('span', 'aw-title', def.title || dhikrTitle(d)));
    box.appendChild(top);

    var src = def.fixed ? (lang() === 'en' ? def.src : def.srcAr) : '';
    if (src) box.appendChild(el('div', 'aw-src', T('srcL') + ': ' + src));

    var bar = el('div', 'aw-bar');
    var fill = el('i');
    var pct = target > 0 ? Math.min(100, Math.round(counted / target * 100)) : 0;
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(target));
    bar.setAttribute('aria-valuenow', String(Math.min(counted, target)));
    bar.setAttribute('aria-valuetext', counted + ' / ' + target);
    box.appendChild(bar);

    var meta = el('div', 'aw-meta');
    var leftN = Math.max(0, target - counted);
    meta.appendChild(el('span', 'aw-left', leftN > 0 ? (T('left') + ' ' + leftN + ' ' + T('of') + ' ' + target) : T('remaining0')));
    var num = el('span', null, counted + ' / ' + target + (manual ? ' · ' + T('doneManual') : ''));
    num.setAttribute('dir', 'ltr');
    meta.appendChild(num);
    box.appendChild(meta);

    var act = el('div', 'aw-actions');
    if (!doneCount) {
      var st = el('button', 'aw-btn primary', T('start'));
      st.type = 'button';
      st.addEventListener('click', function () { startWird(def, leftN); });
      act.appendChild(st);
    } else {
      var dc = el('button', 'aw-btn', '✓ ' + T('doneCounter'));
      dc.type = 'button'; dc.disabled = true;
      act.appendChild(dc);
    }
    if (!manual) {
      var dm = el('button', 'aw-btn ghost', T('done'));
      dm.type = 'button';
      dm.addEventListener('click', function () { markManual(def, true); });
      act.appendChild(dm);
    } else {
      var un = el('button', 'aw-btn ghost', T('undo'));
      un.type = 'button';
      un.addEventListener('click', function () { markManual(def, false); });
      act.appendChild(un);
    }
    box.appendChild(act);
    return box;
  }

  // ---- «أورادي» ----
  function renderMine() {
    var defs = loadDefs();
    var used = {};
    defs.forEach(function (d) { if (d.tpl) used[d.tpl] = true; });

    bodyEl.appendChild(el('h3', 'aw-h', T('fixedH')));
    bodyEl.appendChild(el('div', 'aw-sub', T('fixedSub')));
    TEMPLATES.filter(function (t) { return t.fixed; }).forEach(function (t) {
      bodyEl.appendChild(tplRow(t, used[t.id]));
    });

    bodyEl.appendChild(el('h3', 'aw-h', T('templatesH')));
    bodyEl.appendChild(el('div', 'aw-sub', T('templatesSub')));
    TEMPLATES.filter(function (t) { return !t.fixed; }).forEach(function (t) {
      bodyEl.appendChild(tplRow(t, used[t.id]));
    });

    bodyEl.appendChild(el('h3', 'aw-h', T('formH')));
    bodyEl.appendChild(personalForm());

    bodyEl.appendChild(el('h3', 'aw-h', T('listH')));
    if (!defs.length) {
      bodyEl.appendChild(el('div', 'aw-sub', T('emptyMine')));
      return;
    }
    defs.forEach(function (d) { bodyEl.appendChild(myRow(d)); });
  }

  function tplRow(t, added) {
    var d = dhikrAt(t.dhikr);
    var row = el('div', 'aw-row');
    var main = el('div', 'aw-row-main');
    main.appendChild(el('div', 'aw-row-title', dhikrTitle(d)));
    var meta = t.count + (t.fixed ? ' · ' + T('fixedSrc') : ' · ' + T('badgeSuggested'));
    if (t.fixed) meta += ' · ' + (lang() === 'en' ? t.src : t.srcAr);
    main.appendChild(el('div', 'aw-row-meta', meta));
    row.appendChild(main);
    var b = el('button', 'aw-btn' + (added ? '' : ' primary'), added ? T('added') : T('add'));
    b.type = 'button';
    if (added) b.disabled = true;
    else b.addEventListener('click', function () { addFromTemplate(t); });
    row.appendChild(b);
    return row;
  }

  function personalForm() {
    var wrap = el('div', 'aw-form');
    var list = dhikrList();

    var f0 = el('div', 'aw-field');
    f0.appendChild(el('label', 'aw-label', T('nameL')));
    var nameEl = el('input', 'aw-input');
    nameEl.type = 'text'; nameEl.id = 'aw-name'; nameEl.maxLength = 60;
    nameEl.setAttribute('placeholder', T('namePh'));
    f0.appendChild(nameEl);
    wrap.appendChild(f0);

    var f1 = el('div', 'aw-field');
    f1.appendChild(el('label', 'aw-label', T('dhikrL')));
    var sel = el('select', 'aw-select');
    sel.id = 'aw-dhikr';
    list.forEach(function (d, i) {
      var o = el('option', null, dhikrTitle(d));
      o.value = String(i);
      sel.appendChild(o);
    });
    f1.appendChild(sel);
    wrap.appendChild(f1);

    var f2 = el('div', 'aw-field');
    f2.appendChild(el('label', 'aw-label', T('countL')));
    var inp = el('input', 'aw-input');
    inp.type = 'number'; inp.id = 'aw-count'; inp.min = '1'; inp.max = '100000';
    inp.value = '100'; inp.inputMode = 'numeric';
    f2.appendChild(inp);
    wrap.appendChild(f2);

    var f3 = el('div', 'aw-field');
    f3.appendChild(el('label', 'aw-label', T('repeatL')));
    var days = el('div', 'aw-days');
    var chosen = [0, 1, 2, 3, 4, 5, 6];
    for (var i = 0; i < 7; i++) {
      (function (n) {
        var b = el('button', 'aw-day', T('day' + n));
        b.type = 'button';
        b.setAttribute('aria-pressed', 'true');
        b.addEventListener('click', function () {
          var at = chosen.indexOf(n);
          if (at >= 0) { if (chosen.length === 1) return; chosen.splice(at, 1); }
          else chosen.push(n);
          b.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
        });
        days.appendChild(b);
      })(i);
    }
    f3.appendChild(days);
    wrap.appendChild(f3);

    var msg = el('div', 'aw-msg');
    var save = el('button', 'aw-btn primary', T('save'));
    save.type = 'button';
    save.addEventListener('click', function () {
      var n = parseInt(inp.value, 10);
      if (!(n >= 1 && n <= 100000)) { msg.textContent = T('errCount'); return; }
      if (!chosen.length) { msg.textContent = T('errDays'); return; }
      var idx = parseInt(sel.value, 10) || 0;
      var d = dhikrAt(idx);
      var defs = loadDefs();
      var nm = (nameEl && nameEl.value ? nameEl.value : '').trim().slice(0, 60);
      defs.push({
        id: 'w' + Date.now().toString(36),
        dhikr: idx,
        dhikrAr: d ? d.ar : '',
        title: nm || dhikrTitle(d),
        count: n,
        kind: 'personal',
        fixed: false,
        days: chosen.slice().sort(),
        createdAt: Date.now()
      });
      saveDefs(defs);
      render();
    });
    wrap.appendChild(save);
    wrap.appendChild(msg);
    return wrap;
  }

  function myRow(def) {
    var d = dhikrAt(def.dhikr);
    var row = el('div', 'aw-row');
    var main = el('div', 'aw-row-main');
    main.appendChild(el('div', 'aw-row-title', def.title || dhikrTitle(d)));
    var rep = (!def.days || def.days.length === 7) ? T('everyDay')
      : def.days.map(function (n) { return T('day' + n); }).join(' · ');
    main.appendChild(el('div', 'aw-row-meta', rep + (def.fixed ? ' · ' + T('fixedSrc') : ' · ' + T('badgePersonal'))));
    row.appendChild(main);

    var inp = el('input', 'aw-count');
    inp.type = 'number'; inp.min = '1'; inp.max = '100000'; inp.inputMode = 'numeric';
    inp.value = String(def.count);
    inp.setAttribute('aria-label', T('countL'));
    if (def.fixed) { inp.disabled = true; inp.title = T('fixedSrc'); }
    inp.addEventListener('change', function () {
      var n = parseInt(inp.value, 10);
      if (!(n >= 1 && n <= 100000)) { inp.value = String(def.count); return; }
      var defs = loadDefs();
      defs.forEach(function (x) { if (x.id === def.id) x.count = n; });
      saveDefs(defs);
      render();
    });
    row.appendChild(inp);

    var del = el('button', 'aw-btn danger', '✕');
    del.type = 'button';
    del.setAttribute('aria-label', T('remove'));
    del.addEventListener('click', function () {
      if (!window.confirm(T('confirmRemove'))) return;
      saveDefs(loadDefs().filter(function (x) { return x.id !== def.id; }));
      render();
    });
    row.appendChild(del);
    return row;
  }

  // ---- «سجلّي»: سجل إنجازات الأوراد ----
  function dayLabel(key) {
    var p = key.split('-');
    var d = new Date(+p[0], (+p[1]) - 1, +p[2]);
    try {
      var f = new Intl.DateTimeFormat(lang() === 'en' ? 'en-u-nu-latn' : 'ar-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
      return f.format(d);
    } catch (e) { return key; }
  }

  function renderLog() {
    var days = loadDays();
    var defs = loadDefs();
    var byId = {};
    defs.forEach(function (d) { byId[d.id] = d; });

    var keys = Object.keys(days).filter(function (k) {
      var rec = days[k] || {};
      return Object.keys(rec).some(function (id) { var r = rec[id]; return r && ((r.c || 0) > 0 || r.m); });
    }).sort().reverse();

    var totalCounted = 0, totalManual = 0;
    keys.forEach(function (k) {
      var rec = days[k] || {};
      Object.keys(rec).forEach(function (id) {
        var r = rec[id] || {};
        totalCounted += r.c || 0;
        if (r.m) totalManual++;
      });
    });

    bodyEl.appendChild(el('h3', 'aw-h', T('logH')));
    bodyEl.appendChild(el('div', 'aw-sub', T('logSub')));

    var cards = el('div', 'stats-cards aw-log-cards');
    [['logDays', keys.length], ['logCounted', totalCounted], ['logManual', totalManual]].forEach(function (p) {
      var c = el('div', 'scard');
      c.appendChild(el('b', null, String(p[1])));
      c.appendChild(el('span', null, T(p[0])));
      cards.appendChild(c);
    });
    bodyEl.appendChild(cards);

    if (!keys.length) {
      bodyEl.appendChild(el('div', 'aw-sub', T('logEmpty')));
      return;
    }

    keys.slice(0, 60).forEach(function (k) {
      bodyEl.appendChild(el('div', 'day-head', dayLabel(k)));
      var rec = days[k] || {};
      Object.keys(rec).forEach(function (id) {
        var r = rec[id] || {};
        var def = byId[id];
        var title = def ? (def.title || dhikrTitle(dhikrAt(resolveIndex(def)))) : (r.t || '');
        if (!title) return;
        var counted = r.c || 0;
        var target = def ? def.count : (r.g || 0);
        var row = el('div', 'session-row');
        var name = el('div', 's-dhikr', title);
        row.appendChild(name);
        var meta = el('div', 's-meta');
        var n = el('span', 's-n', counted + (target ? ' / ' + target : ''));
        n.setAttribute('dir', 'ltr');
        meta.appendChild(n);
        var sub = el('span', 's-t', r.m ? T('logManualShort') : (target && counted >= target ? T('logDone') : T('logPartial')));
        meta.appendChild(sub);
        row.appendChild(meta);
        bodyEl.appendChild(row);
      });
    });
  }

  // ---- أفعال ----
  function addFromTemplate(t) {
    var defs = loadDefs();
    var d = dhikrAt(t.dhikr);
    defs.push({
      id: 'w' + Date.now().toString(36),
      dhikr: t.dhikr,
      dhikrAr: d ? d.ar : '',
      title: dhikrTitle(d),
      count: t.count,
      kind: t.fixed ? 'fixed' : 'suggested',
      fixed: !!t.fixed,
      src: t.src || '',
      srcAr: t.srcAr || '',
      tpl: t.id,
      days: [0, 1, 2, 3, 4, 5, 6],
      createdAt: Date.now()
    });
    saveDefs(defs);
    render();
  }

  function startWird(def, remaining) {
    var b = window.MisbahaWird;
    if (!b || !b.set) return;
    var left = Math.max(0, remaining);
    if (left <= 0) return;
    write(ACT_KEY, { id: def.id, dateKey: todayKey(), at: Date.now() });
    lastInit = false; lastCount = 0; lastTarget = left; lastRound = 1;
    b.set(resolveIndex(def), left);
    hide();
    tick();
  }

  function markManual(def, on) {
    var all = loadDays(), k = todayKey();
    var rec = all[k] || {};
    var r = rec[def.id] || { c: 0 };
    if (on) { r.m = 1; r.mAt = Date.now(); }
    else { delete r.m; delete r.mAt; }
    rec[def.id] = r;
    all[k] = rec;
    saveDays(all);
    render();
    tick();
  }

  // ---- حساب العدّ: فرق عدّاد المسبحة يُنسب للورد النشط فقط ----
  var lastInit = false, lastCount = 0, lastTarget = 0, lastRound = 0;

  function addCount(id, delta) {
    if (!delta) return;
    var all = loadDays(), k = todayKey();
    var rec = all[k] || {};
    var r = rec[id] || { c: 0 };
    r.c = Math.max(0, (r.c || 0) + delta);
    rec[id] = r; all[k] = rec;
    saveDays(all);
    if (rootEl.classList.contains('awrad-open') && tab === 'today') render();
  }

  function activeDef() {
    var act = read(ACT_KEY, null);
    if (!act || act.dateKey !== todayKey() || !act.id) return null;
    var found = null;
    loadDefs().forEach(function (d) { if (d.id === act.id) found = d; });
    return found;
  }

  function tick() {
    var b = window.MisbahaWird;
    if (!b || !b.state) return;
    var s = b.state();
    if (!s) return;
    var def = activeDef();
    if (def && s.dhikr === def.dhikr) {
      if (lastInit) {
        var delta = 0;
        if (s.target !== lastTarget) delta = 0;
        else if (s.round !== lastRound) delta = Math.max(0, s.target - lastCount) + s.count;
        else delta = s.count - lastCount;
        addCount(def.id, delta);
      }
      lastInit = true;
      lastCount = s.count; lastTarget = s.target; lastRound = s.round;
    } else if (def) {
      lastCount = s.count; lastTarget = s.target; lastRound = s.round;
    } else {
      lastInit = false;
    }
    try { if (window.MisbahaGroups && window.MisbahaGroups.tick) window.MisbahaGroups.tick(); } catch (e) {}
    renderStrip();
  }

  function renderStrip() {
    if (!strip) return;
    var def = activeDef();
    if (!def) { strip.classList.remove('show'); return; }
    var pr = wirdProgress(def, dayRec(false)[def.id] || {});
    if (pr.manual || pr.counted >= def.count) { strip.classList.remove('show'); return; }
    strip.classList.add('show');
    strip.querySelector('.ws-name').textContent = T('stripLabel') + ': ' + (def.title || '');
    strip.querySelector('.ws-n').textContent = pr.counted + ' / ' + def.count;
    strip.querySelector('.ws-n').setAttribute('dir', 'ltr');
    strip.querySelector('.ws-bar i').style.width = Math.min(100, Math.round(pr.counted / def.count * 100)) + '%';
  }

  // ---- رسم ----
  function render() {
    if (!page) return;
    var h = document.getElementById('awrad-heading');
    if (h) h.textContent = T('title');
    tabToday.textContent = T('tabToday');
    tabMine.textContent = T('tabMine');
    if (tabLog) tabLog.textContent = T('tabLog');
    tabToday.setAttribute('aria-selected', tab === 'today' ? 'true' : 'false');
    tabMine.setAttribute('aria-selected', tab === 'mine' ? 'true' : 'false');
    if (tabLog) tabLog.setAttribute('aria-selected', tab === 'log' ? 'true' : 'false');
    bodyEl.textContent = '';
    bodyEl.scrollTop = 0;
    if (tab === 'today') renderToday();
    else if (tab === 'mine') renderMine();
    else renderLog();
    renderStrip();
  }

  function onLang() {
    var b = document.getElementById('btn-awrad');
    if (b) b.setAttribute('aria-label', T('entry'));
    if (strip) strip.setAttribute('aria-label', T('stripAria'));
    if (page && rootEl.classList.contains('awrad-open')) render();
    else renderStrip();
  }

  function init() {
    build();
    renderStrip();
    // نهيّئ مرجع العدّ قبل أول ضغطة، حتى لا تُحتسب أول ضغطة صفراً
    try { tick(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.MisbahaAwrad = { show: show, hide: hide, tick: tick, onLang: onLang, _defs: loadDefs, _days: loadDays };
})();
