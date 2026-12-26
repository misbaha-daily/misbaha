/* مِسْبَحَة — قسم القرآن والاستماع الذكي
   Loads only when the Quran section is opened. All Quran text and audio come
   from Quran Foundation (quran.com) at runtime and are credited in the UI. */
(function () {
'use strict';

var API = 'https://api.quran.com/api/v4/';
var LSK = 'misbaha.quran.';
var TTL = 7 * 24 * 3600 * 1000;           // content cache: max one week
var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';

var RECITERS_FALLBACK = [
  { id: 7,  ar: 'مشاري راشد العفاسي', en: 'Mishari al-Afasy', style: 'مرتل' },
  { id: 12, ar: 'محمود خليل الحصري', en: 'Al-Husary', style: 'معلم' },
  { id: 2,  ar: 'عبد الباسط عبد الصمد', en: 'AbdulBaset', style: 'مرتل' },
  { id: 4,  ar: 'أبو بكر الشاطري', en: 'Al-Shatri', style: '' },
  { id: 10, ar: 'سعود الشريم', en: 'Al-Shuraym', style: '' },
  { id: 3,  ar: 'عبدالرحمن السديس', en: 'Al-Sudais', style: '' },
  { id: 8,  ar: 'محمد صديق المنشاوي', en: 'Al-Minshawi', style: 'مجود' }
];

var QS = {
  ar: {
    title: 'القرآن الكريم', listen: 'استماع', surahs: 'السور', reciter: 'القارئ',
    ayat: 'الآيات', repeat: 'التكرار', sessions: 'جلسات الاستماع', sleep: 'قبل النوم',
    search: 'ابحث باسم السورة', ayah: 'آية', ayahs: 'آيات', from: 'من', to: 'إلى',
    wholeSurah: 'السورة كاملة', apply: 'تطبيق', play: 'تشغيل', pause: 'إيقاف مؤقت',
    repeatGroup: 'تكرار المجموعة', repeatAyah: 'تكرار كل آية', times: 'مرة', custom: 'مخصص',
    stopAfterAyah: 'بعد انتهاء الآية', stopAfterRange: 'بعد انتهاء المقطع',
    stopAfterSurah: 'بعد انتهاء السورة', stopAfterRepeats: 'بعد عدد التكرارات',
    stopAfterMinutes: 'بعد مدة (دقائق)', infinite: 'حتى الصباح', wakeOn: 'الشاشة مضاءة', wakeOff: 'منع الإطفاء', download: 'تنزيل السورة', downloaded: 'محفوظة بدون نت ✓', downloading: 'جارٍ التنزيل…', dlFail: 'تعذّر التنزيل', stopNow: 'توقف عند نهاية الآية الحالية',
    saveSession: 'احفظ الجلسة', sessionName: 'اسم الجلسة', save: 'حفظ', del: 'حذف',
    playSession: 'تشغيل', editSession: 'تعديل', noSessions: 'لا جلسات محفوظة بعد', sleepStart: 'ابدأ وضع النوم', sleepNoTimer: 'بلا وقت',
    loading: 'جارٍ التحميل…', loadErr: 'تعذّر تحميل الصوت. تحقق من الاتصال وحاول مرة أخرى.',
    retry: 'إعادة المحاولة', retrying: 'جارٍ إعادة المحاولة…', offlineSurah: 'لا يوجد اتصال: هذه السورة تحتاج إنترنت. السور المحمّلة تعمل بدون إنترنت.', dataErr: 'تعذّر تحميل بيانات السورة.', credit: 'النص والتلاوات من Quran Foundation',
    pass: 'الجولة', of: 'من', ayahRep: 'تكرار الآية', rep: 'التكرار', repInf: 'تكرار لا نهائي', left: 'المتبقي', finished: 'تم',
    pickSurah: 'اختر السورة', pickReciter: 'اختر القارئ', rangeTitle: 'نطاق الآيات',
    repeatTitle: 'إعداد التكرار والإيقاف', stopTitle: 'الإيقاف التلقائي', now: 'الآن',
    sleepNote: 'اضغط تشغيل، واقفل الشاشة. سيتوقف الصوت بعد اكتمال العدد المحدد.',
    noVerse: 'اختر سورة للبدء', verseOf: 'الآية', total: 'الإجمالي', all: 'الكل',
    minuteShort: 'د', hourShort: 'س', saving: 'جارٍ الحفظ…', saved: 'تم الحفظ',
    delConfirm: 'حذف الجلسة؟', unknownReciter: 'قارئ', minutes: 'دقائق', repeatCountLabel: 'عدد التكرار', dlOffline: 'تحميل للاستماع دون إنترنت', loadedQuran: 'القرآن المحمّل'
  },
  en: {
    title: 'Quran', listen: 'Listen', surahs: 'Surahs', reciter: 'Reciter',
    ayat: 'Verses', repeat: 'Repeat', sessions: 'Sessions', sleep: 'Before sleep',
    search: 'Search by surah name', ayah: 'verse', ayahs: 'verses', from: 'From', to: 'To',
    wholeSurah: 'Whole surah', apply: 'Apply', play: 'Play', pause: 'Pause',
    repeatGroup: 'Repeat the group', repeatAyah: 'Repeat each verse', times: 'times', custom: 'Custom',
    stopAfterAyah: 'After the verse', stopAfterRange: 'After the passage',
    stopAfterSurah: 'After the surah', stopAfterRepeats: 'After the repeat count',
    stopAfterMinutes: 'After a set time (minutes)', infinite: 'Until morning', wakeOn: 'Screen stays on', wakeOff: 'Keep screen on', download: 'Download surah', downloaded: 'Saved offline ✓', downloading: 'Downloading…', dlFail: 'Download failed', stopNow: 'Stop at the end of this verse',
    saveSession: 'Save session', sessionName: 'Session name', save: 'Save', del: 'Delete',
    playSession: 'Play', editSession: 'Edit', noSessions: 'No saved sessions yet', sleepStart: 'Start sleep mode', sleepNoTimer: 'No timer',
    loading: 'Loading…', loadErr: 'Could not load the audio. Check your connection and try again.',
    retry: 'Try again', retrying: 'Retrying…', dataErr: 'Could not load the surah data.', credit: 'Text and recitations from Quran Foundation',
    pass: 'Pass', of: 'of', ayahRep: 'Verse repeat', rep: 'Repeat', repInf: 'Repeat endlessly', left: 'Left', finished: 'Done',
    pickSurah: 'Choose a surah', pickReciter: 'Choose a reciter', rangeTitle: 'Verse range',
    repeatTitle: 'Repeat and stop', stopTitle: 'Auto stop', now: 'Now',
    sleepNote: 'Press play and lock the screen. Playback stops when the count is complete.',
    noVerse: 'Pick a surah to start', verseOf: 'Verse', total: 'Total', all: 'All',
    minuteShort: 'm', hourShort: 'h', saving: 'Saving…', saved: 'Saved',
    delConfirm: 'Delete this session?', unknownReciter: 'Reciter', minutes: 'minutes', repeatCountLabel: 'Repeat count', dlOffline: 'Download for offline listening', loadedQuran: 'Downloaded Quran'
  }
};

function lang() { try { return localStorage.getItem('misbaha.lang.v1') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } }
function t(k) { var l = lang(); return (QS[l] && QS[l][k]) || QS.ar[k] || k; }
function $(id) { return document.getElementById(id); }
function mk(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }

function store(key, val) {
  try { localStorage.setItem(LSK + key, JSON.stringify(val)); } catch (e) {}
}
function read(key) {
  try { var raw = localStorage.getItem(LSK + key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function cached(key) {
  var c = read(key);
  if (!c || !c.t || (Date.now() - c.t) > TTL) return null;
  return c.d;
}
function put(key, data) { store(key, { t: Date.now(), d: data }); }

function getJSON(url, ms) {
  return new Promise(function (resolve, reject) {
    var ctrl = null, timer = null;
    try { ctrl = new AbortController(); } catch (e) {}
    if (ctrl) timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms || 15000);
    fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); resolve(j); })
      .catch(function (e) { if (timer) clearTimeout(timer); reject(e); });
  });
}

// ---------- state ----------
var S = {
  chapter: 67, from: 1, to: 5, reciter: 7,
  mode: 'group', repeat: 0,
  stops: { ayah: false, range: false, surah: false, repeats: true, minutes: 0 },
  cur: 1, ayahDone: 0, groupDone: 0, playingMs: 0, playing: false, stopAtEnd: false
};
var chapters = [], reciters = [], verses = {}, audio = {}, pendingSeek = null, lastPosSave = 0;
var wakeSentinel = null, wakeWanted = false, cachedUrls = {}, swReady = null, hidden = false, lastMetaKey = '', rangeFrom = 1, rangeTo = 1, openStrip = null;
var el = null, ready = false, unlocked = false, lastBoundary = '', ticker = null;
var data = { chapters: null, reciters: null, verses: null, audio: null };

function loadState() {
  var s = read('state.v1');
  if (!s) return;
  ['chapter', 'from', 'to', 'reciter', 'mode', 'repeat'].forEach(function (k) { if (s[k] != null) S[k] = s[k]; });
  if (s.stops) Object.keys(S.stops).forEach(function (k) { if (s.stops[k] != null) S.stops[k] = s.stops[k]; });
}
function saveState() {
  store('state.v1', { chapter: S.chapter, from: S.from, to: S.to, reciter: S.reciter, mode: S.mode, repeat: S.repeat, stops: S.stops });
}

// ---------- data ----------
function loadChapters() {
  if (chapters.length) return Promise.resolve(chapters);
  var c = cached('chapters');
  if (c && c.length) { chapters = c; return Promise.resolve(chapters); }
  return getJSON(API + 'chapters?language=ar').then(function (j) {
    chapters = (j.chapters || []).map(function (x) {
      return { id: x.id, ar: x.name_arabic, en: x.name_simple, count: x.verses_count, full: (x.translated_name && x.translated_name.name) || '' };
    });
    if (chapters.length) put('chapters', chapters);
    return chapters;
  });
}

function loadReciters() {
  if (reciters.length) return Promise.resolve(reciters);
  // The reciter list lives in reciters.js, apart from whatever serves the audio,
  // so a new source or a new reciter never touches the player.
  var reg = window.MISBAHA_RECITERS;
  if (reg && reg.list && reg.list.length) {
    reciters = reg.list.map(function (x) { return { id: x.id, ar: x.ar, en: x.en, style: x.style || '' }; });
    return Promise.resolve(reciters);
  }
  var c = cached('reciters');
  if (c && c.length) { reciters = c; return Promise.resolve(reciters); }
  return getJSON(API + 'resources/recitations?language=ar').then(function (j) {
    var list = (j.recitations || []).map(function (x) {
      return { id: x.id, ar: (x.translated_name && x.translated_name.name) || x.reciter_name, en: x.reciter_name, style: x.style || '' };
    });
    reciters = list.length ? list : RECITERS_FALLBACK.slice();
    if (list.length) put('reciters', reciters);
    return reciters;
  }).catch(function () { reciters = RECITERS_FALLBACK.slice(); return reciters; });
}

function loadVerses(ch) {
  if (verses[ch]) return Promise.resolve(verses[ch]);
  var c = cached('v' + ch);
  if (c) { verses[ch] = c; return Promise.resolve(c); }
  return getJSON(API + 'verses/by_chapter/' + ch + '?fields=text_uthmani&per_page=300&page=1').then(function (j) {
    var map = {};
    (j.verses || []).forEach(function (v) { map[v.verse_number] = (v.text_uthmani || '').replace(/^\s+/, ''); });
    verses[ch] = map; put('v' + ch, map);
    return map;
  });
}

function loadAudio(r, ch) {
  var key = r + '_' + ch;
  if (audio[key]) return Promise.resolve(audio[key]);
  var c = cached('a' + key);
  if (c && c.url) { audio[key] = c; return Promise.resolve(c); }
  // Audio comes through the reciter registry when it is present: the registry
  // owns which source is used and how its response is read, the player only ever
  // receives { url, ts }.
  var src = (window.MISBAHA_RECITERS && window.MISBAHA_RECITERS.audioFor) ? window.MISBAHA_RECITERS.audioFor(r, ch) : null;
  var reqUrl = src ? src.url : (API + 'chapter_recitations/' + r + '/' + ch + '?segments=true');
  return getJSON(reqUrl).then(function (j) {
    var norm;
    if (src) norm = src.normalize(j);
    else {
      var f = (j && j.audio_file) || {};
      norm = f.audio_url ? { url: f.audio_url, segments: (f.timestamps || []).map(function (x) {
        return { verse: parseInt(String(x.verse_key).split(':')[1], 10), from: x.timestamp_from, to: x.timestamp_to };
      }) } : null;
    }
    if (!norm || !norm.url) throw new Error('no audio');
    var ts = (norm.segments || []).map(function (x) {
      return { v: x.verse, from: x.from, to: x.to };
    }).sort(function (a, b) { return a.from - b.from; });
    var rec = { url: norm.url, ts: ts };
    audio[key] = rec; put('a' + key, rec);
    return rec;
  });
}

function chapterInfo(id) {
  for (var i = 0; i < chapters.length; i++) if (chapters[i].id === id) return chapters[i];
  return { id: id, ar: '', en: '', count: 0 };
}
function reciterInfo(id) {
  for (var i = 0; i < reciters.length; i++) if (reciters[i].id === id) return reciters[i];
  return { id: id, ar: t('unknownReciter'), en: 'Reciter', style: '' };
}
var STYLE_AR = { Murattal: 'مرتل', Mujawwad: 'مجود', Muallim: 'معلم' };
function reciterLabel(r) {
  var ar = lang() === 'ar';
  var name = ar ? r.ar : r.en;
  if (!r.style) return name;
  var st = ar ? (STYLE_AR[r.style] || r.style) : r.style;
  return name + ' (' + st + ')';
}

// ---------- audio engine ----------
function ensureEl() {
  if (el) return el;
  el = document.createElement('audio');
  el.id = 'q-audio';
  el.preload = 'none';
  el.setAttribute('playsinline', '');
  el.style.display = 'none';
  var page = $('quran-page');
  if (page) page.appendChild(el);
  el.addEventListener('timeupdate', tick);
  // ONE ended listener for the life of the element (design point 7).
  el.addEventListener('ended', onEnded);
  el.addEventListener('error', function () {
    if (!el.dataset.track) return;
    var code = el.error && el.error.code;
    if (code === 1) return;                       // aborted (a src change we made)
    if (Date.now() - (el.dataset.srcAt || 0) < 1500) return;
    if (autoRetries < 2) { autoRetries++; showStatus(t('retrying')); setTimeout(recover, 900); return; }
    fail();
  });
  el.addEventListener('waiting', function () { showStatus(t('loading')); });
  el.addEventListener('loadedmetadata', function () { applySeekTo(); });
  el.addEventListener('canplay', function () {
    if (!el.dataset.track) return;
    applySeekTo();
    if (wantPlay && !manualStop) {
      wantPlay = false;
      var p = el.play();
      if (p && p.catch) p.catch(function () {});
    }
  });
  el.addEventListener('playing', function () {
    if (!el.dataset.track) return;
    counterAudio(true);
    acquireWake();
    autoRetries = 0; showRetry(false);
    S.playing = true; hideStatus(); startTicker(); setSession(true); setSessionPosition(true); renderPlayer();
  });
  // The element's own pause/play events are the single source of truth for the
  // UI, whoever caused them: our buttons, the lock screen, Control Center, the
  // OS pausing us, or the platform resuming us. No timer is involved.
  el.addEventListener('pause', onElPause);
  el.addEventListener('play', onElPlay);
  return el;
}

// iOS: the element must be started inside a real gesture once. Opening the
// section is that gesture; a silent data URI activates the element for later
// programmatic plays after async loading.
function unlock() {
  if (unlocked) return;
  var a = ensureEl();
  // Never swap the silent clip into an element that already holds a recitation:
  // that throws the track and the position away, which is what made an in-page
  // play start again from the beginning. Only an empty element (or one still
  // holding the clip) is unlocked.
  var cur = a.getAttribute('src') || '';
  if (cur && cur.indexOf('data:') !== 0) { unlocked = true; return; }
  try {
    a.src = SILENT;
    var p = a.play();
    if (p && p.then) p.then(function () {
      unlocked = true;
      // remove the clip only if it is still the clip: a real track may have
      // replaced it while this promise was pending
      if ((a.getAttribute('src') || '').indexOf('data:') === 0) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
    }, function () {});
  } catch (e) {}
}

function setSession(on) {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = on ? 'playing' : 'paused'; } catch (e) {}
}

