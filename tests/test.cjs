/* 回歸測試：node tests/test.cjs */
'use strict';

const assert = require('assert');
const Z = require('../assets/zhuang-ipa.js');

let passed = 0;

function check(label, actual, expected) {
  try {
    assert.strictEqual(actual, expected);
    passed += 1;
  } catch (e) {
    console.error('FAIL: ' + label + '\n  expected: ' + expected + '\n  actual:   ' + actual);
    process.exitCode = 1;
  }
}

/* 單音節：壯文（含大小寫）→ IPA（含調值上標） */
const syllables = {
  // 舒聲調示例
  'ma': 'ma²⁴',
  'mwngz': 'mɯŋ³¹',
  'hwnj': 'hɯn⁵⁵',
  'max': 'ma⁴²',
  'vaq': 'va³⁵',
  'dah': 'ta³³',
  'gou': 'kou²⁴',
  'Gou': 'kou²⁴',
  'MWNGZ': 'mɯŋ³¹',
  'vunz': 'vun³¹',
  'ndei': 'ɗei²⁴',
  'ndi': 'ɗi²⁴',
  'saw': 'θaɯ²⁴',
  'mbwn': 'ɓɯn²⁴',
  'raemx': 'ɣam⁴²',

  // 聲母
  'boh': 'pɔ³³',
  'mba': 'ɓa²⁴',
  'miz': 'mi³¹',
  'fa': 'fa²⁴',
  'vax': 'va⁴²',
  'qvax': 'ʔva⁴²',
  'qveq': 'ʔvɛ³⁵',
  'da': 'ta²⁴',
  'nda': 'ɗa²⁴',
  'nax': 'na⁴²',
  'sam': 'θaːm²⁴',
  'laj': 'la⁵⁵',
  'ra': 'ɣa²⁴',
  'ca': 'ɕa²⁴',
  'yawj': 'jaɯ⁵⁵',
  'nyi': 'ɲi²⁴',
  'qyo': 'ʄɔ²⁴',
  'qyaen': 'ʄan²⁴',
  'qyaej': 'ʄai⁵⁵',
  'hau': 'haːu²⁴',
  'gai': 'kaːi²⁴',
  'ngwz': 'ŋɯ³¹',
  'byaj': 'pja⁵⁵',
  'gyax': 'kja⁴²',
  'myaex': 'mjai⁴²',
  'gvaz': 'kwa³¹',
  'ngvaix': 'ŋwaːi⁴²',

  // 雙元音與單元音
  'sai': 'θaːi²⁴',
  'oij': 'ɔːi⁵⁵',
  'beix': 'pei⁴²',
  'maex': 'mai⁴²',
  'mui': 'muːi²⁴',
  'rwix': 'ɣɯːi⁴²',
  'bawx': 'paɯ⁴²',
  'sew': 'θəɯ²⁴',
  'mauj': 'maːu⁵⁵',
  'aeu': 'au²⁴',
  'haeux': 'hau⁴²',
  'laeuj': 'lau⁵⁵',
  'meuz': 'mɛːu³¹',
  'riu': 'ɣiːu²⁴',

  // 鼻音韻尾 -m
  'cam': 'ɕaːm²⁴',
  'laemj': 'lam⁵⁵',
  'rom': 'ɣɔːm²⁴',
  'soemj': 'θɔm⁵⁵',
  'nem': 'nɛːm²⁴',
  'diem': 'tiːm²⁴',
  'dim': 'tim²⁴',
  'ruem': 'ɣuːm²⁴',
  'dumj': 'tum⁵⁵',

  // 鼻音韻尾 -n
  'san': 'θaːn²⁴',
  'non': 'nɔːn²⁴',
  'roen': 'ɣɔn²⁴',
  'gen': 'kɛːn²⁴',
  'ien': 'iːn²⁴',
  'in': 'in²⁴',
  'suen': 'θuːn²⁴',
  'unq': 'un³⁵',
  'ndwen': 'ɗɯːn²⁴',
  'gwn': 'kɯn²⁴',

  // 鼻音韻尾 -ng
  'sang': 'θaːŋ²⁴',
  'laeng': 'laŋ²⁴',
  'hong': 'hɔːŋ²⁴',
  'byoeng': 'pjɔŋ²⁴',
  'eng': 'ɛːŋ²⁴',
  'cieng': 'ɕiːŋ²⁴',
  'bing': 'piŋ²⁴',
  'gueng': 'kuːŋ²⁴',
  'cungq': 'ɕuŋ³⁵',
  'mweng': 'mɯːŋ²⁴',
  'bwengz': 'pɯːŋ³¹',
  'biengz': 'piːŋ³¹',
  'gyoengq': 'kjɔŋ³⁵',

  // 塞音韻尾 -p / -b
  'fap': 'faːp³⁵',
  'myab': 'mjaːp³³',
  'laep': 'lap⁵⁵',
  'naeb': 'nap³³',
  'hop': 'hɔːp³⁵',
  'cob': 'ɕɔːp³³',
  'goep': 'kɔp⁵⁵',
  'gyoeb': 'kjɔp³³',
  'ep': 'ɛːp³⁵',
  'ceb': 'ɕɛːp³³',
  'ndiep': 'ɗiːp³⁵',
  'dieb': 'tiːp³³',
  'gip': 'kip⁵⁵',
  'rib': 'ɣip³³',
  'huep': 'huːp³⁵',
  'sueb': 'θuːp³³',
  'up': 'up⁵⁵',
  'cup': 'ɕup⁵⁵',

  // 塞音韻尾 -t / -d
  'ndat': 'ɗaːt³⁵',
  'mad': 'maːt³³',
  'laet': 'lat⁵⁵',
  'naed': 'nat³³',
  'hot': 'hɔːt³⁵',
  'rod': 'ɣɔːt³³',
  'ndoet': 'ɗɔt⁵⁵',
  'moed': 'mɔt³³',
  'get': 'kɛːt³⁵',
  'bet': 'pɛːt³⁵',
  'mbeet': 'ɓɛt⁵⁵',
  'ceet': 'ɕɛt⁵⁵',
  'reed': 'ɣɛt³³',
  'giet': 'kiːt³⁵',
  'it': 'it⁵⁵',
  'mid': 'mit³³',
  'uet': 'uːt³⁵',
  'muet': 'muːt³⁵',
  'hut': 'hut⁵⁵',
  'gud': 'kut³³',
  'hwet': 'hɯːt³⁵',
  'gwed': 'kɯːt³³',
  'fwt': 'fɯt⁵⁵',
  'bwt': 'pɯt⁵⁵',

  // 塞音韻尾 -k / -g
  'bak': 'paːk³⁵',
  'rag': 'ɣaːk³³',
  'yaek': 'jak⁵⁵',
  'maeg': 'mak³³',
  'ok': 'ɔːk³⁵',
  'rog': 'ɣɔːk³³',
  'roeg': 'ɣɔk³³',
  'cek': 'ɕɛːk³⁵',
  'ceek': 'ɕɛk⁵⁵',
  'reeg': 'ɣɛk³³',
  'suek': 'θuːk³⁵',
  'rueg': 'ɣuːk³³',
  'huk': 'huk⁵⁵',
  'cug': 'ɕuk³³',
  'bwek': 'pɯːk³⁵',
  'dweg': 'tɯːk³³',
  'dwg': 'tɯk³³',
  'lwg': 'lɯk³³',
  'mbwk': 'ɓɯk⁵⁵',

  // 連寫與韻母辨析
  'gyaez': 'kjai³¹',
  'raeuz': 'ɣau³¹',
  'boux': 'pou⁴²',
  'cuengh': 'ɕuːŋ³³',
  'siengj': 'θiːŋ⁵⁵'
};

