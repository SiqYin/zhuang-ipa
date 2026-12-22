(function () {
  'use strict';

  var Z = window.ZhuangIPA;
  var I18N = window.ZHUANG_I18N || { langs: {} };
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

  var LANG = 'zh';
  var LAST = '';
  var LAST_PLAIN = '';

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

  /* ───────── 介面語言 ───────── */
  function applyLang(lang, persist) {
    if (LANGS.indexOf(lang) < 0) lang = 'zh';
    LANG = lang;
    document.documentElement.lang = HTML_LANG[lang] || 'zh-Hant';
    var d = pack();
    document.title = d.docTitle || document.title;
    document.getElementById('titleA').textContent = d.h1a || '';
    document.getElementById('titleB').textContent = d.h1b || '';
    document.getElementById('subtitle').textContent = d.subtitle || '';
    input.setAttribute('placeholder', d.placeholder || '');
    input.setAttribute('aria-label', d.inputAria || '');
    convertBtn.textContent = d.convert || '';
    chipsEl.innerHTML = '<span class="chips-label">' + esc(d.chipsLabel || '') + '</span>' +
      (d.chips || []).map(function (q) {
        return '<button type="button" class="chip" data-q="' + esc(q) + '">' + esc(q) + '</button>';
      }).join('');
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
    if (LAST) runConvert(LAST);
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
      applyLang(forced, false);
      langDiag({ reason: 'url', lang: forced });
      return;
    }

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved && LANGS.indexOf(saved) >= 0) {
      applyLang(saved, false);
      langDiag({ reason: 'manual', lang: saved });
      return;
    }

    var sys = sysLang();
    if (sys) {
      applyLang(sys, false);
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
        applyLang(lang, false);
        langDiag({
          reason: vpn ? 'vpn' : 'ip',
          country: country || '-',
          tz: getTimeZone() || '-',
          lang: lang,
          languages: joinLangs()
        });
      });
    } else {
      applyLang('en', false);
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
    res.items.forEach(function (it) {
      if (it.type !== 'token') return;
      if (!it.valid) {
        rows += '<div class="syl-row bad">' +
          '<span class="syl-src">' + esc(it.raw) + '</span>' +
          '<span class="syl-arrow">→</span>' +
          '<span class="bad-note">' + esc(t('invalidNote')) + '</span>' +
          '</div>';
        return;
      }
      it.syllables.forEach(function (s) {
        rows += '<div class="syl-row">' +
          '<span class="syl-src">' + esc(s.src) + '</span>' +
          '<span class="syl-arrow">→</span>' +
          '<span class="syl-ipa">' + esc(s.ipa) + '<sup>' + esc(s.toneValue) + '</sup></span>' +
          '<span class="tone-tag">' + esc(toneName(s.tone)) + ' ' + esc(s.toneValue) + '</span>' +
          '<span class="kv">' + esc(s.onset || 'Ø') + ' + ' + esc(s.final) + '</span>' +
          '</div>';
      });
    });

    return '<section class="result-card">' +
      '<div class="result-head">' +
        '<div class="result-label">' + esc(t('resultTitle')) + '</div>' +
        '<button type="button" class="copy-btn">' + esc(t('copy')) + '</button>' +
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

  /* ───────── 音系浮窗 ───────── */
  function buildModal() {
    modalTitle.textContent = t('modalTitle');
    modalLead.textContent = t('modalLead');

    var h = '';
    h += '<div class="phon-section"><h3>' + esc(t('modalInitials')) + '</h3><div class="phon-grid">';
    Z.onsetList.forEach(function (o) {
      h += '<span class="phon-item"><b>' + esc(o.z) + '</b><span>' + esc(o.ipa) + '</span></span>';
    });
    h += '<span class="phon-item" title="' + esc(t('zeroOnset')) + '"><b>Ø</b><span>∅</span></span>';
    h += '</div></div>';

    h += '<div class="phon-section"><h3>' + esc(t('modalFinals')) + '</h3>';
    Z.finalGroups.forEach(function (g) {
      h += '<div class="phon-sub"><div class="phon-sub-title">' + esc(t(g.labelKey)) + '</div><div class="phon-grid">';
      g.entries.forEach(function (e) {
        h += '<span class="phon-item"><b>' + esc(e.z) + '</b><span>' + esc(e.ipa) + '</span></span>';
      });
      h += '</div></div>';
    });
    h += '</div>';

    h += '<div class="phon-section"><h3>' + esc(t('modalTones')) + '</h3>' +
      '<div class="tone-table"><table><thead><tr>' +
      '<th>' + esc(t('toneColCategory')) + '</th>' +
      '<th>' + esc(t('toneColMark')) + '</th>' +
      '<th>' + esc(t('toneColValue')) + '</th>' +
      '<th>' + esc(t('toneColExample')) + '</th>' +
      '</tr></thead><tbody>';
    Z.toneTable.forEach(function (row) {
      var ex = Z.parseSyllable(row.example);
      var exHtml = esc(row.example) + (ex ? ' [' + esc(ex.ipa) + '<sup>' + esc(ex.toneValue) + '</sup>]' : '');
      h += '<tr><td>' + esc(toneName(row.id)) + '</td>' +
        '<td>' + esc(row.letter || t('toneUnmarked')) + '</td>' +
        '<td>' + esc(Z.toneValues[row.id]) + '</td>' +
        '<td>' + exHtml + '</td></tr>';
    });
    h += '</tbody></table></div></div>';

    modalBody.innerHTML = h;
  }

  function openModal() {
    buildModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  /* ───────── 事件 ───────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    runConvert(input.value);
  });

  chipsEl.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.chip') : null;
    if (!b) return;
    input.value = b.getAttribute('data-q') || '';
    runConvert(input.value);
    try { input.focus(); } catch (e2) {}
  });

  document.getElementById('langSwitcher').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var lang = b.getAttribute('data-lang');
    if (lang && LANGS.indexOf(lang) >= 0) applyLang(lang, true);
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

  document.getElementById('schemeOpen').addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ───────── 啟動 ───────── */
  if (Z) initLang();
})();