function tsFor(v) {
  if (!data.audio || !data.audio.ts) return null;
  for (var i = 0; i < data.audio.ts.length; i++) if (data.audio.ts[i].v === v) return data.audio.ts[i];
  return null;
}
function startOf(v) { var x = tsFor(v); return x ? x.from / 1000 : 0; }
function endOf(v) { var x = tsFor(v); if (x) return x.to / 1000; return (el && isFinite(el.duration)) ? el.duration : 0; }
function seek(sec) { if (!el) return; try { el.currentTime = Math.max(0, sec); } catch (e) {} }

function loadTrack(then) {
  var ch = S.chapter, r = S.reciter;
  showStatus(t('loading'));
  ensureEl();
  Promise.all([loadChapters(), loadReciters(), loadVerses(ch), loadAudio(r, ch)]).then(function (res) {
    if (ch !== S.chapter || r !== S.reciter) return;
    data.audio = res[3];
    var tag = r + '_' + ch;
    if (el.dataset.track !== tag) {
      el.dataset.track = tag;
      el.dataset.srcAt = String(Date.now());
      lastGoodCt = 0;
      el.preload = 'auto';
      // stop the outgoing track first: an element still playing the old surah
      // makes playIfPaused() think playback is already running, and the src
      // swap then leaves the new track silent.
      if (!el.paused) { try { el.pause(); } catch (e) {} }
      applyTrackSrc(r, ch, data.audio.url);
    }
    ready = true; hideStatus(); renderPlayer();
    if (then) then();
  }).catch(function () {
    ready = false;
    if (navigator.onLine === false) showStatus(t('offlineSurah'), true);
    else showStatus(t('dataErr'), true);
    showRetry(true);
    renderPlayer();
  });
}

