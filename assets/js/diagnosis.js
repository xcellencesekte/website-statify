/* Diagnosis awal (beranda): tanya-jawab satu layar per pertanyaan.
   Jawaban dikirim ke CP lewat WhatsApp, lalu pengunjung kembali ke beranda.
   Tanpa JavaScript, tombol tetap membuka Google Form (href asli). */
(function () {
  'use strict';
  var dlg = document.getElementById('diagnosis');
  if (!dlg || typeof dlg.showModal !== 'function') return;

  var WA = '6281911115565';
  var html = document.documentElement;
  var stepEl = document.getElementById('diag-step');
  var form = document.getElementById('diag-form');
  var btnNext = document.getElementById('diag-next');
  var btnBack = document.getElementById('diag-back');
  var bar = dlg.querySelector('.diag-progress');
  var fill = dlg.querySelector('.diag-progress-fill');
  var toast = document.getElementById('diag-toast');

  /* Paket: dari tabel harga Statify (Basic vs Deluxe) */
  var PAKET = [
    { id: 'basic', title: 'Basic', price: 'Mulai dari Rp75.000', note: 'Konsultasi dengan konsultan',
      items: [['Konsultasi', 1], ['Rekaman meeting', 1], ['Pengerjaan analisis', 0], ['Laporan lengkap (Word & PDF)', 0], ['Sintaks dan output analisis', 0], ['Meeting penjelasan hasil', 0], ['Tanya jawab dan revisi kesalahan analisis (7 hari)', 0]] },
    { id: 'deluxe', title: 'Deluxe', price: 'Mulai dari Rp100.000', note: 'Analisis kami kerjakan', featured: true,
      items: [['Konsultasi', 1], ['Rekaman meeting', 1], ['Pengerjaan analisis', 1], ['Laporan lengkap (Word & PDF)', 1], ['Sintaks dan output analisis', 1], ['Meeting penjelasan hasil', 1], ['Tanya jawab dan revisi kesalahan analisis (7 hari)', 1]] }
  ];

  /* Metode per kategori: diambil dari daftar tarif Guidelines (harga dalam ribu rupiah, null = custom quote).
     Jika tarif di Guidelines berubah, perbarui juga daftar ini. */
  var METODE = {"uji": [["Uji statistik dan korelasi", [["Uji T (One-Sample / Independent / Paired)", 150], ["ANOVA One-Way*", 150], ["ANOVA Two-Way*", 200], ["Repeated Measures ANOVA", 200], ["ANCOVA", 200], ["MANOVA*", 300], ["MANCOVA", 300], ["Uji Lanjut", 100], ["Uji Chi-Square", 100], ["Uji Mann-Whitney", 125], ["Uji Wilcoxon", 125], ["Uji Kruskal-Wallis", 125], ["Uji Friedman", 125], ["Uji McNemar", 125], ["Uji Cochran", 125], ["Korelasi Pearson", 100], ["Korelasi Spearman", 100], ["Uji Validitas & Reliabilitas", 150]]]], "regresi": [["Regresi dan analisis jalur", [["Regresi Linear Sederhana", 200], ["Regresi Linear Berganda", 300], ["Regresi Nonlinear", 350], ["Regresi Logistik Biner", 300], ["Regresi Logistik Multinomial", 400], ["Regresi Data Panel", 400], ["Analisis Jalur (Path Analysis)", 300], ["Lasso / Ridge Regression", 350]]]], "sem": [["Multivariat dan SEM", [["PCA & Analisis Biplot", 300], ["Analisis Faktor", 250], ["Analisis Klaster", 250], ["Analisis Klaster Longitudinal", 450], ["Analisis Diskriminan", 250], ["Analisis Korespondensi", 250], ["Multidimensional Scaling (MDS)", 350], ["Analisis Korelasi Kanonik", 300], ["SEM PLS", 450], ["SEM AMOS", 450]]]], "percobaan": [["Analisis percobaan", [["Analisis Percobaan Satu Faktor (RAL/RAKL/RBSL)", 150], ["Analisis Percobaan Faktorial", 200], ["Response Surface Methodology (RSM)", 300]]]], "waktu": [["Deret waktu dan spasial", [["ARIMA", 300], ["ARIMAX", 400], ["SARIMA", 400], ["SARIMAX", 500], ["ARIMA-GARCH", 450], ["ARIMA Intervensi", 400], ["VAR", 400], ["VECM", 450], ["VARX", 500], ["VARMAX", 550], ["BSTS (Bayesian Structural Time Series)", 500], ["Regresi Spasial", 300], ["GWR (Geographically Weighted Regression)", 400], ["GWPR / GTWR", 550]]]], "ai": [["Machine learning", [["Predictive Modeling for Regression Tasks", 500], ["Predictive Classification Modeling", 500], ["Time Series Machine Learning", 700]]], ["Analisis teks (NLP)", [["Sentiment Analysis", 500], ["Topic Modeling", 550], ["Text Classification", 550], ["Named Entity Recognition (NER)", 600], ["Transformer-based NLP (BERT / IndoBERT / Fine-tuning)", 650]]], ["Computer vision", [["Image Classification", 600], ["Object Detection", 800], ["Object Segmentation", 900], ["Visual Feature Representation Analysis", 650], ["Advanced Computer Vision Modeling", null]]]]};

  var STEPS = [
    { id: 'intro1', type: 'intro', say: 'Halo! Statify siap membantu Anda.', btn: 'Lanjut' },
    { id: 'intro2', type: 'intro', say: 'Mari diskusikan kebutuhan Anda, sekitar 2 menit. Setelah itu, saya beri rekomendasi layanan dan perkiraan biayanya untuk Anda.', btn: 'Mulai' },
    { id: 'tujuan', q: 'Untuk keperluan apa analisis Anda?', say: 'Kita mulai dari penelitian Anda ya.',
      options: [['tugas', 'Tugas kuliah', 'assignment'], ['skripsi', 'Skripsi', 'school'], ['tesis', 'Tesis', 'menu_book'], ['disertasi', 'Disertasi', 'history_edu'],
                ['riset', 'Riset atau jurnal', 'article'], ['bisnis', 'Bisnis atau instansi', 'business_center'],
                ['lainnya', 'Lainnya', 'more_horiz']],
      other: 'Sebutkan keperluan Anda', otherPh: 'Mis. laporan magang, lomba' },
    { id: 'cerita', type: 'cerita', q: 'Jelaskan penelitian Anda', say: 'Ceritakan singkat saja, tidak perlu lengkap.' },
    { id: 'data', q: 'Bagaimana kondisi data Anda?', say: 'Data yang rapi bikin analisis lebih cepat.',
      options: [['siap', 'Data sudah siap dianalisis', 'database'], ['rapikan', 'Data ada, tapi perlu dirapikan', 'cleaning_services', 'Bisa dibantu lewat layanan Data Cleaning'],
                ['belum', 'Data belum ada', 'assignment', 'Kami bisa bantu rancang survei dan sampling']] },
    { id: 'coba', q: 'Sudah coba menganalisis datanya?', say: 'Tidak apa-apa kalau belum, kami mulai dari awal.',
      skip: function (a) { return a.data === 'belum'; },
      options: [['belum', 'Belum', 'schedule'], ['coba', 'Sudah coba', 'science', 'Tapi belum yakin hasilnya benar'],
                ['hasil', 'Sudah ada hasil', 'task_alt', 'Perlu dicek atau dijelaskan']],
      other: 'Ceritakan singkat hasil atau kendalanya', detail: 'Ceritakan singkat hasil atau kendalanya', detailHide: ['belum'],
      detailPh: { coba: 'Mis. hasil uji asumsi tidak terpenuhi', hasil: 'Mis. sudah ada output SmartPLS, perlu interpretasi' } },
    { id: 'analisis', q: 'Analisis apa yang Anda butuhkan?', say: 'Belum tahu juga tidak apa-apa, nanti kami bantu pilihkan.',
      options: [['uji', 'Uji statistik dan korelasi', 'science', 'Uji T, ANOVA, Chi-Square, dan lainnya', 100],
                ['regresi', 'Regresi', 'trending_up', 'Linear, logistik, data panel', 200],
                ['sem', 'SEM atau multivariat', 'hub', 'SEM-PLS, AMOS, analisis faktor', 250],
                ['percobaan', 'Rancangan percobaan', 'biotech', 'RAL, RAK, faktorial, RSM', 150],
                ['waktu', 'Deret waktu atau spasial', 'timeline', 'ARIMA, VECM, GWR', 300],
                ['ai', 'Machine learning atau AI', 'smart_toy', 'Prediksi, NLP, computer vision', 500],
                ['belum', 'Belum tahu, bantu pilihkan', 'help', 'Mulai dari konsultasi metode', null],
                ['lainnya', 'Lainnya', 'more_horiz', 'Tulis sendiri analisis yang Anda butuhkan', null]],
      other: 'Sebutkan analisis yang Anda butuhkan', otherPh: 'Mis. analisis survival, meta-analisis' },
    { id: 'metode', type: 'methods', q: 'Metode apa saja yang Anda perlukan?', say: 'Pilih satu atau lebih. Harga yang tertera adalah harga per analisis.',
      skip: function (a) { return !METODE[a.analisis]; } },
    { id: 'software', q: 'Perlu software tertentu?', say: 'Kalau dosen atau kantor mewajibkan software tertentu, pilih di sini.',
      options: [['bebas', 'Bebas, ikut rekomendasi konsultan', 'task_alt'], ['spss', 'SPSS', 'analytics'],
                ['r', 'R / RStudio', 'code'], ['python', 'Python', 'smart_toy'], ['smartpls', 'SmartPLS / AMOS', 'hub'],
                ['excel', 'Microsoft Excel', 'description'], ['eviews', 'EViews / Stata', 'timeline'],
                ['lainnya', 'Lainnya', 'more_horiz']],
      other: 'Sebutkan software yang Anda perlukan', otherPh: 'Mis. Minitab, SAS, MATLAB' },
    { id: 'paket', type: 'paket', q: 'Paket mana yang Anda perlukan?', say: 'Basic untuk konsultasi, Deluxe kalau analisisnya kami kerjakan.' },
    { id: 'tenggat', q: 'Kapan hasilnya dibutuhkan?', say: 'Pengerjaan normal 5 hari kerja.', skip: function (a) { return a.paket === 'basic'; },
      options: [['normal', '5 hari kerja atau lebih', 'event_available', 'Tarif normal'],
                ['cepat', '2–4 hari kerja', 'schedule', 'Tambah 20% per hari percepatan'],
                ['kilat', '1 hari kerja', 'bolt', '2 kali tarif normal']] },
    { id: 'profesi', q: 'Apa profesi Anda saat ini?', say: 'Hampir selesai. Sekarang kenalan dulu ya.',
      options: [['s1', 'Mahasiswa sarjana', 'school'], ['pasca', 'Mahasiswa pascasarjana', 'history_edu'],
                ['dosen', 'Dosen atau pengajar', 'menu_book'], ['profesional', 'Profesional', 'business_center'],
                ['lainnya', 'Lainnya', 'more_horiz']],
      other: 'Sebutkan profesi Anda', otherPh: 'Mis. peneliti lepas, guru' },
    { id: 'instansi', type: 'instansi', q: 'Dari instansi mana?', say: 'Supaya konsultan kami paham konteks penelitian Anda.' },
    { id: 'nama', type: 'form', q: 'Terakhir, kami hubungi ke mana?', say: 'Konsultan kami akan menghubungi Anda lewat WhatsApp.' },
    { id: 'review', type: 'review', q: 'Cek jawaban Anda', say: 'Pastikan semuanya sudah benar. Anda masih bisa mengubahnya.' },
    { id: 'hasil', type: 'result' }
  ];

  var answers = {}, idx = 0, history = [], returnTo = null, honeypot = '';
  var stepIndex = function (id) { for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return i; return -1; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var digits = function (v) { return String(v || '').replace(/\D/g, ''); };
  var hpValid = function (v) { var d = digits(v); return d.length >= 9 && d.length <= 15 && /^(0|62|8)/.test(d); };
  var isi = function (k) { return !!(answers[k] && String(answers[k]).trim()); };
  var rupiah = function (k) { return 'Rp' + Number(k * 1000).toLocaleString('id-ID'); };
  var label = function (stepId, val) {
    var st = STEPS.filter(function (s) { return s.id === stepId; })[0];
    if (stepId === 'paket') { var p = PAKET.filter(function (x) { return x.id === val; })[0]; return p ? p.title : 'Belum yakin'; }
    if (val === 'lainnya') return 'Lainnya: ' + String(answers[stepId + '_lain'] || '').trim();
    var o = st && st.options && st.options.filter(function (x) { return x[0] === val; })[0];
    return o ? o[1] : '';
  };
  var perluProdi = function () { return ['s1', 'pasca', 'dosen'].indexOf(answers.profesi) !== -1; };
  var labelCoba = function () {
    if (!answers.coba || answers.data === 'belum') return '';
    var t = label('coba', answers.coba);
    return isi('coba_lain') && answers.coba !== 'belum' ? t + ': ' + answers.coba_lain.trim() : t;
  };
  var metodeTerpilih = function () {
    var list = (answers.metode || []).slice();
    if (isi('metode_lain')) list.push(answers.metode_lain.trim());
    return list;
  };

  // Kotak isian di bawah pilihan: wajib untuk "Lainnya", opsional untuk kategori lain (jika langkah punya detail)
  function otherState(st, val) {
    if (!st.other) return null;
    if (val === 'lainnya') return { show: true, label: st.other, ph: st.otherPh, opt: false };
    if (st.detail && val && (st.detailHide || []).indexOf(val) === -1) return { show: true, label: st.detail, ph: (st.detailPh && st.detailPh[val]) || '', opt: true };
    return { show: false, label: st.other, ph: st.otherPh, opt: false };
  }
  function otherLabel(o) { return esc(o.label) + (o.opt ? ' <em>(opsional)</em>' : ''); }

  function bubble(text) {
    return '<div class="diag-say"><span class="diag-avatar"><svg class="diag-mascot" viewBox="-260 -380 520 520" aria-hidden="true" focusable="false"><g transform="translate(0 26) scale(1.06)"></g></svg></span>' +
      '<p class="diag-bubble">' + esc(text) + '</p></div>';
  }
  function optionHtml(stepId, o) {
    var checked = answers[stepId] === o[0] ? ' checked' : '';
    return '<label class="diag-option"><input type="radio" name="' + stepId + '" value="' + o[0] + '"' + checked + '/>' +
      '<span class="diag-option-icon" aria-hidden="true"><span class="material-symbols-outlined">' + o[2] + '</span></span>' +
      '<span class="diag-option-text"><b>' + esc(o[1]) + '</b>' + (o[3] ? '<small>' + esc(o[3]) + '</small>' : '') + '</span></label>';
  }
  function paketHtml() {
    var cards = PAKET.map(function (p) {
      var checked = answers.paket === p.id ? ' checked' : '';
      return '<label class="diag-paket' + (p.featured ? ' is-featured' : '') + '"><input type="radio" name="paket" value="' + p.id + '"' + checked + '/>' +
        '<span class="diag-paket-head"><b>' + p.title + '</b><small>' + esc(p.note) + '</small>' +
        '<span class="diag-paket-price">Mulai dari ' + rupiah(hargaPaket(p.id)) + '</span>' +
        '<span class="diag-paket-calc">' + esc(catatanHarga(p.id)) + '</span></span>' +
        '<ul>' + p.items.map(function (it) {
          return '<li class="' + (it[1] ? 'is-yes' : 'is-no') + '"><span class="material-symbols-outlined" aria-hidden="true">' + (it[1] ? 'check' : 'close') + '</span>' +
            '<span>' + esc(it[0]) + '<span class="sr-only">' + (it[1] ? ' (termasuk)' : ' (tidak termasuk)') + '</span></span></li>';
        }).join('') + '</ul></label>';
    }).join('');
    var unsure = answers.paket === 'belum' ? ' checked' : '';
    return '<fieldset class="diag-pakets"><legend class="sr-only">Pilih paket</legend>' + cards + '</fieldset>' +
      '<label class="diag-option is-compact"><input type="radio" name="paket" value="belum"' + unsure + '/>' +
      '<span class="diag-option-icon" aria-hidden="true"><span class="material-symbols-outlined">help</span></span>' +
      '<span class="diag-option-text"><b>Belum yakin, bantu saya memilih</b></span></label>' +
      '<p class="diag-fine">Tanpa DP dan biaya administrasi. Harga akhir tergantung ukuran data, jenis dan tingkat kesulitan analisis, serta tenggat waktu.</p>';
  }
  function metodeHtml() {
    var groups = METODE[answers.analisis] || [];
    var pilih = answers.metode || [];
    var bintang = false;
    var out = groups.map(function (g) {
      return (groups.length > 1 ? '<p class="diag-group">' + esc(g[0]) + '</p>' : '') +
        '<div class="diag-checks">' + g[1].map(function (m) {
          if (m[0].indexOf('*') !== -1) bintang = true;
          var on = pilih.indexOf(m[0]) !== -1 ? ' checked' : '';
          return '<label class="diag-check"><input type="checkbox" name="metode" value="' + esc(m[0]) + '"' + on + '/>' +
            '<span class="diag-check-box" aria-hidden="true"><span class="material-symbols-outlined">check</span></span>' +
            '<span class="diag-check-name">' + esc(m[0]) + '</span>' +
            '<span class="diag-check-price">' + (m[1] ? rupiah(m[1]) : 'Custom') + '</span></label>';
        }).join('') + '</div>';
    }).join('');
    return '<fieldset class="diag-methods"><legend class="sr-only">Pilih metode</legend>' + out + '</fieldset>' +
      '<label class="diag-field mt-5"><span>Metode lain <em>(opsional)</em></span>' +
      '<input type="text" name="metode_lain" maxlength="80" placeholder="Tulis jika tidak ada di daftar" value="' + esc(answers.metode_lain || '') + '"/></label>' +
      (bintang ? '<p class="diag-fine">Tanda * berarti harga belum termasuk uji lanjut.</p>' : '');
  }
  /* Harga per analisis (tabel paket): Basic = Rp75.000 x jumlah analisis,
     Deluxe = jumlah harga metode terpilih; metode tanpa harga pasti dihitung Rp100.000 (minimal Deluxe). */
  function rincianMetode() {
    var all = [], terhitung = 0, tanpaHarga = 0, n = 0;
    (METODE[answers.analisis] || []).forEach(function (g) { all = all.concat(g[1]); });
    (answers.metode || []).forEach(function (nama) {
      var m = all.filter(function (x) { return x[0] === nama; })[0];
      n++;
      if (m && m[1]) terhitung += m[1]; else tanpaHarga++;
    });
    if (isi('metode_lain')) { n++; tanpaHarga++; }
    return { n: Math.max(n, 1), terhitung: terhitung, tanpaHarga: tanpaHarga };
  }
  function hargaPaket(id) {
    var r = rincianMetode();
    if (id === 'basic') return 75 * r.n;
    if (!(answers.metode || []).length && !isi('metode_lain')) {
      var o = STEPS[stepIndex('analisis')].options.filter(function (x) { return x[0] === answers.analisis; })[0];
      return Math.max(100, o && o[4] ? o[4] : 100);
    }
    return Math.max(100, r.terhitung + 100 * r.tanpaHarga);
  }
  function catatanHarga(id) {
    var r = rincianMetode();
    var punyaMetode = (answers.metode || []).length || isi('metode_lain');
    if (!punyaMetode) return id === 'basic' ? 'per sesi konsultasi' : 'per analisis';
    var t = 'untuk ' + r.n + ' analisis';
    if (id === 'basic') return t + ' (' + r.n + ' × Rp75.000)';
    if (r.tanpaHarga) t += ', termasuk ' + r.tanpaHarga + ' metode yang harganya dikonfirmasi CP';
    return t;
  }
  function estimasi() {
    return hargaPaket(answers.paket === 'deluxe' ? 'deluxe' : 'basic');
  }
  function saran() {
    var s = [];
    if (answers.analisis === 'belum' || answers.paket === 'belum') s.push('Mulai dengan Konsultasi Metode (Rp75.000) agar konsultan membantu menentukan metode dan paket yang tepat.');
    if (answers.data === 'rapikan') s.push('Data Anda bisa dirapikan dulu lewat layanan Data Cleaning & Preprocessing.');
    if (answers.data === 'belum') s.push('Kami bisa bantu merancang survei dan teknik sampling sebelum data dikumpulkan.');
    if (answers.tenggat === 'cepat') s.push('Pengerjaan lebih cepat dari 5 hari kerja dikenakan tambahan 20% per hari percepatan.');
    if (answers.tenggat === 'kilat') s.push('Pengerjaan 1 hari kerja dikenakan 2 kali tarif normal.');
    return s;
  }
  function ringkasan(lengkap) {
    var rows = [['Keperluan', label('tujuan', answers.tujuan), 'tujuan'], ['Cerita penelitian', (answers.cerita || '').trim(), 'cerita'],
                ['Kondisi data', label('data', answers.data), 'data']];
    if (labelCoba()) rows.push(['Sudah coba analisis', labelCoba(), 'coba']);
    rows.push(['Analisis', label('analisis', answers.analisis), 'analisis']);
    if (METODE[answers.analisis] && metodeTerpilih().length) rows.push(['Metode', metodeTerpilih().join(', '), 'metode']);
    rows.push(['Software', label('software', answers.software), 'software']);
    rows.push(['Paket', label('paket', answers.paket), 'paket']);
    if (answers.tenggat && answers.paket !== 'basic') rows.push(['Tenggat', label('tenggat', answers.tenggat), 'tenggat']);
    rows.push(['Profesi', label('profesi', answers.profesi), 'profesi'], ['Instansi/Kampus', (answers.instansi || '').trim(), 'instansi']);
    if (perluProdi()) rows.push(['Departemen/Program studi', (answers.prodi || '').trim(), 'instansi']);
    if (lengkap) {
      rows.push(['Nama', (answers.nama || '').trim(), 'nama']);
      rows.push(['Nomor HP/WhatsApp', (answers.hp || '').trim(), 'nama']);
    }
    return rows;
  }

  /* Maskot hidup: ekspresi ikut langkah, lompat kecil saat memilih jawaban (lihat mascot.js) */
  var MOOD = { intro1: 'happy', analisis: 'think', metode: 'think', review: 'think', nama: 'happy', hasil: 'happy' };
  var maskot = null;
  function hidupkanMaskot(st) {
    var el = stepEl.querySelector('.diag-mascot');
    maskot = null;
    if (!el) return;
    if (!window.StatifyMascot) { el.outerHTML = '<img src="../source/img/maskot-avatar.svg" alt="" width="160" height="160"/>'; return; }
    maskot = window.StatifyMascot.create(el, { expr: MOOD[st.id] || 'idle', lift: st.type === 'intro' || st.type === 'result' ? 220 : 160 });
    if (st.id === 'intro1') maskot.hop(1);
    if (st.type === 'result') maskot.hop(2);
  }
  function senang() { if (maskot) maskot.hop(1); }

  function render() {
    var st = STEPS[idx];
    var total = STEPS.length - 1;
    var pct = Math.round(idx / total * 100);
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
    btnBack.hidden = idx === 0 || st.type === 'result';
    btnNext.classList.toggle('is-wide', st.type === 'intro');
    var h = '';
    if (st.type === 'intro') {
      h = '<div class="diag-intro">' +
        (st.id === 'intro1' ? '<h2 id="diag-title" class="sr-only">Diagnosis awal kebutuhan analisis</h2>' : '') +
        '<p class="diag-bubble-lg">' + esc(st.say) + '</p>' +
        '<span class="diag-avatar-lg"><svg class="diag-mascot" viewBox="-260 -380 520 520" aria-hidden="true" focusable="false"><g transform="translate(0 26) scale(1.06)"></g></svg></span></div>';
      btnNext.textContent = st.btn;
    } else if (st.type === 'review') {
      h = bubble(st.say) + '<h2 id="diag-title" class="diag-title">' + esc(st.q) + '</h2>' +
        '<ul class="diag-review">' + ringkasan(true).map(function (r) {
          return '<li><div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>' +
            '<button type="button" class="diag-edit" data-goto="' + r[2] + '">Ubah<span class="sr-only"> ' + r[0] + '</span></button></li>';
        }).join('') + '</ul>';
      btnNext.textContent = 'Lihat hasil';
    } else if (st.type === 'result') {
      var nama = answers.nama ? ', ' + esc(answers.nama) : '';
      h = '<div class="diag-result"><span class="diag-avatar-lg is-result"><svg class="diag-mascot" viewBox="-260 -380 520 520" aria-hidden="true" focusable="false"><g transform="translate(0 26) scale(1.06)"></g></svg></span>' +
        '<h2 id="diag-title" class="diag-title">Terima kasih' + nama + '!</h2>' +
        '<p class="diag-lead">' + (endpoint()
          ? 'Kirim pesanan Anda. Kami akan segera menghubungi Anda.'
          : 'Kirim jawaban Anda ke konsultan kami lewat WhatsApp untuk mendapatkan penawaran final.') + '</p>' +
        '<div class="diag-estimate"><small>Estimasi biaya paket ' + esc(label('paket', answers.paket === 'deluxe' ? 'deluxe' : 'basic')) + '</small>' +
        '<span class="diag-est-from">Mulai dari</span><b>' + rupiah(estimasi()) + '</b>' +
        '<span class="diag-est-unit">' + esc(catatanHarga(answers.paket === 'deluxe' ? 'deluxe' : 'basic')) + '</span>' +
        '<p class="diag-est-note"><span class="material-symbols-outlined" aria-hidden="true">info</span>Harga final disepakati dengan CP setelah melihat data Anda.</p></div>' +
        (saran().length ? '<ul class="diag-tips">' + saran().map(function (t) { return '<li><span class="material-symbols-outlined" aria-hidden="true">info</span>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="diag-error" id="diag-error" role="alert" hidden>' +
          '<p>Maaf, data belum tersimpan. Periksa koneksi internet lalu coba lagi, atau kirim lewat WhatsApp.</p>' +
          '<button type="button" class="diag-edit" data-wa>Kirim lewat WhatsApp</button></div>' +
        '</div>';
      btnNext.innerHTML = endpoint()
        ? '<span class="material-symbols-outlined" aria-hidden="true">send</span> Kirim'
        : '<span class="material-symbols-outlined" aria-hidden="true">send</span> Kirim via WhatsApp';
    } else {
      h = bubble(st.say) + '<h2 id="diag-title" class="diag-title">' + esc(st.q) + '</h2>';
      if (st.type === 'paket') h += paketHtml();
      else if (st.type === 'methods') h += metodeHtml();
      else if (st.type === 'instansi') {
        h += '<div class="diag-fields"><label class="diag-field"><span>Instansi/Kampus</span><input type="text" name="instansi" autocomplete="organization" maxlength="80" placeholder="Mis. IPB University" value="' + esc(answers.instansi || '') + '"/></label>' +
          (perluProdi() ? '<label class="diag-field"><span>Departemen/Program studi</span><input type="text" name="prodi" maxlength="80" placeholder="Mis. Statistika dan Sains Data" value="' + esc(answers.prodi || '') + '"/></label>' : '') +
          '</div>';
      } else if (st.type === 'cerita') {
        h += '<label class="diag-field"><span>Latar belakangnya apa? Datanya seperti apa? Tujuannya apa?</span>' +
          '<textarea name="cerita" rows="5" maxlength="600" placeholder="Mis. Saya meneliti pengaruh kualitas layanan terhadap kepuasan pelanggan. Data dari kuesioner 150 responden, tujuannya menguji hubungan antarvariabel.">' + esc(answers.cerita || '') + '</textarea></label>';
      } else if (st.type === 'form') {
        h += '<div class="diag-fields"><label class="diag-field"><span>Nama</span><input type="text" name="nama" autocomplete="name" maxlength="60" placeholder="Nama Anda" value="' + esc(answers.nama || '') + '"/></label>' +
          '<label class="diag-field"><span>Nomor HP/WhatsApp</span><input type="tel" name="hp" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="08xxxxxxxxxx" value="' + esc(answers.hp || '') + '"/>' +
          '<small class="diag-field-err" id="hp-err"' + (digits(answers.hp).length >= 9 && !hpValid(answers.hp) ? '' : ' hidden') + '>Periksa lagi nomornya. Contoh: 081234567890</small></label>' +
          '<label class="diag-hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"/></label></div>' +
          '<p class="diag-fine">Dengan menyimpan, Anda bersedia dihubungi Statify lewat WhatsApp di nomor ini. Data Anda hanya kami gunakan untuk menindaklanjuti konsultasi dan tidak dibagikan ke pihak lain.</p>';
      } else {
        h += '<fieldset class="diag-options' + (st.options.length > 4 ? ' is-grid' : '') + '"><legend class="sr-only">' + esc(st.q) + '</legend>' +
          st.options.map(function (o) { return optionHtml(st.id, o); }).join('') + '</fieldset>';
        var os = otherState(st, answers[st.id]);
        if (os) {
          h += '<label class="diag-field diag-other" id="other-' + st.id + '"' + (os.show ? '' : ' hidden') + '><span>' + otherLabel(os) + '</span>' +
            '<input type="text" name="' + st.id + '_lain" maxlength="160" placeholder="' + esc(os.ph) + '" value="' + esc(answers[st.id + '_lain'] || '') + '"/></label>';
        }
      }
      btnNext.textContent = 'Lanjut';
    }
    stepEl.innerHTML = h;
    hidupkanMaskot(st);
    stepEl.classList.remove('is-entering'); void stepEl.offsetWidth; stepEl.classList.add('is-entering');
    form.scrollTop = 0;
    updateNext();
    var first = stepEl.querySelector('input:checked') || stepEl.querySelector('input, textarea');
    if (first && st.type !== 'intro') first.focus({ preventScroll: true });
    else btnNext.focus({ preventScroll: true });
  }

  function stepValid(st) {
    if (st.type === 'intro' || st.type === 'review' || st.type === 'result') return true;
    if (st.type === 'form') return isi('nama') && hpValid(answers.hp);
    if (st.type === 'instansi') return isi('instansi') && (!perluProdi() || isi('prodi'));
    if (st.type === 'cerita') return isi('cerita');
    if (st.type === 'methods') return (answers.metode || []).length > 0 || isi('metode_lain');
    if (answers[st.id] === 'lainnya') return isi(st.id + '_lain');
    return !!answers[st.id];
  }
  function valid() { return stepValid(STEPS[idx]); }
  function updateNext() { btnNext.disabled = !valid(); }

  function belumDijawab() {
    for (var i = 0; i < stepIndex('review'); i++) {
      var s2 = STEPS[i];
      if (s2.type === 'intro' || (s2.skip && s2.skip(answers))) continue;
      if (!stepValid(s2)) return i;
    }
    return -1;
  }
  function go(dir) {
    if (dir > 0 && returnTo !== null) {
      // sedang mengubah jawaban dari "Cek jawaban": isi yang masih kosong dulu, lalu kembali ke daftar
      var kosong = belumDijawab();
      history.push(idx);
      if (kosong > idx) { idx = kosong; } else { idx = returnTo; returnTo = null; }
    } else if (dir > 0) {
      history.push(idx);
      do { idx++; } while (STEPS[idx].skip && STEPS[idx].skip(answers));
    } else {
      idx = history.length ? history.pop() : 0;
    }
    render();
  }

  function ubah(id) {
    returnTo = stepIndex('review');
    history.push(idx);
    idx = stepIndex(id);
    render();
    btnNext.textContent = 'Simpan';
  }

  /* Simpan order ke Google Sheets (Apps Script Web App, lihat docs/setup-google-sheets.md).
     Admin mendapat notifikasi email dan WhatsApp dari script. Pengunjung cukup menekan "Kirim".
     Jika data-endpoint kosong, sesi kembali ke cara lama: membuka WhatsApp dengan pesan terisi. */
  function endpoint() { return dlg.getAttribute('data-endpoint') || ''; }
  function payload() {
    var r = rincianMetode();
    return {
      nama: (answers.nama || '').trim(), hp: (answers.hp || '').trim(), instansi: (answers.instansi || '').trim(),
      profesi: label('profesi', answers.profesi), prodi: perluProdi() ? (answers.prodi || '').trim() : '', coba: labelCoba(),
      keperluan: label('tujuan', answers.tujuan), data: label('data', answers.data),
      analisis: label('analisis', answers.analisis), metode: METODE[answers.analisis] ? metodeTerpilih().join(', ') : '',
      software: label('software', answers.software),
      paket: label('paket', answers.paket), tenggat: answers.paket === 'basic' ? '' : label('tenggat', answers.tenggat),
      estimasi: estimasi() * 1000, jumlah: METODE[answers.analisis] ? r.n : '', cerita: (answers.cerita || '').trim(),
      website: honeypot
    };
  }
  function simpan() {
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch(endpoint(), {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload()), signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) { return res.json(); })
      .then(function (j) { return !!(j && j.ok); })
      .catch(function () { return false; })
      .then(function (ok) { if (timer) clearTimeout(timer); return ok; });
  }
  function kirimWA() {
    var lines = ['Halo Statify, saya ' + (answers.nama || '').trim() + ' dari ' + (answers.instansi || '').trim() + '. Saya sudah mengisi diagnosis awal di website:',
                 '- Nomor HP/WhatsApp: ' + (answers.hp || '').trim()];
    ringkasan(false).forEach(function (r) { lines.push('- ' + r[0] + ': ' + r[1]); });
    lines.push('- Estimasi biaya: mulai dari ' + rupiah(estimasi()));
    lines.push('', 'Mohon info lebih lanjut ya. Terima kasih!');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  }
  function selesai(viaWA) {
    var nama = (answers.nama || '').trim();
    tutup();
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast(viaWA
      ? 'Terima kasih' + (nama ? ', ' + nama : '') + '! Konsultan kami akan membalas di WhatsApp.'
      : 'Terima kasih' + (nama ? ', ' + nama : '') + '! Data Anda sudah kami terima. Pesan konfirmasi dari Statify akan segera masuk ke WhatsApp Anda.');
  }
  function kirim() {
    if (!endpoint()) { kirimWA(); selesai(true); return; }
    var err = document.getElementById('diag-error');
    if (err) err.hidden = true;
    btnNext.disabled = true;
    btnNext.setAttribute('aria-busy', 'true');
    btnNext.textContent = 'Menyimpan...';
    simpan().then(function (ok) {
      btnNext.removeAttribute('aria-busy');
      if (ok) { selesai(false); return; }
      btnNext.disabled = false;
      btnNext.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">send</span> Coba lagi';
      if (err) err.hidden = false;
      if (maskot) maskot.set('wow');
    });
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast.t);
    showToast.t = setTimeout(function () { toast.hidden = true; }, 6000);
  }

  function buka(e) {
    if (e) e.preventDefault();
    answers = {}; idx = 0; history = []; returnTo = null; honeypot = '';
    html.classList.add('diag-open');
    dlg.showModal();
    render();
  }
  function tutup() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', function () { html.classList.remove('diag-open'); });

  document.querySelectorAll('[data-diag-open]').forEach(function (a) { a.addEventListener('click', buka); });
  /* Dari halaman lain (mis. langkah "Isi formulir" di Guidelines): #mulai langsung membuka formulir */
  if (location.hash === '#mulai') {
    window.history.replaceState(null, '', location.pathname + location.search);
    buka();
  }
  dlg.querySelector('[data-diag-close]').addEventListener('click', tutup);
  btnBack.addEventListener('click', function () {
    if (returnTo !== null) { idx = returnTo; returnTo = null; history.pop(); render(); } else go(-1);
  });
  btnNext.addEventListener('click', function () {
    if (btnNext.disabled) return;
    if (STEPS[idx].type === 'result') kirim(); else go(1);
  });

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.type === 'radio') {
      if (t.name === 'analisis' && answers.analisis !== t.value) { answers.metode = []; answers.metode_lain = ''; }
      answers[t.name] = t.value;
      var other = document.getElementById('other-' + t.name);
      var os2 = other && otherState(STEPS[idx], t.value);
      if (other && os2) {
        other.hidden = !os2.show;
        other.querySelector('span').innerHTML = otherLabel(os2);
        other.querySelector('input').placeholder = os2.ph;
        if (t.value === 'lainnya') other.querySelector('input').focus();
        else if (os2.show) other.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      updateNext();
      senang();
    } else if (t.type === 'checkbox' && t.name === 'metode') {
      if (t.checked) senang();
      answers.metode = Array.prototype.map.call(form.querySelectorAll('input[name="metode"]:checked'), function (x) { return x.value; });
      updateNext();
    }
  });
  form.addEventListener('input', function (e) {
    var n = e.target.name;
    if (n === 'website') { honeypot = e.target.value; return; }
    if (['nama', 'cerita', 'hp', 'instansi', 'prodi', 'metode_lain'].indexOf(n) !== -1 || /_lain$/.test(n)) {
      answers[n] = e.target.value;
      if (n === 'hp') { var err = document.getElementById('hp-err'); if (err) err.hidden = !answers.hp || hpValid(answers.hp) || digits(answers.hp).length < 9; }
      updateNext();
    }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto]');
    if (b) ubah(b.getAttribute('data-goto'));
    if (e.target.closest('[data-wa]')) { kirimWA(); selesai(true); }
  });
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !btnNext.disabled) { e.preventDefault(); btnNext.click(); }
    else if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') e.preventDefault();
  });
})();
