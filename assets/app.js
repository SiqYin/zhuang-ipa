(function () {
  'use strict';

  var Z = window.ZhuangIPA;
  var I18N = window.ZHUANG_I18N || { langs: {} };
  var HAN = window.ZhuangHan || null;
  if (HAN && window.ZHUANG_HAN_DATA) HAN.init(window.ZHUANG_HAN_DATA);
  var LANGS = ['zh', 'en', 'ja', 'za'];
  var KEY = 'zhuang-ipa-lang';
  var ZH_REGIONS = ['CN', 'HK', 'MO', 'TW'];
  var JA_REGIONS = ['JP'];
  var CN_TIMEZONES = [
    'Asia/Shanghai', 'Asia/Chongqing', 'Asia/Harbin', 'Asia/Urumqi',
    'Asia/Kashgar', 'Asia/Hong_Kong', 'Asia/Macau', 'Asia/Taipei'
  ];
  var HTML_LANG = { zh: 'zh-Hant', en: 'en', ja: 'ja', za: 'za' };

  var form = document.getElementById('convertForm');
  var input = document.getElementById('zhuangInput');
  var convertBtn = document.getElementById('convertBtn');
  var chipsEl = document.getElementById('chips');
  var messageEl = document.getElementById('message');
  var resultEl = document.getElementById('result');
  var diagEl = document.getElementById('langDiag');
  var modal = document.getElementById('modal');
  var modalClose = document.getElementById('modalClose');
  var modalTitle = document.getElementById('modalTitle');
  var modalLead = document.getElementById('modalLead');
  var modalBody = document.getElementById('modalBody');
  var modalTabs = document.getElementById('modalTabs');
  var segIndicator = document.getElementById('segIndicator');
  var langIndicator = document.getElementById('langIndicator');
  var modeSwitch = document.getElementById('modeSwitch');
  var modeIndicator = document.getElementById('modeIndicator');

  var LANG = 'zh';
  var LAST = '';
  var LAST_MODE = 'latin';
  var LAST_PLAIN = '';
  var MODAL_TAB = 'initials';
  var MODE = 'latin';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function pack() {
    return (I18N && I18N.langs[LANG]) || (I18N && I18N.langs.zh) || {};
  }

  function t(key, vars) {
    var v = pack()[key];
    if (Array.isArray(v)) return v;
    if (v == null) return '';
    return vars ? String(v).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? vars[k] : '';
    }) : String(v);
  }

  function toneName(id) {
    var names = t('toneNames');
    var idx = Z.toneOrder.indexOf(id);
    return (Array.isArray(names) && names[idx] != null) ? names[idx] : String(id);
  }

  function toneClass(id) {
    if (id === '1' || id === '2') return 'tone-a';
    if (id === '3' || id === '4') return 'tone-b';
    if (id === '5' || id === '6') return 'tone-c';
    if (id === '7L' || id === '7S') return 'tone-d';
    return 'tone-e';
  }

  /* ───────── 氣泡指示器 ───────── */
  function placeIndicator(indicator, btn, animate) {
    if (!indicator || !btn) return;
    if (!animate) indicator.style.transition = 'none';
    indicator.style.width = btn.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    if (!animate) {
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
  }

  function moveLangIndicator(animate) {
    var active = document.querySelector('#langSwitcher button[aria-pressed="true"]');
    placeIndicator(langIndicator, active, animate);
  }

  function moveSegIndicator(animate) {
    var active = modalTabs.querySelector('.seg-btn.active');
    placeIndicator(segIndicator, active, animate);
  }

  function moveModeIndicator(animate) {
    var active = modeSwitch.querySelector('.seg-btn.active');
    placeIndicator(modeIndicator, active, animate);
  }

  function updateInputChrome() {
    input.setAttribute('placeholder', t(MODE === 'han' ? 'placeholderHan' : 'placeholder'));
    input.setAttribute('aria-label', t(MODE === 'han' ? 'inputAriaHan' : 'inputAria'));
    convertBtn.textContent = t(MODE === 'han' ? 'convertHan' : 'convert');
  }

  function renderChips() {
    var list = t(MODE === 'han' ? 'chipsHan' : 'chips');
    chipsEl.innerHTML = '<span class="chips-label">' + esc(t('chipsLabel')) + '</span>' +
      (Array.isArray(list) ? list : []).map(function (q) {
        return '<button type="button" class="chip ripple" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('');
  }

  function rerunLast() {
    if (!LAST) return;
    if (LAST_MODE === 'han') runHan(LAST);
    else runConvert(LAST);
  }

  function switchMode(mode, animate) {
    if (mode !== 'latin' && mode !== 'han') return;
    if (MODE === mode) {
      moveModeIndicator(!!animate);
      return;
    }
    MODE = mode;
    var btns = modeSwitch.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-mode') === mode;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    moveModeIndicator(!!animate);
    updateInputChrome();
    renderChips();
    input.value = '';
    resultEl.innerHTML = '';
    setMessage('', '');
    LAST = '';
    LAST_PLAIN = '';
  }

  /* ───────── 介面語言 ───────── */
  function applyLang(lang, persist, animate) {
    if (LANGS.indexOf(lang) < 0) lang = 'zh';
    LANG = lang;
    document.documentElement.lang = HTML_LANG[lang] || 'zh-Hant';
    var d = pack();
    document.title = d.docTitle || document.title;
    document.getElementById('titleA').textContent = d.h1a || '';
    document.getElementById('titleB').textContent = d.h1b || '';
    document.getElementById('subtitle').textContent = d.subtitle || '';

    var modeLabels = { latin: d.modeLatin || '', han: d.modeHan || '' };
    var modeBtns = modeSwitch.querySelectorAll('.seg-btn');
    for (var mb = 0; mb < modeBtns.length; mb++) {
      var mkey = modeBtns[mb].getAttribute('data-mode');
      modeBtns[mb].textContent = modeLabels[mkey] || '';
      var mOn = mkey === MODE;
      modeBtns[mb].classList.toggle('active', mOn);
      modeBtns[mb].setAttribute('aria-selected', mOn ? 'true' : 'false');
    }
    modeSwitch.setAttribute('aria-label', d.modeAria || '');
    updateInputChrome();
    renderChips();

    document.getElementById('schemeText').textContent = d.schemeBar || '';
    document.getElementById('schemeMore').textContent = d.schemeMore || '';
    document.getElementById('aboutTitle').textContent = d.aboutTitle || '';
    document.getElementById('aboutBody').textContent = d.aboutBody || '';
    document.getElementById('aboutLinksLabel').textContent = d.aboutLinksLabel || '';
    document.getElementById('linkRepo').textContent = d.linkRepo || '';
    document.getElementById('footerNote').textContent = d.footerNote || '';
    document.getElementById('langSwitcher').setAttribute('aria-label', d.langMenu || '');
    modalClose.setAttribute('aria-label', d.modalClose || 'Close');

    var sw = document.getElementById('langSwitcher').querySelectorAll('button');
    for (var i = 0; i < sw.length; i++) {
      sw[i].setAttribute('aria-pressed', sw[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
    if (persist) {
      try { localStorage.setItem(KEY, lang); } catch (e) {}
    }
    if (modal.classList.contains('open')) buildModal();
    moveLangIndicator(!!animate);
    moveModeIndicator(!!animate);
    if (animate) {
      document.body.classList.remove('lang-swap');
      void document.body.offsetWidth;
      document.body.classList.add('lang-swap');
    }
    rerunLast();
  }

  /* 系統語言：壯語 → za；簡繁中文及變體 → zh；日語 → ja；其餘交由 IP 判定 */
  function sysLang() {
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < ls.length; i++) {
      var l = String(ls[i] || '').toLowerCase();
      if (/^za(-|_|$)/.test(l)) return 'za';
      if (/^zh(-|_|$)/.test(l)) return 'zh';
      if (/^ja(-|_|$)/.test(l)) return 'ja';
    }
    return null;
  }

  function regionLang(code) {
    var c = String(code || '').toUpperCase();
    if (ZH_REGIONS.indexOf(c) >= 0) return 'zh';
    if (JA_REGIONS.indexOf(c) >= 0) return 'ja';
    return 'en';
  }

  function getTimeZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }

  /* VPN 偵測（啟發式）：IP 地區不在中港台澳，但系統時區仍屬大中華區 → 視為 VPN，預設中文 */
  function isVpnSuspected(country) {
    var c = String(country || '').toUpperCase();
    var tz = getTimeZone();
    if (!c || !tz) return false;
    return CN_TIMEZONES.indexOf(tz) >= 0 && ZH_REGIONS.indexOf(c) < 0;
  }

  function ipLang(cb) {
    var done = false;
    function fin(c) { if (done) return; done = true; cb(c); }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', 'https://api.country.is/', true);
      x.timeout = 2000;
      x.onload = function () {
        try { var j = JSON.parse(x.responseText); fin(j && j.country); } catch (e) { fin(null); }
      };
      x.onerror = x.ontimeout = function () {
        try {
          var y = new XMLHttpRequest();
          y.open('GET', 'https://www.cloudflare.com/cdn-cgi/trace', true);
          y.timeout = 2000;
          y.onload = function () {
            var m = /(?:^|\n)loc=([A-Za-z]{2})/.exec(y.responseText || '');
            fin(m ? m[1] : null);
          };
          y.onerror = y.ontimeout = function () { fin(null); };
          y.send();
        } catch (e2) { fin(null); }
      };
      x.send();
    } catch (e) { fin(null); }
  }

  function joinLangs() {
    return (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).join(',');
  }

  function langDiag(info) {
    try { if (window.console) console.info('[zhuang-ipa-lang]', info); } catch (e) {}
    if (!/[?&]lang=debug/i.test(location.search)) return;
    diagEl.hidden = false;
    var parts = [];
    for (var k in info) parts.push(k + '=' + info[k]);
    diagEl.textContent = (t('diagPrefix') || '') + parts.join(' · ');
  }

  function initLang() {
    var forced = null;
    try {
      var q = /[?&]lang=([^&#]+)/i.exec(location.search);
      if (q) {
        var raw = decodeURIComponent(q[1]).toLowerCase();
        if (raw === 'auto') { try { localStorage.removeItem(KEY); } catch (e) {} }
        else if (/^(zh|hant|zh-hant|zh-hans|cn)$/.test(raw)) forced = 'zh';
        else if (/^(en|eng)$/.test(raw)) forced = 'en';
        else if (/^(ja|jp|jpn)$/.test(raw)) forced = 'ja';
        else if (/^(za|zhuang|cuengh)$/.test(raw)) forced = 'za';
      }
    } catch (e) {}
    if (forced) {
      applyLang(forced, false, false);
      langDiag({ reason: 'url', lang: forced });
      return;
    }

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved && LANGS.indexOf(saved) >= 0) {
      applyLang(saved, false, false);
      langDiag({ reason: 'manual', lang: saved });
      return;
    }

    var sys = sysLang();
    if (sys) {
      applyLang(sys, false, false);
      langDiag({ reason: 'system', lang: sys, languages: joinLangs() });
      return;
    }

    var host = location.hostname;
    var online = location.protocol !== 'file:' && host && host !== 'localhost' && host !== '127.0.0.1' && host !== '::1';
    var isBot = /bot|crawler|spider|slurp|yandex|baiduspider|googlebot|bingbot/i.test(navigator.userAgent || '');
    if (online && !isBot) {
      ipLang(function (country) {
        var vpn = isVpnSuspected(country);
        var lang = vpn ? 'zh' : (country ? regionLang(country) : 'en');
        applyLang(lang, false, false);
        langDiag({
          reason: vpn ? 'vpn' : 'ip',
          country: country || '-',
          tz: getTimeZone() || '-',
          lang: lang,
          languages: joinLangs()
        });
      });
    } else {
      applyLang('en', false, false);
      langDiag({ reason: 'offline', lang: 'en' });
    }
  }

  /* ───────── 轉寫與渲染 ───────── */
  function setMessage(text, cls) {
    messageEl.className = 'message' + (cls ? ' ' + cls : '');
    messageEl.textContent = text || '';
  }

  function buildResultHtml(res) {
    var line = '';
    res.items.forEach(function (it) {
      if (it.type === 'sep') {
        line += esc(it.raw);
        return;
      }
      if (!it.valid) {
        line += '<span class="bad-token" title="' + esc(t('invalidNote')) + '">' + esc(it.raw) + '</span>' +
          '<span class="bad-note-inline">' + esc(t('invalidNote')) + '</span>';
        return;
      }
      line += '<span class="ipa-token">[';
      it.syllables.forEach(function (s, i) {
        if (i) line += ' ';
        line += '<span class="ipa-syl">' + esc(s.ipa) + '<sup>' + esc(s.toneValue) + '</sup></span>';
      });
      line += ']</span>';
    });

    var rows = '';
    var rowIndex = 0;
    res.items.forEach(function (it) {
      if (it.type !== 'token') return;
      if (!it.valid) {
        var badDelay = (rowIndex++ * 38) + 'ms';
        rows += '<div class="syl-row bad" style="animation-delay:' + badDelay + '">' +
          '<span class="syl-src">' + esc(it.raw) + '</span>' +
          '<span class="syl-arrow">→</span>' +
          '<span class="bad-note">' + esc(t('invalidNote')) + '</span>' +
          '</div>';
        return;
      }
      it.syllables.forEach(function (s) {
        var delay = (rowIndex++ * 38) + 'ms';
        rows += '<div class="syl-row" style="animation-delay:' + delay + '">' +
          '<span class="syl-src">' + esc(s.src) + '</span>' +
          '<span class="syl-arrow">→</span>' +
          '<span class="syl-ipa">' + esc(s.ipa) + '<sup>' + esc(s.toneValue) + '</sup></span>' +
          '<span class="tone-tag ' + toneClass(s.tone) + '">' + esc(toneName(s.tone)) + ' ' + esc(s.toneValue) + '</span>' +
          '<span class="kv">' + esc(s.onset || 'Ø') + ' + ' + esc(s.final) + '</span>' +
          '</div>';
      });
    });

    return '<section class="result-card">' +
      '<div class="result-head">' +
        '<div class="result-label">' + esc(t('resultTitle')) + '</div>' +
        '<button type="button" class="copy-btn ripple">' + esc(t('copy')) + '</button>' +
      '</div>' +
      '<div class="ipa-line" id="ipaLine">' + line + '</div>' +
      '<div class="breakdown">' +
        '<div class="breakdown-title">' + esc(t('breakdownTitle')) + '</div>' +
        '<div class="syl-list">' + rows + '</div>' +
      '</div>' +
      '</section>';
  }

  function runConvert(raw) {
    LAST = String(raw == null ? '' : raw);
    LAST_MODE = 'latin';
    resultEl.innerHTML = '';
    if (!LAST.trim()) {
      LAST_PLAIN = '';
      setMessage(t('emptyMessage'), 'info');
      return;
    }
    var res = Z.convert(LAST);
    if (res.syllableCount === 0 && res.invalidCount === 0) {
      LAST_PLAIN = '';
      setMessage(t('emptyMessage'), 'info');
      return;
    }
    LAST_PLAIN = Z.toPlainText(res);
    resultEl.innerHTML = buildResultHtml(res);
    if (res.invalidCount > 0) {
      setMessage(t('invalidSummary', { n: res.invalidCount }), 'error');
    } else {
      setMessage(t('okSummary', { n: res.syllableCount }), 'ok');
    }
  }

  /* ───────── 漢字・方塊壯字字音 ───────── */
  function glyphHtml(ch, pua) {
    var html = '<div class="han-glyph">';
    html += '<span class="glyph-char">' + esc(ch) + '</span>';
    if (pua) {
      var cp = ch.codePointAt(0);
      html += '<span class="glyph-code">U+' + cp.toString(16).toUpperCase() + '</span>';
    }
    html += '</div>';
    return html;
  }

  function validReadings(entry) {
    var out = [];
    if (!entry || !entry.readings) return out;
    entry.readings.forEach(function (r) {
      var s = Z.parseSyllable(r);
      if (s) out.push({ raw: r, syl: s });
    });
    return out;
  }

  function buildHanResultHtml(entries) {
    var cards = '';
    entries.forEach(function (entry, idx) {
      var delay = (idx * 36) + 'ms';
      var glyph = glyphHtml(entry.char, entry.pua);
      var valid = entry.found ? validReadings(entry) : [];

      if (!valid.length) {
        cards += '<div class="han-card bad" style="animation-delay:' + delay + '">' + glyph +
          '<div class="han-info">' +
            '<span class="bad-note">' + esc(t('hanUnlisted')) + '</span>' +
            (entry.pua ? '<div class="han-tags"><span class="variant-tag pua-tag">' + esc(t('hanPua')) + '</span></div>' : '') +
          '</div></div>';
        return;
      }

      var tags = '';
      if (entry.via && entry.via.length) {
        tags += '<span class="variant-tag">' + esc(t('hanVariant', { ch: entry.via.join('、') })) + '</span>';
      }
      if (entry.pua) {
        tags += '<span class="variant-tag pua-tag">' + esc(t('hanPua')) + '</span>';
      }

      var rows = '';
      valid.forEach(function (v) {
        rows += '<div class="han-reading">' +
          '<span class="han-latin">' + esc(v.raw) + '</span>' +
          '<span class="han-arrow">→</span>' +
          '<span class="han-ipa">' + esc(v.syl.ipa) + '<sup>' + esc(v.syl.toneValue) + '</sup></span>' +
          '<span class="tone-tag ' + toneClass(v.syl.tone) + '">' + esc(toneName(v.syl.tone)) + ' ' + esc(v.syl.toneValue) + '</span>' +
          '</div>';
      });

      cards += '<div class="han-card" style="animation-delay:' + delay + '">' + glyph +
        '<div class="han-info">' +
          (tags ? '<div class="han-tags">' + tags + '</div>' : '') +
          '<div class="han-readings">' + rows + '</div>' +
        '</div></div>';
    });

    return '<section class="result-card han-result">' +
      '<div class="result-head">' +
        '<div class="result-label">' + esc(t('hanResultTitle')) + '</div>' +
        '<button type="button" class="copy-btn ripple">' + esc(t('copy')) + '</button>' +
      '</div>' +
      '<div class="han-hint">' + esc(t('hanMultiNote')) + '</div>' +
      '<div class="han-list">' + cards + '</div>' +
      '</section>';
  }

  function buildHanPlain(entries) {
    return entries.map(function (entry) {
      var valid = entry.found ? validReadings(entry) : [];
      if (!valid.length) return entry.char + '\t' + t('hanUnlisted');
      return entry.char + '\t' + valid.map(function (v) {
        return v.raw + ' [' + v.syl.ipaTone + ']';
      }).join(' / ');
    }).join('\n');
  }

  function runHan(raw) {
    LAST = String(raw == null ? '' : raw);
    LAST_MODE = 'han';
    resultEl.innerHTML = '';
    if (!LAST.trim() || !HAN) {
      LAST_PLAIN = '';
      setMessage(t('hanEmpty'), 'info');
      return;
    }
    var entries = HAN.lookupText(LAST);
    if (!entries.length) {
      LAST_PLAIN = '';
      setMessage(t('hanEmpty'), 'info');
      return;
    }
    var missing = 0;
    entries.forEach(function (entry) {
      if (!validReadings(entry).length) missing += 1;
    });
    LAST_PLAIN = buildHanPlain(entries);
    resultEl.innerHTML = buildHanResultHtml(entries);
    setMessage(t('hanSummary', { n: entries.length, m: missing }), missing > 0 ? 'error' : 'ok');
  }

  function runCurrent(raw) {
    if (MODE === 'han') runHan(raw);
    else runConvert(raw);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ───────── 音系對話框（分頁氣泡） ───────── */
  function buildModal() {
    modalTitle.textContent = t('modalTitle');
    modalLead.textContent = t('modalLead');

    var labels = {
      initials: t('modalInitials'),
      finals: t('modalFinals'),
      tones: t('modalTones')
    };
    var btns = modalTabs.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var key = btns[i].getAttribute('data-tab');
      btns[i].textContent = labels[key] || '';
      var on = key === MODAL_TAB;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }

    var initialsHtml = '<div class="phon-group"><div class="phon-grid">';
    Z.onsetList.forEach(function (o) {
      initialsHtml += '<span class="phon-item"><b>' + esc(o.z) + '</b><span>' + esc(o.ipa) + '</span></span>';
    });
    initialsHtml += '<span class="phon-item" title="' + esc(t('zeroOnset')) + '"><b>Ø</b><span>∅</span></span>';
    initialsHtml += '</div></div>';

    var finalsHtml = '';
    Z.finalGroups.forEach(function (g) {
      finalsHtml += '<div class="phon-sub"><div class="phon-sub-title">' + esc(t(g.labelKey)) + '</div><div class="phon-grid">';
      g.entries.forEach(function (e) {
        finalsHtml += '<span class="phon-item"><b>' + esc(e.z) + '</b><span>' + esc(e.ipa) + '</span></span>';
      });
      finalsHtml += '</div></div>';
    });

    var tonesHtml = '<div class="tone-table"><table><thead><tr>' +
      '<th>' + esc(t('toneColCategory')) + '</th>' +
      '<th>' + esc(t('toneColMark')) + '</th>' +
      '<th>' + esc(t('toneColValue')) + '</th>' +
      '<th>' + esc(t('toneColExample')) + '</th>' +
      '</tr></thead><tbody>';
    Z.toneTable.forEach(function (row) {
      var ex = Z.parseSyllable(row.example);
      var exHtml = esc(row.example) + (ex ? ' [' + esc(ex.ipa) + '<sup>' + esc(ex.toneValue) + '</sup>]' : '');
      tonesHtml += '<tr><td>' + esc(toneName(row.id)) + '</td>' +
        '<td>' + esc(row.letter || t('toneUnmarked')) + '</td>' +
        '<td>' + esc(Z.toneValues[row.id]) + '</td>' +
        '<td>' + exHtml + '</td></tr>';
    });
    tonesHtml += '</tbody></table></div>';

    modalBody.innerHTML =
      '<div class="tab-panel' + (MODAL_TAB === 'initials' ? ' active' : '') + '" data-panel="initials">' + initialsHtml + '</div>' +
      '<div class="tab-panel' + (MODAL_TAB === 'finals' ? ' active' : '') + '" data-panel="finals">' + finalsHtml + '</div>' +
      '<div class="tab-panel' + (MODAL_TAB === 'tones' ? ' active' : '') + '" data-panel="tones">' + tonesHtml + '</div>';
    moveSegIndicator(false);
  }

  function switchTab(tab) {
    if (tab === MODAL_TAB) return;
    MODAL_TAB = tab;
    var btns = modalTabs.querySelectorAll('.seg-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-tab') === tab;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    var panels = modalBody.querySelectorAll('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
      panels[j].classList.toggle('active', panels[j].getAttribute('data-panel') === tab);
    }
    moveSegIndicator(true);
  }

  function openModal() {
    buildModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    try { modalClose.focus({ preventScroll: true }); } catch (e) {}
    requestAnimationFrame(function () { moveSegIndicator(false); });
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    try { document.getElementById('schemeOpen').focus({ preventScroll: true }); } catch (e) {}
  }

  /* ───────── 漣漪 ───────── */
  document.addEventListener('pointerdown', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('.ripple') : null;
    if (!target) return;
    var rect = target.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) * 2.1;
    var wave = document.createElement('span');
    wave.className = 'ripple-wave';
    wave.style.width = wave.style.height = size + 'px';
    wave.style.left = (e.clientX - rect.left - size / 2) + 'px';
    wave.style.top = (e.clientY - rect.top - size / 2) + 'px';
    target.appendChild(wave);
    wave.addEventListener('animationend', function () {
      if (wave.parentNode) wave.parentNode.removeChild(wave);
    });
  });

  /* ───────── 事件 ───────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    runCurrent(input.value);
  });

  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.chip') : null;
    if (!b) return;
    input.value = b.getAttribute('data-q') || '';
    runCurrent(input.value);
    try { input.focus(); } catch (e2) {}
  });

  modeSwitch.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.seg-btn') : null;
    if (!b) return;
    switchMode(b.getAttribute('data-mode'), true);
  });

  document.getElementById('langSwitcher').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var lang = b.getAttribute('data-lang');
    if (lang && LANGS.indexOf(lang) >= 0) applyLang(lang, true, true);
  });

  resultEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.copy-btn') : null;
    if (!btn) return;
    copyText(LAST_PLAIN).then(function (ok) {
      btn.textContent = ok ? t('copied') : t('copy');
      if (ok) {
        setTimeout(function () {
          if (btn.isConnected) btn.textContent = t('copy');
        }, 1600);
      }
    });
  });

  modalTabs.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.seg-btn') : null;
    if (!b) return;
    switchTab(b.getAttribute('data-tab'));
  });

  document.getElementById('schemeOpen').addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  window.addEventListener('resize', function () {
    moveLangIndicator(false);
    moveModeIndicator(false);
    if (modal.classList.contains('open')) moveSegIndicator(false);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      moveLangIndicator(false);
      moveModeIndicator(false);
      if (modal.classList.contains('open')) moveSegIndicator(false);
    });
  }

  /* ───────── 啟動 ───────── */
  if (Z) initLang();
})();
