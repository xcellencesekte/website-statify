"""Buat versi WebP dari gambar di source/ ke source/img/.

Jalankan dari root proyek:  python scripts/optimize-images.py
File asli di source/ tidak diubah.
"""
from pathlib import Path
from PIL import Image, ImageOps

SRC = Path("source")
OUT = SRC / "img"
OUT.mkdir(exist_ok=True)

# nama asli -> (nama baru, lebar-lebar yang dibuat, rasio crop w/h atau None)
JOBS = {
    "gambar 1.jpg": ("hero-1", [768, 1280, 1920], None),
    "gambar 2.jpg": ("hero-2", [768, 980], None),
    "gambar 3.jpg": ("hero-3", [768, 980], None),
    "collab_1.png": ("collab-1", [640, 972], None),
    "collab_2.png": ("collab-2", [640, 1064], None),
    "collab_3.png": ("collab-3", [640, 1066], None),
    "gambar 6.JPG": ("guidelines", [480, 800], 1.0),
    "gambar 7.JPG": ("layanan", [640, 1200], 16 / 9),
}
LOGOS = {  # ikon kecil: tinggi tampil maks 40px -> 2x = 80px
    "Rstudio.png": "tool-rstudio", "python.png": "tool-python", "excel.png": "tool-excel",
    "spss.png": "tool-spss", "stata.png": "tool-stata", "SAS.png": "tool-sas",
    "my sql.png": "tool-mysql", "Power BI.png": "tool-powerbi", "tableau.png": "tool-tableau",
}
ICONS = {"ig.png": "ig", "ldn.png": "linkedin", "wa.png": "whatsapp", "gmail.png": "gmail"}


def crop_ratio(im, ratio):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio)
        return im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    nh = round(w / ratio)
    return im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))


def save(im, name, quality=78):
    p = OUT / f"{name}.webp"
    im.save(p, "WEBP", quality=quality, method=6)
    print(f"{p}  {im.size[0]}x{im.size[1]}  {p.stat().st_size // 1024} KB")


for src, (name, widths, ratio) in JOBS.items():
    im = ImageOps.exif_transpose(Image.open(SRC / src)).convert("RGB")
    if ratio:
        im = crop_ratio(im, ratio)
    for w in widths:
        w = min(w, im.size[0])
        r = im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
        save(r, f"{name}-{w}", quality=60 if name.startswith("hero") else 78)

for src, name in LOGOS.items():
    im = Image.open(SRC / src).convert("RGBA")
    im = im.crop(im.getbbox() or (0, 0, *im.size))  # buang ruang transparan
    h = 80
    r = im.resize((max(1, round(im.size[0] * h / im.size[1])), h), Image.LANCZOS)
    save(r, name, quality=90)

for src, name in ICONS.items():
    im = Image.open(SRC / src).convert("RGBA")
    save(im.resize((64, 64), Image.LANCZOS), name, quality=90)

# Gambar Open Graph 1200x630 (JPEG, karena dukungan WebP di pratinjau link belum merata)
og = crop_ratio(Image.open(SRC / "gambar 1.jpg").convert("RGB"), 1200 / 630).resize((1200, 630), Image.LANCZOS)
og.save(OUT / "og-image.jpg", "JPEG", quality=82, optimize=True, progressive=True)
print(f"{OUT / 'og-image.jpg'}  {(OUT / 'og-image.jpg').stat().st_size // 1024} KB")
