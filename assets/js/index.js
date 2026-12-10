/* Web Answer Studio, početna strana.
   Sav tekst je u HTML-u. Ovaj fajl samo dodaje ponašanje, pa stranica radi i bez njega. */
(function () {
  'use strict';

  var mm = function (q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; };
  var reduceMotion = mm('(prefers-reduced-motion: reduce)');
  var phone = mm('(max-width: 767px)');

  /* ---------- 3D scene ----------
     Kontejneri [data-3d] imaju poster sliku. Scena se pravi posebno:
     load3D(el) se poziva jednom, kad kontejner dođe na ekran,
     a na telefonu i uz prefers-reduced-motion se ne poziva. */
  function load3D(el) {
    el.setAttribute('data-3d-state', 'loading');
    // Ovde ide učitavanje 3D scene za el.getAttribute('data-3d').
  }
  window.load3D = load3D;

  function init3D() {
    var boxes = document.querySelectorAll('[data-3d]');
    if (!boxes.length || phone.matches || reduceMotion.matches || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        load3D(e.target);
      });
    }, { rootMargin: '200px 0px' });
    boxes.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Radovi ----------
     Mišem i tastaturom snimak se spušta preko :hover i :focus-visible (CSS).
     Na ekranu na dodir prvi dodir spušta snimak, drugi otvara sajt. */
  function initWorks() {
    var touch = mm('(hover: none)');
    var shots = document.querySelectorAll('.work__shot');
    shots.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!touch.matches || reduceMotion.matches || a.hasAttribute('data-play')) return;
        e.preventDefault();
        shots.forEach(function (o) { o.removeAttribute('data-play'); });
        a.setAttribute('data-play', '');
      });
    });
  }

  function boot() { init3D(); initWorks(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
