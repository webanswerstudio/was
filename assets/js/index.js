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
    if (el.getAttribute('data-3d') === 'usluge') loadServicesVideo(el);
  }

  /* Usluge: jedan video 2×2, vidi se četvrtina aktivne usluge (CSS). Pušta se kad je na ekranu,
     pauzira kad nije. Dok ne krene, ili ako fajla nema, ostaju slike. */
  function loadServicesVideo(box) {
    if (box.querySelector('video')) return;
    var v = document.createElement('video');
    v.className = 'svcs__vid';
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    [['assets/video/3d/usluge.webm', 'video/webm'], ['assets/video/3d/usluge.mp4', 'video/mp4']].forEach(function (x) {
      var src = document.createElement('source');
      src.src = x[0]; src.type = x[1];
      v.appendChild(src);
    });
    v.addEventListener('playing', function () { box.setAttribute('data-video', 'on'); });
    box.appendChild(v);
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { if (entries[0].isIntersecting) play(); else v.pause(); }).observe(box);
    } else play();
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
    var label = document.querySelector('[data-q3d] [data-domain]');
    if (input) input.addEventListener('input', function () {
      window.dispatchEvent(new CustomEvent('wa:domain', { detail: input.value }));
    });
    // Oznaka izvora u hero sceni prati adresu iz polja; dok se ništa ne kuca, piše „vasajt.rs“.
    if (label) window.addEventListener('wa:domain', function (e) {
      var d = String(e.detail || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/[\/?#].*$/, '');
      label.textContent = d ? d.slice(0, 40) : 'vasajt.rs';
    });
  }

  /* ---------- Hero: „upit postaje odgovor“ ----------
     Jednom, posle učitavanja stranice (da H1 ostane LCP). Bez JS i uz smanjeno kretanje CSS odmah prikazuje kraj. */
  function initHeroScene() {
    var scene = document.querySelector('[data-q3d]');
    if (!scene) return;
    var go = function () { requestAnimationFrame(function () { scene.classList.add('is-play'); }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  /* ---------- Usluge ----------
     Prelaz mišem ili fokus na red menja data-active na 3D kontejneru (i poster preko CSS-a). */
  function initServices() {
    var box = document.querySelector('[data-3d="usluge"]');
    var rows = document.querySelectorAll('.svc[data-k]');
    if (!box || !rows.length) return;
    var t;
    function activate(row) {
      var k = row.getAttribute('data-k');
      rows.forEach(function (r) { if (r === row) r.setAttribute('data-on', ''); else r.removeAttribute('data-on'); });
      if (box.getAttribute('data-active') === k && !box.hasAttribute('data-switch')) return;
      clearTimeout(t);
      if (box.getAttribute('data-video') === 'on' && !reduceMotion.matches) {
        // Video: zatamni (200 ms), pomeri na novu četvrtinu, pa ga vrati.
        box.setAttribute('data-switch', '');
        t = setTimeout(function () { box.setAttribute('data-active', k); box.removeAttribute('data-switch'); }, 200);
      } else box.setAttribute('data-active', k);
    }
    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { activate(row); });
      row.addEventListener('focusin', function () { activate(row); });
    });
  }

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Ko stoji iza: video se učitava tek na klik ---------- */
  function initVideo() {
    document.querySelectorAll('[data-video]').forEach(function (box) {
      var a = box.querySelector('[data-video-src]');
      if (!a) return;
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var img = box.querySelector('img');
        var v = document.createElement('video');
        v.controls = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.setAttribute('poster', img.getAttribute('src'));
        v.setAttribute('width', img.getAttribute('width'));
        v.setAttribute('height', img.getAttribute('height'));
        v.setAttribute('aria-label', 'Kratak uvod, Vuk Stojković');
        var src = document.createElement('source');
        src.src = a.getAttribute('data-video-src');
        src.type = 'video/mp4';
        v.appendChild(src);
        var vtt = a.getAttribute('data-video-vtt');
        if (vtt) {
          var tr = document.createElement('track');
          tr.kind = 'captions'; tr.src = vtt; tr.srclang = 'sr'; tr.label = 'Srpski'; tr.default = true;
          v.appendChild(tr);
        }
        src.addEventListener('error', function () {
          if (v.parentNode) v.replaceWith(img);
          var m = document.createElement('p');
          m.className = 'vid__msg';
          m.setAttribute('role', 'status');
          m.textContent = 'Video trenutno nije dostupan.';
          box.appendChild(m);
        });
        img.replaceWith(v);
        a.remove();
        v.focus();
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    });
  }

  /* ---------- Besplatni alati: četiri mini-alata ---------- */
  function initMiniTools() {
    // SERP pregled: Google seče naslov duži od oko 600 px (20px Arial), opis oko 920 px (14px Arial).
    var t = $('serp-title'), d = $('serp-desc'), u = $('serp-url');
    if (t && d && u) {
      var ctx = document.createElement('canvas').getContext('2d');
      var W = function (txt, font) { ctx.font = font; return ctx.measureText(txt).width; };
      var cutTo = function (txt, font, lim) {
        if (W(txt, font) <= lim) return txt;
        var x = txt;
        while (x.length && W(x + ' …', font) > lim) x = x.slice(0, -1);
        var sp = x.lastIndexOf(' ');
        return (sp > x.length * 0.6 ? x.slice(0, sp) : x).replace(/[\s|,.:;-]+$/, '') + ' …';
      };
      var serp = function () {
        var title = t.value.replace(/\s+/g, ' ').trim(), desc = d.value.replace(/\s+/g, ' ').trim();
        var url = u.value.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
        var px = Math.round(W(title, '20px Arial'));
        $('serp-o-url').textContent = url ? url.split('/').filter(Boolean).join(' › ') : 'vasajt.rs';
        $('serp-o-title').textContent = title ? cutTo(title, '20px Arial', 600) : 'Naslov stranice';
        $('serp-o-desc').textContent = desc ? cutTo(desc, '14px Arial', 920) : 'Opis stranice.';
        var bar = $('serp-fill').parentElement.parentElement;
        $('serp-fill').style.width = Math.min(100, px / 6) + '%';
        $('serp-px').textContent = 'oko ' + px + ' od 600 px';
        var state = !title ? 'ok' : px > 600 ? 'bad' : px > 560 ? 'warn' : 'ok';
        bar.setAttribute('data-state', state);
        $('serp-px-note').textContent = !title ? 'Upišite naslov.'
          : state === 'bad' ? 'Google će skratiti naslov. Skratite ga za oko ' + (px - 600) + ' px.'
          : state === 'warn' ? 'Naslov je blizu granice. Na nekim ekranima biće skraćen.'
          : 'Naslov staje u rezultat.';
      };
      [t, d, u].forEach(function (el) { el.addEventListener('input', serp); });
      serp();
    }

    // robots.txt: isključen prekidač znači da je bot blokiran.
    var dom = $('rb-domain'), bots = document.querySelectorAll('[data-bot]');
    if (dom && bots.length) {
      var robots = function () {
        var host = dom.value.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
        var blocked = [].filter.call(bots, function (b) { return !b.checked; }).map(function (b) { return b.getAttribute('data-bot'); });
        var out = ['# robots.txt' + (host ? ' za ' + host : ''), '', 'User-agent: *', 'Allow: /'];
        if (blocked.length) {
          out.push('', '# AI botovi: blokiran pristup');
          blocked.forEach(function (b) { out.push('User-agent: ' + b); });
          out.push('Disallow: /');
        }
        if (host) out.push('', 'Sitemap: https://' + host + '/sitemap.xml');
        $('rb-out').textContent = out.join('\n');
      };
      dom.addEventListener('input', robots);
      bots.forEach(function (b) { b.addEventListener('change', robots); });
      robots();
    }

    // Schema: deo JSON-LD za lokalnu firmu.
    var type = $('sc-type'), name = $('sc-name'), city = $('sc-city');
    if (type && name && city) {
      var schema = function () {
        var o = { '@context': 'https://schema.org', '@type': type.value, name: name.value.trim() || 'Naziv firme', address: { '@type': 'PostalAddress', addressLocality: city.value.trim() || 'Beograd', addressCountry: 'RS' } };
        $('sc-out').textContent = JSON.stringify(o, null, 2);
      };
      [type, name, city].forEach(function (el) { el.addEventListener('input', schema); el.addEventListener('change', schema); });
      schema();
    }

    // llms.txt: ime sajta i tri stranice.
    var ln = $('ll-name'), lt = document.querySelectorAll('[data-ll-t]'), lu = document.querySelectorAll('[data-ll-u]');
    if (ln && lt.length) {
      var llms = function () {
        var out = ['# ' + (ln.value.trim() || 'Naziv sajta'), '', '## Stranice', ''];
        lu.forEach(function (urlEl, i) {
          var url = urlEl.value.trim();
          if (!url) return;
          out.push('- [' + ((lt[i].value.trim() || url).replace(/[\[\]]/g, '')) + '](' + url + ')');
        });
        $('ll-out').textContent = out.join('\n');
      };
      [ln].concat([].slice.call(lt), [].slice.call(lu)).forEach(function (el) { el.addEventListener('input', llms); });
      llms();
    }

    // Kopiraj
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pre = $(btn.getAttribute('data-copy')), st = btn.closest('.tout').querySelector('.tout__st');
        var txt = pre.textContent;
        var done = function (ok) {
          st.textContent = ok ? 'Kopirano.' : 'Kopiranje nije uspelo. Označite tekst ručno.';
          clearTimeout(btn._t);
          btn._t = setTimeout(function () { st.textContent = ''; }, 2500);
        };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
        else {
          var ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (e) {}
          ta.remove();
          done(ok);
        }
      });
    });
  }

  /* ---------- Završni poziv: forma (Web3Forms), adresa iz provere ---------- */
  function initCta() {
    var f = document.querySelector('[data-cta-form]');
    if (!f) return;
    var site = f.querySelector('[name="sajt"]'), mail = f.querySelector('[name="email"]');
    var st = f.querySelector('.cta-form__st'), btn = f.querySelector('[type="submit"]'), label = btn.textContent;
    var prefill = function (v) { if (v && !site.value.trim()) site.value = v; };
    try { prefill(sessionStorage.getItem('wa-sajt')); } catch (e) {}
    window.addEventListener('wa:checked', function (e) { prefill(e.detail && e.detail.host); });
    var say = function (type, text) { st.setAttribute('data-type', type); st.textContent = text; };
    // Uz JS poruke o greškama piše forma (na srpskom); bez JS ostaje provera pregledača.
    f.noValidate = true;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = mail.value.trim();
      if (!site.value.trim() || site.value.indexOf('.') < 0) { say('err', 'Upišite adresu sajta, npr. vasajt.rs.'); site.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('err', 'Upišite ispravnu mejl adresu.'); mail.focus(); return; }
      if (f.querySelector('[name="botcheck"]').checked) return;
      btn.disabled = true;
      btn.textContent = 'Šaljem…';
      var data = {};
      new FormData(f).forEach(function (v, k) { data[k] = v; });
      fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.success) throw new Error('neuspeh');
          say('ok', 'Hvala! Javljam se u roku od 24 sata na ' + email + '.');
          f.reset();
          try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { method: 'pocetna_forma' }); } catch (x) {}
        })
        .catch(function () { say('err', 'Slanje nije uspelo. Pišite mi direktno na webanswerstudio@gmail.com.'); })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }

  function boot() { init3D(); initDomain(); initHeroScene(); initCompare(); initServices(); initWorks(); initTabs(); initVideo(); initMiniTools(); initFaq(); initCta(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
