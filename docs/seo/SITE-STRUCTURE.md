# Struktur Situs

## Sekarang
```
/              Beranda
/layanan       Semua layanan dan harga (1 halaman)
/guidelines    Alur kerja
/kontak        Kontak
```

## Target (12 bulan)
```
/                                  Beranda
/layanan                           Katalog layanan (hub) → link ke semua halaman di bawahnya
│  Fase 1: niche
├── /layanan/analisis-spasial      GWR, GWPR, GTWR, regresi spasial
├── /layanan/analisis-time-series  ARIMA, SARIMA, GARCH, VAR, VECM
├── /layanan/desain-eksperimen     RAL, RAK, RBSL, faktorial, RSM
├── /layanan/analisis-sentimen     NLP, IndoBERT, topic modeling
├── /layanan/machine-learning      Klasifikasi, regresi, XAI
├── /layanan/computer-vision       Klasifikasi citra, deteksi objek
│  Fase 2: inti
├── /layanan/sem-pls               SmartPLS, SEM-AMOS
├── /layanan/uji-statistik         Uji-t, ANOVA, chi-square, non-parametrik
├── /layanan/analisis-regresi      Linear, logistik, data panel
├── /layanan/analisis-multivariat  PCA, faktor, klaster
├── /layanan/eda-dashboard         EDA, data cleaning, dashboard
├── /layanan/survei-sampling       Desain survei, sampling, survival, meta-analisis
│  Fase 3: per jenjang dan software (halaman pendaratan)
├── /olah-data-skripsi
├── /olah-data-tesis
├── /olah-data-spss
/tentang                           Tentang Statify dan tim (E-E-A-T)
/testimoni                         Testimoni dan contoh kasus
/guidelines                        Alur kerja (sudah ada)
/faq                               Gabungan FAQ
/kontak                            Kontak (sudah ada)
/artikel                           Hub artikel
├── /artikel/<slug>                Tutorial dan panduan
/alat                              (Fase 3) Kalkulator gratis
├── /alat/kalkulator-sampel-slovin
├── /alat/pemilih-uji-statistik
```

## Aturan setiap halaman layanan
- **Minimal 800 kata** isi yang unik. Jangan menyalin dari halaman layanan lain lalu hanya mengganti nama metodenya.
- Susunan: masalah yang dihadapi klien → metode yang dikerjakan → software → yang klien terima (laporan Word, output, script, penjelasan) → contoh kasus → harga mulai → FAQ khusus metode itu → tombol WhatsApp.
- `<title>` dan meta description unik, berisi kata kunci utama. Contoh: "Jasa Analisis GWR & Regresi Spasial | Statify".
- Satu `<h1>` yang berisi kata kunci.
- Schema `Service` dengan `provider` → Statify dan `offers.price`.
- Link ke 2–3 halaman layanan terkait dan 1–2 artikel.
- Kalau sudah dibuat, masukkan ke `sitemap.xml`. Jangan memasukkan halaman yang isinya masih kosong.

## Link internal
- Beranda → hub `/layanan` → setiap halaman layanan.
- Kartu di `/layanan` yang sekarang ("Detail") ditautkan ke halaman layanan masing-masing.
- Setiap artikel → 1 halaman layanan yang relevan (misalnya "cara uji stasioneritas" → `/layanan/analisis-time-series`).
- Footer di semua halaman: link ke 6 layanan utama, Tentang, dan Testimoni.

## Catatan teknis (situs HTML statis di Vercel)
- Folder `layanan/analisis-spasial/index.html` otomatis tersedia di `/layanan/analisis-spasial`. **Uji dulu** bahwa `/layanan` masih membuka halaman katalog setelah folder `layanan/` dibuat. Kalau bentrok, ganti nama folder katalognya atau atur ulang rewrite di `vercel.json`.
- Link antarhalaman sebaiknya memakai path absolut yang bersih (`/layanan/sem-pls`), bukan `../layanan_biaya_desktop/index.html`. Untuk halaman lama, pertimbangkan redirect 301 dari `/*_desktop/index.html` ke URL bersihnya.
- Header dan footer sekarang disalin manual ke setiap file. Kalau halaman bertambah sampai 20+, pertimbangkan generator situs statis (misalnya Astro atau Eleventy) supaya tidak harus mengubah 20 file setiap kali menu berubah.
