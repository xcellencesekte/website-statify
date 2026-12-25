# Rencana Kerja SEO

## Fase 0: sudah dikerjakan (24 Des 2026, belum di-commit)
- [x] Title, meta description, canonical, Open Graph, dan Twitter card di 4 halaman
- [x] Schema `ProfessionalService` di beranda
- [x] `robots.txt` dan `sitemap.xml`
- [x] Hapus `index.html` di root yang membuat `/` hanya berisi redirect

## Fase 1: fondasi (minggu 1–4)
**Teknis**
- [ ] Commit dan deploy perubahan Fase 0
- [ ] **Putuskan domain.** Beli `statify.id` (atau yang serupa) sekarang, sebelum halaman bertambah. Ganti semua URL di canonical, sitemap, dan robots
- [ ] Daftarkan situs di Google Search Console dan Bing Webmaster Tools, lalu kirim sitemap
- [ ] Pasang analitik (Google Analytics 4 atau Vercel Analytics) dan catat klik WhatsApp sebagai konversi
- [ ] Kompres gambar: `gambar 1–7` (±1 MB) diubah ke WebP <200 KB. Ganti nama file yang mengandung spasi
- [ ] Ganti Tailwind CDN dengan file CSS hasil build supaya halaman tidak menunggu JavaScript untuk tampil
- [ ] Angka statistik di beranda ("0 Tahun Pengalaman") tampil 0 sebelum JavaScript jalan. Tulis angka aslinya langsung di HTML

**Kepercayaan**
- [ ] Buat Google Business Profile (jasa berbasis area, Bogor), lalu samakan nama, nomor WA, dan email dengan situs
- [ ] Halaman Tentang dan Tim (nama, foto, pendidikan, keahlian)
- [ ] Pastikan link situs ada di bio Instagram dan LinkedIn

## Fase 2: perluasan (minggu 5–12)
- [ ] Halaman layanan niche: time series, spasial, desain eksperimen (lihat [CONTENT-CALENDAR.md](CONTENT-CALENDAR.md))
- [ ] Hubungkan tombol "Detail" di `/layanan` ke halaman layanan masing-masing
- [ ] Halaman Testimoni dan 3 contoh kasus pertama
- [ ] Mulai artikel (2 per bulan) dengan nama penulis
- [ ] Schema `Service` di setiap halaman layanan dan `Person` di halaman tim
- [ ] Footer berisi link ke semua layanan utama

## Fase 3: skala (bulan 4–6)
- [ ] Halaman layanan sisanya: sentimen, machine learning, SEM-PLS
- [ ] Cari backlink:
  - Himpunan atau organisasi statistika dan data science (IPB dan kampus lain)
  - Kolaborasi dengan dosen dan komunitas data (Kaggle Indonesia, komunitas R/Python)
  - Tulisan tamu di blog edukasi
  - Direktori bisnis Indonesia dan Google Business Profile
- [ ] Optimasi untuk pencarian AI: jawaban singkat dan jelas di awal setiap bagian FAQ, plus profil yang konsisten di semua platform
- [ ] Pastikan Core Web Vitals di HP semuanya "Baik" (PageSpeed Insights)

## Fase 4: otoritas (bulan 7–12)
- [ ] Halaman pendaratan per jenjang (skripsi, tesis) dan per software (SPSS)
- [ ] Alat gratis: kalkulator sampel dan pemilih uji statistik
- [ ] Konten orisinal, misalnya "Metode statistik paling sering dipakai di skripsi IPB 2027" dari data proyek yang dianonimkan
- [ ] Tinjauan tiap kuartal: perbarui judul dan isi halaman berdasarkan kata kunci di Search Console

## Cara mengukur
Cek sebulan sekali di Search Console:
1. **Kinerja → Kueri.** Kata kunci apa yang membawa tayangan? Kata kunci dengan posisi 8–20 adalah peluang paling cepat: perbaiki halamannya.
2. **Pengindeksan → Halaman.** Ada halaman yang tidak diindeks? Biasanya karena isinya terlalu tipis.
3. **Data klik WhatsApp di analitik.** Halaman mana yang paling banyak menghasilkan chat?

## Siapa mengerjakan apa (saran)
| Tugas | Butuh |
|---|---|
| Teknis (domain, gambar, Tailwind, halaman baru) | 1 orang yang bisa HTML (atau Claude) |
| Isi halaman layanan dan artikel | Analis Statify yang memahami metodenya |
| Testimoni dan contoh kasus | Admin, dengan izin dari klien |
| Backlink dan Google Business Profile | Admin dan media sosial |
