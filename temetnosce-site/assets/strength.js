// Temet Nosce: "Your nature becomes your strength" section on the home page.
// Scales the 1200px stage to the page width, and lets the element buttons jump to a scene.
// Works after the site swaps pages in place, because it listens on the document and re-fits on changes.
(function () {
  if (window.__temetStrength) return; window.__temetStrength = true;
  var W = 1200, STEP = 7, N = 5;
  function fit() {
    var ref = document.querySelector('#play figure:not(.playWide)');
    if (ref) document.documentElement.style.setProperty('--pcH', ref.offsetHeight + 'px');
    document.querySelectorAll('.tnS-fit').forEach(function (box) {
      var inner = box.querySelector('.tnS'); if (!inner) return;
      if (box.clientWidth < 700) {            // phone: fixed readable size, swipe sideways
        inner.style.transform = ''; inner.style.zoom = 0.62;
        box.style.height = '';
      } else {                                 // wider: scale to fit the column
        inner.style.zoom = '';
        var k = box.clientWidth / W;
        inner.style.transform = 'scale(' + k + ')';
        box.style.height = Math.ceil(inner.offsetHeight * k) + 'px';
        var fig = box.closest('.duelWide'), cap = fig && fig.querySelector('figcaption');
        if (cap) requestAnimationFrame(function () {
          cap.style.paddingBottom = '';
          var cs = getComputedStyle(fig), rowH = fig.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          var g = Math.max(0, Math.round((rowH - box.offsetHeight) / 2));
          cap.style.setProperty('padding-bottom', g + 'px', 'important');
        });
      }
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-str-go]'); if (!b) return;
    var root = b.closest('.duelWide') || b.closest('.tnS'); if (!root) return;
    var s = +b.getAttribute('data-str-go');
    root.querySelectorAll('[data-i]').forEach(function (el) {
      var i = +el.getAttribute('data-i');
      el.style.setProperty('--dl', ((((i - s) % N) + N) % N * STEP - N * STEP) + 's');
    });
    // swap the class so every animation starts again from the chosen scene
    var a = root.classList.contains('rA');
    root.classList.toggle('rA', !a); root.classList.toggle('rB', a);
  });
  // pause the duel while it is off screen, so the rest of the page stays smooth
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('tnS-off', !e.isIntersecting); });
  }, { rootMargin: '200px 0px' }) : null;
  function watch() { if (io) document.querySelectorAll('.tnS-fit').forEach(function (b) { var t = b.closest('.duelWide') || b; if (!t.__io) { t.__io = 1; io.observe(t); } }); }
  var t;
  function soon() { clearTimeout(t); t = setTimeout(function () { fit(); watch(); }, 30); }
  window.addEventListener('resize', soon);
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: false });
  function watchBody() { if (document.body) new MutationObserver(soon).observe(document.body, { childList: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { watchBody(); fit(); watch(); }); else { watchBody(); fit(); watch(); }
  window.addEventListener('load', fit);
})();
