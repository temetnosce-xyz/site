// Temet Nosce site languages.
// The header always offers English plus the visitor's own language, chosen from where they connect
// (Vercel's country header), or from the browser when the country gives none. The visitor's choice is remembered.
(function () {
  if (window.__tnI18n) return; window.__tnI18n = true;
  // menu order: Latin and Cyrillic scripts first, then Asian scripts; no language is put first
  var LANGS = {
    es: 'Español', id: 'Bahasa Indonesia', tr: 'Türkçe', vi: 'Tiếng Việt', ru: 'Русский',
    th: 'ไทย', ja: '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', ko: '한국어'
  };
  var SHORT = { ko: '한국어', ja: '日本語', 'zh-Hans': '简体', 'zh-Hant': '繁體', vi: 'Tiếng Việt', es: 'Español', id: 'Indonesia', th: 'ไทย', tr: 'Türkçe', ru: 'Русский' };
  var BY_COUNTRY = {
    KR: 'ko', JP: 'ja', CN: 'zh-Hans', SG: 'zh-Hans', TW: 'zh-Hant', HK: 'zh-Hant', MO: 'zh-Hant', VN: 'vi', ID: 'id', TH: 'th', TR: 'tr',
    RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
    ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', GT: 'es', CU: 'es', BO: 'es', DO: 'es',
    HN: 'es', PY: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', UY: 'es', PR: 'es', GQ: 'es'
  };
  var ASIAN = /^(ko|ja|zh|th)/;
  var KEY = 'tn_lang', LOCAL = 'tn_lang_local', dicts = {}, lang = 'en', local = null, busy = false;
  var CSS = '#tn-lang{position:relative;display:inline-flex;align-items:center;flex:none;height:40px;padding:3px;box-sizing:border-box;border-radius:12px;border:1px solid #B79CFF3d;background:#140F2Ee6;margin-left:auto;margin-right:-14px}' +
    '#tn-lang .cr{margin-left:5px;font-size:9px;opacity:.8}' +
    '#tn-lang .mn{position:absolute;right:0;top:46px;z-index:60;min-width:190px;padding:6px;border-radius:12px;border:1px solid #B79CFF3d;background:#120D2Af7;box-shadow:0 16px 40px #000a;display:none}' +
    '#tn-lang.open .mn{display:block}#tn-lang .mn button{display:flex;width:100%;height:34px;align-items:center;justify-content:space-between;padding:0 10px;border-radius:8px;color:#D4CCEE;font-weight:500;letter-spacing:0}' +
    '#tn-lang .mn button:hover{background:#E54BD31f;color:#F7F3FF}#tn-lang .mn button.cur{color:#F4B5EE;background:#E54BD32e}#tn-lang .mn button.cur:after{content:"✓"}' +
    '#tn-lang button{height:32px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:#A097C4;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap}' +
    '#tn-lang button.on{background:#E54BD3;color:#fff;box-shadow:0 0 12px #E54BD355}#tn-lang button:not(.on):hover{color:#F7F3FF}' +
    '.tnL{font-family:Inter,system-ui,sans-serif!important;letter-spacing:normal!important;font-style:normal!important}' +
    '@media (max-width:760px){#tn-lang{height:34px}#tn-lang button{height:26px;padding:0 8px;font-size:11px}}';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function fromBrowser() {
    var list = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var l = (list[i] || '').toLowerCase();
      if (/^zh-(tw|hk|mo|hant)/.test(l)) return 'zh-Hant';
      if (/^zh/.test(l)) return 'zh-Hans';
      var b = l.split('-')[0];
      if (b === 'en') return null;
      if (LANGS[b]) return b;
    }
    return null;
  }
  function load(l) {
    if (dicts[l]) return Promise.resolve(dicts[l]);
    return fetch('/assets/i18n/' + l + '.json').then(function (r) { return r.json(); }).then(function (d) { dicts[l] = d; return d; });
  }
  function nodes() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement; if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest('script,style,#tn-lang,#bgm-btn,svg')) return NodeFilter.FILTER_REJECT;
        return n.__en != null || /[A-Za-z]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    }), out = [], n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function apply() {
    if (busy) return; busy = true;
    var d = lang !== 'en' ? dicts[lang] : null;
    nodes().forEach(function (n) {
      if (n.__en == null) n.__en = n.nodeValue;
      var src = n.__en, key = src.replace(/\s+/g, ' ').trim(), next = src;
      if (d && Object.prototype.hasOwnProperty.call(d, key)) { var m = src.match(/^(\s*)[\s\S]*?(\s*)$/); next = m[1] + d[key] + m[2]; }
      if (n.nodeValue !== next) n.nodeValue = next;
      var pe = n.parentElement; if (pe) { if (next !== src && ASIAN.test(lang)) pe.classList.add('tnL'); else if (next === src) pe.classList.remove('tnL'); }
    });
    document.documentElement.lang = lang;
    busy = false;
    render();
  }
  function set(l, remember) {
    if (l !== 'en' && !LANGS[l]) l = 'en';
    if (remember) put(KEY, l);
    if (l !== 'en') { local = l; }
    lang = l;
    if (l === 'en') return apply();
    load(l).then(apply).catch(function () { lang = 'en'; apply(); });
  }
  function render() {
    if (!document.getElementById('tn-lang-style')) { var st = document.createElement('style'); st.id = 'tn-lang-style'; st.textContent = CSS; document.head.appendChild(st); }
    var header = document.querySelector('header'); if (!header) return;
    var box = document.getElementById('tn-lang');
    if (!local) { if (box) box.remove(); return; }   // no language of their own: English only, no switch
    if (!box) {
      box = document.createElement('div'); box.id = 'tn-lang'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Language');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.classList.contains('lc')) { box.classList.toggle('open'); return; }
        box.classList.remove('open'); set(b.getAttribute('data-l'), true);
      });
      document.addEventListener('click', function (e) { if (!box.contains(e.target)) box.classList.remove('open'); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });
    }
    // left of the music button (which then drops its own auto margin), else left of Open dApp
    var bgm = document.getElementById('bgm-btn'), dapp = header.querySelector('a[href="/app/Birthday"]');
    var anchor = bgm && bgm.parentNode === header ? bgm : dapp;
    if (anchor && box.nextElementSibling !== anchor) header.insertBefore(box, anchor); else if (!anchor && box.parentNode !== header) header.appendChild(box);
    if (bgm) bgm.style.marginLeft = '0';
    var sig = local + '|' + lang;
    if (box.getAttribute('data-for') !== sig) {
      var menu = '<div class="mn" role="menu"><button type="button" role="menuitem" data-l="en"' + (lang === 'en' ? ' class="cur"' : '') + '>English</button>';
      Object.keys(LANGS).forEach(function (k) { menu += '<button type="button" role="menuitem" data-l="' + k + '"' + (lang === k ? ' class="cur"' : '') + '>' + LANGS[k] + '</button>'; });
      box.innerHTML = '<button type="button" data-l="en" title="English">EN</button><button type="button" class="lc" data-l="' + local + '" aria-haspopup="menu" title="' + LANGS[local] + '">' + SHORT[local] + '<span class="cr">▾</span></button>' + menu + '</div>';
      box.setAttribute('data-for', sig);
    }
    box.querySelectorAll(':scope > button').forEach(function (x) { var on = x.classList.contains('lc') ? lang !== 'en' : lang === 'en'; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function start() {
    var chosen = get(KEY);
    local = get(LOCAL);
    var useLocal = function () {
      if (chosen) set(chosen, false);
      else set(local || 'en', false);
    };
    if (local) return useLocal();
    fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (g) {
        local = (g && BY_COUNTRY[g.country]) || (g && g.country ? null : fromBrowser());
        if (local) put(LOCAL, local);
        useLocal();
      });
  }
  // the site swaps page content in place: translate the new content too
  new MutationObserver(function () {
    if (busy) return; clearTimeout(window.__tnI18nT);
    window.__tnI18nT = setTimeout(function () { render(); if (lang !== 'en') apply(); }, 40);
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
