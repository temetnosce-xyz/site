// Clean addresses: every screen has a path that matches its menu and tab names
(function () {
  var P = {
    Birthday: '/app/birth', Reveal: '/app/born', LoginFlow: '/app/connect', AddHour: '/app/oracle/hour',
    Home: '/app/lobby', Reading: '/app/oracle/temple', 'Reading?tab=today': '/app/oracle/today', CardChart: '/app/oracle/chart',
    Pro: '/app/stones/inventory', CubeWorkshop: '/app/stones/workshop', LevelUp: '/app/stones/levelup',
    CardDuel: '/app/stadium/duels', GymSouls: '/app/stadium/mist', Shop: '/app/shop', Me: '/app/mypage'
  };
  var BACK = {};
  for (var k in P) BACK[P[k]] = k.split('?')[0];
  BACK['/app/oracle'] = 'Reading'; BACK['/app/stones'] = 'Pro'; BACK['/app/stadium'] = 'CardDuel';
  var path = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
  var last = path.split('/').pop();
  window.TN_PAGE = BACK[path] || last || 'Birthday';
  window.TN_URL = function (name) {
    if (name.charAt(0) === '/') return name;
    if (P[name]) return P[name];
    var base = name.split('?')[0], q = name.indexOf('?') > -1 ? name.slice(name.indexOf('?')) : '';
    return P[base] ? P[base] + q : '/app/' + name;
  };
  // an old address (/app/Reading) or a bare section (/app/oracle) moves to the clean one
  var want = null;
  if (/^\/app\/(oracle|stones|stadium)$/.test(path)) want = P[BACK[path]];
  else if (!BACK[path] && P[last]) want = /tab=today/.test(location.search) && last === 'Reading' ? P['Reading?tab=today'] : P[last];
  if (want && want !== path) location.replace(want + location.hash);
})();

// Temet Nosce prototype: links between the screens, and a small screen menu.
(function () {
  var PAGES = [
    ['Your birthday', 'Birthday', 'Start'],
    ['Your card is born', 'Reveal', 'Start'],
    ['Add your birth hour', 'AddHour', 'Start'],
    ['Sign in', 'LoginFlow', 'Start'],
    ['Lobby', 'Home', 'Play'],
    ['Your chart', 'CardChart', 'Oracle'],
    ['Inventory', 'Pro', 'Stones'],
    ['Level up', 'LevelUp', 'Stones'],
    ['The Oracle', 'Reading', 'Oracle'],
    ['Duels', 'CardDuel', 'Stadium'],
    ['The Mist', 'GymSouls', 'Stadium'],
    ['Workshop · Delphic cube', 'CubeWorkshop', 'Stones'],
    ['Shop', 'Shop', 'Market'],
    ['My page', 'Me', 'You']
  ];
  // keys used by the side rail (r:) and by the places on the map (p:)
  var GO = {
    'r:map': 'Home', 'r:card': 'Pro', 'r:stadium': 'CardDuel', 'r:gym': 'GymSouls', 'r:reading': 'Reading', 'r:shop': 'Shop', 'r:me': 'Me',
    'p:reading': 'CardChart', 'p:sun': 'Reading', 'p:stones': 'Pro', 'p:cube': 'CubeWorkshop', 'p:spring': 'Home',
    'p:gym': 'GymSouls', 'p:stadium': 'CardDuel', 'p:shop': 'Shop'
  };
  // links found by their words
  var BY_TEXT = [
    [/^read your whole chart/i, 'CardChart'], [/^fight now/i, 'CardDuel'],
    [/^read today/i, 'Reading?tab=today'], [/^set stones in their seats/i, 'Pro'], [/^merge$/i, 'CubeWorkshop'],
    [/^add my birth hour/i, 'AddHour'], [/^open my hour pillar/i, 'Reveal'], [/^inventory$/i, 'Pro'], [/^chart$/i, 'CardChart'],
    [/^know\s*thyself/i, 'Reveal'], [/^temet nosce$/i, '/']
  ];
  var here = window.TN_PAGE;
  function url(name) { return window.TN_URL(name); }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented && !e.target.closest('[data-go]')) return;
    var a = e.target.closest && e.target.closest('a, button, [data-go]'); if (!a) return;
    if (a.closest('#tn-menu')) return;
    if (a.tagName === 'BUTTON' && a.type === 'submit' && a.form && here === 'Birthday') return; // the birthday form checks the date first
    if (/^start playing/i.test((a.textContent || '').replace(/\s+/g, ' ').trim()) || a.closest('#tn-w')) return;
    var dest = null, go = a.getAttribute('data-go');
    if (go && GO[go]) dest = GO[go];
    if (!dest && a.tagName === 'A') {
      var h = a.getAttribute('href') || '';
      var m = h.match(/^([A-Za-z]+)\.dc\.html(\?[^#]*)?/);
      if (m) dest = m[1] === 'Landing' ? '/' : m[1] + (m[2] || '');
    }
    if (!dest) {
      var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      for (var i = 0; i < BY_TEXT.length; i++) if (BY_TEXT[i][0].test(t)) { dest = BY_TEXT[i][1]; break; }
    }
    if (dest) { e.preventDefault(); location.href = url(dest); return; }
    if (a.tagName === 'A' && (a.getAttribute('href') || '') === '#') e.preventDefault();
  }, true);

  // ---- screen menu
  var css = '#tn-menu{position:fixed;right:16px;bottom:16px;z-index:9999;font:500 13px Inter,system-ui,sans-serif;color:#F7F3FF}' +
    '#tn-menu>button{display:flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:12px;border:1px solid #E54BD3aa;background:#140F2Ef2;color:#F4B5EE;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.08em;cursor:pointer;box-shadow:0 8px 24px #0008,0 0 16px #E54BD333}' +
    '#tn-menu .pn{position:absolute;right:0;bottom:48px;width:260px;max-height:70vh;overflow:auto;padding:10px;border-radius:14px;border:1px solid #B79CFF3d;background:#120D2Af7;box-shadow:0 16px 40px #000a;display:none}' +
    '#tn-menu.open .pn{display:block}' +
    '#tn-menu .g{margin:8px 6px 4px;font:600 10px "JetBrains Mono",monospace;letter-spacing:.14em;color:#8E86B0}' +
    '#tn-menu a{display:block;padding:8px 10px;border-radius:8px;color:#D4CCEE;text-decoration:none}' +
    '#tn-menu a:hover{background:#E54BD31f;color:#F7F3FF}#tn-menu a.on{background:#E54BD32e;color:#F4B5EE}' +
    '#tn-menu .ft{margin-top:6px;padding:8px 10px;border-top:1px solid #B79CFF26;font-size:11.5px;color:#8E86B0}' +
    '#tn-proto{position:fixed;left:16px;bottom:16px;z-index:9998;padding:6px 10px;border-radius:8px;border:1px solid #B79CFF3d;background:#140F2Ee6;font:600 10px "JetBrains Mono",monospace;letter-spacing:.14em;color:#A097C4}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'tn-menu';
  var groups = {}, order = [];
  PAGES.forEach(function (p) { if (!groups[p[2]]) { groups[p[2]] = []; order.push(p[2]); } groups[p[2]].push(p); });
  var html = '<div class="pn">';
  order.forEach(function (g) {
    html += '<div class="g">' + g.toUpperCase() + '</div>';
    groups[g].forEach(function (p) { html += '<a href="/app/' + p[1] + '"' + (p[1] === here ? ' class="on"' : '') + '>' + p[0] + '</a>'; });
  });
  html += '<div class="ft"><a href="/" style="padding:0;display:inline">← temetnosce.xyz</a></div></div><button type="button" aria-expanded="false">SCREENS ▴</button>';
  box.innerHTML = html;
  box.querySelector('button').addEventListener('click', function () {
    var o = box.classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) box.classList.remove('open'); });
  var tag = document.createElement('div'); tag.id = 'tn-proto'; tag.textContent = 'PROTOTYPE · SAMPLE DATA';
  function add() { document.body.appendChild(box); document.body.appendChild(tag); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);

  // the sign-in explainer has no button of its own: give it one
  if (here === 'LoginFlow') {
    var go = document.createElement('a'); go.href = '/app/Home';
    go.textContent = 'Signed in · start playing →';
    go.setAttribute('style', 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9997;display:flex;align-items:center;height:48px;padding:0 24px;border-radius:12px;background:linear-gradient(100deg,#DD45CC,#A657DF);color:#fff;text-decoration:none;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px #E54BD355');
    if (document.body) document.body.appendChild(go); else document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(go); });
  }
  if (here === 'LevelUp') {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (b && /^confirm$/i.test(b.textContent.trim())) setTimeout(function () { location.href = window.TN_URL('CardChart'); }, 600);
    });
  }
})();

