// Temet Nosce site languages.
// The header always offers English plus the visitor's own language, chosen from where they connect
// (Vercel's country header), or from the browser when the country gives none. The visitor's choice is remembered.
(function () {
  if (window.__tnI18n) return; window.__tnI18n = true;
  var LANGS = {
    ko: '한국어', ja: '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', vi: 'Tiếng Việt',
    es: 'Español', id: 'Bahasa Indonesia', th: 'ไทย', tr: 'Türkçe', ru: 'Русский'
  };
  var SHORT = { ko: '한국어', ja: '日本語', 'zh-Hans': '简体', 'zh-Hant': '繁體', vi: 'Tiếng Việt', es: 'Español', id: 'Indonesia', th: 'ไทย', tr: 'Türkçe', ru: 'Русский' };
  var BY_COUNTRY = {
    KR: 'ko', JP: 'ja', CN: 'zh-Hans', SG: 'zh-Hans', TW: 'zh-Hant', HK: 'zh-Hant', MO: 'zh-Hant', VN: 'vi', ID: 'id', TH: 'th', TR: 'tr',
    RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
    ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', GT: 'es', CU: 'es', BO: 'es', DO: 'es',
    HN: 'es', PY: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', UY: 'es', PR: 'es', GQ: 'es'
  };
  var KEY = 'tn_lang', LOCAL = 'tn_lang_local', dicts = {}, lang = 'en', local = null, busy = false;
  var CSS = '#tn-lang{display:inline-flex;align-items:center;flex:none;height:40px;padding:3px;box-sizing:border-box;border-radius:12px;border:1px solid #B79CFF3d;background:#140F2Ee6;margin-right:10px}' +
    '#tn-lang button{height:32px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:#A097C4;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap}' +
    '#tn-lang button.on{background:#E54BD3;color:#fff;box-shadow:0 0 12px #E54BD355}#tn-lang button:not(.on):hover{color:#F7F3FF}' +
    '@media (max-width:760px){#tn-lang{height:34px;margin-right:6px}#tn-lang button{height:26px;padding:0 8px;font-size:11px}}';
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
      box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.getAttribute('data-l'), true); });
      var dapp = header.querySelector('a[href="/app/Birthday"]');
      if (dapp) header.insertBefore(box, dapp); else header.appendChild(box);
    }
    var want = '<button type="button" data-l="en" title="English">EN</button><button type="button" data-l="' + local + '" title="' + LANGS[local] + '">' + SHORT[local] + '</button>';
    if (box.getAttribute('data-for') !== local) { box.innerHTML = want; box.setAttribute('data-for', local); }
    box.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-l') === lang; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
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
