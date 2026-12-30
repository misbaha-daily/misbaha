/* مِسْبَحَة — طبقة البيانات السحابية لمجموعات الاستغفار (Supabase REST).
   الهوية: مفتاح جهاز عشوائي يُحفظ في الجهاز ويُرسل في ترويسة x-device-key،
   والخادم يحفظ بصمته فقط. لا بريد ولا كلمة سر ولا مفتاح سري في المتصفح. */
(function () {
  'use strict';
  var BASE = 'https://rfwfzqhnqjoqqcgwrcqb.supabase.co/rest/v1';
  var KEY = 'sb_publishable_vMTySoe_4UyMN0NXPeQmng_U13DF1Ub';
  var DK = 'misbaha.deviceKey';
  var CACHE = 'misbaha.groups.v1';

  function deviceKey() {
    var k = null;
    try { k = localStorage.getItem(DK); } catch (e) {}
    if (!k) {
      k = 'dk_' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem(DK, k); } catch (e) {}
    }
    return k;
  }

  function rpc(fn, body) {
    return fetch(BASE + '/rpc/' + fn, {
      method: 'POST',
      headers: {
        'apikey': KEY,
        'Authorization': 'Bearer ' + KEY,
        'Content-Type': 'application/json',
        'x-device-key': deviceKey()
      },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(fn + ': ' + t.slice(0, 200)); });
      return r.json();
    });
  }

  var PENDING = 'misbaha.pending';
  function queued() { try { return JSON.parse(localStorage.getItem(PENDING) || '[]'); } catch (e) { return []; } }
  function saveQ(q) { try { localStorage.setItem(PENDING, JSON.stringify(q)); } catch (e) {} }
  function enqueue(sid, n) { var q = queued(); q.push({ sid: sid, n: n, at: Date.now() }); saveQ(q); }
  function flush() {
    function step() {
      var cur = queued();
      if (!cur.length) return Promise.resolve(true);
      var item = cur[0];
      return rpc('add_count', { p_group: item.sid, p_n: item.n }).then(function () {
        var c = queued(); c.shift(); saveQ(c); return step();
      }).catch(function () { return false; });
    }
    return step();
  }
  try { window.addEventListener('online', function () { flush(); }); } catch (e) {}

  function read() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(CACHE) || 'null'); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    if (!d.me) d.me = { deviceId: 'd' + Math.random().toString(36).slice(2, 10), name: '' };
    if (!Array.isArray(d.groups)) d.groups = [];
    if (!Array.isArray(d.members)) d.members = [];
    if (!d.counts || typeof d.counts !== 'object') d.counts = {};
    return d;
  }
  function save(d) { try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) {} }
  function today() { var x = new Date(); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }

  // يحوّل لقطة الخادم إلى نفس شكل التخزين المحلي الذي تقرأه الواجهة
  function hydrate(snap) {
    if (!snap || !snap.group) return null;
    var d = read(), g = snap.group, day = today();
    var sid = g.id;
    var selfId = snap.me;
    var dev = d.me.deviceId;

    var lg = d.groups.filter(function (x) { return x.id === sid; })[0];
    if (!lg) { lg = { id: sid }; d.groups.push(lg); }
    lg.id = sid; lg.sid = sid;
    lg.name = g.name; lg.desc = g.descr || ''; lg.goal = g.goal || 0;
    lg.invite = g.invite; lg.closed = !!g.closed; lg.showRanking = g.show_ranking !== false;
    lg.ownerId = (selfId && g.owner_member === selfId) ? dev : 'remote-owner';
    lg.createdAt = lg.createdAt || Date.now();

    // الأعضاء: العضو نفسه يحمل معرّف هذا الجهاز، والبقية معرّفات بعيدة
    var keep = {};
    (snap.members || []).forEach(function (m) {
      keep[m.id] = true;
      var lm = d.members.filter(function (x) { return x.id === m.id; })[0];
      if (!lm) { lm = { id: m.id, groupId: sid, at: Date.now() }; d.members.push(lm); }
      lm.groupId = sid;
      lm.name = m.name;
      lm.deviceId = (m.id === selfId) ? dev : 'remote-' + m.id;
      lm.status = m.role === 'owner' ? 'owner' : 'active';
    });
    (snap.requests || []).forEach(function (m) {
      var lm = d.members.filter(function (x) { return x.id === m.id; })[0];
      if (!lm) { lm = { id: m.id, groupId: sid, at: Date.now() }; d.members.push(lm); }
      lm.groupId = sid; lm.name = m.name; lm.deviceId = 'remote-' + m.id; lm.status = 'pending';
    });
    d.members = d.members.filter(function (m) {
      if (m.groupId !== sid) return true;
      return keep[m.id] || m.status === 'pending';
    });

    // العدادات: نضبط عدّاد اليوم لكل عضو من الخادم
    Object.keys(d.counts).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === sid && p[2] === day) delete d.counts[k];
    });
    (snap.members || []).forEach(function (m) { d.counts[sid + '|' + m.id + '|' + day] = m.today || 0; });
    save(d);
    return lg;
  }

  var R = {
    deviceKey: deviceKey,
    available: function () { try { return navigator.onLine !== false; } catch (e) { return true; } },
    hydrate: hydrate,
    myGroups: function () {
      return fetch(BASE + '/groups?select=id', {
        headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'x-device-key': deviceKey() }
      }).then(function (r) { if (!r.ok) throw new Error('groups'); return r.json(); });
    },
    snapshot: function (sid) { return rpc('group_snapshot', { p_group: sid }).then(function (s) { hydrate(s); return s; }); },
    createGroup: function (name, descr, goal, ownerName) {
      return rpc('create_group', { p_name: name, p_descr: descr || '', p_goal: parseInt(goal, 10) || 0, p_owner: ownerName || '' })
        .then(function (g) { return R.snapshot(g.id); });
    },
    join: function (invite, name) {
      return rpc('join_group', { p_invite: String(invite || '').toUpperCase(), p_name: name || '' });
    },
    addCount: function (sid, n) {
      if (!R.available()) { enqueue(sid, n); return Promise.resolve(null); }
      return rpc('add_count', { p_group: sid, p_n: n }).catch(function (e) { enqueue(sid, n); throw e; });
    },
    pending: queued,
    flush: flush,
    close: function (sid) { return rpc('close_group', { p_group: sid }); },
    exportGroup: function (sid) { return rpc('group_export', { p_group: sid }); },
    approve: function (mid, ok) { return rpc('approve_member', { p_member: mid, p_ok: !!ok }); },
    remove: function (mid) { return rpc('remove_member', { p_member: mid }); },
    setGoal: function (sid, goal) { return rpc('set_goal', { p_group: sid, p_goal: parseInt(goal, 10) || 0 }); },
    setRanking: function (sid, show) { return rpc('set_ranking', { p_group: sid, p_show: !!show }); }
  };
  window.MisbahaRemote = R;
})();
