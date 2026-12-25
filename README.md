# website-statify

Situs statis Statify (HTML + Tailwind), di-deploy di Vercel tanpa langkah build.
File hasil build (`assets/css/site.css`) dan halaman HTML ikut di-commit.

## Struktur
- `*_desktop/index.html`: halaman (beranda, guidelines, layanan, kontak)
- `partials/`: menu (`nav.html`), footer (`footer.html`), dan aset `<head>` bersama
- `assets/css/input.css`: sumber CSS dan komponen; `tailwind.config.js`: token warna dan font
- `assets/js/site.js`: menu HP, animasi scroll, slider, angka statistik
- `source/img/`: gambar WebP hasil `scripts/optimize-images.py`

## Setelah mengubah sesuatu
```bash
npm install          # sekali saja
npm run prepare-site # salin partial ke semua halaman + build CSS
```
- Ubah menu/footer di `partials/`, jangan langsung di halaman (akan tertimpa saat sync).
- Gambar baru: taruh di `source/`, tambahkan ke `scripts/optimize-images.py`, jalankan `python scripts/optimize-images.py`.
- Warna: pakai token dari `tailwind.config.js` (mis. `text-primary`), jangan kode hex di HTML.