// ---- Birthday: the form works (digits only, HH : MM, "I don't know" toggles the hour)
(function () {
  var here = window.TN_PAGE;
  if (here !== 'Birthday') return;
  function init() {
    var hour = document.querySelector('input[aria-label="Time of birth"]');
    var box = document.querySelector('[role="checkbox"]');
    var note = document.querySelector('[role="note"]');
    if (!hour || !box) return setTimeout(init, 50);
    var tick = box.querySelector('span');
    function paint(on) {
      box.setAttribute('aria-checked', on ? 'true' : 'false');
      box.style.borderColor = on ? '#2FE6FF' : '#B79CFF52';
      box.style.background = on ? '#2FE6FF14' : '#0D0A1F';
      box.style.color = on ? '#C8F8FF' : '#A097C4';
      if (tick) { tick.style.background = on ? '#2FE6FF' : 'transparent'; tick.style.border = on ? '0' : '1.5px solid #6E6590'; tick.textContent = on ? '✓' : ''; }
      hour.disabled = on; hour.style.opacity = on ? '.45' : '1';
      if (on) hour.value = '';
      if (note) note.style.display = on ? '' : 'none';
    }
    box.style.cursor = 'pointer'; box.tabIndex = 0;
    box.addEventListener('click', function () { paint(box.getAttribute('aria-checked') !== 'true'); if (!hour.disabled) hour.focus(); });
    box.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); box.click(); } });
    paint(false);
    document.querySelectorAll('input[inputmode="numeric"]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var d = inp.value.replace(/\D/g, '');
        if (inp === hour) { d = d.slice(0, 4); inp.value = d.length > 2 ? d.slice(0, 2) + ' : ' + d.slice(2) : d; }
        else inp.value = d.slice(0, +inp.maxLength || 4);
        mark(inp, false); if (err) err.style.display = 'none';
      });
    });
    // a real date only: no older than the longest human life (122 years) and not after today, a real month and day, a real hour
    var form = hour.closest('form'), yI = document.querySelector('input[aria-label="Year of birth"]'), mI = document.querySelector('input[aria-label="Month of birth"]'), dI = document.querySelector('input[aria-label="Day of birth"]');
    var err = document.createElement('div');
    err.setAttribute('role', 'alert');
    err.style.cssText = 'display:none;margin-top:-12px;padding:10px 14px;border-radius:10px;border:1px solid #FF6B8A66;background:#FF3B5C14;color:#FFB3C1;font-size:13px;line-height:1.5';
    var grid = yI && yI.closest('label') && yI.closest('label').parentNode; if (grid) grid.after(err);
    function mark(inp, bad) { if (inp) inp.style.borderColor = bad ? '#FF6B8A' : '#B79CFF52'; }
    function fail(inp, msg) { mark(inp, true); err.textContent = msg; err.style.display = ''; if (inp) inp.focus(); }
    if (form) form.addEventListener('submit', function (e) {
      [yI, mI, dI, hour].forEach(function (i) { mark(i, false); });
      var now = new Date(Date.now() + 9 * 3600e3), Y = now.getUTCFullYear();
      var y = +yI.value, m = +mI.value, d = +dI.value;
      var bad = null;
      var MIN = Y - 122; // the longest verified human life is 122 years (Jeanne Calment, 1875-1997)
      if (yI.value.length !== 4 || y < MIN || y > Y) bad = [yI, 'Enter a year between ' + MIN + ' and ' + Y + '.'];
      else if (!m || m < 1 || m > 12) bad = [mI, 'Enter a month from 01 to 12.'];
      else { var last = new Date(Date.UTC(y, m, 0)).getUTCDate(); if (!d || d < 1 || d > last) bad = [dI, 'That month has ' + last + ' days. Enter a day from 01 to ' + last + '.']; }
      if (!bad && Date.UTC(y, m - 1, d) > Date.UTC(Y, now.getUTCMonth(), now.getUTCDate())) bad = [dI, 'That date has not happened yet.'];
      if (!bad && !hour.disabled && hour.value) { var hm = hour.value.replace(/\D/g, ''); if (hm.length !== 4 || +hm.slice(0, 2) > 23 || +hm.slice(2) > 59) bad = [hour, 'Enter the hour as HH : MM, from 00 : 00 to 23 : 59.']; }
      if (!bad && !hour.disabled && !hour.value) bad = [hour, 'Enter your birth hour, or tick “I don’t know”.'];
      if (bad) { e.preventDefault(); e.stopImmediatePropagation(); fail(bad[0], bad[1]); return; }
      try { localStorage.setItem('tn_birth', JSON.stringify({ y: y, m: m, d: d, h: hour.disabled ? null : hour.value })); } catch (x) {}
      e.preventDefault(); location.href = window.TN_URL('Reveal');
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 50); }); else setTimeout(init, 50);
})();

