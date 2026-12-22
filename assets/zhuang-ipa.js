/* 壯語拉丁壯文 → 國際音標（IPA）轉寫核心
 * 音系依據：《壯語文》（1.8）所載通用音系
 * 同時支援瀏覽器全域（window.ZhuangIPA）與 Node.js（module.exports）。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ZhuangIPA = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ───────── 聲母 ───────── */
  var ONSET_LIST = [
    { z: 'b', ipa: 'p' },
    { z: 'mb', ipa: 'ɓ' },
    { z: 'm', ipa: 'm' },
    { z: 'f', ipa: 'f' },
    { z: 'v', ipa: 'v' },
    { z: 'qv', ipa: 'ʔv' },
    { z: 'd', ipa: 't' },
    { z: 'nd', ipa: 'ɗ' },
    { z: 'n', ipa: 'n' },
    { z: 's', ipa: 'θ' },
    { z: 'l', ipa: 'l' },
    { z: 'r', ipa: 'ɣ' },
    { z: 'c', ipa: 'ɕ' },
    { z: 'y', ipa: 'j' },
    { z: 'ny', ipa: 'ɲ' },
    { z: 'qy', ipa: 'ʄ' },
    { z: 'h', ipa: 'h' },
    { z: 'g', ipa: 'k' },
    { z: 'ng', ipa: 'ŋ' },
    { z: 'by', ipa: 'pj' },
    { z: 'gy', ipa: 'kj' },
    { z: 'my', ipa: 'mj' },
    { z: 'gv', ipa: 'kw' },
    { z: 'ngv', ipa: 'ŋw' }
  ];

  var ONSET_MAP = Object.create(null);
  ONSET_LIST.forEach(function (o) { ONSET_MAP[o.z] = o.ipa; });
  var ONSET_KEYS = ONSET_LIST.map(function (o) { return o.z; })
    .sort(function (a, b) { return b.length - a.length; });

  /* ───────── 韻母 ───────── */
  var SIMPLE = { a: 'a', o: 'ɔ', e: 'ɛ', i: 'i', u: 'u', w: 'ɯ' };

  var DIPHTHONGS = {
    ai: 'aːi', oi: 'ɔːi', ei: 'ei', ae: 'ai', ui: 'uːi', wi: 'ɯːi',
    aw: 'aɯ', ew: 'əɯ', au: 'aːu', aeu: 'au', eu: 'ɛːu', iu: 'iːu', ou: 'ou'
  };

  var NASAL_M = {
    am: 'aːm', aem: 'am', om: 'ɔːm', oem: 'ɔm', em: 'ɛːm',
    iem: 'iːm', im: 'im', uem: 'uːm', um: 'um'
  };
  var NASAL_N = {
    an: 'aːn', aen: 'an', on: 'ɔːn', oen: 'ɔn', en: 'ɛːn', ien: 'iːn',
    in: 'in', uen: 'uːn', un: 'un', wen: 'ɯːn', wn: 'ɯn'
  };
  var NASAL_NG = {
    ang: 'aːŋ', aeng: 'aŋ', ong: 'ɔːŋ', oeng: 'ɔŋ', eng: 'ɛːŋ', ieng: 'iːŋ',
    ing: 'iŋ', ueng: 'uːŋ', ung: 'uŋ', weng: 'ɯːŋ', wng: 'ɯŋ'
  };

  /* 塞音韻尾：p/t/k 為陰入，b/d/g 為陽入；長短元音另有區別 */
  var STOP_LONG_YIN = {
    ap: 'aːp', op: 'ɔːp', ep: 'ɛːp', iep: 'iːp', uep: 'uːp',
    at: 'aːt', ot: 'ɔːt', et: 'ɛːt', iet: 'iːt', uet: 'uːt', wet: 'ɯːt',
    ak: 'aːk', ok: 'ɔːk', ek: 'ɛːk', iek: 'iːk', uek: 'uːk', wek: 'ɯːk'
  };
  var STOP_SHORT_YIN = {
    aep: 'ap', oep: 'ɔp', ip: 'ip', up: 'up',
    aet: 'at', oet: 'ɔt', eet: 'ɛt', it: 'it', ut: 'ut', wt: 'ɯt',
    aek: 'ak', oek: 'ɔk', eek: 'ɛk', ik: 'ik', uk: 'uk', wk: 'ɯk'
  };
  var STOP_LONG_YANG = {
    ab: 'aːp', ob: 'ɔːp', eb: 'ɛːp', ieb: 'iːp', ueb: 'uːp',
    ad: 'aːt', od: 'ɔːt', ed: 'ɛːt', ied: 'iːt', ued: 'uːt', wed: 'ɯːt',
    ag: 'aːk', og: 'ɔːk', eg: 'ɛːk', ieg: 'iːk', ueg: 'uːk', weg: 'ɯːk'
  };
  var STOP_SHORT_YANG = {
    aeb: 'ap', oeb: 'ɔp', ib: 'ip', ub: 'up',
    aed: 'at', oed: 'ɔt', eed: 'ɛt', id: 'it', ud: 'ut', wd: 'ɯt',
    aeg: 'ak', oeg: 'ɔk', eeg: 'ɛk', ig: 'ik', ug: 'uk', wg: 'ɯk'
  };

  /* ───────── 聲調 ───────── */
  var TONE_VALUES = {
    '1': '24', '2': '31', '3': '55', '4': '42', '5': '35', '6': '33',
    '7L': '35', '7S': '55', '8L': '33', '8S': '33'
  };
  var TONE_ORDER = ['1', '2', '3', '4', '5', '6', '7L', '7S', '8L', '8S'];
  var TONE_FROM_LETTER = { z: '2', j: '3', x: '4', q: '5', h: '6' };
  var TONE_LETTERS = 'zjxqh';

  var TONE_TABLE = [
    { id: '1', letter: '', example: 'ma' },
    { id: '2', letter: 'z', example: 'mwngz' },
    { id: '3', letter: 'j', example: 'hwnj' },
    { id: '4', letter: 'x', example: 'max' },
    { id: '5', letter: 'q', example: 'vaq' },
    { id: '6', letter: 'h', example: 'dah' },
    { id: '7L', letter: 'p / t / k', example: 'bak' },
    { id: '7S', letter: 'p / t / k', example: 'bit' },
    { id: '8L', letter: 'b / d / g', example: 'rag' },
    { id: '8S', letter: 'b / d / g', example: 'dwg' }
  ];

  var SUPERSCRIPT = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
  };

  /* ───────── 韻母索引 ───────── */
  var FINAL_INFO = Object.create(null);

  function registerFinals(obj, kind, tone) {
    Object.keys(obj).forEach(function (k) {
      FINAL_INFO[k] = { ipa: obj[k], kind: kind, tone: tone || null };
    });
  }
  registerFinals(SIMPLE, 'open');
  registerFinals(DIPHTHONGS, 'open');
  registerFinals(NASAL_M, 'nasal');
  registerFinals(NASAL_N, 'nasal');
  registerFinals(NASAL_NG, 'nasal');
  registerFinals(STOP_LONG_YIN, 'stop', '7L');
  registerFinals(STOP_SHORT_YIN, 'stop', '7S');
  registerFinals(STOP_LONG_YANG, 'stop', '8L');
  registerFinals(STOP_SHORT_YANG, 'stop', '8S');

  var FINAL_GROUPS = [
    { labelKey: 'groupSimple', items: SIMPLE },
    { labelKey: 'groupDiphthong', items: DIPHTHONGS },
    { labelKey: 'groupNasalM', items: NASAL_M },
    { labelKey: 'groupNasalN', items: NASAL_N },
    { labelKey: 'groupNasalNG', items: NASAL_NG },
    { labelKey: 'groupStopLongYin', items: STOP_LONG_YIN },
    { labelKey: 'groupStopShortYin', items: STOP_SHORT_YIN },
    { labelKey: 'groupStopLongYang', items: STOP_LONG_YANG },
    { labelKey: 'groupStopShortYang', items: STOP_SHORT_YANG }
  ].map(function (g) {
    return {
      labelKey: g.labelKey,
      entries: Object.keys(g.items).map(function (z) {
        return { z: z, ipa: g.items[z] };
      })
    };
  });

  function toSuperscript(str) {
    return String(str).replace(/[0-9]/g, function (d) { return SUPERSCRIPT[d]; });
  }

  /* ───────── 單音節解析 ───────── */
  function parseSyllable(word) {
    var w = String(word == null ? '' : word).toLowerCase();
    if (!/^[a-z]+$/.test(w)) return null;

    var onset = '';
    for (var i = 0; i < ONSET_KEYS.length; i++) {
      if (w.indexOf(ONSET_KEYS[i]) === 0) {
        onset = ONSET_KEYS[i];
        break;
      }
    }

    var rest = w.slice(onset.length);
    if (!rest) return null;

    var onsetIpa = onset ? ONSET_MAP[onset] : '';
    var finalZ = '';
    var finalIpa = '';
    var tone = '';
    var kind = '';

    var stopInfo = FINAL_INFO[rest];
    if (stopInfo && stopInfo.kind === 'stop') {
      finalZ = rest;
      finalIpa = stopInfo.ipa;
      tone = stopInfo.tone;
      kind = 'stop';
    } else {
      var base = rest;
      var toneLetter = rest.charAt(rest.length - 1);
      if (TONE_LETTERS.indexOf(toneLetter) >= 0) {
        tone = TONE_FROM_LETTER[toneLetter];
        base = rest.slice(0, -1);
      } else {
        tone = '1';
      }
      var info = FINAL_INFO[base];
      if (!info || info.kind === 'stop') return null;
      finalZ = base;
      finalIpa = info.ipa;
      kind = info.kind;
    }

    var toneValue = TONE_VALUES[tone];
    var ipa = onsetIpa + finalIpa;
    return {
      src: w,
      onset: onset,
      onsetIpa: onsetIpa,
      final: finalZ,
      finalIpa: finalIpa,
      kind: kind,
      tone: tone,
      toneValue: toneValue,
      ipa: ipa,
      ipaTone: ipa + toSuperscript(toneValue)
    };
  }

  /* ───────── 連寫詞切分 ─────────
   * 先嘗試把整個詞當成單一音節；若不行，再以動態規劃切分成多個合法音節。
   * 例如 Bouxcuengh → boux + cuengh。
   */
  function segmentWord(word) {
    var w = String(word == null ? '' : word).toLowerCase();
    if (!/^[a-z]+$/.test(w)) return null;

    var whole = parseSyllable(w);
    if (whole) return [whole];

    var n = w.length;
    var memo = new Array(n + 1);
    var seen = new Array(n + 1);

    function solve(i) {
      if (i === n) return [];
      if (seen[i]) return memo[i];
      seen[i] = true;
      memo[i] = null;
      for (var j = n; j > i; j--) {
        var part = w.slice(i, j);
        var s = parseSyllable(part);
        if (!s) continue;
        var tail = solve(j);
        if (tail) {
          memo[i] = [s].concat(tail);
          return memo[i];
        }
      }
      return memo[i];
    }

    return solve(0);
  }

  /* ───────── 整段文字轉寫 ───────── */
  function convert(text) {
    var s = String(text == null ? '' : text);
    var items = [];
    var re = /[A-Za-z]+/g;
    var m;
    var last = 0;
    var syllableCount = 0;
    var invalidCount = 0;

    while ((m = re.exec(s))) {
      if (m.index > last) {
        items.push({ type: 'sep', raw: s.slice(last, m.index) });
      }
      var raw = m[0];
      var sylls = segmentWord(raw);
      if (sylls && sylls.length) {
        syllableCount += sylls.length;
        items.push({ type: 'token', raw: raw, valid: true, syllables: sylls });
      } else {
        invalidCount += 1;
        items.push({ type: 'token', raw: raw, valid: false, syllables: [] });
      }
      last = re.lastIndex;
    }
    if (last < s.length) {
      items.push({ type: 'sep', raw: s.slice(last) });
    }

    return {
      input: s,
      items: items,
      syllableCount: syllableCount,
      invalidCount: invalidCount
    };
  }

  /* 純文字輸出（供複製用） */
  function toPlainText(result) {
    return result.items.map(function (it) {
      if (it.type === 'sep') return it.raw;
      if (!it.valid) return it.raw;
      return '[' + it.syllables.map(function (s) { return s.ipaTone; }).join(' ') + ']';
    }).join('');
  }

  return {
    onsetList: ONSET_LIST,
    finalGroups: FINAL_GROUPS,
    toneTable: TONE_TABLE,
    toneOrder: TONE_ORDER,
    toneValues: TONE_VALUES,
    parseSyllable: parseSyllable,
    segmentWord: segmentWord,
    convert: convert,
    toPlainText: toPlainText,
    toSuperscript: toSuperscript
  };
});
