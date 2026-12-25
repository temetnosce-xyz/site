// Temet Nosce site languages: English and Korean.
// First visit: Korean if the visitor is in Korea (Vercel geo) or their browser prefers Korean; otherwise English.
// The visitor's own choice in the header is remembered.
(function () {
  if (window.__tnI18n) return; window.__tnI18n = true;
  var KEY = 'tn_lang', dict = null, lang = 'en', busy = false;
  var CSS = '#tn-lang{display:inline-flex;align-items:center;flex:none;height:40px;padding:3px;box-sizing:border-box;border-radius:12px;border:1px solid #B79CFF3d;background:#140F2Ee6;margin-right:10px}' +
    '#tn-lang button{height:32px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:#A097C4;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '#tn-lang button.on{background:#E54BD3;color:#fff;box-shadow:0 0 12px #E54BD355}#tn-lang button:not(.on):hover{color:#F7F3FF}' +
    '@media (max-width:760px){#tn-lang{height:34px;margin-right:6px}#tn-lang button{height:26px;padding:0 8px;font-size:11px}}';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load() {
    if (dict) return Promise.resolve(dict);
    return fetch('/assets/i18n/ko.json').then(function (r) { return r.json(); }).then(function (d) { dict = d; return d; });
  }
  function nodes() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement; if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest('script,style,#tn-lang,#bgm-btn,svg')) return NodeFilter.FILTER_REJECT;
        return /[A-Za-z가-힣]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    }), out = [], n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function apply() {
    if (busy) return; busy = true;
    nodes().forEach(function (n) {
      if (n.__en == null) n.__en = n.nodeValue;
      var src = n.__en, key = src.replace(/\s+/g, ' ').trim();
      var next = src;
      if (lang === 'ko' && dict && dict[key]) { var m = src.match(/^(\s*)[\s\S]*?(\s*)$/); next = m[1] + dict[key] + m[2]; }
      if (n.nodeValue !== next) n.nodeValue = next;
    });
    document.documentElement.lang = lang;
    paint();
    busy = false;
  }
  function paint() {
    var b = document.getElementById('tn-lang'); if (!b) return;
    b.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-l') === lang); x.setAttribute('aria-pressed', x.getAttribute('data-l') === lang ? 'true' : 'false'); });
  }
  function set(l, remember) {
    lang = l; if (remember) save(l);
    if (l === 'ko') load().then(apply).catch(function () { lang = 'en'; apply(); }); else apply();
  }
  function ensureSwitch() {
    if (!document.getElementById('tn-lang-style')) { var st = document.createElement('style'); st.id = 'tn-lang-style'; st.textContent = CSS; document.head.appendChild(st); }
    if (document.getElementById('tn-lang')) return;
    var header = document.querySelector('header'); if (!header) return;
    var box = document.createElement('div'); box.id = 'tn-lang'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Language');
    box.innerHTML = '<button type="button" data-l="en">EN</button><button type="button" data-l="ko">한국어</button>';
    var dapp = header.querySelector('a[href="/app/Birthday"]');
    if (dapp) header.insertBefore(box, dapp); else header.appendChild(box);
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.getAttribute('data-l'), true); });
    paint();
  }
  function start() {
    ensureSwitch();
    var s = saved();
    if (s) return set(s, false);
    var nav = (navigator.languages || [navigator.language || '']).join(',').toLowerCase();
    fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (g) { set(g.country === 'KR' || /(^|,)ko/.test(nav) ? 'ko' : 'en', false); });
  }
  // the site swaps page content in place: translate the new content too
  new MutationObserver(function () { if (busy) return; clearTimeout(window.__tnI18nT); window.__tnI18nT = setTimeout(function () { ensureSwitch(); if (lang === 'ko') apply(); }, 40); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); }); else setTimeout(start, 0);
})();
