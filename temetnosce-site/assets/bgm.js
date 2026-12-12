// Background music: off until the visitor turns it on; remembered for the next visit.
(function () {
  var SRC = '/assets/bgm.mp3', LOOP_START = 1.0, LOOP_END = 1.0 + 5442716 / 44100, VOL = 0.38, KEY = 'temet_bgm';
  var btn = document.getElementById('bgm-btn'); if (!btn) return;
  var ac, gain, buf, src, on = false, loading = false;
  function remember(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} }
  function wanted() { try { return localStorage.getItem(KEY) === 'on'; } catch (e) { return false; } }
  function paint() { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); }
  function load() {
    if (buf) return Promise.resolve(buf);
    loading = true; btn.classList.add('loading');
    return fetch(SRC).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ac.decodeAudioData(a, ok, no); }); })
      .then(function (b) { buf = b; loading = false; btn.classList.remove('loading'); return b; });
  }
  function start() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ac) { ac = new AC(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination); }
    on = true; paint(); remember(true);
    if (ac.state === 'suspended') ac.resume();
    load().then(function (b) {
      if (!on) return;
      if (!src) { src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = LOOP_START; src.loopEnd = LOOP_END; src.connect(gain); src.start(0, LOOP_START); }
      var t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(VOL, t + 2.0);
    }).catch(function () { on = false; paint(); btn.classList.remove('loading'); });
  }
  function stop() {
    on = false; paint(); remember(false);
    if (!ac) return;
    var t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(function () { if (!on && ac) ac.suspend(); }, 900);
  }
  btn.addEventListener('click', function () { if (loading) return; on ? stop() : start(); });
  document.addEventListener('visibilitychange', function () { if (!ac || !on) return; document.hidden ? ac.suspend() : ac.resume(); });
  // a returning visitor who left it on: browsers only allow sound after a tap or key, so start on the first one
  if (wanted()) {
    btn.classList.add('armed');
    var first = function (e) { if (e.target && e.target.closest && e.target.closest('#bgm-btn')) return; if (!on) start(); off(); };
    var off = function () { ['pointerdown', 'keydown'].forEach(function (n) { document.removeEventListener(n, first, true); }); btn.classList.remove('armed'); };
    ['pointerdown', 'keydown'].forEach(function (n) { document.addEventListener(n, first, true); });
  }
  paint();
})();