// ---- Wallet sign-in (simulated): wallet list → sign message → ID from the sign-in canister → saved
(function () {
  var PID = 'x4ok3-ftbwh-ttexr-6yq3b-mkqzd-5lbsh-gq7yv-wu4jq-2gtdz-jxojc-5pae';
  var SHORT = 'x4ok3-ftbwh…5pae';
  var WALLETS = [['Binance Wallet', 'binance', '#F0B90B'], ['OKX Wallet', 'okx', '#FFFFFF'], ['Bitget Wallet', 'bitget', '#00F0FF'], ['Trust Wallet', 'trust', '#3375BB'], ['MetaMask', 'metamask', '#F6851B']];
  var css = '#tn-w{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:#05031099;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Inter,system-ui,sans-serif;color:#F7F3FF}' +
    '#tn-w.on{display:flex}#tn-w .bx{position:relative;width:400px;max-width:calc(100vw - 32px);border-radius:20px;padding:1.5px;background:linear-gradient(160deg,#2FE6FF,#E54BD3 55%,#8B5CFF);box-shadow:0 30px 80px #000c,0 0 40px #E54BD333}' +
    '#tn-w .in{border-radius:19px;background:linear-gradient(180deg,#1A1433,#0E0A21);padding:22px}' +
    '#tn-w .k{font:600 10px "JetBrains Mono",monospace;letter-spacing:.16em;color:#EE86E2}#tn-w h3{margin:8px 0 4px;font-size:21px}#tn-w p{margin:0;font-size:13px;line-height:1.55;color:#B9AEDB}' +
    '#tn-w .x{position:absolute;right:14px;top:12px;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#A097C4;font-size:18px;cursor:pointer}#tn-w .x:hover{background:#ffffff12;color:#fff}' +
    '#tn-w .ls{display:flex;flex-direction:column;gap:8px;margin-top:16px}#tn-w .it{display:flex;align-items:center;gap:12px;height:54px;padding:0 14px;border-radius:12px;border:1px solid #B79CFF33;background:#0D0A1F;color:#F7F3FF;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;text-align:left}' +
    '#tn-w .it:hover{border-color:#E54BD3;background:#E54BD314}#tn-w .lg{flex:none;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;font:700 13px Inter;color:#0B0820}#tn-w .lg img{width:100%;height:100%;object-fit:contain}' +
    '#tn-w .sub{margin-left:auto;font:500 11px "JetBrains Mono",monospace;color:#8E86B0}#tn-w .or{display:flex;align-items:center;gap:10px;margin:14px 0 4px;font:600 10px "JetBrains Mono",monospace;letter-spacing:.14em;color:#6E6590}#tn-w .or:before,#tn-w .or:after{content:"";flex:1;height:1px;background:#B79CFF26}' +
    '#tn-w .sig{margin-top:16px;padding:14px;border-radius:12px;border:1px solid #B79CFF33;background:#0A0818;font:12px/1.6 "JetBrains Mono",monospace;color:#D4CCEE;white-space:pre-wrap}' +
    '#tn-w .row{display:flex;gap:8px;margin-top:16px}#tn-w .b{flex:1;height:46px;border-radius:12px;border:1px solid #B79CFF3d;background:transparent;color:#D4CCEE;font:600 14px Inter;cursor:pointer}' +
    '#tn-w .b.p{border:0;background:linear-gradient(100deg,#DD45CC,#A657DF);color:#fff;box-shadow:0 8px 20px #E54BD344}#tn-w .free{display:inline-flex;margin-top:10px;padding:3px 8px;border-radius:6px;border:1px solid #2BF5A655;color:#2BF5A6;font:600 10px "JetBrains Mono",monospace;letter-spacing:.1em}' +
    '#tn-w .st{display:flex;flex-direction:column;gap:10px;margin-top:16px}#tn-w .s{display:flex;align-items:center;gap:10px;font-size:13px;color:#8E86B0}#tn-w .s i{flex:none;width:18px;height:18px;border-radius:50%;border:1.5px solid #6E6590;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:11px}' +
    '#tn-w .s.ok{color:#F7F3FF}#tn-w .s.ok i{border-color:#2BF5A6;background:#2BF5A6;color:#061A12}#tn-w .s.go i{border-color:#E54BD3;border-top-color:transparent;animation:tnspin .8s linear infinite}@keyframes tnspin{to{transform:rotate(360deg)}}' +
    '#tn-w .pid{margin-top:14px;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;border:1px solid #2FE6FF66;background:#2FE6FF10;font:600 13px "JetBrains Mono",monospace;color:#C8F8FF}#tn-w .pid b{width:8px;height:8px;border-radius:50%;background:#2FE6FF;box-shadow:0 0 8px #2FE6FF}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var w = document.createElement('div'); w.id = 'tn-w'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
  w.innerHTML = '<div class="bx"><div class="in"></div><button class="x" type="button" aria-label="Close">×</button></div>';
  var body = w.querySelector('.in'), timers = [];
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function close() { clear(); w.classList.remove('on'); }
  w.querySelector('.x').onclick = close;
  w.addEventListener('click', function (e) { if (e.target === w) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function logo(key, col, name) {
    return '<span class="lg" style="background:' + col + '"><img src="/assets/wallets/' + key + '.svg" alt="" onerror="this.remove()">' + '</span>';
  }
  function pick() {
    var h = '<span class="k">SIGN IN · STEP 1 OF 3</span><h3>Connect your wallet</h3><p>Pick the wallet you already use. Signing in is free: nothing is sent, so there is no gas.</p><div class="ls">';
    WALLETS.forEach(function (x) { h += '<button class="it" type="button" data-w="' + x[0] + '">' + logo(x[1], x[2], x[0]) + x[0] + '<span class="sub">EVM</span></button>'; });
    h += '</div>';
    body.innerHTML = h;
    body.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { sign(b.getAttribute('data-w')); }; });
  }
  function sign(name) {
    var nonce = Math.random().toString(16).slice(2, 10);
    body.innerHTML = '<span class="k">SIGN IN · STEP 2 OF 3</span><h3>Signature request</h3><p>' + name + ' asks you to sign this message.</p>' +
      '<div class="sig">temetnosce.xyz wants you to sign in.\n\nNo transaction. No gas.\nNonce: ' + nonce + '\nIssued: ' + new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC</div>' +
      '<span class="free">FREE · NOTHING IS SENT</span><div class="row"><button class="b" type="button" data-a="back">Cancel</button><button class="b p" type="button" data-a="sign">Sign</button></div>';
    body.querySelector('[data-a=back]').onclick = pick;
    body.querySelector('[data-a=sign]').onclick = verify;
  }
  function verify() {
    var nm = (window.tnName ? window.tnName() : 'Earth89'); var steps = ['Signature checked by the sign-in canister', 'Your ID on the Internet Computer is ready', 'The name “' + nm + '” is yours, and your character is saved'];
    body.innerHTML = '<span class="k">SIGN IN · STEP 3 OF 3</span><h3>Getting your ID</h3><p>The same wallet always gets the same ID.</p><div class="st">' +
      steps.map(function (t) { return '<span class="s"><i></i>' + t + '</span>'; }).join('') + '</div><div class="pid" style="display:none"><b></b>' + SHORT + '</div>' +
      '<div class="row" style="display:none"><button class="b p" type="button" data-a="go">Start playing →</button></div>';
    var ss = body.querySelectorAll('.s');
    ss.forEach(function (el, i) {
      timers.push(setTimeout(function () { el.className = 's go'; }, 150 + i * 750));
      timers.push(setTimeout(function () { el.className = 's ok'; el.querySelector('i').textContent = '✓'; if (i === 1) body.querySelector('.pid').style.display = 'flex'; }, 750 + i * 750));
    });
    timers.push(setTimeout(function () {
      try { localStorage.setItem('tn_wallet', PID); } catch (e) {}
      var r = body.querySelector('.row'); r.style.display = 'flex';
      r.querySelector('[data-a=go]').onclick = function () { location.href = window.TN_URL('Home'); };
    }, 750 + steps.length * 750));
  }
  function connected() {
    body.innerHTML = '<span class="k">SIGNED IN</span><h3>Your wallet</h3><p>This ID keeps your card, stones and AETHER.</p><div class="pid"><b></b>' + SHORT + '</div>' +
      '<div class="row"><button class="b" type="button" data-a="out">Sign out</button><button class="b p" type="button" data-a="ok">Done</button></div>';
    body.querySelector('[data-a=ok]').onclick = close;
    body.querySelector('[data-a=out]').onclick = function () { try { localStorage.removeItem('tn_wallet'); } catch (e) {} location.href = window.TN_URL('Birthday'); };
  }
  function open(mode) { clear(); (mode === 'manage' ? connected : pick)(); w.classList.add('on'); }
  window.tnWallet = open;
  function add() { document.body.appendChild(w); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, button, span, div'); if (!a || w.contains(e.target) || (document.getElementById('tn-menu') || {}).contains && document.getElementById('tn-menu').contains(e.target)) return;
    var el = e.target.closest('a, button');
    var t = el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : '';
    if (el && /^start playing/i.test(t)) { e.preventDefault(); e.stopImmediatePropagation(); open('connect'); return; }
    // the ID chip in a header
    var chip = e.target.closest('*'); var hit = null;
    for (var n = e.target; n && n !== document.body; n = n.parentElement) { if (/x4ok3-ftbwh/.test(n.textContent || '') && (n.textContent || '').length < 40) { hit = n; } else break; }
    if (hit) { e.preventDefault(); e.stopImmediatePropagation(); open(localStorage.getItem('tn_wallet') ? 'manage' : 'connect'); }
  }, true);
})();

