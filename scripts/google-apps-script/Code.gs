/**
 * Statify: penerima order dari "Diagnosis awal" di website.
 * Setiap order disimpan sebagai baris baru di sheet "Order", memicu email notifikasi ke admin,
 * dan (jika Fonnte aktif) pesan konfirmasi + perkenalan otomatis dari WA Business ke klien.
 *
 * Cara pasang: lihat docs/setup-google-sheets.md
 */

const SHEET_NAME = 'Order';
const NOTIFY_EMAIL = 'statifyconsultant@gmail.com';   // ganti jika notifikasi ingin dikirim ke alamat lain (pisahkan dengan koma)

// WhatsApp lewat Fonnte (https://fonnte.com), dengan nomor WA Business Statify sebagai device pengirim.
// Token TIDAK ditulis di sini: simpan di Project Settings > Script properties dengan nama FONNTE_TOKEN.
// Tanpa token, semua pesan WhatsApp dilewati dan hanya email yang terkirim.

// Kirim pesan konfirmasi + perkenalan otomatis dari WA Business ke klien setiap ada order.
const KONFIRMASI_KLIEN = true;

// Opsional: notifikasi WhatsApp ke HP pribadi admin. Isi nomor yang BERBEDA dari nomor WA Business
// (pesan ke nomor sendiri tidak memunculkan notifikasi). Kosongkan untuk mematikan.
const ADMIN_WA = '';                          // contoh: '6281234567890' (pisahkan dengan koma jika lebih dari satu)

const HEADERS = [
  'Waktu', 'Nama', 'Nomor HP/WhatsApp', 'Instansi/Kampus', 'Keperluan', 'Kondisi data',
  'Analisis', 'Metode', 'Paket', 'Tenggat', 'Estimasi (Rp)', 'Jumlah analisis', 'Cerita penelitian', 'Status', 'Software', 'Profesi', 'Departemen/Prodi', 'Sudah coba analisis'
];

/** Menerima order dari website (dikirim sebagai JSON dalam text/plain). */
function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Kolom jebakan untuk bot: manusia tidak pernah mengisinya.
    if (d.website) return json_({ ok: true });

    const nama = clean_(d.nama, 60);
    const hp = clean_(d.hp, 20).replace(/[^\d+ ]/g, '');
    const instansi = clean_(d.instansi, 80);
    if (!nama || hp.replace(/\D/g, '').length < 9 || !instansi) return json_({ ok: false, error: 'data tidak lengkap' });

    // Cegah kiriman ganda dari nomor yang sama dalam 60 detik.
    const cache = CacheService.getScriptCache();
    const key = 'hp_' + hp.replace(/\D/g, '');
    if (cache.get(key)) return json_({ ok: true, duplikat: true });
    cache.put(key, '1', 60);

    const row = [
      new Date(), nama, "'" + hp, instansi,
      clean_(d.keperluan, 120), clean_(d.data, 80), clean_(d.analisis, 160), clean_(d.metode, 500),
      clean_(d.paket, 40), clean_(d.tenggat, 60),
      Number(d.estimasi) || '', Number(d.jumlah) || '', clean_(d.cerita, 600), 'Baru', clean_(d.software, 80),
      clean_(d.profesi, 80), clean_(d.prodi, 80), clean_(d.coba, 200)
    ];

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try { sheet_().appendRow(row); } finally { lock.releaseLock(); }

    // Notifikasi dikirim terpisah: kalau salah satu gagal, order tetap tersimpan.
    try { kirimEmail_(row, hp); } catch (err) { console.error('email gagal', err); }
    if (KONFIRMASI_KLIEN) { try { kirimKonfirmasiKlien_(row, hp); } catch (err) { console.error('konfirmasi klien gagal', err); } }
    if (ADMIN_WA) { try { kirimWhatsApp_(row, hp); } catch (err) { console.error('notifikasi admin gagal', err); } }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  }
}

/** Untuk mengecek apakah Web App sudah aktif: buka URL-nya di browser. */
function doGet() {
  return ContentService.createTextOutput('Statify order endpoint aktif.');
}

/** Jalankan sekali dari editor untuk membuat sheet dan memberi izin akses (Run > setup). */
function setup() {
  sheet_();
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.getRequest('https://api.fonnte.com/send'); // meminta izin akses internet untuk notifikasi WhatsApp
}

/** Tes koneksi Fonnte: isi NOMOR_TES dengan nomor HP Anda sendiri (bukan nomor WA Business), lalu Run > tesWhatsApp. */
const NOMOR_TES = '';
function tesWhatsApp() {
  if (!NOMOR_TES) { console.log('Isi dulu NOMOR_TES dengan nomor HP Anda.'); return; }
  console.log(kirimFonnte_('Tes dari Website Statify. Jika pesan ini masuk, WhatsApp otomatis sudah aktif.', NOMOR_TES));
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#EBF3FF');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
  } else if (sh.getLastColumn() < HEADERS.length) {
    // Sheet lama: tambahkan judul kolom baru (mis. Software) tanpa mengubah data yang sudah ada.
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#EBF3FF');
  }
  return sh;
}

