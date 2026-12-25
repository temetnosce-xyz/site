// Temet Nosce site music.
// The music keeps playing while the visitor moves between pages of the site: links to the site's own
// pages swap the page content in place instead of reloading, so the player never stops.
// On by default: it starts as soon as the browser allows sound (usually the visitor's first tap, click or key).
// Turning it off is remembered.
(function () {
  if (window.__temetBgm) return; window.__temetBgm = true;
  var SRC = '/assets/bgm.mp3', LOOP_START = 0.5, LOOP_END = 0.5 + 5442716 / 44100, VOL = 0.38, KEY = 'temet_bgm';
  var PAGES = ['/', '/docs', '/roadmap', '/tokenomics'];
  var AC = window.AudioContext || window.webkitAudioContext;

  // ---- the button, in every page's header, left of Open dApp
  var CSS = '#bgm-btn{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;width:116px;height:40px;box-sizing:border-box;padding:0 12px;flex:none;border-radius:12px;border:1px solid #E54BD366;background:#140F2Ee6;color:#D4CCEE;font:600 12.5px Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;transition:border-color .25s,box-shadow .25s,color .25s}' +
    '#bgm-btn:hover{border-color:#E54BD3;color:#F7F3FF}' +
    '#bgm-btn.on{border-color:#E54BD3;color:#F4B5EE;box-shadow:0 0 16px #E54BD355}' +
    '#bgm-btn .bars{flex:none;display:flex;align-items:flex-end;gap:2px;height:14px}' +
    '#bgm-btn .bars i{display:block;width:3px;height:4px;border-radius:2px;background:currentColor;opacity:.7}' +
    '#bgm-btn.on .bars i{animation:bgmBar 1s ease-in-out infinite}' +
    '#bgm-btn.on .bars i:nth-child(2){animation-delay:.2s}#bgm-btn.on .bars i:nth-child(3){animation-delay:.45s}#bgm-btn.on .bars i:nth-child(4){animation-delay:.1s}' +
    '#bgm-btn.armed{border-color:#E54BD3aa;animation:bgmArm 1.8s ease-in-out infinite}' +
    '@keyframes bgmArm{0%,100%{box-shadow:0 0 0 #E54BD300}50%{box-shadow:0 0 16px #E54BD388}}' +
    '@keyframes bgmBar{0%,100%{height:3px}50%{height:14px}}' +
    '#bgm-btn .tick{position:relative;flex:1 1 auto;min-width:0;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 88%,transparent)}' +
    '#bgm-btn .tick span{display:inline-block;padding:0 22px 0 3px;font-weight:500;letter-spacing:.02em}' +
    '#bgm-btn .tick b{display:inline-block;font-weight:inherit;animation:bgmTick 16s linear infinite}' +
    '#bgm-btn:not(.on) .tick b{animation-play-state:paused}' +
    '@keyframes bgmTick{from{transform:translateX(-50%)}to{transform:translateX(0)}}' +
    '@media (prefers-reduced-motion: reduce){#bgm-btn .bars i,#bgm-btn.armed,#bgm-btn .tick b{animation:none!important}}';
  function ensureStyle() { if (!document.getElementById('bgm-style')) { var st = document.createElement('style'); st.id = 'bgm-style'; st.textContent = CSS; document.head.appendChild(st); } }
  function ensureButton() {
    if (!AC) return;
    ensureStyle();
    if (document.getElementById('bgm-btn')) return;
    var header = document.querySelector('header'); if (!header) return;
    var b = document.createElement('button');
    b.id = 'bgm-btn'; b.type = 'button';
    b.title = 'Music: Memoria · The Legend of Heroes IV — Copyright © Nihon Falcom Corporation';
    var TT = 'Memoria · The Legend of Heroes IV: A Tear of Vermillion';
    b.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="tick" aria-hidden="true"><b><span>' + TT + '</span><span>' + TT + '</span></b></span>';
    var dapp = header.querySelector('a[href="/app/Birthday"]');
    if (dapp) { dapp.style.marginLeft = '-14px'; header.insertBefore(b, dapp); } else header.appendChild(b);
    paint();
  }

  // ---- the player
  var ac, gain, buf, src, on = false;
  function remember(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} }
  function wanted() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function ctx() { if (!ac) { ac = new AC(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination); } return ac; }
  function paint() {
    var b = document.getElementById('bgm-btn'); if (!b) return;
    var playing = on && ac && ac.state === 'running';
    b.classList.toggle('on', !!playing);
    b.classList.toggle('armed', on && !playing);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
  }
  function load() {
    if (buf) return Promise.resolve(buf);
    return fetch(SRC).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ctx().decodeAudioData(a, ok, no); }); })
      .then(function (b) { buf = b; return b; });
  }
  function fadeTo(v, sec) { var t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + sec); }
  function resume() { if (!ac) return; var p = ac.resume(); if (p && p.then) p.then(paint, paint); else paint(); }
  function start() {
    if (!AC) return;
    on = true; ctx(); paint();
    load().then(function (b) {
      if (!on) return;
      if (!src) { src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = LOOP_START; src.loopEnd = LOOP_END; src.connect(gain); src.start(0, 0); }
      fadeTo(VOL, 2.0); resume();
    }).catch(function () { on = false; paint(); });
  }
  function stop() {
    on = false; remember(false); paint();
    if (!ac) return;
    fadeTo(0, 0.8);
    setTimeout(function () { if (!on && ac) ac.suspend().then(paint); }, 900);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#bgm-btn'); if (!b) return;
    if (on && ac && ac.state !== 'running') { resume(); return; }   // still waiting for permission: this click gives it
    if (on) stop(); else { remember(true); start(); }
  });
  // keeps playing in a background tab; only makes sure it is running again when the visitor comes back
  document.addEventListener('visibilitychange', function () { if (ac && on && !document.hidden && ac.state !== 'running') resume(); });
  ['pointerdown', 'keydown', 'touchend'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.target && e.target.closest && e.target.closest('#bgm-btn')) return;
      if (on && ac && ac.state !== 'running' && !document.hidden) resume();
    }, true);
  });

  // ---- moving between the site's pages without reloading
  var cache = {};
  function pathOf(u) { var p = u.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/'; return p; }
  function isSitePage(u) { return u.origin === location.origin && PAGES.indexOf(pathOf(u)) >= 0; }
  function fetchPage(p) { if (!cache[p]) cache[p] = fetch(p === '/' ? '/' : p, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }); return cache[p]; }
  function swapHead(doc) {
    var keep = function (el) { return el.id === 'bgm-style'; };
    var isStyle = function (el) { return el.tagName === 'STYLE' || (el.tagName === 'LINK' && /stylesheet|preconnect/.test(el.rel)); };
    var cur = Array.prototype.filter.call(document.head.children, function (el) { return isStyle(el) && !keep(el); });
    var next = Array.prototype.filter.call(doc.head.children, isStyle);
    var curHtml = cur.map(function (el) { return el.outerHTML; }), nextHtml = next.map(function (el) { return el.outerHTML; });
    next.forEach(function (el, i) { if (curHtml.indexOf(nextHtml[i]) < 0) document.head.insertBefore(document.importNode(el, true), document.getElementById('bgm-style')); });
    cur.forEach(function (el, i) { if (nextHtml.indexOf(curHtml[i]) < 0) el.remove(); });
    if (doc.title) document.title = doc.title;
    ['description', 'og:title', 'og:description'].forEach(function (k) {
      var a = doc.head.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]'), b = document.head.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (a && b) b.setAttribute('content', a.getAttribute('content'));
    });
  }
  function go(url, push) {
    var u = new URL(url, location.href);
    return fetchPage(pathOf(u)).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      swapHead(doc);
      Array.prototype.slice.call(document.body.attributes).forEach(function (a) { document.body.removeAttribute(a.name); });
      Array.prototype.slice.call(doc.body.attributes).forEach(function (a) { document.body.setAttribute(a.name, a.value); });
      doc.body.querySelectorAll('script').forEach(function (s) { s.remove(); });
      document.body.innerHTML = doc.body.innerHTML;
      if (push) history.pushState({ temet: 1 }, '', u.pathname + u.search + u.hash);
      ensureButton();
      var target = u.hash && u.hash !== '#top' && document.getElementById(decodeURIComponent(u.hash.slice(1)));
      if (target) target.scrollIntoView(); else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }).catch(function () { location.href = u.href; });
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var u = new URL(a.getAttribute('href'), location.href);
    var toTop = (u.origin === location.origin && u.hash === '#top') || (isSitePage(u) && pathOf(u) === pathOf(location) && !u.hash);
    if (toTop && pathOf(u) === pathOf(location)) {   // logo, Back to top: back to the first screen of this page, clean address
      e.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      if (location.hash) history.replaceState({ temet: 1 }, '', location.pathname + location.search);
      return;
    }
    if (!isSitePage(u)) return;
    if (pathOf(u) === pathOf(location) && u.search === location.search) return;   // same page: let anchors scroll as usual
    e.preventDefault();
    go(u.href, true);
  });
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u = new URL(a.getAttribute('href'), location.href);
    if (isSitePage(u) && pathOf(u) !== pathOf(location)) fetchPage(pathOf(u)).catch(function () {});
  });
  history.replaceState({ temet: 1 }, '', location.href);
  var lastPath = pathOf(location);
  window.addEventListener('popstate', function () {
    var p = pathOf(location);
    if (p !== lastPath && PAGES.indexOf(p) >= 0) go(location.href, false);
    lastPath = p;
  });
  var _push = history.pushState;
  history.pushState = function () { var r = _push.apply(history, arguments); lastPath = pathOf(location); return r; };

  ensureButton();
  if (AC && wanted()) start(); else paint();
})();