var trackSrc = null, wantPlay = false, seekTo = null, counterAudioOff = false;
// The build id lives in this file, so a stale cached player shows an old id (or
// no id at all) instead of looking current.
var BUILD = 'v43';
// v33: rebuilt to the design Mohammed set out on 2026-12-25 (app chat).
// One HTMLAudioElement for the whole session. A manual stop is a direct
// pause(): the source stays in the element and load() is never called on stop,
// so the position survives and play() resumes from it. A manual stop is kept
// apart from the end of a segment (manualStop), and every playback session has
// an id (sid): anything that arrives late - an ended event, a queued verse
// transition, a retry - carries the id it started under and does nothing once
// the id has moved on. That is what stops auto-repeat or a verse transition from
// overtaking a stop. No setInterval and no setTimeout decides playback: the real
// ended event and the media clock's timeupdate are the only drivers.
var sid = 0;                 // playback session id
var manualStop = false;      // the listener stopped us; nothing may restart us
var stoppedAt = null;        // media position at the last stop, for resume
function newSession() { sid++; return sid; }
function stale(my) { return my !== sid || manualStop; }

function onElPlay() {
  if (!el.dataset.track) return;
  unlocked = true;
  manualStop = false;
  S.playing = true;
  hideStatus();
  counterAudio(true);
  acquireWake();
  autoRetries = 0; showRetry(false);
  setSession(true); setSessionPosition(true); renderPlayer();
}

function onElPause() {
  if (!el.dataset.track) return;
  savePos();
  releaseWake();
  counterAudio(false);
  S.playing = false; setSession(false); renderPlayer();
  // At the natural end the position is the end itself: resuming there would
  // stop again at once, so no stop point is recorded. currentTime is never
  // zeroed here; if the element reports 0 because its source was lost, the last
  // position the media clock gave us is kept instead.
  var pos = el.currentTime;
  if (!(pos > 0.5) && lastGoodCt > 0.5) pos = lastGoodCt;
  if (!el.ended && isFinite(pos)) stoppedAt = pos;
  // A pause at the natural end of the file is the end of a segment, not a stop;
  // ended follows it and takes the transition. Any other pause - our button, the
  // lock screen, Control Center, the OS - is a stop that must hold.
  if (!el.ended) manualStop = true;
}

// ONE ended listener, registered once in ensureEl (design point 7). The real
// ended event is what drives the end of a segment (design point 6).
function onEnded() {
  if (!el.dataset.track) return;
  if (manualStop) return;                 // a stop that raced the end wins
  onSegmentEnd(sid);
}

// While the Quran player is running, the counter's Web Audio context and its
// silent keep-alive clip stay quiet: two live audio sessions make the iPhone
// lock-screen buttons act on the wrong one.
function counterAudio(on) {
  var api = window.__misbahaCounterAudio;
  if (!api) return;
  try {
    if (on) { if (counterAudioOff) { counterAudioOff = false; api.resume(); } }
    else if (!counterAudioOff) { counterAudioOff = true; api.suspend(); }
  } catch (e) {}
}
// A seek issued before the track's metadata is ready is lost when the src lands,
// so keep the target and apply it on loadedmetadata.
function applySeekTo() {
  if (seekTo == null || !el || el.readyState < 1) return;
  var s = seekTo; seekTo = null; seek(s);
}
function applyTrackSrc(r, ch, url) {
  function set(u) {
    trackSrc = u;
    try { el.src = u; el.load(); } catch (e) {}
    if (wantPlay) { wantPlay = false; setTimeout(playNow, 0); }
  }
  var off = window.MisbahaOffline;
  if (off && off.resolve) {
    off.resolve(r, ch).then(function (local) { set(local || url); }).catch(function () { set(url); });
  } else set(url);
}

function playDownloaded(reciter, chapter) {
  var c = chapterInfo(chapter);
  S.reciter = reciter; S.chapter = chapter; S.from = 1; S.to = c.count || 1;
  S.cur = 1; S.ayahDone = 0; S.groupDone = 0; S.playingMs = 0; lastBoundary = '';
  ready = false; pendingSeek = null; wantPlay = true; saveState();
  open();
  renderSurahs(''); renderRange(); renderPlayer(); openView('player');
  loadTrack();
}

function info() {
  var ch = chapterInfo(S.chapter), r = reciterInfo(S.reciter);
  return {
    chapter: S.chapter, reciter: S.reciter,
    chapterAr: ch.ar, chapterEn: ch.en, ayahCount: ch.count || 0,
    reciterName: reciterLabel(r),
    audioUrl: (data.audio && data.audio.url) || null
  };
}

// The verse a media position falls in, inside the selected range. Used to keep
// the resume point exact even if the verse counter moved on.
function verseAt(sec) {
  if (!data.audio || !data.audio.ts || sec == null) return 0;
  for (var i = 0; i < data.audio.ts.length; i++) {
    var x = data.audio.ts[i];
    if (sec >= x.from / 1000 - 0.5 && sec <= x.to / 1000) {
      return (x.v >= S.from && x.v <= S.to) ? x.v : 0;
    }
  }
  return 0;
}

function playNow() {
  if (!ready) { loadTrack(function () { playNow(); }); return; }
  if (!S.cur || S.cur < S.from || S.cur > S.to) S.cur = S.from;
  if (S.repeat === 0) S.mode = 'group';
  manualStop = false;
  lastBoundary = '';
  newSession();
  // The element keeps its track across a stop, so the src attribute is the only
  // reliable test for a real track (the silent clip that unlocks iOS audio can
  // still be in it on the very first tap).
  var cur = el.getAttribute('src') || '';
  if (!cur || cur.indexOf('data:') === 0) {
    if (trackSrc) { try { el.src = trackSrc; el.load(); } catch (e) {} }
    else { wantPlay = true; return; }          // applyTrackSrc resumes when the URL is ready
  }
  if (pendingSeek != null) { seekTo = pendingSeek; pendingSeek = null; }
  // a track that ran to its end starts again from the verse the listener is on
  else if (el.ended) { seekTo = startOf(S.cur); stoppedAt = null; }
  // resume exactly where the listener stopped, even deep inside one ayah
  else if (stoppedAt != null) {
    // Resume on the exact second the listener stopped on, and put the verse
    // counter back on the verse that second belongs to: no restart from the top
    // of the verse, no restart from the top of the surah.
    var vAt = verseAt(stoppedAt);
    if (vAt) S.cur = vAt;
    // Seek only if the element is not already standing on the stop point. The
    // element keeps its position across a pause, so the normal case is a plain
    // play() - the same thing the lock-screen button does - and resume is as
    // instant as the lock screen. A redundant seek is what makes iOS take a
    // visible moment before the sound comes back.
    if (Math.abs(el.currentTime - stoppedAt) > 0.25) seekTo = stoppedAt;
  }
  else if (el.ended || Math.abs(el.currentTime - startOf(S.cur)) > 3 || el.currentTime < startOf(S.cur) - 0.2) seekTo = startOf(S.cur);
  stoppedAt = null;
  if (seekTo != null) applySeekTo();
  // Start the sound first: the play/playing events redraw the player, so the UI
  // work never sits between the tap and the audio coming back.
  setSession(true);
  // A source that has just been re-attached is not playable yet: play() right
  // after load() aborts, and the listener then needs a second tap. Wait for the
  // element instead, with the seek target still pending.
  if (el.readyState < 2) { wantPlay = true; return; }
  var p = el.play();
  if (p && p.catch) p.catch(function (e) { if (e && e.name === 'AbortError') return; showStatus(t('loadErr'), true); });
}