// ---- Character name: chosen on the card at birth, shown on every screen
(function () {
  var KEY = 'tn_name', SAMPLE = 'Juno89';
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  window.tnName = function () { return get() || 'Earth89'; };
  // Letters and numbers in any language (Korean, Japanese, Chinese, Thai, Cyrillic, Vietnamese…), no spaces or symbols,
  // one writing system per name so look-alike letters from two scripts cannot copy someone else's name.
  var SCRIPTS = [/\p{Script=Latin}/u, /\p{Script=Hangul}/u, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,
    /\p{Script=Cyrillic}/u, /\p{Script=Thai}/u, /\p{Script=Greek}/u, /\p{Script=Arabic}/u];
  var seg = (window.Intl && Intl.Segmenter) ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  function chars(v) { return seg ? Array.from(seg.segment(v), function (x) { return x.segment; }) : Array.from(v); }
  // width units: Korean, Chinese and Japanese characters count as 2, everything else as 1; at most 12 units
  // (12 Latin letters or 6 Hangul / kanji), at least 2 characters
  var WIDE = /[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  function units(c) { return WIDE.test(c) ? 2 : 1; }
  function clean(v) {
    v = (v || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]/gu, '');
    var out = '', n = 0;
    chars(v).some(function (c) { var u = units(c); if (n + u > 12) return true; n += u; out += c; return false; });
    return out;
  }
  function oneScript(v) {
    var used = SCRIPTS.filter(function (re) { return re.test(v); }).length;
    var other = /\p{L}/u.test(v.replace(/[\p{Script=Latin}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Cyrillic}\p{Script=Thai}\p{Script=Greek}\p{Script=Arabic}]/gu, '')) ? 1 : 0;
    return used + other <= 1;
  }
  window.tnNameCheck = function (v) { var c = clean(v); return { value: c, ok: chars(c).length >= 2 && oneScript(c) }; };
  function apply(t) {
    var r = window.tnNameCheck(t.value);
    if (r.value !== t.value) t.value = r.value;
    if (r.ok) set(r.value);
    t.style.borderBottomColor = r.ok ? '#FFC93C99' : '#FF3B3B';
    t.title = r.ok ? '' : (oneScript(r.value) ? 'At least 2 letters or numbers' : 'Use one alphabet per name');
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.classList || !t.classList.contains('k-nameIn')) return;
    if (e.isComposing) return; // let Korean, Japanese and Chinese input finish the character first
    apply(t);
  }, true);
  document.addEventListener('compositionend', function (e) {
    var t = e.target; if (t && t.classList && t.classList.contains('k-nameIn')) apply(t);
  }, true);
  // other screens: the sample name becomes the visitor's
  function swap(root) {
    var n = get(); if (!n || n === SAMPLE) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), x, list = [];
    while ((x = w.nextNode())) if (x.nodeValue.indexOf(SAMPLE) >= 0) list.push(x);
    list.forEach(function (t) { t.nodeValue = t.nodeValue.split(SAMPLE).join(n); });
  }
  function start() {
    var r = document.getElementById('dc-root') || document.body;
    var inp = document.querySelector('.k-nameIn');
    if (inp && get()) inp.value = get();
    swap(r);
    new MutationObserver(function () { swap(r); }).observe(r, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 80); }); else setTimeout(start, 80);
})();

/* Keep the top-bar buttons inside the same right edge as the page content */
(function () {
  var st = document.createElement('style');
  st.textContent = 'header{padding-right:24px!important}';
  document.head.appendChild(st);
  var root = document.documentElement;
  function align() {
    var h = document.querySelector('header'), m = document.querySelector('main');
    if (!h || !m || h.id === 'tn-top') return;
    root.style.removeProperty('--tn-hdr-pr');
    var hs = getComputedStyle(h), ms = getComputedStyle(m);
    var basePR = parseFloat(hs.paddingRight) || 24;
    var hr = h.getBoundingClientRect().right - basePR;
    var mr = m.getBoundingClientRect().right - (parseFloat(ms.paddingRight) || 0);
    var d = hr - mr;
    if (d > 0.5) root.style.setProperty('--tn-hdr-pr', (basePR + d) + 'px');
  }
  var t; function soon() { clearTimeout(t); t = setTimeout(align, 60); }
  window.addEventListener('resize', soon);
  window.addEventListener('load', soon);
  if (document.readyState !== 'loading') soon(); else document.addEventListener('DOMContentLoaded', soon);
  setTimeout(align, 400); setTimeout(align, 1200);
  try { new MutationObserver(soon).observe(document.getElementById('dc-root') || document.body, { childList: true }); } catch (e) {}
})();

