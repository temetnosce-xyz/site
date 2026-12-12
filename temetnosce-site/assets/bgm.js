// Background music. On by default: it starts the moment the page opens if the browser allows sound,
// otherwise on the visitor's first tap, click or key press. Turning it off is remembered.
(function () {
  var SRC = '/assets/bgm.mp3', LOOP_START = 0.5, LOOP_END = 0.5 + 5442716 / 44100, VOL = 0.38, KEY = 'temet_bgm';
  var btn = document.getElementById('bgm-btn'); if (!btn) return;
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { btn.style.display = 'none'; return; }
  var ac, gain, buf, src, on = false;
  function remember(v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} }
  function wanted() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function ctx() { if (!ac) { ac = new AC(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination); } return ac; }
  function paint() {
    var playing = on && ac && ac.state === 'running';
    btn.classList.toggle('on', playing);
    btn.classList.toggle('armed', on && !playing);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on');
  }
  function load() {
    if (buf) return Promise.resolve(buf);
    return fetch(SRC).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ctx().decodeAudioData(a, ok, no); }); })
      .then(function (b) { buf = b; return b; });
  }
  function fadeTo(v, sec) { var t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(v, t + sec); }
  function start() {
    on = true; ctx(); paint();
    load().then(function (b) {
      if (!on) return;
      if (!src) { src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = LOOP_START; src.loopEnd = LOOP_END; src.connect(gain); src.start(0, 0); }
      fadeTo(VOL, 2.0);
      var p = ac.resume(); if (p && p.then) p.then(paint, paint); else paint();
    }).catch(function () { on = false; paint(); });
  }
  function stop() {
    on = false; remember(false); paint();
    if (!ac) return;
    fadeTo(0, 0.8);
    setTimeout(function () { if (!on && ac) ac.suspend().then(paint); }, 900);
  }
  btn.addEventListener('click', function () {
    if (on && ac && ac.state !== 'running') { ac.resume().then(paint); return; }   // waiting for a gesture: this click is it
    if (on) stop(); else { remember(true); start(); }
  });
  document.addEventListener('visibilitychange', function () { if (!ac || !on) return; document.hidden ? ac.suspend().then(paint) : ac.resume().then(paint); });
  // the first tap, click or key anywhere unlocks sound
  function unlock(e) {
    if (e.target && e.target.closest && e.target.closest('#bgm-btn')) return;
    if (on && ac && ac.state !== 'running') ac.resume().then(paint);
    ['pointerdown', 'keydown', 'touchend'].forEach(function (n) { document.removeEventListener(n, unlock, true); });
  }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (n) { document.addEventListener(n, unlock, true); });
  if (wanted()) start(); else paint();
})();
