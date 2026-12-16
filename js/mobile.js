/* Alan Nath P site: phone layout (menu, section links, scroll reveals, copy buttons) */
(function () {
  var m = document.getElementById('m');
  if (!m) return;
  var mq = window.matchMedia('(max-width: 899.98px)');
  var calm = /[?&]static/.test(location.search) ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  m.classList.add('js');
  if (calm) m.classList.add('calm');

  /* menu */
  var bar = document.getElementById('m-bar');
  var burger = bar.querySelector('.m-burger');
  function setMenu(open) {
    bar.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', function () { setMenu(!bar.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* section links: the phone sections are called m-about, m-projects ... so they never clash with the desktop anchors */
  function go(id) {
    if (!id || id === 'top') {
      window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      return true;
    }
    var t = document.getElementById('m-' + id);
    if (!t) return false;
    t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    return true;
  }
  m.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (go(id)) {
      e.preventDefault();
      setMenu(false);
      try { history.replaceState(null, '', '#' + id); } catch (err) {}
    }
  });
  function fromHash() {
    if (!mq.matches) return;
    var id = location.hash.slice(1);
    if (id) go(id);
  }
  window.addEventListener('load', function () { setTimeout(fromHash, 60); });
  window.addEventListener('hashchange', fromHash);

  /* reveal on scroll (everything is visible if this script does not run) */
  var els = [].slice.call(m.querySelectorAll('.rv'));
  if (calm || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
    var sweep = function () {            // backup for anything the observer missed
      var vh = window.innerHeight;
      els.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.94) { el.classList.add('in'); io.unobserve(el); }
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    setTimeout(sweep, 700);
  }

  /* copy buttons */
  m.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.m-copy');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    var src = btn.parentNode.querySelector('.v');
    function flash(msg) {
      var old = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', old);
      btn.textContent = msg; btn.classList.add('done');
      setTimeout(function () { btn.textContent = old; btn.classList.remove('done'); }, 1600);
    }
    function fail() {
      try {
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      } catch (err) {}
      flash('Selected');
    }
    try { navigator.clipboard.writeText(text).then(function () { flash('Copied'); }, fail); }
    catch (err) { fail(); }
  });
})();
