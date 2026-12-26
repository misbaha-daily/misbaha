/* مِسْبَحَة — سجلّ القرّاء (reciter registry)
   The reciter list is kept here, separate from whatever serves the audio. The
   player asks this file two things: who the reciters are, and how to get a
   surah's audio for a reciter. Swapping or adding an audio source, or adding a
   reciter, is an edit to this file only: the player, the design and the repeat
   logic do not change.

   ADDING A RECITER: append an entry to `list` with a unique `id`, its Arabic and
   English names, an optional style, and its id in each provider under `ids`.
   If the new reciter exists only on one provider, leave the other out; the
   player skips a reciter that the active provider cannot serve.

   ADDING A SOURCE: add a provider below with a `url(reciter, chapter)` and a
   `normalize(json)` that returns { url, segments: [{verse, from, to}] }. Then set
   `provider` to its key. Credentials never belong here: a source that needs a
   secret is called through our own small proxy, which holds the secret. */
(function () {
  'use strict';
  var REG = {
    version: 2,
    // 'legacy' is the current public endpoint. 'proxy' is the Quran Foundation
    // gateway reached through our own server-side proxy (no secret in the
    // browser); it is switched on by setting window.MISBAHA_AUDIO_PROXY.
    provider: 'legacy',
    providers: {
      legacy: {
        url: function (r, ch) {
          return 'https://api.quran.com/api/v4/chapter_recitations/' + r + '/' + ch + '?segments=true';
        },
        normalize: function (j) {
          var f = (j && j.audio_file) || {};
          if (!f.audio_url) return null;
          return {
            url: f.audio_url,
            segments: (f.timestamps || []).map(function (x) {
              return { verse: parseInt(String(x.verse_key).split(':')[1], 10), from: x.timestamp_from, to: x.timestamp_to };
            })
          };
        }
      },
      proxy: {
        url: function (r, ch) {
          return (window.MISBAHA_AUDIO_PROXY || '') + '/chapter/' + r + '/' + ch;
        },
        normalize: function (j) {
          if (!j || !j.url) return null;
          return { url: j.url, segments: j.segments || [] };
        }
      }
    },
    list: [
      { id: 8,  ar: 'محمد صديق المنشاوي', en: 'Mohamed Siddiq al-Minshawi', style: 'Mujawwad', ids: { legacy: 8 } },
      { id: 2,  ar: 'عبد الباسط عبد الصمد', en: 'AbdulBaset AbdulSamad', style: 'Murattal', ids: { legacy: 2 } },
      { id: 1,  ar: 'عبد الباسط عبد الصمد', en: 'AbdulBaset AbdulSamad', style: 'Mujawwad', ids: { legacy: 1 } },
      { id: 4,  ar: 'أبو بكر الشاطرى', en: 'Abu Bakr al-Shatri', style: '', ids: { legacy: 4 } },
      { id: 5,  ar: 'هاني الرفاعي', en: 'Hani ar-Rifai', style: '', ids: { legacy: 5 } },
      { id: 12, ar: 'محمود خليل الحصري', en: 'Mahmoud Khalil Al-Husary', style: 'Muallim', ids: { legacy: 12 } },
      { id: 6,  ar: 'محمود خليل الحصري', en: 'Mahmoud Khalil Al-Husary', style: '', ids: { legacy: 6 } },
      { id: 7,  ar: 'مشاري راشد العفاسي', en: 'Mishari Rashid al-Afasy', style: '', ids: { legacy: 7 } },
      { id: 10, ar: 'سعود الشريم', en: 'Sa`ud ash-Shuraym', style: '', ids: { legacy: 10 } },
      { id: 11, ar: 'محمد الطبلاوي', en: 'Mohamed al-Tablawi', style: '', ids: { legacy: 11 } },
      { id: 3,  ar: 'عبدالرحمن السديس', en: 'Abdur-Rahman as-Sudais', style: '', ids: { legacy: 3 } },
      { id: 9,  ar: 'محمد صديق المنشاوي', en: 'Mohamed Siddiq al-Minshawi', style: 'Murattal', ids: { legacy: 9 } }
    ]
  };
  if (window.MISBAHA_AUDIO_PROXY) REG.provider = 'proxy';
  window.MISBAHA_RECITERS = REG;

  // Used by the player. Returns the provider record for a reciter id, or null
  // when the active provider cannot serve that reciter.
  window.MISBAHA_RECITERS.audioFor = function (reciterId, chapter) {
    var p = REG.providers[REG.provider];
    if (!p) return null;
    var rec = null;
    for (var i = 0; i < REG.list.length; i++) if (REG.list[i].id === reciterId) rec = REG.list[i];
    if (!rec) return null;
    var srcId = rec.ids[REG.provider];
    if (srcId == null) return null;
    return { url: p.url(srcId, chapter), normalize: p.normalize, provider: REG.provider };
  };
})();
