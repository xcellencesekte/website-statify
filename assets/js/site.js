/* Statify: skrip bersama semua halaman. Setiap modul hanya jalan jika elemennya ada. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Menu HP ── */
  (function () {
    var btn = document.getElementById('mobileMenuBtn');
    var menu = document.getElementById('mobileMenu');
    if (!btn || !menu) return;
    function setOpen(open) {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    }
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('click', function (e) {
      if (btn.getAttribute('aria-expanded') === 'true' && !btn.contains(e.target) && !menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
  })();

  /* ── Kemunculan saat scroll (CSS hanya menyembunyikan jika .js ada dan gerakan tidak dikurangi) ── */
  (function () {
    // Setiap anak dari [data-stagger] jadi .reveal sendiri; urutannya diatur saat masuk layar.
    document.querySelectorAll('[data-stagger]').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child) { child.classList.add('reveal'); });
    });
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var pending = Array.prototype.slice.call(els);
    function show(el) { el.classList.add('visible'); io.unobserve(el); pending.splice(pending.indexOf(el), 1); }
    var io = new IntersectionObserver(function (entries) {
      // Elemen yang masuk layar bersamaan muncul berurutan (jeda 90 ms, maks 6 langkah).
      var k = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty('--i', String(Math.min(k++, 6)));
        show(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
    // Cadangan untuk lompatan scroll (anchor, Cari, tombol End): tampilkan semua yang sudah terlewati.
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking || !pending.length) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        pending.slice().forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) show(el); });
      });
    }, { passive: true });
  })();

  /* ── Angka statistik: nilai asli ada di HTML (untuk Google dan tanpa JS).
     Dengan JS, angka mulai dari 0 lalu menghitung naik saat terlihat.
     Di hero, hitungan menunggu animasi masuk selesai supaya jelas terlihat. ── */
  (function () {
    var els = document.querySelectorAll('.stat-number[data-target]');
    if (!els.length || reduceMotion || !('IntersectionObserver' in window)) return;
    els.forEach(function (el) {
      el.dataset.final = el.textContent;
      el.textContent = (0).toFixed(parseInt(el.dataset.decimal || '0', 10)) + (el.dataset.suffix || '');
    });
    function run(el) {
      var target = parseFloat(el.dataset.target);
      var suffix = el.dataset.suffix || '';
      var dec = parseInt(el.dataset.decimal || '0', 10);
      var delay = el.closest('.hero-content') ? 1100 : 0;
      setTimeout(function () {
        var t0 = performance.now();
        (function tick(now) {
          var p = Math.min((now - t0) / 2000, 1);
          var v = (1 - Math.pow(1 - p, 3)) * target;
          el.textContent = p < 1 ? v.toFixed(dec) + suffix : el.dataset.final;
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      }, delay);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    function begin() { els.forEach(function (el) { io.observe(el); }); }
    if (document.documentElement.classList.contains('intro')) document.addEventListener('intro:done', begin, { once: true });
    else begin();
  })();

  /* ── Slider generik (hero dan kolaborasi) ── */
  function makeSlider(opts) {
    var track = document.getElementById(opts.trackId);
    if (!track) return;
    var slides = track.children;
    var total = slides.length;
    var wrapper = opts.wrapperId ? document.getElementById(opts.wrapperId) : null;
    var dots = document.querySelectorAll(opts.dotsSelector);
    var current = 0, timer = null, hovering = false;

    function goTo(i) {
      current = (i + total) % total;
      track.style.transform = 'translateX(-' + current * 100 + '%)';
      for (var j = 0; j < total; j++) slides[j].setAttribute('aria-hidden', String(j !== current));
      dots.forEach(function (d, j) {
        if (j === current) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduceMotion || hovering || document.hidden) return;
      timer = setInterval(function () { goTo(current + 1); }, opts.interval || 5000);
    }
    dots.forEach(function (d, j) { d.addEventListener('click', function () { goTo(j); start(); }); });
    if (opts.prevId) document.getElementById(opts.prevId).addEventListener('click', function () { goTo(current - 1); start(); });
    if (opts.nextId) document.getElementById(opts.nextId).addEventListener('click', function () { goTo(current + 1); start(); });
    document.addEventListener('visibilitychange', start);

    var pauseZone = wrapper ? wrapper.parentElement : track.parentElement;
    pauseZone.addEventListener('mouseenter', function () { hovering = true; stop(); });
    pauseZone.addEventListener('mouseleave', function () { hovering = false; start(); });
    pauseZone.addEventListener('focusin', function () { hovering = true; stop(); });
    pauseZone.addEventListener('focusout', function () { hovering = false; start(); });

    if (wrapper) {
      var startX = 0, delta = 0, dragging = false;
      function begin(x) { dragging = true; startX = x; delta = 0; wrapper.classList.add('dragging'); stop(); }
      function move(x) {
        if (!dragging) return;
        delta = x - startX;
        track.style.transition = 'none';
        track.style.transform = 'translateX(' + (-(current * 100) + (delta / wrapper.offsetWidth) * 100) + '%)';
      }
      function end() {
        if (!dragging) return;
        dragging = false; wrapper.classList.remove('dragging'); track.style.transition = '';
        if (delta < -50) goTo(current + 1); else if (delta > 50) goTo(current - 1); else goTo(current);
        delta = 0; start();
      }
      wrapper.addEventListener('pointerdown', function (e) {
        if (e.target.closest('button')) return;
        begin(e.clientX);
        if (e.pointerType === 'mouse') e.preventDefault();
      });
      window.addEventListener('pointermove', function (e) { move(e.clientX); });
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      window.addEventListener('blur', end);
    }
    goTo(0);
    start();
  }
  makeSlider({ trackId: 'collabSliderTrack', wrapperId: 'collabSliderWrapper', dotsSelector: '#collabSliderDots .slide-dot', prevId: 'colBtnPrev', nextId: 'colBtnNext' });

  /* ── Animasi pembuka (beranda) ──
     Salinan monitor (berisi video meeting) tampil di tengah layar, lalu bergeser (FLIP) tepat ke
     posisi monitor asli di hero. Klik, sentuh, scroll, atau tombol apa pun = lewati.
     Dijalankan setelah DOMContentLoaded supaya meeting.js sudah selesai mengisi layar. */
  function introPembuka() {
    var html = document.documentElement;
    if (!html.classList.contains('intro')) return;
    var overlay = document.querySelector('.intro-overlay');
    var realHv = document.querySelector('.hero-visual .hv');
    var realPhone = realHv && realHv.querySelector('.hv-pc');
    var done = false, moving = false, timer;
    try { sessionStorage.setItem('statifyIntro', '1'); } catch (e) {}

    function finish() {
      if (done) return;
      done = true;
      html.classList.remove('intro');
      if (overlay) overlay.remove();
      document.dispatchEvent(new Event('intro:done'));
    }
    if (!overlay || !realPhone || !overlay.animate) { finish(); return; }

    realHv.classList.add('hv-skip'); // HP asli langsung di posisi akhir, chat sudah lengkap
    var stage = document.createElement('div');
    stage.className = 'hv hv-intro intro-stage';
    stage.style.width = realHv.getBoundingClientRect().width + 'px';
    var phone = realPhone.cloneNode(true);
    Array.prototype.forEach.call(phone.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    stage.appendChild(phone);
    overlay.appendChild(stage);

    var pr = phone.getBoundingClientRect();
    var sr = stage.getBoundingClientRect();
    var pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2;
    stage.style.transformOrigin = (pcx - sr.left) + 'px ' + (pcy - sr.top) + 'px';
    var s0 = Math.max(1, Math.min(1.6, window.innerHeight * 0.74 / pr.height, window.innerWidth * 0.82 / pr.width));
    var startT = 'translate(' + (window.innerWidth / 2 - pcx) + 'px,' + (window.innerHeight / 2 - pcy) + 'px) scale(' + s0 + ')';
    var ease = 'cubic-bezier(.16,1,.3,1)';

    stage.animate([
      { opacity: 0, transform: startT + ' translateY(24px)' },
      { opacity: 1, transform: startT }
    ], { duration: 400, easing: ease, fill: 'forwards' });

    function move() {
      if (moving) return;
      moving = true;
      clearTimeout(timer);
      var rr = realPhone.getBoundingClientRect();
      var endT = 'translate(' + (rr.left + rr.width / 2 - pcx) + 'px,' + (rr.top + rr.height / 2 - pcy) + 'px) scale(' + (rr.width / pr.width) + ')';
      var dur = 650;
      stage.animate([{ opacity: 1, transform: startT }, { opacity: 1, transform: endT }],
        { duration: dur, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' });
      overlay.querySelector('.intro-bg').animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: dur * 0.8, delay: dur * 0.2, easing: 'ease', fill: 'forwards' });
      setTimeout(finish, dur + 40);
    }
    timer = setTimeout(move, 1350);
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, move, { once: true, passive: true });
    });
  }
  /* Script defer berjalan sebelum DOMContentLoaded, jadi saat event ini datang meeting.js sudah selesai */
  document.addEventListener('DOMContentLoaded', introPembuka, { once: true });

  /* ── Footer: cahaya mengikuti kursor ──
     Hanya untuk perangkat dengan mouse dan tanpa "kurangi gerakan". Posisi dihaluskan (lerp). */
  (function () {
    var f = document.querySelector('.site-footer');
    if (!f || !matchMedia('(hover: hover) and (pointer: fine)').matches ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var HX = 88, HY = 100, tx = HX, ty = HY, x = HX, y = HY, raf = 0;
    function step() {
      x += (tx - x) * 0.1; y += (ty - y) * 0.1;
      f.style.setProperty('--mx', x.toFixed(2) + '%');
      f.style.setProperty('--my', y.toFixed(2) + '%');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(step) : 0;
    }
    function go() { if (!raf) raf = requestAnimationFrame(step); }
    f.addEventListener('pointermove', function (e) {
      var r = f.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 100;
      ty = (e.clientY - r.top) / r.height * 100;
      go();
    });
    f.addEventListener('pointerleave', function () { tx = HX; ty = HY; go(); });
  })();

  /* ── Panel bertumpuk (beranda) ──
     --stick : posisi menempel. Panel pendek menempel di bawah menu; panel tinggi
               baru menempel saat bagian bawahnya sampai di bawah layar.
     --origin: titik tengah bagian panel yang terlihat, supaya efek mengecil tidak melompat.
     --p     : 0 → 1 selama panel berikutnya naik menutupinya. */
  (function () {
    var panels = Array.prototype.slice.call(document.querySelectorAll('.stack-panel'));
    if (panels.length < 2 || reduceMotion) return;
    var nav = document.querySelector('.site-nav');
    var navH = 0, vh = 0, ticking = false;

    var startTop = [];
    function layout() {
      navH = nav ? nav.offsetHeight : 0;
      vh = window.innerHeight;
      // Posisi awal tiap panel di dokumen (tanpa efek sticky): efek baru mulai
      // dari titik ini, jadi panel yang sudah terlihat saat halaman dibuka tidak ikut mengecil.
      var y = panels[0].parentElement.getBoundingClientRect().top + window.scrollY;
      panels.forEach(function (p, i) {
        if (i > 0) y += parseFloat(getComputedStyle(p).marginTop) || 0;
        startTop[i] = Math.min(vh, y);
        y += p.offsetHeight;
      });
      panels.forEach(function (p) {
        var stick = Math.min(navH, vh - p.offsetHeight);
        p.style.setProperty('--stick', stick + 'px');
        p.style.setProperty('--origin', Math.round(navH - stick + (vh - navH) / 2) + 'px');
      });
      update();
    }
    function update() {
      ticking = false;
      for (var i = 0; i < panels.length - 1; i++) {
        var top = panels[i + 1].getBoundingClientRect().top;
        var start = startTop[i + 1];
        var p = start > navH ? (start - top) / (start - navH) : 1;
        p = p < 0 ? 0 : p > 1 ? 1 : p;
        panels[i].style.setProperty('--p', p.toFixed(3));
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    // Elemen yang difokus lewat keyboard tidak boleh tertutup panel berikutnya.
    document.addEventListener('focusin', function (e) {
      var i = panels.indexOf(e.target.closest('.stack-panel'));
      if (i < 0 || i === panels.length - 1) return;
      var nextTop = panels[i + 1].getBoundingClientRect().top;
      var bottom = e.target.getBoundingClientRect().bottom;
      if (bottom > nextTop - 16) window.scrollBy(0, -(bottom - nextTop + 32));
    });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(document.body);
    layout();
  })();

})();