Object.keys(syllables).forEach(function (src) {
  const s = Z.parseSyllable(src);
  check('syllable ' + src, s ? s.ipaTone : null, syllables[src]);
});

/* 無效音節 */
['gouxx', 'xyz', 'baak', 'ng', 'q', 'b', 'vunzx', 'abc', 'byq'].forEach(function (bad) {
  check('invalid ' + bad, Z.parseSyllable(bad), null);
});

/* 連寫詞切分 */
function ipaList(word) {
  const seg = Z.segmentWord(word);
  return seg ? seg.map(function (s) { return s.ipaTone; }) : null;
}
check('segment bouxcuengh', JSON.stringify(ipaList('bouxcuengh')), JSON.stringify(['pou⁴²', 'ɕuːŋ³³']));
check('segment Bouxcuengh', JSON.stringify(ipaList('Bouxcuengh')), JSON.stringify(['pou⁴²', 'ɕuːŋ³³']));
check('segment Vahcuengh', JSON.stringify(ipaList('Vahcuengh')), JSON.stringify(['va³³', 'ɕuːŋ³³']));
check('segment daegbengz', JSON.stringify(ipaList('daegbengz')), JSON.stringify(['tak³³', 'pɛːŋ³¹']));
check('segment raeuzgyaezvahcuengh', JSON.stringify(ipaList('raeuzgyaezvahcuengh')),
  JSON.stringify(['ɣau³¹', 'kjai³¹', 'va³³', 'ɕuːŋ³³']));
check('segment gouxx', ipaList('gouxx'), null);

/* 整段文字 */
let r = Z.convert('Gou dwg Bouxcuengh.');
check('sentence syllableCount', r.syllableCount, 4);
check('sentence invalidCount', r.invalidCount, 0);
check('sentence plain', Z.toPlainText(r), '[kou²⁴] [tɯk³³] [pou⁴² ɕuːŋ³³].');

r = Z.convert('gouxx mwngz');
check('invalid token count', r.invalidCount, 1);
check('invalid valid syllables', r.syllableCount, 1);
check('invalid token raw', r.items[0].raw, 'gouxx');
check('invalid token flag', r.items[0].valid, false);
check('invalid plain', Z.toPlainText(r), 'gouxx [mɯŋ³¹]');

r = Z.convert('byaij-roen');
check('hyphen tokens', r.items.filter(function (x) { return x.type === 'token'; }).length, 2);
check('hyphen invalid', r.invalidCount, 0);
check('hyphen plain', Z.toPlainText(r), '[pjaːi⁵⁵]-[ɣɔn²⁴]');

/* 音系表範例可解析 */
Z.toneTable.forEach(function (row) {
  const s = Z.parseSyllable(row.example);
  check('tone example ' + row.example, !!(s && s.tone === row.id && s.toneValue === Z.toneValues[row.id]), true);
});

/* 韻母表每一項皆可解析（加零聲母，若本身為合法聲母則改用 b） */
Z.finalGroups.forEach(function (g) {
  g.entries.forEach(function (e) {
    const s = Z.parseSyllable('b' + e.z) || Z.parseSyllable(e.z);
    if (!s || s.finalIpa !== e.ipa) {
      console.error('FAIL: final ' + e.z + ' → ' + e.ipa + ' got ' + (s ? s.finalIpa : null));
      process.exitCode = 1;
    } else {
      passed += 1;
    }
  });
});

if (process.exitCode) {
  console.error('Some tests failed.');
} else {
  console.log('All tests passed (' + passed + ' checks).');
}
