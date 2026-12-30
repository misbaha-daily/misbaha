/* مِسْبَحَة — «مجموعات الاستغفار» (نسخة تجريبية محلية)
   الواجهة كاملة، والبيانات على هذا الجهاز فقط عبر محوّل واحد (adapter).
   عند تفعيل القاعدة السحابية يُستبدل المحوّل وحده، بلا تغيير في الواجهة. */
(function () {
  'use strict';

  var KEY = 'misbaha.groups.v1';
  var LANG_KEY = 'misbaha.lang.v1';

  function lang() { try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }

  var S = {
    ar: {
      title: 'مجموعات الاستغفار', close: 'إغلاق', entry: 'مجموعات الاستغفار',
      tabGroup: 'مجموعتي', tabReq: 'طلبات الانضمام',
      localNote: 'تعذّر الاتصال بقاعدة البيانات الآن: البيانات على هذا الجهاز فقط حتى يعود الاتصال.',
      createH: 'أنشئ مجموعتك', nameL: 'اسم المجموعة', namePh: 'مثال: أصحاب المسجد',
      descL: 'وصف مختصر (اختياري)', goalL: 'الهدف اليومي للمجموعة', create: 'إنشاء المجموعة',
      joinH: 'انضم إلى مجموعة', joinSub: 'افتح رابط الدعوة من صديقك، أو الصق الرمز هنا.',
      codeL: 'رمز الدعوة', codePh: 'مثال: ABCD12', go: 'متابعة',
      yourName: 'اسمك', yourNamePh: 'اكتب اسمك فقط', sendReq: 'طلب الانضمام',
      waiting: 'تم إرسال طلبك. سيظهر لك القسم بعد موافقة منشئ المجموعة.',
      invite: 'رابط الدعوة', copy: 'نسخ', copied: 'تم النسخ', of: 'من',
      members: 'الأعضاء', today: 'اليوم', total: 'مجموع المجموعة', goal: 'الهدف',
      requests: 'طلبات الانضمام', noReq: 'لا طلبات جديدة.', accept: 'قبول', reject: 'رفض',
      remove: 'إزالة', close2: 'إغلاق المجموعة', closedNote: 'هذه المجموعة مغلقة.',
      owner: 'المنشئ', you: 'أنت', pending: 'بانتظار الموافقة', none: 'لا مجموعات بعد.',
      countedNote: 'يُحتسب من عدادك عندما يكون الذكر استغفاراً. الإتمام اليدوي لا يُحتسب.',
      confirmRemove: 'إزالة هذا العضو؟', confirmClose: 'إغلاق المجموعة للجميع؟',
      codeErr: 'الرمز غير صحيح', nameErr: 'اكتب اسمك أولاً', created: 'تم إنشاء المجموعة',
      sabbih: 'سبّح الآن', sabbihNote: 'كل استغفار من العدّاد يصل إلى مجموعتك مباشرة.',
      istighfarBtn: 'استغفر الله', myToday: 'استغفارك اليوم', myDays: 'أيام مشاركتك',
      noDouble: 'الضغط هنا يُحسب للمجموعة فقط، ولا يُضاعف سجلّك الشخصي.',
      board: 'لوحة المشاركة اليوم', rankNote: 'الترتيب للمشاركة اليومية فقط، وليس تفضيلاً لأحد على أحد.',
      rankingHidden: 'الترتيب مخفي في هذه المجموعة.', showRanking: 'إظهار الترتيب', hideRanking: 'إخفاء الترتيب',
      daysShort: 'أيام', settingsH: 'إعدادات المجموعة', save: 'حفظ', saved: 'تم الحفظ',
      goalDone: 'تم الهدف ✓', noGoal: 'لا هدف يومي، وهو اختياري.',
      goalCongrats: 'وصلت المجموعة إلى هدف اليوم', cheerStart: 'ابدأ بأول استغفار، والباقي يأتي.',
      cheerStreak: 'مشاركتك متتابعة، بارك الله فيك.', cheerGo: 'استمر، خطوة كل يوم تكفي.',
      cheerGoal: 'هدف اليوم تحقق، تقبّل الله منكم جميعاً.',
      totalToday: 'استغفار المجموعة اليوم', activityH: 'نشاط المجموعة اليوم',
      sessionH: 'هذه الجلسة', resetSession: 'تصفير', confirmReset: 'تصفير عداد هذه الجلسة؟ مجموع المجموعة لا يتأثر.',
      tapHint: 'اضغط المسبحة لتسجيل استغفار', noCountYet: 'لم يبدأ بعد',
      addedToday: ' أضاف ', addedTodayTail: ' استغفارًا اليوم', startedToday: ' بدأ مشاركته اليوم',
      moreH: 'الأعضاء والنشاط والترتيب', localShort: 'متصل · البيانات مشتركة مع أعضاء المجموعة',
      exportData: 'تصدير بيانات المجموعة (JSON)', exportDone: 'تم تنزيل نسخة من بيانات المجموعة.', exportFail: 'تعذّر التصدير، تأكد من الاتصال.',
      noGroup: 'لست في مجموعة بعد.', left: 'بقي', membersMax: 'شارك رمز الدعوة مع من تحب',
      joinViaLink: 'دعوة للانضمام إلى', already: 'أنت عضو بالفعل.', refresh: 'تحديث',
      localJoin: 'هذا رابط دعوة. لا يمكن الوصول إلى قاعدة البيانات الآن، فطلب الانضمام سيُرسل بعد عودة الاتصال.',
      demoFlow: 'جرّب التدفق على هذا الجهاز', demoName: 'صديق (تجريبي)', demoAdded: 'وصل طلب تجريبي — اقبله من «طلبات الانضمام».'
    },
    en: {
      title: 'Istighfar groups', close: 'Close', entry: 'Istighfar groups',
      tabGroup: 'My group', tabReq: 'Join requests',
      localNote: 'The database is unreachable right now: data stays on this device until the connection is back.',
      createH: 'Create your group', nameL: 'Group name', namePh: 'e.g. Masjid friends',
      descL: 'Short description (optional)', goalL: 'Daily group goal', create: 'Create group',
      joinH: 'Join a group', joinSub: 'Open your friend’s invite link, or paste the code here.',
      codeL: 'Invite code', codePh: 'e.g. ABCD12', go: 'Continue',
      yourName: 'Your name', yourNamePh: 'Just your name', sendReq: 'Request to join',
      waiting: 'Request sent. The section opens once the group owner approves.',
      invite: 'Invite link', copy: 'Copy', copied: 'Copied', of: 'of',
      members: 'Members', today: 'Today', total: 'Group total', goal: 'Goal',
      requests: 'Join requests', noReq: 'No new requests.', accept: 'Accept', reject: 'Reject',
      remove: 'Remove', close2: 'Close group', closedNote: 'This group is closed.',
      owner: 'Owner', you: 'you', pending: 'Waiting for approval', none: 'No groups yet.',
      countedNote: 'Counted from your counter when the dhikr is istighfar. Manual completion never counts.',
      confirmRemove: 'Remove this member?', confirmClose: 'Close the group for everyone?',
      codeErr: 'That code is not valid', nameErr: 'Enter your name first', created: 'Group created',
      sabbih: 'Count now', sabbihNote: 'Every istighfar you count goes straight to your group.',
      istighfarBtn: 'Astaghfirullah', myToday: 'your istighfar today', myDays: 'Your days',
      noDouble: 'Taps here count for the group only and never double your personal log.',
      board: 'Today’s board', rankNote: 'This is today’s participation only, never a judgement of anyone.',
      rankingHidden: 'Ranking is hidden in this group.', showRanking: 'Show ranking', hideRanking: 'Hide ranking',
      daysShort: 'days', settingsH: 'Group settings', save: 'Save', saved: 'Saved',
      goalDone: 'Goal reached ✓', noGoal: 'No daily goal — it is optional.',
      goalCongrats: 'The group reached today’s goal', cheerStart: 'Start with one istighfar; the rest follows.',
      cheerStreak: 'You are showing up consistently.', cheerGo: 'Keep going, one small step a day is enough.',
      cheerGoal: 'Today’s goal is complete, may Allah accept it from all of you.',
      totalToday: 'Group istighfar today', activityH: 'Today’s group activity',
      sessionH: 'This session', resetSession: 'Reset', confirmReset: 'Reset this session’s counter? The group total is not affected.',
      tapHint: 'Tap the misbaha to add one istighfar', noCountYet: 'not started yet',
      addedToday: ' added ', addedTodayTail: ' istighfar today', startedToday: ' started today',
      moreH: 'Members, activity and ranking', localShort: 'Live · shared with your group',
      exportData: 'Export group data (JSON)', exportDone: 'A copy of the group data was downloaded.', exportFail: 'Export failed — check the connection.',
      noGroup: 'You are not in a group yet.', left: 'left', membersMax: 'Share the invite code with whoever you like',
      joinViaLink: 'Invitation to join', already: 'You are already a member.', refresh: 'Refresh',
      localJoin: 'This is an invite link. The database is unreachable right now, so the join request is sent once the connection is back.',
      demoFlow: 'Try the flow on this device', demoName: 'Friend (demo)', demoAdded: 'A demo request arrived — accept it from Join requests.'
    }
  };
  function T(k) { var l = lang(); return (S[l] && S[l][k]) || S.ar[k] || k; }

  // ---- التخزين (محلي الآن) ----
  function read() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    if (!d.me) d.me = { deviceId: 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36), name: '' };
    if (!Array.isArray(d.groups)) d.groups = [];
    if (!Array.isArray(d.members)) d.members = [];
    if (!d.counts || typeof d.counts !== 'object') d.counts = {};
    return d;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function today() { var x = new Date(); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }
  function code() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  function keyOf(g, m, d) { return g + '|' + m + '|' + (d || today()); }

  // ---- المحوّل: هذه الدوال هي العقد. تُستبدل بـ Supabase لاحقاً بلا لمس الواجهة ----
  var local = {
    me: function () { var d = read(); return { deviceId: d.me.deviceId, name: d.me.name }; },
    setName: function (n) { var d = read(); d.me.name = String(n || '').slice(0, 40); save(d); return d.me.name; },
    myGroups: function () {
      var d = read();
      return d.groups.filter(function (g) {
        return d.members.some(function (m) { return m.groupId === g.id && m.deviceId === d.me.deviceId && (m.status === 'active' || m.status === 'owner'); });
      });
    },
    group: function (id) { var d = read(); return d.groups.filter(function (g) { return g.id === id; })[0] || null; },
    byInvite: function (c) { var d = read(); c = String(c || '').trim().toUpperCase(); return d.groups.filter(function (g) { return g.invite === c; })[0] || null; },
    create: function (o) {
      var d = read();
      var g = { id: 'g' + Date.now().toString(36), name: String(o.name || '').slice(0, 40), desc: String(o.desc || '').slice(0, 120), goal: Math.max(0, parseInt(o.goal, 10) || 0), ownerId: d.me.deviceId, invite: code(), closed: false, showRanking: true, createdAt: Date.now() };
      d.groups.push(g);
      d.members.push({ id: 'm' + Date.now().toString(36), groupId: g.id, deviceId: d.me.deviceId, name: d.me.name || T('you'), status: 'owner', at: Date.now() });
      save(d); return g;
    },
    members: function (gid) { var d = read(); return d.members.filter(function (m) { return m.groupId === gid && (m.status === 'active' || m.status === 'owner'); }); },
    requests: function (gid) { var d = read(); return d.members.filter(function (m) { return m.groupId === gid && m.status === 'pending'; }); },
    joinRequest: function (gid, name) {
      var d = read();
      if (d.members.some(function (m) { return m.groupId === gid && m.deviceId === d.me.deviceId; })) return 'exists';
      d.members.push({ id: 'm' + Date.now().toString(36), groupId: gid, deviceId: d.me.deviceId, name: String(name || '').slice(0, 40), status: 'pending', at: Date.now() });
      save(d); return 'pending';
    },
    setStatus: function (gid, mid, st) { var d = read(); d.members.forEach(function (m) { if (m.id === mid && m.groupId === gid) m.status = st; }); save(d); },
    removeMember: function (gid, mid) { var d = read(); d.members = d.members.filter(function (m) { return !(m.id === mid && m.groupId === gid); }); save(d); },
    closeGroup: function (gid) { var d = read(); d.groups.forEach(function (g) { if (g.id === gid) g.closed = true; }); save(d); },
    setGoal: function (gid, goal) { var d = read(); d.groups.forEach(function (g) { if (g.id === gid) g.goal = Math.max(0, parseInt(goal, 10) || 0); }); save(d); },
    setRanking: function (gid, on) { var d = read(); d.groups.forEach(function (g) { if (g.id === gid) g.showRanking = !!on; }); save(d); },
    // ضغطة داخل المجموعة: تُسجَّل للمجموعة فقط، ولا تلمس سجل المسبحة الشخصي
    addSelf: function (gid, n) {
      var d = read(), day = today(), changed = false;
      d.members.forEach(function (m) {
        if (m.groupId === gid && m.deviceId === d.me.deviceId && (m.status === 'active' || m.status === 'owner')) {
          var k = keyOf(gid, m.id, day);
          d.counts[k] = Math.max(0, (d.counts[k] || 0) + (n || 1));
          changed = true;
        }
      });
      if (changed) save(d);
      return changed;
    },
    days: function (gid) {
      var d = read(), out = {};
      Object.keys(d.counts).forEach(function (k) {
        var p = k.split('|');
        if (p[0] !== gid || !d.counts[k]) return;
        out[p[1]] = out[p[1]] || {};
        out[p[1]][p[2]] = true;
      });
      return out;
    },
    counts: function (gid, day) {
      var d = read(), out = {};
      Object.keys(d.counts).forEach(function (k) {
        var p = k.split('|');
        if (p[0] === gid && p[2] === (day || today())) out[p[1]] = d.counts[k];
      });
      return out;
    },
    addCount: function (n) {
      if (!n) return;
      var d = read(), day = today(), changed = false;
      d.groups.forEach(function (g) {
        if (g.closed) return;
        d.members.forEach(function (m) {
          if (m.groupId === g.id && m.deviceId === d.me.deviceId && (m.status === 'active' || m.status === 'owner')) {
            var k = keyOf(g.id, m.id, day);
            d.counts[k] = Math.max(0, (d.counts[k] || 0) + n);
            changed = true;
          }
        });
      });
      if (changed) save(d);
    }
  };

  window.MisbahaGroupsAPI = local;   // العقد الوحيد الذي تستخدمه الواجهة

  // ---- الواجهة ----
  var rootEl = document.getElementById('root');
  var page = null, bodyEl = null, tabA = null, tabB = null, tab = 'group', notice = '';

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(label, cls, fn) { var b = el('button', 'aw-btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function build() {
    if (page) return;
    page = el('section', 'awrad-page groups-page');
    page.id = 'groups-page';
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-labelledby', 'groups-heading');
    page.setAttribute('aria-hidden', 'true');

    var head = el('div', 'stats-head');
    var h = el('h2', null, T('title'));
    h.id = 'groups-heading';
    var close = el('button', 'icon-btn', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', T('close'));
    close.addEventListener('click', hide);
    head.appendChild(h); head.appendChild(close);

    var tabs = el('div', 'aw-tabs');
    tabs.setAttribute('role', 'tablist');
    tabA = el('button', 'aw-tab', T('tabGroup'));
    tabB = el('button', 'aw-tab', T('tabReq'));
    [tabA, tabB].forEach(function (b, i) {
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { tab = i === 0 ? 'group' : 'req'; render(); });
      tabs.appendChild(b);
    });

    bodyEl = el('div', 'aw-body');
    bodyEl.id = 'groups-body';
    page.appendChild(head); page.appendChild(tabs); page.appendChild(bodyEl);
    rootEl.appendChild(page);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && rootEl.classList.contains('groups-open')) hide();
    });
  }

  function show() {
    build();
    rootEl.classList.add('groups-open');
    page.setAttribute('aria-hidden', 'false');
    tab = 'group';
    render();
    syncStart();
    pullMyGroups();
  }
  function hide() {
    if (!page) return;
    rootEl.classList.remove('groups-open');
    page.setAttribute('aria-hidden', 'true');
  }

  function myGroup() { var g = window.MisbahaGroupsAPI.myGroups(); return g.length ? g[0] : null; }
  function isOwner(g) { return g && g.ownerId === window.MisbahaGroupsAPI.me().deviceId; }

  var syncTimer = null;
  function memberSig() {
    var g = myGroup();
    if (!g) return '';
    var api = window.MisbahaGroupsAPI;
    return api.members(g.id).map(function (m) { return m.id + ':' + m.status + ':' + m.name; }).join(',') + '|' + api.requests(g.id).length;
  }
  function refreshFromRemote() {
    var R = window.MisbahaRemote;
    if (!R || !R.available()) return;
    var g = myGroup();
    if (!g || !g.sid) return;
    var before = memberSig();
    R.flush().then(function () { return R.snapshot(g.sid); }).then(function () {
      if (!page || !rootEl.classList.contains('groups-open')) return;
      if (memberSig() !== before) render(); else paintNumbers();
    }).catch(function () {});
  }
  function pullMyGroups() {
    var R = window.MisbahaRemote;
    if (!R || !R.available() || myGroup()) return;
    R.myGroups().then(function (rows) {
      if (!rows || !rows.length) return;
      return R.snapshot(rows[0].id).then(function () {
        if (page && rootEl.classList.contains('groups-open')) render();
      });
    }).catch(function () {});
  }

  function syncStart() {
    if (syncTimer) return;
    syncTimer = setInterval(function () {
      try { if (rootEl.classList.contains('groups-open') && tab === 'group') refreshFromRemote(); } catch (e) {}
    }, 6000);
  }

  function render() {
    if (!page) return;
    tabA.textContent = T('tabGroup');
    tabB.textContent = T('tabReq');
    tabA.setAttribute('aria-selected', tab === 'group' ? 'true' : 'false');
    tabB.setAttribute('aria-selected', tab === 'req' ? 'true' : 'false');
    var g = myGroup();
    tabB.style.display = (g && isOwner(g)) ? '' : 'none';
    if (!g && tab === 'req') tab = 'group';
    bodyEl.textContent = '';
    bodyEl.scrollTop = 0;
    var R0 = window.MisbahaRemote; var remoteOk = !!(R0 && R0.available && R0.available());
    if (!remoteOk && (tab === 'req' || !myGroup())) bodyEl.appendChild(el('div', 'aw-sub gr-local', T('localNote')));
    if (notice) { bodyEl.appendChild(el('div', 'aw-msg', notice)); notice = ''; }
    if (tab === 'req' && g) renderRequests(g);
    else if (g) renderGroup(g);
    else renderStart();
  }

  function renderStart() {
    var invite = new URLSearchParams(location.search).get('join');
    if (invite) return renderJoin(invite);

    bodyEl.appendChild(el('h3', 'aw-h', T('createH')));
    var f = el('div', 'aw-form');
    var n = el('input', 'aw-input'); n.type = 'text'; n.id = 'gr-name'; n.maxLength = 40; n.placeholder = T('namePh');
    var d = el('input', 'aw-input'); d.type = 'text'; d.id = 'gr-desc'; d.maxLength = 120; d.placeholder = T('descL');
    var go = el('input', 'aw-input'); go.type = 'number'; go.id = 'gr-goal'; go.min = '0'; go.max = '1000000'; go.value = '1000'; go.inputMode = 'numeric';
    var on = el('input', 'aw-input'); on.type = 'text'; on.id = 'gr-owner-name'; on.maxLength = 40; on.placeholder = T('yourNamePh'); on.value = window.MisbahaGroupsAPI.me().name || '';
    [['nameL', n], ['yourName', on], ['descL', d], ['goalL', go]].forEach(function (p) {
      var w = el('div', 'aw-field');
      w.appendChild(el('label', 'aw-label', T(p[0])));
      w.appendChild(p[1]);
      f.appendChild(w);
    });
    var createBtn = btn(T('create'), 'primary', function () {
      var name = (n.value || '').trim();
      if (!name) { n.focus(); return; }
      var api = window.MisbahaGroupsAPI;
      var onEl = document.getElementById('gr-owner-name');
      var onVal = onEl ? (onEl.value || '').trim() : '';
      if (onVal) api.setName(onVal);
      if (!api.me().name) api.setName(T('you'));
      var R = window.MisbahaRemote;
      if (R && R.available()) {
        createBtn.disabled = true;
        R.createGroup(name, d.value, go.value, api.me().name || T('you')).then(function () {
          notice = T('created'); render();
        }).catch(function () {
          api.create({ name: name, desc: d.value, goal: go.value });
          notice = T('created'); render();
        });
      } else {
        api.create({ name: name, desc: d.value, goal: go.value });
        notice = T('created'); render();
      }
    });
    f.appendChild(createBtn);
    f.appendChild(el('div', 'aw-sub', T('membersMax')));
    bodyEl.appendChild(f);

    bodyEl.appendChild(el('h3', 'aw-h', T('joinH')));
    bodyEl.appendChild(el('div', 'aw-sub', T('joinSub')));
    var jf = el('div', 'aw-form');
    var c = el('input', 'aw-input'); c.type = 'text'; c.id = 'gr-code'; c.placeholder = T('codePh'); c.maxLength = 8;
    var cw = el('div', 'aw-field');
    cw.appendChild(el('label', 'aw-label', T('codeL')));
    cw.appendChild(c);
    jf.appendChild(cw);
    jf.appendChild(btn(T('go'), 'primary', function () {
      var code = (c.value || '').trim().toUpperCase();
      var api = window.MisbahaGroupsAPI;
      var Rr = window.MisbahaRemote;
      var remoteOk = !!(Rr && Rr.available && Rr.available());
      if (!api.byInvite(code) && !remoteOk) { notice = T('codeErr'); render(); return; }
      if (!code) { notice = T('codeErr'); render(); return; }
      history.replaceState(null, '', location.pathname + '?join=' + encodeURIComponent(code));
      render();
    }));
    bodyEl.appendChild(jf);
  }

  function renderJoin(code) {
    var api = window.MisbahaGroupsAPI;
    var g = api.byInvite(code);
    if (!g) {
      var R = window.MisbahaRemote;
      bodyEl.appendChild(el('h3', 'aw-h', T('joinH')));
      bodyEl.appendChild(el('div', 'aw-sub', T('joinViaLink') + ' ' + code));
      var jf = el('div', 'aw-form');
      var jn = el('input', 'aw-input');
      jn.type = 'text'; jn.id = 'gr-join-name'; jn.maxLength = 40; jn.placeholder = T('yourNamePh');
      jn.value = api.me().name || '';
      var jw = el('div', 'aw-field');
      jw.appendChild(el('label', 'aw-label', T('yourName')));
      jw.appendChild(jn);
      jf.appendChild(jw);
      jf.appendChild(btn(T('sendReq'), 'primary', function () {
        var nm = (jn.value || '').trim();
        if (!nm) { notice = T('nameErr'); render(); return; }
        api.setName(nm);
        if (!R || !R.available()) { notice = T('localJoin'); render(); return; }
        R.join(code, nm).then(function (res) {
          notice = res === 'pending' ? T('waiting') : (res === 'exists' ? T('already') : (res === 'full' ? T('full') : (res === 'closed' ? T('closedNote') : T('codeErr'))));
          history.replaceState(null, '', location.pathname);
          render();
        }).catch(function () { notice = T('localJoin'); render(); });
      }));
      bodyEl.appendChild(jf);
      return;
    }
    var api0 = window.MisbahaGroupsAPI;
    var already = api0.members(g.id).some(function (m) { return m.deviceId === api0.me().deviceId; });
    if (already) {
      bodyEl.appendChild(el('h3', 'aw-h', T('joinViaLink') + ' ' + g.name));
      bodyEl.appendChild(el('div', 'aw-sub', T('already')));
      bodyEl.appendChild(el('div', 'aw-sub', T('localJoin')));
      if (!(window.MisbahaRemote && window.MisbahaRemote.available && window.MisbahaRemote.available())) bodyEl.appendChild(btn(T('demoFlow'), '', function () {
        var d = read();
        d.members.push({ id: 'm' + Date.now().toString(36), groupId: g.id, deviceId: 'demo' + Date.now().toString(36), name: T('demoName'), status: 'pending', at: Date.now() });
        save(d);
        tab = 'req'; notice = T('demoAdded'); history.replaceState(null, '', location.pathname); render();
      }));
      return;
    }
    bodyEl.appendChild(el('h3', 'aw-h', T('joinViaLink') + ' ' + g.name));
    if (g.desc) bodyEl.appendChild(el('div', 'aw-sub', g.desc));
    var f = el('div', 'aw-form');
    var nm = el('input', 'aw-input'); nm.type = 'text'; nm.id = 'gr-join-name'; nm.maxLength = 40; nm.placeholder = T('yourNamePh'); nm.value = api.me().name || '';
    var w = el('div', 'aw-field');
    w.appendChild(el('label', 'aw-label', T('yourName')));
    w.appendChild(nm);
    f.appendChild(w);
    f.appendChild(btn(T('sendReq'), 'primary', function () {
      var name = (nm.value || '').trim();
      if (!name) { notice = T('nameErr'); render(); return; }
      api.setName(name);
      var r = api.joinRequest(g.id, name);
      notice = r === 'exists' ? T('already') : T('waiting');
      history.replaceState(null, '', location.pathname);
      render();
    }));
    bodyEl.appendChild(f);
  }

  function istighfarIndex() {
    try {
      var list = window.MisbahaWird.dhikr();
      for (var i = 0; i < list.length; i++) {
        var bare = String(list[i].ar).replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '');
        if (/أستغفر/.test(bare)) return i;
      }
    } catch (e) {}
    return -1;
  }

  function sabbihNow() {
    var b = window.MisbahaWird;
    if (!b || !b.state) return;
    var st = b.state();
    var idx = istighfarIndex();
    if (idx >= 0 && st && st.dhikr !== idx) b.set(idx, st.target || 100);
    hide();
    var app = document.querySelector('.app');
    if (app) app.scrollTop = 0;
    var c = document.getElementById('counter');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }

  var session = { gid: null, n: 0 };

  function firstLetter(name) {
    var s = String(name || '').replace(/^\s+/, '');
    return s ? s.charAt(0) : '؟';
  }
  function avatar(name, cls) { return el('span', 'gr-av ' + (cls || ''), firstLetter(name)); }

  function activityLines(mem, counts, daysMap, me) {
    var out = [];
    mem.forEach(function (m) {
      var c = counts[m.id] || 0;
      var d = daysMap[m.id] ? Object.keys(daysMap[m.id]).length : 0;
      var isMe = m.deviceId === me.deviceId;
      if (c > 0) out.push({ n: m.name, me: isMe, c: c, k: 0, text: m.name + T('addedToday') + c + T('addedTodayTail') });
      else if (d === 0) out.push({ n: m.name, me: isMe, c: 0, k: 1, text: m.name + T('startedToday') });
    });
    out.sort(function (a, b) { return (a.k - b.k) || (b.c - a.c); });
    return out.slice(0, 5);
  }

  function paintNumbers() {
    var api = window.MisbahaGroupsAPI;
    var me = api.me();
    var g = myGroup();
    if (!g) return;
    var counts = api.counts(g.id);
    var mem = api.members(g.id);
    var total = 0, myCount = 0, myDays = 0;
    var daysMap = api.days(g.id);
    mem.forEach(function (m) {
      var c = counts[m.id] || 0;
      total += c;
      if (m.deviceId === me.deviceId) { myCount = c; myDays = daysMap[m.id] ? Object.keys(daysMap[m.id]).length : 0; }
    });
    var rn = document.getElementById('gr-ring-num'); if (rn) rn.textContent = String(myCount);
    var hn = document.getElementById('gr-heronum'); if (hn) hn.textContent = String(total);
    var dn = document.getElementById('gr-days'); if (dn) dn.textContent = String(myDays);
    var sn = document.getElementById('gr-sess-n'); if (sn) sn.textContent = String(session.n);
    // beads
    var beads = document.querySelectorAll('.gr-bead');
    for (var i = 0; i < beads.length; i++) beads[i].classList.remove('on');
    if (beads.length && myCount > 0) beads[myCount % beads.length].classList.add('on');
    // goal
    if (g.goal > 0) {
      var pct = Math.min(100, Math.round(total / g.goal * 100));
      var fill = document.getElementById('gr-goal-fill'); if (fill) fill.style.width = pct + '%';
      var left = document.getElementById('gr-goal-left');
      if (left) left.textContent = (total >= g.goal) ? T('goalDone') : (T('left') + ' ' + Math.max(0, g.goal - total) + ' ' + T('of') + ' ' + g.goal);
      var pc = document.getElementById('gr-goal-pc'); if (pc) pc.textContent = pct + '%';
      var bar = document.getElementById('gr-goal-bar');
      if (bar) bar.setAttribute('aria-valuenow', String(Math.min(total, g.goal)));
      var badge = document.getElementById('gr-goal-hit');
      if (total >= g.goal && !badge) {
        var b = el('div', 'gr-badge gr-goal-hit', '✦ ' + T('goalCongrats'));
        b.id = 'gr-goal-hit';
        var hero = document.querySelector('.gr-hero');
        if (hero && hero.parentNode) hero.parentNode.insertBefore(b, hero.nextSibling);
      }
    }
    // member chips
    mem.forEach(function (m) {
      var chip = document.querySelector('.gr-chip[data-mid="' + m.id + '"] .gr-chip-n');
      if (chip) chip.textContent = String(counts[m.id] || 0);
    });
    // ranking counts
    mem.forEach(function (m) {
      var rn2 = document.querySelector('.gr-rank[data-mid="' + m.id + '"] .gr-count');
      if (rn2) rn2.textContent = String(counts[m.id] || 0);
    });
    // activity feed
    var feed = document.getElementById('gr-feed');
    if (feed) {
      feed.textContent = '';
      var lines = activityLines(mem, counts, daysMap, me);
      if (!lines.length) feed.appendChild(el('div', 'aw-sub', T('cheerStart')));
      lines.forEach(function (l) {
        var row = el('div', 'gr-frow' + (l.me ? ' me' : ''));
        row.appendChild(avatar(l.n, l.me ? 'me' : ''));
        row.appendChild(el('div', 'gr-ftext', l.text));
        feed.appendChild(row);
      });
    }
    var cheer = document.getElementById('gr-cheer');
    if (cheer) cheer.textContent = cheerLine(total, g.goal > 0 && total >= g.goal, myCount, myDays);
  }

  function renderGroup(g) {
    var api = window.MisbahaGroupsAPI;
    var me = api.me();
    var counts = api.counts(g.id);
    var daysMap = api.days(g.id);
    var mem = api.members(g.id);
    var total = 0;
    mem.forEach(function (m) { total += counts[m.id] || 0; });
    var mine = null;
    mem.forEach(function (m) { if (m.deviceId === me.deviceId) mine = m; });
    var myCount = mine ? (counts[mine.id] || 0) : 0;
    var myDays = mine && daysMap[mine.id] ? Object.keys(daysMap[mine.id]).length : 0;
    var goalHit = g.goal > 0 && total >= g.goal;
    if (session.gid !== g.id) { session = { gid: g.id, n: 0 }; }

    // ===== الشاشة الواحدة =====
    var head = el('div', 'gr-head gr-head-tight');
    var titleRow = el('div', 'gr-titlerow');
    titleRow.appendChild(el('h3', 'gr-title', g.name));
    titleRow.appendChild(el('span', 'gr-pill', mem.length + ' ' + T('members')));
    head.appendChild(titleRow);

    // شرائح الأعضاء: الاسم والعدد في سطر واحد قابل للتمرير الأفقي
    var chips = el('div', 'gr-chips');
    mem.forEach(function (m) {
      var c = counts[m.id] || 0;
      var isMe = m.deviceId === me.deviceId;
      var chip = el('div', 'gr-chip' + (isMe ? ' me' : ''));
      chip.setAttribute('data-mid', m.id);
      chip.appendChild(avatar(m.name, isMe ? 'me' : ''));
      var cw = el('div', 'gr-chip-mid');
      cw.appendChild(el('span', 'gr-chip-name', m.name));
      var cn = el('span', 'gr-chip-n', String(c));
      cn.setAttribute('dir', 'ltr');
      cw.appendChild(cn);
      chip.appendChild(cw);
      chips.appendChild(chip);
    });
    head.appendChild(chips);
    bodyEl.appendChild(head);

    // الإجمالي والهدف — سطر مضغوط
    var hero = el('div', 'gr-hero gr-hero-tight');
    var hrow = el('div', 'gr-hero-row');
    var hnum = el('div', 'gr-heronum', String(total));
    hnum.id = 'gr-heronum';
    hnum.setAttribute('dir', 'ltr');
    hrow.appendChild(hnum);
    var hlab = el('div', 'gr-hero-lab');
    hlab.appendChild(el('div', 'gr-herolab', T('totalToday')));
    if (g.goal > 0) {
      var gm = el('div', 'aw-meta gr-goal-meta');
      var left = el('span', 'aw-left', goalHit ? T('goalDone') : (T('left') + ' ' + Math.max(0, g.goal - total) + ' ' + T('of') + ' ' + g.goal));
      left.id = 'gr-goal-left';
      gm.appendChild(left);
      var pc = el('span', null, Math.min(100, Math.round(total / g.goal * 100)) + '%');
      pc.id = 'gr-goal-pc';
      pc.setAttribute('dir', 'ltr');
      gm.appendChild(pc);
      hlab.appendChild(gm);
    } else {
      hlab.appendChild(el('div', 'aw-sub', T('noGoal')));
    }
    hrow.appendChild(hlab);
    hero.appendChild(hrow);
    if (g.goal > 0) {
      var bar = el('div', 'aw-bar gr-goal-bar');
      bar.id = 'gr-goal-bar';
      var fill = el('i');
      fill.id = 'gr-goal-fill';
      fill.style.width = Math.min(100, Math.round(total / g.goal * 100)) + '%';
      bar.appendChild(fill);
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(g.goal));
      bar.setAttribute('aria-valuenow', String(Math.min(total, g.goal)));
      hero.appendChild(bar);
    }
    bodyEl.appendChild(hero);
    if (goalHit) {
      var badge0 = el('div', 'gr-badge gr-goal-hit', '✦ ' + T('goalCongrats'));
      badge0.id = 'gr-goal-hit';
      bodyEl.appendChild(badge0);
    }

    // المسبحة
    var sab = el('div', 'gr-sab gr-sab-tight');
    var ring = el('button', 'gr-ring');
    ring.type = 'button';
    ring.id = 'gr-tap';
    ring.setAttribute('aria-label', T('tapHint'));
    var NS = 'http://www.w3.org/2000/svg';
    var N = 33, R = 112, C = 130;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 260 260');
    svg.setAttribute('class', 'gr-ring-svg');
    svg.setAttribute('aria-hidden', 'true');
    var active = myCount % N;
    for (var i = 0; i < N; i++) {
      var ang = (i / N) * Math.PI * 2 - Math.PI / 2;
      var c2 = document.createElementNS(NS, 'circle');
      c2.setAttribute('cx', (C + R * Math.cos(ang)).toFixed(1));
      c2.setAttribute('cy', (C + R * Math.sin(ang)).toFixed(1));
      c2.setAttribute('r', i === 0 ? '9.5' : '6');
      c2.setAttribute('class', 'gr-bead' + (i === 0 ? ' imam' : '') + (myCount > 0 && i === active ? ' on' : ''));
      svg.appendChild(c2);
    }
    ring.appendChild(svg);
    var mid2 = el('div', 'gr-ring-mid');
    var rnum = el('b', 'gr-ring-num', String(myCount));
    rnum.id = 'gr-ring-num';
    rnum.setAttribute('dir', 'ltr');
    mid2.appendChild(rnum);
    mid2.appendChild(el('span', 'gr-ring-lab', T('myToday')));
    ring.appendChild(mid2);
    ring.appendChild(el('span', 'gr-ripple'));
    ring.addEventListener('click', function (e) {
      if (e) e.preventDefault();
      window.MisbahaGroupsAPI.addSelf(g.id, 1);
      var Rt = window.MisbahaRemote;
      if (Rt && g.sid) Rt.addCount(g.sid, 1).catch(function () {});
      session.n += 1;
      paintNumbers();
      ring.classList.add('tapped');
      setTimeout(function () { ring.classList.remove('tapped'); }, 340);
    });
    if (g.closed) { ring.disabled = true; ring.classList.add('gr-ring-closed'); }
    sab.appendChild(ring);
    bodyEl.appendChild(sab);

    // سطر مضغوط: أيامي + الجلسة + تصفير
    var strip = el('div', 'gr-strip');
    var dline = el('span', 'gr-strip-days');
    dline.appendChild(el('span', null, T('myDays') + ' '));
    var dv = el('b', null, String(myDays));
    dv.id = 'gr-days';
    dv.setAttribute('dir', 'ltr');
    dline.appendChild(dv);
    strip.appendChild(dline);
    var sess = el('span', 'gr-sess');
    sess.appendChild(el('span', 'gr-sess-lab', T('sessionH')));
    var sn = el('b', null, String(session.n));
    sn.id = 'gr-sess-n';
    sn.setAttribute('dir', 'ltr');
    sess.appendChild(sn);
    sess.appendChild(btn(T('resetSession'), 'gr-reset', function () {
      if (!window.confirm(T('confirmReset'))) return;
      session.n = 0;
      var s2 = document.getElementById('gr-sess-n'); if (s2) s2.textContent = '0';
    }));
    strip.appendChild(sess);
    bodyEl.appendChild(strip);

    bodyEl.appendChild(el('div', 'gr-foot' + (g.closed ? ' gr-foot-closed' : ''), g.closed ? T('closedNote') : T('localShort')));

    // ===== المزيد (مطوي): الأعضاء والنشاط والترتيب والدعوة والإعدادات =====
    var more = el('details', 'gr-more');
    var sum = el('summary', 'gr-more-sum', T('moreH'));
    more.appendChild(sum);

    var inner = el('div', 'gr-more-body');
    // قائمة الأعضاء الكاملة
    var list = el('div', 'gr-memlist');
    mem.forEach(function (m) {
      var c = counts[m.id] || 0;
      var dcount = daysMap[m.id] ? Object.keys(daysMap[m.id]).length : 0;
      var isMe = m.deviceId === me.deviceId;
      var row = el('div', 'gr-mrow' + (isMe ? ' me' : ''));
      row.appendChild(avatar(m.name, isMe ? 'me' : ''));
      var mid = el('div', 'gr-mmid');
      mid.appendChild(el('div', 'gr-mname', m.name + (isMe ? ' · ' + T('you') : '') + (m.status === 'owner' ? ' · ' + T('owner') : '')));
      mid.appendChild(el('div', 'gr-msub', (c > 0 ? c + ' ' + T('today') : T('noCountYet')) + ' · ' + dcount + ' ' + T('daysShort')));
      row.appendChild(mid);
      var num = el('b', 'gr-mnum', String(c));
      num.setAttribute('dir', 'ltr');
      row.appendChild(num);
      list.appendChild(row);
    });
    inner.appendChild(list);

    // النشاط
    inner.appendChild(el('h3', 'aw-h', T('activityH')));
    var feed = el('div', 'gr-feed');
    feed.id = 'gr-feed';
    var lines = activityLines(mem, counts, daysMap, me);
    if (!lines.length) feed.appendChild(el('div', 'aw-sub', T('cheerStart')));
    lines.forEach(function (l) {
      var row = el('div', 'gr-frow' + (l.me ? ' me' : ''));
      row.appendChild(avatar(l.n, l.me ? 'me' : ''));
      row.appendChild(el('div', 'gr-ftext', l.text));
      feed.appendChild(row);
    });
    inner.appendChild(feed);
    var cheer = el('div', 'gr-cheer', cheerLine(total, goalHit, myCount, myDays));
    cheer.id = 'gr-cheer';
    inner.appendChild(cheer);

    // الترتيب
    var ranked = mem.slice().sort(function (a, b) { return (counts[b.id] || 0) - (counts[a.id] || 0); });
    inner.appendChild(el('h3', 'aw-h', T('board')));
    if (g.showRanking === false) {
      inner.appendChild(el('div', 'aw-sub', T('rankingHidden')));
    } else {
      ranked.forEach(function (m, i) {
        var r = el('div', 'aw-row gr-rank' + (m.deviceId === me.deviceId ? ' me' : ''));
        r.setAttribute('data-mid', m.id);
        r.appendChild(el('span', 'gr-pos', String(i + 1)));
        var main = el('div', 'aw-row-main');
        main.appendChild(el('div', 'aw-row-title', m.name + (m.deviceId === me.deviceId ? ' · ' + T('you') : '')));
        var dcount2 = daysMap[m.id] ? Object.keys(daysMap[m.id]).length : 0;
        main.appendChild(el('div', 'aw-row-meta', T('daysShort') + ' ' + dcount2));
        r.appendChild(main);
        var n2 = el('b', 'gr-count', String(counts[m.id] || 0));
        n2.setAttribute('dir', 'ltr');
        r.appendChild(n2);
        if (isOwner(g) && m.status !== 'owner') {
          r.appendChild(btn('✕', 'danger', function () {
            if (!window.confirm(T('confirmRemove'))) return;
            api.removeMember(g.id, m.id); render();
            var Rm = window.MisbahaRemote;
            if (Rm && g.sid) Rm.remove(m.id).then(refreshFromRemote).catch(function () {});
          }));
        }
        inner.appendChild(r);
      });
      inner.appendChild(el('div', 'aw-note', T('rankNote')));
    }

    // رابط الدعوة
    inner.appendChild(el('h3', 'aw-h', T('invite')));
    var link = location.origin + location.pathname + '?join=' + g.invite;
    var row2 = el('div', 'aw-row');
    var inp = el('input', 'aw-input gr-link');
    inp.type = 'text'; inp.value = link; inp.readOnly = true;
    inp.setAttribute('dir', 'ltr');
    row2.appendChild(inp);
    row2.appendChild(btn(T('copy'), '', function () {
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(link);
        else { inp.select(); document.execCommand('copy'); }
      } catch (e) {}
      notice = T('copied'); render();
    }));
    inner.appendChild(row2);

    // الإعدادات
    if (isOwner(g)) {
      inner.appendChild(el('h3', 'aw-h', T('settingsH')));
      var sf = el('div', 'aw-form');
      var gw = el('div', 'aw-field');
      gw.appendChild(el('label', 'aw-label', T('goalL')));
      var gi = el('input', 'aw-input');
      gi.type = 'number'; gi.min = '0'; gi.max = '1000000'; gi.id = 'gr-goal-set';
      gi.value = String(g.goal || 0);
      gi.inputMode = 'numeric';
      gw.appendChild(gi);
      sf.appendChild(gw);
      var gb = btn(T('save'), '', function () {
        api.setGoal(g.id, gi.value); notice = T('saved'); render();
        var Rg = window.MisbahaRemote;
        if (Rg && g.sid) Rg.setGoal(g.sid, gi.value).then(refreshFromRemote).catch(function () {});
      });
      sf.appendChild(gb);
      var rw = el('div', 'aw-field');
      var rb = btn((g.showRanking === false ? T('showRanking') : T('hideRanking')), '', function () {
        api.setRanking(g.id, g.showRanking === false); render();
        var Rr = window.MisbahaRemote;
        if (Rr && g.sid) Rr.setRanking(g.sid, g.showRanking === false).then(refreshFromRemote).catch(function () {});
      });
      rb.id = 'gr-rank-toggle';
      rw.appendChild(rb);
      sf.appendChild(rw);
      inner.appendChild(sf);
      var ex = btn(T('exportData'), '', function () {
        var Re = window.MisbahaRemote;
        if (!Re || !g.sid) { notice = T('exportFail'); render(); return; }
        Re.exportGroup(g.sid).then(function (data) {
          if (!data) { notice = T('exportFail'); render(); return; }
          var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'misbaha-group-' + (g.name || 'export').replace(/[^\w\u0600-\u06FF-]+/g, '_') + '-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          notice = T('exportDone'); render();
        }).catch(function () { notice = T('exportFail'); render(); });
      });
      ex.id = 'gr-export';
      inner.appendChild(ex);
      inner.appendChild(btn(T('close2'), 'danger', function () {
        if (!window.confirm(T('confirmClose'))) return;
        api.closeGroup(g.id); render();
        var Rc2 = window.MisbahaRemote;
        if (Rc2 && g.sid) Rc2.close(g.sid).then(refreshFromRemote).catch(function () {});
      }));
    }
    if (g.closed) inner.appendChild(el('div', 'aw-sub', T('closedNote')));
    more.appendChild(inner);
    bodyEl.appendChild(more);
  }

  function cheerLine(total, goalHit, myCount, myDays) {
    if (goalHit) return T('cheerGoal');
    if (!total) return T('cheerStart');
    if (myDays >= 3) return T('cheerStreak');
    return T('cheerGo');
  }

  function renderRequests(g) {
    var api = window.MisbahaGroupsAPI;
    var reqs = api.requests(g.id);
    bodyEl.appendChild(el('h3', 'aw-h', T('requests') + ' (' + reqs.length + ')'));
    if (!reqs.length) {
      bodyEl.appendChild(el('div', 'aw-sub', T('noReq')));
      var Rq = window.MisbahaRemote;
      if (!(Rq && Rq.available && Rq.available())) bodyEl.appendChild(btn(T('demoFlow'), '', function () {
        var d = read();
        d.members.push({ id: 'm' + Date.now().toString(36), groupId: g.id, deviceId: 'demo' + Date.now().toString(36), name: T('demoName'), status: 'pending', at: Date.now() });
        save(d); notice = T('demoAdded'); render();
      }));
      return;
    }
    reqs.forEach(function (m) {
      var r = el('div', 'aw-row');
      var main = el('div', 'aw-row-main');
      main.appendChild(el('div', 'aw-row-title', m.name));
      main.appendChild(el('div', 'aw-row-meta', T('pending')));
      r.appendChild(main);
      r.appendChild(btn(T('accept'), 'primary', function () {
        api.setStatus(g.id, m.id, 'active'); render();
        var R = window.MisbahaRemote;
        if (R && g.sid) R.approve(m.id, true).then(refreshFromRemote).catch(function () {});
      }));
      r.appendChild(btn(T('reject'), 'danger', function () {
        api.setStatus(g.id, m.id, 'rejected'); render();
        var R = window.MisbahaRemote;
        if (R && g.sid) R.approve(m.id, false).then(refreshFromRemote).catch(function () {});
      }));
      bodyEl.appendChild(r);
    });
  }

  // ---- احتساب الاستغفار من العدّاد: فرق العدّ فقط، ولا شيء من الإتمام اليدوي ----
  var lastCount = null, lastTarget = 0, lastRound = 0, lastDhikr = -1;

  function isIstighfar(idx) {
    try {
      var d = window.MisbahaWird.dhikr()[idx];
      if (!d) return false;
      // نقارن بلا تشكيل: نص الذكر مشكول، والبحث عن «أستغفر» يحتاج تجريده
      var bare = String(d.ar).replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '');
      return /أستغفر/.test(bare);
    } catch (e) { return false; }
  }

  function tick() {
    var b = window.MisbahaWird;
    if (!b || !b.state) return;
    var s = b.state();
    if (!s) return;
    if (lastCount === null) { lastCount = s.count; lastTarget = s.target; lastRound = s.round; lastDhikr = s.dhikr; return; }
    var delta = 0;
    if (s.target !== lastTarget || s.dhikr !== lastDhikr) delta = 0;
    else if (s.round !== lastRound) delta = Math.max(0, s.target - lastCount) + s.count;
    else delta = s.count - lastCount;
    if (delta > 0 && isIstighfar(s.dhikr)) {
      window.MisbahaGroupsAPI.addCount(delta);
      try {
        var Rc = window.MisbahaRemote;
        if (Rc) {
          var mg = myGroup();
          if (mg && mg.sid) Rc.addCount(mg.sid, delta).catch(function () {});
        }
      } catch (e) {}
      if (rootEl.classList.contains('groups-open')) render();
    }
    lastCount = s.count; lastTarget = s.target; lastRound = s.round; lastDhikr = s.dhikr;
  }

  window.MisbahaGroups = { show: show, hide: hide, tick: tick };

  // تهيئة مرجع العدّ عند التحميل: أول ضغطة بعدها تُحتسب كاملة
  function init() {
    try { tick(); } catch (e) {}
    // دعوة بالرابط: افتح صفحة المجموعات مباشرة بدل أن يبحث الصديق عنها
    try { if (new URLSearchParams(location.search).get('join')) show(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
