/* مِسْبَحَة — واجهة الدخول (v46)
   شبكة الأقسام الأربعة تحت العدّاد + زر قائمة واحد في الرأس.
   لا ينشئ عدّاداً ولا يغيّر منطق المسبحة أو مشغّل القرآن:
   كل بطاقة وكل عنصر قائمة ينقر الزر الأصلي الموجود في الصفحة. */
(function () {
  'use strict';

  var LANG_KEY = 'misbaha.lang.v1';
  function lang() { try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }

  var S = {
    ar: {
      menu: 'القائمة', close: 'إغلاق', title: 'القائمة', build: 'الإصدار',
      m1: 'المسبحة', m1s: 'سجلّك وتفاصيل تسبيحك',
      m2: 'القرآن الكريم', m2s: 'تلاوة واستماع',
      m3: 'أورادي', m3s: 'أورادك وتقدّمك اليومي',
      m4: 'مجموعات الاستغفار', m4s: 'استغفروا معاً وتابعوا مجموعكم', soon: 'قريباً',
      log: 'سجلّي', logS: 'إحصاءاتك وجلساتك',
      set: 'الإعدادات', setS: 'الصوت والوضع والهدف',
      rem: 'التذكيرات', remS: 'الصلاة والورد',
      fri: 'تذكيرات الجمعة', friS: 'الكهف والصلاة على النبي ﷺ',
      share: 'مشاركة', shareS: 'شارك الموقع',
      about: 'عن الموقع', aboutS: 'عن مِسْبَحَة'
    },
    en: {
      menu: 'Menu', close: 'Close', title: 'Menu', build: 'Build',
      m1: 'Misbaha', m1s: 'Your log and details',
      m2: 'Quran', m2s: 'Recitation & listening',
      m3: 'My awrad', m3s: 'Your daily awrad',
      m4: 'Istighfar groups', m4s: 'Count together', soon: 'Soon',
      log: 'My log', logS: 'Your stats and sessions',
      set: 'Settings', setS: 'Sound, theme and goal',
      rem: 'Reminders', remS: 'Prayer and wird',
      fri: 'Friday reminders', friS: 'Al-Kahf and salawat',
      share: 'Share', shareS: 'Share the site',
      about: 'About', aboutS: 'About Misbaha'
    }
  };
  function T(k) { var l = lang(); return (S[l] && S[l][k]) || S.ar[k] || k; }

  var ICON = {
    misbaha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="6" cy="8" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="18" cy="16" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="6" cy="16" r="2"/></svg>',
    quran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H10a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 0 3 20.5Z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H14a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h4.5a2.5 2.5 0 0 1 2.5 2.5Z"/></svg>',
    awrad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="m3 6 1.4 1.4L7 4.8"/><path d="m3 12 1.4 1.4L7 10.8"/><path d="m3 18 1.4 1.4L7 16.8"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5.3a3.2 3.2 0 0 1 0 5.4"/><path d="M17.5 14.2A5.5 5.5 0 0 1 21.5 20"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 5H5v2a3 3 0 0 0 3 3"/><path d="M16 5h3v2a3 3 0 0 1-3 3"/><path d="M12 12v4"/><path d="M10 20h4"/><path d="M10 16h4l.8 4H9.2Z"/></svg>',
    stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 21h18"/><path d="M7 17v-5"/><path d="M12 17V7"/><path d="M17 17v-8"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6h.09A1.7 1.7 0 0 0 10 3.05V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v13"/><path d="m7 8 5-5 5 5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r="0.6" fill="currentColor"/></svg>'
  };

  var BUILD = 'v65';   // يُحدَّث مع كل بناء، ويظهر في أسفل الرئيسية
  var rootEl = document.getElementById('root');
  var grid = null, menuPage = null, menuBtn = null, menuBody = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function click(id) {
    var b = document.getElementById(id);
    if (b) b.click();
  }

  function card(icon, name, desc, opt) {
    opt = opt || {};
    var n = opt.soon ? el('div', 'home-card soon') : el('button', 'home-card');
    if (!opt.soon) n.type = 'button';
    else n.setAttribute('aria-disabled', 'true');
    if (opt.now) n.classList.add('now');
    if (opt.soon) n.appendChild(el('span', 'hc-tag', T('soon')));
    var ico = el('span', 'hc-ico');
    ico.innerHTML = ICON[icon];
    n.appendChild(ico);
    n.appendChild(el('b', null, name));
    n.appendChild(el('span', null, desc));
    if (opt.onClick) n.addEventListener('click', opt.onClick);
    return n;
  }

  function buildGrid() {
    if (grid) return;
    var controls = document.querySelector('.controls');
    if (!controls) return;
    grid = el('div', 'home-grid');
    grid.id = 'home-grid';
    // «المسبحة» تفتح تفاصيل تسبيحك (سجلّي): الجلسات والإحصاءات
    grid.appendChild(card('misbaha', T('m1'), T('m1s'), {
      now: true,
      onClick: function () { click('btn-stats'); }
    }));
    grid.appendChild(card('quran', T('m2'), T('m2s'), { onClick: function () { click('btn-quran'); } }));
    grid.appendChild(card('awrad', T('m3'), T('m3s'), {
      onClick: function () {
        if (window.MisbahaAwrad && window.MisbahaAwrad.show) { window.MisbahaAwrad.show(); return; }
        // الوحدة قد تكون تأخّرت في التحميل: نحاول مرة أخرى قبل الاستسلام
        setTimeout(function () {
          if (window.MisbahaAwrad && window.MisbahaAwrad.show) window.MisbahaAwrad.show();
        }, 350);
      }
    }));
    grid.appendChild(card('users', T('m4'), T('m4s'), {
      onClick: function () {
        if (window.MisbahaGroups && window.MisbahaGroups.show) { window.MisbahaGroups.show(); return; }
        setTimeout(function () { if (window.MisbahaGroups && window.MisbahaGroups.show) window.MisbahaGroups.show(); }, 350);
      }
    }));
    controls.insertAdjacentElement('afterend', grid);
    var ver = el('div', 'home-build');
    ver.id = 'home-build';
    ver.textContent = T('build') + ' ' + BUILD;
    grid.insertAdjacentElement('afterend', ver);
  }

  function menuRow(icon, name, desc, fn) {
    var b = el('button', 'hm-row');
    b.type = 'button';
    var ico = el('span', 'hm-ico');
    ico.innerHTML = ICON[icon];
    b.appendChild(ico);
    var txt = el('span', 'hm-txt');
    txt.appendChild(el('b', null, name));
    txt.appendChild(el('small', null, desc));
    b.appendChild(txt);
    b.addEventListener('click', fn);
    return b;
  }

  function buildMenu() {
    if (menuPage) return;
    menuBtn = el('button', 'icon-btn');
    menuBtn.type = 'button';
    menuBtn.id = 'btn-menu';
    menuBtn.setAttribute('aria-label', T('menu'));
    menuBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    menuBtn.addEventListener('click', openMenu);
    var langBtn = document.getElementById('btn-lang');
    if (langBtn && langBtn.parentNode) langBtn.parentNode.insertBefore(menuBtn, langBtn);
    else {
      var hdr = document.querySelector('header');
      if (hdr) hdr.appendChild(menuBtn);
    }

    menuPage = el('section', 'home-menu');
    menuPage.id = 'home-menu';
    menuPage.setAttribute('role', 'dialog');
    menuPage.setAttribute('aria-modal', 'true');
    menuPage.setAttribute('aria-labelledby', 'hm-heading');
    menuPage.setAttribute('aria-hidden', 'true');
    var head = el('div', 'hm-head');
    var h = el('h2', null, T('title'));
    h.id = 'hm-heading';
    var close = el('button', 'icon-btn', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', T('close'));
    close.addEventListener('click', closeMenu);
    head.appendChild(h); head.appendChild(close);
    menuBody = el('div', 'hm-body');
    menuPage.appendChild(head); menuPage.appendChild(menuBody);
    rootEl.appendChild(menuPage);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rootEl.classList.contains('menu-open')) closeMenu();
    });
  }

  function fillMenu() {
    if (!menuBody) return;
    menuBody.textContent = '';
    menuBody.appendChild(menuRow('stats', T('log'), T('logS'), function () { closeMenu(); click('btn-stats'); }));
    menuBody.appendChild(menuRow('gear', T('set'), T('setS'), function () { closeMenu(); click('btn-settings'); }));
    menuBody.appendChild(menuRow('bell', T('rem'), T('remS'), function () {
      closeMenu();
      if (window.MisbahaLocalReminders && window.MisbahaLocalReminders.open) window.MisbahaLocalReminders.open();
      else click('btn-reminders');
    }));
    menuBody.appendChild(menuRow('bell', T('fri'), T('friS'), function () {
      closeMenu();
      if (window.MisbahaLocalReminders && window.MisbahaLocalReminders.openFriday) window.MisbahaLocalReminders.openFriday();
      else click('btn-friday-reminders');
    }));
    menuBody.appendChild(menuRow('info',
      document.documentElement.lang === 'en' ? 'How the site works' : 'كيف يعمل الموقع',
      document.documentElement.lang === 'en' ? 'A quick 4-step guide' : 'شرح سريع في 4 خطوات',
      function () { closeMenu(); if (window.MisbahaTour) window.MisbahaTour.start(true); }));
    menuBody.appendChild(menuRow('info',
      document.documentElement.lang === 'en' ? 'Questions about istighfar' : 'أسئلة عن الاستغفار',
      document.documentElement.lang === 'en' ? 'Answers with their sources' : 'أجوبة مختصرة بمصادرها',
      function () { closeMenu(); if (window.MisbahaQA) window.MisbahaQA.open(); }));
    menuBody.appendChild(menuRow('share', T('share'), T('shareS'), function () { closeMenu(); click('btn-share'); }));
    menuBody.appendChild(menuRow('info', T('about'), T('aboutS'), function () { closeMenu(); click('btn-info'); }));
  }

  function openMenu() {
    buildMenu();
    fillMenu();
    rootEl.classList.add('menu-open');
    menuPage.setAttribute('aria-hidden', 'false');
    var first = menuPage.querySelector('.hm-row');
    if (first) first.focus({ preventScroll: true });
  }
  function closeMenu() {
    if (!menuPage) return;
    rootEl.classList.remove('menu-open');
    menuPage.setAttribute('aria-hidden', 'true');
    if (menuBtn) menuBtn.focus({ preventScroll: true });
  }

  function onLang() {
    if (menuBtn) menuBtn.setAttribute('aria-label', T('menu'));
    if (grid) {
      var cards = grid.querySelectorAll('.home-card');
      var keys = [['m1', 'm1s'], ['m2', 'm2s'], ['m3', 'm3s'], ['m4', 'm4s']];
      for (var i = 0; i < cards.length && i < keys.length; i++) {
        var b = cards[i].querySelector('b'), s = cards[i].querySelector('span:not(.hc-ico):not(.hc-tag)');
        if (b) b.textContent = T(keys[i][0]);
        if (s) s.textContent = T(keys[i][1]);
        var tag = cards[i].querySelector('.hc-tag');
        if (tag) tag.textContent = T('soon');
      }
    }
    var vb = document.getElementById('home-build');
    if (vb) vb.textContent = T('build') + ' ' + BUILD;
    if (menuPage) {
      var h = menuPage.querySelector('#hm-heading');
      if (h) h.textContent = T('title');
      var cl = menuPage.querySelector('.hm-head .icon-btn');
      if (cl) cl.setAttribute('aria-label', T('close'));
      if (rootEl.classList.contains('menu-open')) fillMenu();
    }
  }

  function init() {
    buildGrid();
    buildMenu();
    document.addEventListener('misbaha:lang', onLang);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.MisbahaHome = { openMenu: openMenu, closeMenu: closeMenu, onLang: onLang };
})();