var autoRetries = 0;

function showRetry(on) {
  var b = $('q-retry');
  if (b) { b.hidden = !on; b.textContent = t('retry'); }
}

function fail() {
  S.playing = false; stopTicker();
  showStatus(t('loadErr'), true);
  showRetry(true);
  renderPlayer();
}

function recover() {
  if (!data.audio || !data.audio.url) { fail(); return; }
  var my = sid;
  var at = startOf(S.cur);
  showStatus(t('retrying'));
  try {
    el.dataset.srcAt = String(Date.now());
    el.src = data.audio.url;
    el.load();
  } catch (e) {}
  var done = false;
  var go = function () {
    if (done) return; done = true;
    el.removeEventListener('canplay', go);
    if (stale(my)) return;              // a stop landed while we were retrying
    try { el.currentTime = at; } catch (e) {}
    var p = el.play();
    if (p && p.catch) p.catch(function () { fail(); });
  };
  el.addEventListener('canplay', go);
  setTimeout(go, 4000);
}

function swPost(msg) {
  try {
    var sw = navigator.serviceWorker && (navigator.serviceWorker.controller || (swReady && swReady.active));
    if (sw) sw.postMessage(msg);
  } catch (e) {}
}

function onSwMsg(e) {
  var d = e.data || {};
  if (d.type === 'cached' && d.url) {
    if (d.ok) cachedUrls[d.url] = true;
    renderDownload();
    if (!d.ok) showStatus(t('dlFail'), true);
  }
  if (d.type === 'uncached' && d.url) { delete cachedUrls[d.url]; renderDownload(); }
  if (d.type === 'list' && d.urls) {
    d.urls.forEach(function (u) { cachedUrls[u] = true; });
    renderDownload();
  }
}

function renderDownload() {
  var b = $('q-download'); if (!b) return;
  var url = data.audio && data.audio.url;
  if (url && cachedUrls[url]) { b.textContent = t('downloaded'); b.setAttribute('aria-pressed', 'true'); b.className = 'dhikr-switch on'; }
  else { b.textContent = t('download'); b.setAttribute('aria-pressed', 'false'); b.className = 'dhikr-switch'; }
}

function cacheCurrent() {
  if (!swReady) { showStatus(t('dlFail'), true); return; }
  if (!data.audio || !data.audio.url) { loadTrack(cacheCurrent); return; }
  showStatus(t('downloading'));
  swPost({ type: 'cache', url: data.audio.url });
}

function acquireWake() {
  if (!('wakeLock' in navigator) || wakeSentinel || !wakeWanted) return;
  try {
    navigator.wakeLock.request('screen').then(function (s) {
      wakeSentinel = s;
      s.addEventListener('release', function () { wakeSentinel = null; renderWake(); });
      renderWake();
    }).catch(function () {});
  } catch (e) {}
}
function releaseWake() {
  if (wakeSentinel) { try { wakeSentinel.release(); } catch (e) {} wakeSentinel = null; }
  renderWake();
}
function renderWake() {
  var b = $('q-wake'); if (!b) return;
  b.textContent = wakeSentinel ? t('wakeOn') : t('wakeOff');
  b.setAttribute('aria-pressed', wakeSentinel ? 'true' : 'false');
  b.className = 'dhikr-switch' + (wakeSentinel ? ' on' : '');
}
function playIfPaused() { if (el && !el.paused) return; playNow(); }

function playWhenReady() {
  if (!el) return;
  var my = sid;
  if (el.readyState >= 3) { playIfPaused(); return; }
  var done = false;
  var go = function () { if (done) return; done = true; el.removeEventListener('canplay', go); if (stale(my)) return; playIfPaused(); };
  el.addEventListener('canplay', go);
  setTimeout(go, 6000);
}

function resume() {
  if (!el) return;
  manualStop = false;
  newSession();
  if (!el.getAttribute('src')) {
    if (!trackSrc) return;
    var want = (stoppedAt != null) ? stoppedAt : el.currentTime;
    try { el.src = trackSrc; seekTo = want; el.load(); } catch (e) { return; }
  }
  var p = el.play(); if (p && p.catch) p.catch(function () {}); }

// A manual stop, from the page or from the lock screen: pause() on the one
// element, nothing else. The source stays, load() is never called, and the
// position is kept, so play() resumes from it. The session id moves on, so any
// ended event or verse transition already in flight is stale and cannot restart
// the recitation.
function pausePlayback() {
  manualStop = true;
  newSession();
  try { if (el) el.pause(); } catch (e) {}
  releaseWake();
  S.playing = false; S.stopAtEnd = false;
  setSession(false); renderPlayer();
  counterAudio(false);
}
// The automatic end of a session (ayah range, sleep timer, repeat count done).
// It pauses the same element the same way; the source is not removed either, so
// the listener can still resume by hand if they want to.
function finish(reason) {
  manualStop = true;
  newSession();
  releaseWake();
  try { el.volume = 1; } catch (e) {}
  try { if (el) el.pause(); } catch (e) {}
  S.playing = false; S.stopAtEnd = false;
  setSession(false); renderPlayer();
  counterAudio(false);
  if (reason) flash(t('finished'));
}
function stopAll(reason) { finish(reason); }
function repCount() { return S.repeat === 0 ? Infinity : S.repeat; }

// A verse/segment boundary. Called from the real ended event (file end) and from
// the media clock when the selected segment ends before the file does. Both
// paths carry the session id they started under, and a stop always wins.
function onSegmentEnd(my) {
  if (my != null && stale(my)) return;
  var v = S.cur;
  var key = v + '|' + S.ayahDone + '|' + S.groupDone;
  if (lastBoundary === key) return;
  lastBoundary = key;
  S.ayahDone++;
  if (S.stopAtEnd) return finish('manual');
  if (S.stops.minutes > 0 && S.playingMs >= S.stops.minutes * 60000) return finish('minutes');
  if (S.stops.ayah) return finish('ayah');
  if (S.mode === 'ayah') {
    if (S.ayahDone < repCount()) { playFrom(startOf(v), my); renderPlayer(); return; }
    S.ayahDone = 0;
    return advance(my);
  }
  return advance(my);
}

function advance(my) {
  if (S.cur < S.to) {
    S.cur++; S.ayahDone = 0;
    playFrom(startOf(S.cur), my);
    renderPlayer(); return;
  }
  S.groupDone++;
  if (S.stops.range) return finish('range');
  if (S.stops.surah && S.to >= (chapterInfo(S.chapter).count || 0)) return finish('surah');
  if (!S.stops.repeats) { S.groupDone = 0; S.cur = S.from; playFrom(startOf(S.cur), my); renderPlayer(); return; }
  if (S.mode === 'group' && S.groupDone < repCount()) { S.cur = S.from; S.ayahDone = 0; playFrom(startOf(S.cur), my); renderPlayer(); return; }
  return finish('done');
}

function skip(dir) {
  var v = S.cur + dir;
  if (v < S.from) v = S.from;
  if (v > S.to) v = S.to;
  S.cur = v; S.ayahDone = 0; lastBoundary = '';
  seek(startOf(v));
  if (S.playing) {
    manualStop = false; newSession();
    var p = el.play(); if (p && p.catch) p.catch(function () {});
  } else stoppedAt = startOf(v);
  renderPlayer();
}

// Move playback to a position inside the same track, for a transition that the
// ended event or the media clock asked for. A stop that landed first wins.
function playFrom(sec, my) {
  if (my != null && stale(my)) return;
  seek(sec);
  lastBoundary = '';
  manualStop = false;
  var p = el.play(); if (p && p.catch) p.catch(function () {});
}

var lastCt = 0, lastGoodCt = 0, FADE_MS = 10000;

function applyFade() {
  if (!el) return;
  var lim = S.stops.minutes;
  if (!lim) { if (el.volume !== 1) { try { el.volume = 1; } catch (e) {} } return; }
  var left = lim * 60000 - S.playingMs;
  var v = Math.max(0, Math.min(1, left <= 0 ? 0 : (left < FADE_MS ? left / FADE_MS : 1)));
  if (Math.abs((el.volume || 0) - v) > 0.02) { try { el.volume = v; } catch (e) {} }
}
// No interval drives playback any more: the element's timeupdate (media clock)
// and its real ended event are the only things that move it along.
function startTicker() {}
function stopTicker() {}

