# Menyimpan order "Diagnosis awal" ke Google Sheets

Pengunjung cukup menekan **Simpan** di akhir sesi diagnosis. Datanya masuk sebagai baris baru di Google Sheets, admin menerima **notifikasi email**, dan nomor **WA Business Statify otomatis mengirim pesan konfirmasi dan perkenalan ke klien**.

Jika penyimpanan gagal (mis. koneksi pengunjung putus), pengunjung melihat pesan error dengan tombol **Coba lagi** dan pilihan cadangan **Kirim lewat WhatsApp**, jadi order tidak hilang. Selama `data-endpoint` di website masih kosong, sesi memakai cara lama: membuka WhatsApp pengunjung dengan pesan terisi.

Waktu pemasangan: sekitar 5 menit. Lakukan dengan akun Google Statify (mis. statifyconsultant@gmail.com).

## 1. Buat spreadsheet
1. Buka [sheets.new](https://sheets.new) untuk membuat spreadsheet baru.
2. Beri nama, misalnya **Order Statify**.

## 2. Tempel script
1. Di spreadsheet itu, buka menu **Ekstensi → Apps Script**.
2. Hapus semua isi file `Code.gs` di editor.
3. Salin seluruh isi file [`scripts/google-apps-script/Code.gs`](../scripts/google-apps-script/Code.gs) dan tempel ke editor.
4. Jika email notifikasi ingin dikirim ke alamat lain, ubah baris `const NOTIFY_EMAIL = 'statifyconsultant@gmail.com';`. Beberapa alamat bisa dipisahkan dengan koma.
5. Klik ikon **Simpan**.

## 3. Beri izin akses
1. Di bagian atas editor, pilih fungsi **setup**, lalu klik **Run**.
2. Google akan meminta izin. Pilih akun Statify.
3. Jika muncul peringatan "Google hasn't verified this app", klik **Advanced → Go to (nama project) (unsafe)**. Ini normal untuk script buatan sendiri.
4. Klik **Allow**. Setelah selesai, sheet bernama **Order** dengan judul kolom akan muncul di spreadsheet.

## 4. Deploy sebagai Web App
1. Klik **Deploy → New deployment**.
2. Klik ikon roda gigi di sebelah "Select type", pilih **Web app**.
3. Isi:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Klik **Deploy**, lalu salin **Web app URL** (diakhiri `/exec`).

## 5. Aktifkan WhatsApp otomatis (Fonnte)
Setiap ada order, nomor **WA Business Statify** otomatis mengirim pesan ke klien: perkenalan, ringkasan order untuk dikonfirmasi, dan permintaan mengirim data atau proposal. Percakapan itu langsung muncul di aplikasi WA Business, sehingga admin bisa melanjutkan chat dari sana.

1. Daftar di [fonnte.com](https://fonnte.com), lalu tambahkan **device** dengan nomor **WA Business Statify** (6281911115565). Hubungkan dengan scan QR dari aplikasi WA Business, seperti menghubungkan WhatsApp Web. Aplikasi di HP tetap bisa dipakai seperti biasa.
2. Salin **token** device tersebut.
3. Di editor Apps Script, buka **Project Settings (ikon roda gigi) → Script properties → Add script property**:
   - Property: `FONNTE_TOKEN`
   - Value: token dari Fonnte
4. Jalankan **setup** sekali lagi untuk memberi izin akses internet.
5. Untuk tes, isi `const NOMOR_TES = '';` dengan nomor HP pribadi Anda (bukan nomor WA Business), simpan, lalu jalankan **tesWhatsApp**. Pesan tes harus masuk ke HP Anda.

Pengaturan di bagian atas `Code.gs`:
- `KONFIRMASI_KLIEN = true`: kirim pesan konfirmasi ke klien. Ubah ke `false` untuk mematikan.
- `ADMIN_WA = ''`: opsional, notifikasi order ke HP **pribadi** admin. Isi nomor yang berbeda dari nomor WA Business, karena pesan ke nomor sendiri tidak memunculkan notifikasi.

**Penting, risiko pembatasan nomor:** Fonnte bukan API resmi Meta. Mengirim pesan otomatis ke nomor yang belum pernah chat dengan Anda bisa memicu deteksi spam WhatsApp, terutama jika ada penerima yang melaporkan. Risiko ini ditekan dengan: pesan hanya dikirim ke orang yang mengisi form dan menyetujui dihubungi lewat WhatsApp, isinya personal, dan volumenya kecil. Jika order sudah banyak, pertimbangkan pindah ke WhatsApp Business Platform (Cloud API resmi) dengan template pesan. Cek paket dan harga terbaru di situs Fonnte. Tanpa `FONNTE_TOKEN`, pesan WhatsApp dilewati dan email tetap terkirim.

## 6. Sambungkan ke website
Kirim URL tersebut ke developer, atau isi sendiri di `homepage_desktop/index.html` pada atribut berikut:

```html
<dialog id="diagnosis" class="diag" aria-labelledby="diag-title" data-endpoint="TEMPEL_URL_DI_SINI">
```

Selama `data-endpoint` kosong, website tetap berjalan dan hanya mengirim lewat WhatsApp.

## 7. Uji coba
1. Buka Web app URL di browser. Harus muncul tulisan **"Statify order endpoint aktif."**
2. Isi sesi diagnosis di website sampai selesai dan tekan **Simpan**.
3. Pakai nomor HP Anda sendiri di form. Cek: muncul notifikasi "Data Anda sudah kami terima" di website, baris baru muncul di sheet **Order**, email "Order baru: ..." masuk ke inbox, dan pesan konfirmasi dari WA Business masuk ke WhatsApp Anda.

## Isi sheet Order
| Kolom | Keterangan |
|---|---|
| Waktu | Waktu order masuk |
| Nama, Nomor HP/WhatsApp, Instansi/Kampus | Data diri pengunjung |
| Keperluan, Kondisi data, Analisis, Metode | Jawaban diagnosis |
| Paket, Tenggat | Pilihan paket dan tenggat |
| Estimasi (Rp), Jumlah analisis | Estimasi biaya awal dari website |
| Cerita penelitian | Latar belakang, data, dan tujuan penelitian (wajib diisi) |
| Status | Otomatis "Baru". Ubah manual menjadi "Diproses" atau "Selesai" |
| Software | Software yang diminta klien (atau "Bebas, ikut rekomendasi konsultan") |
| Profesi, Departemen/Prodi | Profesi pengunjung; prodi diisi untuk mahasiswa dan dosen |
| Sudah coba analisis | Belum / Sudah coba / Sudah ada hasil, beserta ceritanya |

Tips: untuk kolom Status, buat dropdown lewat **Data → Validasi data** berisi Baru, Diproses, Selesai.

## Catatan
- **Mengubah script:** setelah mengedit, buka **Deploy → Manage deployments → Edit (ikon pensil) → Version: New version → Deploy**. URL tetap sama, jadi website tidak perlu diubah.
- **Kuota email:** Google membatasi jumlah email harian yang bisa dikirim script dari akun Gmail gratis. Untuk volume order Statify, kuota ini biasanya lebih dari cukup.
- **Keamanan:** script menolak kiriman tanpa nama, nomor HP, atau instansi, mengabaikan kiriman dari bot (kolom jebakan), mencegah kiriman ganda dari nomor yang sama dalam 60 detik, dan menetralkan isian yang bisa menjadi rumus spreadsheet.
- **Data pribadi:** spreadsheet ini berisi nama dan nomor HP klien. Bagikan hanya ke anggota tim yang membutuhkan.