/* Pages drawn as a full screen (Gym, Level up) get the same left rail as the rest of the app */
(function () {
  var here = window.TN_PAGE;
  var ACTIVE = { GymSouls: 'stadium', LevelUp: 'card', AddHour: 'reading' }[here];
  if (!ACTIVE) return;
  var ICON = { map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15', card: 'M6 3h12l4 6-10 12L2 9z M2 9h20 M9 3l3 6 3-6 M12 9v12', stadium: 'M4 20l6-6 M14 4l6 6-9 9-6-6z', gym: 'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', reading: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5', shop: 'M5 8h14l-1 12H6z M9 8V6a3 3 0 0 1 6 0v2' };
  var R = [['Lobby', 'map'], ['Oracle', 'reading'], ['Stones', 'card'], ['Stadium', 'stadium'], ['Shop', 'shop']];
  function build() {
    if (document.getElementById('tn-rail') || document.querySelector('nav[aria-label="Main"]')) return;
    var st = document.createElement('style');
    st.textContent = '#tn-rail{position:fixed;left:0;top:0;bottom:0;width:72px;z-index:9990;box-sizing:border-box;border-right:1px solid #B79CFF1f;background:#0B0716e6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 0}' +
      '#tn-rail a{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#A097C4;text-decoration:none}' +
      '#tn-rail a:hover{color:#F7F3FF;background:#ffffff0d}#tn-rail a.on{color:#EE86E2;background:#E54BD31a;box-shadow:inset 0 0 0 1px #E54BD355}' +
      'body{padding-left:72px;box-sizing:border-box}' +
      '@media (max-width:760px){#tn-rail{width:60px}#tn-rail a{width:40px;height:40px}body{padding-left:60px}}' +
      '';
    document.head.appendChild(st);
    var nav = document.createElement('nav'); nav.id = 'tn-rail'; nav.setAttribute('aria-label', 'Main');
    nav.innerHTML = R.map(function (r) {
      return '<a href="#" data-go="r:' + r[1] + '" aria-label="' + r[0] + '" title="' + r[0] + '"' + (r[1] === ACTIVE ? ' class="on" aria-current="page"' : '') +
        '><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[r[1]] + '"></path></svg></a>';
    }).join('');
    document.body.appendChild(nav);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

/* Gym is drawn at a fixed 1240px width: shrink it on laptops, reflow it on phones */
(function () {
  var here = window.TN_PAGE;
  if (here !== 'GymSouls') return;
  var BOX = '#dc-root [style*="width: 1240px; display: flex"]';
  var st = document.createElement('style');
  st.textContent =
    '@media (min-width:901px){' + BOX + '{zoom:var(--tn-fit,1)}}' +
    '@media (max-width:900px){' +
      BOX + '{width:100%!important;padding:0 14px;box-sizing:border-box;overflow-x:auto;-webkit-overflow-scrolling:touch}' +
      BOX + '>*:not([data-arena]){position:sticky;left:0;max-width:calc(100vw - 60px - 28px);box-sizing:border-box}' +
      BOX + '>div:first-child{flex-wrap:wrap}' +
      BOX + '>[style*="repeat(4"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}' +
      '#dc-root [data-arena]{flex:none;zoom:.62}' +
      BOX + ' h1{font-size:24px!important}' +
    '}';
  document.head.appendChild(st);
  function fit() {
    var k = Math.min(1, (document.documentElement.clientWidth - 72 - 40) / 1240);
    document.documentElement.style.setProperty('--tn-fit', String(Math.max(0.5, k)));
  }
  fit(); window.addEventListener('resize', fit);
})();

/* Level up on phones: stat rows stack their controls under the label */
(function () {
  var here = window.TN_PAGE;
  if (here !== 'LevelUp') return;
  var ROW = '#dc-root [style*="grid-template-columns: minmax(0, 1fr) 96px auto"]';
  var st = document.createElement('style');
  st.textContent = '@media (max-width:760px){' +
    ROW + '{grid-template-columns:minmax(0,1fr) auto!important;gap:10px 12px!important;padding:12px 14px!important}' +
    ROW + '>:last-child{grid-column:1 / -1}' +
    '#dc-root section[style*="flex: 2 1 640px"]{flex-basis:100%!important;padding:18px!important}' +
    '#dc-root section[style*="flex: 1 1 360px"]{flex-basis:100%!important}' +
    '#dc-root section[style*="minmax(280px"]{grid-template-columns:minmax(0,1fr)!important}' +
    '#dc-root [style*="max-width: 1344px"]{padding:0 14px;box-sizing:border-box}' +
  '}';
  document.head.appendChild(st);
})();

/* Screens drawn without the app's top bar get the same one as every other screen */
(function () {
  var here = window.TN_PAGE;
  var LOGO = '<span style="display:flex;align-items:center;gap:10px"><span aria-hidden="true" style="flex:none;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#3A1670,#160E36);box-shadow:0 0 0 1.5px #E54BD388,0 0 14px #E54BD344;display:flex;align-items:center;justify-content:center;overflow:hidden"><img src="/app/blob/990fee631ce3d72b3ed2e53cf80c0672.png" alt="" style="width:32px;height:32px;object-fit:contain;filter:drop-shadow(0 0 4px #A47CFF)"></span><span style="font-family:\'EB Garamond\',serif;font-weight:600;font-size:18px;letter-spacing:.18em;line-height:1;color:#F7F3FF;white-space:nowrap">TEMET NOSCE</span></span>';
  var CHIP = 'display:flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid #B79CFF3d;font-size:13px';
  var NM = (function () { try { return localStorage.getItem('tn_name') || 'Juno89'; } catch (e) { return 'Juno89'; } })();
  var RIGHT = '<span class="tn-right" style="margin-left:auto;display:flex;align-items:center;gap:8px">' +
    '<span title="Your wallet on BNB Smart Chain" style="display:flex;align-items:center;gap:6px;height:38px;box-sizing:border-box;padding:0 12px;border-radius:10px;border:1px solid #B79CFF3d;font-size:13px;white-space:nowrap;font-family:\'JetBrains Mono\',monospace"><span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;background:#2BF5A6;box-shadow:0 0 8px #2BF5A6"></span>0x3f…a9c1</span>' +
    '<span style="display:flex;align-items:center;gap:6px;height:38px;box-sizing:border-box;padding:0 12px;border-radius:10px;border:1px solid #B79CFF3d;font-size:13px;white-space:nowrap;font-family:\'JetBrains Mono\',monospace">1,240 <span style="color:#A097C4">AETHER</span></span>' +
    '<span data-go="r:me" title="My page" style="cursor:pointer;display:flex;align-items:center;gap:6px;height:38px;box-sizing:border-box;padding:0 12px;border-radius:10px;border:1px solid #B79CFF3d;font-size:13px;white-space:nowrap">' + NM + ' <span style="font-family:\'JetBrains Mono\',monospace;color:#A097C4">Lv 15</span></span>' +
    '<a href="#" data-go="r:stadium" style="display:flex;align-items:center;height:38px;box-sizing:border-box;padding:0 16px;border-radius:10px;background:linear-gradient(135deg,#E54BD3,#8B5CFF);color:#fff;text-decoration:none;font-weight:600;font-size:14px;white-space:nowrap;box-shadow:0 0 16px #E54BD355">Fight now →</a></span>';
  var TITLE = { GymSouls: 'Stadium', LevelUp: 'Stones', AddHour: 'Oracle' }[here];
  var ONBOARD = here === 'LoginFlow';
  if (!TITLE && !ONBOARD) return;
  function build() {
    if (document.getElementById('tn-top')) return;
    if (!/EB\+Garamond/.test(document.head.innerHTML)) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&family=Inter:wght@400;600&family=JetBrains+Mono:wght@400;600&display=swap'; document.head.appendChild(l); }
    var h = document.createElement('header'); h.id = 'tn-top';
    h.setAttribute('style', 'display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;padding:' + (ONBOARD ? '14px 32px' : '12px 24px') + ';border-bottom:1px solid #B79CFF1f;font-family:Inter,system-ui,sans-serif;color:#F7F3FF;background:transparent;position:relative;z-index:5');
    h.innerHTML = ONBOARD ? '<a href="/" style="color:inherit;text-decoration:none">' + LOGO + '</a>'
      : LOGO + '<span style="font-weight:600;font-size:16px;text-transform:uppercase;letter-spacing:.08em">' + TITLE + '</span>' + RIGHT;
    document.body.insertBefore(h, document.body.firstChild);
    if (here === 'LevelUp') { var sl = document.createElement('nav'); sl.setAttribute('aria-label', 'Stones'); sl.setAttribute('style', 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 24px;border-bottom:1px solid #B79CFF1f;font-family:Inter,system-ui,sans-serif;position:relative;z-index:5');
      sl.innerHTML = '<a href="Pro.dc.html" style="display:flex;align-items:center;min-height:38px;padding:0 18px;border-radius:8px;text-decoration:none;font-size:14px;border:1px solid #B79CFF3d;background:#15102F;color:#D4CCEE;">Inventory</a><a href="CubeWorkshop.dc.html" style="display:flex;align-items:center;min-height:38px;padding:0 18px;border-radius:8px;text-decoration:none;font-size:14px;border:1px solid #B79CFF3d;background:#15102F;color:#D4CCEE;">Workshop</a><a href="LevelUp.dc.html" style="display:flex;align-items:center;min-height:38px;padding:0 18px;border-radius:8px;text-decoration:none;font-size:14px;border:1px solid #E54BD3;background:#E54BD31f;color:#F4B5EE;font-weight:600;">Level up</a>';
      h.parentNode.insertBefore(sl, h.nextSibling); }
    if (here === 'GymSouls') { var sn = document.createElement('nav'); sn.setAttribute('aria-label', 'Stadium'); sn.setAttribute('style', 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 24px;border-bottom:1px solid #B79CFF1f;font-family:Inter,system-ui,sans-serif;position:relative;z-index:5');
      sn.innerHTML = '<a href="#" data-go="r:stadium" style="display:flex;align-items:center;min-height:38px;padding:0 18px;border-radius:8px;text-decoration:none;font-size:14px;border:1px solid #B79CFF3d;background:#15102F;color:#D4CCEE;">Duels</a><a href="#" data-go="r:gym" style="display:flex;align-items:center;min-height:38px;padding:0 18px;border-radius:8px;text-decoration:none;font-size:14px;border:1px solid #E54BD3;background:#E54BD31f;color:#F4B5EE;font-weight:600;">The Mist</a><span style="margin-left:auto;font-family:\'JetBrains Mono\',monospace;font-size:12px;color:#A097C4">turn-based hunting · where experience comes from</span>';
      h.parentNode.insertBefore(sn, h.nextSibling); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

/* AddHour on phones */
(function(){if(window.TN_PAGE!=='AddHour')return;var st=document.createElement('style');st.textContent='@media (max-width:760px){#dc-root input{min-width:0;width:100%}}';document.head.appendChild(st);})();

/* Reveal: the name field types itself once, in the visitor's language.
   Language: the one picked on the site, else the country from /api/geo, else the browser, else English. */
(function () {
  if (window.TN_PAGE !== 'Reveal') return;
  var st = document.createElement('style');
  st.textContent = '.k-caret{position:absolute;top:50%;width:2px;height:24px;margin-top:-12px;background:#FFC93C;box-shadow:0 0 6px #FFC93C;animation:kCaret 1s steps(1) infinite;pointer-events:none}@keyframes kCaret{50%{opacity:0}}';
  document.head.appendChild(st);
  var BY_COUNTRY = { KR: 'ko', JP: 'ja', CN: 'zh', SG: 'zh', TW: 'zh', HK: 'zh', MO: 'zh', TH: 'th', RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru' };
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function pick(l) { l = (l || '').toLowerCase(); var b = l.split('-')[0]; return ['ko', 'ja', 'zh', 'th', 'ru'].indexOf(b) >= 0 ? b : 'en'; }
  function lang() {
    var chosen = ls('tn_lang'); if (chosen) return Promise.resolve(pick(chosen));
    var local = ls('tn_lang_local'); if (local) return Promise.resolve(pick(local));
    return fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (g) { if (g && g.country) return BY_COUNTRY[g.country] || 'en'; return pick((navigator.languages || [navigator.language])[0]); });
  }
  // a script is a list of moves: ['type', [frames...], holdLast] or ['erase', toLength]
  var SCRIPTS = {
    ko: [['type', ['x', 'xp', 'xpa', 'xpap', 'xpapt'], 900], ['erase', 0], ['type', ['ㅌ', '테', '테ㅁ', '테메', '테멧'], 0]],
    ru: [['type', ['N', 'Nt', 'Ntv', 'Ntvt', 'Ntvtn'], 900], ['erase', 0], ['type', ['Т', 'Те', 'Тем', 'Теме', 'Темет'], 0]],
    ja: [['type', ['t', 'て', 'てm', 'てめ', 'てめt', 'てめと'], 650], ['type', ['テメト'], 0]],
    zh: [['type', ['t', 'te', 'tem', 'teme', 'temei'], 650], ['type', ['特梅'], 0]],
    th: [['type', ['เ', 'เท', 'เทเ', 'เทเม', 'เทเมท'], 0]],
    en: [['type', ['T', 'Te', 'Tem', 'Temt', 'Temte'], 700], ['erase', 3], ['type', ['Teme', 'Temet'], 0]]
  };
  function run(L) {
    var inp = document.querySelector('.k-nameIn'); if (!inp) return setTimeout(function () { run(L); }, 200);
    var pill = inp.closest('label'), stop = false, timer;
    var caret = document.createElement('span'); caret.className = 'k-caret'; caret.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas').getContext('2d');
    function place() {
      var cs = getComputedStyle(inp); cv.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      caret.style.left = (inp.offsetLeft + Math.min(cv.measureText(inp.value).width, inp.clientWidth) + 2) + 'px';
    }
    function end() { stop = true; clearTimeout(timer); if (caret.parentNode) caret.parentNode.removeChild(caret); }
    ['focus', 'pointerdown', 'keydown'].forEach(function (ev) { inp.addEventListener(ev, end, { once: true }); });
    var steps = [], cur = inp.value, i;
    for (i = cur.length - 1; i >= 0; i--) steps.push([cur.slice(0, i), 60]);
    steps.push(['', 380]); cur = '';
    (SCRIPTS[L] || SCRIPTS.en).forEach(function (m) {
      if (m[0] === 'type') m[1].forEach(function (v, k, a) { steps.push([v, k === a.length - 1 ? (m[2] || 400) : 160]); cur = v; });
      else { for (i = cur.length - 1; i >= m[1]; i--) steps.push([cur.slice(0, i), 85]); steps[steps.length - 1][1] = 380; cur = cur.slice(0, m[1]); }
    });
    var n = 0;
    function tick() {
      if (stop || n >= steps.length) return;
      inp.value = steps[n][0]; place(); timer = setTimeout(tick, steps[n][1]); n++;
    }
    timer = setTimeout(function () { if (stop) return; pill.appendChild(caret); place(); timer = setTimeout(tick, 700); }, 5200);
  }
  function go() { lang().then(run); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 120); }); else setTimeout(go, 120);
})();

/* The name chip in every top bar opens My page */
(function () {
  function mark() {
    document.querySelectorAll('header span').forEach(function (s) {
      if (s.getAttribute('data-go')) return;
      if (/^\S+\s+Lv\s*\d+$/.test((s.textContent || '').trim()) && s.children.length <= 1) { s.setAttribute('data-go', 'r:me'); s.style.cursor = 'pointer'; s.title = 'My page'; }
    });
  }
  setInterval(mark, 800); setTimeout(mark, 200);
})();

/* Top bar on phones: keep the name and the main button, let the rest wrap */
(function () {
  var st = document.createElement('style');
  st.textContent = '@media (max-width:900px){.tn-right{flex-wrap:wrap;justify-content:flex-end}.tn-right>span:first-child{display:none!important}}@media (max-width:560px){.tn-right>span:nth-child(2){display:none!important}}';
  document.head.appendChild(st);
})();

/* One content column on every screen: the top bar, the tab row and the page all share the same left and right edge */
(function () {
  var here = window.TN_PAGE;
  if (/^(Birthday|Reveal|LoginFlow)$/.test(here)) return;
  var G = 'max(24px, calc((100% - 1320px) / 2))';
  var st = document.createElement('style');
  st.textContent =
    'header, nav[aria-label="Oracle"], nav[aria-label="Reading"], nav[aria-label="Stones"], nav[aria-label="Stadium"], nav[aria-label="Your card"]{padding-left:' + G + '!important;padding-right:' + G + '!important;box-sizing:border-box!important}' +
    'main{max-width:none!important;width:100%!important;margin-left:0!important;margin-right:0!important;padding-left:' + G + '!important;padding-right:' + G + '!important;box-sizing:border-box!important}' +
    'main > section, main > div{max-width:100%!important}';
  document.head.appendChild(st);
})();

/* Left rail: bigger icons, and the Oracle tab shows the Oracle herself */
(function () {
  var st = document.createElement('style');
  var A = 'nav[aria-label="Main"] a';
  st.textContent =
    A + '{width:52px!important;height:52px!important;border-radius:14px!important}' +
    A + ' svg{width:26px!important;height:26px!important}' +
    A + '[aria-label="Oracle"]{position:relative;background:none!important;box-shadow:none!important}' +
    A + '[aria-label="Oracle"] svg{display:none}' +
    A + '[aria-label="Oracle"]::before{content:"";position:absolute;inset:-8px;background:url(/app/blob/66fb81ad327318383171b31612cf67de.png) center/contain no-repeat;' +
      'filter:sepia(.7) saturate(1.3) hue-rotate(-15deg) brightness(.78) drop-shadow(0 0 4px #FFC46B88);opacity:.85;transition:filter .2s,opacity .2s,transform .2s}' +
    A + '[aria-label="Oracle"]:hover::before{opacity:1;transform:scale(1.06)}' +
    'html.tn-oracle-on ' + A + '[aria-label="Oracle"]::before,' + A + '[aria-label="Oracle"][aria-current="page"]::before,' + A + '[aria-label="Oracle"].on::before{opacity:1;filter:sepia(.7) saturate(1.7) hue-rotate(-15deg) brightness(1.18) drop-shadow(0 0 11px #FFC46B)}' +
    '@media (max-width:760px){' + A + '{width:46px!important;height:46px!important}' + A + ' svg{width:23px!important;height:23px!important}}';
  (document.head || document.documentElement).appendChild(st);
  var here = window.TN_PAGE;
  if (/^(Reading|CardChart|AddHour)$/.test(here)) document.documentElement.classList.add('tn-oracle-on');
})();

/* Left rail: picture icons for the Lobby (a quiet sky), Stones (your eight seats), Stadium (two souls face off) and Shop (the cat your chart lacks) */
(function () {
  var A = 'nav[aria-label="Main"] a';
  // the day's element from the day stem (1989-02-27 is 戊, Earth)
  var STEM_EL = ['WOOD', 'WOOD', 'FIRE', 'FIRE', 'EARTH', 'EARTH', 'METAL', 'METAL', 'WATER', 'WATER'];
  var GEM = { WOOD: 'emerald', FIRE: 'ruby', EARTH: 'citrine', METAL: 'moonstone', WATER: 'sapphire' };
  var GLOW = { WOOD: '#2BF5A6', FIRE: '#FF3B3B', EARTH: '#FFC93C', METAL: '#D9E4FF', WATER: '#3D8BFF' };
  function dayEl() {
    var now = new Date(Date.now() + 9 * 3600e3), d0 = Date.UTC(1989, 1, 27), d1 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    var n = Math.round((d1 - d0) / 864e5); return STEM_EL[((4 + n) % 10 + 10) % 10];
  }
  var el = dayEl();
  var st = document.createElement('style');
  st.textContent =
    A + '[aria-label="Lobby"] svg,' + A + '[aria-label="Stones"] svg,' + A + '[aria-label="Stadium"] svg,' + A + '[aria-label="Shop"] svg{display:none}' +
    // the Lobby: a window onto a quiet, endless sky; a few bright stars breathe, nothing turns
    '.tn-cos{position:absolute;left:0;top:0;width:40px;height:40px;border-radius:50%;background:url(/assets/lobby_cosmos.webp) center/cover;-webkit-mask:radial-gradient(circle,#000 56%,transparent 72%);mask:radial-gradient(circle,#000 56%,transparent 72%);filter:brightness(2) saturate(1.25) contrast(1.05)}' +
    '.tn-tw{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 4px 1px #fff,0 0 8px #B9D4FF;animation:tnTw 2.8s ease-in-out infinite}' +
    '@keyframes tnTw{0%,100%{opacity:.25}50%{opacity:1}}' +
    // no box behind the current menu: its icon is brighter, the rest are dimmer
    A + '{background:none!important;box-shadow:none!important;border-color:transparent!important;outline:none}' +
    A + ' .tn-ico{filter:brightness(.72) saturate(.8);opacity:.85}' +
    A + ':hover .tn-ico{filter:brightness(.95) saturate(.95);opacity:1}' +
    A + '.tn-on .tn-ico{filter:brightness(1.22) saturate(1.15) drop-shadow(0 0 6px #FFFFFF55);opacity:1}' +
    A + ':focus-visible{outline:2px solid #F4B5EE!important;outline-offset:2px}' +
    A + '[aria-label="Lobby"].tn-on .tn-ico{filter:brightness(1.92) saturate(1.15) drop-shadow(0 0 8px #B9A8FF99)}' +
    A + '[aria-label="Stadium"].tn-on .tn-ico,' + A + '[aria-label="Shop"].tn-on .tn-ico{filter:brightness(1.59) saturate(1.15) drop-shadow(0 0 7px #FFFFFF66)}' +
    '@media (prefers-reduced-motion:reduce){.tn-tw{animation:none;opacity:.8}}' +
    '.tn-ico{position:relative;display:block;width:40px;height:40px;pointer-events:none;transition:transform .2s,filter .2s}' +
    A + ':hover .tn-ico{transform:scale(1.07)}' +
    '.tn-ico img{position:absolute;object-fit:contain}' +
    // the eight seats: the player's own stones, 4 on top and 4 below, an empty seat as a dashed box
    '.tn-seats .g8{position:absolute;left:-2px;top:3px;width:44px;height:34px;display:grid;grid-template-columns:repeat(4,10px);grid-template-rows:repeat(2,14px);gap:4px 1.3px;justify-content:center;align-content:center}' +
    '.tn-seats .g8>span{width:10px;height:14px;display:flex;align-items:center;justify-content:center}' +
    '.tn-seats .g8 img{position:static;width:12px;height:12px;object-fit:contain;flex:none}' +
    '.tn-seats .g8 .e:after{content:"";width:8px;height:8px;border-radius:3px;border:1px dashed #B79CFF88;box-sizing:border-box}' +
    '.tn-seats .g8 .pf img{filter:drop-shadow(0 0 3px #fff)}' +
    '.tn-seats .d8{display:none;position:absolute;inset:0;grid-template-columns:repeat(4,7px);gap:4px;justify-content:center;align-content:center}' +
    '.tn-seats .d8 i{width:7px;height:7px;border-radius:50%}.tn-seats .d8 i.e{border:1px dashed #B79CFF99;box-sizing:border-box}' +
    '@media (max-width:760px){.tn-seats .g8{display:none}.tn-seats .d8{display:grid}}' +
    '@media (max-width:760px){.tn-ico{transform:scale(.88)}}';
  (document.head || document.documentElement).appendChild(st);

  var ON = ({ Home: 'Lobby', Me: 'Lobby', Reading: 'Oracle', CardChart: 'Oracle', AddHour: 'Oracle', Pro: 'Stones', CubeWorkshop: 'Stones', LevelUp: 'Stones', CardDuel: 'Stadium', GymSouls: 'Stadium', Shop: 'Shop' })[window.TN_PAGE] || '';
  var ICONS = {
    Lobby: function () {
      return '<span class="tn-ico" aria-hidden="true"><span class="tn-cos"></span><i class="tn-tw" style="left:12px;top:11px"></i><i class="tn-tw" style="left:27px;top:19px;animation-delay:1s"></i><i class="tn-tw" style="left:17px;top:28px;width:2px;height:2px;animation-delay:1.85s"></i></span>';
    },
    Stones: function () {
      // the player's own eight seats; later this comes from the character canister, for now tn_seats or Juno89's
      var seats = null; try { seats = JSON.parse(localStorage.getItem('tn_seats') || 'null'); } catch (e) {}
      if (!seats || seats.length !== 8) seats = [['EARTH', 'flawless'], ['FIRE', 'flawless'], ['EARTH', 'flawless'], ['FIRE', 'flawless'], ['FIRE', 'normal'], ['WOOD', 'flawless'], ['FIRE', 'normal'], null];
      var gems = '', dots = '';
      seats.forEach(function (x) {
        if (!x) { gems += '<span class="e"></span>'; dots += '<i class="e"></i>'; return; }
        gems += '<span' + (x[1] === 'perfect' ? ' class="pf"' : '') + '><img src="/assets/stones/' + GEM[x[0]] + '_' + x[1] + '.webp" alt=""></span>';
        dots += '<i style="background:' + GLOW[x[0]] + '"></i>';
      });
      return '<span class="tn-ico tn-seats" aria-hidden="true"><span class="g8">' + gems + '</span><span class="d8">' + dots + '</span></span>';
    },
    Stadium: function () {
      return '<span class="tn-ico" aria-hidden="true"><img src="/assets/temet_earth_v2.png" alt="" style="left:-2px;top:9px;width:25px;height:25px;filter:drop-shadow(0 0 4px #FFC93C99)">' +
        '<img src="/assets/temet_water_v2.png" alt="" style="right:-2px;top:13px;width:25px;height:25px;transform:scaleX(-1);filter:drop-shadow(0 0 4px #3D8BFF99)">' +
        '<span style="position:absolute;left:50%;top:1px;transform:translateX(-50%);font:800 8px \'JetBrains Mono\',monospace;color:#EE86E2;text-shadow:0 0 4px #E54BD3">VS</span></span>';
    },
    Shop: function () {
      return '<span class="tn-ico" aria-hidden="true"><img src="/assets/pet_cat_water.webp" alt="" style="left:5px;top:0;width:30px;height:40px;filter:drop-shadow(0 0 6px #3D8BFFaa)"></span>';
    }
  };
  function put() {
    var links = document.querySelectorAll(A);
    if (!links.length) return false;
    links.forEach(function (a) {
      var k = a.getAttribute('aria-label');
      if (ICONS[k] && !a.querySelector('.tn-ico')) a.insertAdjacentHTML('beforeend', ICONS[k]());
      if (k === ON) a.classList.add('tn-on');
    });
    return true;
  }
  function boot(n) { if (!put() && n < 80) setTimeout(function () { boot(n + 1); }, 60); else setTimeout(put, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(0); }); else boot(0);
})();