function savePos() {
  if (!el || !data.audio) return;
  store('pos.v1', { track: S.reciter + '_' + S.chapter, sec: el.currentTime, cur: S.cur, g: S.groupDone, a: S.ayahDone, at: Date.now() });
  lastPosSave = Date.now();
}

function tick() {
  if (!el || !data.audio || !S.playing) return;
  if (Date.now() - lastPosSave > 10000) savePos();
  var ct = el.currentTime, end = endOf(S.cur);
  // played time is counted from the media clock, so a suspended page or a
  // throttled timer never loses time and a pause never counts.
  if (ct > lastCt && ct - lastCt < 5) S.playingMs += (ct - lastCt) * 1000;
  lastCt = ct;
  if (ct > 0.5) lastGoodCt = ct;
  if (!hidden) { updateProgress(ct); setSessionPosition(false); }
  applyFade();
  // the sleep timer ends the session as soon as its time is up (the fade has
  // already brought the volume down), without waiting for the verse boundary.
  if (S.stops.minutes > 0 && S.playingMs >= S.stops.minutes * 60000) return finish('minutes');
  // The end of the selected segment. When the segment runs to the end of the
  // file the real ended event arrives and does this instead; this branch is for
  // a segment that stops short of it. Either way the session id is checked.
  if (end && ct >= end - 0.10 && !el.ended) return onSegmentEnd(sid);
}

var lastPosState = 0;
function setSessionPosition(force) {
  if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState || !el) return;
  var now = Date.now();
  if (!force && now - lastPosState < 1000) return;
  lastPosState = now;
  try {
    var d = el.duration;
    if (!isFinite(d) || d <= 0) return;
    var pos = Math.max(0, Math.min(el.currentTime || 0, d));
    navigator.mediaSession.setPositionState({ duration: d, position: pos, playbackRate: el.playbackRate || 1 });
  } catch (e) {}
}

function setSessionMeta() {
  if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
  var mk2 = S.chapter + '|' + S.cur + '|' + S.to + '|' + S.reciter + '|' + lang();
  if (mk2 === lastMetaKey) return;
  lastMetaKey = mk2;
  var ch = chapterInfo(S.chapter), r = reciterInfo(S.reciter);
  var name = lang() === 'ar' ? ch.ar : ch.en;
  var title = t('verseOf') + ' ' + S.cur + (S.to > S.from ? '–' + S.to : '');
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: 'سورة ' + name + ' · ' + title,
      artist: reciterLabel(r),
      album: 'مِسْبَحَة',
      artwork: [{ src: (window.MISBAHA_ASSETS || './') + 'icon-512.png', sizes: '512x512', type: 'image/png' }]
    });
  } catch (e) {}
}

function setSessionHandlers() {
  if (!('mediaSession' in navigator)) return;
  var ms = navigator.mediaSession;
  function h(name, fn) { try { ms.setActionHandler(name, fn); } catch (e) {} }
  // The Media Session drives this same element (design point 8): pause calls
  // pause() on it directly and play calls play() on it, so a lock-screen gesture
  // and the in-app button run the same code path. No second player is created
  // and no action ever removes the source.
  h('play', function () { playNow(); });
  h('pause', function () { pausePlayback(); });
  h('nexttrack', function () { skip(1); });
  h('previoustrack', function () { skip(-1); });
  h('seekto', function (d) { if (d && d.seekTime != null) { seek(d.seekTime); setSessionPosition(true); } });
  h('stop', function () { pausePlayback(); try { ms.playbackState = 'none'; } catch (e) {} });
}

// ---------- rendering ----------
function fmt(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }

function renderPlayer() {
  if (hidden) return;
  var ch = chapterInfo(S.chapter), r = reciterInfo(S.reciter);
  var ar = lang() === 'ar';
  $('q-surah-name').textContent = (ar ? 'سورة ' : 'Surah ') + (ar ? ch.ar : ch.en);
  $('q-reciter-name').textContent = (ar ? 'القارئ: ' : 'Reciter: ') + reciterLabel(r);
  var map = verses[S.chapter] || {};
  $('q-ayah-text').textContent = map[S.cur] || t('noVerse');
  var rangeLen = Math.max(1, S.to - S.from + 1);
  var bits = [];
  if (S.repeat === 0) {
    bits.push(t('repInf'));
  } else if (S.mode === 'ayah') {
    bits.push(t('ayahRep') + ' ' + Math.min(S.ayahDone + 1, S.repeat) + ' ' + t('of') + ' ' + S.repeat);
    bits.push(t('left') + ' ' + Math.max(0, S.repeat - S.ayahDone));
  } else {
    bits.push(t('rep') + ' ' + Math.min(S.groupDone + 1, S.repeat) + ' ' + t('of') + ' ' + S.repeat);
    bits.push(t('left') + ' ' + Math.max(0, S.repeat - S.groupDone - 1));
  }
  // say how big the whole surah is, so "verse 1 of 5" cannot be mistaken for the whole surah
  var surahLen = chapterInfo(S.chapter).count || 0;
  bits.push(t('verseOf') + ' ' + S.cur + (rangeLen > 1 ? ' ' + t('of') + ' ' + rangeLen : '') +
    (surahLen && rangeLen < surahLen ? ' · ' + surahLen + ' ' + t('ayahs') : ''));
  $('q-rep-info').textContent = bits.join(' · ');
  $('q-play').textContent = S.playing ? '❚❚' : '▶';
  $('q-play').setAttribute('aria-label', S.playing ? t('pause') : t('play'));
  setSessionMeta();
  renderDownload();
  updateProgress(el ? el.currentTime : 0);
}

function updateProgress(ct) {
  var t0 = startOf(S.from), t1 = endOf(S.to);
  var pct = (t1 > t0) ? Math.min(100, Math.max(0, ((ct - t0) / (t1 - t0)) * 100)) : 0;
  var fill = $('q-bar-fill'); if (fill) fill.style.width = pct + '%';
  if ($('q-cur')) $('q-cur').textContent = fmt(Math.max(0, ct - t0));
  if ($('q-dur')) $('q-dur').textContent = fmt(Math.max(0, t1 - t0));
}

var statusTimer = null;
function showStatus(msg, isError) {
  if (pageClosed) return;
  var s = $('q-status'); if (!s) return;
  s.textContent = msg; s.className = 'q-status show' + (isError ? ' err' : '');
  if (statusTimer) clearTimeout(statusTimer);
  if (!isError) statusTimer = setTimeout(hideStatus, 4000);
}
function hideStatus() { var s = $('q-status'); if (s) s.className = 'q-status'; }
function flash(msg) { showStatus(msg, false); }

function renderSurahs(filter) {
  var list = $('q-surah-list'); if (!list) return;
  list.replaceChildren();
  var q = (filter || '').trim().toLowerCase();
  var ar = lang() === 'ar';
  chapters.forEach(function (c) {
    var name = ar ? c.ar : c.en;
    if (q && name.toLowerCase().indexOf(q) < 0 && String(c.id).indexOf(q) < 0 && (c.en || '').toLowerCase().indexOf(q) < 0) return;
    var row = mk('div', 'q-row' + (c.id === S.chapter ? ' sel' : ''));
    row.dataset.chapter = String(c.id);
    row.dataset.count = String(c.count || 0);
    row.dataset.name = name;
    // The row is a plain container. The part that picks the surah is a real
    // button, so the download/listen buttons the offline module adds are
    // siblings and never nested inside another button.
    var pick = mk('button', 'q-row-pick');
    pick.type = 'button';
    pick.appendChild(mk('span', 'q-num', String(c.id)));
    var mid = mk('span', 'q-row-main');
    mid.appendChild(mk('span', 'q-row-title', name));
    mid.appendChild(mk('span', 'q-row-sub', c.count + ' ' + t('ayahs')));
    pick.appendChild(mid);
    pick.addEventListener('click', function () { pickSurah(c.id); });
    row.appendChild(pick);
    list.appendChild(row);
  });
  if (!list.children.length) list.appendChild(mk('div', 'q-empty', t('search')));
}

