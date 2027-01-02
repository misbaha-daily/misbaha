/* مِسْبَحَة — أسئلة عن الاستغفار: أجوبة مختصرة بمصادرها.
   النصوص منقولة حرفيًا من sunnah.com و quran.com (الرسم العثماني). */
(function () {
  'use strict';
  var AR = function () { return (document.documentElement.lang || 'ar').indexOf('ar') === 0; };
  var T = function (ar, en) { return AR() ? ar : en; };
  var DATA = [
  {
    "q_ar": "كم مرة كان النبي صلى الله عليه وسلم يستغفر في اليوم؟",
    "q_en": "How often did the Prophet (peace be upon him) seek forgiveness in a day?",
    "a_ar": "ورد أنه صلى الله عليه وسلم يستغفر الله مئة مرة في اليوم، وورد أيضًا أكثر من سبعين مرة. ولهذا جعلنا الهدف الافتراضي في العدّاد ١٠٠.",
    "a_en": "It is reported that he (peace be upon him) sought Allah’s forgiveness a hundred times a day, and also more than seventy times. That is why the counter’s default goal is 100.",
    "ev": [
      {
        "ar": "إِنَّهُ لَيُغَانُ عَلَى قَلْبِي وَإِنِّي لأَسْتَغْفِرُ اللَّهَ فِي الْيَوْمِ مِائَةَ مَرَّةٍ",
        "en": "There is (at times) some sort of shade upon my heart, and I seek forgiveness from Allah a hundred times a day.",
        "ref_ar": "صحيح مسلم ٢٧٠٢",
        "ref_en": "Sahih Muslim 2702a",
        "url": "https://sunnah.com/muslim:2702"
      },
      {
        "ar": "وَاللَّهِ إِنِّي لأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً",
        "en": "By Allah! I ask for forgiveness from Allah and turn to Him in repentance more than seventy times a day.",
        "ref_ar": "صحيح البخاري ٦٣٠٧",
        "ref_en": "Sahih al-Bukhari 6307",
        "url": "https://sunnah.com/bukhari:6307"
      }
    ]
  },
  {
    "q_ar": "هل يُشترط عدد معيّن للاستغفار؟",
    "q_en": "Is a specific number required?",
    "a_ar": "لم نجد في هذين النصّين عددًا إلزاميًا؛ جاء بيانًا لفعله صلى الله عليه وسلم. والهدف في العدّاد اختيارُك أنت، لا شرط.",
    "a_en": "These two texts give no obligatory number; they describe what he (peace be upon him) did. The counter’s goal is your own choice, not a condition.",
    "ev": [
      {
        "ar": "إِنَّهُ لَيُغَانُ عَلَى قَلْبِي وَإِنِّي لأَسْتَغْفِرُ اللَّهَ فِي الْيَوْمِ مِائَةَ مَرَّةٍ",
        "en": "There is (at times) some sort of shade upon my heart, and I seek forgiveness from Allah a hundred times a day.",
        "ref_ar": "صحيح مسلم ٢٧٠٢",
        "ref_en": "Sahih Muslim 2702a",
        "url": "https://sunnah.com/muslim:2702"
      }
    ]
  },
  {
    "q_ar": "أذنبت ذنبًا كبيرًا، هل لي من استغفار؟",
    "q_en": "I have sinned greatly — is there forgiveness for me?",
    "a_ar": "نعم، والآية صريحة في النهي عن اليأس من رحمة الله.",
    "a_en": "Yes. The verse is explicit in forbidding despair of Allah’s mercy.",
    "ev": [
      {
        "ar": "۞ قُلْ يَٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا ۚ إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ",
        "en": "Say, \"O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.\"",
        "ref_ar": "القرآن الكريم — الزمر ٣٩:٥٣",
        "ref_en": "Qur’an — Az-Zumar 39:53",
        "url": "https://quran.com/39/53"
      }
    ]
  },
  {
    "q_ar": "هل للاستغفار أثر في الرزق؟",
    "q_en": "Does istighfar have an effect on provision?",
    "a_ar": "في قول نوح عليه السلام لقومه وعدٌ من الله لمن استغفر: مطرٌ ومالٌ وبنون وجنّات وأنهار.",
    "a_en": "In Nuh’s words to his people there is a promise from Allah to those who seek forgiveness: rain, wealth, children, gardens and rivers.",
    "ev": [
      {
        "ar": "فَقُلْتُ ٱسْتَغْفِرُوا۟ رَبَّكُمْ إِنَّهُۥ كَانَ غَفَّارًۭا يُرْسِلِ ٱلسَّمَآءَ عَلَيْكُم مِّدْرَارًۭا وَيُمْدِدْكُم بِأَمْوَٰلٍۢ وَبَنِينَ وَيَجْعَل لَّكُمْ جَنَّٰتٍۢ وَيَجْعَل لَّكُمْ أَنْهَٰرًۭا",
        "en": "And said, 'Ask forgiveness of your Lord. Indeed, He is ever a Perpetual Forgiver. He will send [rain from] the sky upon you in [continuing] showers And give you increase in wealth and children and provide for you gardens and provide for you rivers.",
        "ref_ar": "القرآن الكريم — نوح ٧١:١٠–١٢",
        "ref_en": "Qur’an — Nuh 71:10–12",
        "url": "https://quran.com/71/10"
      }
    ]
  }
];
  var box = null;

  function build() {
    if (box) return box;
    box = document.createElement('section');
    box.className = 'qa-page';
    box.id = 'qa-page';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-hidden', 'true');
    var root = document.querySelector('.misbaha') || document.body;
    root.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    return box;
  }

  function paint() {
    if (!box) return;
    var h = '<div class="qa-head"><h2>' + T('أسئلة عن الاستغفار', 'Questions about istighfar') +
            '</h2><button type="button" class="icon-btn qa-close" aria-label="' + T('إغلاق', 'Close') + '">✕</button></div>' +
            '<div class="qa-body"><p class="qa-intro">' +
            T('أجوبة مختصرة، وكل نصّ منقول كما ورد في مصدره.', 'Short answers; every text is quoted exactly as it appears in its source.') + '</p>';
    DATA.forEach(function (d) {
      h += '<article class="qa-card"><h3>' + T(d.q_ar, d.q_en) + '</h3><p>' + T(d.a_ar, d.a_en) + '</p>';
      d.ev.forEach(function (e) {
        h += '<blockquote class="qa-ev"><div class="qa-ar">' + e.ar + '</div><div class="qa-en">' + e.en + '</div>' +
             '<a class="qa-src" href="' + e.url + '" target="_blank" rel="noopener">' + T(e.ref_ar, e.ref_en) + '</a></blockquote>';
      });
      h += '</article>';
    });
    h += '<p class="qa-foot">' + T('النصوص من sunnah.com و quran.com.', 'Texts from sunnah.com and quran.com.') + '</p></div>';
    box.innerHTML = h;
    box.querySelector('.qa-close').addEventListener('click', close);
  }

  function open() {
    build(); paint();
    box.setAttribute('aria-hidden', 'false');
    document.querySelector('.misbaha').classList.add('qa-open');
    var c = box.querySelector('.qa-close'); if (c) try { c.focus({ preventScroll: true }); } catch (e) {}
  }
  function close() {
    if (!box) return;
    box.setAttribute('aria-hidden', 'true');
    document.querySelector('.misbaha').classList.remove('qa-open');
  }
  window.MisbahaQA = { open: open, close: close };
  new MutationObserver(function () { if (box && box.getAttribute('aria-hidden') === 'false') paint(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
})();
