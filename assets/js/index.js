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

  /* ---------- Česta pitanja kao čet ----------
     Bez JS ovo je obična lista <details name="faq">. JS dodaje:
     balon „Vuk kuca…“ pre odgovora, povezana pitanja iz data-related i skok do njih. */
  function initFaq() {
    var chat = document.querySelector('[data-chat]');
    if (!chat) return;
    var lastInput = 0;
    ['pointerdown', 'keydown'].forEach(function (t) {
      document.addEventListener(t, function () { lastInput = Date.now(); }, true);
    });

    chat.querySelectorAll('details').forEach(function (d) {
      var b = d.querySelector('.faq__b');
      if (!b) return;

      var typing = document.createElement('div');
      typing.className = 'faq__typing';
      typing.setAttribute('aria-hidden', 'true');
      typing.innerHTML = '<span class="faq__dots"><i></i><i></i><i></i></span><small>Vuk kuca…</small>';
      b.appendChild(typing);

      var ids = (d.getAttribute('data-related') || '').split(/\s+/).filter(Boolean);
      if (ids.length) {
        var rel = document.createElement('div');
        rel.className = 'faq__rel';
        var label = document.createElement('span');
        label.textContent = 'Povezana pitanja:';
        rel.appendChild(label);
        ids.forEach(function (id) {
          var t = document.getElementById(id), q = t && t.querySelector('.faq__t');
          if (!q) return;
          var a = document.createElement('a');
          a.href = '#' + id;
          a.textContent = q.textContent.trim();
          rel.appendChild(a);
        });
        b.parentNode.appendChild(rel);
      }

      var timer;
      d.addEventListener('toggle', function () {
        clearTimeout(timer);
        d.removeAttribute('data-typing');
        d.removeAttribute('data-said');
        // Samo kad pitanje otvori posetilac, ne pri učitavanju strane.
        if (!d.open || reduceMotion.matches || Date.now() - lastInput > 1500) return;
        d.setAttribute('data-typing', '');
        timer = setTimeout(function () {
          d.removeAttribute('data-typing');
          d.setAttribute('data-said', '');
        }, 600 + Math.round(Math.random() * 300));
      });
    });

    chat.addEventListener('click', function (e) {
      var a = e.target.closest('.faq__rel a');
      if (!a) return;
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      t.open = true;
      t.querySelector('summary').focus({ preventScroll: true });
      var go = function () { t.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' }); };
      go();
      // Prethodni odgovor se skuplja 300 ms, pa se položaj ispravi kad se skupi.
      setTimeout(go, 340);
    });
  }

  /* ---------- Google nekad i sad (klizač) ----------
     Nativni range input radi mišem, prstom i tastaturom sam.
     JS samo upisuje vrednost u --compare-pos i menja upit. */
  function initCompare() {
    document.querySelectorAll('[data-compare]').forEach(function (root) {
      var input = root.querySelector('.cmp__range');
      if (!input) return;
      var set = function (v) { root.style.setProperty('--compare-pos', v + '%'); };
      input.addEventListener('input', function () { set(input.value); });
      var btns = root.querySelectorAll('[data-q-btn]');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          root.setAttribute('data-q', b.getAttribute('data-q-btn'));
          btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          input.value = 50;
          set(50);
        });
      });
      set(input.value);
      root.setAttribute('data-ready', '');
    });
  }

  /* ---------- Jezičci (role tablist / tab / tabpanel) ----------
     Bez JS svi paneli su vidljivi jedan ispod drugog.
     Strelice levo i desno, Home i End biraju jezičak. */
  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (root) {
      var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
      function select(i, focus) {
        tabs.forEach(function (t, j) {
          var on = i === j;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          if (panels[j]) panels[j].hidden = !on;
        });
        if (focus) {
          tabs[i].focus();
          tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        }
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(i, false); });
        t.addEventListener('keydown', function (e) {
          var n = tabs.length, j = null;
          if (e.key === 'ArrowRight') j = (i + 1) % n;
          else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
          else if (e.key === 'Home') j = 0;
          else if (e.key === 'End') j = n - 1;
          if (j === null) return;
          e.preventDefault();
          select(j, true);
        });
      });
      var start = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
      select(start < 0 ? 0 : start, false);
      root.setAttribute('data-ready', '');
    });
  }

  /* ---------- Polje za proveru sajta u heru ----------
     Dok posetilac kuca adresu, 3D scena može da je prati. */
  function initDomain() {
    var input = document.querySelector('#seo-provera [data-wa-url]');
    if (!input) return;
    input.addEventListener('input', function () {
      window.dispatchEvent(new CustomEvent('wa:domain', { detail: input.value }));
    });
  }

  /* ---------- Usluge ----------
     Prelaz mišem ili fokus na red menja data-active na 3D kontejneru (i poster preko CSS-a). */
  function initServices() {
    var box = document.querySelector('[data-3d="usluge"]');
    var rows = document.querySelectorAll('.svc[data-k]');
    if (!box || !rows.length) return;
    function activate(row) {
      var k = row.getAttribute('data-k');
      if (box.getAttribute('data-active') === k) return;
      box.setAttribute('data-active', k);
      rows.forEach(function (r) { if (r === row) r.setAttribute('data-on', ''); else r.removeAttribute('data-on'); });
    }
    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { activate(row); });
      row.addEventListener('focusin', function () { activate(row); });
    });
  }

  function boot() { init3D(); initDomain(); initCompare(); initServices(); initWorks(); initTabs(); initFaq(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
