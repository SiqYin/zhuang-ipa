/* 漢字・方塊壯字字音回歸測試：node tests/hanzi.test.cjs */
'use strict';

const assert = require('assert');
const Z = require('../assets/zhuang-ipa.js');
const HAN = require('../assets/hanzi.js');
const DATA = require('../data/hanzi.js');

HAN.init(DATA);

let passed = 0;

function check(label, actual, expected) {
  try {
    assert.deepStrictEqual(actual, expected);
    passed += 1;
  } catch (e) {
    console.error('FAIL: ' + label + '\n  expected: ' + JSON.stringify(expected) + '\n  actual:   ' + JSON.stringify(actual));
    process.exitCode = 1;
  }
}

function readingsOf(ch) {
  const hit = HAN.lookupChar(ch);
  return hit ? hit.readings : null;
}

/* 基本字音 */
check('份', readingsOf('份'), ['faenh']);
check('眉', readingsOf('眉'), ['meiz', 'miz']);
check('望', readingsOf('望'), ['muengh', 'vang']);
check('㩒', readingsOf('㩒'), ['gaem', 'gaemh', 'gaemj', 'goemq']);
check('限', readingsOf('限'), ['haenz', 'hanh', 'hanz']);
check('噻', readingsOf('噻'), ['saek']);
check('过', readingsOf('过'), ['gvaq']);
check('嘍', readingsOf('嘍'), ['laeuh', 'naeuz', 'raeuh', 'raeuj']);
check('氣', readingsOf('氣'), ['heiq', 'hiq']);
check('俌', readingsOf('俌'), ['boux']);
check('泜', readingsOf('泜'), ['daej']);
check('佲', readingsOf('佲'), ['mwngz']);
check('請', readingsOf('請'), ['cingj']);

/* 方塊壯字（含私用區 PUA 字） */
check('PUA gou', readingsOf('\u{F4BAC}'), ['gou']);
check('PUA aen', readingsOf('\u{F3553}'), ['aen', 'foeg']);
check('PUA ndeu', readingsOf('\u{F5E13}'), ['ndeu']);
check('PUA bi', readingsOf('\u{F37B7}'), ['bi']);
check('PUA ndaej', readingsOf('\u{F5CFA}'), ['ndaej']);
check('𢲫 maq', readingsOf('𢲫'), ['maq']);

/* 簡繁與異體字 */
let hit = HAN.lookupChar('写');
check('写 via 寫', hit && hit.via, ['寫']);
check('写 readings', hit && hit.readings, ['sij']);
hit = HAN.lookupChar('說');
check('說 via 说', hit && hit.via, ['说']);
check('說 readings', hit && hit.readings, ['coh']);
hit = HAN.lookupChar('裡');
check('裡 has readings', !!(hit && hit.readings.length), true);
check('裡 via contains 裏 or 里', !!(hit && hit.via.some(function (v) { return v === '裏' || v === '里'; })), true);
hit = HAN.lookupChar('羣');
check('羣 via 群', hit && hit.via, ['群']);
check('羣 readings', hit && hit.readings, ['gwnz']);
check('体 readings', readingsOf('体'), ['dij']);
check('國/国 readings equal', readingsOf('國'), readingsOf('国'));

/* 標點與空白忽略 */
const line = HAN.lookupText('份，眉 望！');
check('ignorable punctuation', line.map(function (e) { return e.char; }), ['份', '眉', '望']);

/* 未收錄 */
check('蟷 unlisted', HAN.lookupChar('蟷'), null);
const miss = HAN.lookupText('蟷份');
check('unlisted entries', miss.map(function (e) { return [e.char, e.found]; }), [['蟷', false], ['份', true]]);

/* 所有資料中的讀音皆可被 IPA 轉寫核心解析 */
let bad = [];
Object.keys(DATA.readings).forEach(function (ch) {
  DATA.readings[ch].forEach(function (r) {
    if (!Z.parseSyllable(r)) bad.push(ch + ':' + r);
  });
});
check('all dictionary readings parse', bad.length, 0);
check('no multi-codepoint keys', Object.keys(DATA.readings).filter(function (k) { return Array.from(k).length !== 1; }).length, 0);
check('dictionary size', Object.keys(DATA.readings).length > 17000, true);

/* 轉寫示例 */
check('faenh IPA', Z.parseSyllable('faenh').ipaTone, 'fan³³');
check('miz IPA', Z.parseSyllable('miz').ipaTone, 'mi³¹');
check('PUA gou IPA', Z.parseSyllable(readingsOf('\u{F4BAC}')[0]).ipaTone, 'kou²⁴');

/* 反查：拉丁壯文 → 漢字・方塊壯字 */
check('reverse faenh has 份', HAN.reverseLookup('faenh').indexOf('份') >= 0, true);
check('reverse miz has 眉', HAN.reverseLookup('miz').indexOf('眉') >= 0, true);
check('reverse gou has PUA', HAN.reverseLookup('gou').indexOf('\u{F4BAC}') >= 0, true);
check('reverse mwngz has 佲', HAN.reverseLookup('mwngz').indexOf('佲') >= 0, true);
check('reverse case-insensitive', HAN.reverseLookup('Faenh'), HAN.reverseLookup('faenh'));
check('reverse unknown', HAN.reverseLookup('zzzznotareading'), []);
let revPairs = 0;
Object.keys(DATA.readings).forEach(function (ch) {
  const seen = {};
  DATA.readings[ch].forEach(function (r) {
    if (seen[r]) return;
    seen[r] = true;
    revPairs += 1;
    if (HAN.reverseLookup(r).indexOf(ch) < 0) {
      console.error('FAIL: reverse missing ' + ch + ' for ' + r);
      process.exitCode = 1;
    }
  });
});
check('reverse covers all char-reading pairs', revPairs > 23000, true);

if (process.exitCode) {
  console.error('Some Hanzi tests failed.');
} else {
  console.log('All Hanzi tests passed (' + passed + ' checks).');
}
