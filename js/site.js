/* Alan Nath P site: fit to screen width + simple fade-up on scroll */
(function () {
  var BASE = 1440, MAXZ = 1.5;
  var stage = document.getElementById('stage');
  if (!stage) return;

  function fit() {
    var w = document.documentElement.clientWidth || window.innerWidth;
    stage.style.zoom = Math.min(w / BASE, MAXZ);
  }
  fit();
  window.addEventListener('resize', fit);

  // jump to a section when the page is opened like index.html#about
  window.addEventListener('load', function () {
    if (location.hash.length > 1) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView();
    }
  });

  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window) || /[?&]static/.test(location.search)) return;

  var root = stage.firstElementChild;
  var z = parseFloat(stage.style.zoom) || 1;
  var top = window.pageYOffset || 0;
  var pending = [];
  function reveal(el) {
    var i = pending.indexOf(el);
    if (i < 0) return;
    pending.splice(i, 1);
    io.unobserve(el);
    el.classList.add('in');
    var done = function () { el.removeAttribute('data-rv'); el.classList.remove('in'); el.style.transitionDelay = ''; };
    el.addEventListener('transitionend', function (ev) { if (ev.propertyName === 'translate') done(); });
    setTimeout(done, 2600);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
  }, { rootMargin: '0px 0px -24px 0px' });

  // backup check: anything in view that the observer missed (tiny pieces, the very bottom of the page)
  var queued = false;
  function sweep() {
    queued = false;
    var vh = window.innerHeight;
    for (var k = pending.length - 1; k >= 0; k--) {
      var el = pending[k], r = el.getBoundingClientRect();
      if (r.bottom <= 0) {                               // already scrolled past: just show it
        pending.splice(k, 1); io.unobserve(el); el.removeAttribute('data-rv'); el.style.transitionDelay = '';
      } else if (r.top < vh - 24) reveal(el);
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(sweep); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  setTimeout(sweep, 700);

  var list = root.querySelectorAll('img, div');
  for (var i = 0; i < list.length; i++) {
    var el = list[i];
    if (el.querySelector('img, div')) continue;          // only the smallest pieces
    if (el.classList.contains('grain')) continue;
    var r = el.getBoundingClientRect();
    var x = r.left / z, y = (r.top + top) / z;
    if (r.width / z >= 1380) continue;                   // full-width backgrounds stay still
    if (y < 80) continue;                                // menu bar stays still
    el.setAttribute('data-rv', '');
    el.style.transitionDelay = Math.round((x / BASE) * 260) + 'ms';
    pending.push(el);
    io.observe(el);
  }
})();
