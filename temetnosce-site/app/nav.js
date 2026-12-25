// Temet Nosce prototype: links between the screens, and a small screen menu.
(function () {
  var PAGES = [
    ['Your birthday', 'Birthday', 'Start'],
    ['Your card is born', 'Reveal', 'Start'],
    ['Add your birth hour', 'AddHour', 'Start'],
    ['Sign in', 'LoginFlow', 'Start'],
    ['The map', 'Home', 'Play'],
    ['Your chart', 'CardChart', 'Your card'],
    ['Inventory', 'Pro', 'Your card'],
    ['Level up', 'LevelUp', 'Your card'],
    ['Today’s oracle', 'Reading', 'Play'],
    ['Stadium · duel', 'CardDuel', 'Play'],
    ['Gym · The Mist', 'GymSouls', 'Play'],
    ['Workshop · Delphic cube', 'CubeWorkshop', 'Play'],
    ['Shop', 'Shop', 'Market']
  ];
  // keys used by the side rail (r:) and by the places on the map (p:)
  var GO = {
    'r:map': 'Home', 'r:card': 'CardChart', 'r:stadium': 'CardDuel', 'r:gym': 'GymSouls', 'r:reading': 'Reading', 'r:shop': 'Shop',
    'p:reading': 'CardChart', 'p:sun': 'Reading', 'p:stones': 'Pro', 'p:cube': 'CubeWorkshop', 'p:spring': 'Shop',
    'p:gym': 'GymSouls', 'p:stadium': 'CardDuel', 'p:shop': 'Shop'
  };
  // links found by their words
  var BY_TEXT = [
    [/^start playing/i, 'LoginFlow'], [/^read your whole chart/i, 'CardChart'], [/^fight now/i, 'CardDuel'],
    [/^read today/i, 'Reading'], [/^set stones in their seats/i, 'Pro'], [/^merge$/i, 'CubeWorkshop'],
    [/^add my birth hour/i, 'AddHour'], [/^open my hour pillar/i, 'Reveal'], [/^inventory$/i, 'Pro'], [/^chart$/i, 'CardChart'],
    [/^know\s*thyself/i, 'Reveal'], [/^temet nosce$/i, '/']
  ];
  var here = (location.pathname.split('/').pop() || '').replace(/\.html$/, '') || 'Birthday';
  function url(name) { return name.charAt(0) === '/' ? name : '/app/' + name; }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented && !e.target.closest('[data-go]')) return;
    var a = e.target.closest && e.target.closest('a, button, [data-go]'); if (!a) return;
    if (a.closest('#tn-menu')) return;
    var dest = null, go = a.getAttribute('data-go');
    if (go && GO[go]) dest = GO[go];
    if (!dest && a.tagName === 'A') {
      var h = a.getAttribute('href') || '';
      var m = h.match(/^([A-Za-z]+)\.dc\.html/);
      if (m) dest = m[1] === 'Landing' ? '/' : m[1];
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
    go.textContent = 'Signed in · go to the map →';
    go.setAttribute('style', 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9997;display:flex;align-items:center;height:48px;padding:0 24px;border-radius:12px;background:linear-gradient(100deg,#DD45CC,#A657DF);color:#fff;text-decoration:none;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px #E54BD355');
    if (document.body) document.body.appendChild(go); else document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(go); });
  }
  if (here === 'LevelUp') {
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button'); if (b && /^confirm$/i.test(b.textContent.trim())) setTimeout(function () { location.href = '/app/CardChart'; }, 600);
    });
  }
})();

// ---- Birthday: the form works (digits only, HH : MM, "I don't know" toggles the hour)
(function () {
  var here = (location.pathname.split('/').pop() || '').replace(/\.html$/, '') || 'Birthday';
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
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 50); }); else setTimeout(init, 50);
})();