function kirimEmail_(row, hp) {
  const [waktu, nama, , instansi, keperluan, data, analisis, metode, paket, tenggat, estimasi, jumlah, cerita, , software, profesi, prodi, coba] = row;
  const wa = waKlien_(hp);

  const baris = [
    ['Nama', nama], ['Nomor HP/WhatsApp', hp], ['Profesi', profesi], ['Instansi/Kampus', instansi], ['Departemen/Prodi', prodi],
    ['Keperluan', keperluan], ['Cerita penelitian', cerita], ['Kondisi data', data], ['Sudah coba analisis', coba], ['Analisis', analisis], ['Metode', metode], ['Software', software], ['Paket', paket], ['Tenggat', tenggat],
    ['Estimasi', estimasi ? 'Mulai dari Rp' + Number(estimasi).toLocaleString('id-ID') + (jumlah ? ' (' + jumlah + ' analisis)' : '') : '-'],
  ].filter(function (r) { return r[1]; });

  const html =
    '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1a1a1a">' +
    '<h2 style="color:#2C68B8;margin:0 0 12px">Order baru dari website</h2>' +
    '<table style="border-collapse:collapse">' +
    baris.map(function (r) {
      return '<tr><td style="padding:6px 16px 6px 0;color:#4A4F5A;vertical-align:top">' + esc_(r[0]) +
        '</td><td style="padding:6px 0;font-weight:bold">' + esc_(r[1]) + '</td></tr>';
    }).join('') +
    '</table>' +
    '<p style="margin:20px 0"><a href="https://wa.me/' + wa + '" style="background:#2C68B8;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Chat klien di WhatsApp</a></p>' +
    '<p style="color:#4A4F5A;font-size:12px">Masuk pada ' + Utilities.formatDate(waktu, 'Asia/Jakarta', 'dd/MM/yyyy HH:mm') + ' WIB. ' +
    'Data lengkap ada di sheet <a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Order</a>.</p></div>';

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: 'Order baru: ' + nama + ' (' + (paket || '-') + ', ' + (analisis || '-') + ')',
    htmlBody: html,
    name: 'Website Statify'
  });
}

function waKlien_(hp) {
  let wa = String(hp).replace(/\D/g, '');
  if (wa.indexOf('0') === 0) wa = '62' + wa.slice(1);
  else if (wa.indexOf('8') === 0) wa = '62' + wa;
  return wa;
}

function kirimWhatsApp_(row, hp) {
  const [, nama, , instansi, keperluan, , analisis, metode, paket, tenggat, estimasi, jumlah, , , software] = row;
  const lines = [
    '*Order baru dari website Statify*',
    '',
    'Nama: ' + nama,
    'Instansi/Kampus: ' + instansi,
    'Nomor HP: ' + hp,
    'Keperluan: ' + (keperluan || '-'),
    'Analisis: ' + (analisis || '-'),
  ];
  if (metode) lines.push('Metode: ' + metode);
  if (software) lines.push('Software: ' + software);
  lines.push('Paket: ' + (paket || '-'));
  if (tenggat) lines.push('Tenggat: ' + tenggat);
  if (estimasi) lines.push('Estimasi: mulai dari Rp' + Number(estimasi).toLocaleString('id-ID') + (jumlah ? ' (' + jumlah + ' analisis)' : ''));
  lines.push('', 'Chat klien: https://wa.me/' + waKlien_(hp));
  return kirimFonnte_(lines.join('\n'), ADMIN_WA);
}

/** Pesan otomatis dari WA Business ke klien: perkenalan + konfirmasi order. */
function kirimKonfirmasiKlien_(row, hp) {
  const [, nama, , , keperluan, , analisis, metode, paket, tenggat, estimasi, jumlah, , , software] = row;
  const lines = [
    'Halo Kak ' + nama + ', terima kasih sudah mengisi diagnosis awal di website Statify.',
    '',
    'Perkenalkan, kami *Statify*, konsultan analisis data dan statistik. Berikut kebutuhan yang kami terima:',
    '- Keperluan: ' + (keperluan || '-'),
    '- Analisis: ' + (analisis || '-')
  ];
  if (metode) lines.push('- Metode: ' + metode);
  if (software) lines.push('- Software: ' + software);
  lines.push('- Paket: ' + (paket || '-'));
  if (tenggat) lines.push('- Tenggat: ' + tenggat);
  if (estimasi) lines.push('- Estimasi awal: mulai dari Rp' + Number(estimasi).toLocaleString('id-ID') + (jumlah ? ' (' + jumlah + ' analisis)' : ''));
  lines.push(
    '',
    'Apakah data di atas sudah sesuai? Jika sudah, silakan kirimkan data dan proposal penelitian (jika ada) di chat ini, ' +
    'agar konsultan kami bisa meninjau dan memberikan penawaran final.',
    '',
    'Salam,',
    'Admin Statify'
  );
  return kirimFonnte_(lines.join('\n'), waKlien_(hp));
}

function kirimFonnte_(pesan, target) {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  if (!token) return 'FONNTE_TOKEN belum diisi, pesan WhatsApp dilewati.';
  if (!target) return 'Nomor tujuan kosong, pesan WhatsApp dilewati.';
  const res = UrlFetchApp.fetch('https://api.fonnte.com/send', {
    method: 'post',
    headers: { Authorization: token },
    payload: { target: target, message: pesan, countryCode: '62' },
    muteHttpExceptions: true
  });
  return res.getResponseCode() + ' ' + res.getContentText();
}

/** Rapikan teks: potong panjang, dan cegah rumus berbahaya di spreadsheet (=, +, -, @). */
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
