/* Halaman Guidelines: pencarian tarif, kalkulator biaya mendesak, daftar isi aktif.
   Semua data dibaca dari HTML statis, jadi halaman tetap lengkap tanpa JavaScript. */
(function () {
  'use strict';
  var rupiah = function (h) { return isNaN(h) ? h : 'Rp' + Number(h * 1000).toLocaleString('id-ID'); };

  /* ── Pencarian tarif ── */
  (function () {
    var cari = document.getElementById('cari');
    var daftar = document.getElementById('daftar-tarif');
    if (!cari || !daftar) return;
    var kotak = document.getElementById('cari-analisis');
    var panel = document.getElementById('cari-panel');
    var opsiBox = document.getElementById('cari-opsi');
    var pilihKategori = document.getElementById('pilih-kategori');
    var grupEls = Array.prototype.slice.call(daftar.querySelectorAll('.price-group'));
    var kategoriList = grupEls.map(function (g) { return g.dataset.kategori; });
    var layanan = [];
    grupEls.forEach(function (g) {
      g.querySelectorAll('.price-row').forEach(function (r) {
        layanan.push({ kategori: g.dataset.kategori, nama: r.dataset.nama, harga: r.querySelector('.price-value').textContent, el: r });
      });
    });
    var kategoriAktif = '', segmen = '';

    function cocok(l) {
      return (!kategoriAktif || l.kategori === kategoriAktif) &&
        l.nama.toLowerCase().indexOf(kotak.value.trim().toLowerCase()) !== -1;
    }
    function saring() {
      layanan.forEach(function (l) { l.el.hidden = !cocok(l); });
      grupEls.forEach(function (g) { g.hidden = !g.querySelector('.price-row:not([hidden])'); });
      document.getElementById('tarif-kosong').hidden = layanan.some(cocok);
    }
    function tombolOpsi(kiri, kanan) {
      var b = document.createElement('button');
      b.type = 'button';
      var s = document.createElement('span'); s.textContent = kiri; b.appendChild(s);
      if (kanan) { var k = document.createElement('b'); k.textContent = kanan; b.appendChild(k); }
      return b;
    }
    function buka(nama) {
      segmen = nama;
      cari.classList.add('buka');
      kotak.parentElement.classList.toggle('aktif', nama === 'analisis');
      pilihKategori.classList.toggle('aktif', nama === 'kategori');
      pilihKategori.setAttribute('aria-expanded', String(nama === 'kategori'));
      opsiBox.textContent = '';
      if (nama === 'kategori') {
        ['Semua kategori'].concat(kategoriList).forEach(function (k) { opsiBox.appendChild(tombolOpsi(k)); });
      } else {
        var hasil = layanan.filter(cocok);
        if (!hasil.length) { var p = document.createElement('p'); p.textContent = 'Tidak ada di daftar.'; opsiBox.appendChild(p); }
        hasil.forEach(function (l) { opsiBox.appendChild(tombolOpsi(l.nama, l.harga)); });
      }
      opsiBox.scrollTop = 0;
      panel.hidden = false;
    }
    function tutup() {
      panel.hidden = true;
      cari.classList.remove('buka');
      pilihKategori.setAttribute('aria-expanded', 'false');
      cari.querySelectorAll('.aktif').forEach(function (el) { el.classList.remove('aktif'); });
    }
    kotak.addEventListener('focus', function () { buka('analisis'); });
    kotak.addEventListener('input', function () { saring(); buka('analisis'); });
    pilihKategori.addEventListener('click', function () { panel.hidden || segmen !== 'kategori' ? buka('kategori') : tutup(); });
    document.getElementById('cari-tombol').addEventListener('click', function () { saring(); tutup(); });
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      var teks = t.firstElementChild.textContent;
      if (segmen === 'kategori') {
        kategoriAktif = teks === 'Semua kategori' ? '' : teks;
        document.getElementById('nama-kategori').textContent = teks;
        kotak.value = '';
        saring();
        kotak.focus();
      } else {
        kotak.value = teks;
        saring();
        tutup();
      }
    });
    /* Dari tombol "Detail" di halaman Layanan: ?kategori=<nama> langsung menyaring daftar tarif */
    var awal = new URLSearchParams(location.search).get('kategori');
    if (awal && kategoriList.indexOf(awal) !== -1) {
      kategoriAktif = awal;
      document.getElementById('nama-kategori').textContent = awal;
      saring();
    }
    document.addEventListener('pointerdown', function (e) { if (!cari.contains(e.target)) tutup(); });
    cari.addEventListener('keydown', function (e) { if (e.key === 'Escape') { tutup(); kotak.blur(); } });
  })();

  /* ── Kalkulator biaya mendesak ── */
  (function () {
    var layananSel = document.getElementById('hit-layanan');
    var hariSel = document.getElementById('hit-hari');
    var out = document.getElementById('hit-total');
    if (!layananSel || !hariSel || !out) return;
    function hitung() {
      var hari = Number(hariSel.value);
      // dalam persepuluhan agar tidak kena galat desimal: 1 hari = 2x, lainnya +20%/hari percepatan
      var pengali = hari === 1 ? 20 : 10 + 2 * (5 - hari);
      out.textContent = rupiah(layananSel.value * pengali / 10);
    }
    layananSel.addEventListener('change', hitung);
    hariSel.addEventListener('change', hitung);
    hitung();
  })();

  /* ── Daftar isi: tandai posisi, sembunyikan sub-bab di luar bab aktif ── */
  (function () {
    var toc = document.getElementById('toc');
    if (!toc) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var lebar = window.matchMedia('(min-width: 1024px)');
    function setOpen() { toc.open = lebar.matches; }
    setOpen();
    if (lebar.addEventListener) lebar.addEventListener('change', setOpen);
    toc.addEventListener('click', function (e) { if (e.target.matches('a') && !lebar.matches) toc.open = false; });

    var ticking = false;
    function tandai() {
      ticking = false;
      var aktif = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top < 140) aktif = i; });
      var babAktif = links[aktif].closest('#toc-links > li');
      links.forEach(function (a, i) {
        var here = i === aktif;
        a.classList.toggle('here', here);
        if (here) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      toc.querySelectorAll('#toc-links > li').forEach(function (li) { li.classList.toggle('is-open', li === babAktif); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(tandai); } }, { passive: true });
    tandai();
  })();
})();
