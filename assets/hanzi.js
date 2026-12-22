/* 漢字・方塊壯字 → 壯語字音查詢
 * 資料由 data/hanzi.js 提供；同時支援瀏覽器全域（window.ZhuangHan）與 Node.js。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ZhuangHan = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DATA = { readings: {}, variants: {} };
  var REVERSE = Object.create(null);

  function buildReverse() {
    REVERSE = Object.create(null);
    var chars = Object.keys(DATA.readings);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var rs = DATA.readings[ch] || [];
      for (var j = 0; j < rs.length; j++) {
        var r = rs[j];
        if (!REVERSE[r]) REVERSE[r] = [];
        if (REVERSE[r].indexOf(ch) < 0) REVERSE[r].push(ch);
      }
    }
  }

  function init(data) {
    DATA = data || { readings: {}, variants: {} };
    if (!DATA.readings) DATA.readings = {};
    if (!DATA.variants) DATA.variants = {};
    buildReverse();
  }

  function codePoint(ch) {
    return ch && ch.codePointAt ? ch.codePointAt(0) : -1;
  }

  function isPua(cp) {
    return (cp >= 0xE000 && cp <= 0xF8FF) ||
      (cp >= 0xF0000 && cp <= 0xFFFFD) ||
      (cp >= 0x100000 && cp <= 0x10FFFD);
  }

  function isIgnorable(ch) {
    var cp = codePoint(ch);
    // 空白、標點、符號、變體選擇符、零寬字元
    if (cp >= 0xFE00 && cp <= 0xFE0F) return true;
    if (cp >= 0xE0100 && cp <= 0xE01EF) return true;
    if (cp === 0x200B || cp === 0x200C || cp === 0x200D || cp === 0xFEFF) return true;
    if (/[\s\p{P}\p{S}]/u.test(ch)) return true;
    return false;
  }

  function normalizeInput(ch) {
    var out = [ch];
    try {
      var nf = ch.normalize('NFKC');
      if (nf && nf !== ch) {
        var arr = Array.from ? Array.from(nf) : nf.split('');
        if (arr.length === 1 && out.indexOf(arr[0]) < 0) out.push(arr[0]);
      }
    } catch (e) {}
    return out;
  }

  function lookupChar(ch) {
    if (!ch) return null;
    var candidates = normalizeInput(ch);
    var readings = null;
    var via = [];

    for (var i = 0; i < candidates.length; i++) {
      var direct = DATA.readings[candidates[i]];
      if (direct && direct.length) {
        readings = direct;
        via = [];
        break;
      }
    }

    if (!readings) {
      for (var j = 0; j < candidates.length && !readings; j++) {
        var targets = DATA.variants[candidates[j]];
        if (!targets || !targets.length) continue;
        var merged = [];
        for (var k = 0; k < targets.length; k++) {
          var rs = DATA.readings[targets[k]];
          if (!rs) continue;
          for (var m = 0; m < rs.length; m++) {
            if (merged.indexOf(rs[m]) < 0) merged.push(rs[m]);
          }
        }
        if (merged.length) {
          readings = merged;
          via = targets.slice();
        }
      }
    }

    if (!readings) return null;
    return {
      char: ch,
      readings: readings.slice(),
      via: via,
      pua: isPua(codePoint(ch))
    };
  }

  function lookupText(text) {
    var s = String(text == null ? '' : text);
    var chars = Array.from ? Array.from(s) : s.split('');
    var entries = [];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (!ch || isIgnorable(ch)) continue;
      var hit = lookupChar(ch);
      if (hit) {
        entries.push({
          char: ch,
          found: true,
          pua: hit.pua,
          readings: hit.readings,
          via: hit.via
        });
      } else {
        entries.push({
          char: ch,
          found: false,
          pua: isPua(codePoint(ch)),
          readings: [],
          via: []
        });
      }
    }
    return entries;
  }

  function reverseLookup(reading) {
    var r = String(reading == null ? '' : reading).trim().toLowerCase();
    if (!r) return [];
    var list = REVERSE[r];
    return list ? list.slice() : [];
  }

  return {
    init: init,
    isPua: isPua,
    isIgnorable: isIgnorable,
    lookupChar: lookupChar,
    lookupText: lookupText,
    reverseLookup: reverseLookup
  };
});
