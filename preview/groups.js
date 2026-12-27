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
      localNote: 'نسخة تجريبية: البيانات على هذا الجهاز فقط حتى تُفعّل قاعدة البيانات.',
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
      noGroup: 'لست في مجموعة بعد.', left: 'بقي', membersMax: 'حتى 10 أعضاء في النسخة التجريبية',
      joinViaLink: 'دعوة للانضمام إلى', already: 'أنت عضو بالفعل.', refresh: 'تحديث',
      localJoin: 'هذا رابط دعوة. النسخة التجريبية تحفظ البيانات على جهاز واحد فقط، فطلب الانضمام من جهاز صديق يعمل بعد ربط قاعدة البيانات. تقدر تجرّب التدفق كامل على هذا الجهاز.',
      demoFlow: 'جرّب التدفق على هذا الجهاز', demoName: 'صديق (تجريبي)', demoAdded: 'وصل طلب تجريبي — اقبله من «طلبات الانضمام».'
    },
    en: {
      title: 'Istighfar groups', close: 'Close', entry: 'Istighfar groups',
      tabGroup: 'My group', tabReq: 'Join requests',
      localNote: 'Preview build: data stays on this device until the database is connected.',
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
      noGroup: 'You are not in a group yet.', left: 'left', membersMax: 'Up to 10 members in this preview',
      joinViaLink: 'Invitation to join', already: 'You are already a member.', refresh: 'Refresh',
      localJoin: 'This is an invite link. The preview stores data on one device only, so a friend’s request works once the database is connected. You can still try the full flow on this device.',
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
      var g = { id: 'g' + Date.now().toString(36), name: String(o.name || '').slice(0, 40), desc: String(o.desc || '').slice(0, 120), goal: Math.max(0, parseInt(o.goal, 10) || 0), ownerId: d.me.deviceId, invite: code(), closed: false, createdAt: Date.now() };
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
  }
  function hide() {
    if (!page) return;
    rootEl.classList.remove('groups-open');
    page.setAttribute('aria-hidden', 'true');
  }

  function myGroup() { var g = window.MisbahaGroupsAPI.myGroups(); return g.length ? g[0] : null; }
  function isOwner(g) { return g && g.ownerId === window.MisbahaGroupsAPI.me().deviceId; }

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
    bodyEl.appendChild(el('div', 'aw-sub gr-local', T('localNote')));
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
    [['nameL', n], ['descL', d], ['goalL', go]].forEach(function (p) {
      var w = el('div', 'aw-field');
      w.appendChild(el('label', 'aw-label', T(p[0])));
      w.appendChild(p[1]);
      f.appendChild(w);
    });
    f.appendChild(btn(T('create'), 'primary', function () {
      var name = (n.value || '').trim();
      if (!name) { n.focus(); return; }
      var api = window.MisbahaGroupsAPI;
      if (!api.me().name) api.setName(T('you'));
      api.create({ name: name, desc: d.value, goal: go.value });
      notice = T('created');
      render();
    }));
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
      if (!api.byInvite(code)) { notice = T('codeErr'); render(); return; }
      history.replaceState(null, '', location.pathname + '?join=' + encodeURIComponent(code));
      render();
    }));
    bodyEl.appendChild(jf);
  }

  function renderJoin(code) {
    var api = window.MisbahaGroupsAPI;
    var g = api.byInvite(code);
    if (!g) {
      // النسخة التجريبية محلية: لا يمكن قراءة مجموعة من جهاز آخر قبل ربط القاعدة
      bodyEl.appendChild(el('h3', 'aw-h', T('joinH')));
      bodyEl.appendChild(el('div', 'aw-sub', T('localJoin')));
      bodyEl.appendChild(btn(T('demoFlow'), '', function () {
        var mine = myGroup();
        if (!mine) { notice = T('none'); render(); return; }
        api.joinRequest(mine.id, T('demoName'));
        tab = 'req'; notice = T('demoAdded'); render();
      }));
      return;
    }
    var api0 = window.MisbahaGroupsAPI;
    var already = api0.members(g.id).some(function (m) { return m.deviceId === api0.me().deviceId; });
    if (already) {
      bodyEl.appendChild(el('h3', 'aw-h', T('joinViaLink') + ' ' + g.name));
      bodyEl.appendChild(el('div', 'aw-sub', T('already')));
      bodyEl.appendChild(el('div', 'aw-sub', T('localJoin')));
      bodyEl.appendChild(btn(T('demoFlow'), '', function () {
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

  function renderGroup(g) {
    var api = window.MisbahaGroupsAPI;
    var me = api.me();
    var counts = api.counts(g.id);
    var mem = api.members(g.id);
    var total = 0;
    mem.forEach(function (m) { total += counts[m.id] || 0; });

    var card = el('div', 'aw-card');
    var top = el('div', 'aw-top');
    top.appendChild(el('span', 'aw-badge', T('owner') === '' ? '' : g.name));
    card.appendChild(top);
    if (g.desc) card.appendChild(el('div', 'aw-src', g.desc));

    var bar = el('div', 'aw-bar');
    var fill = el('i');
    var pct = g.goal > 0 ? Math.min(100, Math.round(total / g.goal * 100)) : 0;
    fill.style.width = pct + '%';
    bar.appendChild(fill);
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(g.goal || 0));
    bar.setAttribute('aria-valuenow', String(total));
    card.appendChild(bar);

    var meta = el('div', 'aw-meta');
    var leftN = Math.max(0, (g.goal || 0) - total);
    meta.appendChild(el('span', 'aw-left', g.goal > 0 ? (T('left') + ' ' + leftN + ' ' + T('of') + ' ' + g.goal) : ''));
    var num = el('span', null, total + (g.goal ? ' / ' + g.goal : ''));
    num.setAttribute('dir', 'ltr');
    meta.appendChild(num);
    card.appendChild(meta);
    card.appendChild(el('div', 'aw-note', T('countedNote')));
    bodyEl.appendChild(card);

    // سبّح الآن: يفتح عدّاد المسبحة على الاستغفار، والعدّ يصل للمجموعة مباشرة
    var sbtn = btn(T('sabbih'), 'primary gr-sabbih', sabbihNow);
    sbtn.id = 'gr-sabbih';
    bodyEl.appendChild(sbtn);
    bodyEl.appendChild(el('div', 'aw-sub gr-sabbih-note', T('sabbihNote')));

    // رابط الدعوة
    bodyEl.appendChild(el('h3', 'aw-h', T('invite')));
    var link = location.origin + location.pathname + '?join=' + g.invite;
    var row = el('div', 'aw-row');
    var inp = el('input', 'aw-input gr-link');
    inp.type = 'text'; inp.value = link; inp.readOnly = true;
    inp.setAttribute('dir', 'ltr');
    row.appendChild(inp);
    row.appendChild(btn(T('copy'), '', function () {
      try {
        if (navigator.clipboard) navigator.clipboard.writeText(link);
        else { inp.select(); document.execCommand('copy'); }
      } catch (e) {}
      notice = T('copied'); render();
    }));
    bodyEl.appendChild(row);

    // الأعضاء
    bodyEl.appendChild(el('h3', 'aw-h', T('members') + ' (' + mem.length + ')'));
    mem.forEach(function (m) {
      var r = el('div', 'aw-row');
      var main = el('div', 'aw-row-main');
      var nm = el('div', 'aw-row-title', m.name + (m.deviceId === me.deviceId ? ' · ' + T('you') : ''));
      main.appendChild(nm);
      if (m.status === 'owner') main.appendChild(el('div', 'aw-row-meta', T('owner')));
      r.appendChild(main);
      var n = el('b', 'gr-count', String(counts[m.id] || 0));
      n.setAttribute('dir', 'ltr');
      r.appendChild(n);
      if (isOwner(g) && m.status !== 'owner') {
        r.appendChild(btn('✕', 'danger', function () {
          if (!window.confirm(T('confirmRemove'))) return;
          api.removeMember(g.id, m.id); render();
        }));
      }
      bodyEl.appendChild(r);
    });

    if (isOwner(g)) {
      bodyEl.appendChild(el('h3', 'aw-h', T('close2')));
      bodyEl.appendChild(btn(T('close2'), 'danger', function () {
        if (!window.confirm(T('confirmClose'))) return;
        api.closeGroup(g.id); render();
      }));
    }
    if (g.closed) bodyEl.appendChild(el('div', 'aw-sub', T('closedNote')));
  }

  function renderRequests(g) {
    var api = window.MisbahaGroupsAPI;
    var reqs = api.requests(g.id);
    bodyEl.appendChild(el('h3', 'aw-h', T('requests') + ' (' + reqs.length + ')'));
    if (!reqs.length) {
      bodyEl.appendChild(el('div', 'aw-sub', T('noReq')));
      bodyEl.appendChild(btn(T('demoFlow'), '', function () {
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
      r.appendChild(btn(T('accept'), 'primary', function () { api.setStatus(g.id, m.id, 'active'); render(); }));
      r.appendChild(btn(T('reject'), 'danger', function () { api.setStatus(g.id, m.id, 'rejected'); render(); }));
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
      if (rootEl.classList.contains('groups-open')) render();
    }
    lastCount = s.count; lastTarget = s.target; lastRound = s.round; lastDhikr = s.dhikr;
  }

  window.MisbahaGroups = { show: show, hide: hide, tick: tick };

  // تهيئة مرجع العدّ عند التحميل: أول ضغطة بعدها تُحتسب كاملة
  function init() { try { tick(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