function renderReciters() {
  var list = $('q-reciters-list'); if (!list) return;
  list.replaceChildren();
  reciters.forEach(function (r) {
    var row = mk('button', 'q-row' + (r.id === S.reciter ? ' sel' : ''));
    row.type = 'button';
    row.appendChild(mk('span', 'q-row-title', reciterLabel(r)));
    if (r.id === S.reciter) row.appendChild(mk('span', 'q-check', '✓'));
    row.addEventListener('click', function () { pickReciter(r.id); });
    list.appendChild(row);
  });
}

function buildRangeUI() {
  var view = $('q-view-range');
  if (!view || view.querySelector('.q-rangefields')) return;
  var old = view.querySelector('.q-range');
  if (old) old.style.display = 'none';
  var anchor = $('q-range-count') || view.querySelector('.q-actions');
  var fields = mk('div', 'q-rangefields');
  ['from', 'to'].forEach(function (key) {
    var f = mk('button', 'q-field');
    f.type = 'button';
    f.id = 'q-' + key + '-field';
    f.appendChild(mk('span', 'q-field-k', t(key)));
    var v = mk('b', 'q-field-v', '1');
    v.id = 'q-' + key + '-label';
    f.appendChild(v);
    f.appendChild(mk('span', 'q-field-caret', '\u25be'));
    f.addEventListener('click', function (e) {
      e.stopPropagation();
      openStrip = openStrip === key ? null : key;
      renderRange();
    });
    fields.appendChild(f);
  });
  view.insertBefore(fields, anchor);
  var wrap = mk('div', 'q-stripwrap');
  wrap.id = 'q-strip-wrap';
  wrap.hidden = true;
  ['from', 'to'].forEach(function (key) {
    var st = mk('div', 'q-strip');
    st.id = 'q-' + key + '-strip';
    st.hidden = true;
    wrap.appendChild(st);
  });
  wrap.addEventListener('click', function (e) { e.stopPropagation(); });
  view.insertBefore(wrap, anchor);
}

function scrollToChip(strip, chip) {
  if (!strip || !chip) return;
  var cr = chip.getBoundingClientRect(), sr = strip.getBoundingClientRect();
  var delta = (cr.left - sr.left) - (strip.clientWidth - cr.width) / 2;
  strip.scrollLeft = strip.scrollLeft + delta;
}

function renderRange() {
  var count = chapterInfo(S.chapter).count || 0;
  buildRangeUI();
  if (!count) return;
  if (!(rangeFrom >= 1)) rangeFrom = 1;
  if (rangeTo < rangeFrom) rangeTo = rangeFrom;
  if (rangeTo > count) rangeTo = count;
  if (rangeFrom > count) rangeFrom = count;

  var wrap = $('q-strip-wrap');
  if (wrap) wrap.hidden = !openStrip;
  ['from', 'to'].forEach(function (key) {
    var f = $('q-' + key + '-field');
    if (f) f.classList.toggle('active', openStrip === key);
  });

  var fs = $('q-from-strip'), ts = $('q-to-strip');
  if (fs) { fs.replaceChildren(); fs.hidden = openStrip !== 'from'; }
  if (ts) { ts.replaceChildren(); ts.hidden = openStrip !== 'to'; }

  if (openStrip === 'from' && fs) {
    for (var i = 1; i <= count; i++) {
      var b = mk('button', 'q-num-chip' + (i === rangeFrom ? ' sel' : '') + (i >= rangeFrom && i <= rangeTo ? ' inrange' : ''), String(i));
      b.type = 'button';
      (function (n) {
        b.addEventListener('click', function () {
          rangeFrom = n;
          if (rangeTo < rangeFrom) rangeTo = rangeFrom;
          openStrip = null;
          renderRange();
        });
      })(i);
      fs.appendChild(b);
    }
    requestAnimationFrame(function () { scrollToChip(fs, fs.children[rangeFrom - 1]); });
  }
  if (openStrip === 'to' && ts) {
    for (var j = rangeFrom; j <= count; j++) {
      var c = mk('button', 'q-num-chip' + (j === rangeTo ? ' sel' : '') + (j <= rangeTo ? ' inrange' : ''), String(j));
      c.type = 'button';
      (function (n) {
        c.addEventListener('click', function () {
          rangeTo = n;
          openStrip = null;
          renderRange();
        });
      })(j);
      ts.appendChild(c);
    }
    requestAnimationFrame(function () { scrollToChip(ts, ts.children[rangeTo - rangeFrom]); });
  }
  if ($('q-from-label')) $('q-from-label').textContent = String(rangeFrom);
  if ($('q-to-label')) $('q-to-label').textContent = String(rangeTo);
  if ($('q-range-count')) $('q-range-count').textContent = (rangeTo - rangeFrom + 1) + ' / ' + count + ' ' + t('ayahs');
}

function renderRepeat() {
  var counts = [1, 3, 5, 10, 20];
  var box = $('q-counts'); if (box) {
    box.replaceChildren();
    counts.forEach(function (n) {
      var b = mk('button', 'chip' + (S.repeat === n ? ' active' : ''), String(n));
      b.type = 'button';
      b.addEventListener('click', function () { S.repeat = n; saveState(); renderRepeat(); renderPlayer(); });
      box.appendChild(b);
    });
    var inf = mk('button', 'chip' + (S.repeat === 0 ? ' active' : ''), '∞ ' + t('infinite'));
    inf.type = 'button';
    inf.addEventListener('click', function () { S.repeat = 0; S.mode = 'group'; saveState(); renderRepeat(); renderPlayer(); });
    box.appendChild(inf);
    var cb = mk('button', 'chip' + (S.repeat > 0 && counts.indexOf(S.repeat) < 0 ? ' active' : ''), t('custom'));
    cb.type = 'button';
    cb.addEventListener('click', function () {
      var v = parseInt(prompt(t('custom'), String(S.repeat)) || '', 10);
      if (v > 0 && v <= 999) { S.repeat = v; saveState(); renderRepeat(); renderPlayer(); }
    });
    box.appendChild(cb);
  }
  var mg = $('q-mode-group'), ma = $('q-mode-ayah');
  if (mg) mg.className = 'q-seg' + (S.mode === 'group' ? ' active' : '');
  if (ma) ma.className = 'q-seg' + (S.mode === 'ayah' ? ' active' : '');
  var map = { 'q-stop-ayah': 'ayah', 'q-stop-range': 'range', 'q-stop-surah': 'surah', 'q-stop-repeats': 'repeats' };
  Object.keys(map).forEach(function (id) {
    var b = $(id); if (!b) return;
    var on = !!S.stops[map[id]];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.className = 'set-row' + (on ? ' on' : '');
  });
  if ($('q-minutes')) $('q-minutes').value = S.stops.minutes || '';
}

function renderSessions() {
  var list = $('q-sessions-list'); if (!list) return;
  list.replaceChildren();
  var all = read('sessions.v1') || [];
  if (!all.length) { list.appendChild(mk('div', 'q-empty', t('noSessions'))); return; }
  all.forEach(function (s) {
    var row = mk('div', 'q-row');
    var mid = mk('span', 'q-row-main');
    mid.appendChild(mk('span', 'q-row-title', s.name));
    var ch = chapterInfo(s.chapter);
    mid.appendChild(mk('span', 'q-row-sub', (lang() === 'ar' ? ch.ar : ch.en) + ' · ' + s.from + '–' + s.to + ' · ' + s.repeat + '×'));
    row.appendChild(mid);
    var play = mk('button', 'chip', t('playSession')); play.type = 'button';
    play.addEventListener('click', function () { startSession(s); });
    var edit = mk('button', 'chip', t('editSession')); edit.type = 'button';
    edit.addEventListener('click', function () { applySession(s, false); });
    row.appendChild(edit);
    var del = mk('button', 'chip', t('del')); del.type = 'button';
    del.addEventListener('click', function () {
      if (!confirm(t('delConfirm'))) return;
      var rest = (read('sessions.v1') || []).filter(function (x) { return x.id !== s.id; });
      store('sessions.v1', rest); renderSessions();
    });
    row.appendChild(play); row.appendChild(del);
    list.appendChild(row);
  });
}

// ---------- actions ----------
var VIEWS = ['player', 'surahs', 'reciters', 'range', 'repeat', 'sessions', 'sleep'];

function openView(name) {
  if (VIEWS.indexOf(name) >= 0) store('view.v1', name);
  ['player', 'surahs', 'reciters', 'range', 'repeat', 'sessions', 'sleep'].forEach(function (v) {
    var n = $('q-view-' + v);
    if (n) n.className = 'q-view' + (v === name ? ' active' : '');
  });
  var body = $('q-body'); if (body) body.scrollTop = 0;
  if (name !== 'range' && openStrip) { openStrip = null; renderRange(); }
  hideStatus();
}

