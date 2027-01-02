/* مِسْبَحَة — شرح متحرك للزيارة الأولى.
   خفيف بالكامل: لا فيديو ولا صور، فقط عناصر تُبنى هنا وتُحرَّك بـCSS.
   يظهر مرة واحدة (يُحفظ الإغلاق محليًا)، وقابل لإعادة الفتح من القائمة. */
(function () {
  'use strict';
  var KEY = 'misbaha.tour.v1';
  var en = function () { return document.documentElement.lang === 'en'; };
  var box = null, idx = 0, timer = null, counterEl = null, raf = null;

  var STEPS = [
    {
      title: function () { return en() ? 'Start your istighfar' : 'ابدأ استغفارك'; },
      text: function () { return en() ? 'Tap the circle and every tap counts. Pick your dhikr and goal, and continue where you stopped.' : 'اضغط الدائرة وكل ضغطة تُحسب. تختار ذكرك وهدفك، وتكمل من حيث توقّفت.'; },
      stage: function () {
        return '<div class="mbt-ring"><svg viewBox="0 0 104 104"><circle class="trk" cx="52" cy="52" r="46"></circle><circle class="arc" cx="52" cy="52" r="46"></circle></svg><b data-count>0</b></div>';
      }
    },
    {
      title: function () { return en() ? 'Your daily awrad' : 'أورادك اليومية'; },
      text: function () { return en() ? 'Set your daily wird and follow your progress day by day.' : 'حدّد وردك اليومي وتابع تقدّمك يومًا بيوم.'; },
      stage: function () {
        var t = en() ? ['Morning', 'Evening', 'Night'] : ['الصباح', 'المساء', 'الليل'];
        return '<div class="mbt-rows">' + t.map(function (n) { return '<div>' + n + '<span>✓</span></div>'; }).join('') + '</div>';
      }
    },
    {
      title: function () { return en() ? 'Istighfar together' : 'استغفر مع أصحابك'; },
      text: function () { return en() ? 'Create a group, share the invite code, and watch the total together.' : 'أنشئ مجموعة، أرسل رمز الدعوة، وشاهدوا المجموع معًا.'; },
      stage: function () {
        var total = en() ? 'group istighfar today' : 'استغفار المجموعة اليوم';
        return '<div class="mbt-group"><div class="mbt-chips"><i>م</i><i>س</i><i>خ</i></div><div class="mbt-total" data-count>0<small>' + total + '</small></div></div>';
      }
    },
    {
      title: function () { return en() ? 'Listen to the Quran with the screen locked' : 'استمع للقرآن مع قفل الشاشة'; },
      text: function () { return en() ? 'Twelve reciters, any surah or verse range, with the repeat you choose.' : 'اثنا عشر قارئًا، اختيار السورة والآيات، وتكرار تختاره أنت.'; },
      stage: function () {
        var bars = '';
        for (var i = 0; i < 12; i++) bars += '<b style="animation-delay:' + (i * 0.07).toFixed(2) + 's"></b>';
        return '<div class="mbt-play"><i>▶</i><div class="mbt-wave">' + bars + '</div></div>';
      }
    }
  ];

  function build() {
    box = document.createElement('div');
    box.className = 'mbt';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="mbt-card"><div class="mbt-stage"></div>' +
      '<h2 class="mbt-title"></h2><p class="mbt-text"></p>' +
      '<div class="mbt-dots"></div><div class="mbt-actions">' +
      '<button type="button" class="mbt-next"></button>' +
      '<button type="button" class="mbt-skip"></button></div></div>';
    (document.querySelector('.misbaha') || document.body).appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) finish(); });
    box.querySelector('.mbt-next').addEventListener('click', next);
    box.querySelector('.mbt-skip').addEventListener('click', finish);
    document.addEventListener('keydown', function (e) {
      if (!box || !box.classList.contains('on')) return;
      if (e.key === 'Escape') finish();
    });
  }

  function paint() {
    var s = STEPS[idx];
    box.querySelector('.mbt-stage').innerHTML = s.stage();
    box.querySelector('.mbt-title').textContent = s.title();
    box.querySelector('.mbt-text').textContent = s.text();
    var dots = '';
    for (var i = 0; i < STEPS.length; i++) dots += '<i' + (i === idx ? ' class="on"' : '') + '></i>';
    box.querySelector('.mbt-dots').innerHTML = dots;
    box.querySelector('.mbt-next').textContent = idx === STEPS.length - 1 ? (en() ? 'Start' : 'ابدأ') : (en() ? 'Next' : 'التالي');
    box.querySelector('.mbt-skip').textContent = en() ? 'Skip' : 'تخطّي';
    countUp(box.querySelector('[data-count]'), idx === 2 ? 120 : 33);
    var b = box.querySelector('.mbt-next');
    if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }

  function countUp(el, to) {
    if (!el) return;
    if (raf) cancelAnimationFrame(raf);
    var start = null, dur = 1100, from = 0;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.firstChild.nodeValue = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    }
    el.firstChild.nodeValue = '0';
    raf = requestAnimationFrame(step);
  }

  function next() {
    if (idx < STEPS.length - 1) { idx++; paint(); } else finish();
  }

  function finish() {
    try { localStorage.setItem(KEY, 'done'); } catch (e) {}
    if (box) box.classList.remove('on');
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function start(force) {
    if (!box) build();
    if (!force) {
      var seen = null;
      try { seen = localStorage.getItem(KEY); } catch (e) {}
      if (seen === 'done') return;
    }
    idx = 0;
    paint();
    box.classList.add('on');
  }

  window.MisbahaTour = { start: start, finish: finish };

  function autoStart() {
    if (document.body.getAttribute('data-tour') === 'off') return;
    timer = setTimeout(function () { start(false); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoStart);
  else autoStart();
})();