function pickSurah(id) {
  var c = chapterInfo(id);
  S.chapter = id; S.from = 1; S.to = c.count || 1; rangeFrom = 1; rangeTo = S.to; S.cur = 1;
  S.ayahDone = 0; S.groupDone = 0; S.playingMs = 0; lastBoundary = '';
  ready = false; pendingSeek = null; seekTo = startOf(S.from); wantPlay = true; saveState();
  renderSurahs(''); renderRange(); renderPlayer(); openView('player');
  loadTrack();
}

function pickReciter(id) {
  var was = S.playing;
  S.reciter = id; ready = false; pendingSeek = null; seekTo = startOf(S.cur); data.audio = null; lastBoundary = '';
  wantPlay = was;
  saveState(); renderReciters(); renderPlayer(); openView('player');
  loadTrack();
}

function applyRange() {
  var c = chapterInfo(S.chapter).count || 0;
  var f = rangeFrom, to = rangeTo;
  if (!(f >= 1)) f = 1;
  if (!(to >= f)) to = f;
  if (c && to > c) to = c;
  if (c && f > c) f = c;
  S.from = f; S.to = to; rangeFrom = f; rangeTo = to; S.cur = f; pendingSeek = null; S.ayahDone = 0; S.groupDone = 0; S.playingMs = 0; lastBoundary = '';
  saveState(); renderPlayer(); openView('player');
  seekTo = startOf(f);
  if (ready) { applySeekTo(); if (S.playing) resume(); }
}

function saveSession() {
  var name = ($('q-session-name').value || '').trim();
  if (!name) {
    var ch = chapterInfo(S.chapter);
    name = (lang() === 'ar' ? 'سورة ' : 'Surah ') + (lang() === 'ar' ? ch.ar : ch.en);
  }
  var all = read('sessions.v1') || [];
  all.unshift({
    id: 's' + Date.now(), name: name, chapter: S.chapter, from: S.from, to: S.to,
    reciter: S.reciter, mode: S.mode, repeat: S.repeat,
    stops: JSON.parse(JSON.stringify(S.stops)), created: Date.now()
  });
  store('sessions.v1', all.slice(0, 50));
  $('q-session-name').value = '';
  renderSessions(); flash(t('saved'));
}

function applySession(s, autoplay) {
  S.chapter = s.chapter; S.from = s.from; S.to = s.to; rangeFrom = s.from; rangeTo = s.to; S.reciter = s.reciter;
  S.mode = s.mode || 'group'; S.repeat = s.repeat || 1;
  S.stops = Object.assign({ ayah: false, range: false, surah: false, repeats: true, minutes: 0 }, s.stops || {});
  S.cur = s.from; S.ayahDone = 0; S.groupDone = 0; S.playingMs = 0; lastBoundary = '';
  ready = false; saveState(); renderPlayer(); openView('player');
  // stop the outgoing surah and ask for playback once the new track's URL lands
  if (el && !el.paused) { try { el.pause(); } catch (e) {} }
  wantPlay = !!autoplay;
  loadTrack(function () { if (autoplay) playIfPaused(); });
}

function startSession(s) { applySession(s, true); }

function startSleep() {
  S.stopAtEnd = false; saveState();
  renderPlayer(); openView('player');
  loadTrack(playWhenReady);
}

// ---------- strings ----------
function applyStrings() {
  var ar = lang() === 'ar';
  var map = {
    'q-heading': 'title', 'q-tab-surahs': 'surahs', 'q-tab-reciter': 'reciter',
    'q-tab-range': 'ayat', 'q-tab-repeat': 'repeat', 'q-tab-sessions': 'sessions',
    'q-tab-sleep': 'sleep', 'q-t-search': 'search', 'q-h-surahs': 'pickSurah',
    'q-h-reciters': 'pickReciter', 'q-h-range': 'rangeTitle', 'q-h-repeat': 'repeatTitle',
    'q-h-sessions': 'sessions', 'q-h-sleep': 'sleep', 'q-whole': 'wholeSurah',
    'q-apply-range': 'apply', 'q-mode-group': 'repeatGroup', 'q-mode-ayah': 'repeatAyah',
    'q-stop-ayah': 'stopAfterAyah', 'q-stop-range': 'stopAfterRange',
    'q-stop-surah': 'stopAfterSurah', 'q-stop-repeats': 'stopAfterRepeats',
    'q-stop-minutes': 'stopAfterMinutes', 'q-stop-now': 'stopNow',
    'q-save-session': 'saveSession', 'q-sleep-start': 'sleepStart', 'q-sleep-note': 'sleepNote',
    'q-credit': 'credit', 'q-entry-label': 'title', 'q-entry-sub': 'listen',
    // the section's own tabs and toolbar (these had no keys, so English mode
    // left them in Arabic)
    'q-open-surahs': 'surahs', 'q-open-range': 'ayat', 'q-open-reciter': 'reciter',
    'q-open-repeat': 'repeat', 'q-open-sleep': 'sleep', 'q-open-sessions': 'sessions',
    'q-h-repeat-count': 'repeatCountLabel', 'q-h-stop': 'stopTitle',
    'qo-dl': 'dlOffline', 'qo-mgr': 'loadedQuran'
  };
  Object.keys(map).forEach(function (id) {
    var n = $(id); if (n) n.textContent = t(map[id]);
  });
  if ($('q-session-name')) $('q-session-name').placeholder = t('sessionName');
  if ($('q-search')) $('q-search').placeholder = t('search');
  if ($('q-minutes')) $('q-minutes').placeholder = t('minutes');
  if ($('q-retry') && !$('q-retry').hidden) $('q-retry').textContent = t('retry');
  var pre = $('q-sleep-presets');
  if (pre && pre.children.length) {
    var labels = [15, 30, 45, 60].map(function (m) { return m + ' ' + t('minuteShort'); }).concat([t('sleepNoTimer')]);
    Array.prototype.forEach.call(pre.children, function (b, i) { if (labels[i]) b.textContent = labels[i]; });
  }
  var page = $('quran-page');
  if (page) { page.dir = ar ? 'rtl' : 'ltr'; page.lang = ar ? 'ar' : 'en'; }
  $('q-ayah-text').dir = 'rtl';
  $('q-ayah-text').lang = 'ar';
  // the wake-lock, download and retry labels are built in JS, so they need the
  // new language too
  renderWake(); renderDownload(); showRetry(!$('q-retry') || !$('q-retry').hidden);
  // the offline module owns its own labels; let it re-read the language
  try { if (window.MisbahaOffline && window.MisbahaOffline.refreshLabels) window.MisbahaOffline.refreshLabels(); } catch (e) {}
  // the player's step arrows follow the reading direction
  if ($('q-prev')) $('q-prev').textContent = ar ? '\u203a' : '\u2039';
  if ($('q-next')) $('q-next').textContent = ar ? '\u2039' : '\u203a';
  renderSurahs($('q-search') ? $('q-search').value : '');
  renderReciters(); renderRange(); renderRepeat(); renderSessions(); renderPlayer();
}

// ---------- open / close ----------
function open() {
  var root = $('root');
  if (!root) return;
  unlock();
  store('open.v1', true);
  document.body.classList.add('q-open-lock');
  pageClosed = false;
  root.classList.add('quran-open');
  $('quran-page').setAttribute('aria-hidden', 'false');
  if (!window.__quranInit) init();
  else applyStrings();
}
var pageClosed = false;
function close() {
  var root = $('root');
  if (!root) return;
  savePos();
  store('open.v1', false);
  document.body.classList.remove('q-open-lock');
  pageClosed = true;
  hideStatus();
  root.classList.remove('quran-open');
  $('quran-page').setAttribute('aria-hidden', 'true');
}

// ---------- init ----------
function renderBuild() {
  var b = document.getElementById('q-build');
  if (!b) return;
  b.textContent = BUILD;
  b.setAttribute('data-build', BUILD);
  b.setAttribute('title', BUILD);
}
function init() {
  window.__quranInit = true;
  loadState();
  rangeFrom = S.from || 1;
  rangeTo = S.to || S.from || 1;
  ensureEl();
  setSessionHandlers();
  renderBuild();

  $('q-play').addEventListener('click', function () {
    // The tap is the gesture; unlock() is only for opening the section and it
    // never runs again once a track is loaded (see unlock).
    // one code path for both the on-screen button and the lock-screen controls
    if (el && !el.paused && (el.currentSrc || el.src || '').indexOf('data:') !== 0) { pausePlayback(); return; }
    playNow();
  });
  $('q-prev').addEventListener('click', function () { skip(-1); });
  $('q-next').addEventListener('click', function () { skip(1); });
  if (!$('q-retry')) {
    var st = $('q-status');
    if (st && st.parentNode) {
      var rbtn = mk('button', 'dhikr-switch', t('retry'));
      rbtn.type = 'button';
      rbtn.id = 'q-retry';
      rbtn.hidden = true;
      rbtn.style.margin = '0 auto 6px';
      st.parentNode.insertBefore(rbtn, st.nextSibling);
    }
  }
  var acts = $('q-more') || document.querySelector('#q-view-player .q-actions');
  if (acts && !$('q-download')) {
    var dl = mk('button', 'dhikr-switch', t('download'));
    dl.type = 'button'; dl.id = 'q-download';
    dl.addEventListener('click', function () { cacheCurrent(); });
    acts.appendChild(dl);
    if ('wakeLock' in navigator) {
      var wk = mk('button', 'dhikr-switch', t('wakeOff'));
      wk.type = 'button'; wk.id = 'q-wake';
      wk.addEventListener('click', function () {
        wakeWanted = !wakeWanted;
        if (!wakeWanted) releaseWake(); else if (S.playing) acquireWake();
        renderWake();
      });
      acts.appendChild(wk);
    }
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
    navigator.serviceWorker.register('./quran-sw.js').then(function (r) {
      swReady = r;
      return navigator.serviceWorker.ready;
    }).then(function (r) {
      swReady = r;
      navigator.serviceWorker.addEventListener('message', onSwMsg);
      swPost({ type: 'list' });
    }).catch(function () {});
  }
  var rb = $('q-retry');
  if (rb) rb.addEventListener('click', function () { autoRetries = 0; recover(); });
  $('q-close').addEventListener('click', function () {
    var sub = ['surahs', 'reciters', 'range', 'repeat', 'sessions', 'sleep'].some(function (v) {
      var n = $('q-view-' + v); return n && n.classList.contains('active');
    });
    if (sub) { hideStatus(); openView('player'); } else { close(); }
  });
  $('q-open-surahs').addEventListener('click', function () { openView('surahs'); });
  $('q-open-reciter').addEventListener('click', function () { openView('reciters'); });
  $('q-open-range').addEventListener('click', function () { openView('range'); });
  document.addEventListener('click', function (e) {
    if (!openStrip) return;
    if (e.target && e.target.closest && e.target.closest('.q-rangefields, #q-strip-wrap')) return;
    openStrip = null;
    renderRange();
  });
  $('q-open-repeat').addEventListener('click', function () { openView('repeat'); });
  $('q-open-sessions').addEventListener('click', function () { openView('sessions'); });
  $('q-open-sleep').addEventListener('click', function () { openView('sleep'); });
  ['surahs', 'reciters', 'range', 'repeat', 'sessions', 'sleep'].forEach(function (v) {
    var b = $('q-back-' + v);
    if (b) b.addEventListener('click', function () { openView('player'); });
  });
  $('q-search').addEventListener('input', function (e) { renderSurahs(e.target.value); });
  $('q-whole').addEventListener('click', function () {
    var c = chapterInfo(S.chapter).count || 0;
    rangeFrom = 1; rangeTo = c || 1;
    S.from = 1; S.to = c || 1;
    renderRange(); applyRange();
  });
  $('q-apply-range').addEventListener('click', applyRange);
  $('q-mode-group').addEventListener('click', function () { S.mode = 'group'; saveState(); renderRepeat(); renderPlayer(); });
  $('q-mode-ayah').addEventListener('click', function () { S.mode = 'ayah'; saveState(); renderRepeat(); renderPlayer(); });
  ['q-stop-ayah:ayah', 'q-stop-range:range', 'q-stop-surah:surah', 'q-stop-repeats:repeats'].forEach(function (pair) {
    var id = pair.split(':')[0], key = pair.split(':')[1];
    var b = $(id);
    if (b) b.addEventListener('click', function () { S.stops[key] = !S.stops[key]; saveState(); renderRepeat(); });
  });
  $('q-minutes').addEventListener('input', function (e) {
    var v = parseInt(e.target.value, 10);
    S.stops.minutes = (v > 0 && v <= 600) ? v : 0;
    saveState();
  });
  $('q-stop-now').addEventListener('click', function () {
    if (S.playing) { S.stopAtEnd = true; flash(t('stopNow')); } else { finish(); }
  });
  $('q-save-session').addEventListener('click', saveSession);
  $('q-sleep-start').addEventListener('click', startSleep);
  var presets = $('q-sleep-presets');
  if (!presets) {
    var sleepBtn = $('q-sleep-start');
    if (sleepBtn && sleepBtn.parentNode) {
      presets = mk('div', 'q-counts');
      presets.id = 'q-sleep-presets';
      presets.style.justifyContent = 'center';
      sleepBtn.parentNode.insertBefore(presets, sleepBtn);
    }
  }
  if (presets) {
    [15, 30, 45, 60].forEach(function (m) {
      var b = mk('button', 'chip', m + ' ' + t('minuteShort'));
      b.type = 'button';
      b.addEventListener('click', function () { S.stops.minutes = m; saveState(); renderRepeat(); startSleep(); });
      presets.appendChild(b);
    });
    var nb = mk('button', 'chip', t('sleepNoTimer'));
    nb.type = 'button';
    nb.addEventListener('click', function () { S.stops.minutes = 0; saveState(); renderRepeat(); startSleep(); });
    presets.appendChild(nb);
  }

  document.addEventListener('visibilitychange', function () {
    hidden = document.hidden;
    if (hidden) {
      savePos();
      stopTicker();                 // nothing to redraw while the page is hidden
      return;
    }
    // The platform may have started or stopped playback from the lock screen
    // while the page was hidden, and its events can arrive late: take the
    // element as the truth before drawing anything.
    if (el && el.dataset.track) {
      var live = !el.paused;
      if (live !== !!S.playing) { S.playing = live; setSession(live); }
      if (live) manualStop = false;
    }
    if (S.playing) { startTicker(); setSessionPosition(true); }
    renderPlayer();
  });

  var saved = read('pos.v1');
  if (saved && saved.track === (S.reciter + '_' + S.chapter) && saved.sec > 1) {
    S.cur = saved.cur || S.cur;
    S.groupDone = saved.g || 0;
    S.ayahDone = saved.a || 0;
    pendingSeek = saved.sec;
  }
  applyStrings();
  Promise.all([loadChapters(), loadReciters()]).then(function () {
    renderSurahs($('q-search') ? $('q-search').value : '');
    renderReciters(); renderRange(); renderPlayer();
    return loadVerses(S.chapter);
  }).then(function () { renderPlayer(); }).catch(function () { showStatus(t('dataErr'), true); });
}

function restoreOnLoad() {
  // الموضع محفوظ على هذا الجهاز فقط: يرجعه لمكان ما وقف، حتى بعد إغلاق الموقع.
  // الزائر الجديد ليس عنده أي حالة محفوظة، فيبدأ من صفحة نظيفة.
  if (read('open.v1') !== true) return;
  var v = read('view.v1');
  var saved = VIEWS.indexOf(v) >= 0 ? v : 'player';
  open();
  if (saved !== 'player') openView(saved);
}

function bindEntry() {
  // the site language can change while the section is open
  document.addEventListener('misbaha:lang', function () { if (window.__quranInit) applyStrings(); });
  var b = $('btn-quran');
  if (b) b.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('root') && $('root').classList.contains('quran-open')) close();
  });
}
function boot() { bindEntry(); restoreOnLoad(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

window.MisbahaQuran = {
  open: open, close: close, state: S, info: info, playDownloaded: playDownloaded,
  lang: lang,          // the offline module reads this so its own labels follow the site language
  audioEl: function () { return el; },
  debug: function () {
    return { sid: sid, manualStop: manualStop, playing: S.playing, cur: S.cur, ayahDone: S.ayahDone,
      groupDone: S.groupDone, stoppedAt: stoppedAt, stopAtEnd: S.stopAtEnd,
      ct: el ? el.currentTime : null, paused: el ? el.paused : null, ended: el ? el.ended : null,
      src: el ? (el.getAttribute('src') || '').slice(-40) : '' };
  },
  audioFor: function (r, ch) { return loadAudio(r, ch); },
  listen: function (id) { pickSurah(id); },
  surahInfo: function (id) { var c = chapterInfo(id); return { id: id, ar: c.ar, en: c.en, count: c.count || 0 }; }
};
})();
